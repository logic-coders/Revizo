import { Category } from "@/types";

export const collectionsInternalsCategory: Category = {
  id: "jc-collections",
  title: "Collections Internals",
  icon: "📦",
  subTopics: [
    {
      id: "hashmap-internals",
      title: "HashMap Internals",
      questions: [
        {
          id: "jc-col-1",
          question: "How does HashMap work internally in Java?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "HashMap is an array of buckets (`Node<K,V>[] table`), where each bucket is either null, a singly-linked list, or a Red-Black tree (TreeNode in Java 8+). It uses hash spreading, modulo indexing via bitwise AND (`(n - 1) & hash`), and converts lists to Red-Black trees when a bucket reaches 8 elements (TREEIFY_THRESHOLD) and total capacity is at least 64.",
            mentalModel: "Think of HashMap as a massive post office with numbered sorting bins (bucket array). When a package arrives with an address (key), the clerk computes a zip-code hash, determines the bin number, and places it there. If multiple packages land in the same bin (collision), they are chained in a line. If the line gets too long (>8), the post office organizes that bin into an indexed filing cabinet (Red-Black tree) so lookups stay fast.",
            whatItIs: "HashMap operates on hashing principles with several internal mechanisms:\n\n1. **Internal Array**: Stores entries in `transient Node<K,V>[] table`. Default initial capacity is 16 (always a power of 2).\n\n2. **Hash Function & Index Calculation**: Computes `hash = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)`. The 16-bit XOR spread ensures higher bits influence lower bits, reducing collisions. The bucket index is calculated as `i = (n - 1) & hash` (equivalent to `hash % n` when n is a power of 2, but much faster at CPU level).\n\n3. **Put Operation**: If the bucket is empty, a new `Node<K,V>` is placed. If occupied, keys are compared using `p.hash == hash && ((k = p.key) == key || (key != null && key.equals(k)))`. If equal, the value is updated. If not, it traverses the chain; if no match is found, appends a new node at the tail (Java 8 tail-insertion, avoiding Java 7's head-insertion circular loop risk).\n\n4. **Treeification**: If a bucket's linked list length reaches `TREEIFY_THRESHOLD = 8` and `table.length >= MIN_TREEIFY_CAPACITY (64)`, the chain converts to a balanced Red-Black Tree (`TreeNode<K,V>`), dropping lookup from O(n) to O(log n). If table length is < 64, it resizes instead.\n\n5. **Resizing**: When `size > threshold (capacity * loadFactor, default 16 * 0.75 = 12)`, capacity doubles (`newCap = oldCap << 1`). Because capacity is a power of two, elements either stay at `oldIndex` or move to `oldIndex + oldCap`, determined by checking `(e.hash & oldCap) == 0` without recomputing hash.",
            whyItExists: "HashMap provides near O(1) time complexity for `get()` and `put()` operations. The Java 8 Red-Black tree enhancement was introduced specifically to defend against Hash Collision Denial of Service (DoS) attacks, where malicious actors deliberately craft keys with identical hash codes to degrade HashMap operations to O(n).",
            codeDemo: {
              language: "java",
              code: "import java.util.HashMap;\nimport java.util.Map;\n\npublic class HashMapDemo {\n    public static void main(String[] args) {\n        // Default: capacity 16, load factor 0.75\n        Map<String, Integer> map = new HashMap<>();\n        \n        // Key null always maps to bucket index 0\n        map.put(null, 0);\n        \n        // Index calculation demonstration:\n        String key = \"Order-101\";\n        int h = key.hashCode();\n        int hash = h ^ (h >>> 16); // High-bit spreading\n        int capacity = 16;\n        int bucketIndex = (capacity - 1) & hash; // Bitwise AND instead of modulo\n        \n        map.put(key, 999);\n        System.out.println(\"Hash: \" + hash + \" -> Bucket: \" + bucketIndex);\n        System.out.println(\"Retrieved: \" + map.get(key));\n    }\n}",
              explanation: "Demonstrates key spreading, bitwise index calculation, and standard put/get execution. Keys mapping to index 0 include null."
            },
            tradeoffs: "Pros: Average O(1) time complexity for search, insertion, and deletion; accepts one null key and multiple null values. Cons: Not thread-safe; fail-fast iterators throw ConcurrentModificationException; memory overhead for storing Node pointers; poor hash functions degrade performance to O(log n) or O(n).",
            comparisonTable: {
              title: "HashMap Performance Across Structures",
              headers: ["Operation", "Bucket as Linked List (Uncontended)", "Bucket as Linked List (Worst Collision)", "Bucket as Red-Black Tree"],
              rows: [
                ["get(K)", "O(1)", "O(n)", "O(log n)"],
                ["put(K, V)", "O(1)", "O(n)", "O(log n)"],
                ["remove(K)", "O(1)", "O(n)", "O(log n)"],
                ["Memory per entry", "Low (Node object + 1 pointer)", "Low", "Higher (~2x Node: parent, left, right, color)"]
              ]
            },
            followUpQuestions: [
              {
                question: "Why does HashMap capacity always have to be a power of two?",
                answer: "Because when capacity (n) is a power of 2, the bitwise expression `(n - 1) & hash` is mathematically equivalent to `hash % n`, but executes in a single CPU cycle. Furthermore, `n - 1` results in all lower bits being 1 (e.g., 16 - 1 = 15 = 0b00001111), which ensures even distribution of hash values across all bucket indices without masking any bits."
              },
              {
                question: "What happens when a treeified bucket shrinks below 8 elements?",
                answer: "When removing elements or resizing causes a tree bucket's size to drop to `UNTREEIFY_THRESHOLD = 6`, the tree is converted back into a standard singly-linked list (`Node<K,V>`) to conserve memory. The gap between 8 and 6 prevents constant thrashing between tree and list under churn."
              },
              {
                question: "Why does Java 8 use tail-insertion instead of Java 7's head-insertion?",
                answer: "Java 7 inserted new elements at the head of the bucket list. When multiple threads resized the map concurrently, head-insertion could reverse the linked list order and create an infinite circular loop (pointer cycle), sending CPU utilization to 100%. Java 8 maintains insertion order by appending to the tail, eliminating circular loops during concurrent resize (though HashMap remains non-thread-safe)."
              }
            ],
            usedInProduction: "Used as the primary in-memory dictionary throughout Spring Framework (bean definition caches, reflection metadata caches) and enterprise microservices where thread-local or single-threaded caching is required.",
            relatedTopics: ["ConcurrentHashMap", "TreeMap", "hashCode and equals Contract", "Red-Black Trees"]
          }
        },
        {
          id: "jc-col-2",
          question: "HashMap vs ConcurrentHashMap — when would you use each?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Use HashMap for single-threaded or thread-confined operations where synchronization overhead is unacceptable; use ConcurrentHashMap in multi-threaded environments where concurrent reads and writes must be safe and performant without locking the entire table.",
            mentalModel: "HashMap is a shared office whiteboard with no marker rules — two people writing at once will overwrite or erase each other's notes. ConcurrentHashMap is an office with individual locked mailboxes: person A can read box 1 while person B inserts into box 5, and locking only happens on the specific mailbox receiving mail.",
            whatItIs: "ConcurrentHashMap provides high-concurrency access through specific structural designs:\n\n1. **Locking Mechanism (Java 8+)**: Unlike Java 7's 16 ReentrantLock segments, Java 8+ uses fine-grained bucket-level synchronization. For unpopulated buckets, it uses lock-free CAS (`Unsafe.compareAndSwapObject` / `VarHandle`). For populated buckets, it synchronizes strictly on the bucket's head node (`synchronized(f)`).\n\n2. **Read Performance**: `get()` operations are non-blocking and lock-free because Node value and next pointers are declared `volatile` (`volatile V val`, `volatile Node<K,V> next`), guaranteeing immediate visibility.\n\n3. **Null Constraints**: HashMap permits one null key and multiple null values. ConcurrentHashMap strictly rejects null keys and null values (throws `NullPointerException`) because null creates ambiguity in concurrent contexts: `map.get(key) == null` cannot distinguish whether the key is missing or mapped to null.\n\n4. **Iterator Consistency**: HashMap iterators are fail-fast and throw `ConcurrentModificationException` on concurrent modification. ConcurrentHashMap iterators are weakly consistent: they never throw CME and reflect the map's state at or after iterator creation.\n\n5. **Atomic Methods**: ConcurrentHashMap provides atomic methods like `computeIfAbsent()`, `putIfAbsent()`, `merge()`, which prevent race conditions during read-modify-write patterns.",
            whyItExists: "Collections.synchronizedMap(map) locks the entire map on every operation, creating a severe bottleneck under concurrent loads. ConcurrentHashMap enables multiple threads to read concurrently without locking and write concurrently to different buckets, maximizing multi-core CPU throughput.",
            codeDemo: {
              language: "java",
              code: "import java.util.concurrent.ConcurrentHashMap;\nimport java.util.concurrent.atomic.LongAdder;\n\npublic class ConcurrencyDemo {\n    public static void main(String[] args) {\n        ConcurrentHashMap<String, LongAdder> wordCounts = new ConcurrentHashMap<>();\n        \n        String word = \"microservice\";\n        \n        // Atomic computeIfAbsent: prevents duplicate instantiation under race condition\n        wordCounts.computeIfAbsent(word, k -> new LongAdder()).increment();\n        \n        // ConcurrentHashMap forbids null keys and values\n        try {\n            wordCounts.put(null, new LongAdder());\n        } catch (NullPointerException e) {\n            System.out.println(\"Null keys strictly forbidden in ConcurrentHashMap!\");\n        }\n    }\n}",
              explanation: "Using computeIfAbsent with LongAdder is the gold standard for high-throughput counters, avoiding synchronization bottlenecks."
            },
            tradeoffs: "HashMap: Lower memory overhead, slightly faster in single-threaded microbenchmarks, but catastrophic in multi-threaded contexts. ConcurrentHashMap: Safe across threads, scales horizontally across CPU cores, but consumes slightly more memory per node and size() calculation is approximate under concurrent writes.",
            comparisonTable: {
              title: "HashMap vs ConcurrentHashMap",
              headers: ["Feature", "HashMap", "ConcurrentHashMap (Java 8+)"],
              rows: [
                ["Thread Safety", "No", "Yes"],
                ["Locking Strategy", "None", "Lock-free CAS + synchronized on bucket head"],
                ["Null Keys / Values", "1 null key, multiple null values", "Strictly no nulls (throws NPE)"],
                ["Iterator Type", "Fail-fast (throws CME)", "Weakly consistent (safe under iteration)"],
                ["Performance Under Contention", "Data corruption / infinite loops", "High throughput across cores"]
              ]
            },
            followUpQuestions: [
              {
                question: "Why does ConcurrentHashMap not allow null keys or values?",
                answer: "In a multi-threaded map, if `map.get(key)` returns null, you cannot safely know whether the key is missing or the value is explicitly null. In HashMap you can call `containsKey(key)` to check, but in ConcurrentHashMap another thread could insert or remove the key between your `get()` and `containsKey()` calls, making the result non-deterministic."
              },
              {
                question: "How does ConcurrentHashMap.size() work in Java 8?",
                answer: "Instead of locking the map, it uses a base count and an array of `CounterCell` objects (similar to LongAdder). When multiple threads update size concurrently, they update different cells via CAS. `mappingCount()` or `size()` sums the base count and all cell values, returning an estimate if mutations are ongoing."
              }
            ],
            usedInProduction: "Widely used for in-memory session caches, rate limit counter maps, Spring Bean post-processor registries, and token verification caches in high-throughput payment gateways.",
            relatedTopics: ["Java Memory Model", "LongAdder", "ReentrantLock", "Collections.synchronizedMap"]
          }
        },
        {
          id: "jc-col-5",
          question: "How does HashMap handle hash collisions and what is treeification?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "HashMap uses separate chaining to handle collisions. In Java 8, when a collision bucket reaches 8 nodes and the table capacity is at least 64, the linked list is treeified into a Red-Black Tree. If the table capacity is less than 64, it doubles the capacity via resizing instead.",
            mentalModel: "Think of an overfilled queue at an airport check-in counter. If 3 people arrive at counter A, they queue in a single line. But if 8 people pile up and the terminal has plenty of space, the airport deploys an automated self-service triage terminal (Red-Black tree) so arriving passengers don't wait in a linear line.",
            whatItIs: "Collisions occur when two distinct keys yield the same bucket index: `(n - 1) & hashA == (n - 1) & hashB`.\n\n1. **Separate Chaining**: Initially, conflicting nodes are chained as a singly-linked list (`Node<K,V>` with a `next` reference).\n\n2. **Treeification Trigger**: When a new node is added and the bucket list length reaches `TREEIFY_THRESHOLD = 8`, HashMap inspects `table.length`:\n   - If `table.length < MIN_TREEIFY_CAPACITY (64)`, it invokes `resize()` instead of treeifying. Resizing re-distributes elements across 2x buckets, which naturally resolves the collision cluster.\n   - If `table.length >= 64`, it transforms the list into a Red-Black tree (`TreeNode<K,V>`), changing lookup cost from O(n) to O(log n).\n\n3. **Comparable Requirement**: If keys in the tree implement `Comparable<K>`, HashMap uses `compareTo()` to order nodes within the Red-Black tree. If not, it falls back to identity hash code comparisons to break ties.\n\n4. **Untreeification**: During resizing or node removal, if a tree bucket's count drops to `UNTREEIFY_THRESHOLD = 6`, it converts back to a linked list to conserve memory.",
            whyItExists: "Under uniform hash distributions, the probability of 8 collisions in a single bucket is less than 1 in 10 million (Poisson distribution: P(8) ≈ 0.0000006). Treeification is primarily an architectural defense against worst-case scenarios, such as poorly implemented `hashCode()` methods or intentional HashDoS attacks targeting REST API parameter parsing.",
            codeDemo: {
              language: "java",
              code: "import java.util.HashMap;\nimport java.util.Objects;\n\npublic class CollisionDemo {\n    // Intentionally bad hash to force all keys to bucket index 0\n    static class BadKey implements Comparable<BadKey> {\n        private final int id;\n        public BadKey(int id) { this.id = id; }\n\n        @Override\n        public int hashCode() { return 42; } // All instances collide!\n\n        @Override\n        public boolean equals(Object o) {\n            if (this == o) return true;\n            if (!(o instanceof BadKey)) return false;\n            return id == ((BadKey) o).id;\n        }\n\n        @Override\n        public int compareTo(BadKey other) {\n            return Integer.compare(this.id, other.id);\n        }\n    }\n\n    public static void main(String[] args) {\n        HashMap<BadKey, String> map = new HashMap<>();\n        // Adding 10 elements with identical hashCode\n        for (int i = 0; i < 10; i++) {\n            map.put(new BadKey(i), \"Value-\" + i);\n        }\n        // Since capacity reaches >= 64 through resizing, bucket 0 treeifies into Red-Black tree!\n        System.out.println(\"Total entries in map: \" + map.size());\n    }\n}",
              explanation: "When keys have identical hash codes, implementing Comparable allows the Red-Black tree to maintain balance without falling back to expensive tie-breaker comparisons."
            },
            tradeoffs: "Treeification preserves O(log n) guarantees under hostile or flawed hashing, but TreeNode instances occupy roughly double the heap memory of standard Node instances (storing parent, left, right, and red/black boolean).",
            followUpQuestions: [
              {
                question: "Why is TREEIFY_THRESHOLD 8 and UNTREEIFY_THRESHOLD 6?",
                answer: "The gap of 2 between 8 and 6 creates a hysteresis buffer. If both thresholds were 8 (or 7 and 8), adding and removing an entry repeatedly at the boundary would cause continuous thrashing between treeification and untreeification, burning CPU cycles."
              },
              {
                question: "What happens if keys in a treeified bucket do NOT implement Comparable?",
                answer: "HashMap attempts to find a comparable interface via reflection (`comparableClassFor(k)`). If neither key is Comparable or they are of different classes, it calls `tieBreakOrder(a, b)`, which uses `System.identityHashCode()` to consistently place elements into the tree."
              }
            ],
            usedInProduction: "Protects web servers (Tomcat, Netty) when parsing HTTP query parameters and headers into HashMaps, neutralizing hash collision attacks designed to exhaust server CPU.",
            relatedTopics: ["Red-Black Tree Balance", "Poisson Distribution in HashMaps", "HashDoS Attacks"]
          }
        }
      ]
    },
    {
      id: "arraylist-linkedlist",
      title: "ArrayList vs LinkedList",
      questions: [
        {
          id: "jc-col-3",
          question: "ArrayList vs LinkedList — which one should you use and why?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "In modern Java production systems, almost always use ArrayList. ArrayList provides O(1) random access, amortized O(1) appends, superior CPU cache locality due to contiguous memory, and minimal memory overhead. LinkedList has severe memory overhead per node and breaks CPU cache lines, making it slower even for insertions in practice.",
            mentalModel: "ArrayList is a row of adjacent theatre seats — you can jump directly to seat 42 in nanoseconds, and the CPU fetches all neighboring seats into cache at once. LinkedList is a treasure hunt with clues scattered across a mansion: to reach clue 42, you must visit clue 1 through 41, causing a cache miss at every single step.",
            whatItIs: "Comparison of core internals:\n\n1. **Data Structure**: `ArrayList` is backed by a dynamic resizable array `Object[] elementData`. `LinkedList` is a doubly-linked list where each element is wrapped in a `Node` object containing `item`, `next`, and `prev` pointers.\n\n2. **Random Access**: ArrayList implements `RandomAccess` marker interface, offering true O(1) index lookups (`elementData[index]`). LinkedList requires traversing from head or tail, costing O(n).\n\n3. **Insertion / Deletion**: In theory, LinkedList inserts at an iterator position in O(1). However, finding that position takes O(n). ArrayList insertion requires `System.arraycopy`, but modern CPU cache and memory copy instructions (SIMD/memcpy) make moving contiguous blocks of memory faster than traversing pointer chains for lists up to thousands of items.\n\n4. **Memory Footprint**: ArrayList has an array plus a small capacity buffer (1.5x expansion). LinkedList allocates an entire `Node` object (24 bytes on 64-bit JVM with compressed oops) for *every single item*, resulting in 3x to 5x higher heap usage.\n\n5. **Deque Alternative**: If you need a queue or deque (insert/remove at ends), the Java team officially recommends `ArrayDeque` over `LinkedList`.",
            whyItExists: "LinkedList was introduced in Java 1.2 when computer memory architectures were flat and CPU-memory latency gaps were narrow. Modern architectures heavily reward spatial locality: CPU caches fetch 64-byte cache lines, which fits multiple contiguous array references simultaneously.",
            codeDemo: {
              language: "java",
              code: "import java.util.ArrayList;\nimport java.util.ArrayDeque;\nimport java.util.Deque;\nimport java.util.List;\n\npublic class ListSelectionDemo {\n    public static void main(String[] args) {\n        // Default recommendation for 99% of list use cases:\n        List<String> items = new ArrayList<>(100); // Pre-size if known!\n        items.add(\"Order-1\");\n        items.add(\"Order-2\");\n        \n        // Fast indexed access:\n        String first = items.get(0); // O(1)\n        \n        // Need FIFO Queue or LIFO Stack? Use ArrayDeque, NOT LinkedList:\n        Deque<String> queue = new ArrayDeque<>();\n        queue.offerLast(\"Task-A\"); // enqueue\n        queue.offerLast(\"Task-B\");\n        String processed = queue.pollFirst(); // dequeue: O(1) without Node allocation!\n    }\n}",
              explanation: "Shows pre-sized ArrayList usage and ArrayDeque as the modern, high-performance replacement for LinkedList queues."
            },
            tradeoffs: "ArrayList: O(1) access, excellent cache locality, fast iteration, but resizing requires array copying and mid-list insertions require shifting. LinkedList: No resizing needed, O(1) prepend/append, but O(n) search, massive memory overhead, pointer indirection, and heavy GC pressure.",
            comparisonTable: {
              title: "ArrayList vs LinkedList vs ArrayDeque",
              headers: ["Attribute", "ArrayList", "LinkedList", "ArrayDeque"],
              rows: [
                ["Underlying Storage", "Dynamic Object[] array", "Doubly-linked Node<E>", "Circular Object[] array"],
                ["Random Access (get(i))", "O(1)", "O(n)", "Not supported (deque only)"],
                ["Add at End (append)", "Amortized O(1)", "O(1)", "Amortized O(1)"],
                ["Add at Beginning", "O(n) (array copy)", "O(1)", "Amortized O(1)"],
                ["CPU Cache Locality", "Outstanding", "Terrible (pointer chasing)", "Outstanding"],
                ["Memory Overhead", "Low (~capacity overhead)", "Very High (24 bytes/node)", "Low"]
              ]
            },
            followUpQuestions: [
              {
                question: "Is there any scenario where LinkedList is actually faster than ArrayList?",
                answer: "Only when repeatedly inserting or removing elements at the very beginning of a very large list (e.g., millions of elements), or when holding an active ListIterator that does continuous insertions without index lookups. However, for FIFO/LIFO operations, ArrayDeque beats LinkedList even in those scenarios."
              },
              {
                question: "How does ArrayList growth work in Java?",
                answer: "When size reaches capacity, ArrayList grows by 50% using `int newCapacity = oldCapacity + (oldCapacity >> 1)`. It then invokes `Arrays.copyOf(elementData, newCapacity)`, which delegates to native `System.arraycopy`."
              }
            ],
            usedInProduction: "High-frequency trading applications and latency-critical services (LMAX, Kafka clients) forbid LinkedList entirely due to GC pointer churn and cache misses, standardizing strictly on ArrayList and ArrayDeque.",
            relatedTopics: ["CPU Cache Lines", "ArrayDeque", "Memory Locality", "GC Allocation Churn"]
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
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Comparable defines natural ordering within the class itself via `compareTo()`, altering the class definition; Comparator defines custom, external ordering strategies via `compare()`, without modifying the target class.",
            mentalModel: "Comparable is an athlete's passport — their default nationality and age are permanently stamped inside their personal document. Comparator is a referee ranking athletes based on varied criteria for different events (one ranks by sprint speed, another by weight class) without altering their passport.",
            whatItIs: "Key technical differences:\n\n1. **Package & Signature**: `Comparable<T>` is in `java.lang` and requires implementing `int compareTo(T o)`. `Comparator<T>` is in `java.util` and requires `int compare(T o1, T o2)`.\n\n2. **Modification Scope**: Comparable requires modifying the domain class source code. Comparator allows sorting third-party or legacy classes whose code you cannot change.\n\n3. **Flexibility**: A class can implement Comparable only once (one natural order). You can create infinite Comparator implementations (e.g., sort by price, by date, by status ascending, by rating descending).\n\n4. **Java 8 Enhancements**: `Comparator` became a functional interface with powerful static and default methods: `Comparator.comparing()`, `thenComparing()`, `reversed()`, `nullsFirst()`, `nullsLast()`.\n\n5. **Equals Consistency**: The contract recommends `(x.compareTo(y) == 0) == x.equals(y)`. If violated, sorted collections like `TreeSet` or `TreeMap` may fail to store elements properly because they rely on `compareTo()` or `compare()`, not `equals()`, to determine equality.",
            whyItExists: "Separation of concerns. Natural domain ordering belongs to the entity (e.g., String alphabetical order, Integer numerical order), whereas specific sorting strategies belong to presentation or business logic layers.",
            codeDemo: {
              language: "java",
              code: "import java.util.*;\n\npublic class SortDemo {\n    // Natural ordering: by ID\n    static class Employee implements Comparable<Employee> {\n        final int id;\n        final String name;\n        final double salary;\n\n        Employee(int id, String name, double salary) {\n            this.id = id; this.name = name; this.salary = salary;\n        }\n\n        @Override\n        public int compareTo(Employee o) {\n            return Integer.compare(this.id, o.id); // Natural order\n        }\n    }\n\n    public static void main(String[] args) {\n        List<Employee> list = new ArrayList<>(Arrays.asList(\n            new Employee(102, \"Alice\", 95000),\n            new Employee(101, \"Bob\", 120000),\n            new Employee(103, \"Charlie\", 95000)\n        ));\n\n        // Natural sort using Comparable (by ID)\n        Collections.sort(list);\n\n        // Custom multi-level sort using Java 8 Comparator:\n        // Sort by Salary descending, then by Name ascending\n        Comparator<Employee> customOrder = Comparator\n            .comparingDouble((Employee e) -> e.salary).reversed()\n            .thenComparing(e -> e.name);\n\n        list.sort(customOrder);\n    }\n}",
              explanation: "Shows natural ordering with Comparable and modern fluent chaining with Java 8 Comparator methods."
            },
            tradeoffs: "Comparable: Clean default for entities with an obvious primary order, but tightly coupled and inflexible. Comparator: Decoupled, reusable, chainable via lambdas, but requires passing an external instance to sorting functions.",
            comparisonTable: {
              title: "Comparable vs Comparator Summary",
              headers: ["Criterion", "Comparable<T>", "Comparator<T>"],
              rows: [
                ["Package", "java.lang", "java.util"],
                ["Method to Implement", "int compareTo(T o)", "int compare(T o1, T o2)"],
                ["Class Modification", "Requires changing target class", "No change to target class"],
                ["Number of Sort Orders", "Exactly 1 (Natural Order)", "Unlimited custom strategies"],
                ["Sorting API Invocation", "Collections.sort(list)", "Collections.sort(list, comparator) / list.sort(comp)"]
              ]
            },
            followUpQuestions: [
              {
                question: "What happens if compareTo() is inconsistent with equals() when using TreeSet?",
                answer: "TreeSet and TreeMap use `compareTo()` (or `compare()`) instead of `equals()` to check for duplicate elements. If `a.equals(b)` is false, but `a.compareTo(b) == 0`, adding both elements to a `TreeSet` will cause the second element to be discarded as a duplicate, violating the general `Set` contract."
              },
              {
                question: "Why should you avoid `return o1.id - o2.id` in compare()?",
                answer: "Direct integer subtraction can cause integer overflow/underflow if one value is large positive and the other is negative (e.g., Integer.MAX_VALUE - (-1)). Always use `Integer.compare(o1.id, o2.id)` or `Double.compare()`."
              }
            ],
            usedInProduction: "Crucial in REST API pagination and sorting modules (Spring Data `Sort` and `Pageable`), where clients pass dynamic sorting parameters (`?sort=salary,desc&sort=name,asc`).",
            relatedTopics: ["TreeSet", "TreeMap", "Lambda Expressions", "Spring Data Sort"]
          }
        }
      ]
    }
  ]
};

