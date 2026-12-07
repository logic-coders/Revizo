import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_15: DSACodingProblem[] = [
  {
    id: "lfu-cache",
    sequenceNumber: 275,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "LFU Cache",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Linked List", "Hashing"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lfu-cache",
      leetcodeUrl: "https://leetcode.com/problems/lfu-cache/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design and implement a Least Frequently Used (LFU) cache with a fixed positive capacity. Support `get(key)` to retrieve a key's value (or `-1` if absent) and `put(key, value)` to insert or update a key. Whenever the cache is at capacity and a new key is inserted, evict the key with the lowest access frequency; if multiple keys share the lowest frequency, break ties by evicting the least recently used (LRU) key among them.",
      inputFormat:
        "An integer `capacity` passed to `LFUCache(capacity)`, followed by a sequence of `get(key)` and `put(key, value)` operations.",
      outputFormat:
        "For each `get(key)` call, return the stored integer value if `key` exists in the cache, or `-1` otherwise. `put(key, value)` returns nothing.",
      constraints: [
        "1 <= capacity <= 10^3 (implementations also guard against capacity == 0)",
        "0 <= key <= 10^4",
        "0 <= value <= 10^5",
        "At most 10^5 total calls to get and put",
      ],
      examples: [
        {
          input:
            '["LFUCache","put","put","get","put","get","get","put","get","get","get"]\n[[2],[1,1],[2,2],[1],[3,3],[2],[3],[4,4],[1],[3],[4]]',
          output: "[null,null,null,1,null,-1,3,null,-1,3,4]",
          explanation:
            "After put(1,1), put(2,2), get(1) raises key 1's frequency to 2. put(3,3) evicts key 2 (freq 1). get(3) raises key 3 to freq 2. On put(4,4), both 1 and 3 have freq 2, so key 1 (LRU in freq 2) is evicted.",
        },
        {
          input:
            '["LFUCache","put","get","put","get","get"]\n[[1],[1,10],[1],[2,20],[1],[2]]',
          output: "[null,null,10,null,-1,20]",
          explanation:
            "With capacity 1, put(2,20) evicts key 1 even though key 1 was accessed once, because there is only one slot available.",
        },
      ],
      starterSignatureNote:
        "C++: `class LFUCache { LFUCache(int capacity); int get(int key); void put(int key, int value); };` | Java: `class LFUCache` with the same public constructor and methods.",
    },
    bruteForce: {
      label: "Hash Map with Linear Eviction Scan",
      intuition: {
        thinking:
          "Every cached entry needs three fields: its value, its access frequency, and a monotonic timestamp indicating when it was last touched. If we store all entries in a single hash map, lookups and updates take O(1), and when eviction is needed we can simply scan all entries to find the minimum (frequency, timestamp) pair.",
        coreIdea:
          "Maintain a hash map `cache[key] = {value, freq, time}` plus a global monotonic counter `tick`. On `get(key)` or `put(key, value)` for an existing key, increment `freq` and set `time = ++tick`. When inserting a new key at full capacity, iterate through every entry in `cache` to pick the key with the smallest `freq`, breaking ties by smallest `time`.",
        whyItWorks:
          "Lexicographically minimizing `(freq, time)` strictly enforces LFU first and LRU second, because an earlier `tick` directly identifies the least recently used entry within the same frequency tier.",
      },
      visual: {
        title: "LFU Linear Scan Eviction on Capacity = 2",
        caption: "put(4,4) scans entries to pick minimum (freq, tick) when capacity is full.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "After put(1,1), put(2,2), get(1)",
              statusNote: "tick = 3",
              cells: [
                { label: "k=1: v=1, f=2, t=3", highlight: "success" },
                { label: "k=2: v=2, f=1, t=2", highlight: "warn" },
              ],
            },
            {
              stepTitle: "put(3,3) -> Scan & Evict min(f,t)",
              statusNote: "Evict k=2 (f=1)",
              cells: [
                { label: "k=1: v=1, f=2, t=3", highlight: "accent" },
                { label: "k=3: v=3, f=1, t=4", highlight: "success" },
              ],
            },
            {
              stepTitle: "get(3) then put(4,4)",
              statusNote: "Both f=2 -> evict k=1 (t=3 < t=5)",
              cells: [
                { label: "k=3: v=3, f=2, t=5", highlight: "accent" },
                { label: "k=4: v=4, f=1, t=6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Entry Record",
            desc: "Stores `(value, freq, lastTick)` for each key currently present in the hash map.",
          },
          {
            label: "Linear Eviction Scan",
            desc: "Inspects all `C` entries whenever a new key arrives at full capacity to find the victim.",
          },
        ],
        walkthroughSteps: [
          "Insert (1,1) at t=1 and (2,2) at t=2 with freq=1; get(1) updates key 1 to freq=2, t=3.",
          "put(3,3) sees size == 2, scans the map, and evicts key 2 because freq=1 < freq=2.",
          "get(3) bumps key 3 to freq=2, t=5; put(4,4) breaks the freq=2 tie using t=3 < t=5 and evicts key 1.",
        ],
      },
      algorithm: {
        steps: [
          "Store `cap = capacity`, a global `tick = 0`, and a hash map `entries` mapping `key -> {value, freq, lastTick}`.",
          "On `get(key)`: if `key` is absent, return `-1`; otherwise increment its `freq`, assign `lastTick = ++tick`, and return `value`.",
          "On `put(key, value)`: if `cap <= 0`, return immediately. If `key` already exists, update `value`, increment `freq`, and set `lastTick = ++tick`.",
          "If `key` is new and `entries.size() == cap`, scan all entries to find the key with minimal `(freq, lastTick)`, erase it, and insert `{value, 1, ++tick}`.",
        ],
        pseudocode: `class LFUCache:
    cap, tick <- capacity, 0
    entries <- empty HashMap<key, (val, freq, time)>

    get(key):
        if key not in entries: return -1
        entries[key].freq += 1
        entries[key].time = ++tick
        return entries[key].val

    put(key, value):
        if cap <= 0: return
        if key in entries:
            entries[key].val = value
            entries[key].freq += 1
            entries[key].time = ++tick
            return
        if size(entries) == cap:
            victim <- key minimizing (e.freq, e.time) across entries
            delete entries[victim]
        entries[key] = (value, 1, ++tick)`,
      },
      code: {
        cpp: `#include <climits>
#include <unordered_map>
using namespace std;

class LFUCache {
private:
    struct Entry {
        int value;
        int freq;
        long long lastTick;
    };

    int cap;
    long long tick;
    unordered_map<int, Entry> entries;

public:
    LFUCache(int capacity) : cap(capacity), tick(0) {}

    int get(int key) {
        auto it = entries.find(key);
        if (it == entries.end()) return -1;
        it->second.freq += 1;
        it->second.lastTick = ++tick;
        return it->second.value;
    }

    void put(int key, int value) {
        if (cap <= 0) return;

        auto it = entries.find(key);
        if (it != entries.end()) {
            it->second.value = value;
            it->second.freq += 1;
            it->second.lastTick = ++tick;
            return;
        }

        if (static_cast<int>(entries.size()) == cap) {
            // Linearly scan all cached entries to find lowest (freq, lastTick)
            int victimKey = -1;
            int minFreq = INT_MAX;
            long long minTick = LLONG_MAX;
            for (const auto& kv : entries) {
                const Entry& e = kv.second;
                if (e.freq < minFreq || (e.freq == minFreq && e.lastTick < minTick)) {
                    minFreq = e.freq;
                    minTick = e.lastTick;
                    victimKey = kv.first;
                }
            }
            if (victimKey != -1) {
                entries.erase(victimKey);
            }
        }

        entries[key] = {value, 1, ++tick};
    }
};`,
        java: `import java.util.*;

class LFUCache {
    private static class Entry {
        int value;
        int freq;
        long lastTick;

        Entry(int value, int freq, long lastTick) {
            this.value = value;
            this.freq = freq;
            this.lastTick = lastTick;
        }
    }

    private final int cap;
    private long tick;
    private final Map<Integer, Entry> entries;

    public LFUCache(int capacity) {
        this.cap = capacity;
        this.tick = 0;
        this.entries = new HashMap<>();
    }

    public int get(int key) {
        Entry e = entries.get(key);
        if (e == null) return -1;
        e.freq += 1;
        e.lastTick = ++tick;
        return e.value;
    }

    public void put(int key, int value) {
        if (cap <= 0) return;

        Entry existing = entries.get(key);
        if (existing != null) {
            existing.value = value;
            existing.freq += 1;
            existing.lastTick = ++tick;
            return;
        }

        if (entries.size() == cap) {
            // Linear scan to locate least frequently (and least recently) used key
            int victimKey = -1;
            int minFreq = Integer.MAX_VALUE;
            long minTick = Long.MAX_VALUE;
            for (Map.Entry<Integer, Entry> kv : entries.entrySet()) {
                Entry e = kv.getValue();
                if (e.freq < minFreq || (e.freq == minFreq && e.lastTick < minTick)) {
                    minFreq = e.freq;
                    minTick = e.lastTick;
                    victimKey = kv.getKey();
                }
            }
            if (victimKey != -1) {
                entries.remove(victimKey);
            }
        }

        entries.put(key, new Entry(value, 1, ++tick));
    }
}`,
        lineByLineNotes: [
          "`tick` uses a 64-bit counter (`long long` / `long`) so timestamps never overflow across `10^5` operations.",
          "The `if (cap <= 0) return;` guard handles degenerate zero-capacity caches safely without underflow or invalid erasures.",
        ],
        equivalenceNote:
          "Both implementations maintain identical `(value, freq, lastTick)` records and apply the exact same lexicographical tie-breaker during eviction.",
      },
      complexity: {
        time: "O(1) get, O(C) put",
        space: "O(C)",
        timeExplanation:
          "`get` performs a single hash lookup in O(1), while `put` scans up to `C` cached entries whenever an eviction is triggered.",
        spaceExplanation:
          "The hash map stores at most `C` (`capacity`) entries at any point.",
      },
    },
    optimized: {
      label: "Dual Hash Maps with Frequency-Indexed Doubly Linked Lists",
      intuition: {
        thinking:
          "Scanning all entries on every eviction wastes time because keys naturally group by frequency. If each frequency bucket maintains its keys in a doubly linked list ordered from most-recent to least-recent, and we track `minFreq`, we can locate and remove the eviction victim in O(1).",
        coreIdea:
          "Maintain two hash maps: `keyToNode[key]` pointing directly to a node `{key, value, freq}`, and `freqToList[freq]` storing a doubly linked list of nodes with that frequency. Also maintain `minFreq`, the smallest active frequency in the cache.",
        whyItWorks:
          "Whenever a node is accessed, it moves from `freqToList[f]` to the front of `freqToList[f + 1]` in O(1) pointer updates; if `f == minFreq` and `freqToList[f]` becomes empty, `minFreq` increments by 1. On eviction, the tail of `freqToList[minFreq]` is always the exact LFU+LRU victim, and inserting a new key always resets `minFreq = 1`.",
        bruteForceBottleneck:
          "Linearly scanning all `C` cached entries on every capacity-full `put` costs O(C) per eviction (up to O(Q * C) overall).",
        eliminatedWork:
          "Eliminates the O(C) scan by indexing doubly linked LRU lists directly by frequency and tracking `minFreq` incrementally.",
        techniqueUsed:
          "Hash Map + Frequency-Bucketed Doubly Linked Lists (O(1) LFU)",
        comparisonWithBruteForce:
          "Reduces `put` worst-case time from O(C) to strict O(1) while keeping `get` at O(1).",
      },
      visual: {
        title: "O(1) LFU Architecture: keyToNode + freqToList Buckets",
        caption: "Every node belongs to one doubly linked frequency bucket; minFreq points to the eviction bucket.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            {
              id: "keyMap",
              title: "keyToNode Map",
              subtitle: "O(1) Node Lookup",
              items: ["1 -> Node(1,v=1,f=2)", "3 -> Node(3,v=3,f=2)"],
              tone: "accent",
            },
            {
              id: "freq2",
              title: "freqToList[2] (MRU -> LRU)",
              subtitle: "minFreq = 2",
              items: ["HEAD <-> Node(3) <-> Node(1) <-> TAIL"],
              tone: "warn",
            },
            {
              id: "freq1",
              title: "freqToList[1] (After put(4,4))",
              subtitle: "Evicts Node(1), minFreq -> 1",
              items: ["HEAD <-> Node(4) <-> TAIL"],
              tone: "success",
            },
          ],
          links: [
            { from: "keyMap", to: "freq2", label: "Direct ptr" },
            { from: "freq2", to: "freq1", label: "Evict tail(1), add 4" },
          ],
        },
        components: [
          {
            label: "keyToNode",
            desc: "Maps `key` to its doubly linked list node so promotion requires no searching.",
          },
          {
            label: "freqToList & minFreq",
            desc: "Each frequency `f` has an O(1) insert-front / remove-tail doubly linked list; `minFreq` identifies the lowest non-empty bucket.",
          },
        ],
        walkthroughSteps: [
          "get(3) finds Node(3) in keyToNode, unlinks it from freqToList[1], and pushes it to front of freqToList[2].",
          "Because freqToList[1] is now empty and minFreq was 1, minFreq advances to 2.",
          "put(4,4) evicts the tail of freqToList[minFreq=2] (Node(1)), inserts Node(4) into freqToList[1], and sets minFreq = 1.",
        ],
      },
      algorithm: {
        steps: [
          "Define a doubly linked list `DLList` with dummy `head` and `tail` sentinels supporting O(1) `addFirst(node)`, `remove(node)`, and `removeLast()`.",
          "Store `keyToNode`, `freqToList`, `cap`, and `minFreq = 0`.",
          "Write helper `touch(node)`: unlink `node` from `freqToList[node.freq]`; if `node.freq == minFreq` and that list becomes empty, increment `minFreq`; increment `node.freq` and add `node` to the front of `freqToList[node.freq]`.",
          "In `get(key)`: return `-1` if missing; otherwise call `touch(node)` and return `node.value`.",
          "In `put(key, value)`: if `cap <= 0`, return. If `key` exists, update `node.value` and call `touch(node)`. Otherwise, if `keyToNode.size() == cap`, pop `victim = freqToList[minFreq].removeLast()` and erase `victim.key` from `keyToNode`. Create `new Node(key, value, 1)`, insert into `keyToNode` and `freqToList[1]`, and set `minFreq = 1`.",
        ],
        pseudocode: `class LFUCache:
    touch(node):
        oldFreq <- node.freq
        freqToList[oldFreq].remove(node)
        if oldFreq == minFreq and freqToList[oldFreq].empty():
            minFreq += 1
        node.freq <- oldFreq + 1
        freqToList[node.freq].addFirst(node)

    get(key):
        if key not in keyToNode: return -1
        node <- keyToNode[key]
        touch(node)
        return node.value

    put(key, value):
        if cap <= 0: return
        if key in keyToNode:
            node <- keyToNode[key]
            node.value <- value
            touch(node)
            return
        if size(keyToNode) == cap:
            victim <- freqToList[minFreq].removeLast()
            delete keyToNode[victim.key]
        node <- Node(key, value, 1)
        keyToNode[key] <- node
        freqToList[1].addFirst(node)
        minFreq <- 1`,
      },
      code: {
        cpp: `#include <unordered_map>
using namespace std;

class LFUCache {
private:
    struct Node {
        int key;
        int value;
        int freq;
        Node* prev;
        Node* next;
        Node(int k, int v) : key(k), value(v), freq(1), prev(nullptr), next(nullptr) {}
    };

    struct DLList {
        Node* head;
        Node* tail;
        int size;

        DLList() : size(0) {
            head = new Node(-1, -1);
            tail = new Node(-1, -1);
            head->next = tail;
            tail->prev = head;
        }

        void addFirst(Node* node) {
            node->next = head->next;
            node->prev = head;
            head->next->prev = node;
            head->next = node;
            size++;
        }

        void remove(Node* node) {
            node->prev->next = node->next;
            node->next->prev = node->prev;
            size--;
        }

        Node* removeLast() {
            if (size == 0) return nullptr;
            Node* victim = tail->prev;
            remove(victim);
            return victim;
        }
    };

    int cap;
    int minFreq;
    unordered_map<int, Node*> keyToNode;
    unordered_map<int, DLList*> freqToList;

    void touch(Node* node) {
        int oldFreq = node->freq;
        DLList* oldList = freqToList[oldFreq];
        oldList->remove(node);
        // Advance minFreq only when the lowest non-empty bucket drains completely
        if (oldFreq == minFreq && oldList->size == 0) {
            minFreq++;
        }
        node->freq = oldFreq + 1;
        if (freqToList.find(node->freq) == freqToList.end()) {
            freqToList[node->freq] = new DLList();
        }
        freqToList[node->freq]->addFirst(node);
    }

public:
    LFUCache(int capacity) : cap(capacity), minFreq(0) {}

    ~LFUCache() {
        for (auto& kv : keyToNode) delete kv.second;
        for (auto& kv : freqToList) {
            delete kv.second->head;
            delete kv.second->tail;
            delete kv.second;
        }
    }

    int get(int key) {
        auto it = keyToNode.find(key);
        if (it == keyToNode.end()) return -1;
        Node* node = it->second;
        touch(node);
        return node->value;
    }

    void put(int key, int value) {
        if (cap <= 0) return;

        auto it = keyToNode.find(key);
        if (it != keyToNode.end()) {
            Node* node = it->second;
            node->value = value;
            touch(node);
            return;
        }

        if (static_cast<int>(keyToNode.size()) == cap) {
            DLList* minList = freqToList[minFreq];
            Node* victim = minList->removeLast();
            keyToNode.erase(victim->key);
            delete victim;
        }

        Node* node = new Node(key, value);
        keyToNode[key] = node;
        if (freqToList.find(1) == freqToList.end()) {
            freqToList[1] = new DLList();
        }
        freqToList[1]->addFirst(node);
        minFreq = 1;
    }
};`,
        java: `import java.util.*;

class LFUCache {
    private static class Node {
        int key;
        int value;
        int freq;
        Node prev;
        Node next;

        Node(int key, int value) {
            this.key = key;
            this.value = value;
            this.freq = 1;
        }
    }

    private static class DLList {
        final Node head;
        final Node tail;
        int size;

        DLList() {
            head = new Node(-1, -1);
            tail = new Node(-1, -1);
            head.next = tail;
            tail.prev = head;
            size = 0;
        }

        void addFirst(Node node) {
            node.next = head.next;
            node.prev = head;
            head.next.prev = node;
            head.next = node;
            size++;
        }

        void remove(Node node) {
            node.prev.next = node.next;
            node.next.prev = node.prev;
            size--;
        }

        Node removeLast() {
            if (size == 0) return null;
            Node victim = tail.prev;
            remove(victim);
            return victim;
        }
    }

    private final int cap;
    private int minFreq;
    private final Map<Integer, Node> keyToNode;
    private final Map<Integer, DLList> freqToList;

    public LFUCache(int capacity) {
        this.cap = capacity;
        this.minFreq = 0;
        this.keyToNode = new HashMap<>();
        this.freqToList = new HashMap<>();
    }

    private void touch(Node node) {
        int oldFreq = node.freq;
        DLList oldList = freqToList.get(oldFreq);
        oldList.remove(node);
        // If the minimum-frequency bucket just became empty, the moved node defines the new minFreq
        if (oldFreq == minFreq && oldList.size == 0) {
            minFreq++;
        }
        node.freq = oldFreq + 1;
        freqToList.computeIfAbsent(node.freq, k -> new DLList()).addFirst(node);
    }

    public int get(int key) {
        Node node = keyToNode.get(key);
        if (node == null) return -1;
        touch(node);
        return node.value;
    }

    public void put(int key, int value) {
        if (cap <= 0) return;

        Node existing = keyToNode.get(key);
        if (existing != null) {
            existing.value = value;
            touch(existing);
            return;
        }

        if (keyToNode.size() == cap) {
            DLList minList = freqToList.get(minFreq);
            Node victim = minList.removeLast();
            keyToNode.remove(victim.key);
        }

        Node node = new Node(key, value);
        keyToNode.put(key, node);
        freqToList.computeIfAbsent(1, k -> new DLList()).addFirst(node);
        minFreq = 1;
    }
}`,
        lineByLineNotes: [
          "Sentinel `head` and `tail` nodes in `DLList` eliminate null-pointer branches when inserting or removing.",
          "Updating an existing key via `put` increments its frequency just like `get`, and inserting a new key always resets `minFreq = 1`.",
        ],
        equivalenceNote:
          "C++ allocates `DLList*` pointers in `freqToList` (avoiding map reallocation dangling pointers) and frees all nodes and sentinels in `~LFUCache()`, matching Java's garbage-collected `DLList` behavior.",
      },
      complexity: {
        time: "O(1) per get and put",
        space: "O(C)",
        timeExplanation:
          "Every `get` and `put` executes a constant number of hash map lookups and doubly linked list pointer rewires.",
        spaceExplanation:
          "At most `C` nodes exist across `keyToNode` and `freqToList` simultaneously (plus O(distinct active frequencies) sentinel headers).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Single hash map + linear scan for min(freq, tick)",
          optimized: "keyToNode map + frequency-bucketed doubly linked lists + minFreq",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(1) get, O(C) put on eviction",
          optimized: "O(1) get and O(1) put (amortized/worst-case)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(C)",
          optimized: "O(C)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal pointer logic; only one hash map and three fields per entry",
          optimized: "True constant-time operations scaling cleanly to large capacities",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to O(Q * C) under frequent evictions with large capacity",
          optimized: "Requires careful doubly linked list pointer and minFreq maintenance",
        },
      ],
      preferableReason:
        "The dual-map + doubly linked list design achieves strict O(1) time for both `get` and `put`, which is the standard interview and production expectation for LFU caches.",
      tradeoffNote:
        "If `capacity` is guaranteed to be tiny (e.g., <= 16), the single-map scan can have lower constant memory overhead; for general cache sizes, frequency buckets are far superior.",
    },
    takeaways: {
      keyConcept:
        "Bucketing items by frequency into doubly linked LRU lists allows `minFreq` to be maintained incrementally in O(1) without a heap or linear scan.",
      algorithmicPattern: "Hash Map + Doubly Linked List Bucketing",
      commonMistakes: [
        "Forgetting to update `minFreq = 1` when inserting a brand-new key (even if the evicted key had `minFreq > 1`).",
        "Neglecting `capacity == 0`, which causes null-pointer dereferences during eviction when inserting into an empty cache.",
        "Updating an existing key in `put` without incrementing its frequency and promoting it to the `freq + 1` bucket.",
      ],
      edgeCases: [
        "`capacity = 0`: `get` always returns `-1` and `put` is a no-op.",
        "`capacity = 1`: Every new key evicts the sole resident key regardless of how high its frequency grew.",
        "Tie-breaking within the same frequency bucket: oldest untouched key (`tail->prev`) must be evicted first.",
      ],
      interviewTips: [
        "Explain why a min-heap would cost O(log C) per operation whereas incremental `minFreq` + doubly linked lists achieves O(1).",
        "Mention that `minFreq` only ever increases by 1 on `touch` or resets to 1 on new insertion—never drops arbitrarily—so no search for the next `minFreq` is ever needed.",
      ],
      relatedProblemIds: ["lru-cache", "number-of-greater-elements-to-the-right"],
    },
  },
  {
    id: "number-of-greater-elements-to-the-right",
    sequenceNumber: 276,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Number of Greater Elements to the Right",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-greater-elements-to-the-right",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of size `n` and an array of query positions `indices`, compute for each query index `q = indices[i]` the count of elements strictly greater than `arr[q]` that appear strictly to the right of index `q` (at positions `j > q`). Return the counts in the same order as `indices`.",
      inputFormat:
        "An integer array `arr` of length `n` and an integer array `indices` of length `Q` (`0 <= indices[i] < n`).",
      outputFormat:
        "Return a list/vector of `Q` integers where the `i`-th entry is the number of indices `j > indices[i]` such that `arr[j] > arr[indices[i]]`.",
      constraints: [
        "1 <= n <= 10^4",
        "1 <= arr[i] <= 10^5",
        "1 <= Q <= 100",
        "0 <= indices[i] <= n - 1",
      ],
      examples: [
        {
          input: "arr = [3, 4, 2, 7, 5, 8, 10, 6], indices = [0, 5]",
          output: "[6, 1]",
          explanation:
            "For index 0 (value 3), elements to the right strictly > 3 are [4, 7, 5, 8, 10, 6] (count 6). For index 5 (value 8), only [10] is > 8 (count 1).",
        },
        {
          input: "arr = [1, 2, 3, 4, 1], indices = [0, 3]",
          output: "[3, 0]",
          explanation:
            "For index 0 (value 1), [2, 3, 4] are strictly greater (count 3). For index 3 (value 4), no element to the right exceeds 4 (count 0).",
        },
        {
          input: "arr = [5, 5, 5, 5], indices = [0, 2]",
          output: "[0, 0]",
          explanation:
            "Equality does not count because elements must be strictly greater than arr[indices[i]].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> count_NGE(vector<int> &arr, vector<int> &indices)` | Java: `public List<Integer> count_NGE(int[] arr, int[] indices)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Query Rightward Linear Scan",
      intuition: {
        thinking:
          "Each query asks a direct count over the suffix `arr[idx + 1 .. n - 1]`. Scanning that suffix and incrementing a counter whenever `arr[j] > arr[idx]` requires no preprocessing or extra memory.",
        coreIdea:
          "For each query index `idx` in `indices`, loop `j` from `idx + 1` to `n - 1` and count how many elements satisfy `arr[j] > arr[idx]`.",
        whyItWorks:
          "Every index `j > idx` is inspected once per query and compared against `arr[idx]`, directly matching the problem definition.",
      },
      visual: {
        title: "Query Scan on arr = [3, 4, 2, 7, 5, 8, 10, 6]",
        caption: "Query idx = 0 counts elements strictly > 3 in suffix [1..7].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "3", highlight: "accent" },
            { index: "1", value: "4", highlight: "success" },
            { index: "2", value: "2", highlight: "dim" },
            { index: "3", value: "7", highlight: "success" },
            { index: "4", value: "5", highlight: "success" },
            { index: "5", value: "8", highlight: "success" },
            { index: "6", value: "10", highlight: "success" },
            { index: "7", value: "6", highlight: "success" },
          ],
          pointers: [{ label: "idx = 0", cellIndex: 0, color: "accent" }],
          bracket: { from: 1, to: 7, label: "6 elements > 3" },
        },
        components: [
          {
            label: "Pivot arr[idx]",
            desc: "Value 3 at index 0 is compared against every element to its right.",
          },
          {
            label: "Suffix Highlight",
            desc: "Green cells (4, 7, 5, 8, 10, 6) are > 3; dim cell (2) is skipped.",
          },
        ],
        walkthroughSteps: [
          "Start at query idx = 0 (arr[0] = 3) with count = 0.",
          "Scan j = 1..7: increment count for 4, 7, 5, 8, 10, 6; skip 2.",
          "Record 6 for query 0, then repeat from j = 6..7 for query idx = 5 (arr[5] = 8 -> count 1).",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty result list `ans`.",
          "For each `idx` in `indices`: initialize `count = 0`.",
          "Loop `j` from `idx + 1` to `arr.size() - 1`; if `arr[j] > arr[idx]`, increment `count`.",
          "Append `count` to `ans` and return `ans` after processing all queries.",
        ],
        pseudocode: `function count_NGE(arr, indices):
    ans <- []
    for idx in indices:
        cnt <- 0
        for j from idx + 1 to length(arr) - 1:
            if arr[j] > arr[idx]:
                cnt <- cnt + 1
        ans.append(cnt)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> count_NGE(vector<int>& arr, vector<int>& indices) {
        int n = static_cast<int>(arr.size());
        vector<int> ans;
        ans.reserve(indices.size());

        for (int idx : indices) {
            int cnt = 0;
            for (int j = idx + 1; j < n; ++j) {
                if (arr[j] > arr[idx]) {
                    cnt++;
                }
            }
            ans.push_back(cnt);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> count_NGE(int[] arr, int[] indices) {
        int n = arr.length;
        List<Integer> ans = new ArrayList<>(indices.length);

        for (int idx : indices) {
            int cnt = 0;
            for (int j = idx + 1; j < n; j++) {
                if (arr[j] > arr[idx]) {
                    cnt++;
                }
            }
            ans.add(cnt);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using strict `arr[j] > arr[idx]` ensures equal elements to the right are excluded from the count.",
          "Reserving/sizing `ans` to `indices.length` avoids repeated reallocations.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same suffix scan and return an integer list matching `indices` order.",
      },
      complexity: {
        time: "O(Q * N)",
        space: "O(1) auxiliary (O(Q) output)",
        timeExplanation:
          "Each of the `Q` queries scans up to `N` elements to the right of `indices[i]`.",
        spaceExplanation:
          "Only a scalar counter is used beyond the returned output array of size `Q`.",
      },
    },
    optimized: {
      label: "Coordinate Compression + Right-to-Left Fenwick Tree (BIT)",
      intuition: {
        thinking:
          "Why does a single monotonic stack fail here? Because a monotonic stack discards smaller intermediate elements that are still strictly greater than earlier elements! Instead, if we scan `arr` from right to left and maintain the frequencies of seen elements in a Fenwick Tree (Binary Indexed Tree) over compressed value ranks, we can compute the exact number of greater elements to the right for EVERY index in O(N log N) and answer each query in O(1).",
        coreIdea:
          "Coordinate-compress the distinct values of `arr` into ranks `1..U`. Walk `i` from `n - 1` down to `0`: the number of elements to the right strictly greater than `arr[i]` is `seenCount - bit.query(rank(arr[i]))`. Store `greaterRight[i]`, then add `rank(arr[i])` to the Fenwick Tree. Finally, map each `idx` in `indices` to `greaterRight[idx]`.",
        whyItWorks:
          "When at index `i`, the Fenwick Tree contains strictly the suffix `arr[i+1 .. n-1]`. `bit.query(r)` returns how many suffix elements have rank `<= r`, so subtracting from `seenCount = (n - 1 - i)` gives the exact count of suffix elements with rank `> r` (strictly greater than `arr[i]`).",
        bruteForceBottleneck:
          "Re-scanning the suffix for every query takes O(Q * N) time, which degrades to O(N^2) when `Q` scales with `N`.",
        eliminatedWork:
          "Precomputes all `N` answers in a single right-to-left Fenwick pass instead of scanning overlapping suffixes repeatedly.",
        techniqueUsed: "Coordinate Compression + Binary Indexed Tree (Fenwick Tree)",
        comparisonWithBruteForce:
          "Reduces total time from O(Q * N) to O(N log N + Q) at the cost of O(N) auxiliary space, scaling effortlessly even when `Q` equals `N`.",
      },
      visual: {
        title: "Right-to-Left Fenwick Tree on [3, 4, 2, 7, 5, 8, 10, 6]",
        caption: "Prefix sum up to rank(v) counts suffix elements <= v; complement gives > v.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Process i = 5 (val = 8, rank = 6)",
              statusNote: "Suffix {10, 6}: seen = 2",
              cells: [
                { label: "BIT(<=6) = 1 (val 6)", highlight: "dim" },
                { label: "> 8 = 2 - 1 = 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Insert val = 8 -> continue down to i = 0",
              statusNote: "Suffix {4, 2, 7, 5, 8, 10, 6}: seen = 7",
              cells: [
                { label: "arr[0] = 3 (rank 2)", highlight: "accent" },
                { label: "BIT(<=2) = 1 (val 2)", highlight: "dim" },
                { label: "> 3 = 7 - 1 = 6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Coordinate Rank Map",
            desc: "Maps sorted unique values `[2,3,4,5,6,7,8,10]` to 1-based ranks `1..8`.",
          },
          {
            label: "Fenwick Tree (BIT)",
            desc: "Supports O(log U) point increments and prefix rank counts as we sweep right-to-left.",
          },
        ],
        walkthroughSteps: [
          "Sort and deduplicate `arr` to assign 1-based ranks (e.g., 2->1, 3->2, ..., 8->6, 10->7).",
          "At i = 5 (val 8), BIT holds {10, 6}. Prefix sum <= rank(8) is 1, so strictly greater = 2 - 1 = 1.",
          "At i = 0 (val 3), BIT holds 7 suffix elements, 1 of which is <= 3, yielding 7 - 1 = 6.",
        ],
      },
      algorithm: {
        steps: [
          "Copy `arr` into `vals`, sort `vals`, and remove duplicates so `vals` holds the `U` distinct values in ascending order.",
          "Create a Fenwick Tree `bit` of size `U + 1` and an array `greaterRight` of size `n`.",
          "Iterate `i` from `n - 1` down to `0`: find 1-based rank `r = lower_bound(vals, arr[i]) + 1`.",
          "Compute `seen = (n - 1) - i` and `greaterRight[i] = seen - bit.query(r)`, then call `bit.add(r, 1)`.",
          "For each `idx` in `indices`, append `greaterRight[idx]` to the answer list and return it.",
        ],
        pseudocode: `function count_NGE(arr, indices):
    vals <- sorted unique elements of arr
    bit <- FenwickTree(size(vals))
    greaterRight <- array of size n
    for i from n - 1 down to 0:
        r <- 1 + index of arr[i] in vals
        seen <- (n - 1) - i
        greaterRight[i] <- seen - bit.query(r)
        bit.add(r, 1)
    return [greaterRight[idx] for idx in indices]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    struct Fenwick {
        int n;
        vector<int> tree;
        Fenwick(int n) : n(n), tree(n + 1, 0) {}

        void add(int idx, int delta) {
            for (; idx <= n; idx += idx & -idx) {
                tree[idx] += delta;
            }
        }

        int query(int idx) const {
            int sum = 0;
            for (; idx > 0; idx -= idx & -idx) {
                sum += tree[idx];
            }
            return sum;
        }
    };

public:
    vector<int> count_NGE(vector<int>& arr, vector<int>& indices) {
        int n = static_cast<int>(arr.size());
        vector<int> vals = arr;
        sort(vals.begin(), vals.end());
        vals.erase(unique(vals.begin(), vals.end()), vals.end());

        Fenwick bit(static_cast<int>(vals.size()));
        vector<int> greaterRight(n, 0);

        for (int i = n - 1; i >= 0; --i) {
            int rank = static_cast<int>(lower_bound(vals.begin(), vals.end(), arr[i]) - vals.begin()) + 1;
            int seenRight = (n - 1) - i;
            // Suffix elements strictly greater than arr[i] = all seen - those <= arr[i]
            greaterRight[i] = seenRight - bit.query(rank);
            bit.add(rank, 1);
        }

        vector<int> ans;
        ans.reserve(indices.size());
        for (int idx : indices) {
            ans.push_back(greaterRight[idx]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Fenwick {
        private final int n;
        private final int[] tree;

        Fenwick(int n) {
            this.n = n;
            this.tree = new int[n + 1];
        }

        void add(int idx, int delta) {
            for (; idx <= n; idx += idx & -idx) {
                tree[idx] += delta;
            }
        }

        int query(int idx) {
            int sum = 0;
            for (; idx > 0; idx -= idx & -idx) {
                sum += tree[idx];
            }
            return sum;
        }
    }

    private int lowerBound(int[] vals, int len, int target) {
        int lo = 0, hi = len;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (vals[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public List<Integer> count_NGE(int[] arr, int[] indices) {
        int n = arr.length;
        int[] sorted = arr.clone();
        Arrays.sort(sorted);

        int uniqueLen = 0;
        for (int v : sorted) {
            if (uniqueLen == 0 || sorted[uniqueLen - 1] != v) {
                sorted[uniqueLen++] = v;
            }
        }

        Fenwick bit = new Fenwick(uniqueLen);
        int[] greaterRight = new int[n];

        for (int i = n - 1; i >= 0; i--) {
            int rank = lowerBound(sorted, uniqueLen, arr[i]) + 1;
            int seenRight = (n - 1) - i;
            // Elements strictly greater = total suffix count minus count of values <= arr[i]
            greaterRight[i] = seenRight - bit.query(rank);
            bit.add(rank, 1);
        }

        List<Integer> ans = new ArrayList<>(indices.length);
        for (int idx : indices) {
            ans.add(greaterRight[idx]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Coordinate compression maps arbitrary `arr[i]` values into `1..U` (`U <= n`), bounding Fenwick memory to O(n) regardless of value magnitude.",
          "Querying `bit.query(rank)` BEFORE `bit.add(rank, 1)` excludes `arr[i]` itself and counts only elements strictly to the right.",
        ],
        equivalenceNote:
          "Both C++ and Java compress unique sorted values identically, perform the same right-to-left Fenwick sweep, and return `greaterRight[idx]` in O(1) per query.",
      },
      complexity: {
        time: "O(N log N + Q)",
        space: "O(N)",
        timeExplanation:
          "Sorting `arr` and performing `N` Fenwick updates/queries takes O(N log N); answering `Q` queries takes O(Q).",
        spaceExplanation:
          "The compressed value array, Fenwick Tree, and `greaterRight` array each use O(N) space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Direct suffix loop for each query index",
          optimized: "Right-to-left Fenwick Tree over coordinate-compressed values",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(Q * N)",
          optimized: "O(N log N + Q)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra memory and faster when Q is very small (e.g., Q <= 5)",
          optimized: "Scales cleanly even when Q approaches N (10^4+ queries)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic O(N^2) if Q = O(N)",
          optimized: "Uses O(N) extra memory and incurs sorting + Fenwick overhead",
        },
      ],
      preferableReason:
        "The Fenwick Tree solution precomputes answers for every index in O(N log N) total time, guaranteeing fast execution regardless of how many queries `Q` are asked.",
      tradeoffNote:
        "Under the constraint `Q <= 100`, the O(Q * N) brute-force scan performs at most `10^6` comparisons with zero extra memory; once `Q > log N`, the Fenwick Tree wins decisively.",
    },
    takeaways: {
      keyConcept:
        "Counting *all* greater elements to the right is an order-statistic (inversion-count) problem rather than a nearest-element monotonic stack problem.",
      algorithmicPattern: "Coordinate Compression + Fenwick Tree (Suffix Order Statistics)",
      commonMistakes: [
        "Trying to solve this with a standard monotonic stack, which only tracks the *next* greater element and loses counts of non-monotonic larger elements.",
        "Using `>=` instead of `>` and accidentally counting equal elements to the right.",
        "Querying `bit.query(rank - 1)` instead of `bit.query(rank)`, which mistakenly counts equal elements as strictly greater.",
      ],
      edgeCases: [
        "All elements equal (`[5, 5, 5, 5]`): every query must return `0`.",
        "Query at the last index (`indices[i] = n - 1`): empty suffix always yields `0`.",
        "Repeated query indices in `indices`: must return the count for each query independently.",
      ],
      interviewTips: [
        "Explicitly clarify why a single monotonic stack does not suffice here, then offer Fenwick Tree or Merge-Sort counting as the O(N log N) solution.",
        "Note that if `Q` is strictly small (like `Q <= 100`), mentioning the O(1)-space direct scan alongside the O(N log N) scaling solution shows strong engineering judgment.",
      ],
      relatedProblemIds: ["next-greater-element", "next-greater-element---2", "lfu-cache"],
    },
  },
  {
    id: "inorder-traversal",
    sequenceNumber: 277,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--theory-and-traversals",
    topicTitle: "Theory/Traversals",
    title: "Inorder Traversal",
    difficulty: "Basic",
    topicTags: ["Binary Trees", "Recursion & Backtracking"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/inorder-traversal",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return the inorder traversal of its node values (`Left -> Root -> Right`).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree where each `TreeNode` stores an integer `data`.",
      outputFormat:
        "Return a list/vector of integers representing the inorder visit sequence.",
      constraints: [
        "0 <= Number of Nodes <= 100 (implementations handle empty and large trees cleanly)",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[4, 4, 2, 1]",
          explanation:
            "Left child 4 has left leaf 4 and right leaf 2, yielding [4, 4, 2], followed by root 1.",
        },
        {
          input: "root = [1, null, 2, 3]",
          output: "[1, 3, 2]",
          explanation:
            "Root 1 has no left child, so 1 is visited first; in its right subtree, 3 precedes 2.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> inorder(TreeNode* root)` | Java: `public List<Integer> inorder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive Depth-First Traversal",
      intuition: {
        thinking:
          "Inorder traversal is defined recursively: visit the entire left subtree, record the current node, and then visit the entire right subtree. Translating that definition directly into recursion relies on the call stack to remember ancestors.",
        coreIdea:
          "Define `dfs(node, res)` that returns immediately when `node == null`, recurses on `node->left`, appends `node->data`, and recurses on `node->right`.",
        whyItWorks:
          "The call stack naturally suspends each parent node until its left subtree finishes and resumes it before descending into its right subtree.",
      },
      visual: {
        title: "Recursive Inorder on [1, 4, null, 4, 2]",
        caption: "Left subtree [4, 4, 2] resolves completely before root 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "#4", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "#2", highlight: "success" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "#1", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "#3", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
          ],
        },
        components: [
          {
            label: "Call Stack Frame",
            desc: "Holds parent nodes (1, then 4) while descending leftward to leaf 4 (#1).",
          },
          {
            label: "Visit Rank (#1..#4)",
            desc: "Shows exact inorder emission sequence: 4 (#1) -> 4 (#2) -> 2 (#3) -> 1 (#4).",
          },
        ],
        walkthroughSteps: [
          "Descend from 1 -> 4 -> 4 (leaf), emit 4 (#1).",
          "Unwind to parent 4, emit 4 (#2), then descend right to 2 and emit 2 (#3).",
          "Unwind to root 1, emit 1 (#4); right child is null, returning [4, 4, 2, 1].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty list `ans`.",
          "Call helper `dfs(root)`: if `node == null`, return.",
          "Recursively call `dfs(node->left)`, append `node->data` to `ans`, then recursively call `dfs(node->right)`.",
          "Return `ans`.",
        ],
        pseudocode: `function inorder(root):
    ans <- []
    dfs(node):
        if node == null: return
        dfs(node.left)
        ans.append(node.data)
        dfs(node.right)
    dfs(root)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, vector<int>& ans) {
        if (node == nullptr) return;
        dfs(node->left, ans);
        ans.push_back(node->data);
        dfs(node->right, ans);
    }

public:
    vector<int> inorder(TreeNode* root) {
        vector<int> ans;
        dfs(root, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, List<Integer> ans) {
        if (node == null) return;
        dfs(node.left, ans);
        ans.add(node.data);
        dfs(node.right, ans);
    }

    public List<Integer> inorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        dfs(root, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Base case `if (node == null) return;` safely handles both empty trees (`root == null`) and missing children.",
          "Passing `ans` by reference avoids building and concatenating intermediate vectors per subtree.",
        ],
        equivalenceNote:
          "Both C++ and Java execute standard Left -> Root -> Right recursion with identical visit order.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack (O(N) worst case)",
        timeExplanation: "Every node is visited once in constant time per frame.",
        spaceExplanation:
          "Recursion depth equals tree height `H`, which is O(log N) for balanced trees and O(N) for skewed trees.",
      },
    },
    optimized: {
      label: "Morris Inorder Traversal (O(1) Auxiliary Space)",
      intuition: {
        thinking:
          "Why does standard recursive or stack-based traversal need O(H) memory? Only to find the way back up to `curr` after finishing `curr->left`. Notice that the rightmost node of `curr->left` (the inorder predecessor) always has a `nullptr` right pointer—so we can temporarily thread `pred->right = curr` to walk back up without any stack!",
        coreIdea:
          "Maintain pointer `curr = root`. If `curr->left == nullptr`, record `curr->data` and move `curr = curr->right`. Otherwise, locate the rightmost node `pred` in `curr->left`: if `pred->right == nullptr`, create thread `pred->right = curr` and move `curr = curr->left`; if `pred->right == curr`, remove the thread (`pred->right = nullptr`), record `curr->data`, and move `curr = curr->right`.",
        whyItWorks:
          "Each node's left subtree is entered via `pred->right = curr` on the first visit and returned to `curr` via that exact thread once the left subtree finishes, at which point the thread is cleanly restored to `nullptr` before visiting `curr` and moving right.",
        bruteForceBottleneck:
          "Recursive DFS (and explicit stack traversal) consumes O(H) auxiliary stack space, which reaches O(N) on skewed trees.",
        eliminatedWork:
          "Eliminates the O(H) call stack / explicit stack completely by reusing empty right pointers of inorder predecessors as temporary return threads.",
        techniqueUsed: "Morris Traversal (Threaded Binary Tree)",
        comparisonWithBruteForce:
          "Matches O(N) time while dropping auxiliary space from O(H) down to strict O(1), and guarantees the input tree is unmodified upon completion.",
      },
      visual: {
        title: "Morris Threading on [1, 4, null, 4, 2]",
        caption: "Temporary dashed thread 2 -> 1 lets traversal return to root 1 without a stack.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "curr", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "L", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "pred(4)", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "pred(1)", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a" },
            { from: "n4a", to: "n4b" },
            { from: "n4a", to: "n2" },
            { from: "n2", to: "n1", label: "thread", dashed: true, highlight: true },
          ],
        },
        components: [
          {
            label: "Predecessor Thread",
            desc: "Dashed edge `2 -> 1` temporarily links the rightmost node of 1's left subtree back to 1.",
          },
          {
            label: "Thread Cleanup",
            desc: "When `curr` reaches 1 a second time via `2->right`, it resets `2->right = null` and emits 1.",
          },
        ],
        walkthroughSteps: [
          "At 1: find predecessor 2 in left subtree, set 2.right = 1, move curr = 4.",
          "At 4: find predecessor 4 (left leaf), set 4.right = 4(parent), move curr = 4(leaf).",
          "Emit 4(leaf), follow thread back to 4(parent), cut thread, emit 4, move to 2, emit 2, follow thread to 1, cut thread, emit 1.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `curr = root` and empty list `ans`.",
          "While `curr != null`: if `curr->left == null`, append `curr->data` to `ans` and set `curr = curr->right`.",
          "Otherwise, set `pred = curr->left` and advance `pred = pred->right` while `pred->right != null && pred->right != curr`.",
          "If `pred->right == null`: create thread `pred->right = curr` and move `curr = curr->left`.",
          "Else (`pred->right == curr`): restore `pred->right = null`, append `curr->data` to `ans`, and move `curr = curr->right`.",
        ],
        pseudocode: `function inorder(root):
    ans <- []
    curr <- root
    while curr != null:
        if curr.left == null:
            ans.append(curr.data)
            curr <- curr.right
        else:
            pred <- curr.left
            while pred.right != null and pred.right != curr:
                pred <- pred.right
            if pred.right == null:
                pred.right <- curr
                curr <- curr.left
            else:
                pred.right <- null
                ans.append(curr.data)
                curr <- curr.right
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> inorder(TreeNode* root) {
        vector<int> ans;
        TreeNode* curr = root;

        while (curr != nullptr) {
            if (curr->left == nullptr) {
                ans.push_back(curr->data);
                curr = curr->right;
            } else {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr && pred->right != curr) {
                    pred = pred->right;
                }

                if (pred->right == nullptr) {
                    // Thread predecessor back to curr so we can return without a stack
                    pred->right = curr;
                    curr = curr->left;
                } else {
                    pred->right = nullptr;
                    ans.push_back(curr->data);
                    curr = curr->right;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<Integer> inorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        TreeNode curr = root;

        while (curr != null) {
            if (curr.left == null) {
                ans.add(curr.data);
                curr = curr.right;
            } else {
                TreeNode pred = curr.left;
                while (pred.right != null && pred.right != curr) {
                    pred = pred.right;
                }

                if (pred.right == null) {
                    // Thread predecessor to curr before descending into left subtree
                    pred.right = curr;
                    curr = curr.left;
                } else {
                    pred.right = null;
                    ans.add(curr.data);
                    curr = curr.right;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The loop `while (pred->right != nullptr && pred->right != curr)` detects whether we are seeing `curr` for the first time or returning via an existing thread.",
          "Always resetting `pred->right = nullptr` ensures the tree's original pointer structure is 100% restored before returning.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical Morris pointer threading in O(1) auxiliary space with zero recursion.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Each edge in the binary tree is traversed at most 3 times (once descending left, once finding predecessor, once restoring the thread), giving amortized O(N) total work.",
        spaceExplanation:
          "Only two node pointers (`curr` and `pred`) are allocated outside the returned output list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive DFS (implicit call stack)",
          optimized: "Morris Inorder Traversal (predecessor threading)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) auxiliary (O(N) skewed)",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very concise, read-only on tree nodes, easy to verify",
          optimized: "Zero extra stack memory; safe against stack overflow on deep trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Risk of stack overflow when tree depth is large",
          optimized: "Temporarily mutates right pointers during traversal (not thread-safe for concurrent readers)",
        },
      ],
      preferableReason:
        "Morris Traversal achieves the theoretical optimum of O(N) time and O(1) auxiliary space while still leaving the tree restored at the end.",
      tradeoffNote:
        "If the tree is immutable/shared concurrently across threads, use recursive or explicit-stack O(H) traversal; otherwise Morris traversal saves stack memory.",
    },
    takeaways: {
      keyConcept:
        "Inorder traversal visits Left -> Root -> Right; Morris threading encodes the return path in unused `right` pointers of inorder predecessors.",
      algorithmicPattern: "Tree DFS / Morris Threaded Traversal",
      commonMistakes: [
        "Forgetting to restore `pred->right = null`, which leaves cycles in the binary tree.",
        "Confusing `pred->right != curr` condition, causing an infinite loop when revisiting `curr`.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> returns `[]`.",
        "Left-skewed tree -> visits nodes from deepest leaf back up to root.",
        "Single-node tree -> returns `[root.data]`.",
      ],
      interviewTips: [
        "Walk through why Morris Traversal is still O(N) despite the inner `while` loop: each node's right-spine path in its left subtree is disjoint across ancestors.",
        "Recall that inorder traversal of a Binary Search Tree yields elements in non-decreasing sorted order.",
      ],
      relatedProblemIds: ["preorder-traversal", "postorder-traversal", "pre,-post,-inorder-in-one-traversal"],
    },
  },
  {
    id: "preorder-traversal",
    sequenceNumber: 278,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--theory-and-traversals",
    topicTitle: "Theory/Traversals",
    title: "Preorder Traversal",
    difficulty: "Basic",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/preorder-traversal",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-preorder-traversal/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return the preorder traversal of its node values (`Root -> Left -> Right`).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree where each `TreeNode` holds an integer `data`.",
      outputFormat:
        "Return a list/vector of integers in preorder sequence.",
      constraints: [
        "0 <= Number of Nodes <= 100",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[1, 4, 4, 2]",
          explanation:
            "Visit root 1 first, then left child 4, then its left leaf 4, then its right leaf 2.",
        },
        {
          input: "root = [1]",
          output: "[1]",
          explanation: "Only the root node exists, so preorder returns [1].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> preorder(TreeNode* root)` | Java: `public List<Integer> preorder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive Depth-First Traversal",
      intuition: {
        thinking:
          "Preorder processes the current node as soon as it is entered, then recursively processes the left subtree and finally the right subtree.",
        coreIdea:
          "In `dfs(node, ans)`, return if `node == null`; otherwise append `node->data`, recurse `dfs(node->left, ans)`, and recurse `dfs(node->right, ans)`.",
        whyItWorks:
          "Recording `node->data` before either recursive call guarantees every ancestor appears before all of its descendants, and left descendants appear before right ones.",
      },
      visual: {
        title: "Recursive Preorder on [1, 4, null, 4, 2]",
        caption: "Nodes are recorded upon first entry: 1 -> 4 -> 4 -> 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "#1", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "#2", highlight: "success" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "#3", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "#4", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
          ],
        },
        components: [
          {
            label: "Root-First Recording",
            desc: "Value is emitted before recursing into `left` or `right`.",
          },
          {
            label: "Call Stack Backtracking",
            desc: "Returns to node 4 (#2) after leaf 4 (#3) to visit right leaf 2 (#4).",
          },
        ],
        walkthroughSteps: [
          "Enter root 1 -> emit 1 (#1), descend left to 4.",
          "Enter 4 -> emit 4 (#2), descend left to leaf 4 -> emit 4 (#3).",
          "Backtrack to parent 4, descend right to 2 -> emit 2 (#4); return [1, 4, 4, 2].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty list `ans`.",
          "Define `dfs(node)`: if `node == null`, return.",
          "Append `node->data`, call `dfs(node->left)`, then call `dfs(node->right)`.",
          "Invoke `dfs(root)` and return `ans`.",
        ],
        pseudocode: `function preorder(root):
    ans <- []
    dfs(node):
        if node == null: return
        ans.append(node.data)
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, vector<int>& ans) {
        if (node == nullptr) return;
        ans.push_back(node->data);
        dfs(node->left, ans);
        dfs(node->right, ans);
    }

public:
    vector<int> preorder(TreeNode* root) {
        vector<int> ans;
        dfs(root, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, List<Integer> ans) {
        if (node == null) return;
        ans.add(node.data);
        dfs(node.left, ans);
        dfs(node.right, ans);
    }

    public List<Integer> preorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        dfs(root, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Appending `node->data` before `dfs(node->left)` is the only structural difference from recursive inorder.",
          "Handles `root == nullptr` directly via the base case.",
        ],
        equivalenceNote:
          "C++ and Java execute identical recursive Root -> Left -> Right traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack (O(N) worst case)",
        timeExplanation: "Visits every node once.",
        spaceExplanation: "Call stack depth reaches tree height `H`.",
      },
    },
    optimized: {
      label: "Morris Preorder Traversal (O(1) Auxiliary Space)",
      intuition: {
        thinking:
          "Just like Morris Inorder, we can thread the rightmost node of `curr->left` back to `curr` so we don't need a stack. The only change for Preorder is *when* we emit `curr->data`: we emit it on the FIRST visit (when creating `pred->right = curr`) rather than on the return visit.",
        coreIdea:
          "Start at `curr = root`. If `curr->left == null`, emit `curr->data` and move `curr = curr->right`. Otherwise find `pred` in `curr->left`: if `pred->right == null`, emit `curr->data` right now, set `pred->right = curr`, and descend `curr = curr->left`; if `pred->right == curr`, remove the thread (`pred->right = null`) and move `curr = curr->right`.",
        whyItWorks:
          "Emitting `curr->data` when creating the thread ensures `curr` is recorded before entering its left subtree, and removing the thread on the second visit cleanly moves to `curr->right` without duplicating `curr`.",
        bruteForceBottleneck:
          "Recursive DFS uses O(H) stack memory, up to O(N) on skewed trees.",
        eliminatedWork:
          "Removes recursion/explicit stack allocation completely using O(1) predecessor threading.",
        techniqueUsed: "Morris Preorder Traversal",
        comparisonWithBruteForce:
          "Keeps O(N) runtime while cutting auxiliary space from O(H) to O(1).",
      },
      visual: {
        title: "Morris Preorder on [1, 4, null, 4, 2]",
        caption: "Emit on thread creation (1 -> 4 -> 4 -> 2), cut thread on return.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "emit #1", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "emit #2", highlight: "success" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "emit #3", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "emit #4", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2" },
            { from: "n2", to: "n1", label: "thread", dashed: true },
          ],
        },
        components: [
          {
            label: "Emit on First Visit",
            desc: "Whenever `pred->right == null`, `curr` is emitted before setting `pred->right = curr` and moving left.",
          },
          {
            label: "Thread Teardown",
            desc: "On the second arrival at `curr`, `pred->right = null` restores the tree and advances `curr = curr->right`.",
          },
        ],
        walkthroughSteps: [
          "At 1: pred is 2; 2.right is null -> emit 1, set 2.right = 1, move curr = 4.",
          "At 4: pred is 4(leaf); emit 4, set 4(leaf).right = 4, move curr = 4(leaf).",
          "At 4(leaf): left is null -> emit 4, follow thread to 4, cut thread, move to 2 -> emit 2, follow thread to 1, cut thread, finish.",
        ],
      },
      algorithm: {
        steps: [
          "Set `curr = root` and `ans = []`.",
          "While `curr != null`: if `curr->left == null`, append `curr->data` and set `curr = curr->right`.",
          "Else find rightmost node `pred` in `curr->left` stopping if `pred->right == null` or `pred->right == curr`.",
          "If `pred->right == null`: append `curr->data` (first visit!), set `pred->right = curr`, and move `curr = curr->left`.",
          "Else: reset `pred->right = null` and move `curr = curr->right`.",
        ],
        pseudocode: `function preorder(root):
    ans <- []
    curr <- root
    while curr != null:
        if curr.left == null:
            ans.append(curr.data)
            curr <- curr.right
        else:
            pred <- curr.left
            while pred.right != null and pred.right != curr:
                pred <- pred.right
            if pred.right == null:
                ans.append(curr.data)
                pred.right <- curr
                curr <- curr.left
            else:
                pred.right <- null
                curr <- curr.right
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> preorder(TreeNode* root) {
        vector<int> ans;
        TreeNode* curr = root;

        while (curr != nullptr) {
            if (curr->left == nullptr) {
                ans.push_back(curr->data);
                curr = curr->right;
            } else {
                TreeNode* pred = curr->left;
                while (pred->right != nullptr && pred->right != curr) {
                    pred = pred->right;
                }

                if (pred->right == nullptr) {
                    // Record node on initial entry before threading and moving left
                    ans.push_back(curr->data);
                    pred->right = curr;
                    curr = curr->left;
                } else {
                    pred->right = nullptr;
                    curr = curr->right;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<Integer> preorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        TreeNode curr = root;

        while (curr != null) {
            if (curr.left == null) {
                ans.add(curr.data);
                curr = curr.right;
            } else {
                TreeNode pred = curr.left;
                while (pred.right != null && pred.right != curr) {
                    pred = pred.right;
                }

                if (pred.right == null) {
                    // Emit curr on first visit, thread predecessor, and go left
                    ans.add(curr.data);
                    pred.right = curr;
                    curr = curr.left;
                } else {
                    pred.right = null;
                    curr = curr.right;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Moving `ans.push_back(curr->data)` from the `else` branch (inorder) to the `if (pred->right == nullptr)` branch switches Morris traversal from Inorder to Preorder.",
          "All temporary threads are removed in the `else` branch so the input tree remains intact.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical O(1)-space Morris Preorder traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary",
        timeExplanation: "Every tree edge is traversed at most three times.",
        spaceExplanation: "Uses only constant pointer variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive DFS",
          optimized: "Morris Preorder Traversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple, read-only, trivial to write in interviews",
          optimized: "Constant auxiliary space; immune to call-stack overflow",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) stack frames on degenerate skewed trees",
          optimized: "Temporarily modifies tree pointers during traversal",
        },
      ],
      preferableReason:
        "Morris Preorder achieves O(N) time with strictly O(1) auxiliary space, avoiding recursion stack overhead.",
      tradeoffNote:
        "Recursive or explicit-stack preorder is preferable when the tree structure is read-only/shared concurrently; Morris is ideal when O(1) extra space is required.",
    },
    takeaways: {
      keyConcept:
        "Preorder visits Root -> Left -> Right; in Morris traversal, shifting the emission from the thread-removal branch to the thread-creation branch converts Inorder into Preorder.",
      algorithmicPattern: "Tree DFS / Morris Threaded Traversal",
      commonMistakes: [
        "Emitting `curr->data` in both branches of Morris traversal, which duplicates internal nodes.",
        "Pushing left before right onto an explicit iterative stack (must push right first so left pops first).",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[]`.",
        "Single node `[1]` -> `[1]`.",
        "Right-skewed chain -> visits top to bottom without creating any threads.",
      ],
      interviewTips: [
        "Highlight the single-line difference between Morris Inorder and Morris Preorder.",
        "Remember that Preorder + Inorder (with unique values) uniquely reconstructs a binary tree.",
      ],
      relatedProblemIds: ["inorder-traversal", "postorder-traversal", "pre,-post,-inorder-in-one-traversal"],
    },
  },
  {
    id: "postorder-traversal",
    sequenceNumber: 279,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--theory-and-traversals",
    topicTitle: "Theory/Traversals",
    title: "Postorder Traversal",
    difficulty: "Basic",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/postorder-traversal",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-postorder-traversal/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return the postorder traversal of its node values (`Left -> Right -> Root`).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree with integer field `data`.",
      outputFormat:
        "Return a list/vector of integers in postorder visit order.",
      constraints: [
        "0 <= Number of Nodes <= 100",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[4, 2, 4, 1]",
          explanation:
            "Leaves 4 and 2 are visited before their parent 4, and root 1 is visited last.",
        },
        {
          input: "root = [1, null, 2, 3]",
          output: "[3, 2, 1]",
          explanation:
            "Deepest leaf 3 is emitted first, then parent 2, then root 1.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> postorder(TreeNode* root)` | Java: `public List<Integer> postorder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Recursive Depth-First Traversal",
      intuition: {
        thinking:
          "Postorder requires both subtrees of a node to finish completely before the node itself is processed. Recursion naturally evaluates `left`, then `right`, and appends `node->data` on the way back up.",
        coreIdea:
          "Define `dfs(node, ans)` returning on `null`, recursing on `node->left`, then `node->right`, and finally appending `node->data`.",
        whyItWorks:
          "Every parent remains suspended on the call stack until both child subtrees have returned, guaranteeing `Left -> Right -> Root`.",
      },
      visual: {
        title: "Recursive Postorder on [1, 4, null, 4, 2]",
        caption: "Children complete before parents: 4 -> 2 -> 4 -> 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "#4", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "#3", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "#1", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "#2", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b", highlight: true },
            { from: "n4a", to: "n2", highlight: true },
          ],
        },
        components: [
          {
            label: "Bottom-Up Unwind",
            desc: "Leaves 4 (#1) and 2 (#2) emit before their parent 4 (#3).",
          },
          {
            label: "Root Last",
            desc: "Root 1 (#4) is emitted only after its entire left and right subtrees complete.",
          },
        ],
        walkthroughSteps: [
          "Recurse down 1 -> 4 -> 4(leaf) and emit 4 (#1).",
          "Visit sibling 2 and emit 2 (#2), then unwind to parent 4 and emit 4 (#3).",
          "Unwind to root 1 (right child null) and emit 1 (#4), yielding [4, 2, 4, 1].",
        ],
      },
      algorithm: {
        steps: [
          "Create empty result list `ans`.",
          "Define `dfs(node)`: if `node == null`, return.",
          "Call `dfs(node->left)`, then `dfs(node->right)`, then append `node->data` to `ans`.",
          "Invoke `dfs(root)` and return `ans`.",
        ],
        pseudocode: `function postorder(root):
    ans <- []
    dfs(node):
        if node == null: return
        dfs(node.left)
        dfs(node.right)
        ans.append(node.data)
    dfs(root)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, vector<int>& ans) {
        if (node == nullptr) return;
        dfs(node->left, ans);
        dfs(node->right, ans);
        ans.push_back(node->data);
    }

public:
    vector<int> postorder(TreeNode* root) {
        vector<int> ans;
        dfs(root, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, List<Integer> ans) {
        if (node == null) return;
        dfs(node.left, ans);
        dfs(node.right, ans);
        ans.add(node.data);
    }

    public List<Integer> postorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        dfs(root, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Both `left` and `right` recursive calls finish before `ans.push_back` / `ans.add` runs.",
          "Empty trees return an empty vector/list immediately.",
        ],
        equivalenceNote:
          "C++ and Java execute identical Left -> Right -> Root recursion.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack (O(N) worst case)",
        timeExplanation: "Visits every node once.",
        spaceExplanation: "Call stack depth equals height `H`.",
      },
    },
    optimized: {
      label: "Morris Reverse-Preorder + Reverse (O(1) Auxiliary Space)",
      intuition: {
        thinking:
          "Postorder (`Left -> Right -> Root`) is the exact reverse of `Root -> Right -> Left` (mirrored preorder)! Since Morris Preorder runs in O(1) auxiliary space, running its mirror image (`Root -> Right -> Left` by threading the leftmost node of `curr->right` back to `curr`) and reversing the collected output gives Postorder in O(1) auxiliary space.",
        coreIdea:
          "Run mirrored Morris Preorder with `left` and `right` roles swapped: if `curr->right == null`, append `curr->data` and move `curr = curr->left`. Otherwise find the leftmost node `succ` in `curr->right`: if `succ->left == null`, append `curr->data`, set `succ->left = curr`, and move `curr = curr->right`; else clear `succ->left = null` and move `curr = curr->left`. Finally reverse `ans` in place.",
        whyItWorks:
          "The mirrored Morris loop produces the exact `Root -> Right -> Left` sequence with all threads restored; reversing that sequence transforms it into `Left -> Right -> Root`, which is Postorder.",
        bruteForceBottleneck:
          "Recursive DFS and 1/2-stack iterative postorder all require O(H) auxiliary stack space.",
        eliminatedWork:
          "Eliminates the O(H) recursion/explicit stack completely by threading empty `left` pointers in the right subtree and reversing the output array in place.",
        techniqueUsed: "Mirrored Morris Traversal + In-Place Reversal",
        comparisonWithBruteForce:
          "Maintains O(N) time while reducing auxiliary space from O(H) to O(1) and restoring every tree pointer.",
      },
      visual: {
        title: "Mirrored Morris + Reverse on [1, 4, null, 4, 2]",
        caption: "Collect Root->Right->Left [1, 4, 2, 4], then reverse to [4, 2, 4, 1].",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "1st -> rev #4", highlight: "accent" },
            { id: "n4a", x: 100, y: 106, label: "4", sub: "2nd -> rev #3", highlight: "warn" },
            { id: "n4b", x: 50, y: 176, label: "4", sub: "4th -> rev #1", highlight: "success" },
            { id: "n2", x: 150, y: 176, label: "2", sub: "3rd -> rev #2", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n4a", highlight: true },
            { from: "n4a", to: "n4b" },
            { from: "n4a", to: "n2", highlight: true },
            { from: "n2", to: "n4a", label: "left-thread", dashed: true },
          ],
        },
        components: [
          {
            label: "Mirrored Thread",
            desc: "Threads the leftmost node of `curr->right` (`succ->left = curr`) instead of `pred->right`.",
          },
          {
            label: "In-Place Reverse",
            desc: "Reversing `[1, 4, 2, 4]` produces the exact postorder `[4, 2, 4, 1]`.",
          },
        ],
        walkthroughSteps: [
          "At 1: right is null -> emit 1, move left to 4.",
          "At 4: right is 2 -> emit 4, thread 2.left = 4, move right to 2 -> emit 2, follow thread back to 4, cut thread, move left to 4(leaf) -> emit 4.",
          "Reverse collected `[1, 4, 2, 4]` in place to obtain `[4, 2, 4, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "Set `curr = root` and empty list `ans`.",
          "While `curr != null`: if `curr->right == null`, append `curr->data` and move `curr = curr->left`.",
          "Else find leftmost node `succ` in `curr->right` while `succ->left != null && succ->left != curr`.",
          "If `succ->left == null`: append `curr->data`, set `succ->left = curr`, and move `curr = curr->right`.",
          "Else: restore `succ->left = null` and move `curr = curr->left`.",
          "Reverse `ans` in place and return `ans`.",
        ],
        pseudocode: `function postorder(root):
    ans <- []
    curr <- root
    while curr != null:
        if curr.right == null:
            ans.append(curr.data)
            curr <- curr.left
        else:
            succ <- curr.right
            while succ.left != null and succ.left != curr:
                succ <- succ.left
            if succ.left == null:
                ans.append(curr.data)
                succ.left <- curr
                curr <- curr.right
            else:
                succ.left <- null
                curr <- curr.left
    reverse(ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> postorder(TreeNode* root) {
        vector<int> ans;
        TreeNode* curr = root;

        // Mirrored Morris Preorder: Root -> Right -> Left
        while (curr != nullptr) {
            if (curr->right == nullptr) {
                ans.push_back(curr->data);
                curr = curr->left;
            } else {
                TreeNode* succ = curr->right;
                while (succ->left != nullptr && succ->left != curr) {
                    succ = succ->left;
                }

                if (succ->left == nullptr) {
                    ans.push_back(curr->data);
                    succ->left = curr;
                    curr = curr->right;
                } else {
                    succ->left = nullptr;
                    curr = curr->left;
                }
            }
        }

        // Reversing Root -> Right -> Left yields Left -> Right -> Root (Postorder)
        reverse(ans.begin(), ans.end());
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<Integer> postorder(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        TreeNode curr = root;

        // Collect Root -> Right -> Left via mirrored Morris threading
        while (curr != null) {
            if (curr.right == null) {
                ans.add(curr.data);
                curr = curr.left;
            } else {
                TreeNode succ = curr.right;
                while (succ.left != null && succ.left != curr) {
                    succ = succ.left;
                }

                if (succ.left == null) {
                    ans.add(curr.data);
                    succ.left = curr;
                    curr = curr.right;
                } else {
                    succ.left = null;
                    curr = curr.left;
                }
            }
        }

        // Reversing Root -> Right -> Left gives exact Postorder
        Collections.reverse(ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Swapping `left` and `right` in Morris Preorder traverses `Root -> Right -> Left` without touching any stack.",
          "`reverse(ans.begin(), ans.end())` / `Collections.reverse(ans)` runs in O(N) time and O(1) extra space.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical mirrored Morris traversal followed by an in-place list reversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1) auxiliary",
        timeExplanation:
          "Each edge is visited at most 3 times during Morris traversal, plus O(N/2) swaps for reversing the output.",
        spaceExplanation:
          "Only constant pointers (`curr`, `succ`) are used outside the output array.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive DFS",
          optimized: "Mirrored Morris Traversal + Output Reversal",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(1) auxiliary",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal code, read-only, streams nodes directly without reversing",
          optimized: "Constant O(1) auxiliary space with zero stack overflow risk",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(N) stack depth on skewed trees",
          optimized: "Temporarily mutates `left` pointers and requires reversing the output list",
        },
      ],
      preferableReason:
        "Mirrored Morris Traversal + Reversal achieves O(N) time and O(1) auxiliary space, eliminating all stack allocations.",
      tradeoffNote:
        "If nodes must be processed online (streamed one-by-one without waiting to reverse the output), use recursive or explicit 1-stack postorder.",
    },
    takeaways: {
      keyConcept:
        "Postorder (`Left -> Right -> Root`) is the reverse of mirrored preorder (`Root -> Right -> Left`).",
      algorithmicPattern: "Tree DFS / Mirrored Morris Traversal",
      commonMistakes: [
        "Forgetting to reverse the collected list after mirrored Morris traversal.",
        "Threading `succ->right` instead of `succ->left` when mirroring Morris Preorder.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[]`.",
        "Single node -> `[root.data]`.",
        "Skewed trees (all-left or all-right) -> reverses node sequence bottom-up.",
      ],
      interviewTips: [
        "Also know the 1-stack iterative postorder (`lastVisited` pointer) in case an interviewer asks for read-only O(1)-mutation streaming.",
        "Postorder is the foundation for bottom-up tree DP problems such as tree height, diameter, and subtree deletion.",
      ],
      relatedProblemIds: ["inorder-traversal", "preorder-traversal", "pre,-post,-inorder-in-one-traversal"],
    },
  },
  {
    id: "level-order-traversal",
    sequenceNumber: 280,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--theory-and-traversals",
    topicTitle: "Theory/Traversals",
    title: "Level Order Traversal",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/level-order-traversal",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/binary-tree-level-order-traversal",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its level-order (breadth-first) traversal as a list of levels, where each level contains node values ordered from left to right.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a 2D list/vector `levels` where `levels[d]` contains all node values at depth `d` from left to right.",
      constraints: [
        "0 <= Number of Nodes <= 2000",
        "-1000 <= TreeNode.data <= 1000",
      ],
      examples: [
        {
          input: "root = [3, 9, 20, null, null, 15, 7]",
          output: "[[3], [9, 20], [15, 7]]",
          explanation:
            "Depth 0 has [3], depth 1 has [9, 20], and depth 2 has [15, 7].",
        },
        {
          input: "root = [1, 4, null, 4, 2]",
          output: "[[1], [4], [4, 2]]",
          explanation:
            "Depth 0 has [1], depth 1 has [4], and depth 2 has [4, 2].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> levelOrder(TreeNode* root)` | Java: `public List<List<Integer>> levelOrder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Per-Level Height-Bounded DFS",
      intuition: {
        thinking:
          "Without a queue, we can first compute the height `H` of the tree and then run `H` separate depth-first passes, where pass `d` descends down the tree and collects every node sitting at depth `d` from left to right.",
        coreIdea:
          "Compute `H = height(root)`. For each `targetDepth` from `0` to `H - 1`, run a recursive DFS `collectLevel(node, targetDepth, levelVec)` that appends `node->data` when `targetDepth == 0`, otherwise recurses left then right with `targetDepth - 1`.",
        whyItWorks:
          "Visiting left before right in each depth-limited DFS ensures nodes at `targetDepth` are appended strictly from left to right.",
      },
      visual: {
        title: "Depth-by-Depth DFS on [3, 9, 20, null, null, 15, 7]",
        caption: "Each pass d=0, 1, 2 traverses from root down to depth d.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 170, y: 36, label: "3", sub: "d=0", highlight: "accent" },
            { id: "n9", x: 95, y: 106, label: "9", sub: "d=1", highlight: "success" },
            { id: "n20", x: 245, y: 106, label: "20", sub: "d=1", highlight: "success" },
            { id: "n15", x: 195, y: 176, label: "15", sub: "d=2", highlight: "warn" },
            { id: "n7", x: 295, y: 176, label: "7", sub: "d=2", highlight: "warn" },
          ],
          edges: [
            { from: "n3", to: "n9" },
            { from: "n3", to: "n20", highlight: true },
            { from: "n20", to: "n15", highlight: true },
            { from: "n20", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Height Computation",
            desc: "Finds `H = 3` so passes run for `d = 0, 1, 2`.",
          },
          {
            label: "Repeated Prefix Traversal",
            desc: "Pass `d = 2` re-visits nodes 3, 9, and 20 just to reach leaves 15 and 7.",
          },
        ],
        walkthroughSteps: [
          "Compute tree height H = 3.",
          "Pass d=0 collects [3]; pass d=1 collects [9, 20]; pass d=2 re-descends from root to collect [15, 7].",
          "Combine into [[3], [9, 20], [15, 7]].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Compute `h = height(root)` recursively.",
          "For `d` from `0` to `h - 1`: create `level = []`, call `collectLevel(root, d, level)`, and append `level` to `ans`.",
          "Return `ans`.",
        ],
        pseudocode: `function levelOrder(root):
    h <- height(root)
    ans <- []
    for d from 0 to h - 1:
        level <- []
        collectLevel(root, d, level)
        ans.append(level)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int height(TreeNode* node) {
        if (node == nullptr) return 0;
        return 1 + max(height(node->left), height(node->right));
    }

    void collectLevel(TreeNode* node, int dist, vector<int>& level) {
        if (node == nullptr) return;
        if (dist == 0) {
            level.push_back(node->data);
            return;
        }
        collectLevel(node->left, dist - 1, level);
        collectLevel(node->right, dist - 1, level);
    }

public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        int h = height(root);
        vector<vector<int>> ans;
        ans.reserve(h);
        for (int d = 0; d < h; ++d) {
            vector<int> level;
            collectLevel(root, d, level);
            ans.push_back(std::move(level));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }

    private void collectLevel(TreeNode node, int dist, List<Integer> level) {
        if (node == null) return;
        if (dist == 0) {
            level.add(node.data);
            return;
        }
        collectLevel(node.left, dist - 1, level);
        collectLevel(node.right, dist - 1, level);
    }

    public List<List<Integer>> levelOrder(TreeNode root) {
        int h = height(root);
        List<List<Integer>> ans = new ArrayList<>(h);
        for (int d = 0; d < h; d++) {
            List<Integer> level = new ArrayList<>();
            collectLevel(root, d, level);
            ans.add(level);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Stopping recursion immediately when `dist == 0` avoids descending deeper than the target level.",
          "If `root == nullptr`, `height(root)` is `0`, so the loop does zero iterations and returns `[]`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute tree height first and collect each level via identical left-to-right DFS passes.",
      },
      complexity: {
        time: "O(N * H) (O(N^2) worst case)",
        space: "O(H) auxiliary recursion stack",
        timeExplanation:
          "For a skewed tree (`H = N`), collecting levels `0..N-1` takes `1 + 2 + ... + N = O(N^2)` work.",
        spaceExplanation: "Call stack depth reaches `H` without any queue allocation.",
      },
    },
    optimized: {
      label: "Queue-Based Breadth-First Search (BFS)",
      intuition: {
        thinking:
          "Instead of re-descending from the root for every level, we can keep the current frontier of nodes in a FIFO queue. Snapshot the queue's size `sz` at the start of each iteration—those exact `sz` nodes form the entire current level, and pushing their non-null children builds the next level!",
        coreIdea:
          "Push `root` into a queue (if non-null). While the queue is non-empty, read `sz = q.size()`, pop `sz` nodes left-to-right into a level array, and push each popped node's `left` then `right` child into the queue.",
        whyItWorks:
          "FIFO ordering guarantees all depth-`d` nodes sit at the front of the queue before any depth-`d+1` child, so capturing `sz` cleanly partitions the stream into distinct levels in a single pass.",
        bruteForceBottleneck:
          "Per-level DFS repeatedly traverses upper-level nodes up to `H` times, causing O(N^2) work on skewed trees.",
        eliminatedWork:
          "Visits every node and edge exactly once by keeping the frontier in a FIFO queue.",
        techniqueUsed: "Level-Sized BFS Queue",
        comparisonWithBruteForce:
          "Improves time complexity from O(N * H) (O(N^2) worst case) to strict O(N).",
      },
      visual: {
        title: "BFS Queue Snapshot on [3, 9, 20, null, null, 15, 7]",
        caption: "Capturing q.size() before popping isolates each depth layer cleanly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 170, y: 36, label: "3", sub: "L0 (sz=1)", highlight: "accent" },
            { id: "n9", x: 95, y: 106, label: "9", sub: "L1 (sz=2)", highlight: "success" },
            { id: "n20", x: 245, y: 106, label: "20", sub: "L1 (sz=2)", highlight: "success" },
            { id: "n15", x: 195, y: 176, label: "15", sub: "L2 (sz=2)", highlight: "warn" },
            { id: "n7", x: 295, y: 176, label: "7", sub: "L2 (sz=2)", highlight: "warn" },
          ],
          edges: [
            { from: "n3", to: "n9", highlight: true },
            { from: "n3", to: "n20", highlight: true },
            { from: "n20", to: "n15", highlight: true },
            { from: "n20", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "FIFO Queue",
            desc: "Holds nodes of the current level followed by newly enqueued children for the next level.",
          },
          {
            label: "Level Size Barrier (`sz`)",
            desc: "Freezing `sz = q.size()` prevents children pushed during level `d` from mixing into level `d`.",
          },
        ],
        walkthroughSteps: [
          "Enqueue root 3. Iteration 1: sz = 1 -> pop 3 -> level [3], enqueue 9, 20.",
          "Iteration 2: sz = 2 -> pop 9 (no children), pop 20 (enqueue 15, 7) -> level [9, 20].",
          "Iteration 3: sz = 2 -> pop 15, 7 -> level [15, 7]. Queue empty -> return [[3], [9, 20], [15, 7]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans = []`; if `root == null`, return `ans`.",
          "Create a FIFO queue `q` and push `root`.",
          "While `q` is not empty: set `sz = q.size()` and create `level = []`.",
          "Repeat `sz` times: pop `curr = q.front()`, append `curr->data` to `level`, and enqueue `curr->left` then `curr->right` if non-null.",
          "Append `level` to `ans` and return `ans` once `q` empties.",
        ],
        pseudocode: `function levelOrder(root):
    ans <- []
    if root == null: return ans
    q <- Queue([root])
    while not q.empty():
        sz <- q.size()
        level <- []
        for i from 1 to sz:
            curr <- q.pop()
            level.append(curr.data)
            if curr.left != null: q.push(curr.left)
            if curr.right != null: q.push(curr.right)
        ans.append(level)
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            vector<int> level;
            level.reserve(sz);

            for (int i = 0; i < sz; ++i) {
                TreeNode* curr = q.front();
                q.pop();
                level.push_back(curr->data);
                if (curr->left != nullptr) q.push(curr->left);
                if (curr->right != nullptr) q.push(curr->right);
            }
            ans.push_back(std::move(level));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);

        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>(sz);

            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                level.add(curr.data);
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }
            ans.add(level);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Checking `if (root == nullptr) return ans;` prevents pushing a null pointer into the queue.",
          "Java uses `ArrayDeque` instead of `LinkedList` for lower per-node object overhead.",
        ],
        equivalenceNote:
          "Both C++ `std::queue` and Java `ArrayDeque` process nodes level-by-level in exact O(N) FIFO order.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) (up to O(N) on complete trees)",
        timeExplanation: "Every node is enqueued and dequeued exactly once.",
        spaceExplanation:
          "The queue holds at most `W` nodes at once, where `W` is the maximum width of the tree (`<= N/2 + 1`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Height computation + H separate depth-limited DFS passes",
          optimized: "Single-pass FIFO Queue BFS with level-size snapshots",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * H) (O(N^2) worst case)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) recursion stack",
          optimized: "O(W) queue space (<= O(N))",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal memory on wide, shallow trees if recursion is allowed",
          optimized: "Linear O(N) runtime for every tree topology, iterative",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time on skewed trees",
          optimized: "Uses up to N/2 queue slots on the bottom level of a full binary tree",
        },
      ],
      preferableReason:
        "Queue-based BFS processes every node once in O(N) time and naturally adapts to level-by-level variations like Zigzag, Right View, and Bottom View.",
      tradeoffNote:
        "Queue BFS trades O(W) heap memory for guaranteed O(N) linear time instead of O(N^2) worst-case re-traversals.",
    },
    takeaways: {
      keyConcept:
        "Freezing `sz = q.size()` at the top of the BFS `while` loop cleanly groups nodes into exact depth levels in O(N) time.",
      algorithmicPattern: "BFS / Level-Order Queue",
      commonMistakes: [
        "Calling `q.size()` inside the `for` loop condition instead of caching it before the loop, which merges adjacent levels.",
        "Pushing `null` children into the queue and forgetting null guards on pop.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> returns `[]`.",
        "Single node `[1]` -> `[[1]]`.",
        "Left- or right-skewed tree -> `N` levels of size 1 each.",
      ],
      interviewTips: [
        "Use `ArrayDeque` in Java over `LinkedList` when demonstrating BFS in interviews for better cache locality.",
        "Mention that DFS can also produce level-order output in O(N) time by passing `depth` and appending to `ans[depth]`.",
      ],
      relatedProblemIds: ["zig-zag-or-spiral-traversal", "right-left-view-of-bt", "vertical-order-traversal"],
    },
  },
  {
    id: "pre,-post,-inorder-in-one-traversal",
    sequenceNumber: 281,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--theory-and-traversals",
    topicTitle: "Theory/Traversals",
    title: "Pre, Post, Inorder in one traversal",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/pre,-post,-inorder-in-one-traversal",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, compute and return its Inorder, Preorder, and Postorder traversals together as a 3-element list `[inorder, preorder, postorder]`.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a list/vector of 3 lists/vectors: index `0` is Inorder, index `1` is Preorder, and index `2` is Postorder.",
      constraints: [
        "1 <= Number of Nodes <= 10^5",
        "0 <= TreeNode.data <= 10^5",
      ],
      examples: [
        {
          input: "root = [1, 3, 4, 5, 2, 7, 6]",
          output: "[[5, 3, 2, 1, 7, 4, 6], [1, 3, 5, 2, 4, 7, 6], [5, 2, 3, 7, 6, 4, 1]]",
          explanation:
            "Inorder = [5, 3, 2, 1, 7, 4, 6], Preorder = [1, 3, 5, 2, 4, 7, 6], Postorder = [5, 2, 3, 7, 6, 4, 1].",
        },
        {
          input: "root = [1, 2, 3, null, null, null, 6]",
          output: "[[2, 1, 3, 6], [1, 2, 3, 6], [2, 6, 3, 1]]",
          explanation:
            "Inorder = [2, 1, 3, 6], Preorder = [1, 2, 3, 6], Postorder = [2, 6, 3, 1].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> treeTraversal(TreeNode* root)` | Java: `public List<List<Integer>> treeTraversal(TreeNode root)` returning `[inorder, preorder, postorder]`.",
    },
    bruteForce: {
      label: "Three Separate Recursive DFS Passes",
      intuition: {
        thinking:
          "The most straightforward way to produce all three traversals is to write three independent recursive functions—one for inorder, one for preorder, and one for postorder—and run each over the tree separately.",
        coreIdea:
          "Invoke `getInorder(root)`, `getPreorder(root)`, and `getPostorder(root)` in three separate passes over the tree, then pack them into `{in, pre, post}`.",
        whyItWorks:
          "Each pass directly implements its textbook recursive definition without managing explicit state machines.",
      },
      visual: {
        title: "Three-Pass Traversal on [1, 3, 4, 5, 2, 7, 6]",
        caption: "Tree is traversed 3 independent times; order returned is [In, Pre, Post].",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "In4 Pre1 Post7", highlight: "accent" },
            { id: "n3", x: 100, y: 106, label: "3", sub: "In2 Pre2 Post3", highlight: "success" },
            { id: "n4", x: 260, y: 106, label: "4", sub: "In6 Pre5 Post6", highlight: "success" },
            { id: "n5", x: 55, y: 176, label: "5", sub: "1,3,1", highlight: "warn" },
            { id: "n2", x: 145, y: 176, label: "2", sub: "3,4,2", highlight: "warn" },
            { id: "n7", x: 215, y: 176, label: "7", sub: "5,6,4", highlight: "warn" },
            { id: "n6", x: 305, y: 176, label: "6", sub: "7,7,5", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n3" },
            { from: "n1", to: "n4" },
            { from: "n3", to: "n5" },
            { from: "n3", to: "n2" },
            { from: "n4", to: "n7" },
            { from: "n4", to: "n6" },
          ],
        },
        components: [
          {
            label: "3 Independent Passes",
            desc: "Each node is entered 3 separate times across three distinct recursive calls.",
          },
          {
            label: "Output Slot Order",
            desc: "Result vector places Inorder at [0], Preorder at [1], Postorder at [2].",
          },
        ],
        walkthroughSteps: [
          "Pass 1 (Inorder): produces [5, 3, 2, 1, 7, 4, 6].",
          "Pass 2 (Preorder): produces [1, 3, 5, 2, 4, 7, 6].",
          "Pass 3 (Postorder): produces [5, 2, 3, 7, 6, 4, 1]; return [in, pre, post].",
        ],
      },
      algorithm: {
        steps: [
          "Create three empty lists: `ino`, `pre`, and `post`.",
          "Run recursive `dfsInorder(root, ino)`.",
          "Run recursive `dfsPreorder(root, pre)`.",
          "Run recursive `dfsPostorder(root, post)`.",
          "Return `[ino, pre, post]`.",
        ],
        pseudocode: `function treeTraversal(root):
    ino, pre, post <- [], [], []
    runInorder(root, ino)
    runPreorder(root, pre)
    runPostorder(root, post)
    return [ino, pre, post]`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void collectInorder(TreeNode* node, vector<int>& out) {
        if (!node) return;
        collectInorder(node->left, out);
        out.push_back(node->data);
        collectInorder(node->right, out);
    }

    void collectPreorder(TreeNode* node, vector<int>& out) {
        if (!node) return;
        out.push_back(node->data);
        collectPreorder(node->left, out);
        collectPreorder(node->right, out);
    }

    void collectPostorder(TreeNode* node, vector<int>& out) {
        if (!node) return;
        collectPostorder(node->left, out);
        collectPostorder(node->right, out);
        out.push_back(node->data);
    }

public:
    vector<vector<int>> treeTraversal(TreeNode* root) {
        vector<int> ino, pre, post;
        collectInorder(root, ino);
        collectPreorder(root, pre);
        collectPostorder(root, post);
        return {ino, pre, post};
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void collectInorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        collectInorder(node.left, out);
        out.add(node.data);
        collectInorder(node.right, out);
    }

    private void collectPreorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        out.add(node.data);
        collectPreorder(node.left, out);
        collectPreorder(node.right, out);
    }

    private void collectPostorder(TreeNode node, List<Integer> out) {
        if (node == null) return;
        collectPostorder(node.left, out);
        collectPostorder(node.right, out);
        out.add(node.data);
    }

    public List<List<Integer>> treeTraversal(TreeNode root) {
        List<Integer> ino = new ArrayList<>();
        List<Integer> pre = new ArrayList<>();
        List<Integer> post = new ArrayList<>();
        collectInorder(root, ino);
        collectPreorder(root, pre);
        collectPostorder(root, post);
        return Arrays.asList(ino, pre, post);
    }
}`,
        lineByLineNotes: [
          "Return order is strictly `[Inorder, Preorder, Postorder]` as specified in the problem description and sample outputs.",
          "With `N <= 10^5`, deep skewed trees risk call-stack overflow under recursion.",
        ],
        equivalenceNote:
          "Both C++ and Java perform three sequential recursive traversals returning `[ino, pre, post]`.",
      },
      complexity: {
        time: "O(3N) = O(N)",
        space: "O(H) recursion stack (stack overflow risk for N = 10^5 skewed)",
        timeExplanation: "Traverses all `N` nodes three separate times.",
        spaceExplanation: "Call stack reaches height `H`, up to `10^5` frames on a skewed tree.",
      },
    },
    optimized: {
      label: "Single-Pass Iterative State-Machine Stack",
      intuition: {
        thinking:
          "During a single DFS walk, every node hits three natural checkpoints: (1) first arrival (Preorder, before going left), (2) returning from left subtree (Inorder, before going right), and (3) returning from right subtree (Postorder, before popping). An explicit stack storing `(node, state)` simulates all three checkpoints in one iterative pass!",
        coreIdea:
          "Push `(root, 1)` onto an explicit stack. Repeatedly inspect the top `(node, state)`: if `state == 1`, append `node->data` to `pre`, increment `state` to `2`, and push `(node->left, 1)` if non-null; if `state == 2`, append `node->data` to `ino`, increment `state` to `3`, and push `(node->right, 1)` if non-null; if `state == 3`, append `node->data` to `post` and pop.",
        whyItWorks:
          "State `1 -> 2 -> 3` models the exact lifecycle of a recursive DFS frame on the heap instead of the OS call stack, emitting Preorder on entry, Inorder between children, and Postorder on exit in a single pass.",
        bruteForceBottleneck:
          "Performs three full traversals over the tree and risks OS call-stack overflow when `N = 10^5` on a skewed tree.",
        eliminatedWork:
          "Eliminates two redundant tree passes and moves stack frames onto the heap so `N = 10^5` skewed trees never overflow the call stack.",
        techniqueUsed: "Single-Pass Iterative Stack with Visit State (1 / 2 / 3)",
        comparisonWithBruteForce:
          "Visits each node in a single unified pass (3x fewer tree walks) and is completely stack-overflow safe.",
      },
      visual: {
        title: "Single-Pass State Machine (1=Pre, 2=In, 3=Post)",
        caption: "Each stack frame transitions 1 -> 2 -> 3 to emit Pre, In, and Postorder in one pass.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "st:1->2->3", highlight: "accent" },
            { id: "n3", x: 100, y: 106, label: "3", sub: "st:1->2->3", highlight: "success" },
            { id: "n4", x: 260, y: 106, label: "4", sub: "st:1->2->3", highlight: "success" },
            { id: "n5", x: 55, y: 176, label: "5", sub: "leaf", highlight: "warn" },
            { id: "n2", x: 145, y: 176, label: "2", sub: "leaf", highlight: "warn" },
            { id: "n7", x: 215, y: 176, label: "7", sub: "leaf", highlight: "warn" },
            { id: "n6", x: 305, y: 176, label: "6", sub: "leaf", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n3", highlight: true },
            { from: "n1", to: "n4" },
            { from: "n3", to: "n5", highlight: true },
            { from: "n3", to: "n2" },
            { from: "n4", to: "n7" },
            { from: "n4", to: "n6" },
          ],
        },
        components: [
          {
            label: "State 1 -> Preorder",
            desc: "Records `node->data` in `pre`, transitions to state 2, and pushes `left` child.",
          },
          {
            label: "State 2 -> Inorder / State 3 -> Postorder",
            desc: "State 2 records in `ino` and pushes `right`; State 3 records in `post` and pops.",
          },
        ],
        walkthroughSteps: [
          "Push (1,1): state 1 -> pre=[1], bump to (1,2), push (3,1) -> pre=[1,3], bump to (3,2), push (5,1).",
          "Leaf (5,1) cycles 1->2->3 rapidly (pre+=5, in+=5, post+=5, pop), returning to (3,2) -> in=[5,3], bump (3,3), push (2,1).",
          "Continue through root 1 (state 2 -> in+=1, push (4,1)) and right subtree; return [ino, pre, post].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ino`, `pre`, `post`; if `root == null`, return `[ino, pre, post]`.",
          "Push `(root, 1)` onto an explicit stack `st`.",
          "While `st` is not empty, inspect top element `(node, state)`:",
          "If `state == 1`: append `node->data` to `pre`, set `state = 2`, and if `node->left != null`, push `(node->left, 1)`.",
          "Else if `state == 2`: append `node->data` to `ino`, set `state = 3`, and if `node->right != null`, push `(node->right, 1)`.",
          "Else (`state == 3`): append `node->data` to `post` and pop the top entry from `st`.",
        ],
        pseudocode: `function treeTraversal(root):
    ino, pre, post <- [], [], []
    if root == null: return [ino, pre, post]
    st <- Stack([(root, 1)])
    while not st.empty():
        (node, state) <- st.top()
        if state == 1:
            pre.append(node.data)
            st.top().state <- 2
            if node.left != null: st.push((node.left, 1))
        else if state == 2:
            ino.append(node.data)
            st.top().state <- 3
            if node.right != null: st.push((node.right, 1))
        else:
            post.append(node.data)
            st.pop()
    return [ino, pre, post]`,
      },
      code: {
        cpp: `#include <stack>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> treeTraversal(TreeNode* root) {
        vector<int> ino, pre, post;
        if (root == nullptr) return {ino, pre, post};

        stack<pair<TreeNode*, int>> st;
        st.push({root, 1});

        while (!st.empty()) {
            auto& top = st.top();
            TreeNode* node = top.first;

            if (top.second == 1) {
                pre.push_back(node->data);
                top.second = 2;
                if (node->left != nullptr) {
                    st.push({node->left, 1});
                }
            } else if (top.second == 2) {
                ino.push_back(node->data);
                top.second = 3;
                if (node->right != nullptr) {
                    st.push({node->right, 1});
                }
            } else {
                post.push_back(node->data);
                st.pop();
            }
        }
        return {ino, pre, post};
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class Frame {
        TreeNode node;
        int state;

        Frame(TreeNode node, int state) {
            this.node = node;
            this.state = state;
        }
    }

    public List<List<Integer>> treeTraversal(TreeNode root) {
        List<Integer> ino = new ArrayList<>();
        List<Integer> pre = new ArrayList<>();
        List<Integer> post = new ArrayList<>();
        if (root == null) return Arrays.asList(ino, pre, post);

        Deque<Frame> st = new ArrayDeque<>();
        st.push(new Frame(root, 1));

        while (!st.isEmpty()) {
            Frame top = st.peek();
            if (top.state == 1) {
                pre.add(top.node.data);
                top.state = 2;
                if (top.node.left != null) {
                    st.push(new Frame(top.node.left, 1));
                }
            } else if (top.state == 2) {
                ino.add(top.node.data);
                top.state = 3;
                if (top.node.right != null) {
                    st.push(new Frame(top.node.right, 1));
                }
            } else {
                post.add(top.node.data);
                st.pop();
            }
        }
        return Arrays.asList(ino, pre, post);
    }
}`,
        lineByLineNotes: [
          "Mutating `top.second` / `top.state` BEFORE pushing a child is important in C++ because `st.push(...)` could reallocate an underlying container (though `std::stack` defaults to `std::deque`), and keeps the state invariant clean.",
          "Using an explicit heap stack handles `N = 10^5` skewed trees without OS stack overflow.",
        ],
        equivalenceNote:
          "Both C++ `stack<pair<TreeNode*, int>>` and Java `ArrayDeque<Frame>` advance each node through states 1 -> 2 -> 3 in identical order and return `[ino, pre, post]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) heap stack (up to O(N) skewed)",
        timeExplanation:
          "Each node is pushed once and transitions through states 1, 2, 3 exactly once, doing O(3N) = O(N) work in a single traversal.",
        spaceExplanation:
          "Explicit stack stores at most `H` active ancestor frames on the heap.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "3 separate recursive DFS passes",
          optimized: "Single-pass iterative stack with 3-state machine",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(3N) across 3 passes",
          optimized: "O(N) in 1 pass",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) OS call stack",
          optimized: "O(H) heap stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial to read and debug; uses small independent helpers",
          optimized: "Single tree traversal; heap-allocated stack safely handles N = 10^5 depth",
        },
        {
          parameter: "Limitations",
          bruteForce: "Risks stack overflow at N = 10^5 and visits the tree 3 times",
          optimized: "Slightly more stateful code with `(node, state)` frames",
        },
      ],
      preferableReason:
        "The single-pass state machine computes all three traversals together in one iterative walk and eliminates stack-overflow crashes on deep `10^5`-node trees.",
      tradeoffNote:
        "All three outputs require O(N) output memory regardless; moving stack frames to the heap makes deep trees safe with negligible overhead.",
    },
    takeaways: {
      keyConcept:
        "Every DFS node has three moments—pre-left (state 1), between-children (state 2), and post-right (state 3)—which correspond directly to Preorder, Inorder, and Postorder.",
      algorithmicPattern: "Iterative DFS State Machine",
      commonMistakes: [
        "Returning `[pre, in, post]` instead of the required `[inorder, preorder, postorder]` order!",
        "Popping the frame on state 1 or 2 instead of keeping it on the stack until state 3 completes.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[[], [], []]`.",
        "Single node `[5]` -> `[[5], [5], [5]]`.",
        "Deep skewed chain of `10^5` nodes -> safe under explicit heap stack.",
      ],
      interviewTips: [
        "Verify the output order (`[Inorder, Preorder, Postorder]` vs `[Pre, In, Post]`) with the interviewer before coding.",
        "Explain how states 1/2/3 mirror an execution stack frame's program counter.",
      ],
      relatedProblemIds: ["inorder-traversal", "preorder-traversal", "postorder-traversal"],
    },
  },
  {
    id: "maximum-depth-in-bt",
    sequenceNumber: 282,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Maximum Depth in BT",
    difficulty: "Core",
    topicTags: ["Binary Trees", "Recursion & Backtracking"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-depth-in-bt",
      leetcodeUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its maximum depth—the number of nodes along the longest path from the root node down to the farthest leaf node.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a single integer representing the maximum number of nodes along any root-to-leaf path (`0` if `root` is null).",
      constraints: [
        "0 <= Number of Nodes <= 10^4",
        "0 <= TreeNode.data <= 10^4",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, null, null, null, 6]",
          output: "3",
          explanation:
            "The longest path is 1 -> 3 -> 6, which contains 3 nodes.",
        },
        {
          input: "root = [3, 9, 20, null, null, 15, 7]",
          output: "3",
          explanation:
            "Paths 3 -> 20 -> 15 and 3 -> 20 -> 7 each have length 3 nodes.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxDepth(TreeNode* root)` | Java: `public int maxDepth(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Level-Order BFS Counting Layers",
      intuition: {
        thinking:
          "Each layer produced by breadth-first search corresponds to one step of depth from the root. Counting how many levels exist until the queue empties yields the maximum depth directly.",
        coreIdea:
          "Push `root` into a FIFO queue. Increment `depth` once per level while draining all `q.size()` nodes of that level and pushing their children.",
        whyItWorks:
          "The last non-empty level dequeued from the queue contains the farthest leaf node(s), so the total number of BFS level iterations equals the tree's maximum depth.",
      },
      visual: {
        title: "BFS Depth Counting on [1, 2, 3, null, null, null, 6]",
        caption: "Three BFS rounds drain layers L1=[1], L2=[2,3], L3=[6] -> depth = 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 160, y: 36, label: "1", sub: "depth 1", highlight: "accent" },
            { id: "n2", x: 90, y: 106, label: "2", sub: "depth 2", highlight: "success" },
            { id: "n3", x: 230, y: 106, label: "3", sub: "depth 2", highlight: "success" },
            { id: "n6", x: 280, y: 176, label: "6", sub: "depth 3", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3", highlight: true },
            { from: "n3", to: "n6", highlight: true },
          ],
        },
        components: [
          {
            label: "Level Frontier Queue",
            desc: "Stores all nodes at the current depth before advancing to the next layer.",
          },
          {
            label: "Depth Counter",
            desc: "Increments once per outer `while (!q.empty())` iteration.",
          },
        ],
        walkthroughSteps: [
          "Push 1; round 1 pops [1], pushes [2, 3] -> depth = 1.",
          "Round 2 pops [2, 3], pushes [6] -> depth = 2.",
          "Round 3 pops [6], queue empties -> return depth = 3.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`.",
          "Initialize `depth = 0` and push `root` into queue `q`.",
          "While `q` is non-empty: increment `depth`, read `sz = q.size()`, and pop `sz` nodes while pushing their non-null children.",
          "Return `depth`.",
        ],
        pseudocode: `function maxDepth(root):
    if root == null: return 0
    q <- Queue([root])
    depth <- 0
    while not q.empty():
        depth <- depth + 1
        sz <- q.size()
        for i from 1 to sz:
            curr <- q.pop()
            if curr.left != null: q.push(curr.left)
            if curr.right != null: q.push(curr.right)
    return depth`,
      },
      code: {
        cpp: `#include <queue>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) return 0;
        queue<TreeNode*> q;
        q.push(root);
        int depth = 0;

        while (!q.empty()) {
            depth++;
            int sz = static_cast<int>(q.size());
            for (int i = 0; i < sz; ++i) {
                TreeNode* curr = q.front();
                q.pop();
                if (curr->left != nullptr) q.push(curr->left);
                if (curr->right != nullptr) q.push(curr->right);
            }
        }
        return depth;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int depth = 0;

        while (!q.isEmpty()) {
            depth++;
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }
        }
        return depth;
    }
}`,
        lineByLineNotes: [
          "Empty tree check ensures `depth` starts and stays `0` when `root == null`.",
          "Heap queue allocates up to `O(W)` nodes (`N/2` on a complete tree), which can be heavier than `O(log N)` recursion on balanced trees.",
        ],
        equivalenceNote:
          "Both C++ and Java count exact BFS layers using a FIFO queue.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue space (up to O(N) on complete trees)",
        timeExplanation: "Every node enters and leaves the queue once.",
        spaceExplanation:
          "The bottom level of a balanced/complete binary tree holds up to `ceil(N/2)` nodes simultaneously.",
      },
    },
    optimized: {
      label: "Bottom-Up Recursive Postorder Decomposition",
      intuition: {
        thinking:
          "The height of any tree rooted at `node` depends purely on the heights of its two child subtrees: `1 + max(height(left), height(right))`. For a balanced tree of `N` nodes, recursion depth is only `O(log N)` instead of `O(N/2)` queue width!",
        coreIdea:
          "Define `maxDepth(root)`: return `0` if `root == null`; otherwise recursively compute `leftH = maxDepth(root->left)` and `rightH = maxDepth(root->right)` and return `1 + max(leftH, rightH)`.",
        whyItWorks:
          "By induction, `maxDepth(left)` and `maxDepth(right)` return the longest node counts from each child to its leaves, so adding `1` for the current root yields the exact maximum depth.",
        bruteForceBottleneck:
          "BFS level-order allocates a heap queue of size O(W) = O(N/2) on balanced/complete trees.",
        eliminatedWork:
          "Eliminates heap queue allocation completely and shrinks space from O(N) to O(log N) on balanced trees with a concise 3-line recurrence.",
        techniqueUsed: "Bottom-Up Tree Recursion (Postorder Height)",
        comparisonWithBruteForce:
          "Achieves the same O(N) time with dramatically smaller O(H) space (`O(log N)` balanced) and zero heap allocations.",
      },
      visual: {
        title: "Bottom-Up Height Recurrence on [1, 2, 3, null, null, null, 6]",
        caption: "Each node returns 1 + max(leftH, rightH) upward to its parent.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 160, y: 36, label: "1", sub: "1+max(1,2)=3", highlight: "accent" },
            { id: "n2", x: 90, y: 106, label: "2", sub: "1+max(0,0)=1", highlight: "success" },
            { id: "n3", x: 230, y: 106, label: "3", sub: "1+max(0,1)=2", highlight: "success" },
            { id: "n6", x: 280, y: 176, label: "6", sub: "1+max(0,0)=1", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3", highlight: true },
            { from: "n3", to: "n6", highlight: true },
          ],
        },
        components: [
          {
            label: "Null Base Case",
            desc: "Null children return `0`, anchoring leaf heights at `1 + max(0, 0) = 1`.",
          },
          {
            label: "Postorder Aggregation",
            desc: "Root 1 combines `leftH = 1` and `rightH = 2` to return `1 + 2 = 3`.",
          },
        ],
        walkthroughSteps: [
          "Leaf 2 returns 1; leaf 6 returns 1.",
          "Node 3 has left=0, right=1, returning 1 + max(0, 1) = 2.",
          "Root 1 combines left=1, right=2 and returns 1 + max(1, 2) = 3.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `0`.",
          "Recursively compute `leftH = maxDepth(root->left)`.",
          "Recursively compute `rightH = maxDepth(root->right)`.",
          "Return `1 + max(leftH, rightH)`.",
        ],
        pseudocode: `function maxDepth(root):
    if root == null: return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
      },
      code: {
        cpp: `#include <algorithm>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) return 0;
        int leftH = maxDepth(root->left);
        int rightH = maxDepth(root->right);
        return 1 + max(leftH, rightH);
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        int leftH = maxDepth(root.left);
        int rightH = maxDepth(root.right);
        return 1 + Math.max(leftH, rightH);
    }
}`,
        lineByLineNotes: [
          "Base case returning `0` on `nullptr` counts *nodes* along the path (1 for a single-node tree).",
          "This exact helper pattern is reused inside Balanced Binary Tree and Diameter of Binary Tree.",
        ],
        equivalenceNote:
          "Both C++ and Java express the identical 4-line postorder height recurrence.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack (O(log N) balanced, O(N) skewed)",
        timeExplanation: "Every node is visited once in O(1) time.",
        spaceExplanation:
          "Stack space scales with tree height `H`, which is logarithmic for balanced trees.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS Queue counting tree levels",
          optimized: "Bottom-up Postorder Recursive DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W) queue (O(N/2) on balanced tree)",
          optimized: "O(H) call stack (O(log N) on balanced tree)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative—immune to recursion stack overflow on skewed trees",
          optimized: "Minimal 4-line code, zero heap allocations, O(log N) space on balanced trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Uses O(N) heap memory on wide trees",
          optimized: "Uses O(N) call stack on completely skewed trees",
        },
      ],
      preferableReason:
        "Bottom-up recursion is the canonical O(N) solution with O(log N) space on typical trees and serves as the building block for balanced-check, diameter, and max-path-sum.",
      tradeoffNote:
        "If an input tree can be a degenerate 10^5-node chain where call-stack overflow is possible, swap to iterative BFS (O(1) stack) or explicit-stack DFS.",
    },
    takeaways: {
      keyConcept:
        "Tree depth obeys the optimal substructure `depth(root) = 1 + max(depth(left), depth(right))`.",
      algorithmicPattern: "Bottom-Up Tree DFS",
      commonMistakes: [
        "Confusing node-count depth (`null -> 0`, leaf -> 1) with edge-count height (`null -> -1`, leaf -> 0).",
        "Computing `maxDepth` repeatedly inside parent traversals instead of returning height bottom-up.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `0`.",
        "Single node -> `1`.",
        "Skewed tree of length `N` -> `N`.",
      ],
      interviewTips: [
        "Compare O(W) BFS space vs O(H) DFS space explicitly—interviewers love seeing when each wins (skewed vs balanced).",
        "Notice how `maxDepth` generalizes directly to minimum depth (where one-child nodes must NOT return 0 for the missing branch).",
      ],
      relatedProblemIds: ["check-for-balanced-binary-tree", "diameter-of-binary-tree", "level-order-traversal"],
    },
  },
  {
    id: "check-if-two-trees-are-identical-or-not",
    sequenceNumber: 283,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Check if two trees are identical or not",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-if-two-trees-are-identical-or-not",
      leetcodeUrl: "https://leetcode.com/problems/same-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/check-identical-binary-trees",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the roots `p` and `q` of two binary trees, determine whether they are identical. Two binary trees are identical if and only if they have the exact same branching structure and corresponding nodes hold equal values.",
      inputFormat:
        "Two tree root pointers/references `p` and `q` (`TreeNode.data`).",
      outputFormat:
        "Return `true` if `p` and `q` are structurally and value-wise identical, or `false` otherwise.",
      constraints: [
        "0 <= Number of Nodes <= 100",
        "-10^4 <= TreeNode.data <= 10^4",
      ],
      examples: [
        {
          input: "p = [1, 2, 3], q = [1, 2, 3]",
          output: "true",
          explanation:
            "Both trees have root 1, left child 2, and right child 3 with identical structure.",
        },
        {
          input: "p = [1, 2, 1], q = [1, 1, 2]",
          output: "false",
          explanation:
            "Left children differ (2 vs 1) and right children differ (1 vs 2).",
        },
      ],
      starterSignatureNote:
        "C++: `bool isSameTree(TreeNode* p, TreeNode* q)` | Java: `public boolean isSameTree(TreeNode p, TreeNode q)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Null-Marker Preorder Serialization Comparison",
      intuition: {
        thinking:
          "A plain preorder list without null markers is ambiguous (two differently shaped trees can share the same preorder). However, if we record a sentinel marker whenever a child is `null`, the preorder serialization uniquely encodes both structure and values—so two trees are identical iff their serialized lists match.",
        coreIdea:
          "Serialize `p` into list `serP` and `q` into list `serQ` using preorder DFS that appends a special sentinel (e.g., `INT_MIN` / `null` token) for every null pointer, then compare `serP == serQ` element-by-element.",
        whyItWorks:
          "Null-delimited preorder traversal is a bijection between binary trees and their serialized sequences, so equality of sequences guarantees identical trees.",
      },
      visual: {
        title: "Null-Sentinel Serialization on [1, 2, 1] vs [1, 1, 2]",
        caption: "Full preorder lists with # markers diverge at index 1 (2 vs 1).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Serialize Tree p = [1, 2, 1]",
              statusNote: "Preorder with # for null children",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "2", highlight: "warn" },
                { label: "#", highlight: "dim" },
                { label: "#", highlight: "dim" },
                { label: "1", highlight: "warn" },
                { label: "#", highlight: "dim" },
                { label: "#", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Serialize Tree q = [1, 1, 2]",
              statusNote: "Mismatch at position 1 -> false",
              cells: [
                { label: "1", highlight: "accent" },
                { label: "1 (!= 2)", highlight: "error" },
                { label: "#", highlight: "dim" },
                { label: "#", highlight: "dim" },
                { label: "2", highlight: "warn" },
                { label: "#", highlight: "dim" },
                { label: "#", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Null Sentinel (`#`)",
            desc: "Distinguishes `[1, 2]` (left child) from `[1, null, 2]` (right child).",
          },
          {
            label: "Full Materialization",
            desc: "Builds both complete O(N) arrays before comparing them.",
          },
        ],
        walkthroughSteps: [
          "Serialize `p` into `[1, 2, #, #, 1, #, #]`.",
          "Serialize `q` into `[1, 1, #, #, 2, #, #]`.",
          "Compare element-by-element; mismatch at index 1 (`2 != 1`) returns `false`.",
        ],
      },
      algorithm: {
        steps: [
          "Create lists `serP` and `serQ` storing tagged entries `(isNull, val)`.",
          "Run `serialize(node, out)`: if `node == null`, append `(true, 0)` and return; else append `(false, node->data)`, recurse `left`, and recurse `right`.",
          "Call `serialize(p, serP)` and `serialize(q, serQ)`.",
          "Return `serP == serQ`.",
        ],
        pseudocode: `function isSameTree(p, q):
    serP, serQ <- [], []
    serialize(p, serP)
    serialize(q, serQ)
    return serP == serQ`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void serialize(TreeNode* node, vector<pair<bool, int>>& out) {
        if (node == nullptr) {
            out.push_back({true, 0});
            return;
        }
        out.push_back({false, node->data});
        serialize(node->left, out);
        serialize(node->right, out);
    }

public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        vector<pair<bool, int>> serP, serQ;
        serialize(p, serP);
        serialize(q, serQ);
        return serP == serQ;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void serialize(TreeNode node, List<Integer> out) {
        if (node == null) {
            // Use null reference in List<Integer> as unambiguous null-child sentinel
            out.add(null);
            return;
        }
        out.add(node.data);
        serialize(node.left, out);
        serialize(node.right, out);
    }

    public boolean isSameTree(TreeNode p, TreeNode q) {
        List<Integer> serP = new ArrayList<>();
        List<Integer> serQ = new ArrayList<>();
        serialize(p, serP);
        serialize(q, serQ);
        return serP.equals(serQ);
    }
}`,
        lineByLineNotes: [
          "Using `pair<bool, int>` in C++ and `List<Integer>` with `null` in Java avoids collisions with any valid integer node value.",
          "However, both trees are fully serialized in O(N) heap memory even if their roots already disagree.",
        ],
        equivalenceNote:
          "Both C++ and Java construct unambiguous null-marked preorder sequences and test exact sequence equality.",
      },
      complexity: {
        time: "O(N + M)",
        space: "O(N + M)",
        timeExplanation: "Always traverses all nodes of both trees to build the two serialized arrays.",
        spaceExplanation: "Stores `2N + 1` and `2M + 1` tokens in heap vectors/lists.",
      },
    },
    optimized: {
      label: "Simultaneous Lock-Step DFS with Early Short-Circuit",
      intuition: {
        thinking:
          "We don't need to store serialized arrays at all—we can walk `p` and `q` in lock-step! At every pair `(p, q)`, either both are null (match), only one is null (mismatch -> immediately `false`), or both are non-null and we check `p->data == q->data` plus both child pairs.",
        coreIdea:
          "Recursively compare `p` and `q`: if `p == null && q == null`, return `true`; if `p == null || q == null`, return `false`; otherwise return `p->data == q->data && isSameTree(p->left, q->left) && isSameTree(p->right, q->right)`.",
        whyItWorks:
          "Lock-step recursion enforces identical shape (`null` vs non-`null` at every position) and identical values simultaneously, while boolean `&&` short-circuits immediately upon the very first discrepancy.",
        bruteForceBottleneck:
          "Materializes two O(N) serialization lists in memory and scans both trees completely even when the roots differ.",
        eliminatedWork:
          "Eliminates the O(N) serialization buffers completely and short-circuits on the earliest structural or value mismatch.",
        techniqueUsed: "Synchronized Dual-Tree DFS",
        comparisonWithBruteForce:
          "Drops extra space from O(N + M) to O(min(H_p, H_q)) recursion stack and terminates early on mismatches.",
      },
      visual: {
        title: "Lock-Step DFS on p=[1, 2, 3] and q=[1, 2, 3]",
        caption: "Pairs (p, q) are verified simultaneously; any mismatch stops recursion immediately.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 200,
          nodes: [
            { id: "n1", x: 160, y: 36, label: "1 == 1", sub: "root match", highlight: "accent" },
            { id: "n2", x: 90, y: 126, label: "2 == 2", sub: "left match", highlight: "success" },
            { id: "n3", x: 230, y: 126, label: "3 == 3", sub: "right match", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
          ],
        },
        components: [
          {
            label: "Null Symmetry Guard",
            desc: "`p == null && q == null` returns `true`; asymmetric null (`p == null || q == null`) immediately returns `false`.",
          },
          {
            label: "Short-Circuit `&&`",
            desc: "If `p.data != q.data` or `left` returns `false`, `right` is never visited.",
          },
        ],
        walkthroughSteps: [
          "Compare roots: 1 == 1 (non-null and equal), proceed to left children.",
          "Compare left pair (2, 2): equal, both children null -> returns true.",
          "Compare right pair (3, 3): equal, both children null -> returns true; overall result is true.",
        ],
      },
      algorithm: {
        steps: [
          "If `p == null && q == null`, return `true`.",
          "If `p == null || q == null`, return `false`.",
          "If `p->data != q->data`, return `false`.",
          "Return `isSameTree(p->left, q->left) && isSameTree(p->right, q->right)`.",
        ],
        pseudocode: `function isSameTree(p, q):
    if p == null and q == null: return true
    if p == null or q == null: return false
    if p.data != q.data: return false
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)`,
      },
      code: {
        cpp: `#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        if (p == nullptr && q == nullptr) return true;
        if (p == nullptr || q == nullptr) return false;
        if (p->data != q->data) return false;
        return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null) return false;
        if (p.data != q.data) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`,
        lineByLineNotes: [
          "Checking `p == null && q == null` BEFORE `p == null || q == null` ensures two empty subtrees return `true` rather than `false`.",
          "Checking `p->data != q->data` before recursing prevents exploring subtrees when current values already disagree.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same 4-line synchronized DFS.",
      },
      complexity: {
        time: "O(min(N, M))",
        space: "O(min(H_p, H_q)) recursion stack",
        timeExplanation:
          "Stops at the first mismatch or exhausted branch, visiting at most `min(N, M)` node pairs.",
        spaceExplanation:
          "Recursion depth never exceeds the height of the shallower tree.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Null-marked preorder serialization + array comparison",
          optimized: "Simultaneous lock-step DFS with early exit",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N + M)",
          optimized: "O(min(N, M))",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N + M) heap lists",
          optimized: "O(min(H_p, H_q)) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Produces reusable serialized fingerprints (useful for subtree hashing)",
          optimized: "Zero heap memory and immediate short-circuiting on first mismatch",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always builds full O(N) buffers even if roots differ",
          optimized: "Recursive; iterative queue/stack of pairs needed if depth exceeds stack limit",
        },
      ],
      preferableReason:
        "Lock-step DFS uses O(H) stack space instead of O(N) heap buffers and exits immediately upon encountering the first structural or value difference.",
      tradeoffNote:
        "Serialization only pays off if comparing one tree against many candidate subtrees repeatedly; for a single pair `(p, q)`, lock-step DFS is strictly better.",
    },
    takeaways: {
      keyConcept:
        "Two trees are identical iff their roots match in nullness and value, and both their left and right subtrees are recursively identical.",
      algorithmicPattern: "Dual-Tree Synchronized DFS",
      commonMistakes: [
        "Comparing un-marked inorder/preorder traversals alone, which fails to distinguish `[1, 2]` from `[1, null, 2]`.",
        "Forgetting to check `p == null && q == null` before `p == null || q == null`.",
      ],
      edgeCases: [
        "Both `p` and `q` are `null` -> returns `true`.",
        "One is `null` and the other is non-`null` -> returns `false`.",
        "Same multiset of values but mirrored structure (`[1, 2, null]` vs `[1, null, 2]`) -> returns `false`.",
      ],
      interviewTips: [
        "Notice this exact function is a direct subroutine for `Subtree of Another Tree` and mirrors `Symmetric Tree` (where left pairs with right).",
        "Point out how short-circuit `&&` bounds worst-case work to `O(min(N, M))`.",
      ],
      relatedProblemIds: ["check-for-symmetrical-bts", "maximum-depth-in-bt"],
    },
  },
  {
    id: "check-for-balanced-binary-tree",
    sequenceNumber: 284,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Check for balanced binary tree",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-for-balanced-binary-tree",
      leetcodeUrl: "https://leetcode.com/problems/balanced-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/check-if-a-binary-tree-is-height-balanced",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, determine whether it is height-balanced. A binary tree is height-balanced if for every node in the tree, the absolute difference between the heights of its left and right subtrees is at most `1`.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return `true` if every node satisfies `|height(left) - height(right)| <= 1`, and `false` otherwise.",
      constraints: [
        "0 <= Number of Nodes <= 10^5",
        "1 <= TreeNode.data <= 10^5",
      ],
      examples: [
        {
          input: "root = [3, 9, 20, null, null, 15, 7]",
          output: "true",
          explanation:
            "At root 3, left height is 1 and right height is 2 (|1 - 2| = 1 <= 1), and all subtrees are also balanced.",
        },
        {
          input: "root = [1, 2, null, null, 3]",
          output: "false",
          explanation:
            "At root 1, left subtree height is 2 while right subtree height is 0 (|2 - 0| = 2 > 1).",
        },
      ],
      starterSignatureNote:
        "C++: `bool isBalanced(TreeNode *root)` | Java: `public boolean isBalanced(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Top-Down Height Re-Computation at Every Node",
      intuition: {
        thinking:
          "Translating the definition verbatim: at the current root, compute `height(root->left)` and `height(root->right)`, verify `|lh - rh| <= 1`, and recursively verify `isBalanced(root->left) && isBalanced(root->right)`.",
        coreIdea:
          "Write a `height(node)` helper and check `abs(height(root->left) - height(root->right)) <= 1 && isBalanced(root->left) && isBalanced(root->right)`.",
        whyItWorks:
          "Explicitly verifies the height-balance condition on every single node in the tree.",
      },
      visual: {
        title: "Top-Down Repeated Height Calls on [1, 2, null, null, 3]",
        caption: "Each node invokes height() anew, re-scanning descendants repeatedly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 300,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 150, y: 36, label: "1", sub: "lh=2, rh=0 (!)", highlight: "warn" },
            { id: "n2", x: 90, y: 106, label: "2", sub: "lh=0, rh=1", highlight: "accent" },
            { id: "n3", x: 140, y: 176, label: "3", sub: "h=1", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n2", to: "n3", highlight: true },
          ],
        },
        components: [
          {
            label: "Imbalance at Root 1",
            desc: "|height(left=2) - height(right=0)| = 2 > 1 triggers `false`.",
          },
          {
            label: "Quadratic Redundancy",
            desc: "On a balanced/skewed tree of 10^5 nodes, calling `height()` inside every node repeats work O(N^2) times.",
          },
        ],
        walkthroughSteps: [
          "At root 1: call height(2) -> traverses 2 and 3 to return 2; height(null) = 0.",
          "Check |2 - 0| <= 1 -> fails! Return false.",
          "If root had passed, `isBalanced(2)` would have re-traversed node 3 again.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `true`.",
          "Compute `lh = height(root->left)` and `rh = height(root->right)` via separate DFS calls.",
          "If `abs(lh - rh) > 1`, return `false`.",
          "Return `isBalanced(root->left) && isBalanced(root->right)`.",
        ],
        pseudocode: `function isBalanced(root):
    if root == null: return true
    lh <- height(root.left)
    rh <- height(root.right)
    if abs(lh - rh) > 1: return false
    return isBalanced(root.left) and isBalanced(root.right)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <cstdlib>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int height(TreeNode* node) {
        if (node == nullptr) return 0;
        return 1 + max(height(node->left), height(node->right));
    }

public:
    bool isBalanced(TreeNode* root) {
        if (root == nullptr) return true;
        int lh = height(root->left);
        int rh = height(root->right);
        if (abs(lh - rh) > 1) return false;
        return isBalanced(root->left) && isBalanced(root->right);
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }

    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;
        int lh = height(root.left);
        int rh = height(root.right);
        if (Math.abs(lh - rh) > 1) return false;
        return isBalanced(root.left) && isBalanced(root.right);
    }
}`,
        lineByLineNotes: [
          "Every node re-computes heights of its entire left and right subtrees from scratch.",
          "With `N <= 10^5`, this top-down approach times out on large skewed or tall trees.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical top-down O(N^2) height-recomputing recursion.",
      },
      complexity: {
        time: "O(N^2) worst case (O(N log N) on balanced trees)",
        space: "O(H) recursion stack",
        timeExplanation:
          "On a skewed tree, `height()` runs at depth `1, 2, ..., N`, costing `O(N^2)` total node visits.",
        spaceExplanation: "Call stack depth is at most `H`.",
      },
    },
    optimized: {
      label: "Bottom-Up Single-Pass DFS with `-1` Imbalance Sentinel",
      intuition: {
        thinking:
          "Why compute heights top-down repeatedly when a single postorder height calculation already visits every subtree bottom-up? If we return the actual height `>= 0` when a subtree is balanced, and immediately propagate `-1` upward the moment any node fails `|lh - rh| <= 1`, we verify balance and compute heights in one O(N) pass!",
        coreIdea:
          "Write `dfsHeight(node)`: return `0` if `node == null`. Recurse `lh = dfsHeight(node->left)`; if `lh == -1`, return `-1` immediately. Recurse `rh = dfsHeight(node->right)`; if `rh == -1`, return `-1`. If `abs(lh - rh) > 1`, return `-1`; otherwise return `1 + max(lh, rh)`. Finally return `dfsHeight(root) != -1`.",
        whyItWorks:
          "Because heights are always non-negative (`>= 0`), `-1` is an unambiguous failure sentinel. Every node computes its height once using its children's already-computed heights, and any localized imbalance short-circuits all ancestors.",
        bruteForceBottleneck:
          "Top-down checking calls `height()` independently inside every node, leading to O(N^2) repeated traversals on `N = 10^5` trees.",
        eliminatedWork:
          "Eliminates all redundant height re-computations by piggybacking the balance check onto a single bottom-up height DFS.",
        techniqueUsed: "Bottom-Up Postorder DFS with `-1` Sentinel",
        comparisonWithBruteForce:
          "Cuts worst-case time from O(N^2) down to strict O(N) while preserving O(H) space.",
      },
      visual: {
        title: "Bottom-Up Sentinel Check on [3, 9, 20, null, null, 15, 7]",
        caption: "Each node returns its height >= 0 if balanced, or -1 immediately on violation.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n3", x: 170, y: 36, label: "3", sub: "|1-2|<=1 -> h=3", highlight: "accent" },
            { id: "n9", x: 95, y: 106, label: "9", sub: "h=1", highlight: "success" },
            { id: "n20", x: 245, y: 106, label: "20", sub: "|1-1|<=1 -> h=2", highlight: "success" },
            { id: "n15", x: 195, y: 176, label: "15", sub: "h=1", highlight: "success" },
            { id: "n7", x: 295, y: 176, label: "7", sub: "h=1", highlight: "success" },
          ],
          edges: [
            { from: "n3", to: "n9", highlight: true },
            { from: "n3", to: "n20", highlight: true },
            { from: "n20", to: "n15", highlight: true },
            { from: "n20", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Height Return (`>= 0`)",
            desc: "Signals that the subtree is balanced AND carries its height upward to the parent.",
          },
          {
            label: "Early `-1` Propagation",
            desc: "If `lh == -1`, the right subtree isn't even entered—`-1` bubbles straight to the root.",
          },
        ],
        walkthroughSteps: [
          "Leaf 9 returns 1; leaves 15 and 7 each return 1.",
          "Node 20 checks |1 - 1| <= 1 and returns 1 + max(1, 1) = 2.",
          "Root 3 checks |1 - 2| <= 1 and returns 3 (!= -1), so isBalanced returns true.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfsHeight(node)` returning an integer:",
          "If `node == null`, return `0`.",
          "Compute `lh = dfsHeight(node->left)`; if `lh == -1`, return `-1`.",
          "Compute `rh = dfsHeight(node->right)`; if `rh == -1`, return `-1`.",
          "If `abs(lh - rh) > 1`, return `-1`; otherwise return `1 + max(lh, rh)`.",
          "Return `dfsHeight(root) != -1`.",
        ],
        pseudocode: `function isBalanced(root):
    dfsHeight(node):
        if node == null: return 0
        lh <- dfsHeight(node.left)
        if lh == -1: return -1
        rh <- dfsHeight(node.right)
        if rh == -1: return -1
        if abs(lh - rh) > 1: return -1
        return 1 + max(lh, rh)
    return dfsHeight(root) != -1`,
      },
      code: {
        cpp: `#include <algorithm>
#include <cstdlib>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int dfsHeight(TreeNode* node) {
        if (node == nullptr) return 0;

        int lh = dfsHeight(node->left);
        if (lh == -1) return -1;

        int rh = dfsHeight(node->right);
        if (rh == -1) return -1;

        if (abs(lh - rh) > 1) return -1;
        return 1 + max(lh, rh);
    }

public:
    bool isBalanced(TreeNode* root) {
        return dfsHeight(root) != -1;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int dfsHeight(TreeNode node) {
        if (node == null) return 0;

        int lh = dfsHeight(node.left);
        if (lh == -1) return -1;

        int rh = dfsHeight(node.right);
        if (rh == -1) return -1;

        if (Math.abs(lh - rh) > 1) return -1;
        return 1 + Math.max(lh, rh);
    }

    public boolean isBalanced(TreeNode root) {
        return dfsHeight(root) != -1;
    }
}`,
        lineByLineNotes: [
          "Returning `-1` immediately after `lh == -1` prunes the entire right subtree once the left subtree is already unbalanced.",
          "Each node is visited at most once, handling `10^5` nodes effortlessly.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical O(N) bottom-up `-1` sentinel pattern.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Visits every node at most once in bottom-up postorder.",
        spaceExplanation: "Call stack depth equals tree height `H` (O(log N) if balanced).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down checks with repeated height() calls",
          optimized: "Single-pass bottom-up DFS with -1 sentinel",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2) worst case",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) stack",
          optimized: "O(H) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Mirrors the textbook definition line-for-line",
          optimized: "Linear O(N) time and short-circuits on the first unbalanced subtree",
        },
        {
          parameter: "Limitations",
          bruteForce: "Redundant height recalculations cause TLE on large trees",
          optimized: "Uses a magic `-1` sentinel value (though completely safe since height >= 0)",
        },
      ],
      preferableReason:
        "Bottom-up `-1` sentinel DFS eliminates quadratic re-traversal, achieving O(N) time with the exact same O(H) space.",
      tradeoffNote:
        "There is no downside to bottom-up DFS here—it strictly dominates top-down checking in both asymptotic and wall-clock runtime.",
    },
    takeaways: {
      keyConcept:
        "Piggybacking balance validation onto bottom-up height computation turns an O(N^2) top-down tree check into a single O(N) pass.",
      algorithmicPattern: "Bottom-Up Tree DP / Sentinel Return",
      commonMistakes: [
        "Only checking `|height(root.left) - height(root.right)| <= 1` at the root without verifying subtrees recursively.",
        "Forgetting to check `if (lh == -1) return -1;` before computing `abs(lh - rh)`, which treats `-1` as a real height!",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `true`.",
        "Balanced root heights (`lh == rh == 2`) where one subtree internally violates balance -> must return `false`.",
        "Single node -> `true`.",
      ],
      interviewTips: [
        "Start by noting the O(N^2) top-down bottleneck, then immediately introduce the `-1` bottom-up sentinel to hit O(N).",
        "Point out that on an unbalanced tree, the recursion depth before failing is often much smaller than `N` due to early return.",
      ],
      relatedProblemIds: ["maximum-depth-in-bt", "diameter-of-binary-tree", "maximum-path-sum-"],
    },
  },
  {
    id: "diameter-of-binary-tree",
    sequenceNumber: 285,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Diameter of Binary Tree",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/diameter-of-binary-tree",
      leetcodeUrl: "https://leetcode.com/problems/diameter-of-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/diameter-of-a-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return the length of its diameter—defined as the number of edges on the longest simple path between any two nodes in the tree. This longest path may or may not pass through the root.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a single integer equal to the maximum number of edges between any two nodes (`0` for an empty or single-node tree).",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, 4, 5]",
          output: "3",
          explanation:
            "The longest path has 3 edges: either 4 -> 2 -> 1 -> 3 or 5 -> 2 -> 1 -> 3.",
        },
        {
          input: "root = [1, 2, 3, null, 4, null, 5]",
          output: "4",
          explanation:
            "The longest path is 4 -> 2 -> 1 -> 3 -> 5, spanning 4 edges.",
        },
      ],
      starterSignatureNote:
        "C++: `int diameterOfBinaryTree(TreeNode* root)` | Java: `public int diameterOfBinaryTree(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Top-Down Height Sum at Every Node",
      intuition: {
        thinking:
          "Every simple path in a tree has a unique highest node (its lowest common ancestor). At any node `u`, the longest path that turns around at `u` goes down the deepest branch of `u->left` (`height(u->left)` edges) and the deepest branch of `u->right` (`height(u->right)` edges), giving length `lh + rh`.",
        coreIdea:
          "Traverse every node `u` in the tree, compute `lh = height(u->left)` and `rh = height(u->right)` independently, and take the maximum of `lh + rh` across all nodes.",
        whyItWorks:
          "Since every path peaks at exactly one node `u`, maximizing `height(u->left) + height(u->right)` over every node `u` is guaranteed to cover the true diameter.",
      },
      visual: {
        title: "Top-Down Height Sum on [1, 2, 3, 4, 5]",
        caption: "Candidate lh + rh is evaluated at every node: node 1 gives 2 + 1 = 3.",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 160, y: 36, label: "1", sub: "lh=2 + rh=1 = 3", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "1 + 1 = 2", highlight: "success" },
            { id: "n3", x: 230, y: 106, label: "3", sub: "0 + 0 = 0", highlight: "success" },
            { id: "n4", x: 50, y: 176, label: "4", sub: "0", highlight: "warn" },
            { id: "n5", x: 140, y: 176, label: "5", sub: "0", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n5" },
          ],
        },
        components: [
          {
            label: "Peak Node (LCA)",
            desc: "Root 1 joins left depth 2 (via 2->4) and right depth 1 (via 3) for diameter 3.",
          },
          {
            label: "Repeated `height()` Calls",
            desc: "Visiting every node and re-computing child heights repeats lower-level traversals O(N^2) times.",
          },
        ],
        walkthroughSteps: [
          "At node 1: height(2) = 2, height(3) = 1 -> candidate = 3.",
          "Recurse to node 2: height(4) = 1, height(5) = 1 -> candidate = 2.",
          "Recurse to leaves 4, 5, 3 -> candidates 0; maximum across all nodes is 3.",
        ],
      },
      algorithm: {
        steps: [
          "Write `height(node)` returning `0` on null and `1 + max(height(left), height(right))` otherwise.",
          "Write `solve(node, best)`: if `node == null`, return.",
          "Compute `lh = height(node->left)` and `rh = height(node->right)`, updating `best = max(best, lh + rh)`.",
          "Recurse `solve(node->left, best)` and `solve(node->right, best)` and return `best`.",
        ],
        pseudocode: `function diameterOfBinaryTree(root):
    best <- 0
    solve(node):
        if node == null: return
        best <- max(best, height(node.left) + height(node.right))
        solve(node.left)
        solve(node.right)
    solve(root)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int height(TreeNode* node) {
        if (node == nullptr) return 0;
        return 1 + max(height(node->left), height(node->right));
    }

    void dfs(TreeNode* node, int& best) {
        if (node == nullptr) return;
        int lh = height(node->left);
        int rh = height(node->right);
        best = max(best, lh + rh);
        dfs(node->left, best);
        dfs(node->right, best);
    }

public:
    int diameterOfBinaryTree(TreeNode* root) {
        int best = 0;
        dfs(root, best);
        return best;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }

    private void dfs(TreeNode node, int[] best) {
        if (node == null) return;
        int lh = height(node.left);
        int rh = height(node.right);
        best[0] = Math.max(best[0], lh + rh);
        dfs(node.left, best);
        dfs(node.right, best);
    }

    public int diameterOfBinaryTree(TreeNode root) {
        int[] best = new int[1];
        dfs(root, best);
        return best[0];
    }
}`,
        lineByLineNotes: [
          "Java passes `int[] best = new int[1]` as a mutable wrapper so recursive calls share the global maximum without instance state.",
          "Calling `height` inside `dfs` causes quadratic O(N^2) work on skewed trees.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical `height(left) + height(right)` values at every node.",
      },
      complexity: {
        time: "O(N^2) worst case",
        space: "O(H) recursion stack",
        timeExplanation:
          "For each of the `N` nodes, `height()` can inspect up to `N` descendants.",
        spaceExplanation: "Call stack reaches height `H`.",
      },
    },
    optimized: {
      label: "Bottom-Up Single-Pass Height & Diameter DFS",
      intuition: {
        thinking:
          "During a single postorder height calculation, every node ALREADY receives `lh` (left height) and `rh` (right height) from its two recursive calls! Updating `diameter = max(diameter, lh + rh)` right there before returning `1 + max(lh, rh)` computes the global diameter in one O(N) pass.",
        coreIdea:
          "Run `heightAndDiam(node, best)`: return `0` if `node == null`; compute `lh = heightAndDiam(node->left, best)` and `rh = heightAndDiam(node->right, best)`; update `best = max(best, lh + rh)`; and return `1 + max(lh, rh)`.",
        whyItWorks:
          "Separating what a node *contributes upward* (`1 + max(lh, rh)`) from what it *updates globally* (`lh + rh`) allows every node to be evaluated as a path peak in O(1) during the single height DFS.",
        bruteForceBottleneck:
          "Separating `dfs` and `height` forces every subtree's height to be recomputed repeatedly from scratch.",
        eliminatedWork:
          "Computes `lh` and `rh` exactly once per node and updates `best` inline during the postorder unwind.",
        techniqueUsed: "Single-Pass Bottom-Up Tree DP",
        comparisonWithBruteForce:
          "Reduces worst-case time from O(N^2) to strict O(N) with the same O(H) stack space.",
      },
      visual: {
        title: "Single-Pass Postorder Return vs Global Update on [1, 2, 3, 4, 5]",
        caption: "Each node returns 1+max(lh,rh) upward while updating best = max(best, lh+rh).",
        spec: {
          kind: "tree",
          viewBoxWidth: 320,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 160, y: 36, label: "1", sub: "best=max(2,2+1)=3", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "best=2, ret 2", highlight: "success" },
            { id: "n3", x: 230, y: 106, label: "3", sub: "best=0, ret 1", highlight: "success" },
            { id: "n4", x: 50, y: 176, label: "4", sub: "ret 1", highlight: "warn" },
            { id: "n5", x: 140, y: 176, label: "5", sub: "ret 1", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n5" },
          ],
        },
        components: [
          {
            label: "Upward Return Value",
            desc: "`1 + max(lh, rh)` tells the parent the longest downward branch through this child.",
          },
          {
            label: "Global Accumulator (`best`)",
            desc: "`lh + rh` records the longest V-shaped path peaking at the current node.",
          },
        ],
        walkthroughSteps: [
          "Leaves 4 and 5 each get lh=0, rh=0, update best=max(best,0), and return 1.",
          "Node 2 gets lh=1, rh=1, updates best=2, and returns 1 + max(1, 1) = 2; leaf 3 returns 1.",
          "Root 1 gets lh=2, rh=1, updates best=max(2, 2+1)=3, and returns 3; final diameter is 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = 0`.",
          "Define `dfs(node)`: if `node == null`, return `0`.",
          "Compute `lh = dfs(node->left)` and `rh = dfs(node->right)`.",
          "Update `best = max(best, lh + rh)`.",
          "Return `1 + max(lh, rh)` to the parent.",
          "Call `dfs(root)` and return `best`.",
        ],
        pseudocode: `function diameterOfBinaryTree(root):
    best <- 0
    dfs(node):
        if node == null: return 0
        lh <- dfs(node.left)
        rh <- dfs(node.right)
        best <- max(best, lh + rh)
        return 1 + max(lh, rh)
    dfs(root)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int dfs(TreeNode* node, int& best) {
        if (node == nullptr) return 0;
        int lh = dfs(node->left, best);
        int rh = dfs(node->right, best);
        // Longest path peaking at this node spans lh edges left + rh edges right
        best = max(best, lh + rh);
        return 1 + max(lh, rh);
    }

public:
    int diameterOfBinaryTree(TreeNode* root) {
        int best = 0;
        dfs(root, best);
        return best;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int dfs(TreeNode node, int[] best) {
        if (node == null) return 0;
        int lh = dfs(node.left, best);
        int rh = dfs(node.right, best);
        // Update global diameter with the path turning through node
        best[0] = Math.max(best[0], lh + rh);
        return 1 + Math.max(lh, rh);
    }

    public int diameterOfBinaryTree(TreeNode root) {
        int[] best = new int[1];
        dfs(root, best);
        return best[0];
    }
}`,
        lineByLineNotes: [
          "Because `lh` is the node count of the left subtree (= edge count from `node` down to deepest left leaf), `lh + rh` directly equals the edge length of the path through `node`.",
          "Single-node trees get `lh = 0, rh = 0 -> best = 0`, matching the zero-edge diameter definition.",
        ],
        equivalenceNote:
          "Both C++ and Java compute height and diameter together in a single O(N) postorder traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Visits every node exactly once.",
        spaceExplanation: "Call stack depth equals tree height `H`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down traversal calling height() at every node",
          optimized: "Single-pass bottom-up postorder DFS updating diameter inline",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2) worst case",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) stack",
          optimized: "O(H) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Separates height logic from diameter aggregation",
          optimized: "Optimal linear time with no redundant subtree traversals",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic time on skewed/deep trees",
          optimized: "Requires distinguishing upward single-branch height from peak path sum",
        },
      ],
      preferableReason:
        "The single-pass bottom-up DFS runs in strict O(N) time and directly introduces the return-vs-update Tree DP pattern used in Maximum Path Sum.",
      tradeoffNote:
        "No space penalty exists over brute force—both use O(H) stack, while bottom-up DFS removes all redundant work.",
    },
    takeaways: {
      keyConcept:
        "Return the best single downward branch (`1 + max(lh, rh)`) to the parent while updating the global answer with the combined V-path (`lh + rh`) at each node.",
      algorithmicPattern: "Bottom-Up Tree DP (Return Branch vs Update Peak)",
      commonMistakes: [
        "Returning `lh + rh` to the parent instead of `1 + max(lh, rh)`—paths cannot branch at a non-peak ancestor!",
        "Counting nodes (`lh + rh + 1`) instead of edges (`lh + rh`) for the diameter length.",
      ],
      edgeCases: [
        "Single node `[1]` -> `0` edges.",
        "Diameter completely inside one subtree (does NOT pass through root) -> handled because `best` updates at every node.",
        "Empty tree -> `0`.",
      ],
      interviewTips: [
        "Clarify early whether diameter is measured in **edges** (standard: `lh + rh`) or **nodes** (`lh + rh + 1`).",
        "Connect this directly to `Binary Tree Maximum Path Sum`, which applies the exact same template with weighted nodes and `max(0, gain)` clamping.",
      ],
      relatedProblemIds: ["maximum-depth-in-bt", "check-for-balanced-binary-tree", "maximum-path-sum-"],
    },
  },
  {
    id: "maximum-path-sum-",
    sequenceNumber: 286,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Maximum path sum",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-path-sum-",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/binary-tree-maximum-path-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree where each node holds an integer value (possibly negative), return the maximum sum of values along any non-empty simple path in the tree. A path may start and end at any node and does not have to pass through the root.",
      inputFormat:
        "Root pointer/reference `root` of a non-empty binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a single integer equal to the largest sum among all non-empty paths.",
      constraints: [
        "1 <= Number of Nodes <= 3 * 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [20, 9, -10, null, null, 15, 7]",
          output: "34",
          explanation:
            "The optimal path is 15 -> -10 -> 20 -> 9, summing to 15 + (-10) + 20 + 9 = 34 (note that passing through -10 unlocks +15).",
        },
        {
          input: "root = [-10, 9, 20, null, null, 15, 7]",
          output: "42",
          explanation:
            "The optimal path 15 -> 20 -> 7 does not pass through root -10 and sums to 42.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxPathSum(TreeNode* root)` | Java: `public int maxPathSum(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Top-Down Downward-Gain Recomputation at Every Node",
      intuition: {
        thinking:
          "Every simple path in the tree peaks at a single highest node `u`. At node `u`, the best path peaking at `u` picks `u->data` plus the best non-negative downward chain from `u->left` and the best non-negative downward chain from `u->right`.",
        coreIdea:
          "Write `maxDownPath(node)` returning the maximum sum of any path starting at `node` and going downward (or `0` if negative/empty). Traverse every node `u`, compute `max(0, maxDownPath(u->left)) + u->data + max(0, maxDownPath(u->right))`, and track the global maximum.",
        whyItWorks:
          "Every valid non-empty path peaks at some node `u` and extends into at most one downward branch on each side, so testing every node `u` as the peak is exhaustive.",
      },
      visual: {
        title: "Top-Down Peak Evaluation on [20, 9, -10, null, null, 15, 7]",
        caption: "Peak at 20 combines left gain 9 and right gain (-10 + 15 = 5) -> 34.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n20", x: 170, y: 36, label: "20", sub: "9 + 20 + 5 = 34", highlight: "accent" },
            { id: "n9", x: 95, y: 106, label: "9", sub: "down=9", highlight: "success" },
            { id: "n_10", x: 245, y: 106, label: "-10", sub: "down=-10+15=5", highlight: "warn" },
            { id: "n15", x: 195, y: 176, label: "15", sub: "down=15", highlight: "success" },
            { id: "n7", x: 295, y: 176, label: "7", sub: "down=7", highlight: "pruned" },
          ],
          edges: [
            { from: "n20", to: "n9", highlight: true },
            { from: "n20", to: "n_10", highlight: true },
            { from: "n_10", to: "n15", highlight: true },
            { from: "n_10", to: "n7" },
          ],
        },
        components: [
          {
            label: "Negative Bridge (-10)",
            desc: "Even though `-10` is negative, `-10 + 15 = +5 > 0`, so root 20 still benefits from taking the right branch.",
          },
          {
            label: "Repeated Subtree Calls",
            desc: "Calling `maxDownPath` from scratch at every node repeats work O(N^2) times.",
          },
        ],
        walkthroughSteps: [
          "At root 20: maxDownPath(9) = 9, maxDownPath(-10) = -10 + max(15, 7) = 5 -> sum = 9 + 20 + 5 = 34.",
          "At node -10: left=15, right=7 -> peak sum = 15 + (-10) + 7 = 12.",
          "Leaves 9, 15, 7 give 9, 15, 7; global max is 34.",
        ],
      },
      algorithm: {
        steps: [
          "Write `maxDown(node)` returning `0` if `node == null`; otherwise `max(0, node->data + max(maxDown(left), maxDown(right)))`.",
          "Initialize `best = INT_MIN`.",
          "For every node `u` via DFS: compute `leftGain = maxDown(u->left)` and `rightGain = maxDown(u->right)`.",
          "Update `best = max(best, u->data + leftGain + rightGain)` and recurse on children.",
          "Return `best`.",
        ],
        pseudocode: `function maxPathSum(root):
    best <- -INFINITY
    solve(node):
        if node == null: return
        lg <- maxDown(node.left)
        rg <- maxDown(node.right)
        best <- max(best, node.data + lg + rg)
        solve(node.left)
        solve(node.right)
    solve(root)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int maxDown(TreeNode* node) {
        if (node == nullptr) return 0;
        int bestChild = max(maxDown(node->left), maxDown(node->right));
        return max(0, node->data + bestChild);
    }

    void dfs(TreeNode* node, int& best) {
        if (node == nullptr) return;
        int lg = maxDown(node->left);
        int rg = maxDown(node->right);
        best = max(best, node->data + lg + rg);
        dfs(node->left, best);
        dfs(node->right, best);
    }

public:
    int maxPathSum(TreeNode* root) {
        int best = INT_MIN;
        dfs(root, best);
        return best;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int maxDown(TreeNode node) {
        if (node == null) return 0;
        int bestChild = Math.max(maxDown(node.left), maxDown(node.right));
        return Math.max(0, node.data + bestChild);
    }

    private void dfs(TreeNode node, int[] best) {
        if (node == null) return;
        int lg = maxDown(node.left);
        int rg = maxDown(node.right);
        best[0] = Math.max(best[0], node.data + lg + rg);
        dfs(node.left, best);
        dfs(node.right, best);
    }

    public int maxPathSum(TreeNode root) {
        int[] best = new int[]{Integer.MIN_VALUE};
        dfs(root, best);
        return best[0];
    }
}`,
        lineByLineNotes: [
          "Initializing `best = INT_MIN` (`Integer.MIN_VALUE`) ensures all-negative trees still return the least-negative single node rather than `0`.",
          "Re-calling `maxDown` at every node causes O(N^2) runtime when `N = 3 * 10^4`.",
        ],
        equivalenceNote:
          "Both C++ and Java evaluate every node as a path peak with clamped non-negative downward child gains.",
      },
      complexity: {
        time: "O(N^2) worst case",
        space: "O(H) recursion stack",
        timeExplanation:
          "`maxDown` re-traverses entire subtrees from every node, taking O(N^2) on skewed trees.",
        spaceExplanation: "Call stack depth reaches `H`.",
      },
    },
    optimized: {
      label: "Bottom-Up Single-Pass Tree DP with Gain Clamping",
      intuition: {
        thinking:
          "Just like Diameter of Binary Tree, a single postorder traversal already computes the best single downward path gain from each child! Clamp negative child gains to `0` (meaning we choose not to extend into that branch), update `best = max(best, node->data + leftGain + rightGain)` for the V-path peaking at `node`, and return `node->data + max(leftGain, rightGain)` upward.",
        coreIdea:
          "Define `dfs(node, best)`: return `0` if `node == null`; compute `lg = max(0, dfs(node->left, best))` and `rg = max(0, dfs(node->right, best))`; update `best = max(best, node->data + lg + rg)`; return `node->data + max(lg, rg)`.",
        whyItWorks:
          "Because `lg >= 0` and `rg >= 0`, `node->data + lg + rg` automatically captures taking both branches, one branch, or just `node` alone (even if `node->data < 0`, ensuring non-empty paths!). Returning `node->data + max(lg, rg)` passes the best single-branch continuation up to the parent.",
        bruteForceBottleneck:
          "Calling `maxDown` inside every node recomputes subtree gains up to `N` times per node.",
        eliminatedWork:
          "Computes each node's downward gain once during a single postorder traversal.",
        techniqueUsed: "Bottom-Up Tree DP (Clamped Branch Gain + Global Peak)",
        comparisonWithBruteForce:
          "Improves worst-case time from O(N^2) to O(N) while keeping O(H) space.",
      },
      visual: {
        title: "Single-Pass Clamped Gain DP on [-10, 9, 20, null, null, 15, 7]",
        caption: "Peak at 20 yields 15 + 20 + 7 = 42; root -10 gets -10 + 9 + 35 = 34 < 42.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n_10", x: 170, y: 36, label: "-10", sub: "peak 9-10+35=34", highlight: "warn" },
            { id: "n9", x: 95, y: 106, label: "9", sub: "ret 9", highlight: "pruned" },
            { id: "n20", x: 245, y: 106, label: "20", sub: "peak 42, ret 35", highlight: "accent" },
            { id: "n15", x: 195, y: 176, label: "15", sub: "ret 15", highlight: "success" },
            { id: "n7", x: 295, y: 176, label: "7", sub: "ret 7", highlight: "success" },
          ],
          edges: [
            { from: "n_10", to: "n9" },
            { from: "n_10", to: "n20" },
            { from: "n20", to: "n15", highlight: true },
            { from: "n20", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Clamped Child Gains (`max(0, dfs)`) ",
            desc: "Drops negative subtrees at the parent boundary instead of dragging down `node`'s sum.",
          },
          {
            label: "Non-Empty Guarantee",
            desc: "`best` starts at `INT_MIN` and `node->data + lg + rg` always includes `node` itself.",
          },
        ],
        walkthroughSteps: [
          "Leaf 9 returns 9 (best=9); leaves 15 and 7 return 15 and 7 (best=15).",
          "Node 20 gets lg=15, rg=7 -> best=max(15, 20+15+7)=42, returns 20+max(15,7)=35.",
          "Root -10 gets lg=9, rg=35 -> peak=34 < 42 -> final answer 42.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `best = INT_MIN`.",
          "Define `dfs(node)`: if `node == null`, return `0`.",
          "Compute `lg = max(0, dfs(node->left))` and `rg = max(0, dfs(node->right))`.",
          "Update `best = max(best, node->data + lg + rg)`.",
          "Return `node->data + max(lg, rg)` (not clamped here; the parent clamps it).",
          "Call `dfs(root)` and return `best`.",
        ],
        pseudocode: `function maxPathSum(root):
    best <- -INFINITY
    dfs(node):
        if node == null: return 0
        lg <- max(0, dfs(node.left))
        rg <- max(0, dfs(node.right))
        best <- max(best, node.data + lg + rg)
        return node.data + max(lg, rg)
    dfs(root)
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    int dfs(TreeNode* node, int& best) {
        if (node == nullptr) return 0;

        // Ignore negative child gains since we can end the path at node
        int lg = max(0, dfs(node->left, best));
        int rg = max(0, dfs(node->right, best));

        best = max(best, node->data + lg + rg);
        return node->data + max(lg, rg);
    }

public:
    int maxPathSum(TreeNode* root) {
        int best = INT_MIN;
        dfs(root, best);
        return best;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private int dfs(TreeNode node, int[] best) {
        if (node == null) return 0;

        // Clamp negative subtree contributions to 0 (optional branch drop)
        int lg = Math.max(0, dfs(node.left, best));
        int rg = Math.max(0, dfs(node.right, best));

        best[0] = Math.max(best[0], node.data + lg + rg);
        return node.data + Math.max(lg, rg);
    }

    public int maxPathSum(TreeNode root) {
        int[] best = new int[]{Integer.MIN_VALUE};
        dfs(root, best);
        return best[0];
    }
}`,
        lineByLineNotes: [
          "Returning `node->data + max(lg, rg)` WITHOUT clamping inside `dfs` is still clean because the caller immediately wraps it in `max(0, dfs(...))`.",
          "Each node is guaranteed to be considered as a standalone 1-node path when `lg = rg = 0`, handling all-negative trees accurately.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical single-pass bottom-up DP with `INT_MIN` / `Integer.MIN_VALUE` initialization.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Every node is visited once in postorder.",
        spaceExplanation: "Recursion depth equals tree height `H`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Top-down traversal calling maxDown() per node",
          optimized: "Single-pass bottom-up Tree DP with clamped gains",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2) worst case",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(H) stack",
          optimized: "O(H) stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Separates downward-gain query from peak evaluation",
          optimized: "Linear O(N) time; handles 3*10^4 nodes effortlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large trees due to quadratic re-traversal",
          optimized: "Requires careful distinction between peak sum and single-branch return",
        },
      ],
      preferableReason:
        "Single-pass bottom-up DP cuts runtime from O(N^2) to O(N) with zero extra memory overhead.",
      tradeoffNote:
        "All constraints (`-10^3 <= val <= 10^3`, `N <= 3*10^4`) fit safely within 32-bit signed integers (`max sum <= 3*10^7`).",
    },
    takeaways: {
      keyConcept:
        "Clamp negative child gains to `0` before taking `node.data + lg + rg` as a peak candidate, and return only `node.data + max(lg, rg)` upward.",
      algorithmicPattern: "Bottom-Up Tree DP / Kadane-on-Trees",
      commonMistakes: [
        "Initializing `best = 0`, which wrongly returns `0` for an all-negative tree like `[-3]` instead of `-3`.",
        "Returning `node.data + lg + rg` to the parent, which creates an illegal forked path with degree 3.",
      ],
      edgeCases: [
        "Single negative node `[-5]` -> `-5` (path must be non-empty).",
        "Negative internal node bridging a larger positive descendant (`20 -> -10 -> 15`) -> `-10 + 15 = +5 > 0`, so the bridge MUST be kept.",
        "All nodes negative `[-10, -20, -5]` -> `-5`.",
      ],
      interviewTips: [
        "Explain the analogy to Kadane's algorithm: dropping a negative child branch is identical to resetting a negative prefix sum to 0.",
        "Always trace an all-negative single-node tree (`[-3]`) aloud to prove `INT_MIN` initialization is necessary.",
      ],
      relatedProblemIds: ["diameter-of-binary-tree", "check-for-balanced-binary-tree", "maximum-depth-in-bt"],
    },
  },
  {
    id: "check-for-symmetrical-bts",
    sequenceNumber: 287,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Check for symmetrical BTs",
    difficulty: "Core",
    topicTags: ["Binary Trees", "Recursion & Backtracking"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/check-for-symmetrical-bts",
      leetcodeUrl: "https://leetcode.com/problems/symmetric-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/symmetric-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, determine whether the tree is a mirror image of itself around its vertical center (symmetric across the root).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return `true` if the left subtree is a structural and value mirror of the right subtree, and `false` otherwise.",
      constraints: [
        "0 <= Number of Nodes <= 10^4",
        "-100 <= TreeNode.data <= 100",
      ],
      examples: [
        {
          input: "root = [1, 2, 2, 3, 4, 4, 3]",
          output: "true",
          explanation:
            "Folding across root 1 aligns 2 with 2, outer 3 with outer 3, and inner 4 with inner 4.",
        },
        {
          input: "root = [1, 2, 2, null, 3, null, 3]",
          output: "false",
          explanation:
            "Both 2s have right child 3 and null left child; when folded across root 1, 3 aligns with null.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isSymmetric(TreeNode* root)` | Java: `public boolean isSymmetric(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Level-Order Palindrome Verification with Null Placeholders",
      intuition: {
        thinking:
          "If a tree is symmetric around its center, then every horizontal level—including explicit `null` placeholders for missing children of non-null nodes—must read the same from left to right and from right to left (a palindrome).",
        coreIdea:
          "Run BFS starting from `root`: for each level, collect values (or a sentinel for `null` children of nodes in that level) into a list `row`, verify `row` is a palindrome (`row[i] == row[m - 1 - i]`), and enqueue non-null children for the next level.",
        whyItWorks:
          "Recording both null and non-null child slots for every node in the level preserves exact left/right placement, so palindrome equality at every depth is equivalent to mirror symmetry.",
      },
      visual: {
        title: "Level Palindrome Check on [1, 2, 2, null, 3, null, 3]",
        caption: "Depth-2 child slots [null, 3, null, 3] are NOT a palindrome -> false.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "L0: [1]", highlight: "accent" },
            { id: "n2a", x: 95, y: 106, label: "2", sub: "L1: [2,2]", highlight: "success" },
            { id: "n2b", x: 245, y: 106, label: "2", sub: "L1: [2,2]", highlight: "success" },
            { id: "n3a", x: 135, y: 176, label: "3", sub: "idx 1", highlight: "warn" },
            { id: "n3b", x: 285, y: 176, label: "3", sub: "idx 3", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2a" },
            { from: "n1", to: "n2b" },
            { from: "n2a", to: "n3a", highlight: true },
            { from: "n2b", to: "n3b", highlight: true },
          ],
        },
        components: [
          {
            label: "Null Slot Tokens",
            desc: "Level 2 expands children of [2, 2] as `[#, 3, #, 3]`, exposing asymmetry.",
          },
          {
            label: "Palindrome Scanner",
            desc: "Compares `row[0]` (`#`) against `row[3]` (`3`) and immediately returns `false`.",
          },
        ],
        walkthroughSteps: [
          "Level 0: [1] -> palindrome.",
          "Level 1: [2, 2] -> palindrome; expand their 4 child slots into [#, 3, #, 3].",
          "Check [#, 3, #, 3]: slot 0 (#) != slot 3 (3) -> return false.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `true`.",
          "Initialize queue `q` with `root->left` and `root->right` (or run level-by-level collecting tagged child entries `(isNull, val)`).",
          "At each level, push `(true, 0)` for null slots and `(false, node->data)` for non-null nodes while enqueueing non-null nodes' children.",
          "Check that the level list equals its reverse; if any pair disagrees, return `false`.",
          "Return `true` when the queue empties.",
        ],
        pseudocode: `function isSymmetric(root):
    if root == null: return true
    q <- Queue([root])
    while not q.empty():
        sz <- q.size()
        row <- []
        for i from 1 to sz:
            node <- q.pop()
            if node == null:
                row.append(NULL_TOKEN)
            else:
                row.append(node.data)
                q.push(node.left)
                q.push(node.right)
        if row is not a palindrome: return false
    return true`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    bool isSymmetric(TreeNode* root) {
        if (root == nullptr) return true;
        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            vector<pair<bool, int>> row;
            row.reserve(sz);

            for (int i = 0; i < sz; ++i) {
                TreeNode* node = q.front();
                q.pop();
                if (node == nullptr) {
                    row.push_back({true, 0});
                } else {
                    row.push_back({false, node->data});
                    q.push(node->left);
                    q.push(node->right);
                }
            }

            int l = 0, r = static_cast<int>(row.size()) - 1;
            while (l < r) {
                if (row[l] != row[r]) return false;
                l++;
                r--;
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public boolean isSymmetric(TreeNode root) {
        if (root == null) return true;
        // LinkedList permits null elements unlike ArrayDeque
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);

        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> row = new ArrayList<>(sz);

            for (int i = 0; i < sz; i++) {
                TreeNode node = q.poll();
                if (node == null) {
                    row.add(null);
                } else {
                    row.add(node.data);
                    q.offer(node.left);
                    q.offer(node.right);
                }
            }

            int l = 0, r = row.size() - 1;
            while (l < r) {
                if (!Objects.equals(row.get(l), row.get(r))) return false;
                l++;
                r--;
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Java uses `LinkedList` here because `ArrayDeque` throws `NullPointerException` on `offer(null)`.",
          "Materializing each full level vector `row` allocates O(W) memory per depth layer.",
        ],
        equivalenceNote:
          "Both C++ and Java check exact palindrome symmetry across all nodes and null placeholders at each BFS depth.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue + O(W) level buffer (up to O(N))",
        timeExplanation: "Each node and its two child slots are enqueued at most once.",
        spaceExplanation: "Queue and `row` vector store up to `2W` entries on the widest level.",
      },
    },
    optimized: {
      label: "Simultaneous Mirror DFS (`isMirror(left, right)`)",
      intuition: {
        thinking:
          "Just like checking whether two trees are identical, checking mirror symmetry compares `root->left` and `root->right` in lock-step—except instead of pairing `left` with `left` and `right` with `right`, we pair OUTER children (`L->left` with `R->right`) and INNER children (`L->right` with `R->left`)!",
        coreIdea:
          "Define `isMirror(L, R)`: return `true` if both are `null`, `false` if only one is `null` or `L->data != R->data`, and otherwise return `isMirror(L->left, R->right) && isMirror(L->right, R->left)`. Start with `isMirror(root->left, root->right)`.",
        whyItWorks:
          "A binary tree is symmetric around its root if and only if `root->left` and `root->right` are mirror images of each other, which recursively requires outer and inner child pairs to mirror each other.",
        bruteForceBottleneck:
          "BFS allocates a queue and full level-row buffers containing null placeholders for every level.",
        eliminatedWork:
          "Eliminates heap queue and level-buffer allocations completely and short-circuits on the very first asymmetric branch.",
        techniqueUsed: "Cross-Paired Mirror DFS",
        comparisonWithBruteForce:
          "Reduces extra space from O(N) heap queue/rows to O(H) call stack (`O(log N)` balanced) with faster early exit.",
      },
      visual: {
        title: "Cross-Paired Mirror DFS on [1, 2, 2, 3, 4, 4, 3]",
        caption: "Outer children (3, 3) and inner children (4, 4) are paired recursively.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "mirror axis", highlight: "accent" },
            { id: "n2a", x: 95, y: 106, label: "2", sub: "L == R", highlight: "success" },
            { id: "n2b", x: 245, y: 106, label: "2", sub: "L == R", highlight: "success" },
            { id: "n3a", x: 45, y: 176, label: "3", sub: "outer", highlight: "warn" },
            { id: "n4a", x: 135, y: 176, label: "4", sub: "inner", highlight: "success" },
            { id: "n4b", x: 205, y: 176, label: "4", sub: "inner", highlight: "success" },
            { id: "n3b", x: 295, y: 176, label: "3", sub: "outer", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2a" },
            { from: "n1", to: "n2b" },
            { from: "n2a", to: "n3a" },
            { from: "n2a", to: "n4a" },
            { from: "n2b", to: "n4b" },
            { from: "n2b", to: "n3b" },
            { from: "n3a", to: "n3b", label: "outer", dashed: true, highlight: true },
            { from: "n4a", to: "n4b", label: "inner", dashed: true },
          ],
        },
        components: [
          {
            label: "Outer Pair",
            desc: "`L->left` (3) is compared against `R->right` (3).",
          },
          {
            label: "Inner Pair",
            desc: "`L->right` (4) is compared against `R->left` (4).",
          },
        ],
        walkthroughSteps: [
          "Call isMirror(root.left=2, root.right=2): values match (2 == 2).",
          "Check outer pair isMirror(3, 3) -> equal, leaves match -> returns true.",
          "Check inner pair isMirror(4, 4) -> equal, leaves match -> returns true.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `true`.",
          "Define `isMirror(L, R)`: if `L == null && R == null`, return `true`.",
          "If `L == null || R == null`, return `false`.",
          "If `L->data != R->data`, return `false`.",
          "Return `isMirror(L->left, R->right) && isMirror(L->right, R->left)`.",
          "Return `isMirror(root->left, root->right)`.",
        ],
        pseudocode: `function isSymmetric(root):
    if root == null: return true
    isMirror(L, R):
        if L == null and R == null: return true
        if L == null or R == null: return false
        if L.data != R.data: return false
        return isMirror(L.left, R.right) and isMirror(L.right, R.left)
    return isMirror(root.left, root.right)`,
      },
      code: {
        cpp: `#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    bool isMirror(TreeNode* leftNode, TreeNode* rightNode) {
        if (leftNode == nullptr && rightNode == nullptr) return true;
        if (leftNode == nullptr || rightNode == nullptr) return false;
        if (leftNode->data != rightNode->data) return false;
        return isMirror(leftNode->left, rightNode->right) &&
               isMirror(leftNode->right, rightNode->left);
    }

public:
    bool isSymmetric(TreeNode* root) {
        if (root == nullptr) return true;
        return isMirror(root->left, root->right);
    }
};`,
        java: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private boolean isMirror(TreeNode leftNode, TreeNode rightNode) {
        if (leftNode == null && rightNode == null) return true;
        if (leftNode == null || rightNode == null) return false;
        if (leftNode.data != rightNode.data) return false;
        return isMirror(leftNode.left, rightNode.right) &&
               isMirror(leftNode.right, rightNode.left);
    }

    public boolean isSymmetric(TreeNode root) {
        if (root == null) return true;
        return isMirror(root.left, root.right);
    }
}`,
        lineByLineNotes: [
          "Starting directly at `(root->left, root->right)` avoids evaluating `root` against itself twice.",
          "Short-circuit `&&` stops recursion immediately as soon as any outer or inner mirror pair mismatches.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same cross-paired recursive mirror verification.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Every pair of mirrored nodes is visited at most once.",
        spaceExplanation: "Call stack depth equals tree height `H` (O(log N) on balanced trees).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS with null placeholders + level palindrome check",
          optimized: "Recursive cross-paired mirror DFS (isMirror)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W) queue + row list (up to O(N))",
          optimized: "O(H) call stack (O(log N) balanced)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative—no recursion stack overflow risk",
          optimized: "Zero heap allocations, cleaner logic, immediate short-circuiting",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates heap arrays and nullable queue entries at every level",
          optimized: "Uses O(N) call stack on completely skewed trees (though skewed trees fail at depth 2!)",
        },
      ],
      preferableReason:
        "Notice a neat property: a skewed tree fails `isMirror(root->left, root->right)` at depth 1 immediately, so `isMirror` never recurses deeply unless the tree is actually mirrored on both sides—making it O(H) and fast in practice.",
      tradeoffNote:
        "If an iterative solution is required, pushing pairs `(L->left, R->right)` and `(L->right, R->left)` onto an explicit stack/queue keeps the same cross-pairing without null-row buffers.",
    },
    takeaways: {
      keyConcept:
        "Mirror symmetry transforms `Same Tree` by cross-pairing `(L.left, R.right)` and `(L.right, R.left)`.",
      algorithmicPattern: "Symmetric Cross-Paired Tree DFS",
      commonMistakes: [
        "Comparing `L.left` with `R.left` instead of `R.right`.",
        "Checking only value equality on a level without preserving `null` child positions.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) or single node (`[1]`) -> `true`.",
        "Asymmetric values `[1, 2, 3]` -> `false`.",
        "Same values on same side `[1, 2, 2, null, 3, null, 3]` -> `false`.",
      ],
      interviewTips: [
        "Point out the structural link between `Same Tree` and `Symmetric Tree`.",
        "Mention why a skewed asymmetric tree terminates in O(1) at the root's immediate children.",
      ],
      relatedProblemIds: ["check-if-two-trees-are-identical-or-not", "maximum-depth-in-bt"],
    },
  },
  {
    id: "children-sum-property-in-binary-tree",
    sequenceNumber: 288,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--medium-problems",
    topicTitle: "Medium Problems",
    title: "Children Sum Property in Binary Tree",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/children-sum-property-in-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, determine whether every non-leaf node satisfies the Children Sum Property: the node's value (`val`) equals the sum of its left and right children's values (treating any missing `null` child as `0`). Leaf nodes automatically satisfy the property.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree where each `TreeNode` stores an integer field `val`.",
      outputFormat:
        "Return `true` if every node in the tree satisfies the Children Sum Property, or `false` otherwise.",
      constraints: [
        "1 <= n <= 10^4 (n = number of nodes)",
        "-10^5 <= TreeNode.val <= 10^5",
      ],
      examples: [
        {
          input: "root = [1, 4, 3, 5]",
          output: "false",
          explanation:
            "Root 1 has children 4 and 3 whose sum is 7 != 1, violating the property.",
        },
        {
          input: "root = [10, 4, 6, 1, 3, 2, 4]",
          output: "true",
          explanation:
            "4 = 1 + 3, 6 = 2 + 4, and 10 = 4 + 6; all leaves (1, 3, 2, 4) automatically satisfy the rule.",
        },
        {
          input: "root = [7, -2, 9, null, null, 4, 5]",
          output: "true",
          explanation:
            "Negative values are allowed: 9 = 4 + 5 and 7 = -2 + 9, while -2, 4, and 5 are leaves.",
        },
      ],
      starterSignatureNote:
        "C++: `bool checkChildrenSum(TreeNode* root)` | Java: `boolean checkChildrenSum(TreeNode root)` — NOTE: `TreeNode` uses field `val` (not `data`) in this problem!",
    },
    bruteForce: {
      label: "Level-Order BFS Validation Across All Nodes",
      intuition: {
        thinking:
          "To verify the Children Sum Property globally, we can scan every node in level order with a FIFO queue. For each popped node that is not a leaf, sum its existing children's values and check whether the sum equals `node->val`.",
        coreIdea:
          "Enqueue `root` (returning `true` if `root == null`). While the queue is non-empty, pop `curr`: if `curr` has at least one child, compute `childSum = (curr->left ? curr->left->val : 0) + (curr->right ? curr->right->val : 0)`; if `childSum != curr->val`, return `false`. Enqueue non-null children.",
        whyItWorks:
          "Every node is inspected once; leaf nodes (`left == null && right == null`) are skipped cleanly, and every internal node is checked against its immediate children's sum.",
      },
      visual: {
        title: "BFS Children-Sum Check on [10, 4, 6, 1, 3, 2, 4]",
        caption: "Each internal node verifies val == left.val + right.val; leaves auto-pass.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n10", x: 180, y: 36, label: "10", sub: "4+6=10 OK", highlight: "accent" },
            { id: "n4", x: 100, y: 106, label: "4", sub: "1+3=4 OK", highlight: "success" },
            { id: "n6", x: 260, y: 106, label: "6", sub: "2+4=6 OK", highlight: "success" },
            { id: "n1", x: 55, y: 176, label: "1", sub: "leaf", highlight: "warn" },
            { id: "n3", x: 145, y: 176, label: "3", sub: "leaf", highlight: "warn" },
            { id: "n2", x: 215, y: 176, label: "2", sub: "leaf", highlight: "warn" },
            { id: "n4b", x: 305, y: 176, label: "4", sub: "leaf", highlight: "warn" },
          ],
          edges: [
            { from: "n10", to: "n4", highlight: true },
            { from: "n10", to: "n6", highlight: true },
            { from: "n4", to: "n1" },
            { from: "n4", to: "n3" },
            { from: "n6", to: "n2" },
            { from: "n6", to: "n4b" },
          ],
        },
        components: [
          {
            label: "Leaf Guard",
            desc: "If `left == null && right == null`, `curr` is a leaf and automatically satisfies the rule (so `0` sum is NOT compared against `curr.val`).",
          },
          {
            label: "Single-Child Null Handling",
            desc: "Missing child contributes `0`, so a node with one child must equal that child's `val`.",
          },
        ],
        walkthroughSteps: [
          "Pop 10: non-leaf, childSum = 4 + 6 = 10 == 10 (pass); push 4 and 6.",
          "Pop 4: childSum = 1 + 3 = 4 == 4 (pass); pop 6: childSum = 2 + 4 = 6 == 6 (pass).",
          "Pop leaves 1, 3, 2, 4 (all skipped as leaves); queue empties -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `true`.",
          "Push `root` into a FIFO queue `q`.",
          "While `q` is not empty, pop `curr`.",
          "If `curr->left == null && curr->right == null`, continue (leaf node).",
          "Compute `sum = (curr->left ? curr->left->val : 0) + (curr->right ? curr->right->val : 0)`; if `sum != curr->val`, return `false`.",
          "Enqueue non-null children `curr->left` and `curr->right`. Return `true` after loop.",
        ],
        pseudocode: `function checkChildrenSum(root):
    if root == null: return true
    q <- Queue([root])
    while not q.empty():
        curr <- q.pop()
        if curr.left == null and curr.right == null:
            continue
        sum <- (curr.left.val if curr.left else 0) + (curr.right.val if curr.right else 0)
        if sum != curr.val: return false
        if curr.left != null: q.push(curr.left)
        if curr.right != null: q.push(curr.right)
    return true`,
      },
      code: {
        cpp: `#include <queue>
using namespace std;

#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    bool checkChildrenSum(TreeNode* root) {
        if (root == nullptr) return true;
        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            TreeNode* curr = q.front();
            q.pop();

            if (curr->left == nullptr && curr->right == nullptr) {
                continue;
            }

            int childSum = 0;
            if (curr->left != nullptr) {
                childSum += curr->left->val;
                q.push(curr->left);
            }
            if (curr->right != nullptr) {
                childSum += curr->right->val;
                q.push(curr->right);
            }
            if (childSum != curr->val) {
                return false;
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

/**
 * class TreeNode {
 *     int val;
 *     TreeNode left, right;
 *     TreeNode(int x) { val = x; }
 * }
 */

class Solution {
    public boolean checkChildrenSum(TreeNode root) {
        if (root == null) return true;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);

        while (!q.isEmpty()) {
            TreeNode curr = q.poll();
            if (curr.left == null && curr.right == null) {
                continue;
            }

            int childSum = 0;
            if (curr.left != null) {
                childSum += curr.left.val;
                q.offer(curr.left);
            }
            if (curr.right != null) {
                childSum += curr.right.val;
                q.offer(curr.right);
            }
            if (childSum != curr.val) {
                return false;
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Uses `curr->val` / `curr.val` to match this problem's `TreeNode` definition.",
          "BFS allocates an O(W) queue (`N/2` on complete trees) even when recursion only needs O(H) stack.",
        ],
        equivalenceNote:
          "Both C++ and Java validate every non-leaf node in level order using `TreeNode.val`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue space (up to O(N))",
        timeExplanation: "Visits every node at most once before returning.",
        spaceExplanation: "Queue holds up to the widest level `W` of the tree.",
      },
    },
    optimized: {
      label: "Recursive Preorder DFS with Early Short-Circuit",
      intuition: {
        thinking:
          "Checking a single node's value against its two direct children takes O(1) without needing any queue. By checking `node->val == childSum` at each node first (top-down preorder) and short-circuiting `checkChildrenSum(node->left) && checkChildrenSum(node->right)`, we avoid heap queue allocation and stop immediately on any violating subtree.",
        coreIdea:
          "Base case: if `node == null` or `node` is a leaf (`node->left == null && node->right == null`), return `true`. Otherwise compute `childSum` from non-null children; if `node->val != childSum`, return `false`; else return `checkChildrenSum(node->left) && checkChildrenSum(node->right)`.",
        whyItWorks:
          "Every internal node's local sum condition is independent of deeper levels, so checking `node` first and recursing with logical `&&` guarantees both correctness and immediate early termination.",
        bruteForceBottleneck:
          "Allocates a dynamic BFS queue of size O(W) = O(N/2) on balanced trees.",
        eliminatedWork:
          "Removes heap queue allocation completely and compresses memory to O(H) (`O(log N)` balanced) call stack.",
        techniqueUsed: "Top-Down Preorder Tree DFS",
        comparisonWithBruteForce:
          "Matches O(N) worst-case time with zero heap memory and O(log N) stack space on balanced trees.",
      },
      visual: {
        title: "Top-Down Preorder Check on [1, 4, 3, 5]",
        caption: "Root 1 immediately sees 4 + 3 = 7 != 1 and short-circuits to false in O(1).",
        spec: {
          kind: "tree",
          viewBoxWidth: 300,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 150, y: 36, label: "1", sub: "4+3=7 != 1 -> false", highlight: "warn" },
            { id: "n4", x: 90, y: 106, label: "4", sub: "pruned", highlight: "pruned" },
            { id: "n3", x: 210, y: 106, label: "3", sub: "pruned", highlight: "pruned" },
            { id: "n5", x: 50, y: 176, label: "5", sub: "pruned", highlight: "pruned" },
          ],
          edges: [
            { from: "n1", to: "n4", dashed: true },
            { from: "n1", to: "n3", dashed: true },
            { from: "n4", to: "n5", dashed: true },
          ],
        },
        components: [
          {
            label: "Immediate Root Check",
            desc: "Testing `curr.val == leftVal + rightVal` BEFORE recursing prunes all subtrees when the parent fails.",
          },
          {
            label: "Leaf Base Case",
            desc: "Leaf nodes return `true` immediately without comparing against `0`.",
          },
        ],
        walkthroughSteps: [
          "At root 1: not a leaf, leftVal = 4, rightVal = 3 -> 4 + 3 = 7 != 1.",
          "Return false immediately without visiting nodes 4, 3, or 5.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null` or `(root->left == null && root->right == null)`, return `true`.",
          "Compute `childSum = (root->left ? root->left->val : 0) + (root->right ? root->right->val : 0)`.",
          "If `root->val != childSum`, return `false`.",
          "Return `checkChildrenSum(root->left) && checkChildrenSum(root->right)`.",
        ],
        pseudocode: `function checkChildrenSum(root):
    if root == null or (root.left == null and root.right == null):
        return true
    childSum <- (root.left.val if root.left else 0) + (root.right.val if root.right else 0)
    if root.val != childSum:
        return false
    return checkChildrenSum(root.left) and checkChildrenSum(root.right)`,
      },
      code: {
        cpp: `#ifndef DSA_TREENODE_VAL_DEFINED
#define DSA_TREENODE_VAL_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    bool checkChildrenSum(TreeNode* root) {
        if (root == nullptr || (root->left == nullptr && root->right == nullptr)) {
            return true;
        }

        int childSum = 0;
        if (root->left != nullptr) childSum += root->left->val;
        if (root->right != nullptr) childSum += root->right->val;

        if (root->val != childSum) return false;
        return checkChildrenSum(root->left) && checkChildrenSum(root->right);
    }
};`,
        java: `/**
 * class TreeNode {
 *     int val;
 *     TreeNode left, right;
 *     TreeNode(int x) { val = x; }
 * }
 */

class Solution {
    public boolean checkChildrenSum(TreeNode root) {
        if (root == null || (root.left == null && root.right == null)) {
            return true;
        }

        int childSum = 0;
        if (root.left != null) childSum += root.left.val;
        if (root.right != null) childSum += root.right.val;

        if (root.val != childSum) return false;
        return checkChildrenSum(root.left) && checkChildrenSum(root.right);
    }
}`,
        lineByLineNotes: [
          "Combining `root == null` and the leaf check into the base case prevents leaves from failing against `childSum = 0`.",
          "Top-down preorder check (`root.val != childSum`) executes in O(1) before recursing.",
        ],
        equivalenceNote:
          "Both C++ and Java use `TreeNode.val` and perform identical short-circuiting preorder validation.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack",
        timeExplanation: "Visits each node at most once and halts on the first violation.",
        spaceExplanation: "Call stack depth equals tree height `H` (O(log N) on balanced trees).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS queue visiting nodes level-by-level",
          optimized: "Preorder recursive DFS with leaf base case and short-circuiting",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W) queue (up to O(N))",
          optimized: "O(H) call stack (O(log N) balanced)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative—immune to recursion stack overflow on deep skewed trees",
          optimized: "Zero heap allocations, 8 lines of code, cleaner base-case handling",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates heap queue up to N/2 width",
          optimized: "Uses O(N) stack frames if a valid tree is skewed to depth 10^4",
        },
      ],
      preferableReason:
        "Recursive preorder DFS avoids heap queue allocation and cuts memory to O(log N) on balanced trees while checking each node cleanly in 8 lines.",
      tradeoffNote:
        "Note that `TreeNode` uses `.val` in this problem instead of `.data`—double-check struct fields when switching between TUF problems.",
    },
    takeaways: {
      keyConcept:
        "Treat `null` and leaf nodes as `true` base cases; every internal node simply verifies `node.val == leftVal + rightVal` and recurses.",
      algorithmicPattern: "Preorder Tree Validation DFS",
      commonMistakes: [
        "Treating leaf nodes as having childSum `0` and returning `false` whenever a leaf's `val != 0`.",
        "Using `node.data` instead of `node.val` on this problem's `TreeNode` struct.",
        "Summing `int` children carelessly if values approach `10^9` (safe here since `|val| <= 10^5`).",
      ],
      edgeCases: [
        "Single node `[5]` (root is also a leaf) -> `true`.",
        "Negative child values (`[7, -2, 9, null, null, 4, 5]`) -> `-2 + 9 = 7` -> `true`.",
        "Node with only one child (`[4, 4, null]`) -> `4 + 0 = 4` -> `true`.",
      ],
      interviewTips: [
        "Distinguish this *verification* problem (`checkChildrenSum`) from the *conversion* variant where you mutate node values so every node satisfies Children Sum Property without decreasing values.",
        "Confirm whether `root == null` should return `true` (vacuously true).",
      ],
      relatedProblemIds: ["check-for-balanced-binary-tree", "check-if-two-trees-are-identical-or-not"],
    },
  },
  {
    id: "zig-zag-or-spiral-traversal",
    sequenceNumber: 289,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Zig Zag or Spiral Traversal",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/zig-zag-or-spiral-traversal",
      leetcodeUrl:
        "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its zigzag (spiral) level-order traversal: traverse depth 0 from left to right, depth 1 from right to left, depth 2 from left to right, and alternate direction on each subsequent level.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a 2D list/vector of integers containing node values level by level in alternating left-to-right and right-to-left order.",
      constraints: [
        "0 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, null, 4, 8, 5]",
          output: "[[1], [3, 2], [4, 8, 5]]",
          explanation:
            "Level 0 (L->R): [1]; Level 1 (R->L): [3, 2]; Level 2 (L->R): [4, 8, 5].",
        },
        {
          input: "root = [3, 9, 20, null, null, 15, 7]",
          output: "[[3], [20, 9], [15, 7]]",
          explanation:
            "Level 0 (L->R): [3]; Level 1 (R->L): [20, 9]; Level 2 (L->R): [15, 7].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> zigzagLevelOrder(TreeNode* root)` | Java: `public List<List<Integer>> zigzagLevelOrder(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Standard Level-Order BFS + Odd-Level Reversal",
      intuition: {
        thinking:
          "Standard BFS already collects each level left-to-right. To achieve alternating directions, we can collect every level left-to-right as usual and simply reverse odd-numbered levels afterwards.",
        coreIdea:
          "Run standard FIFO queue BFS collecting each level's values left-to-right; whenever `levelIndex % 2 == 1`, reverse that level vector before appending it to the final answer.",
        whyItWorks:
          "Queue order remains purely left-to-right for child discovery, while reversing odd levels post-collection flips only the output order.",
      },
      visual: {
        title: "BFS + Post-Level Reverse on [1, 2, 3, null, 4, 8, 5]",
        caption: "Level 1 is collected as [2, 3] and then reversed to [3, 2].",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "L0 L->R: [1]", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "L1 rev [3,2]", highlight: "warn" },
            { id: "n3", x: 245, y: 106, label: "3", sub: "L1 rev [3,2]", highlight: "warn" },
            { id: "n4", x: 135, y: 176, label: "4", sub: "L2 L->R", highlight: "success" },
            { id: "n8", x: 205, y: 176, label: "8", sub: "L2 L->R", highlight: "success" },
            { id: "n5", x: 290, y: 176, label: "5", sub: "L2 L->R", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n3", to: "n8" },
            { from: "n3", to: "n5" },
          ],
        },
        components: [
          {
            label: "Normal BFS Queue",
            desc: "Always enqueues `left` then `right` so subsequent levels keep canonical left-to-right alignment.",
          },
          {
            label: "Post-Pass `reverse()`",
            desc: "Extra swap pass on odd levels (`L1: [2, 3] -> [3, 2]`).",
          },
        ],
        walkthroughSteps: [
          "L0 (even): pop 1 -> [1], push 2, 3.",
          "L1 (odd): pop 2, 3 -> [2, 3], push 4, 8, 5 -> reverse [2, 3] to [3, 2].",
          "L2 (even): pop 4, 8, 5 -> [4, 8, 5]; return [[1], [3, 2], [4, 8, 5]].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Push `root` into queue `q` and set `leftToRight = true`.",
          "While `q` is not empty: capture `sz = q.size()` and collect `sz` popped node values into `level` while pushing `left` then `right` children.",
          "If `!leftToRight`, reverse `level` in place.",
          "Append `level` to `ans`, toggle `leftToRight = !leftToRight`, and repeat.",
        ],
        pseudocode: `function zigzagLevelOrder(root):
    ans <- []
    if root == null: return ans
    q <- Queue([root])
    leftToRight <- true
    while not q.empty():
        sz <- q.size()
        level <- []
        for i from 1 to sz:
            curr <- q.pop()
            level.append(curr.data)
            if curr.left != null: q.push(curr.left)
            if curr.right != null: q.push(curr.right)
        if not leftToRight: reverse(level)
        ans.append(level)
        leftToRight <- not leftToRight
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        queue<TreeNode*> q;
        q.push(root);
        bool leftToRight = true;

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            vector<int> level;
            level.reserve(sz);

            for (int i = 0; i < sz; ++i) {
                TreeNode* curr = q.front();
                q.pop();
                level.push_back(curr->data);
                if (curr->left != nullptr) q.push(curr->left);
                if (curr->right != nullptr) q.push(curr->right);
            }

            if (!leftToRight) {
                reverse(level.begin(), level.end());
            }
            ans.push_back(std::move(level));
            leftToRight = !leftToRight;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        boolean leftToRight = true;

        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>(sz);

            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                level.add(curr.data);
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }

            if (!leftToRight) {
                Collections.reverse(level);
            }
            ans.add(level);
            leftToRight = !leftToRight;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Every odd level suffers a second linear pass via `reverse()` / `Collections.reverse()`.",
          "Child insertion into `q` always stays `left` then `right`.",
        ],
        equivalenceNote:
          "Both C++ and Java perform BFS and reverse odd-indexed levels afterward.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue space",
        timeExplanation: "Visits every node once, plus an extra swap pass on odd levels.",
        spaceExplanation: "Queue holds up to `W` nodes on the widest level.",
      },
    },
    optimized: {
      label: "Pre-Sized Level Array with Direct Indexed Placement",
      intuition: {
        thinking:
          "Why append elements sequentially and then reverse odd levels, when we ALREADY know the exact level size `sz = q.size()` upfront? Pre-allocating `level` of size `sz` lets us write the `i`-th popped node directly to `idx = leftToRight ? i : sz - 1 - i` in a single pass—zero reversals!",
        coreIdea:
          "At each BFS layer of size `sz`, create a fixed-size buffer `level(sz)`. For `i = 0 .. sz - 1`, pop `curr`, compute `idx = leftToRight ? i : (sz - 1 - i)`, store `level[idx] = curr->data`, and enqueue `curr->left` then `curr->right`.",
        whyItWorks:
          "Writing to `sz - 1 - i` places the first popped (leftmost) node at the end and the last popped (rightmost) node at index 0, producing the exact right-to-left sequence in one write per node without mutating queue order.",
        bruteForceBottleneck:
          "Odd levels undergo two passes: one to append left-to-right and a second `reverse()` pass to swap elements.",
        eliminatedWork:
          "Eliminates the extra reversal pass on odd levels by placing each value directly at its final mirror index.",
        techniqueUsed: "BFS with Direct Indexed Slot Placement",
        comparisonWithBruteForce:
          "Strict single pass per node (no `reverse()` swaps) with identical O(N) time and O(W) space.",
      },
      visual: {
        title: "Direct Slot Indexing on [1, 2, 3, null, 4, 8, 5]",
        caption: "Odd level writes directly to slot (sz - 1 - i): i=0->slot[1], i=1->slot[0].",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "slot[0]=1", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "i=0 -> slot[1]", highlight: "warn" },
            { id: "n3", x: 245, y: 106, label: "3", sub: "i=1 -> slot[0]", highlight: "warn" },
            { id: "n4", x: 135, y: 176, label: "4", sub: "slot[0]=4", highlight: "success" },
            { id: "n8", x: 205, y: 176, label: "8", sub: "slot[1]=8", highlight: "success" },
            { id: "n5", x: 290, y: 176, label: "5", sub: "slot[2]=5", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n3", to: "n8" },
            { from: "n3", to: "n5" },
          ],
        },
        components: [
          {
            label: "Index Formula",
            desc: "`idx = leftToRight ? i : (sz - 1 - i)` maps sequential pops to either forward or reversed positions.",
          },
          {
            label: "Pre-Sized Container",
            desc: "C++ `vector<int>(sz)` and Java `Integer[sz]` / `Arrays.asList` allow O(1) random writes.",
          },
        ],
        walkthroughSteps: [
          "L0 (L->R, sz=1): i=0 writes 1 at slot[0] -> [1]; flip flag to false.",
          "L1 (R->L, sz=2): i=0 writes 2 at slot[1], i=1 writes 3 at slot[0] -> [3, 2]; flip flag to true.",
          "L2 (L->R, sz=3): writes 4, 8, 5 at slots 0, 1, 2 -> [4, 8, 5].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Push `root` into queue `q` and initialize `leftToRight = true`.",
          "While `q` is not empty: set `sz = q.size()` and allocate `level` of size `sz`.",
          "For `i` from `0` to `sz - 1`: pop `curr`, set `idx = leftToRight ? i : (sz - 1 - i)`, assign `level[idx] = curr->data`, and enqueue `curr->left`, `curr->right`.",
          "Append `level` to `ans`, toggle `leftToRight = !leftToRight`, and return `ans` after the loop.",
        ],
        pseudocode: `function zigzagLevelOrder(root):
    ans <- []
    if root == null: return ans
    q <- Queue([root])
    leftToRight <- true
    while not q.empty():
        sz <- q.size()
        level <- array of size sz
        for i from 0 to sz - 1:
            curr <- q.pop()
            idx <- i if leftToRight else (sz - 1 - i)
            level[idx] <- curr.data
            if curr.left != null: q.push(curr.left)
            if curr.right != null: q.push(curr.right)
        ans.append(level)
        leftToRight <- not leftToRight
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        queue<TreeNode*> q;
        q.push(root);
        bool leftToRight = true;

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            vector<int> level(sz);

            for (int i = 0; i < sz; ++i) {
                TreeNode* curr = q.front();
                q.pop();
                int idx = leftToRight ? i : (sz - 1 - i);
                level[idx] = curr->data;
                if (curr->left != nullptr) q.push(curr->left);
                if (curr->right != nullptr) q.push(curr->right);
            }
            ans.push_back(std::move(level));
            leftToRight = !leftToRight;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        boolean leftToRight = true;

        while (!q.isEmpty()) {
            int sz = q.size();
            Integer[] level = new Integer[sz];

            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                int idx = leftToRight ? i : (sz - 1 - i);
                level[idx] = curr.data;
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }
            ans.add(Arrays.asList(level));
            leftToRight = !leftToRight;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Pre-sizing `vector<int>(sz)` in C++ and `Integer[sz]` in Java enables O(1) index placement without calling `reverse()`.",
          "Always enqueue `left` before `right` regardless of `leftToRight`, because `idx` already handles the reversal for output.",
        ],
        equivalenceNote:
          "Both C++ and Java write directly into `leftToRight ? i : (sz - 1 - i)` in a single pass per node.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue space",
        timeExplanation: "Every node is popped, placed directly at its final index, and has its children enqueued once.",
        spaceExplanation: "Queue stores at most `W` nodes simultaneously.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS + post-level reverse() on odd levels",
          optimized: "BFS with pre-sized buffer & direct forward/reverse indexing",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) + extra odd-level reversal swaps",
          optimized: "O(N) single write per node",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W)",
          optimized: "O(W)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very intuitive extension of standard level-order BFS",
          optimized: "Eliminates reversal pass; avoids deque front/back insertion complexity",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra pass over half the tree's nodes",
          optimized: "Requires pre-allocating a fixed-size array per level",
        },
      ],
      preferableReason:
        "Direct indexed placement keeps BFS queue logic completely standard while writing each node directly into its final zigzag slot in one pass.",
      tradeoffNote:
        "Using `Integer[]` wrapped via `Arrays.asList` in Java avoids `ArrayList` resizing and `Collections.reverse` overhead.",
    },
    takeaways: {
      keyConcept:
        "Keep the BFS child enqueue order (`left` then `right`) invariant and simply write the `i`-th node to `i` or `sz - 1 - i`.",
      algorithmicPattern: "Level-Order BFS with Direction Toggle",
      commonMistakes: [
        "Flipping the order children are pushed into a single FIFO queue, which scrambles subtree order at the next level.",
        "Forgetting to toggle `leftToRight = !leftToRight` at the end of each level.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[]`.",
        "Single node -> `[[val]]`.",
        "Right-skewed or left-skewed tree -> alternating levels still have size 1.",
      ],
      interviewTips: [
        "Mention why direct indexing (`sz - 1 - i`) is cleaner and less bug-prone than maintaining a `Deque` with alternating `pollFirst`/`pollLast`.",
        "Note that DFS with `depth` and `LinkedList.addFirst`/`addLast` can also solve this in O(N) time and O(H) stack space.",
      ],
      relatedProblemIds: ["level-order-traversal", "boundary-traversal", "right-left-view-of-bt"],
    },
  },
  {
    id: "boundary-traversal",
    sequenceNumber: 290,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Boundary Traversal",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["Tree DFS / Recursive Decomposition"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/boundary-traversal",
      leetcodeUrl: "https://leetcode.com/problems/boundary-of-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/boundary-traversal-of-a-binary-tree",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its anti-clockwise boundary traversal starting from the root: (1) the root node itself, (2) the left boundary from top to bottom (excluding leaves), (3) all leaf nodes from left to right, and (4) the right boundary from bottom to top (excluding the root and leaves).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a list/vector of integers representing the anti-clockwise boundary nodes without duplicates.",
      constraints: [
        "0 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, 4, 5, 6, 7, null, null, 8, 9]",
          output: "[1, 2, 4, 8, 9, 6, 7, 3]",
          explanation:
            "Root: [1]; Left boundary (excluding leaves): [2]; Leaves L->R: [4, 8, 9, 6, 7]; Right boundary bottom-up (excluding leaves): [3].",
        },
        {
          input: "root = [1, 2, null, 4, 9, 6, 5, 3, null, null, null, null, null, 7, 8]",
          output: "[1, 2, 4, 6, 5, 7, 8]",
          explanation:
            "Root: [1]; Left boundary: [2, 4]; Leaves: [6, 5, 7, 8]; Right boundary is empty because root has no right child.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> boundary(TreeNode* root)` | Java: `public List<Integer> boundary(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Three-Part Collection with Visited-Pointer Deduplication",
      intuition: {
        thinking:
          "The main pitfall in boundary traversal is accidentally adding a node twice—such as a single-node root that is also a leaf, or a leaf at the tip of the left/right boundary. Collecting the left edge, leaves, and reversed right edge using a hash set of visited node pointers prevents any duplicate emissions.",
        coreIdea:
          "Keep a `visited` set of node pointers. Walk down `root->left` (preferring `left`, else `right`) recording nodes not yet in `visited`; run DFS to record all unvisited leaves left-to-right; walk down `root->right` (preferring `right`, else `left`), buffer unvisited nodes, and append them in reverse.",
        whyItWorks:
          "The visited pointer set guarantees no node (including root-as-leaf or boundary-tip leaves) can ever appear twice in the result.",
      },
      visual: {
        title: "Boundary Segments on [1, 2, 3, 4, 5, 6, 7, null, null, 8, 9]",
        caption: "Anti-clockwise order: Root (1) -> Left (2) -> Leaves (4,8,9,6,7) -> Right (3).",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 240,
          nodes: [
            { id: "n1", x: 190, y: 30, label: "1", sub: "root", highlight: "accent" },
            { id: "n2", x: 105, y: 90, label: "2", sub: "left-bnd", highlight: "warn" },
            { id: "n3", x: 275, y: 90, label: "3", sub: "right-bnd", highlight: "warn" },
            { id: "n4", x: 55, y: 155, label: "4", sub: "leaf", highlight: "success" },
            { id: "n5", x: 145, y: 155, label: "5", sub: "inner", highlight: "pruned" },
            { id: "n6", x: 225, y: 155, label: "6", sub: "leaf", highlight: "success" },
            { id: "n7", x: 325, y: 155, label: "7", sub: "leaf", highlight: "success" },
            { id: "n8", x: 115, y: 215, label: "8", sub: "leaf", highlight: "success" },
            { id: "n9", x: 175, y: 215, label: "9", sub: "leaf", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n5" },
            { from: "n3", to: "n6" },
            { from: "n3", to: "n7", highlight: true },
            { from: "n5", to: "n8" },
            { from: "n5", to: "n9" },
          ],
        },
        components: [
          {
            label: "Left & Right Boundary Walks",
            desc: "Walk `root->left` (`left` else `right`) and `root->right` (`right` else `left`).",
          },
          {
            label: "Pointer Set Deduplication",
            desc: "Prevents leaf endpoints (4 and 7) or root from being appended twice, at O(N) hash-set cost.",
          },
        ],
        walkthroughSteps: [
          "Insert root 1 into visited and ans -> [1].",
          "Walk left boundary: 2 -> 4 (stop at leaf), marking 2, 4 visited; wait—leaf 4 would belong before 8,9 if included here! So only non-leaf nodes or leaves-in-order work: mark root 1, collect non-leaf left [2], collect all leaves [4, 8, 9, 6, 7], collect reversed non-leaf right [3].",
          "Visited set ensures a single-node tree `[1]` does not re-emit `1` during the leaf pass.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Add `root->data` to `ans` and insert `root` into `visited`.",
          "Walk `curr = root->left` while `curr != null`: if `!isLeaf(curr)` and `curr` not in `visited`, add `curr->data` and mark `visited`; advance to `curr->left ? curr->left : curr->right`.",
          "Run preorder DFS over `root` to append all leaves not yet in `visited`.",
          "Walk `curr = root->right` collecting non-leaf unvisited nodes into a temporary buffer `rightBnd`, then append `rightBnd` in reverse order.",
        ],
        pseudocode: `function boundary(root):
    if root == null: return []
    ans <- [root.data]
    visited <- {root}
    curr <- root.left
    while curr != null:
        if not isLeaf(curr) and curr not in visited:
            visited.add(curr); ans.append(curr.data)
        curr <- curr.left if curr.left else curr.right
    collectUnvisitedLeaves(root, visited, ans)
    rightBnd <- []
    curr <- root.right
    while curr != null:
        if not isLeaf(curr) and curr not in visited:
            visited.add(curr); rightBnd.append(curr.data)
        curr <- curr.right if curr.right else curr.left
    append reversed(rightBnd) to ans
    return ans`,
      },
      code: {
        cpp: `#include <unordered_set>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    bool isLeaf(TreeNode* node) {
        return node->left == nullptr && node->right == nullptr;
    }

    void collectLeaves(TreeNode* node, unordered_set<TreeNode*>& visited, vector<int>& ans) {
        if (node == nullptr) return;
        if (isLeaf(node)) {
            if (visited.find(node) == visited.end()) {
                visited.insert(node);
                ans.push_back(node->data);
            }
            return;
        }
        collectLeaves(node->left, visited, ans);
        collectLeaves(node->right, visited, ans);
    }

public:
    vector<int> boundary(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;

        unordered_set<TreeNode*> visited;
        ans.push_back(root->data);
        visited.insert(root);

        TreeNode* curr = root->left;
        while (curr != nullptr) {
            if (!isLeaf(curr) && visited.find(curr) == visited.end()) {
                visited.insert(curr);
                ans.push_back(curr->data);
            }
            curr = curr->left ? curr->left : curr->right;
        }

        collectLeaves(root, visited, ans);

        vector<int> rightBnd;
        curr = root->right;
        while (curr != nullptr) {
            if (!isLeaf(curr) && visited.find(curr) == visited.end()) {
                visited.insert(curr);
                rightBnd.push_back(curr->data);
            }
            curr = curr->right ? curr->right : curr->left;
        }
        for (int i = static_cast<int>(rightBnd.size()) - 1; i >= 0; --i) {
            ans.push_back(rightBnd[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private boolean isLeaf(TreeNode node) {
        return node.left == null && node.right == null;
    }

    private void collectLeaves(TreeNode node, Set<TreeNode> visited, List<Integer> ans) {
        if (node == null) return;
        if (isLeaf(node)) {
            if (visited.add(node)) {
                ans.add(node.data);
            }
            return;
        }
        collectLeaves(node.left, visited, ans);
        collectLeaves(node.right, visited, ans);
    }

    public List<Integer> boundary(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;

        Set<TreeNode> visited = new HashSet<>();
        ans.add(root.data);
        visited.add(root);

        TreeNode curr = root.left;
        while (curr != null) {
            if (!isLeaf(curr) && visited.add(curr)) {
                ans.add(curr.data);
            }
            curr = (curr.left != null) ? curr.left : curr.right;
        }

        collectLeaves(root, visited, ans);

        List<Integer> rightBnd = new ArrayList<>();
        curr = root.right;
        while (curr != null) {
            if (!isLeaf(curr) && visited.add(curr)) {
                rightBnd.add(curr.data);
            }
            curr = (curr.right != null) ? curr.right : curr.left;
        }
        for (int i = rightBnd.size() - 1; i >= 0; i--) {
            ans.add(rightBnd.get(i));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The `visited` hash set guards against emitting a single-node root twice, at the cost of O(N) hash memory.",
          "Notice that `collectLeaves` runs over `root` so all leaves appear strictly left-to-right between the left and right boundaries.",
        ],
        equivalenceNote:
          "Both C++ `unordered_set<TreeNode*>` and Java `HashSet<TreeNode>` deduplicate node references identically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N) hash set + O(H) stack",
        timeExplanation: "Walks left spine, DFS leaves, and right spine in linear time.",
        spaceExplanation: "Stores up to `N` boundary/leaf pointers in the hash set.",
      },
    },
    optimized: {
      label: "Disjoint 3-Part Boundary Decomposition (Zero Hash Set)",
      intuition: {
        thinking:
          "Notice that the hash set is completely unnecessary! The three parts—(1) non-leaf root + non-leaf left boundary, (2) all leaves, and (3) non-leaf right boundary—are ALREADY mathematically disjoint as long as we check `!isLeaf(root)` before adding `root` upfront! (If `root` IS a leaf, the leaf pass emits it once!)",
        coreIdea:
          "Check `if (!isLeaf(root)) ans.push_back(root->data)`. Then add the left boundary (`root->left`, stopping immediately when `isLeaf(curr)`), add all leaves left-to-right via DFS, and add the right boundary (`root->right`, stopping when `isLeaf(curr)`) in reverse.",
        whyItWorks:
          "Left boundary starts in `root->left` and excludes leaves; right boundary starts in `root->right` and excludes leaves; `root` is added upfront only if `!isLeaf(root)`. Because `root->left` and `root->right` are disjoint subtrees and leaves are excluded from both spines, every boundary node is visited and emitted at most once with zero extra set memory.",
        bruteForceBottleneck:
          "Allocates and hashes pointers into an O(N) `visited` set purely to avoid overlapping root/leaf cases.",
        eliminatedWork:
          "Eliminates the O(N) hash set completely by partitioning boundary nodes into structurally disjoint sets.",
        techniqueUsed: "Disjoint Structural Decomposition + Reverse Spine",
        comparisonWithBruteForce:
          "Drops auxiliary space from O(N) hash set down to O(H) stack/right-spine buffer with faster constant factors.",
      },
      visual: {
        title: "Disjoint Partition on [1, 2, null, 4, 9, 6, 5, 3, null, null, null, null, null, 7, 8]",
        caption: "Root (1) -> Non-leaf Left (2, 4) -> Leaves (6, 5, 7, 8) -> Right (empty).",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 250,
          nodes: [
            { id: "n1", x: 190, y: 28, label: "1", sub: "root (non-leaf)", highlight: "accent" },
            { id: "n2", x: 120, y: 80, label: "2", sub: "left-bnd", highlight: "warn" },
            { id: "n4", x: 70, y: 132, label: "4", sub: "left-bnd", highlight: "warn" },
            { id: "n9", x: 185, y: 132, label: "9", sub: "inner", highlight: "pruned" },
            { id: "n6", x: 35, y: 190, label: "6", sub: "leaf", highlight: "success" },
            { id: "n5", x: 105, y: 190, label: "5", sub: "leaf", highlight: "success" },
            { id: "n3", x: 185, y: 185, label: "3", sub: "inner", highlight: "pruned" },
            { id: "n7", x: 150, y: 230, label: "7", sub: "leaf", highlight: "success" },
            { id: "n8", x: 225, y: 230, label: "8", sub: "leaf", highlight: "success" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n9" },
            { from: "n4", to: "n6" },
            { from: "n4", to: "n5" },
            { from: "n9", to: "n3" },
            { from: "n3", to: "n7" },
            { from: "n3", to: "n8" },
          ],
        },
        components: [
          {
            label: "Root Non-Leaf Guard",
            desc: "`if (!isLeaf(root))` ensures a 1-node tree skips upfront push and gets emitted cleanly by `addLeaves`.",
          },
          {
            label: "Empty Right Spine",
            desc: "Because `root->right == null`, `addRightBoundary` executes 0 steps—inner nodes 9 and 3 are NOT on the right boundary.",
          },
        ],
        walkthroughSteps: [
          "Root 1 is not a leaf -> push 1.",
          "Left boundary from 2: 2 (non-leaf) -> 4 (non-leaf) -> 6 (leaf, stop) -> push 2, 4.",
          "Leaves L->R: 6, 5, 7, 8; Right boundary from root->right (null): none -> [1, 2, 4, 6, 5, 7, 8].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "If `!isLeaf(root)`, append `root->data` to `ans`.",
          "Helper `addLeftBoundary(root, ans)`: start `curr = root->left`; while `curr != null`, if `!isLeaf(curr)`, append `curr->data` and advance `curr = curr->left ? curr->left : curr->right`, else break.",
          "Helper `addLeaves(root, ans)`: preorder DFS appending `node->data` whenever `isLeaf(node)`.",
          "Helper `addRightBoundary(root, ans)`: start `curr = root->right`; while `curr != null`, if `!isLeaf(curr)`, push `curr->data` to `tmp` and advance `curr = curr->right ? curr->right : curr->left`, else break; append `tmp` in reverse to `ans`.",
        ],
        pseudocode: `function boundary(root):
    if root == null: return []
    ans <- []
    if not isLeaf(root): ans.append(root.data)
    addLeftBoundary(root, ans)
    addLeaves(root, ans)
    addRightBoundary(root, ans)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    bool isLeaf(TreeNode* node) {
        return node->left == nullptr && node->right == nullptr;
    }

    void addLeftBoundary(TreeNode* root, vector<int>& ans) {
        TreeNode* curr = root->left;
        while (curr != nullptr) {
            if (isLeaf(curr)) break;
            ans.push_back(curr->data);
            curr = curr->left ? curr->left : curr->right;
        }
    }

    void addLeaves(TreeNode* node, vector<int>& ans) {
        if (node == nullptr) return;
        if (isLeaf(node)) {
            ans.push_back(node->data);
            return;
        }
        addLeaves(node->left, ans);
        addLeaves(node->right, ans);
    }

    void addRightBoundary(TreeNode* root, vector<int>& ans) {
        vector<int> tmp;
        TreeNode* curr = root->right;
        while (curr != nullptr) {
            if (isLeaf(curr)) break;
            tmp.push_back(curr->data);
            curr = curr->right ? curr->right : curr->left;
        }
        for (int i = static_cast<int>(tmp.size()) - 1; i >= 0; --i) {
            ans.push_back(tmp[i]);
        }
    }

public:
    vector<int> boundary(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;
        // Skip adding root upfront if it is a leaf; addLeaves handles single-node trees
        if (!isLeaf(root)) ans.push_back(root->data);
        addLeftBoundary(root, ans);
        addLeaves(root, ans);
        addRightBoundary(root, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private boolean isLeaf(TreeNode node) {
        return node.left == null && node.right == null;
    }

    private void addLeftBoundary(TreeNode root, List<Integer> ans) {
        TreeNode curr = root.left;
        while (curr != null) {
            if (isLeaf(curr)) break;
            ans.add(curr.data);
            curr = (curr.left != null) ? curr.left : curr.right;
        }
    }

    private void addLeaves(TreeNode node, List<Integer> ans) {
        if (node == null) return;
        if (isLeaf(node)) {
            ans.add(node.data);
            return;
        }
        addLeaves(node.left, ans);
        addLeaves(node.right, ans);
    }

    private void addRightBoundary(TreeNode root, List<Integer> ans) {
        List<Integer> tmp = new ArrayList<>();
        TreeNode curr = root.right;
        while (curr != null) {
            if (isLeaf(curr)) break;
            tmp.add(curr.data);
            curr = (curr.right != null) ? curr.right : curr.left;
        }
        for (int i = tmp.size() - 1; i >= 0; i--) {
            ans.add(tmp.get(i));
        }
    }

    public List<Integer> boundary(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;
        // Only add root upfront when it is not itself a leaf
        if (!isLeaf(root)) ans.add(root.data);
        addLeftBoundary(root, ans);
        addLeaves(root, ans);
        addRightBoundary(root, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Stopping (`break`) immediately at `isLeaf(curr)` in both boundary walks avoids any overlap with `addLeaves`.",
          "No hash set is allocated—auxiliary space is strictly O(H) for recursion stack and the temporary right-boundary list.",
        ],
        equivalenceNote:
          "Both C++ and Java cleanly partition the boundary into non-leaf root, left spine, leaves, and reversed right spine.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) auxiliary (O(N) skewed)",
        timeExplanation:
          "Left walk and right walk each take O(H); leaf DFS visits each node once in O(N).",
        spaceExplanation: "Call stack and temporary `tmp` right-boundary list each use O(H) memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash set of visited pointers across 3 passes",
          optimized: "Structurally disjoint 4-part boundary decomposition",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N) hash set + O(H) stack",
          optimized: "O(H) stack + right-spine buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Visited set makes duplicate prevention explicit",
          optimized: "Zero hashing overhead; O(log N) extra space on balanced trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes O(N) heap memory and hashing cost on every node",
          optimized: "Must guard `!isLeaf(root)` carefully for single-node trees",
        },
      ],
      preferableReason:
        "Disjoint boundary decomposition achieves O(N) time and O(H) space without any hash set allocations.",
      tradeoffNote:
        "Both `addLeftBoundary` and `addRightBoundary` rely on `root->left` and `root->right` already being disjoint subtrees, which always holds in a binary tree.",
    },
    takeaways: {
      keyConcept:
        "Excluding leaves from both the root guard and the left/right boundary walks makes all four segments completely disjoint.",
      algorithmicPattern: "Structural Tree Decomposition",
      commonMistakes: [
        "Adding `root` unconditionally AND letting `addLeaves` visit `root` on a single-node tree, producing `[1, 1]`.",
        "Walking into `root->left` when `root->right == null` during the right-boundary walk—right boundary ONLY starts from `root->right`.",
        "Forgetting to fall back to `curr->right` (on left walk) or `curr->left` (on right walk) when the preferred child is null.",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[]`.",
        "Single node `[1]` -> `[1]`.",
        "Tree missing `root->right` completely -> right boundary is empty; leaves are still collected left-to-right.",
      ],
      interviewTips: [
        "State all four disjoint parts explicitly before coding and verify on a 1-node tree `[1]`.",
        "Explain why `curr = curr->left ? curr->left : curr->right` is required when the left boundary bends inward.",
      ],
      relatedProblemIds: ["zig-zag-or-spiral-traversal", "top-view-of-bt", "bottom-view-of-bt"],
    },
  },
  {
    id: "vertical-order-traversal",
    sequenceNumber: 291,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Vertical Order Traversal",
    difficulty: "Pro",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/vertical-order-traversal",
      leetcodeUrl:
        "https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/vertical-order-traversal-of-a-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Assign coordinates `(row, col)` to every node in a binary tree starting with the root at `(0, 0)`, where a node at `(r, c)` has its left child at `(r + 1, c - 1)` and right child at `(r + 1, c + 1)`. Return the vertical order traversal as columns ordered from leftmost (`minCol`) to rightmost (`maxCol`), with nodes within each column ordered top-to-bottom by `row`, and ties at the same `(row, col)` sorted in ascending order of node value (`data`).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a 2D list/vector where each inner list corresponds to one vertical column sorted by `(row, data)`.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [3, 9, 20, null, null, 15, 7]",
          output: "[[9], [3, 15], [20], [7]]",
          explanation:
            "Columns span -1 to +2: col -1 has [9], col 0 has [3 (row 0), 15 (row 2)], col 1 has [20], col 2 has [7].",
        },
        {
          input: "root = [1, 2, 3, 4, 5, 6, 7]",
          output: "[[4], [2], [1, 5, 6], [3], [7]]",
          explanation:
            "In col 0, root 1 is at row 0, while 5 and 6 both sit at (row 2, col 0) and are sorted by value [5, 6].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> verticalTraversal(TreeNode* root)` | Java: `public List<List<Integer>> verticalTraversal(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Global DFS Tuple Collection + Full `(col, row, val)` Sort",
      intuition: {
        thinking:
          "Every node has a unique `(col, row, val)` triple, and the desired output order is literally lexicographical order on `(col, row, val)` grouped by `col`. Collecting all `N` triples via DFS, sorting the entire array with a `(col, row, val)` comparator, and splitting whenever `col` changes solves the problem directly.",
        coreIdea:
          "Run DFS passing `(node, row, col)` to append `(col, row, node->data)` into a list `nodes`. Sort `nodes` globally by `col`, then `row`, then `val`. Group consecutive entries sharing the same `col` into columns.",
        whyItWorks:
          "Lexicographical sorting on `(col, row, val)` satisfies all three ordering rules simultaneously without maintaining nested map/multiset structures.",
      },
      visual: {
        title: "Coordinate Assignment on [1, 2, 3, 4, 5, 6, 7]",
        caption: "Nodes 5 and 6 both land at (row=2, col=0) and tie-break by value (5 < 6).",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "(r0,c0)", highlight: "accent" },
            { id: "n2", x: 100, y: 106, label: "2", sub: "(r1,c-1)", highlight: "success" },
            { id: "n3", x: 260, y: 106, label: "3", sub: "(r1,c1)", highlight: "success" },
            { id: "n4", x: 50, y: 176, label: "4", sub: "(r2,c-2)", highlight: "warn" },
            { id: "n5", x: 150, y: 176, label: "5", sub: "(r2,c0)", highlight: "accent" },
            { id: "n6", x: 210, y: 176, label: "6", sub: "(r2,c0)", highlight: "accent" },
            { id: "n7", x: 310, y: 176, label: "7", sub: "(r2,c2)", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n2", to: "n5", highlight: true },
            { from: "n3", to: "n6", highlight: true },
            { from: "n3", to: "n7" },
          ],
        },
        components: [
          {
            label: "Coordinate Tuple `(col, row, val)`",
            desc: "Root at `(0,0)`; left goes `(r+1, c-1)`, right goes `(r+1, c+1)`.",
          },
          {
            label: "Global N-Element Sort",
            desc: "Sorts all `N` tuples together even across distinct columns, taking O(N log N).",
          },
        ],
        walkthroughSteps: [
          "DFS collects: (0,0,1), (-1,1,2), (-2,2,4), (0,2,5), (1,1,3), (0,2,6), (2,2,7).",
          "Sort globally by (col, row, val): (-2,2,4), (-1,1,2), (0,0,1), (0,2,5), (0,2,6), (1,1,3), (2,2,7).",
          "Group runs of equal `col` into [[4], [2], [1, 5, 6], [3], [7]].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Run DFS `collect(node, row, col)` appending `(col, row, node->data)` into `items`.",
          "Sort `items` by `col` ascending, then `row` ascending, then `val` ascending.",
          "Walk sorted `items`, starting a new column list whenever `col` changes, and return the grouped 2D result.",
        ],
        pseudocode: `function verticalTraversal(root):
    if root == null: return []
    items <- []
    dfs(node, r, c):
        if node == null: return
        items.append((c, r, node.data))
        dfs(node.left, r + 1, c - 1)
        dfs(node.right, r + 1, c + 1)
    dfs(root, 0, 0)
    sort items by (col, row, val)
    group consecutive items with equal col and return`,
      },
      code: {
        cpp: `#include <algorithm>
#include <tuple>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, int row, int col, vector<tuple<int, int, int>>& items) {
        if (node == nullptr) return;
        items.emplace_back(col, row, node->data);
        dfs(node->left, row + 1, col - 1, items);
        dfs(node->right, row + 1, col + 1, items);
    }

public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        vector<tuple<int, int, int>> items;
        dfs(root, 0, 0, items);
        sort(items.begin(), items.end());

        int prevCol = get<0>(items[0]);
        vector<int> group;
        for (const auto& t : items) {
            int col = get<0>(t);
            int val = get<2>(t);
            if (col != prevCol) {
                ans.push_back(std::move(group));
                group.clear();
                prevCol = col;
            }
            group.push_back(val);
        }
        ans.push_back(std::move(group));
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, int row, int col, List<int[]> items) {
        if (node == null) return;
        items.add(new int[]{col, row, node.data});
        dfs(node.left, row + 1, col - 1, items);
        dfs(node.right, row + 1, col + 1, items);
    }

    public List<List<Integer>> verticalTraversal(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        List<int[]> items = new ArrayList<>();
        dfs(root, 0, 0, items);
        items.sort((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            if (a[1] != b[1]) return Integer.compare(a[1], b[1]);
            return Integer.compare(a[2], b[2]);
        });

        int prevCol = items.get(0)[0];
        List<Integer> group = new ArrayList<>();
        for (int[] t : items) {
            if (t[0] != prevCol) {
                ans.add(group);
                group = new ArrayList<>();
                prevCol = t[0];
            }
            group.add(t[2]);
        }
        ans.add(group);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Comparator strictly orders by `col` first, then `row`, then node value (`data`) using `Integer.compare` to avoid subtraction overflow.",
          "Sorting all `N` tuples globally incurs `O(N log N)` even when columns have no row collisions.",
        ],
        equivalenceNote:
          "Both C++ `tuple<int, int, int>` lexicographical sort and Java's 3-key comparator produce identical `(col, row, data)` ordering.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Collecting all `N` coordinate tuples takes O(N) and sorting them globally takes O(N log N).",
        spaceExplanation: "Stores `N` coordinate tuples in a flat array plus O(H) DFS stack.",
      },
    },
    optimized: {
      label: "Level-Order BFS + `minCol..maxCol` Hash Bucketing & Same-Cell Tie Sort",
      intuition: {
        thinking:
          "Two optimizations avoid a global O(N log N) sort across the entire tree: (1) tracking `minCol..maxCol` with a hash map lets us iterate columns in O(W) without sorting columns, and (2) running level-order BFS processes rows in strictly non-decreasing order (`row = 0, 1, 2, ...`), so nodes pushed into a column are ALREADY ordered by `row`—only ties sharing the exact same `(row, col)` ever need sorting!",
        coreIdea:
          "Run level-order BFS storing `(node, col)` (or process level by level with current `row`). Within each level, collect nodes into a temporary `levelCols` map keyed by `col`, sort only buckets in `levelCols` that have `size > 1`, and append them to `cols[col]`. Track `minCol` and `maxCol`, then emit `cols[c]` for `c = minCol..maxCol`.",
        whyItWorks:
          "Every BFS level has identical `row`, so sorting per-column buckets *within that level* orders all `(row, col)` ties by `node->data`, and appending level-by-level guarantees strictly ascending `row` inside `cols[c]`.",
        bruteForceBottleneck:
          "Sorts all `N` `(col, row, val)` tuples globally even when columns and rows are already partially ordered.",
        eliminatedWork:
          "Eliminates global column sorting (`minCol..maxCol` is contiguous) and row sorting (BFS visits rows in order), sorting only same-`(row, col)` collisions.",
        techniqueUsed: "Level-Order BFS + Contiguous Column Hashing (`minCol..maxCol`)",
        comparisonWithBruteForce:
          "Runs in O(N) on trees without same-`(row, col)` collisions and O(N log(K)) worst-case where `K` is the max nodes sharing a single `(row, col)` coordinate.",
      },
      visual: {
        title: "BFS Level-Bucketed Vertical Order on [1, 2, 3, 4, 5, 6, 7]",
        caption: "Rows arrive in order 0 -> 1 -> 2; at row 2, only col 0 has >1 node [6, 5] -> sort to [5, 6].",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "L0 c=0", highlight: "accent" },
            { id: "n2", x: 100, y: 106, label: "2", sub: "L1 c=-1", highlight: "success" },
            { id: "n3", x: 260, y: 106, label: "3", sub: "L1 c=1", highlight: "success" },
            { id: "n4", x: 50, y: 176, label: "4", sub: "L2 c=-2", highlight: "warn" },
            { id: "n5", x: 150, y: 176, label: "5", sub: "L2 c=0 (tie)", highlight: "accent" },
            { id: "n6", x: 210, y: 176, label: "6", sub: "L2 c=0 (tie)", highlight: "accent" },
            { id: "n7", x: 310, y: 176, label: "7", sub: "L2 c=2", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3" },
            { from: "n2", to: "n4" },
            { from: "n2", to: "n5", highlight: true },
            { from: "n3", to: "n6", highlight: true },
            { from: "n3", to: "n7" },
          ],
        },
        components: [
          {
            label: "Per-Level Tie Bucket",
            desc: "Collects nodes of the same `row` grouped by `col`; sorts only when multiple nodes hit the same `(row, col)`.",
          },
          {
            label: "Contiguous Column Range",
            desc: "Every integer column between `minCol` and `maxCol` is guaranteed non-empty in a connected tree.",
          },
        ],
        walkthroughSteps: [
          "L0: col 0 -> [1].",
          "L1: col -1 -> [2], col 1 -> [3].",
          "L2: col -2 -> [4], col 0 -> [5, 6] (sorted on tie), col 2 -> [7]; emit c = -2..2.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Create `cols` hash map (`col -> list<int>`), `minCol = 0`, `maxCol = 0`, and queue `q` holding `(root, 0)`.",
          "For each BFS level of size `sz`: create a per-level map `levelBuckets`.",
          "Pop `sz` pairs `(node, col)`: update `minCol`/`maxCol`, append `node->data` to `levelBuckets[col]`, and push `(left, col - 1)` and `(right, col + 1)` if non-null.",
          "For each `(col, vals)` in `levelBuckets`: sort `vals` if `vals.size() > 1`, then append `vals` to `cols[col]`.",
          "Collect `cols[c]` for `c` from `minCol` to `maxCol` and return.",
        ],
        pseudocode: `function verticalTraversal(root):
    if root == null: return []
    cols <- HashMap<int, List<int>>()
    minCol, maxCol <- 0, 0
    q <- Queue([(root, 0)])
    while not q.empty():
        sz <- q.size()
        levelBuckets <- HashMap<int, List<int>>()
        for i from 1 to sz:
            (node, c) <- q.pop()
            minCol <- min(minCol, c); maxCol <- max(maxCol, c)
            levelBuckets[c].append(node.data)
            if node.left != null: q.push((node.left, c - 1))
            if node.right != null: q.push((node.right, c + 1))
        for (c, vals) in levelBuckets:
            if size(vals) > 1: sort(vals)
            cols[c].extend(vals)
    return [cols[c] for c from minCol to maxCol]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        vector<vector<int>> ans;
        if (root == nullptr) return ans;

        unordered_map<int, vector<int>> cols;
        int minCol = 0, maxCol = 0;

        queue<pair<TreeNode*, int>> q;
        q.push({root, 0});

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            unordered_map<int, vector<int>> levelBuckets;

            for (int i = 0; i < sz; ++i) {
                auto [node, c] = q.front();
                q.pop();
                minCol = min(minCol, c);
                maxCol = max(maxCol, c);
                levelBuckets[c].push_back(node->data);

                if (node->left != nullptr) q.push({node->left, c - 1});
                if (node->right != nullptr) q.push({node->right, c + 1});
            }

            for (auto& kv : levelBuckets) {
                auto& vals = kv.second;
                // Only nodes colliding at the exact same (row, col) need value sorting
                if (vals.size() > 1) {
                    sort(vals.begin(), vals.end());
                }
                auto& dst = cols[kv.first];
                dst.insert(dst.end(), vals.begin(), vals.end());
            }
        }

        ans.reserve(maxCol - minCol + 1);
        for (int c = minCol; c <= maxCol; ++c) {
            ans.push_back(std::move(cols[c]));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class NodeCol {
        TreeNode node;
        int col;

        NodeCol(TreeNode node, int col) {
            this.node = node;
            this.col = col;
        }
    }

    public List<List<Integer>> verticalTraversal(TreeNode root) {
        List<List<Integer>> ans = new ArrayList<>();
        if (root == null) return ans;

        Map<Integer, List<Integer>> cols = new HashMap<>();
        int minCol = 0, maxCol = 0;

        Queue<NodeCol> q = new ArrayDeque<>();
        q.offer(new NodeCol(root, 0));

        while (!q.isEmpty()) {
            int sz = q.size();
            Map<Integer, List<Integer>> levelBuckets = new HashMap<>();

            for (int i = 0; i < sz; i++) {
                NodeCol cur = q.poll();
                minCol = Math.min(minCol, cur.col);
                maxCol = Math.max(maxCol, cur.col);
                levelBuckets.computeIfAbsent(cur.col, k -> new ArrayList<>()).add(cur.node.data);

                if (cur.node.left != null) q.offer(new NodeCol(cur.node.left, cur.col - 1));
                if (cur.node.right != null) q.offer(new NodeCol(cur.node.right, cur.col + 1));
            }

            for (Map.Entry<Integer, List<Integer>> kv : levelBuckets.entrySet()) {
                List<Integer> vals = kv.getValue();
                // Sort only ties sharing identical (row, col)
                if (vals.size() > 1) {
                    Collections.sort(vals);
                }
                cols.computeIfAbsent(kv.getKey(), k -> new ArrayList<>()).addAll(vals);
            }
        }

        for (int c = minCol; c <= maxCol; c++) {
            ans.add(cols.get(c));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Because `col` shifts by `-1` or `+1` per edge in a connected tree, every integer in `[minCol, maxCol]` is occupied.",
          "Using `unordered_map` / `HashMap` + `minCol..maxCol` avoids `O(log W)` balanced-tree lookups on every node.",
        ],
        equivalenceNote:
          "Both C++ and Java process rows via BFS, sort only same-`(row, col)` collisions, and emit columns from `minCol` to `maxCol`.",
      },
      complexity: {
        time: "O(N + sum(k * log k)) <= O(N log N)",
        space: "O(N)",
        timeExplanation:
          "BFS visits every node in O(N); sorting runs only on buckets of size `k > 1` at the same `(row, col)` coordinate.",
        spaceExplanation:
          "Column buckets and the BFS queue hold at most `N` nodes/values total.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "DFS collecting all tuples + global (col, row, val) sort",
          optimized: "Level-order BFS + minCol..maxCol hash buckets + same-cell tie sort",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N) always",
          optimized: "O(N) typical, O(N log N) worst-case on dense collisions",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Very compact comparator sort; zero map overhead",
          optimized: "Avoids sorting across distinct columns and rows; linear when cells don't collide",
        },
        {
          parameter: "Limitations",
          bruteForce: "Pays full N log N sorting cost even when no coordinates collide",
          optimized: "Uses hash maps per level and overall column bucket map",
        },
      ],
      preferableReason:
        "Level-order BFS with `minCol..maxCol` bucketing naturally satisfies row ordering and confines sorting strictly to same-`(row, col)` collisions.",
      tradeoffNote:
        "If an interviewer prefers minimal code over eliminating the `log N` sort factor across columns, the 3-key tuple sort is very concise and reliable.",
    },
    takeaways: {
      keyConcept:
        "Vertical order sorts by `(col, row, val)`. BFS handles `row` order automatically, `minCol..maxCol` handles `col` order in O(W), leaving only same-`(row, col)` ties to sort.",
      algorithmicPattern: "Coordinate-Tagged BFS + Hash Bucketing",
      commonMistakes: [
        "Using `node->right` syntax in Java or sorting a column globally by value instead of `(row, val)`!",
        "Assuming left-to-right BFS order guarantees same-`(row, col)` value order—Example 2 (`[1,2,3,4,5,6,7]`) or `[1,2,3,4,6,5,7]` proves ties must be explicitly sorted by value!",
      ],
      edgeCases: [
        "Multiple nodes at the exact same `(row, col)` with out-of-order values (`6` on left subtree, `5` on right subtree) -> must sort to `[5, 6]`.",
        "Single node `[1]` -> `[[1]]`.",
        "Empty tree -> `[]`.",
      ],
      interviewTips: [
        "Explain carefully how Vertical Order Traversal differs from Top/Bottom View: Vertical Order requires sorting same-`(row, col)` ties by *value*, whereas Top/Bottom View use left-to-right positional ordering.",
        "Mention `minCol..maxCol` to show how to eliminate `TreeMap`/`std::map`'s `log W` factor.",
      ],
      relatedProblemIds: ["top-view-of-bt", "bottom-view-of-bt", "level-order-traversal"],
    },
  },
  {
    id: "top-view-of-bt",
    sequenceNumber: 292,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Top View of BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/top-view-of-bt",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/top-view-of-binary-tree",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its top view—the values of nodes visible when looking straight down from above, ordered from leftmost horizontal distance (`hd`) to rightmost horizontal distance. If two nodes share the same horizontal distance and same minimum depth, include the leftmost node in level order.",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a list/vector of integers ordered from minimum horizontal distance to maximum horizontal distance.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, 4, 5, 6, 7]",
          output: "[4, 2, 1, 3, 7]",
          explanation:
            "Topmost nodes at hd -2..+2 are: hd=-2 -> 4, hd=-1 -> 2, hd=0 -> 1 (hides 5 and 6), hd=+1 -> 3, hd=+2 -> 7.",
        },
        {
          input: "root = [10, 20, 30, 40, 60, 90, 100]",
          output: "[40, 20, 10, 30, 100]",
          explanation:
            "Nodes 60 and 90 at hd=0 sit below root 10 and are occluded from above.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> topView(TreeNode *root)` | Java: `public List<Integer> topView(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Preorder DFS with Depth-Tracked Ordered Map",
      intuition: {
        thinking:
          "At each horizontal distance `hd`, we want the node with the smallest `depth` (and if two nodes tie at the smallest `depth`, the leftmost one in level order). Running left-before-right preorder DFS and storing `(bestDepth, val)` per `hd` in an ordered map (`std::map` / `TreeMap`) keeps the topmost, leftmost node whenever we update only on `depth < bestDepth`.",
        coreIdea:
          "Maintain an ordered map `mp[hd] = {depth, val}`. Traverse `root` in preorder (`left` before `right`) passing `(node, hd, depth)`: if `hd` is absent or `depth < mp[hd].depth`, set `mp[hd] = {depth, node->data}`. Finally read values from `mp` in ascending `hd` order.",
        whyItWorks:
          "Because preorder always visits the left subtree before the right subtree, among two nodes at the same `(hd, depth)` the leftmost one arrives first; using strict `<` (`depth < bestDepth`) prevents the later rightmost node from overwriting it.",
      },
      visual: {
        title: "Depth-Tracked Map on [1, 2, 3, 4, 5, 6, 7]",
        caption: "At hd = 0, depth 0 (node 1) beats depth 2 (nodes 5, 6); ordered map sorts hd keys.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 180, y: 36, label: "1", sub: "hd=0,d=0", highlight: "accent" },
            { id: "n2", x: 100, y: 106, label: "2", sub: "hd=-1,d=1", highlight: "success" },
            { id: "n3", x: 260, y: 106, label: "3", sub: "hd=+1,d=1", highlight: "success" },
            { id: "n4", x: 50, y: 176, label: "4", sub: "hd=-2,d=2", highlight: "warn" },
            { id: "n5", x: 150, y: 176, label: "5", sub: "hd=0 (hidden)", highlight: "pruned" },
            { id: "n6", x: 210, y: 176, label: "6", sub: "hd=0 (hidden)", highlight: "pruned" },
            { id: "n7", x: 310, y: 176, label: "7", sub: "hd=+2,d=2", highlight: "warn" },
          ],
          edges: [
            { from: "n1", to: "n2", highlight: true },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n4", highlight: true },
            { from: "n2", to: "n5" },
            { from: "n3", to: "n6" },
            { from: "n3", to: "n7", highlight: true },
          ],
        },
        components: [
          {
            label: "Strict Depth Comparison (`<`)",
            desc: "Updates `mp[hd]` only when a strictly shallower node (`depth < bestDepth`) is found.",
          },
          {
            label: "Ordered Map Overhead",
            desc: "Balanced BST (`map` / `TreeMap`) incurs O(log W) per node lookup.",
          },
        ],
        walkthroughSteps: [
          "Preorder visits 1 (hd=0, d=0) -> mp[0]=(0,1); 2 (hd=-1, d=1) -> mp[-1]=(1,2); 4 (hd=-2, d=2) -> mp[-2]=(2,4).",
          "Visits 5 (hd=0, d=2): 2 < 0 is false, skip; visits 3 (hd=1, d=1) -> mp[1]=(1,3); skips 6; visits 7 (hd=2, d=2) -> mp[2]=(2,7).",
          "Iterate ordered map keys -2..+2 -> [4, 2, 1, 3, 7].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Create ordered map `mp` mapping `hd -> (depth, val)`.",
          "Run preorder DFS `(node, hd, depth)`: if `hd` not in `mp` or `depth < mp[hd].depth`, store `(depth, node->data)`.",
          "Recurse on `(node->left, hd - 1, depth + 1)` then `(node->right, hd + 1, depth + 1)`.",
          "Iterate `mp` in key order and collect all `val`s.",
        ],
        pseudocode: `function topView(root):
    if root == null: return []
    mp <- OrderedMap<int, (depth, val)>()
    dfs(node, hd, depth):
        if node == null: return
        if hd not in mp or depth < mp[hd].depth:
            mp[hd] <- (depth, node.data)
        dfs(node.left, hd - 1, depth + 1)
        dfs(node.right, hd + 1, depth + 1)
    dfs(root, 0, 0)
    return [entry.val for entry in mp]`,
      },
      code: {
        cpp: `#include <map>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, int hd, int depth, map<int, pair<int, int>>& mp) {
        if (node == nullptr) return;
        auto it = mp.find(hd);
        if (it == mp.end() || depth < it->second.first) {
            mp[hd] = {depth, node->data};
        }
        dfs(node->left, hd - 1, depth + 1, mp);
        dfs(node->right, hd + 1, depth + 1, mp);
    }

public:
    vector<int> topView(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;
        map<int, pair<int, int>> mp;
        dfs(root, 0, 0, mp);
        ans.reserve(mp.size());
        for (const auto& kv : mp) {
            ans.push_back(kv.second.second);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, int hd, int depth, TreeMap<Integer, int[]> mp) {
        if (node == null) return;
        int[] cur = mp.get(hd);
        if (cur == null || depth < cur[0]) {
            mp.put(hd, new int[]{depth, node.data});
        }
        dfs(node.left, hd - 1, depth + 1, mp);
        dfs(node.right, hd + 1, depth + 1, mp);
    }

    public List<Integer> topView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;
        TreeMap<Integer, int[]> mp = new TreeMap<>();
        dfs(root, 0, 0, mp);
        for (int[] entry : mp.values()) {
            ans.add(entry[1]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Strict `<` (`depth < bestDepth`) ensures that when two nodes tie at the minimum depth, the earlier (leftmost) preorder node wins.",
          "Using `std::map` / `TreeMap` adds O(log W) per node access.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical depth-tracked preorder DFS into an ordered map keyed by `hd`.",
      },
      complexity: {
        time: "O(N log W)",
        space: "O(W + H)",
        timeExplanation: "Each of the `N` nodes performs an O(log W) lookup/update in the ordered map (`W <= N`).",
        spaceExplanation: "Ordered map stores `W` horizontal distances; call stack uses O(H).",
      },
    },
    optimized: {
      label: "Level-Order BFS + `minHd..maxHd` Hash Map (True O(N))",
      intuition: {
        thinking:
          "BFS visits nodes strictly in order of increasing depth and left-to-right within every depth! That means the VERY FIRST node popped at any horizontal distance `hd` is guaranteed to be the topmost and leftmost node at `hd`—no depth comparisons needed! Better yet, tracking `minHd` and `maxHd` lets us use an O(1) hash map instead of a `TreeMap`.",
        coreIdea:
          "Enqueue `(root, 0)` into a FIFO queue. Maintain `firstSeen[hd]` in an `unordered_map` / `HashMap` along with `minHd` and `maxHd`. Whenever `(node, hd)` is popped, if `hd` is not yet in `firstSeen`, record `firstSeen[hd] = node->data`. Finally collect `firstSeen[h]` for `h = minHd..maxHd`.",
        whyItWorks:
          "Monotonic BFS depth + left-to-right intra-level ordering guarantees the first arrival at `hd` has minimum `(depth, horizontal_order)`. Because every integer between `minHd` and `maxHd` is reached in a connected tree, iterating `minHd..maxHd` requires zero sorting.",
        bruteForceBottleneck:
          "Uses an ordered map (`O(log W)` per node) and explicit depth tracking across DFS.",
        eliminatedWork:
          "Eliminates the `O(log W)` tree-map overhead and depth comparisons by leveraging BFS depth monotonicity and `minHd..maxHd` bounds.",
        techniqueUsed: "BFS First-Seen Hash Map + Contiguous Range Scan",
        comparisonWithBruteForce:
          "Improves time from O(N log W) to true O(N) while staying iterative.",
      },
      visual: {
        title: "BFS First-Seen Capture on [10, 20, 30, 40, 60, 90, 100]",
        caption: "BFS sets firstSeen once per hd: -2->40, -1->20, 0->10, +1->30, +2->100.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 220,
          nodes: [
            { id: "n10", x: 180, y: 36, label: "10", sub: "1st hd=0", highlight: "accent" },
            { id: "n20", x: 100, y: 106, label: "20", sub: "1st hd=-1", highlight: "success" },
            { id: "n30", x: 260, y: 106, label: "30", sub: "1st hd=+1", highlight: "success" },
            { id: "n40", x: 50, y: 176, label: "40", sub: "1st hd=-2", highlight: "warn" },
            { id: "n60", x: 150, y: 176, label: "60", sub: "hd=0 seen!", highlight: "pruned" },
            { id: "n90", x: 210, y: 176, label: "90", sub: "hd=0 seen!", highlight: "pruned" },
            { id: "n100", x: 310, y: 176, label: "100", sub: "1st hd=+2", highlight: "warn" },
          ],
          edges: [
            { from: "n10", to: "n20", highlight: true },
            { from: "n10", to: "n30", highlight: true },
            { from: "n20", to: "n40", highlight: true },
            { from: "n20", to: "n60" },
            { from: "n30", to: "n90" },
            { from: "n30", to: "n100", highlight: true },
          ],
        },
        components: [
          {
            label: "Write-Once Hash Map",
            desc: "`firstSeen.putIfAbsent(hd, node.data)` locks in the topmost node in O(1).",
          },
          {
            label: "`[minHd, maxHd]` Loop",
            desc: "Reads results left-to-right in O(W) without sorting keys.",
          },
        ],
        walkthroughSteps: [
          "Pop (10, 0): hd=0 unseen -> firstSeen[0]=10; enqueue (20,-1), (30,+1).",
          "Pop (20,-1) -> firstSeen[-1]=20; pop (30,+1) -> firstSeen[1]=30.",
          "Pop (40,-2) -> firstSeen[-2]=40; skip (60,0) and (90,0) since 0 is already seen; pop (100,+2) -> firstSeen[2]=100.",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Create `firstSeen` hash map (`hd -> val`), `minHd = 0`, `maxHd = 0`, and queue `q` with `(root, 0)`.",
          "While `q` is non-empty: pop `(node, hd)`, update `minHd` and `maxHd`.",
          "If `hd` is not in `firstSeen`, set `firstSeen[hd] = node->data`.",
          "Enqueue `(node->left, hd - 1)` and `(node->right, hd + 1)` if non-null.",
          "Iterate `h` from `minHd` to `maxHd`, appending `firstSeen[h]` to `ans`.",
        ],
        pseudocode: `function topView(root):
    if root == null: return []
    firstSeen <- HashMap<int, int>()
    minHd, maxHd <- 0, 0
    q <- Queue([(root, 0)])
    while not q.empty():
        (node, hd) <- q.pop()
        minHd <- min(minHd, hd); maxHd <- max(maxHd, hd)
        if hd not in firstSeen:
            firstSeen[hd] <- node.data
        if node.left != null: q.push((node.left, hd - 1))
        if node.right != null: q.push((node.right, hd + 1))
    return [firstSeen[h] for h from minHd to maxHd]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> topView(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;

        unordered_map<int, int> firstSeen;
        int minHd = 0, maxHd = 0;

        queue<pair<TreeNode*, int>> q;
        q.push({root, 0});

        while (!q.empty()) {
            auto [node, hd] = q.front();
            q.pop();

            minHd = min(minHd, hd);
            maxHd = max(maxHd, hd);

            // First node encountered at hd in BFS is guaranteed topmost & leftmost
            firstSeen.emplace(hd, node->data);

            if (node->left != nullptr) q.push({node->left, hd - 1});
            if (node->right != nullptr) q.push({node->right, hd + 1});
        }

        ans.reserve(maxHd - minHd + 1);
        for (int h = minHd; h <= maxHd; ++h) {
            ans.push_back(firstSeen[h]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class NodeHd {
        TreeNode node;
        int hd;

        NodeHd(TreeNode node, int hd) {
            this.node = node;
            this.hd = hd;
        }
    }

    public List<Integer> topView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;

        Map<Integer, Integer> firstSeen = new HashMap<>();
        int minHd = 0, maxHd = 0;

        Queue<NodeHd> q = new ArrayDeque<>();
        q.offer(new NodeHd(root, 0));

        while (!q.isEmpty()) {
            NodeHd cur = q.poll();
            minHd = Math.min(minHd, cur.hd);
            maxHd = Math.max(maxHd, cur.hd);

            // First arrival at cur.hd in BFS is the topmost and leftmost node
            firstSeen.putIfAbsent(cur.hd, cur.node.data);

            if (cur.node.left != null) q.offer(new NodeHd(cur.node.left, cur.hd - 1));
            if (cur.node.right != null) q.offer(new NodeHd(cur.node.right, cur.hd + 1));
        }

        for (int h = minHd; h <= maxHd; h++) {
            ans.add(firstSeen.get(h));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`firstSeen.emplace(hd, ...)` in C++ and `putIfAbsent` in Java only insert when `hd` has never been seen before.",
          "Scanning `minHd..maxHd` avoids `O(W log W)` key sorting.",
        ],
        equivalenceNote:
          "Both C++ `unordered_map` and Java `HashMap` record the first BFS node at each horizontal distance and emit `[minHd..maxHd]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Every node is processed once in O(1) expected hash time, plus O(W) final collection.",
        spaceExplanation: "Queue and `firstSeen` map hold at most `O(N)` entries.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Depth-tracked preorder DFS + ordered map",
          optimized: "Level-order BFS + minHd..maxHd hash map",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log W)",
          optimized: "O(N) expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W + H)",
          optimized: "O(W + N) queue/map",
        },
        {
          parameter: "Advantages",
          bruteForce: "O(H) stack on narrow trees; explicitly tracks depth",
          optimized: "True O(N) time; no depth bookkeeping or BST map overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Pays O(log W) per node and requires depth comparison logic",
          optimized: "Uses O(W) queue memory on wide trees",
        },
      ],
      preferableReason:
        "BFS naturally visits shallower nodes before deeper ones and left nodes before right ones, making Top View an exact O(N) first-seen capture.",
      tradeoffNote:
        "If `std::map` / `TreeMap` is used instead of `minHd..maxHd` + hash map, the code is 3 lines shorter at the cost of O(N log W) runtime.",
    },
    takeaways: {
      keyConcept:
        "In BFS, the first node encountered at each horizontal distance `hd` is guaranteed to be the topmost (and leftmost if tied) node.",
      algorithmicPattern: "Horizontal-Distance BFS + Contiguous Range Scan",
      commonMistakes: [
        "Using plain DFS without tracking `depth`—a deep left branch can arrive at `hd = 0` or `+1` *before* a shallower right node and wrongly hide it!",
        "Overwriting `firstSeen[hd]` on later visits (that produces Bottom View instead of Top View).",
      ],
      edgeCases: [
        "Single node `[1]` -> `[1]`.",
        "Deep left child curving right into `hd = 0` -> must still be occluded by root or shallower right child.",
        "Skewed tree -> every node has a distinct `hd` so all nodes are visible.",
      ],
      interviewTips: [
        "Explain immediately why naive DFS without depth fails for Top View (e.g., a deep left-then-right node visits `hd = +1` before `root->right` does!).",
        "Compare Top View (`putIfAbsent`) directly with Bottom View (`put` / overwrite).",
      ],
      relatedProblemIds: ["bottom-view-of-bt", "vertical-order-traversal", "right-left-view-of-bt"],
    },
  },
  {
    id: "bottom-view-of-bt",
    sequenceNumber: 293,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Bottom view of BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/bottom-view-of-bt",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/bottom-view-of-binary-tree",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, return its bottom view—the values of nodes visible when looking from directly below the tree, ordered from leftmost horizontal distance (`hd`) to rightmost horizontal distance. If multiple nodes share the same horizontal distance at the maximum depth, choose the node appearing later in level-order traversal (the rightmost one).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a list/vector of integers from minimum horizontal distance to maximum horizontal distance.",
      constraints: [
        "1 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [20, 8, 22, 5, 3, null, 25, null, null, 10, 14]",
          output: "[5, 10, 3, 14, 25]",
          explanation:
            "At hd=-2: 5; hd=-1: 10 (deeper than 8); hd=0: 3 (deeper than 20); hd=1: 14 (deeper than 22); hd=2: 25.",
        },
        {
          input: "root = [20, 8, 22, 5, 3, 4, 25, null, null, 10, 14]",
          output: "[5, 10, 4, 14, 25]",
          explanation:
            "Nodes 3 and 4 both sit at (depth=2, hd=0). Node 4 appears later in level order, so 4 overrides 3.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> bottomView(TreeNode *root)` | Java: `public List<Integer> bottomView(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Preorder DFS with Depth-Tracked Ordered Map (`>=` Tie-Break)",
      intuition: {
        thinking:
          "In Bottom View, at each horizontal distance `hd`, we want the node with the largest `depth`, and among ties at that maximum `depth`, the one visited *last* in left-to-right order. Because preorder DFS always visits left subtrees completely before right subtrees, using `depth >= bestDepth` overwrites earlier ties with the rightmost tie!",
        coreIdea:
          "Maintain an ordered map `mp[hd] = {depth, val}`. Run preorder DFS (`left` then `right`) passing `(node, hd, depth)`: if `hd` is absent or `depth >= mp[hd].depth`, overwrite `mp[hd] = {depth, node->data}`. Emit map values in ascending `hd` order.",
        whyItWorks:
          "For any two nodes at the exact same `(hd, depth)`, they share an ancestor `A` where one lies in `A->left` and the other in `A->right`. Preorder finishes `A->left` before entering `A->right`, so `>=` always leaves the rightmost node in `mp[hd]`.",
      },
      visual: {
        title: "Depth-Tracked Overwrite on [20, 8, 22, 5, 3, 4, 25, null, null, 10, 14]",
        caption: "At hd = 0, depth 2 node 4 overwrites depth 2 node 3 because 2 >= 2 and 4 visits later.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 240,
          nodes: [
            { id: "n20", x: 190, y: 28, label: "20", sub: "hd=0,d=0", highlight: "pruned" },
            { id: "n8", x: 105, y: 88, label: "8", sub: "hd=-1,d=1", highlight: "pruned" },
            { id: "n22", x: 275, y: 88, label: "22", sub: "hd=1,d=1", highlight: "pruned" },
            { id: "n5", x: 45, y: 152, label: "5", sub: "hd=-2,d=2", highlight: "success" },
            { id: "n3", x: 150, y: 152, label: "3", sub: "hd=0,d=2 (old)", highlight: "warn" },
            { id: "n4", x: 230, y: 152, label: "4", sub: "hd=0,d=2 (wins)", highlight: "accent" },
            { id: "n25", x: 335, y: 152, label: "25", sub: "hd=2,d=2", highlight: "success" },
            { id: "n10", x: 110, y: 215, label: "10", sub: "hd=-1,d=3", highlight: "success" },
            { id: "n14", x: 190, y: 215, label: "14", sub: "hd=1,d=3", highlight: "success" },
          ],
          edges: [
            { from: "n20", to: "n8" },
            { from: "n20", to: "n22" },
            { from: "n8", to: "n5" },
            { from: "n8", to: "n3" },
            { from: "n22", to: "n4", highlight: true },
            { from: "n22", to: "n25" },
            { from: "n3", to: "n10" },
            { from: "n3", to: "n14" },
          ],
        },
        components: [
          {
            label: "Overwrite Condition (`>=`)",
            desc: "Allows a node at equal `depth` later in preorder (4) to replace an earlier tie (3).",
          },
          {
            label: "Ordered Map Cost",
            desc: "Balanced BST (`map` / `TreeMap`) adds O(log W) per update.",
          },
        ],
        walkthroughSteps: [
          "Preorder sets mp[0]=(0,20), mp[-1]=(1,8), mp[-2]=(2,5), then mp[0]=(2,3).",
          "Continues to mp[-1]=(3,10), mp[1]=(3,14), then visits 22 (hd=1, d=1 < 3, skip!) and 4 (hd=0, d=2 >= 2 -> overwrites mp[0]=(2,4)!).",
          "Visits 25 (hd=2, d=2); final ordered output: [5, 10, 4, 14, 25].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Create ordered map `mp` mapping `hd -> (depth, val)`.",
          "Run preorder DFS `(node, hd, depth)`: if `hd` not in `mp` or `depth >= mp[hd].depth`, set `mp[hd] = (depth, node->data)`.",
          "Recurse left with `(hd - 1, depth + 1)` and right with `(hd + 1, depth + 1)`.",
          "Iterate `mp` in ascending key order and return all `val`s.",
        ],
        pseudocode: `function bottomView(root):
    if root == null: return []
    mp <- OrderedMap<int, (depth, val)>()
    dfs(node, hd, depth):
        if node == null: return
        if hd not in mp or depth >= mp[hd].depth:
            mp[hd] <- (depth, node.data)
        dfs(node.left, hd - 1, depth + 1)
        dfs(node.right, hd + 1, depth + 1)
    dfs(root, 0, 0)
    return [entry.val for entry in mp]`,
      },
      code: {
        cpp: `#include <map>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, int hd, int depth, map<int, pair<int, int>>& mp) {
        if (node == nullptr) return;
        auto it = mp.find(hd);
        if (it == mp.end() || depth >= it->second.first) {
            mp[hd] = {depth, node->data};
        }
        dfs(node->left, hd - 1, depth + 1, mp);
        dfs(node->right, hd + 1, depth + 1, mp);
    }

public:
    vector<int> bottomView(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;
        map<int, pair<int, int>> mp;
        dfs(root, 0, 0, mp);
        ans.reserve(mp.size());
        for (const auto& kv : mp) {
            ans.push_back(kv.second.second);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, int hd, int depth, TreeMap<Integer, int[]> mp) {
        if (node == null) return;
        int[] cur = mp.get(hd);
        if (cur == null || depth >= cur[0]) {
            mp.put(hd, new int[]{depth, node.data});
        }
        dfs(node.left, hd - 1, depth + 1, mp);
        dfs(node.right, hd + 1, depth + 1, mp);
    }

    public List<Integer> bottomView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;
        TreeMap<Integer, int[]> mp = new TreeMap<>();
        dfs(root, 0, 0, mp);
        for (int[] entry : mp.values()) {
            ans.add(entry[1]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Non-strict `depth >= bestDepth` is the crucial difference from Top View's `<`, ensuring equal-depth rightmost nodes overwrite earlier ties.",
          "Ordered map lookups add O(log W) per node.",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical preorder DFS with `>=` depth replacement in an ordered map.",
      },
      complexity: {
        time: "O(N log W)",
        space: "O(W + H)",
        timeExplanation: "Every node triggers an O(log W) balanced-BST map operation.",
        spaceExplanation: "Ordered map holds `W` columns; DFS stack uses O(H).",
      },
    },
    optimized: {
      label: "Level-Order BFS Overwrite + `minHd..maxHd` Hash Map (True O(N))",
      intuition: {
        thinking:
          "Because BFS processes levels strictly from shallowest to deepest and left-to-right within each level, EVERY later node at horizontal distance `hd` is guaranteed to be either strictly deeper OR at the same depth further right! Thus unconditionally overwriting `lastSeen[hd] = node->data` during BFS automatically yields the exact Bottom View in O(N) time!",
        coreIdea:
          "Enqueue `(root, 0)` into a FIFO queue. For every popped `(node, hd)`, unconditionally set `lastSeen[hd] = node->data` and update `minHd`, `maxHd`. Finally emit `lastSeen[h]` for `h = minHd..maxHd`.",
        whyItWorks:
          "The last node popped for each `hd` in BFS order is guaranteed to have maximum `depth` and, among any maximum-depth ties, the rightmost position in level traversal—directly matching the specification.",
        bruteForceBottleneck:
          "Uses an O(log W) ordered map and explicit depth comparisons during DFS.",
        eliminatedWork:
          "Eliminates depth tracking and O(log W) BST lookups by relying on BFS ordering and contiguous `[minHd, maxHd]` hashing.",
        techniqueUsed: "BFS Last-Seen Hash Map + Contiguous Range Scan",
        comparisonWithBruteForce:
          "Cuts time from O(N log W) to true O(N) with cleaner, iterative logic.",
      },
      visual: {
        title: "BFS Overwrite Trace on [20, 8, 22, 5, 3, 4, 25, null, null, 10, 14]",
        caption: "Unconditional lastSeen[hd] = node.data leaves [5, 10, 4, 14, 25] at completion.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 240,
          nodes: [
            { id: "n20", x: 190, y: 28, label: "20", sub: "L0 hd=0", highlight: "pruned" },
            { id: "n8", x: 105, y: 88, label: "8", sub: "L1 hd=-1", highlight: "pruned" },
            { id: "n22", x: 275, y: 88, label: "22", sub: "L1 hd=1", highlight: "pruned" },
            { id: "n5", x: 45, y: 152, label: "5", sub: "L2 hd=-2", highlight: "success" },
            { id: "n3", x: 150, y: 152, label: "3", sub: "L2 hd=0", highlight: "warn" },
            { id: "n4", x: 230, y: 152, label: "4", sub: "L2 last hd=0", highlight: "accent" },
            { id: "n25", x: 335, y: 152, label: "25", sub: "L2 hd=2", highlight: "success" },
            { id: "n10", x: 110, y: 215, label: "10", sub: "L3 hd=-1", highlight: "success" },
            { id: "n14", x: 190, y: 215, label: "14", sub: "L3 hd=1", highlight: "success" },
          ],
          edges: [
            { from: "n20", to: "n8" },
            { from: "n20", to: "n22" },
            { from: "n8", to: "n5" },
            { from: "n8", to: "n3" },
            { from: "n22", to: "n4", highlight: true },
            { from: "n22", to: "n25" },
            { from: "n3", to: "n10" },
            { from: "n3", to: "n14" },
          ],
        },
        components: [
          {
            label: "Unconditional Overwrite",
            desc: "`lastSeen[hd] = node.data` replaces shallower or left-tie predecessors automatically.",
          },
          {
            label: "Contiguous Column Bounds",
            desc: "`minHd..maxHd` outputs columns left-to-right in O(W) without sorting.",
          },
        ],
        walkthroughSteps: [
          "L0: lastSeen[0]=20. L1: lastSeen[-1]=8, lastSeen[1]=22.",
          "L2: lastSeen[-2]=5, lastSeen[0]=3 -> overwritten by 4 -> lastSeen[0]=4, lastSeen[2]=25.",
          "L3: lastSeen[-1]=10, lastSeen[1]=14. Read h=-2..+2 -> [5, 10, 4, 14, 25].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Create hash map `lastSeen`, `minHd = 0`, `maxHd = 0`, and queue `q` holding `(root, 0)`.",
          "While `q` is non-empty: pop `(node, hd)`, update `minHd` and `maxHd`, and set `lastSeen[hd] = node->data`.",
          "Enqueue `(node->left, hd - 1)` and `(node->right, hd + 1)` if non-null.",
          "Iterate `h` from `minHd` to `maxHd` and collect `lastSeen[h]`.",
        ],
        pseudocode: `function bottomView(root):
    if root == null: return []
    lastSeen <- HashMap<int, int>()
    minHd, maxHd <- 0, 0
    q <- Queue([(root, 0)])
    while not q.empty():
        (node, hd) <- q.pop()
        minHd <- min(minHd, hd); maxHd <- max(maxHd, hd)
        lastSeen[hd] <- node.data
        if node.left != null: q.push((node.left, hd - 1))
        if node.right != null: q.push((node.right, hd + 1))
    return [lastSeen[h] for h from minHd to maxHd]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> bottomView(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;

        unordered_map<int, int> lastSeen;
        int minHd = 0, maxHd = 0;

        queue<pair<TreeNode*, int>> q;
        q.push({root, 0});

        while (!q.empty()) {
            auto [node, hd] = q.front();
            q.pop();

            minHd = min(minHd, hd);
            maxHd = max(maxHd, hd);

            // Unconditionally overwrite so deeper / later-in-level nodes remain
            lastSeen[hd] = node->data;

            if (node->left != nullptr) q.push({node->left, hd - 1});
            if (node->right != nullptr) q.push({node->right, hd + 1});
        }

        ans.reserve(maxHd - minHd + 1);
        for (int h = minHd; h <= maxHd; ++h) {
            ans.push_back(lastSeen[h]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private static class NodeHd {
        TreeNode node;
        int hd;

        NodeHd(TreeNode node, int hd) {
            this.node = node;
            this.hd = hd;
        }
    }

    public List<Integer> bottomView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;

        Map<Integer, Integer> lastSeen = new HashMap<>();
        int minHd = 0, maxHd = 0;

        Queue<NodeHd> q = new ArrayDeque<>();
        q.offer(new NodeHd(root, 0));

        while (!q.isEmpty()) {
            NodeHd cur = q.poll();
            minHd = Math.min(minHd, cur.hd);
            maxHd = Math.max(maxHd, cur.hd);

            // Overwrite unconditionally; deepest & rightmost node at cur.hd wins
            lastSeen.put(cur.hd, cur.node.data);

            if (cur.node.left != null) q.offer(new NodeHd(cur.node.left, cur.hd - 1));
            if (cur.node.right != null) q.offer(new NodeHd(cur.node.right, cur.hd + 1));
        }

        for (int h = minHd; h <= maxHd; h++) {
            ans.add(lastSeen.get(h));
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`lastSeen[hd] = node->data` (`put` in Java) is literally the only line differing from Top View's `emplace` (`putIfAbsent`)!",
          "Contiguous `[minHd, maxHd]` iteration yields O(N) total runtime.",
        ],
        equivalenceNote:
          "Both C++ `unordered_map` and Java `HashMap` unconditionally overwrite `lastSeen[hd]` in BFS order and read `[minHd..maxHd]`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Visits every node once with O(1) expected hash updates and O(W) final scan.",
        spaceExplanation: "Queue and `lastSeen` map hold O(N) total entries.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Depth-tracked preorder DFS (`>=`) + ordered map",
          optimized: "Level-order BFS overwrite + minHd..maxHd hash map",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log W)",
          optimized: "O(N) expected",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W + H)",
          optimized: "O(W + N) queue/map",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uses O(H) stack on narrow trees",
          optimized: "True O(N) time; zero depth comparisons",
        },
        {
          parameter: "Limitations",
          bruteForce: "O(log W) per update in ordered map",
          optimized: "Queue holds up to O(W) nodes at peak width",
        },
      ],
      preferableReason:
        "BFS automatically sequences nodes by increasing depth and left-to-right order, reducing Bottom View to an unconditional O(1) hash-map overwrite per node.",
      tradeoffNote:
        "Notice Top View (`putIfAbsent`) and Bottom View (`put`) share 99% of the exact same BFS skeleton.",
    },
    takeaways: {
      keyConcept:
        "Overwriting `lastSeen[hd]` in level-order BFS guarantees the deepest, and among ties the rightmost, node survives at every horizontal distance.",
      algorithmicPattern: "Horizontal-Distance BFS + Last-Seen Overwrite",
      commonMistakes: [
        "Using `depth > bestDepth` (strict `>`) instead of `>=` in DFS, which picks the *leftmost* node on equal-depth ties instead of the rightmost node.",
        "Forgetting to track `minHd..maxHd` when switching from `TreeMap` to `HashMap`, scrambling column order.",
      ],
      edgeCases: [
        "Equal-depth tie at same `hd` (e.g., `3` and `4` at `(depth=2, hd=0)`) -> rightmost (`4`) must win.",
        "Single node `[1]` -> `[1]`.",
        "Left-skewed tree -> `[leaf, ..., root]` from leftmost `hd` to `0`.",
      ],
      interviewTips: [
        "Highlight the 1-line duality between Top View (`putIfAbsent`) and Bottom View (`put`).",
        "Explain how `minHd..maxHd` eliminates the `O(log W)` factor of `TreeMap` / `std::map`.",
      ],
      relatedProblemIds: ["top-view-of-bt", "vertical-order-traversal", "right-left-view-of-bt"],
    },
  },
  {
    id: "right-left-view-of-bt",
    sequenceNumber: 294,
    moduleOrder: 13,
    moduleSlug: "binary-trees",
    moduleTitle: "Binary Trees",
    topicId: "binary-trees--faqs",
    topicTitle: "FAQs",
    title: "Right/Left View of BT",
    difficulty: "Core",
    topicTags: ["Binary Trees"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/right-left-view-of-bt",
      leetcodeUrl: "https://leetcode.com/problems/binary-tree-right-side-view/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/trees/left-and-right-views-of-a-binary-tree",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `root` of a binary tree, imagine standing to the right of the tree and return the values of the nodes visible from top to bottom (one rightmost node per depth level).",
      inputFormat:
        "Root pointer/reference `root` of a binary tree (`TreeNode.data`).",
      outputFormat:
        "Return a list/vector of integers representing the rightmost node value at each level from depth `0` downward.",
      constraints: [
        "0 <= Number of Nodes <= 10^4",
        "-10^3 <= TreeNode.data <= 10^3",
      ],
      examples: [
        {
          input: "root = [1, 2, 3, null, 5, null, 4]",
          output: "[1, 3, 4]",
          explanation:
            "Level 0 rightmost is 1, level 1 rightmost is 3, and level 2 rightmost is 4.",
        },
        {
          input: "root = [1, 2, 3, 6, 5, 8, 4]",
          output: "[1, 3, 4]",
          explanation:
            "Rightmost nodes at levels 0, 1, 2 are 1, 3, and 4 respectively.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> rightSideView(TreeNode* root)` | Java: `public List<Integer> rightSideView(TreeNode root)` using `TreeNode.data`.",
    },
    bruteForce: {
      label: "Level-Order BFS Taking the Last Node of Each Level",
      intuition: {
        thinking:
          "When traversing level-by-level from left to right using a FIFO queue, the very last node popped in each level (`i == sz - 1`) is by definition the rightmost node at that depth.",
        coreIdea:
          "Run standard queue BFS with `sz = q.size()`. During the `i = 0..sz - 1` loop for the current level, enqueue children as usual and append `curr->data` to `ans` when `i == sz - 1`.",
        whyItWorks:
          "All nodes at depth `d` reside in the queue in left-to-right order; checking `i == sz - 1` captures the exact rightmost node of depth `d`.",
      },
      visual: {
        title: "Level-Order BFS Last-Element Capture on [1, 2, 3, null, 5, null, 4]",
        caption: "At each BFS depth, index (sz - 1) gives 1 (L0), 3 (L1), 4 (L2).",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "L0 last", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "L1 i=0", highlight: "pruned" },
            { id: "n3", x: 245, y: 106, label: "3", sub: "L1 last", highlight: "accent" },
            { id: "n5", x: 135, y: 176, label: "5", sub: "L2 i=0", highlight: "pruned" },
            { id: "n4", x: 285, y: 176, label: "4", sub: "L2 last", highlight: "accent" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n5" },
            { from: "n3", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "Level Tail Check (`i == sz - 1`)",
            desc: "Selects the last node of each BFS layer without allocating per-level vectors.",
          },
          {
            label: "Queue Width Memory",
            desc: "BFS queue allocates up to O(W) = O(N/2) heap slots on wide balanced trees.",
          },
        ],
        walkthroughSteps: [
          "L0 (sz=1): i=0 == sz-1 -> record 1; push 2, 3.",
          "L1 (sz=2): i=0 pops 2 (push 5), i=1 == sz-1 pops 3 (push 4) -> record 3.",
          "L2 (sz=2): i=0 pops 5, i=1 == sz-1 pops 4 -> record 4; return [1, 3, 4].",
        ],
      },
      algorithm: {
        steps: [
          "If `root == null`, return `[]`.",
          "Push `root` into queue `q`.",
          "While `q` is not empty: set `sz = q.size()`.",
          "For `i` from `0` to `sz - 1`: pop `curr`; if `i == sz - 1`, append `curr->data` to `ans`; push `curr->left` and `curr->right` if non-null.",
          "Return `ans`.",
        ],
        pseudocode: `function rightSideView(root):
    ans <- []
    if root == null: return ans
    q <- Queue([root])
    while not q.empty():
        sz <- q.size()
        for i from 0 to sz - 1:
            curr <- q.pop()
            if i == sz - 1: ans.append(curr.data)
            if curr.left != null: q.push(curr.left)
            if curr.right != null: q.push(curr.right)
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> ans;
        if (root == nullptr) return ans;

        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            int sz = static_cast<int>(q.size());
            for (int i = 0; i < sz; ++i) {
                TreeNode* curr = q.front();
                q.pop();
                if (i == sz - 1) {
                    ans.push_back(curr->data);
                }
                if (curr->left != nullptr) q.push(curr->left);
                if (curr->right != nullptr) q.push(curr->right);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        if (root == null) return ans;

        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);

        while (!q.isEmpty()) {
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                TreeNode curr = q.poll();
                if (i == sz - 1) {
                    ans.add(curr.data);
                }
                if (curr.left != null) q.offer(curr.left);
                if (curr.right != null) q.offer(curr.right);
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Capturing `i == sz - 1` avoids storing the entire level vector in memory.",
          "For Left View via BFS, simply record when `i == 0` instead of `i == sz - 1`.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical level-order BFS selecting the last node per depth.",
      },
      complexity: {
        time: "O(N)",
        space: "O(W) queue space (up to O(N))",
        timeExplanation: "Every node enters and leaves the queue once.",
        spaceExplanation: "Queue holds up to `W` nodes on the widest level (`N/2` on complete trees).",
      },
    },
    optimized: {
      label: "Reverse-Preorder DFS (`Root -> Right -> Left`) with Depth Match",
      intuition: {
        thinking:
          "Can we capture the rightmost node of every depth without allocating a `O(W)` BFS queue? Yes! If we traverse in **Reverse Preorder** (`Root -> Right -> Left`) while tracking `depth`, the VERY FIRST node ever visited at `depth` is guaranteed to be the rightmost node at that level! Checking `depth == ans.size()` detects that first visit in O(1).",
        coreIdea:
          "Run `dfs(node, depth, ans)`: if `node == null`, return. If `depth == ans.size()`, append `node->data`. Recurse `dfs(node->right, depth + 1, ans)` FIRST, then `dfs(node->left, depth + 1, ans)`.",
        whyItWorks:
          "Visiting `right` before `left` ensures the rightmost reachable node at every depth `d` arrives before any node to its left at depth `d`. Since `ans` gains exactly 1 element the first time each depth `0, 1, 2, ...` is reached, `depth == ans.size()` is true if and only if depth `depth` has never been recorded yet.",
        bruteForceBottleneck:
          "BFS allocates a dynamic queue of size O(W) = O(N/2) on balanced/complete trees.",
        eliminatedWork:
          "Eliminates heap queue allocation completely and compresses auxiliary space to O(H) (`O(log N)` balanced).",
        techniqueUsed: "Reverse-Preorder DFS (`Root -> Right -> Left`)",
        comparisonWithBruteForce:
          "Matches O(N) time while reducing extra space from O(N/2) queue down to O(log N) call stack on balanced trees.",
      },
      visual: {
        title: "Reverse-Preorder DFS (Root->Right->Left) on [1, 2, 3, null, 5, null, 4]",
        caption: "Visiting right before left hits depth 0 (1), depth 1 (3), depth 2 (4) first!",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 220,
          nodes: [
            { id: "n1", x: 170, y: 36, label: "1", sub: "d=0==sz(0) +1", highlight: "accent" },
            { id: "n2", x: 95, y: 106, label: "2", sub: "d=1<sz(3) skip", highlight: "pruned" },
            { id: "n3", x: 245, y: 106, label: "3", sub: "d=1==sz(1) +3", highlight: "accent" },
            { id: "n5", x: 135, y: 176, label: "5", sub: "d=2<sz(3) skip", highlight: "pruned" },
            { id: "n4", x: 285, y: 176, label: "4", sub: "d=2==sz(2) +4", highlight: "accent" },
          ],
          edges: [
            { from: "n1", to: "n2" },
            { from: "n1", to: "n3", highlight: true },
            { from: "n2", to: "n5" },
            { from: "n3", to: "n4", highlight: true },
          ],
        },
        components: [
          {
            label: "`depth == ans.size()` Guard",
            desc: "Records a node only on the first arrival at each depth level.",
          },
          {
            label: "Right-Before-Left Symmetry",
            desc: "Flipping child order to `left` then `right` immediately produces the **Left Side View**!",
          },
        ],
        walkthroughSteps: [
          "Enter 1 (d=0 == ans.size=0) -> ans=[1]; go right to 3.",
          "Enter 3 (d=1 == ans.size=1) -> ans=[1,3]; go right to 4 -> (d=2 == ans.size=2) -> ans=[1,3,4].",
          "Backtrack to 1 and visit left subtree (2 at d=1, 5 at d=2): both satisfy d < ans.size=3, so skipped.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty list `ans`.",
          "Define `dfs(node, depth)`: if `node == null`, return.",
          "If `depth == ans.size()`, append `node->data` to `ans`.",
          "Recurse `dfs(node->right, depth + 1)` FIRST, then `dfs(node->left, depth + 1)`.",
          "Invoke `dfs(root, 0)` and return `ans`.",
        ],
        pseudocode: `function rightSideView(root):
    ans <- []
    dfs(node, depth):
        if node == null: return
        if depth == size(ans):
            ans.append(node.data)
        dfs(node.right, depth + 1)
        dfs(node.left, depth + 1)
    dfs(root, 0)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

#ifndef DSA_TREENODE_DEFINED
#define DSA_TREENODE_DEFINED
struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int val) : data(val), left(nullptr), right(nullptr) {}
};
#endif

class Solution {
private:
    void dfs(TreeNode* node, int depth, vector<int>& ans) {
        if (node == nullptr) return;
        // First node reached at this depth in Root->Right->Left order is the rightmost one
        if (depth == static_cast<int>(ans.size())) {
            ans.push_back(node->data);
        }
        dfs(node->right, depth + 1, ans);
        dfs(node->left, depth + 1, ans);
    }

public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> ans;
        dfs(root, 0, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int data;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode(int val) { data = val; left = null; right = null; }
 * }
 */

class Solution {
    private void dfs(TreeNode node, int depth, List<Integer> ans) {
        if (node == null) return;
        // Root -> Right -> Left hits the rightmost node at each depth first
        if (depth == ans.size()) {
            ans.add(node.data);
        }
        dfs(node.right, depth + 1, ans);
        dfs(node.left, depth + 1, ans);
    }

    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> ans = new ArrayList<>();
        dfs(root, 0, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Still MUST visit `node->left` after `node->right` because a deeper branch on the left can extend below the right subtree and become visible from the right!",
          "For Left View, simply swap the two recursive calls (`left` before `right`).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical reverse-preorder DFS recording `depth == ans.size()`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(H) recursion stack (O(log N) balanced)",
        timeExplanation: "Visits every node once in reverse-preorder DFS.",
        spaceExplanation: "Stack depth equals tree height `H`, which is logarithmic on balanced trees.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Level-order BFS picking index (sz - 1)",
          optimized: "Reverse-Preorder DFS (`Root -> Right -> Left`) with depth == ans.size()",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(W) queue (O(N/2) on balanced tree)",
          optimized: "O(H) call stack (O(log N) on balanced tree)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative—no recursion depth limit on skewed trees",
          optimized: "Concise 8-line DFS, zero heap queue allocations, O(log N) on balanced trees",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates O(N/2) queue slots on wide balanced trees",
          optimized: "Uses O(N) stack frames on degenerate skewed trees",
        },
      ],
      preferableReason:
        "Reverse-preorder DFS eliminates heap queue allocation and drops auxiliary space to O(log N) on balanced trees, while trivially generalizing to Left View by swapping `left` and `right`.",
      tradeoffNote:
        "On a completely skewed tree (`H = N`), BFS uses O(1) queue space while recursive DFS uses O(N) stack; on balanced trees, DFS wins O(log N) vs O(N/2).",
    },
    takeaways: {
      keyConcept:
        "Reverse-preorder DFS (`Root -> Right -> Left`) visits the rightmost node of every depth first, so `depth == ans.size()` uniquely captures the Right View (and `Root -> Left -> Right` captures the Left View).",
      algorithmicPattern: "Reverse-Preorder DFS / Level-Order View",
      commonMistakes: [
        "Only walking down `curr->right` (ignoring `curr->left`), which misses deeper nodes in the left subtree that stick out past a shorter right subtree!",
        "Overwriting `ans[depth]` instead of `depth == ans.size()` in reverse-preorder (overwriting in `Root->Left->Right` works too, whereas `depth == ans.size()` needs `Right->Left`).",
      ],
      edgeCases: [
        "Empty tree (`root == null`) -> `[]`.",
        "Left subtree deeper than right subtree (e.g., `[1, 2, 3, 4]`) -> must return `[1, 3, 4]`!",
        "Single node `[1]` -> `[1]`.",
      ],
      interviewTips: [
        "Always mention how to switch between Right View and Left View (`Right->Left` vs `Left->Right` in DFS, or `i == sz - 1` vs `i == 0` in BFS).",
        "Point out the classic trap case `[1, 2, 3, 4]` where node `4` in the left subtree is visible from the right.",
      ],
      relatedProblemIds: ["top-view-of-bt", "bottom-view-of-bt", "level-order-traversal"],
    },
  },
];
