import { Category } from "@/types";

export const collectionsInternalsCategory: Category = {
  id: "jc-collections",
  title: "Collections Framework & Internals",
  icon: "📦",
  subTopics: [
    {
      id: "hashmap-internals",
      title: "HashMap Internals",
      questions: [
        {
          id: "jc-col-1",
          question: "How does HashMap work internally in Java?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`HashMap` stores key-value pairs inside an array of buckets (`Node<K,V>[]`, default capacity `16`). When you call `put(key, value)`, Java spreads the key's `hashCode()`, calculates a bucket index (`index`), and saves a new node there. If two keys hit the same bucket (a collision), Java links them in a list — switching to a fast Red-Black Tree once 8 items stack up in one bucket (provided the array has at least 64 slots) — and doubles the array size when 75% full.",
            mentalModel: "Think of a post office with 16 numbered sorting bins (`0–15`).\n• Every package's zip code (`hashCode`) tells the clerk which bin number it goes into — jumping straight to that bin in `O(1)` time.\n• If multiple packages land in the same bin, the clerk clips them together in a chain (Linked List).\n• If one bin gets overloaded (`8+` packages), the clerk puts a sorted mini-index drawer inside that bin (Red-Black Tree) so searching it stays fast.",
            whatItIs: "1. **Step 1 — Internal Bucket Array**: `HashMap` uses an array `Node<K,V>[] table` allocated lazily on the first `put()`, starting at **16 buckets** (always a power of 2).\n2. **Step 2 — Spread Hash & Find Bucket Index**:\n  - Calls `key.hashCode()` and mixes the upper 16 bits into the lower bits (`hash ^ (hash >>> 16)`) so small arrays still get good randomness.\n  - Picks the bucket using fast bitwise AND (`(arrayLength - 1) & hash`), identical to `hash % arrayLength`.\n3. **Step 3 — Insert (`put`) or Update**:\n  - If the bucket is empty -> creates a new `Node(hash, key, value)` at that slot.\n• If occupied -> checks `equals()` on each existing key\n• If the key matches, replaces its old value\n• Otherwise appends at the **tail** of the list (fixing Java 7's infinite loop bug).\n4. **Step 4 — Treeification at Threshold 8 (Java 8+)**:\n  - If one bucket reaches **`8` nodes** and total capacity is **`>= 64`**, that bucket converts into a balanced **Red-Black Tree** (`O(log n)` lookup instead of `O(n)`).\n  - If capacity is still `< 64`, it doubles the table instead of building a tree.\n5. **Step 5 — Auto-Resize at 75% Full**:\n  - Default load factor is **`0.75`** (`16 * 0.75 = 12` entries). Exceeding `12` doubles capacity to `32` (`newCap = oldCap * 2`).\n  - Each item simply stays at `oldIndex` or jumps to `oldIndex + oldCap` cleanly without recomputing `hashCode()`.",
            whyItExists: "Gives instant `O(1)` average `get()` and `put()` performance for everyday lookups while Java 8 treeification stops bad hash codes or HashDoS attacks from slowing lookups to `O(n)`.",
            flowDiagram: {
              title: "How HashMap Executes map.put(key, value)",
              subtitle: "Step-by-step path from key hash to bucket placement, collision handling, and resizing",
              phase1Label: "PHASE 1: HASHING & BUCKET INDEX CALCULATION",
              steps: [
                {
                  step: 1,
                  icon: "🔑",
                  title: "Compute Spread Hash",
                  desc: "Null key goes to hash 0; otherwise mix high bits into low bits via hash ^ (hash >>> 16)"
                },
                {
                  step: 2,
                  icon: "🎯",
                  title: "Jump to Bucket Slot: index = (n - 1) & hash",
                  desc: "Fast bitwise modulo picks a bucket from 0 to 15 (init capacity = 16 if first put)",
                  highlight: true
                }
              ],
              branches: {
                condition: "Is bucket[index] Already Occupied?",
                options: [
                  {
                    label: "Bucket Empty",
                    color: "green",
                    badgeText: "✓ FAST O(1) INSERT",
                    description: "No hash collision at this slot",
                    steps: [
                      {
                        step: "E1",
                        icon: "📦",
                        title: "Store New Node Directly at table[index]",
                        desc: "Places Node(hash, key, value, next=null) in O(1) time"
                      }
                    ]
                  },
                  {
                    label: "Collision (Bucket Occupied)",
                    color: "amber",
                    badgeText: "⚡ CHECK EQUALS & CHAIN",
                    description: "Another key already sits in this bin",
                    steps: [
                      {
                        step: "C1",
                        icon: "🔍",
                        title: "Walk Chain: Does existing.equals(key)?",
                        desc: "If equal key found -> overwrite value and return old value"
                      },
                      {
                        step: "C2",
                        icon: "🌳",
                        title: "Append at Tail (Treeify at >= 8 & Cap >= 64)",
                        desc: "Java 8 appends at tail; converts long chain to Red-Black Tree (O(log n))"
                      }
                    ]
                  }
                ]
              },
              phase3Label: "FINAL CHECK: LOAD FACTOR THRESHOLD (75%)",
              convergenceLabel: "✓ CHECK IF (++size > capacity * 0.75)",
              postBranchSteps: [
                {
                  step: 3,
                  icon: "📈",
                  title: "Double Array Capacity (16 -> 32 -> 64) if Over 75%",
                  desc: "Elements stay at oldIndex or shift by +oldCap using a single bit check"
                }
              ],
              terminalTitle: "O(1) AVERAGE INSERT / LOOKUP COMPLETE",
              terminalDesc: "Always override both hashCode() and equals(), and pre-size expected entries via HashMap.newHashMap(n)"
            },
            comparisonTable: {
              title: "HashMap Performance Across Bucket States",
              headers: ["Operation", "Average Case (Healthy Hash)", "Linked List Collision (< 8 nodes)", "Red-Black Tree (Java 8+, >= 8 nodes)"],
              rows: [
                ["get(key)", "O(1)", "O(n)", "O(log n)"],
                ["put(key, value)", "O(1) amortized", "O(n)", "O(log n)"],
                ["remove(key)", "O(1)", "O(n)", "O(log n)"],
                ["Memory per Entry", "Low (Node object)", "Low", "Higher (~2x TreeNode pointers)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "import java.util.HashMap;\nimport java.util.Map;\n\npublic class HashMapBasics {\n    public static void main(String[] args) {\n        // Java 19+: avoids resize for 100 items -> allocates 256 buckets immediately\n        Map<String, Integer> scores = HashMap.newHashMap(100);\n\n        scores.put(\"Alice\", 95);\n        scores.put(null, 0);          // 1 null key allowed (always placed at bucket 0)\n        scores.put(\"Alice\", 99);      // Same key: overwrites 95 with 99\n\n        System.out.println(scores.get(\"Alice\")); // 99 in O(1) average time\n    }\n}",
              explanation: "Pre-sizing a `HashMap` when you know the entry count (or using `HashMap.newHashMap(n)` in Java 19+) avoids expensive array doubling and rehashing."
            },
            tradeoffs: "• **Load Factor `0.75`**: Balances speed vs memory — smaller (`0.5`) wastes RAM, larger (`0.9`) causes more bucket collisions.\n**Memory Note:**\n• Default initial capacity `16` doubles quickly\n• Pre-size large maps (`(int) (n / 0.75) + 1` or `HashMap.newHashMap(n)`).\n• **Thread Safety Warning**: `HashMap` is **NOT thread-safe** — concurrent puts can drop entries or corrupt trees.",
            followUpQuestions: [
              {
                question: "Why does HashMap always require capacity to be a power of 2?",
                answer: "When capacity `n` is a power of 2 (16, 32, 64), `(n - 1)` is all `1`s in binary (`15 = 01111`), so `(n - 1) & hash` calculates bucket index in a single CPU bitwise operation instead of slow integer division (`%`). It also lets resize move items with one bit check."
              },
              {
                question: "Why is it best to use immutable classes like String or Integer as HashMap keys?",
                answer: "If a key's fields mutate after `put()`, its `hashCode()` changes and `map.get(key)` will look inside the wrong bucket, making the entry unreachable forever (memory leak)."
              }
            ],
            usedInProduction: "Powers local lookup tables, HTTP query/header maps, Spring IOC registries (single-threaded init), and Jackson JSON object parsing.",
            relatedTopics: ["equals & hashCode Contract", "Treeification", "ConcurrentHashMap"]
          }
        },
        {
          id: "jc-col-5",
          question: "How does HashMap handle hash collisions and what is treeification?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "When multiple keys share the same bucket (**collision**), `HashMap` chains them in a singly-linked list. Once a bucket hits **8 nodes (`TREEIFY_THRESHOLD`)** AND total array size is at least **64 (`MIN_TREEIFY_CAPACITY`)**, Java 8 upgrades that bucket to a balanced **Red-Black Tree** (`O(log n)` instead of `O(n)`). If total size is `< 64`, it resizes first instead.",
            mentalModel: "Imagine a supermarket lane: 2–5 shoppers in one line is fine (Linked List). When **8 shoppers** jam one lane, if the store is small (< 64 registers), management opens twice as many lanes first (resizing). Only if the store is already big (`>= 64`) do they install an express self-checkout sorter (Red-Black Tree) in that overloaded lane.",
            whatItIs: "• **How Collisions Happen**: Two unequal keys produce the same bucket index (`(n - 1) & hashA == (n - 1) & hashB`).\n\n• **Linked List Phase (`< 8` items)**: colliding entries append to the **tail** of `Node<K,V>` in that bucket.\n\n• **Why Resize Before Treeifying (`< 64`)**: If the table only has 16 or 32 buckets, simply doubling the array redistributes colliding keys cleanly without paying tree memory overhead.\n\n• **Treeification (`>= 8` items & `cap >= 64`)**:\n  - Bucket converts from `Node` to `TreeNode` (Red-Black Tree).\n  - Worst-case lookup improves dramatically from **`O(n)`** down to **`O(log n)`**.\n  - Orders nodes using `Comparable.compareTo()`, or falls back to `System.identityHashCode()` if keys aren't comparable.\n\n• **Untreeification (`<= 6` items)**: During deletion or resize, if a tree bucket drops to **6 nodes** or fewer, Java converts it back to a lightweight linked list (the 6–8 gap stops thrashing!).",
            whyItExists: "Protects public web servers from **HashDoS** attacks (malicious payloads sending thousands of parameters whose strings hash to the exact same bucket to freeze CPU at `O(n^2)`).",
            flowDiagram: {
              title: "Bucket Collision -> Resize vs Treeification Decision",
              subtitle: "What Java 8 HashMap does when a single bucket reaches 8 colliding nodes",
              steps: [
                {
                  step: 1,
                  icon: "⚠️",
                  title: "Bucket Linked List Reaches 8 Nodes",
                  desc: "binCount hits TREEIFY_THRESHOLD - 1 while inserting a colliding key"
                }
              ],
              branches: {
                condition: "Is Total HashMap Table Length >= 64 (MIN_TREEIFY_CAPACITY)?",
                options: [
                  {
                    label: "Table Capacity < 64 (e.g. 16 or 32)",
                    color: "amber",
                    badgeText: "⚡ RESIZE INSTEAD",
                    description: "Spread keys out by doubling array size",
                    steps: [
                      {
                        step: "R1",
                        icon: "📈",
                        title: "Call resize() -> Double Capacity",
                        desc: "Re-buckets keys across 2x slots, usually breaking up the cluster naturally"
                      }
                    ]
                  },
                  {
                    label: "Table Capacity >= 64",
                    color: "green",
                    badgeText: "✓ CONVERT TO RED-BLACK TREE",
                    description: "Guarantee fast O(log n) worst-case lookup",
                    steps: [
                      {
                        step: "T1",
                        icon: "🌳",
                        title: "Upgrade Chain to TreeNode<K,V>",
                        desc: "Maintains balanced binary search tree using compareTo() or identityHashCode()"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "UNTREEIFIES BACK TO LIST AT <= 6 NODES",
              terminalDesc: "Gap between 6 and 8 (hysteresis) prevents thrashing back and forth on add/remove"
            },
            codeDemo: {
              language: "java",
              code: "import java.util.HashMap;\n\npublic class CollisionDemo {\n    static class BadKey implements Comparable<BadKey> {\n        private final int id;\n        BadKey(int id) { this.id = id; }\n\n        @Override public int hashCode() { return 42; } // Forces every key into same bucket!\n        @Override public boolean equals(Object o) {\n            return o instanceof BadKey other && this.id == other.id;\n        }\n        @Override public int compareTo(BadKey other) {\n            return Integer.compare(this.id, other.id); // Helps Red-Black tree sort cleanly\n        }\n    }\n\n    public static void main(String[] args) {\n        HashMap<BadKey, String> map = new HashMap<>(64);\n        for (int i = 0; i < 10; i++) map.put(new BadKey(i), \"Val-\" + i);\n        // Bucket triggers treeification at 8th insert because table length >= 64!\n        System.out.println(\"Entries stored in treeified bucket: \" + map.size());\n    }\n}",
              explanation: "Implementing `Comparable` lets the Red-Black tree order colliding keys quickly without falling back to reflection and `System.identityHashCode`."
            },
            tradeoffs: "• `TreeNode` occupies roughly **2x memory** of regular `Node` (storing parent, left, right, red/black flags) — which is why Java waits until 8 nodes (less than 1-in-10-million odds with random hashes) before treeifying.",
            followUpQuestions: [
              {
                "question": "Why is TREEIFY_THRESHOLD 8 and UNTREEIFY_THRESHOLD 6 instead of 7?",
                "answer": "The 2-node buffer stops constant conversions if callers repeatedly insert an 8th entry and remove it back to 7 in a tight loop."
              },
              {
                "question": "Why must a bucket pass BOTH `size >= 8` AND `table.length >= 64` before Java converts a LinkedList to a Red-Black Tree?",
                "answer": "When a HashMap is still tiny (`capacity < 64`), collisions happen mostly because the bucket array is small—simply resizing (`2x` capacity) spreads keys cleanly with way less memory overhead than allocating 56-byte `TreeNode` objects!"
              }
            ],
            usedInProduction: "Hardens Tomcat, Netty, and Spring request parameter maps against denial-of-service hash-collision floods.",
            relatedTopics: ["HashMap Internals", "Red-Black Trees", "Comparable vs Comparator"]
          }
        },
        {
          id: "jc-col-2",
          question: "HashMap vs ConcurrentHashMap — how does ConcurrentHashMap work and when use each?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use `HashMap` only in single-threaded or local method code. Use `ConcurrentHashMap` whenever multiple threads read and write concurrently. In Java 8+, `ConcurrentHashMap` dropped Java 7's 16 segments for **lock-free `get()` reads** (`volatile` pointers) and **per-bucket fine-grained locking** (CAS for empty buckets, `synchronized` on just that single bucket head when occupied).",
            mentalModel: "`Collections.synchronizedMap` puts a padlock on the front door of the whole library — only one person inside at a time. Java 8+ `ConcurrentHashMap` lets unlimited readers browse aisles simultaneously without locking, and writers only lock the specific shelf (single bucket) they are updating!",
            whatItIs: "• **Java 8+ Locking Model**:\n  - **Reads (`get()`)**: 100% lock-free! Reads use `volatile` value and `next` pointers.\n  - **Empty Bucket Write**: Lock-free CPU **CAS (Compare-And-Swap)** inserts the first node.\n  - **Occupied Bucket Write**: Acquires `synchronized (firstNode)` strictly on that one bucket — other buckets stay unblocked!\n\n• **No `null` Keys or Values**: Strictly forbids `null` (throws `NullPointerException`). Because in concurrent maps, `map.get(k) == null` becomes ambiguous (`missing key` vs `mapped to null` can't be safely resolved with a separate `containsKey`).\n\n• **Weakly Consistent Iterators**: Never throw `ConcurrentModificationException` when other threads modify the map during iteration.\n\n• **Atomic Compound Methods**: Use `computeIfAbsent()`, `merge()`, or `putIfAbsent()` instead of `if (!containsKey) put(...)` race conditions.",
            whyItExists: "`HashMap` loses updates or corrupts buckets under concurrent writes, while `Collections.synchronizedMap` bottlenecks all threads behind one global mutex.",
            flowDiagram: {
              title: "ConcurrentHashMap Write Locking (Java 8+)",
              subtitle: "Lock-free CAS on empty slots + single-bucket synchronization on collisions",
              steps: [
                {
                  step: 1,
                  icon: "🧵",
                  title: "Thread Calls put(k, v) or computeIfAbsent()",
                  desc: "Spreads hash and locates target bucket slot in Node[] table"
                }
              ],
              branches: {
                condition: "Is Target Bucket Slot Empty or Populated?",
                options: [
                  {
                    label: "Empty Bucket (node == null)",
                    color: "green",
                    badgeText: "✓ LOCK-FREE CAS",
                    description: "Zero lock acquired!",
                    steps: [
                      {
                        step: "A1",
                        icon: "⚡",
                        title: "CPU Compare-And-Swap Insert",
                        desc: "casTabAt inserts node atomically; retries if another thread raced"
                      }
                    ]
                  },
                  {
                    label: "Occupied Bucket (node != null)",
                    color: "amber",
                    badgeText: "🔒 BUCKET HEAD LOCK ONLY",
                    description: "Other buckets remain 100% parallel",
                    steps: [
                      {
                        step: "B1",
                        icon: "🔐",
                        title: "synchronized (bucketHeadNode)",
                        desc: "Locks ONLY this 1 bucket chain/tree — updates or treeifies safely"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "GET() READS REQUIRE ZERO LOCKING",
              terminalDesc: "Volatile fields on Node ensure every read thread immediately sees committed writes"
            },
            comparisonTable: {
              title: "HashMap vs ConcurrentHashMap vs Collections.synchronizedMap",
              headers: ["Feature", "HashMap", "Collections.synchronizedMap", "ConcurrentHashMap (Java 8+)"],
              rows: [
                ["Thread Safety", "No (corrupts under writes)", "Yes (single global lock)", "Yes (CAS + per-bucket lock)"],
                ["Concurrent Reads", "Unsafe", "Blocked by global lock", "100% Lock-Free (volatile)"],
                ["Null Keys / Values", "1 null key, N null values", "1 null key, N null values", "Forbidden (throws NPE)"],
                ["Iterators", "Fail-Fast (throws CME)", "Must manually synchronize block", "Weakly consistent (no CME)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "import java.util.concurrent.ConcurrentHashMap;\nimport java.util.concurrent.atomic.LongAdder;\n\npublic class ConcurrentMapDemo {\n    public static void main(String[] args) {\n        var wordCounts = new ConcurrentHashMap<String, LongAdder>();\n\n        // Atomic computeIfAbsent + thread-safe LongAdder counter:\n        wordCounts.computeIfAbsent(\"api-calls\", k -> new LongAdder()).increment();\n\n        // Beware of non-atomic compound anti-pattern even with ConcurrentHashMap!\n        // if (!wordCounts.containsKey(\"x\")) wordCounts.put(\"x\", ...); // RACE CONDITION!\n    }\n}",
              explanation: "Combining `ConcurrentHashMap.computeIfAbsent` with `LongAdder` is the high-throughput Java standard for concurrent counters and registries."
            },
            tradeoffs: "• **Watch `computeIfAbsent` Deadlocks**: Never modify a *different* key inside the mapping lambda of `computeIfAbsent()` on the same map — it can cause recursive lock errors (`IllegalStateException` in Java 9+)!\n• **`size()` / `mappingCount()`**: Uses stripped `CounterCell`s (`LongAdder` pattern) to avoid contention, so results are near-exact estimates under live writes.",
            followUpQuestions: [
              {
                "question": "Why did Java 8 replace Segment locking (Java 7) in ConcurrentHashMap?",
                "answer": "Java 7 fixed concurrency to 16 `Segment` locks regardless of table size. Java 8 locks individual bucket heads (`N` buckets -> `N` possible parallel locks) and uses lock-free CAS on empty buckets, cutting memory overhead and scaling with table growth."
              },
              {
                "question": "Why does `ConcurrentHashMap` forbid `null` keys and `null` values whereas `HashMap` allows them?",
                "answer": "In concurrent maps, returning `null` from `map.get(k)` would be fatally ambiguous (`key absent` vs `key mapped explicitly to null`), breaking check-then-act semantics across threads (`containsKey` + `get` cannot run atomically!)."
              }
            ],
            usedInProduction: "In-memory token caches, rate limiter buckets, Spring Bean singleton registries, and real-time API metrics aggregators.",
            relatedTopics: ["Java Memory Model", "CAS Operations", "Fail-Fast vs Fail-Safe"]
          }
        }
      ]
    },
    {
      id: "other-collections",
      title: "HashSet, LinkedHashMap, TreeMap & Iterators",
      questions: [
        {
          id: "jc-col-6",
          question: "How does `HashSet` work internally? Compare `HashSet`, `LinkedHashSet`, and `TreeSet`",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`HashSet` doesn't implement its own hash table — internally it simply wraps a **`HashMap<E, Object>`** where your Set item is stored as the **Map key** and every key points to a single dummy constant (`PRESENT = new Object()`). Use `HashSet` for `O(1)` uniqueness, `LinkedHashSet` to preserve insertion order, and `TreeSet` for sorted elements (`O(log n)`).",
            mentalModel: "`HashSet` is just a `HashMap` wearing a coat: it keeps your element in the Map's unique Key column and stores an empty placeholder sticker (`PRESENT`) in every Value box to guarantee zero duplicates!",
            whatItIs: "• **`HashSet` Internals**: Contains `private transient HashMap<E, Object> map;` and one shared static dummy object `private static final Object PRESENT = new Object();`.\n\n• **`set.add(e)` Behavior**: Calls `map.put(e, PRESENT) == null` — returns `true` only if the key was absent, guaranteeing uniqueness via `hashCode()` + `equals()`.\n\n• **`LinkedHashSet` Internals**: Subclass of `HashSet` whose constructor secretly initializes a **`LinkedHashMap`** underneath — preserving exact insertion order with `O(1)` speed.\n\n• **`TreeSet` Internals**: Wraps a **`TreeMap` (Red-Black Tree)** — stores elements sorted using `Comparable` or `Comparator` (`O(log n)`), rejecting `null` in natural order.",
            whyItExists: "Reuses `HashMap` / `LinkedHashMap` / `TreeMap` battle-tested internals without duplicating hashing or Red-Black Tree balancing code.",
            comparisonTable: {
              title: "HashSet vs LinkedHashSet vs TreeSet",
              headers: ["Attribute", "HashSet", "LinkedHashSet", "TreeSet"],
              rows: [
                ["Backing Structure", "HashMap", "LinkedHashMap (hash + doubly-linked)", "TreeMap (Red-Black Tree)"],
                ["Iteration Order", "Unpredictable / No guarantee", "Exact insertion order", "Sorted (natural or Comparator)"],
                ["add / contains / remove", "O(1) average", "O(1) average", "O(log n)"],
                ["Null Element Allowed?", "Yes (1 null)", "Yes (1 null)", "No (NPE in natural order)"],
                ["Equality Check Used", "hashCode() + equals()", "hashCode() + equals()", "compareTo() / compare()"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "Set<String> hashSet = new HashSet<>(List.of(\"C\", \"A\", \"B\"));       // Unordered O(1)\nSet<String> linked  = new LinkedHashSet<>(List.of(\"C\", \"A\", \"B\")); // Keeps C -> A -> B\nSet<String> sorted  = new TreeSet<>(List.of(\"C\", \"A\", \"B\"));       // Sorted A -> B -> C\n\n// Java 21 SequencedSet lets LinkedHashSet & TreeSet read first/last easily!\nSystem.out.println(linked); // [C, A, B]\nSystem.out.println(sorted); // [A, B, C]",
              explanation: "Because `LinkedHashSet` maintains a doubly-linked chain alongside hash buckets, it gives you insertion-ordered iteration with the same `O(1)` lookup speed as `HashSet`."
            },
            tradeoffs: "• **`TreeSet` contract trap**: `TreeSet` uses `compareTo() == 0` (NOT `equals()`) to decide duplicates — an inconsistent comparator drops or duplicates objects silently!",
            followUpQuestions: [
              {
                "question": "Why does `HashSet` allocate a single static `PRESENT` object instead of using `null` as the HashMap value?",
                "answer": "Because `map.put(key, val)` returns `null` when inserting a new key vs returning the previous value when updating an existing key! If values were `null`, `add()` couldn't tell from `put()`'s `null` return whether the key already existed or was brand new."
              },
              {
                "question": "What breaks when adding a mutable domain object into a `HashSet` and mutating a `hashCode()` field afterward?",
                "answer": "The element stays trapped in its old hash bucket while `.contains(obj)` and `.remove(obj)` compute the new hash bucket and miss completely—causing a stealth memory leak (`always use immutable key fields in hashCode/equals!`)."
              }
            ],
            usedInProduction: "Tag deduplication (`HashSet`), preserving unique ordered API permissions (`LinkedHashSet`), and sorted leaderboard/time-window ranges (`TreeSet.subSet()`).",
            relatedTopics: ["HashMap Internals", "Comparable vs Comparator", "equals & hashCode"]
          }
        },
        {
          id: "jc-col-7",
          question: "How does `LinkedHashMap` work internally, and how do you build an O(1) LRU Cache with it?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`LinkedHashMap` extends `HashMap` by linking every `Entry` node together in a **doubly-linked list** (`before` and `after` pointers). Passing `accessOrder = true` automatically moves every accessed/updated entry to the tail of the list — letting you build a clean **O(1) LRU Cache** by simply overriding **`removeEldestEntry()`**.",
            mentalModel: "A `HashMap` is a disorganized pile of fast-access folders. `LinkedHashMap` threads a ribbon (`head <-> ... <-> tail`) through every folder so you always know which folder came first (oldest) and last (newest). In LRU mode, touching any folder pulls it cleanly to the back of the ribbon, so the oldest untouched folder sits right at the front ready to evict!",
            whatItIs: "• **Hybrid Structure**: Combines `HashMap`'s bucket array (`O(1)` key lookup) with a global **doubly-linked list** (`head` = eldest, `tail` = newest).\n\n• **Two Ordering Modes**:\n  - `accessOrder = false` (**Default**): Preserves **insertion order**.\n  - `accessOrder = true` (**LRU Mode**): Calling `get()` or `put()` moves that entry straight to the `tail` in `O(1)` time.\n\n• **Built-in Eviction Hook**: Override `protected boolean removeEldestEntry(Map.Entry<K,V> eldest)` -> return `size() > maxCapacity` so `HashMap` auto-evicts `head` whenever a new entry overflows capacity!",
            whyItExists: "Interviewers love LRU Cache coding questions because `LinkedHashMap` solves both `O(1)` lookup and `O(1)` eviction order cleanly in ~10 lines (and teaches doubly-linked hash map architecture).",
            flowDiagram: {
              title: "LinkedHashMap (accessOrder=true) LRU Eviction Flow",
              subtitle: "How get() promotes a node to Tail and overflow evicts Head in O(1) time",
              steps: [
                {
                  step: 1,
                  icon: "🔍",
                  title: "HashMap Bucket Array Lookup: get(key)",
                  desc: "Finds node directly in O(1) via hash table without walking the linked list"
                },
                {
                  step: 2,
                  icon: "🔄",
                  title: "Relink Node to Tail of Doubly-Linked List",
                  desc: "Adjusts node.before & node.after pointers -> node becomes Most Recently Used",
                  highlight: true
                }
              ],
              branches: {
                condition: "Now put(newKey, val) Runs — Does size() > maxCapacity?",
                options: [
                  {
                    label: "Within Capacity (size <= max)",
                    color: "green",
                    badgeText: "✓ APPEND TO TAIL",
                    description: "No eviction required",
                    steps: [
                      {
                        step: "W1",
                        icon: "➕",
                        title: "Keep Head Intact, Append New Tail",
                        desc: "New entry sits at tail as most recent"
                      }
                    ]
                  },
                  {
                    label: "Over Capacity (size > max)",
                    color: "red",
                    badgeText: "✂️ EVICT HEAD (ELDEST)",
                    description: "removeEldestEntry() returns true",
                    steps: [
                      {
                        step: "E1",
                        icon: "🗑️",
                        title: "Remove head Entry from List & Bucket Table",
                        desc: "Least recently used key evicted in O(1) automatically"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "O(1) GET, PUT, AND LRU EVICTION",
              terminalDesc: "Wrap with synchronization or use Caffeine for multi-threaded production caches"
            },
            codeDemo: {
              language: "java",
              code: "import java.util.*;\n\npublic class LruCache<K, V> extends LinkedHashMap<K, V> {\n    private final int maxCapacity;\n\n    public LruCache(int maxCapacity) {\n        // true = maintain access order (LRU), false = insertion order\n        super(maxCapacity, 0.75f, true);\n        this.maxCapacity = maxCapacity;\n    }\n\n    @Override\n    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {\n        return size() > maxCapacity; // Auto-evicts eldest entry in O(1)!\n    }\n\n    public static void main(String[] args) {\n        var cache = new LruCache<String, Integer>(2);\n        cache.put(\"A\", 1); cache.put(\"B\", 2);\n        cache.get(\"A\");    // Promotes \"A\" -> \"B\" is now eldest!\n        cache.put(\"C\", 3); // Evicts \"B\"\n        System.out.println(cache.keySet()); // [A, C]\n    }\n}",
              explanation: "Passing `accessOrder = true` enables automatic promotion on every `get`/`put`, and `removeEldestEntry` cleans up the least-recently-used key when exceeding capacity."
            },
            tradeoffs: "• `LinkedHashMap` is **NOT thread-safe** — even `get()` mutates links when `accessOrder = true`! In production multi-threaded services, use **Caffeine** (W-TinyLFU + striped lockless rings) instead of `Collections.synchronizedMap(new LruCache())`.",
            followUpQuestions: [
              {
                "question": "Why is `Collections.synchronizedMap(new LruCache())` slow for read-heavy LRU caches?",
                "answer": "Because in `accessOrder = true` mode, every read (`get()`) mutates the internal doubly-linked list, requiring an exclusive write lock across the entire map!"
              },
              {
                "question": "How do you override `removeEldestEntry()` cleanly to implement a bounded LRU Cache in LinkedHashMap?",
                "answer": "Construct `new LinkedHashMap<>(cap, 0.75f, true)` (`accessOrder = true`) and return `size() > MAX_ENTRIES` inside `protected boolean removeEldestEntry(Map.Entry eldest)`—wrapped externally or replaced with `Caffeine` for concurrency!"
              }
            ],
            usedInProduction: "Single-thread parser caches, template caches, and the textbook design pattern for in-memory LRU eviction.",
            relatedTopics: ["HashMap Internals", "Caffeine Cache", "Doubly Linked List"]
          }
        },
        {
          id: "jc-col-8",
          question: "What are Fail-Fast vs Fail-Safe Iterators (`modCount` and `ConcurrentModificationException`)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Fail-Fast iterators** (`ArrayList`, `HashMap`, `HashSet`) check an internal modification counter (`modCount`) on every step — if the collection changes structurally during iteration (without `iterator.remove()`), they immediately throw `ConcurrentModificationException`. **Fail-Safe (Weakly Consistent) iterators** (`ConcurrentHashMap`, `CopyOnWriteArrayList`) work over concurrent nodes or a snapshot copy and never throw CME.",
            mentalModel: "Fail-Fast is an alarm tripwire across a museum hallway — if anyone adds or removes a painting behind your back while you're walking through, the alarm rings immediately (`ConcurrentModificationException`). Fail-Safe takes a photograph (snapshot) or uses concurrent-safe aisles so you can walk peacefully even while staff rearrange the gallery.",
            whatItIs: "• **How Fail-Fast Works (`modCount` vs `expectedModCount`)**:\n  - Collections track structural changes (add/remove/clear) using an `int modCount` field.\n  - Creating an iterator copies `expectedModCount = modCount`.\n  - Every `next()` or `hasNext()` verifies `modCount == expectedModCount` — mismatch throws `ConcurrentModificationException` (even on a SINGLE thread!).\n\n• **Safe Removal During Iteration**:\n  - Use **`iterator.remove()`** (updates `expectedModCount` cleanly).\n  - Or use Java 8 **`collection.removeIf(predicate)`** (fastest and cleanest!).\n\n• **How Fail-Safe / Weakly Consistent Works**:\n  - **`CopyOnWriteArrayList`**: Iterates over the immutable snapshot array (`volatile Object[]`) alive when the iterator started.\n  - **`ConcurrentHashMap`**: Uses volatile links (`weakly consistent`) — never throws CME and may see concurrent additions.",
            whyItExists: "Fail-Fast exposes silent data corruption early on a single thread; weakly consistent / snapshot iterators keep multi-threaded services free of surprise loop crashes.",
            flowDiagram: {
              title: "How modCount Triggers ConcurrentModificationException (Fail-Fast)",
              subtitle: "Single-thread loop pitfall vs Fail-Safe concurrent collections",
              steps: [
                {
                  step: 1,
                  icon: "📋",
                  title: "Start For-Each Loop / Iterator",
                  desc: "Iterator captures expectedModCount = list.modCount (e.g. 5)"
                },
                {
                  step: 2,
                  icon: "⚠️",
                  title: "Code Calls list.remove(x) Directly (Not iterator.remove)",
                  desc: "list.modCount increments to 6, while expectedModCount stays 5",
                  highlight: true
                }
              ],
              branches: {
                condition: "Which Iterator Type Is Running?",
                options: [
                  {
                    label: "Fail-Fast (ArrayList, HashMap)",
                    color: "red",
                    badgeText: "✕ THROWS CME ON next()",
                    description: "Strict best-effort structural guard",
                    steps: [
                      {
                        step: "F1",
                        icon: "💥",
                        title: "6 != 5 -> Throws ConcurrentModificationException",
                        desc: "Fix by calling iterator.remove() or list.removeIf(...)"
                      }
                    ]
                  },
                  {
                    label: "Weakly Consistent / CopyOnWrite",
                    color: "green",
                    badgeText: "✓ NO EXCEPTION THROWN",
                    description: "ConcurrentHashMap / CopyOnWriteArrayList",
                    steps: [
                      {
                        step: "S1",
                        icon: "🛡️",
                        title: "Iterates Safely Over Snapshot / Volatile Nodes",
                        desc: "Never fails on concurrent updates (note: extra snapshot memory for COW)"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "PREFER collection.removeIf(...) IN MODERN JAVA",
              terminalDesc: "Notice calling setValue() or replacing a value in a Map doesn't change modCount — only structural add/remove does!"
            },
            comparisonTable: {
              title: "Fail-Fast vs Fail-Safe (Weakly Consistent / Snapshot)",
              headers: ["Attribute", "Fail-Fast Iterator", "Snapshot (CopyOnWriteArrayList)", "Weakly Consistent (ConcurrentHashMap)"],
              rows: [
                ["Examples", "ArrayList, HashMap, HashSet", "CopyOnWriteArrayList, CopyOnWriteArraySet", "ConcurrentHashMap, ConcurrentLinkedQueue"],
                ["Throws CME?", "Yes (on structural modCount mismatch)", "Never", "Never"],
                ["Memory Overhead", "None (live underlying collection)", "High (copies full array on every write!)", "Moderate (volatile bucket nodes)"],
                ["Sees Concurrent Edits?", "No (crashes fast)", "No (sees snapshot at start)", "Maybe (reflects live state safely)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "List<String> list = new ArrayList<>(List.of(\"keep\", \"drop\", \"ok\"));\n\n// BROKEN (Fail-Fast CME even on 1 thread!):\n// for (String s : list) { if (s.equals(\"drop\")) list.remove(s); }\n\n// CLEANEST JAVA 8+ FIX:\nlist.removeIf(s -> s.equals(\"drop\"));\n\n// OR EXPLICIT ITERATOR:\nIterator<String> it = list.iterator();\nwhile (it.hasNext()) {\n    if (it.next().equals(\"ok\")) it.remove(); // Updates expectedModCount!\n}",
              explanation: "`list.removeIf()` removes matching elements in a single linear pass on `ArrayList` (`O(n)` instead of `O(n^2)` repeated element shifts!)."
            },
            tradeoffs: "**`CopyOnWriteArrayList` Danger:**\n• Only use when reads >> writes (e.g., event listeners list)\n• Calling `.add()` in a loop copies the whole backing array every time!",
            followUpQuestions: [
              {
                "question": "Does modifying a value (`list.set(i, newVal)`) in an ArrayList throw ConcurrentModificationException during iteration?",
                "answer": "No! Replacing a value via `set()` or updating a `HashMap` key's existing value does NOT change structure/size, so `modCount` isn't incremented."
              },
              {
                "question": "Why does `Collections.synchronizedList(list)` still fail with `ConcurrentModificationException` during iteration without manual external locking?",
                "answer": "Individual `.get()` / `.add()` methods lock separately, yet `Iterator` steps across multiple `hasNext()/next()` calls without holding the list lock—requiring an explicit `synchronized (syncList)` around the entire loop."
              }
            ],
            usedInProduction: "Spring `ApplicationListener` registries use `CopyOnWriteArraySet`, while stream cleanup pipelines favor `Collection.removeIf()`.",
            relatedTopics: ["ConcurrentHashMap", "CopyOnWriteArrayList", "ArrayList vs LinkedList"]
          }
        }
      ]
    },
    {
      id: "arraylist-linkedlist",
      title: "ArrayList vs LinkedList vs ArrayDeque",
      questions: [
        {
          id: "jc-col-3",
          question: "ArrayList vs LinkedList — which one should you use and why?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Almost always use `ArrayList`. `ArrayList` stores elements contiguously in memory, giving `O(1)` indexed reads, tiny memory footprint, and huge CPU cache speedups. `LinkedList` allocates a separate wrapper `Node` per element (~24 bytes extra each) and scatters objects across RAM, making it slower than `ArrayList` in almost every real workload — use `ArrayDeque` for queues/stacks instead.",
            mentalModel: "`ArrayList` is a row of stadium seats sitting side by side — jump directly to seat `#42`, and the CPU loads neighboring seats into L1 cache automatically. `LinkedList` is a scavenger hunt across random houses — to reach #42 you must follow 41 pointers across RAM, missing the CPU cache every step.",
            whatItIs: "• **Internal Backing**:\n  - `ArrayList`: Dynamic contiguous `Object[] elementData` array (grows by `1.5x` on full: `old + (old >> 1)`).\n  - `LinkedList`: Doubly-linked chain of separate `Node(prev, item, next)` objects scattered in heap.\n\n• **Random Access**: `ArrayList` implements `RandomAccess` (`get(i)` = **`O(1)`**). `LinkedList` must traverse nodes (`O(n)`).\n\n• **Middle Insertions**: Even though linking pointers is `O(1)` once found, finding index `i` still costs `O(n)` traversal — and `ArrayList`'s native `System.arraycopy()` SIMD copy beats pointer chasing up to thousands of elements.\n\n• **Queues & Stacks**: Never use `LinkedList` for FIFO queues or stacks — Java recommends **`ArrayDeque`** (circular array, faster and less GC pressure).",
            whyItExists: "Modern CPUs read memory in 64-byte L1/L2 cache lines. Contiguous arrays (`ArrayList` & `ArrayDeque`) exploit spatial locality cleanly, whereas `LinkedList` causes continuous cache misses and GC work.",
            codeDemo: {
              language: "java",
              code: "// 1. Default for 99% of lists (pre-size when count known):\nList<String> orders = new ArrayList<>(100);\norders.add(\"Order-1\");\nString first = orders.get(0); // O(1)\n\n// 2. FIFO Queue or Stack? Always prefer ArrayDeque over LinkedList:\nDeque<String> queue = new ArrayDeque<>();\nqueue.offerLast(\"Task-A\");\nString next = queue.pollFirst(); // O(1) zero Node allocations!",
              explanation: "Shows pre-sized `ArrayList` and `ArrayDeque` as the fast modern replacement for `LinkedList` queues."
            },
            tradeoffs: "• `ArrayList`: `O(1)` reads, cache-friendly, tiny RAM — resizing triggers occasional array copy.\n• `LinkedList`: `O(1)` prepend/append at ends, but terrible cache locality, `O(n)` `get(i)`, and ~3–5x heap overhead per element.",
            comparisonTable: {
              title: "ArrayList vs LinkedList vs ArrayDeque",
              headers: ["Attribute", "ArrayList", "LinkedList", "ArrayDeque"],
              rows: [
                ["Underlying Storage", "Resizable Object[] array", "Doubly-linked Node<E>", "Circular Object[] array"],
                ["get(index)", "O(1)", "O(n)", "Not supported"],
                ["Add at End", "Amortized O(1)", "O(1)", "Amortized O(1)"],
                ["Add / Poll at Front", "O(n) shift", "O(1)", "Amortized O(1) (faster!)"],
                ["CPU Cache Locality", "Excellent", "Poor (pointer chasing)", "Excellent"]
              ]
            },
            followUpQuestions: [
              {
                "question": "How much does ArrayList grow when full, and what is its initial allocation?",
                "answer": "Creating `new ArrayList<>()` creates a zero-length shared empty array lazily; adding the first element allocates `10` slots, and subsequent expansions grow by **1.5x** (`oldCapacity + (oldCapacity >> 1)`)."
              },
              {
                "question": "Why is `ArrayList` faster than `LinkedList` even for many middle inserts/deletes on modern CPUs?",
                "answer": "`ArrayList` stores elements contiguously inside one L1/L2 cache-friendly `Object[]` (`System.arraycopy` uses fast SIMD CPU copy instructions), while `LinkedList` allocates 24-byte `Node` objects scattered across RAM causing constant CPU cache misses on traversal."
              }
            ],
            usedInProduction: "Latency-critical Java microservices and streaming systems avoid `LinkedList` completely and standardize on `ArrayList` and `ArrayDeque`.",
            relatedTopics: ["ArrayDeque", "Fail-Fast Iterators", "CPU Cache Locality"]
          }
        }
      ]
    },
    {
      id: "comparable-comparator",
      title: "Comparable vs Comparator",
      questions: [
        {
          id: "jc-col-4",
          question: "What is the difference between Comparable and Comparator?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`Comparable<T>` lives inside the class itself (`compareTo(T other)`) to define its single **natural sort order** (e.g. `String`, `Integer`). `Comparator<T>` is a separate external functional strategy (`compare(T a, T b)`) used to define unlimited custom sort orders (by price, name, date) without modifying the target class.",
            mentalModel: "`Comparable` is an ID number stamped permanently inside an athlete's passport (one default order). `Comparator` is a tournament referee ranking athletes differently per event (sprint time today, weight class tomorrow) without rewriting their passport.",
            whatItIs: "• **`Comparable<T>` (`java.lang`)**: Implemented by the domain class itself via `int compareTo(T o)`. Allows only **1 natural ordering**.\n\n• **`Comparator<T>` (`java.util`)**: External `@FunctionalInterface` (`int compare(T o1, T o2)`) — lets you sort third-party classes cleanly.\n\n• **Java 8 Fluent Builders**: `Comparator.comparing(Emp::getSalary).reversed().thenComparing(Emp::getName)` plus `nullsFirst()` / `nullsLast()`.\n\n• **Integer Overflow Trap**: Never write `return a.id - b.id`! Use `Integer.compare(a.id, b.id)` so negative subtraction never overflows.",
            whyItExists: "Keeps intrinsic domain ordering inside the entity (`Comparable`) while letting UI/API layers sort dynamically by multiple user-selected fields (`Comparator`).",
            codeDemo: {
              language: "java",
              code: "record Employee(int id, String name, double salary) implements Comparable<Employee> {\n    @Override public int compareTo(Employee o) {\n        return Integer.compare(this.id, o.id); // Natural order (safe from overflow!)\n    }\n}\n\nList<Employee> staff = new ArrayList<>(List.of(\n    new Employee(2, \"Bob\", 120_000), new Employee(1, \"Alice\", 95_000)\n));\nCollections.sort(staff); // Uses Comparable -> id order\n\n// Multi-column Comparator using Java 8 helpers:\nstaff.sort(Comparator.comparingDouble(Employee::salary).reversed()\n    .thenComparing(Employee::name));",
              explanation: "Shows safe overflow-free natural ordering via `Comparable` and chained multi-field sorting with Java 8 `Comparator`."
            },
            tradeoffs: "• `Comparable`: Clean for single obvious order (`LocalDate`, `BigDecimal`), rigid for UI multi-column tables.\n• `Comparator`: Flexible, chainable, doesn't modify third-party classes.",
            comparisonTable: {
              title: "Comparable vs Comparator Summary",
              headers: ["Criterion", "Comparable<T>", "Comparator<T>"],
              rows: [
                ["Package", "java.lang", "java.util"],
                ["Method", "int compareTo(T o)", "int compare(T o1, T o2)"],
                ["Modifies Domain Class?", "Yes", "No (external strategy)"],
                ["Sort Orders Supported", "1 Natural Order", "Unlimited custom chains"]
              ]
            },
            followUpQuestions: [
              {
                "question": "What happens if compareTo() returns 0 even when equals() returns false inside a TreeSet?",
                "answer": "`TreeSet` and `TreeMap` use `compareTo()` (or `compare()`) — NOT `equals()` — to detect duplicates, so adding the second object silently gets ignored as a duplicate!"
              },
              {
                "question": "What subtle bug strikes `Comparator.comparingInt` if someone writes `(a, b) -> a.score - b.score`?",
                "answer": "Integer subtraction **overflows** cleanly past `Integer.MAX_VALUE - Integer.MIN_VALUE`, inverting sort signs! Always use `Integer.compare(a, b)` or `Comparator.comparingInt(...)`."
              }
            ],
            usedInProduction: "Dynamic Spring Data `Pageable` sorting, e-commerce product filters (price low-to-high, rating), and reporting tables.",
            relatedTopics: ["TreeSet & TreeMap", "Lambda Expressions", "equals Contract"]
          }
        }
      ]
    }
  ]
};
