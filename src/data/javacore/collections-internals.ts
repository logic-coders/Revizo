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
            quickAnswer: "`HashMap` stores key-value pairs in an internal array of buckets so most inserts and lookups run in constant `O(1)` time. When you insert a key, Java turns the key's `hashCode()` into a bucket index, handles collisions by linking entries together (or switching to a balanced tree when a bucket gets crowded), and uses `equals()` to find the exact matching key.",
            mentalModel: "Think of a post office with 16 numbered sorting bins (`0` to `15`). Each package has a zip code (`hashCode`), which tells the clerk which bin number to drop it into right away instead of searching every bin. If two different packages happen to map to the same bin, they are clipped together in a short chain; if one bin gets 8 or more packages, the clerk sorts them in a fast mini-index tree so finding one stays quick.",
            whatItIs: "Here is the complete step-by-step lifecycle of how `HashMap` stores, handles collisions, and retrieves data:\n\n1. **Why we need HashMap and how data is stored:** Searching a `List` takes `O(n)` time because you check items one by one. `HashMap` keeps an array `Node<K,V>[] table` of **16 buckets** by default (always a power of 2, allocated on the first `put()`). Each node stores four fields: `(hash, key, value, next)`.\n\n2. **Step 1 — Computing the hash and bucket index:**\n   • First, Java calls `key.hashCode()`. To prevent poor hash codes from clustering in the same few buckets, `HashMap` mixes the upper 16 bits into the lower 16 bits (`hash ^ (hash >>> 16)`).\n   • Next, it calculates the bucket slot using `(arrayLength - 1) & hash` (a fast bitwise shortcut for `hash % arrayLength`).\n   • *Small example:* Suppose the array length is `16`, and `\"Alice\"` produces a spread hash ending in binary `0100` (`4`). Then `(16 - 1) & hash = 15 & hash = 4`, so `\"Alice\" -> 95` lands in `table[4]`.\n\n3. **Step 2 — Inserting (`put`) and handling collisions:**\n   • **Empty bucket:** If `table[4]` is `null`, Java saves a new `Node(hash, \"Alice\", 95, null)` directly at slot `4`.\n   • **Collision (bucket already occupied):** Suppose `\"Bob\"` also maps to bucket `4`. Java walks through the existing nodes in slot `4`. First, it compares hashes and calls `existingKey.equals(newKey)`. If the key already exists (e.g., inserting `\"Alice\"` again), it overwrites the old value (`95 -> 99`). If no key matches, it attaches `\"Bob\"` at the **tail** of the linked list.\n\n4. **Step 3 — When a linked list becomes a Red-Black Tree (Java 8+):**\n   • If many keys collide into the same bucket, walking a long linked list degrades to `O(n)` time.\n   • Once a single bucket reaches **`8` nodes** (`TREEIFY_THRESHOLD`) **and** the total table capacity is at least **`64`** (`MIN_TREEIFY_CAPACITY`), Java converts that bucket from a linked list into a balanced **Red-Black Tree**, speeding up worst-case lookup from `O(n)` to **`O(log n)`**.\n   • If total capacity is still below `64` (such as `16` or `32`), `HashMap` doubles the array size first instead of building a tree.\n\n5. **Step 4 — Retrieving a value (`get(key)`):**\n   • Recomputes the spread hash and jumps straight to `table[index]`.\n   • Checks the first node using `hash` and `equals()`. If it matches, returns `value` immediately. Otherwise, it walks the bucket's linked list or searches the Red-Black Tree until `equals()` returns `true`.\n   • **Role of `hashCode()` and `equals()`:** `hashCode()` picks the **bucket**; `equals()` picks the **exact key** inside that bucket. If two equal objects return different hash codes, `get()` searches the wrong bucket and misses the entry.\n\n6. **Step 5 — Automatic resizing (`0.75` load factor):**\n   • By default, once `size` crosses `capacity * 0.75` (for `16` slots, that is `12` entries), `HashMap` doubles capacity (`16 -> 32 -> 64`) and redistributes nodes cleanly into either `oldIndex` or `oldIndex + oldCapacity`.",
            whyItExists: "Applications look up users by ID, config flags by name, or counts by key millions of times per second. Scanning an array or list each time would slow requests down linearly (`O(n)`), whereas `HashMap` jumps straight to the right memory slot in constant average time (`O(1)`).",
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
              explanation: "When you already know roughly how many items a map will hold, `HashMap.newHashMap(100)` (Java 19+) pre-allocates enough buckets upfront (`256`) so the map never wastes time doubling and rehashing."
            },
            tradeoffs: "• **Memory vs. Speed (`0.75` load factor):** Keeping the resize trigger at 75% wastes minimal empty buckets while preventing frequent collisions. Lowering it uses more RAM; raising it causes slower lookups.\n• **No built-in thread safety:** `HashMap` is **not** thread-safe. If multiple threads write to it at once, updates can disappear or corrupt internal links (use `ConcurrentHashMap` for shared concurrent access).\n• **Extra memory for keys/nodes:** Storing each entry in a `Node` wrapper object takes more memory than a primitive array.",
            importantTakeaways: [
              "`HashMap` maps keys to buckets using `(n - 1) & spreadHash`, giving `O(1)` average lookup and insertion.",
              "Collisions chain in a linked list up to `7` items; at `8` items (when capacity `>= 64`), the bucket turns into a Red-Black Tree for `O(log n)` worst-case lookup.",
              "Always override both `hashCode()` and `equals()` consistently, and prefer immutable keys like `String`, `Integer`, or Java `record`."
            ],
            followUpQuestions: [
              {
                question: "Why does HashMap always keep its array capacity as a power of 2?",
                answer: "When capacity `n` is a power of 2 (like 16, 32, or 64), `n - 1` is all `1`s in binary (for example, `15 = 01111`). That allows `HashMap` to calculate `(n - 1) & hash` using a fast bitwise AND instead of slower division (`%`), and lets resizing move nodes to `oldIndex` or `oldIndex + oldCapacity` by checking just one bit."
              },
              {
                question: "Why should you use immutable classes like String or Integer as HashMap keys?",
                answer: "If a key object changes after you `put()` it into the map, its `hashCode()` changes too. When you later call `get(key)` or `remove(key)`, the map calculates the new hash, looks in the wrong bucket, and never finds the entry—causing a silent bug and memory leak."
              }
            ],
            usedInProduction: "Used everywhere inside Java backend apps: caching request lookups in memory, mapping HTTP headers and JSON fields (Jackson), and storing bean metadata inside Spring during startup.",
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
            quickAnswer: "When two keys land in the same bucket, `HashMap` chains them together in a linked list. If a single bucket grows to 8 entries and the table has at least 64 slots, Java converts that bucket into a balanced Red-Black Tree so lookups stay fast (`O(log n)` instead of `O(n)`).",
            mentalModel: "Imagine a supermarket with checkout lanes. A few shoppers in one lane move fine in a line (a linked list). When 8 shoppers jam one lane in a small store, management opens twice as many lanes first (resizing). Only when the store is already large (64+ lanes) do they install an express self-checkout sorter (a Red-Black Tree) in that crowded lane.",
            whatItIs: "Here is how `HashMap` handles collisions step by step:\n\n1. **Why collisions happen:** `HashMap` turns each key's `hashCode()` into a bucket index from `0` to `capacity - 1`. Because infinitely many keys map into a finite array, two different keys can land in the same bucket—this is called a **hash collision**.\n\n2. **Phase 1 — Chaining in a linked list (fewer than 8 entries):**\n   • Suppose `\"K1\"` and `\"K2\"` both map to bucket `5`. Java places `\"K1\"` at `table[5]`, and links `\"K2\"` onto `\"K1\"`'s `next` pointer (appending at the tail in Java 8+).\n   • When calling `get(\"K2\")`, Java jumps to bucket `5` and checks each node using `hash` and `equals()` until it finds `\"K2\"`.\n\n3. **Phase 2 — Resizing before building a tree (table capacity below 64):**\n   • Suppose bucket `5` reaches `8` entries while the table only has `16` or `32` buckets.\n   • Instead of immediately building a tree, `HashMap` **doubles the table size** (`resize()`). Spreading entries across twice as many buckets usually breaks up the pileup without extra tree memory.\n\n4. **Phase 3 — Treeification (8+ entries and capacity at least 64):**\n   • If a bucket hits **`8` entries** (`TREEIFY_THRESHOLD`) and the table already has **`64` or more buckets** (`MIN_TREEIFY_CAPACITY`), Java converts that bucket from `Node` entries into `TreeNode` entries arranged as a **Red-Black Tree** (a self-balancing binary search tree).\n   • Worst-case lookup inside that crowded bucket drops from `O(n)` linear scanning to **`O(log n)`**.\n\n5. **Phase 4 — Shrinking back to a list (6 or fewer entries):**\n   • During removals or resizing, if a tree bucket drops to **`6` entries** (`UNTREEIFY_THRESHOLD`) or fewer, Java converts it back into a simple linked list to save memory.",
            whyItExists: "Without treeification, a poor `hashCode()` implementation or a malicious HashDoS attack (sending thousands of HTTP keys designed to hit the same bucket) turns `HashMap` lookups into slow `O(n)` linked-list scans that can freeze a web server's CPU.",
            internalWorking: "1. **How nodes stay sorted inside a tree bucket:** A Red-Black Tree needs a total order between keys. `HashMap` first checks if keys implement `Comparable` and calls `compareTo()`. If they do not (or `compareTo()` returns `0` for unequal keys), Java breaks ties consistently using class names and `System.identityHashCode()`.\n2. **Why `8` and `6` have a gap:** Under normal random hashing (Poisson distribution), the chance of 8 keys hitting the same bucket is less than 1 in 10 million. Leaving a 2-node buffer between `8` (treeify) and `6` (untreeify) prevents repeatedly converting back and forth if code adds and removes an 8th entry in a loop.",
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
              explanation: "Implementing `Comparable` lets the Red-Black Tree compare colliding keys directly instead of falling back to class-name checks and `System.identityHashCode()`."
            },
            tradeoffs: "• **Advantage — Predictable worst-case speed:** Guarantees `O(log n)` lookups even under severe hash collisions or HashDoS payloads.\n• **Limitation — Double memory per node:** Each `TreeNode` stores extra parent, left, right, and color fields (roughly 2x the size of a normal `Node`), which is why Java waits until 8 colliding entries and 64 buckets before converting.",
            importantTakeaways: [
              "Treeification only happens when a bucket reaches `8` entries AND the table capacity is at least `64`; otherwise, `HashMap` resizes first.",
              "A tree bucket converts back to a linked list when it shrinks to `6` entries (`UNTREEIFY_THRESHOLD`), avoiding thrashing at the boundary.",
              "Implementing `Comparable` on custom keys gives `HashMap` a fast tie-breaker if collisions ever trigger treeification."
            ],
            followUpQuestions: [
              {
                question: "Why is TREEIFY_THRESHOLD 8 and UNTREEIFY_THRESHOLD 6 instead of 7?",
                answer: "The 2-node buffer prevents constant conversions between linked list and Red-Black Tree if code repeatedly inserts an 8th entry and removes it back to 7 in a tight loop."
              },
              {
                question: "Why must a bucket pass BOTH `size >= 8` AND `table.length >= 64` before Java converts a LinkedList to a Red-Black Tree?",
                answer: "When a `HashMap` is still small (`capacity < 64`), collisions mostly happen because there are too few buckets. Doubling the array spreads keys out cleanly while avoiding the extra memory cost of `TreeNode` objects."
              }
            ],
            usedInProduction: "Protects web servers like Tomcat, Netty, and Spring MVC when parsing untrusted HTTP query parameters and headers into maps.",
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
            quickAnswer: "Use `HashMap` in single-threaded code and `ConcurrentHashMap` whenever multiple threads read and write to the same map. In Java 8+, `ConcurrentHashMap` allows completely lock-free reads and locks only the specific bucket being modified on writes.",
            mentalModel: "`Collections.synchronizedMap` puts one padlock on the entire library door, forcing readers and writers to enter one at a time. `ConcurrentHashMap` lets unlimited readers browse every aisle at once and only locks the single shelf (bucket) a writer is currently updating.",
            whatItIs: "Here is how `ConcurrentHashMap` achieves thread safety without bottlenecking your application:\n\n1. **Lock-free reads (`get()`):**\n   • Every `Node` stores its `val` and `next` reference as `volatile` (meaning updates written by one thread become immediately visible to other threads).\n   • Because reading never acquires a lock, thousands of threads can call `get()` in parallel at full speed.\n\n2. **Fine-grained writes (`put()`):**\n   • **Empty bucket:** If `table[index]` is `null`, Java inserts the new node using a lock-free CPU instruction called **CAS (Compare-And-Swap)**—an atomic hardware check-and-set.\n   • **Occupied bucket:** If another entry already sits in that bucket, Java acquires `synchronized (firstNode)` on **only that bucket's head node**. Threads writing to other buckets do not wait.\n\n3. **Why `null` keys and values are forbidden:**\n   • In a single-threaded `HashMap`, you can call `containsKey(k)` after `get(k)` returns `null` to tell if the key was missing or mapped to `null`.\n   • In concurrent code, another thread could modify the map between those two calls, so `ConcurrentHashMap` throws a `NullPointerException` for any `null` key or value to avoid ambiguity.\n\n4. **Safe compound updates and iteration:**\n   • Checking `if (!map.containsKey(k)) map.put(k, v)` is still a race condition in `ConcurrentHashMap` because two threads can pass the check together. Always use atomic methods like `computeIfAbsent()`, `putIfAbsent()`, or `merge()`.\n   • Iterators are **weakly consistent**: they never throw `ConcurrentModificationException` if another thread modifies the map while you loop.",
            whyItExists: "Sharing a plain `HashMap` across threads causes lost updates, stale reads, or corrupted internal buckets, while `Collections.synchronizedMap` forces every thread to wait behind one global lock.",
            internalWorking: "1. **Java 7 vs Java 8+ architecture:** Java 7 divided the map into 16 fixed `Segment` locks (each extending `ReentrantLock`), capping write concurrency at 16 threads. Java 8 removed `Segment` wrappers and moved synchronization directly onto the first `Node` of each bucket, scaling parallelism as the table grows.\n2. **Distributed size counting (`CounterCell[]`):** Tracking exact size in one shared `volatile int` would create heavy CPU contention on every write. Instead, `ConcurrentHashMap` uses striped counters (`baseCount` plus an array of `CounterCell` slots, similar to `LongAdder`) so `size()` and `mappingCount()` scale cleanly across cores.\n3. **Cooperative multi-threaded resizing:** When the table needs to double in size, threads encountering a `ForwardingNode` marker help transfer buckets in parallel rather than pausing all writers behind a single thread.",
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
              explanation: "Using `computeIfAbsent` with `LongAdder` creates the counter atomically once and lets multiple threads increment it without blocking each other."
            },
            tradeoffs: "• **Advantage — High concurrent throughput:** Lock-free reads and per-bucket write locks let many threads operate in parallel without a global bottleneck.\n• **Limitation — `computeIfAbsent` reentrancy trap:** Never insert or update a *different* key in the same `ConcurrentHashMap` inside a `computeIfAbsent()` lambda—Java 9+ throws `IllegalStateException` (or risks deadlock if two keys hash to the same bucket).\n• **Limitation — Approximate `size()`:** Under active concurrent writes, `size()` and `mappingCount()` reflect a near-exact estimate rather than a frozen global snapshot.",
            importantTakeaways: [
              "`ConcurrentHashMap` uses `volatile` reads (zero locks) and CAS + per-bucket `synchronized` head locks for writes.",
              "Never insert `null` keys or values, and never use check-then-act (`containsKey` + `put`)—use `computeIfAbsent()` or `merge()` instead.",
              "Iterators are weakly consistent and never throw `ConcurrentModificationException`."
            ],
            followUpQuestions: [
              {
                question: "Why did Java 8 replace Segment locking (Java 7) in ConcurrentHashMap?",
                answer: "Java 7 fixed concurrency to 16 `Segment` locks regardless of table size. Java 8 locks individual bucket heads (`N` buckets allow up to `N` parallel locks) and uses lock-free CAS on empty buckets, cutting memory overhead and scaling with table growth."
              },
              {
                question: "Why does `ConcurrentHashMap` forbid `null` keys and `null` values whereas `HashMap` allows them?",
                answer: "In concurrent maps, returning `null` from `map.get(k)` would be ambiguous (`key absent` vs `key mapped to null`), because `containsKey` and `get` cannot run atomically together across threads."
              }
            ],
            usedInProduction: "In-memory token caches, rate-limiter buckets, Spring singleton bean registries, and real-time API metrics aggregators.",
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
            quickAnswer: "`HashSet` does not build its own hash table—it wraps a `HashMap` internally, storing each element as a map key paired with a single shared dummy object (`PRESENT`). Use `HashSet` for `O(1)` uniqueness, `LinkedHashSet` to preserve insertion order, and `TreeSet` for sorted elements (`O(log n)`).",
            mentalModel: "`HashSet` is a `HashMap` wearing a different jacket. It writes your element into the Map's unique Key column and puts the exact same placeholder sticker (`PRESENT`) in every Value box so duplicates are automatically rejected.",
            whatItIs: "All three `Set` implementations reuse Java's `Map` classes under the hood:\n\n1. **How `HashSet` works (`O(1)` average):**\n   • Internally, `HashSet` holds a `HashMap<E, Object>` and one shared constant `private static final Object PRESENT = new Object();`.\n   • When you call `set.add(\"Java\")`, it runs `return map.put(\"Java\", PRESENT) == null;`.\n   • If `\"Java\"` was not already in the map, `put()` returns `null` (so `add()` returns `true`). If `\"Java\"` was already present, `put()` returns the old `PRESENT` reference (so `add()` returns `false`).\n   • Uniqueness relies on `hashCode()` and `equals()`, and iteration order is not guaranteed.\n\n2. **How `LinkedHashSet` works (`O(1)` average, ordered):**\n   • `LinkedHashSet` extends `HashSet` and calls a special package-private constructor that creates a **`LinkedHashMap`** instead of a `HashMap`.\n   • Because `LinkedHashMap` threads a doubly-linked list through all keys, `LinkedHashSet` preserves exact insertion order while keeping `O(1)` lookup speed.\n\n3. **How `TreeSet` works (`O(log n)` sorted):**\n   • `TreeSet` wraps a **`TreeMap`** (a balanced Red-Black Tree) and stores elements in sorted order using `Comparable` or a custom `Comparator`.\n   • It does not allow `null` elements under natural ordering because comparing `null` throws a `NullPointerException`.",
            whyItExists: "Wrapping `HashMap`, `LinkedHashMap`, and `TreeMap` lets the JDK provide fast, battle-tested `Set` implementations without duplicating hashing, resizing, or Red-Black Tree balancing logic.",
            internalWorking: "1. **Why `PRESENT` cannot be `null`:** `HashMap.put(k, v)` returns the previous value—or `null` if the key is new. Using a non-null `PRESENT` sentinel lets `add(e)` distinguish a brand-new element (`put` returns `null`) from a duplicate element (`put` returns `PRESENT`).\n2. **Equality check difference:** `HashSet` and `LinkedHashSet` detect duplicates using `hashCode()` and `equals()`. `TreeSet` ignores both and uses `compareTo() == 0` (or `Comparator.compare() == 0`) instead.",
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
            tradeoffs: "• **Advantage — Right tool per guarantee:** `HashSet` gives fastest lookups, `LinkedHashSet` adds predictable insertion order, and `TreeSet` gives sorted range queries (`subSet`, `ceiling`, `floor`).\n• **Limitation — `TreeSet` equality trap:** `TreeSet` checks duplicates using `compareTo() == 0`, not `equals()`. If your `Comparator` is inconsistent with `equals()` (like `BigDecimal(\"1.0\")` vs `\"1.00\"`), `TreeSet` silently treats distinct objects as duplicates.\n• **Limitation — Wrapper memory:** Because each `HashSet` entry creates a `HashMap.Node` with a `value` reference (`PRESENT`), it uses slightly more memory than a raw array.",
            importantTakeaways: [
              "`HashSet` wraps `HashMap`, `LinkedHashSet` wraps `LinkedHashMap`, and `TreeSet` wraps `TreeMap`.",
              "Every `HashSet` value points to a single shared `PRESENT` dummy object so `put()` returning `null` reliably means 'newly added'.",
              "`HashSet`/`LinkedHashSet` rely on `hashCode()` + `equals()`, whereas `TreeSet` relies on `compareTo()` / `compare()`."
            ],
            followUpQuestions: [
              {
                question: "Why does `HashSet` allocate a single static `PRESENT` object instead of using `null` as the HashMap value?",
                answer: "`map.put(key, val)` returns `null` when inserting a brand-new key and returns the previous value when the key already exists. If the stored value were `null`, `add()` could not tell from a `null` return whether the key was new or already present."
              },
              {
                question: "What breaks when adding a mutable domain object into a `HashSet` and mutating a `hashCode()` field afterward?",
                answer: "The element stays trapped in its old hash bucket while `.contains(obj)` and `.remove(obj)` compute the new hash bucket and miss it completely—creating a silent memory leak. Always use immutable fields in `hashCode()` and `equals()`."
              }
            ],
            usedInProduction: "Deduplicating tags (`HashSet`), preserving unique ordered user permissions (`LinkedHashSet`), and querying sorted leaderboards or time windows (`TreeSet.subSet()`).",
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
            quickAnswer: "`LinkedHashMap` extends `HashMap` by threading a doubly-linked list (`before` and `after` pointers) through every entry to track order. When constructed with `accessOrder = true`, every `get()` or `put()` moves that entry to the tail, letting you build an `O(1)` LRU Cache by overriding `removeEldestEntry()`.",
            mentalModel: "A regular `HashMap` is a cabinet of fast-access folders with no order between them. `LinkedHashMap` threads a ribbon (`head <-> ... <-> tail`) through every folder so you always know which is oldest and newest. In LRU mode, touching any folder pulls it to the back of the ribbon, leaving the least recently used folder right at the front ready to evict.",
            whatItIs: "Here is how `LinkedHashMap` combines fast hashing with predictable order:\n\n1. **Hybrid data structure:**\n   • `LinkedHashMap` keeps `HashMap`'s bucket array (`table[]`) for `O(1)` key lookup, and upgrades each node to `LinkedHashMap.Entry` by adding two extra pointers: `before` and `after`.\n   • Those pointers form one global doubly-linked list from `head` (eldest entry) to `tail` (newest entry).\n\n2. **Two ordering modes:**\n   • **Insertion order (`accessOrder = false`, default):** Entries stay in the exact order they were first inserted. Updating an existing key's value does not move it.\n   • **Access order (`accessOrder = true`, LRU mode):** Calling `get(key)` or `put(key, val)` relinks that node to the `tail` in `O(1)` time, marking it as most recently used.\n\n3. **Building an `O(1)` LRU Cache:**\n   • After every `put()`, `LinkedHashMap` calls `removeEldestEntry(Map.Entry<K, V> eldest)`, passing the `head` node.\n   • By subclassing `LinkedHashMap` and returning `size() > maxCapacity`, the oldest untouched entry is automatically removed from both the linked list and the hash table in `O(1)` time.\n\n4. **Trace example (capacity = 2):**\n   • `put(\"A\", 1)` -> list: `[A]`; `put(\"B\", 2)` -> list: `[A, B]`.\n   • `get(\"A\")` -> promotes `A` to tail -> list: `[B, A]`.\n   • `put(\"C\", 3)` -> size becomes `3 > 2`, so `removeEldestEntry` evicts `B` -> list: `[A, C]`.",
            whyItExists: "A plain `HashMap` cannot tell which entry was added or used first, while scanning a list to find the oldest cache item takes `O(n)` time. `LinkedHashMap` solves both `O(1)` lookup and `O(1)` eviction order cleanly.",
            internalWorking: "1. **Node inheritance:** `LinkedHashMap.Entry<K,V>` extends `HashMap.Node<K,V>` with `Entry<K,V> before, after` pointers, so `HashMap` bucket lookups and treeification keep working unchanged.\n2. **Hook callbacks in `HashMap`:** `HashMap` defines empty template methods (`afterNodeAccess`, `afterNodeInsertion`, `afterNodeRemoval`). `LinkedHashMap` overrides them to unlink/relink `head` and `tail` pointers in `O(1)` without duplicating `HashMap.put()`.",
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
              explanation: "Passing `accessOrder = true` enables automatic promotion to the tail on every `get()` and `put()`, while `removeEldestEntry()` evicts the least recently used entry once `size()` exceeds `maxCapacity`."
            },
            tradeoffs: "• **Advantage — Simple `O(1)` ordering and eviction:** Gives deterministic iteration order and a clean 10-line LRU cache without managing custom linked-list pointers.\n• **Limitation — Not thread-safe, even on reads:** When `accessOrder = true`, even `get()` mutates `before`/`after` pointers! Wrapping it in `Collections.synchronizedMap()` forces every read to acquire a global lock, so multi-threaded services should use **Caffeine** instead.\n• **Limitation — Extra memory:** Each entry stores two additional references (`before` and `after`) compared to `HashMap`.",
            importantTakeaways: [
              "`LinkedHashMap` combines `HashMap` buckets (`O(1)` lookup) with a doubly-linked list (`O(1)` order tracking).",
              "Set `accessOrder = true` and override `removeEldestEntry()` (`size() > maxCapacity`) to implement an `O(1)` LRU cache.",
              "Even `get()` modifies internal links in LRU mode, so never share it across threads without synchronization—use Caffeine in production."
            ],
            followUpQuestions: [
              {
                question: "Why is `Collections.synchronizedMap(new LruCache())` slow for read-heavy LRU caches?",
                answer: "When `accessOrder = true`, every `get()` mutates the internal doubly-linked list to move the node to the tail, forcing every single read to acquire an exclusive lock across the entire map."
              },
              {
                question: "How do you override `removeEldestEntry()` cleanly to implement a bounded LRU Cache in LinkedHashMap?",
                answer: "Call `super(maxCapacity, 0.75f, true)` to enable access order, and return `size() > maxCapacity` inside `protected boolean removeEldestEntry(Map.Entry<K, V> eldest)`."
              }
            ],
            usedInProduction: "Single-threaded parser caches, Jackson JSON property maps that preserve field order, and small bounded in-memory lookup caches (with Caffeine used for concurrent workloads).",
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
            quickAnswer: "Fail-Fast iterators (`ArrayList`, `HashMap`) track structural edits with a `modCount` counter and immediately throw `ConcurrentModificationException` if the collection changes mid-loop. Fail-Safe (or weakly consistent) iterators (`ConcurrentHashMap`, `CopyOnWriteArrayList`) work over a snapshot or volatile nodes and never throw that exception.",
            mentalModel: "A Fail-Fast iterator is like a tripwire across a museum hallway: if anyone adds or removes a painting while you are walking through, the alarm goes off right away. A Fail-Safe iterator either hands you a photo of the gallery taken at the entrance (snapshot) or lets you walk safely while staff update other aisles.",
            whatItIs: "Here is how both iterator designs behave when a collection is modified during a loop:\n\n1. **How Fail-Fast works (`modCount` vs `expectedModCount`):**\n   • Collections like `ArrayList` and `HashMap` maintain an integer `modCount` that increments on every structural change (adding, removing, or clearing elements).\n   • When you start a `for-each` loop or call `iterator()`, the iterator copies `expectedModCount = modCount`.\n   • On each `next()` call, it checks `if (modCount != expectedModCount)`. If you call `list.remove(x)` directly inside the loop, `modCount` changes while `expectedModCount` does not—throwing `ConcurrentModificationException` even on a single thread.\n\n2. **How to remove elements safely while iterating:**\n   • Call `iterator.remove()`, which removes the element and updates `expectedModCount` to stay in sync.\n   • Better yet, use `collection.removeIf(predicate)` (Java 8+), which removes matching elements cleanly in one pass.\n\n3. **How Fail-Safe / Weakly Consistent iterators work:**\n   • **Snapshot (`CopyOnWriteArrayList`):** On every write, the collection copies its backing array into a new immutable array. Active iterators continue reading the original snapshot array uninterrupted.\n   • **Weakly Consistent (`ConcurrentHashMap`):** Iterators traverse live `volatile` bucket nodes safely without locking or throwing `ConcurrentModificationException`, and may or may not show concurrent updates made after iteration began.",
            whyItExists: "Modifying a standard collection during a loop can skip elements or read out-of-bounds indexes silently. Fail-Fast iterators catch those bugs immediately, while weakly consistent and snapshot iterators let multi-threaded code iterate safely without crashing.",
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
              explanation: "Using `list.removeIf()` filters out matching elements in a single linear pass on `ArrayList` (`O(n)` instead of `O(n^2)` repeated element shifts)."
            },
            tradeoffs: "• **Fail-Fast advantage:** Catches loop modification bugs early with zero extra memory.\n• **Fail-Fast limitation:** Its `modCount` check is best-effort (not `volatile`), so do not rely on it for thread-safety guarantees.\n• **Snapshot (`CopyOnWriteArrayList`) pitfall:** Every `.add()` or `.remove()` copies the entire backing array, making frequent writes very expensive—use it only when reads vastly outnumber writes (such as listener registries).",
            importantTakeaways: [
              "Fail-Fast throws `ConcurrentModificationException` whenever `modCount != expectedModCount`, even in single-threaded loops.",
              "Use `collection.removeIf(...)` or `iterator.remove()`—never call `list.remove()` directly inside a `for-each` loop.",
              "Prefer calling `ConcurrentHashMap` iterators 'weakly consistent' rather than strictly 'fail-safe', because they traverse live volatile nodes rather than a full copy."
            ],
            followUpQuestions: [
              {
                question: "Does modifying a value (`list.set(i, newVal)`) in an ArrayList throw ConcurrentModificationException during iteration?",
                answer: "No. Replacing an element with `list.set()` or updating an existing key's value in a `HashMap` does not change collection structure or size, so `modCount` does not increment."
              },
              {
                question: "Why does `Collections.synchronizedList(list)` still fail with `ConcurrentModificationException` during iteration without manual external locking?",
                answer: "Individual `.get()` and `.add()` calls lock separately, but an `Iterator` spans multiple `hasNext()` and `next()` steps without holding the lock—so you must wrap the entire loop in `synchronized (syncList)`."
              }
            ],
            usedInProduction: "Spring `ApplicationListener` registries use `CopyOnWriteArraySet` for safe event broadcasting, while service cleanup code relies on `Collection.removeIf()`.",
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
            quickAnswer: "Use `ArrayList` for almost every list in Java because its contiguous array gives `O(1)` indexed lookups, low memory overhead, and fast CPU caching. `LinkedList` allocates a separate `Node` object per element and chases pointers across memory, making it slower in practice—use `ArrayDeque` for queues and stacks instead.",
            mentalModel: "`ArrayList` is like a row of stadium seats side by side: you can jump straight to seat 42, and the CPU loads neighboring seats into its fast cache automatically. `LinkedList` is a scavenger hunt across separate houses: reaching item 42 means following 41 scattered address clues across memory.",
            whatItIs: "Here is why `ArrayList` and `ArrayDeque` outperform `LinkedList` in real code:\n\n1. **How they store elements in memory:**\n   • `ArrayList` keeps elements side by side inside one resizable `Object[]` array (lazily initialized to `10` slots on the first `add()`, then growing by `1.5x` when full).\n   • `LinkedList` wraps every single element in a doubly-linked `Node(prev, item, next)` object scattered across the heap (~24 extra bytes per element).\n\n2. **Indexed lookup speed (`get(index)`):**\n   • `ArrayList` jumps straight to `elementData[index]` in **`O(1)`** time.\n   • `LinkedList` must walk node by node from the head or tail, taking **`O(n)`** time.\n\n3. **Why middle inserts rarely favor `LinkedList`:**\n   • Although relinking pointers once you have the node is `O(1)`, reaching index `i` still costs `O(n)` traversal.\n   • Meanwhile, `ArrayList` shifts elements using `System.arraycopy()`, which executes fast contiguous CPU memory copies that usually beat `LinkedList` pointer chasing.\n\n4. **Queues and stacks (`ArrayDeque`):**\n   • Never pick `LinkedList` just because you need FIFO `offer()`/`poll()` or LIFO `push()`/`pop()`. `ArrayDeque` uses a circular array with `O(1)` head/tail operations and zero per-node allocations.",
            whyItExists: "Modern CPUs fetch memory in contiguous 64-byte cache lines rather than one field at a time. `ArrayList` and `ArrayDeque` keep data contiguous for fast CPU caching and minimal garbage collection, whereas `LinkedList` triggers frequent cache misses and extra heap allocations.",
            codeDemo: {
              language: "java",
              code: "// 1. Default for 99% of lists (pre-size when count known):\nList<String> orders = new ArrayList<>(100);\norders.add(\"Order-1\");\nString first = orders.get(0); // O(1)\n\n// 2. FIFO Queue or Stack? Always prefer ArrayDeque over LinkedList:\nDeque<String> queue = new ArrayDeque<>();\nqueue.offerLast(\"Task-A\");\nString next = queue.pollFirst(); // O(1) zero Node allocations!",
              explanation: "Pre-sizing `ArrayList` avoids resize copies when the count is known, and `ArrayDeque` replaces `LinkedList` for fast queue or stack operations without allocating wrapper nodes."
            },
            tradeoffs: "• **`ArrayList` advantage & limitation:** Fast `O(1)` reads, low memory, and great CPU cache locality; inserting at the front (`add(0, x)`) shifts elements in `O(n)` time, and resizing copies the array.\n• **`LinkedList` advantage & limitation:** Fast `O(1)` insert/delete if you already hold a `ListIterator` position or mutate both ends, but suffers `O(n)` indexed reads, poor cache locality, and 3–5x higher memory overhead.",
            importantTakeaways: [
              "Default to `ArrayList` for lists and `ArrayDeque` for queues or stacks—avoid `LinkedList` unless you specifically need `ListIterator` middle removals or `null` queue elements.",
              "Pre-size `new ArrayList<>(expectedSize)` when you know the batch size to prevent repeated `1.5x` array copies.",
              "`LinkedList.get(i)` inside a `for` loop turns a simple iteration into `O(n^2)` time."
            ],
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
                question: "How much does ArrayList grow when full, and what is its initial allocation?",
                answer: "Calling `new ArrayList<>()` starts with a shared empty array. The first `add()` allocates `10` slots, and each resize grows capacity by `1.5x` (`oldCapacity + (oldCapacity >> 1)`)."
              },
              {
                question: "Why is `ArrayList` faster than `LinkedList` even for many middle inserts/deletes on modern CPUs?",
                answer: "`ArrayList` stores elements contiguously in one `Object[]` array so `System.arraycopy()` uses fast CPU block-copy instructions, whereas `LinkedList` scatters `Node` objects across the heap and causes constant CPU cache misses during traversal."
              }
            ],
            usedInProduction: "Latency-sensitive Java microservices and data pipelines standardize on `ArrayList` for lists and `ArrayDeque` for queues, stacks, and BFS traversals.",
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
            quickAnswer: "`Comparable<T>` is implemented inside a class (`compareTo(T other)`) to define its single natural sort order, such as sorting numbers or names alphabetically. `Comparator<T>` is a separate sorting rule (`compare(T a, T b)`) that lets you define multiple custom sort orders without changing the class.",
            mentalModel: "`Comparable` is like an ID number stamped on an athlete's passport—there is one built-in default order. `Comparator` is a race referee who can rank those same athletes by sprint time today and by weight class tomorrow without rewriting their passports.",
            whatItIs: "Here is how `Comparable` and `Comparator` work and when to pick each:\n\n1. **`Comparable<T>` (`java.lang`) — Natural ordering:**\n   • Your domain class implements `Comparable<T>` and overrides `compareTo(T other)`.\n   • Returning a negative number means `this < other`, `0` means equal in order, and positive means `this > other`.\n   • Because a class can only implement `compareTo()` once, it gives you **one** default order (used automatically by `Collections.sort(list)` and `new TreeSet<>()`).\n\n2. **`Comparator<T>` (`java.util`) — Custom external strategies:**\n   • `Comparator` is a `@FunctionalInterface` with `compare(T a, T b)`.\n   • You pass it externally (`staff.sort(bySalary)` or `new TreeSet<>(byName)`), allowing unlimited sort orders and sorting of third-party classes you cannot edit.\n\n3. **Fluent chaining in Java 8+:**\n   • Instead of verbose anonymous classes, chain helpers like `Comparator.comparing(Employee::salary).reversed().thenComparing(Employee::name)` and `Comparator.nullsLast(...)`.\n\n4. **Watch out for integer subtraction overflow:**\n   • Never write `return a.id - b.id;`. If `a.id` is negative and `b.id` is very large, subtraction overflows and flips the sort sign—always use `Integer.compare(a.id, b.id)`.",
            whyItExists: "Entities often have one natural order (like an ID or date), while screens and APIs need to sort the same objects by price, rating, or name dynamically. Separating `Comparable` from `Comparator` supports both cleanly.",
            codeDemo: {
              language: "java",
              code: "record Employee(int id, String name, double salary) implements Comparable<Employee> {\n    @Override public int compareTo(Employee o) {\n        return Integer.compare(this.id, o.id); // Natural order (safe from overflow!)\n    }\n}\n\nList<Employee> staff = new ArrayList<>(List.of(\n    new Employee(2, \"Bob\", 120_000), new Employee(1, \"Alice\", 95_000)\n));\nCollections.sort(staff); // Uses Comparable -> id order\n\n// Multi-column Comparator using Java 8 helpers:\nstaff.sort(Comparator.comparingDouble(Employee::salary).reversed()\n    .thenComparing(Employee::name));",
              explanation: "Defines a safe overflow-free natural order on `Employee` using `Comparable`, then sorts dynamically by salary descending and name ascending using Java 8 `Comparator` builders."
            },
            tradeoffs: "• **`Comparable` advantage & limitation:** Clean and automatic for classes with one obvious order (`String`, `LocalDate`), but rigid when you need multiple sort views.\n• **`Comparator` advantage & limitation:** Supports unlimited custom rules, null-handling, and third-party classes, though callers must remember to pass the comparator explicitly.",
            importantTakeaways: [
              "`Comparable` (`compareTo`) lives inside the class for one natural order; `Comparator` (`compare`) lives outside for unlimited custom orders.",
              "Always use `Integer.compare(a, b)` or `Comparator.comparingInt(...)`—never `a - b`, which overflows on large negative/positive values.",
              "Keep `compareTo()` consistent with `equals()` if objects will be stored in `TreeSet` or `TreeMap`."
            ],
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
                question: "What happens if compareTo() returns 0 even when equals() returns false inside a TreeSet?",
                answer: "`TreeSet` and `TreeMap` use `compareTo()` (or `compare()`) rather than `equals()` to detect duplicates, so adding the second object silently treats it as already present and skips it."
              },
              {
                question: "What subtle bug strikes `Comparator` if someone writes `(a, b) -> a.score - b.score`?",
                answer: "Integer subtraction overflows when `a.score` and `b.score` are far apart (such as `Integer.MIN_VALUE` and a positive number), flipping the sign and corrupting the sort. Always use `Integer.compare(a.score, b.score)` or `Comparator.comparingInt(...)`."
              }
            ],
            usedInProduction: "Dynamic Spring Data `Pageable` sorting, e-commerce product filters (price low-to-high, rating), and multi-column reporting tables.",
            relatedTopics: ["TreeSet & TreeMap", "Lambda Expressions", "equals Contract"]
          }
        }
      ]
    }
  ]
};
