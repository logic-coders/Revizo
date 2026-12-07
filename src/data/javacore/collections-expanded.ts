import { Category, SubTopic } from "../../types";

export const collectionsArchitectureSubTopic: SubTopic = {
  id: "collections-architecture-complexity",
  title: "Collection Hierarchy, Iterable vs Collection & Time Complexity Matrix",
  questions: [
    {
      id: "java-col-9",
      question: "Explain the Java Collections Framework hierarchy, `Iterable` vs `Collection`, and why `Map` does NOT extend `Collection`.",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Fundamentals",
      answer: {
        quickAnswer:
          "`Iterable<T>` (in `java.lang`) sits at the root enabling enhanced `for-each` loops (`iterator()`, `forEach`, `spliterator()`). `Collection<E>` extends `Iterable<E>` and defines container behaviors (`size`, `add`, `remove`, `stream`), branching into **List**, **Set**, and **Queue/Deque**. `Map<K,V>` does **NOT** extend `Collection` because Maps store **key-value pairs** (`put(K, V)`), which is fundamentally incompatible with single-element `Collection.add(E)` contracts.",
        whyItExists:
          "Design clarity check: interviewers verify why `Map` provides `keySet()`, `values()`, and `entrySet()` views instead of implementing `Collection`.",
        whatItIs:
          "Structural separation between single-element containers (`Collection`) and associative dictionaries (`Map`).",
        mentalModel:
          "`Collection` is a shopping basket holding individual items (`add(item)`). `Map` is a coat-check counter pairing ticket numbers with coats (`put(ticket, coat)`). You can view all tickets (`keySet()`) or all coats (`values()`) as collections, though the counter itself isn't a basket.",
        flowDiagram: {
          title: "Java Collections Framework Core Hierarchy",
          subtitle: "Root contracts for single-element containers vs key-value associative maps",
          steps: [
            { step: 1, title: "Iterable<T> (java.lang)", desc: "iterator(), forEach(), spliterator()", icon: "🔁" },
            { step: 2, title: "Collection<E> (java.util)", desc: "Root bag contract: add, remove, size, stream()", icon: "📦", highlight: true }
          ],
          branches: {
            condition: "Branching into specialized data structure guarantees",
            options: [
              {
                label: "List / Queue / Set (Collection)",
                color: "blue",
                steps: [
                  { step: "List", title: "Ordered + Indexed + Duplicates", desc: "ArrayList, LinkedList, CopyOnWriteArrayList", icon: "📋" },
                  { step: "Set", title: "Unique Elements", desc: "HashSet, LinkedHashSet, TreeSet (SortedSet)", icon: "🎯" },
                  { step: "Queue", title: "FIFO / Priority / Double-Ended", desc: "ArrayDeque, PriorityQueue, BlockingQueue", icon: "⏳" }
                ]
              },
              {
                label: "Map<K, V> (Separate Hierarchy)",
                color: "amber",
                steps: [
                  { step: "Map", title: "Key-Value Associative Contract", desc: "HashMap, LinkedHashMap, TreeMap (NavigableMap), ConcurrentHashMap", icon: "🗺️" }
                ]
              }
            ]
          }
        },
        codeDemo: {
          language: "java",
          code: `import java.util.*;

public class HierarchyViews {
    public static void main(String[] args) {
        Map<String, Integer> scores = Map.of("Alice", 95, "Bob", 88);
        // Map bridges back into Collection views cleanly:
        Collection<Integer> scoreValues = scores.values();
        Set<Map.Entry<String, Integer>> entries = scores.entrySet();

        for (var e : entries) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
    }
}`,
          explanation:
            "`Collections` (plural utility class) differs from `Collection` (interface): `java.util.Collections` holds static helpers (`sort`, `unmodifiableList`, `synchronizedMap`)."
        },
        tradeoffs:
          "Keeping `Map` distinct prevents runtime `UnsupportedOperationException` mismatches between `add(E)` and `put(K, V)`, while `entrySet()` seamlessly turns a Map into a streamable `Set<Map.Entry<K, V>>`.",
        usedInProduction:
          "All Spring MVC model attributes, JSON objects (`Map<String, Object>`), and Stream collectors rely on `Collection` & `Map` contracts.",
        importantTakeaways: [
          "`Collection` = root interface; `Collections` = utility class with static algorithms.",
          "Prefer `Collection` or `List`/`Set`/`Map` interface variable types rather than concrete types (`List<String> list = new ArrayList<>()`)."
        ],
        followUpQuestions: [
          {
            "question": "Why did Java 21 introduce `SequencedCollection`, `SequencedSet`, and `SequencedMap`?",
            "answer": "Before Java 21 (JEP 431), getting the first/last/reversed elements required inconsistent APIs (`list.get(0)` vs `deque.getFirst()` vs `treeSet.first()` vs LinkedHashSet iteration); `SequencedCollection` unifies `getFirst()`, `getLast()`, and `reversed()` across ordered containers."
          },
          {
            "question": "Difference between `Collection` (interface) and `Collections` (utility class)?",
            "answer": "`Collection<E>` is the root interface for Lists/Sets/Queues, whereas `java.util.Collections` is a non-instantiable helper class of static methods (`sort`, `unmodifiableMap`, `emptyList`)."
          }
        ],
        relatedTopics: [
          { title: "Collection Time Complexity Comparison Matrix", id: "java-col-10" },
          { title: "How HashMap Works Internally", id: "jc-col-1" }
        ]
      }
    },
    {
      id: "java-col-10",
      question: "Give the complete Big-O Time & Space Complexity Matrix across List, Set, Queue, and Map implementations—and how to pick the right collection in interviews.",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Comparison",
      answer: {
        quickAnswer:
          "`ArrayList` & `ArrayDeque`: O(1) amortized append/index access; `LinkedList`: O(N) index access, O(1) ends; `HashSet`/`HashMap`: O(1) average lookup/insert (O(log N) worst-case bucket tree in Java 8+); `TreeSet`/`TreeMap`: O(log N) sorted operations; `PriorityQueue`: O(log N) `offer`/`poll`, O(1) `peek`, O(N) `remove(Object)`/`contains`.",
        whyItExists:
          "Choosing the wrong backing structure (e.g., `LinkedList.get(i)` inside a loop -> O(N²) or `ArrayList.contains()` -> O(N) on 1M items) causes production latency spikes.",
        whatItIs:
          "Big-O lookup, insertion, deletion, ordering, and thread-safety cheatsheet for every core `java.util` collection.",
        mentalModel:
          "Need index/speed? `ArrayList`/`ArrayDeque`. Need uniqueness/O(1) membership? `HashSet`/`HashMap`. Need insertion order? `LinkedHashMap`/`LinkedHashSet`. Need sorted ranges? `TreeMap`/`TreeSet`. Need Top-K streaming? `PriorityQueue`.",
        comparisonTable: {
          title: "Java Collections Time Complexity & Guarantees",
          headers: ["Implementation", "Lookup / Access", "Insert / Delete", "Ordering", "Thread-Safe? / Nulls"],
          rows: [
            ["ArrayList", "O(1) by index; O(N) search", "O(1) end (amortized); O(N) mid", "Insertion index", "No; Nulls allowed"],
            ["LinkedList", "O(N) by index", "O(1) head/tail (O(N) mid search)", "Insertion index", "No; Nulls allowed"],
            ["ArrayDeque", "O(1) head/tail (no index API)", "O(1) amortized head & tail", "FIFO / LIFO", "No; Nulls FORBIDDEN"],
            ["PriorityQueue", "O(1) peek; O(N) contains", "O(log N) offer/poll; O(N) remove(obj)", "Heap partial order", "No; Nulls FORBIDDEN"],
            ["HashSet / HashMap", "O(1) avg (O(log N) tree bucket)", "O(1) avg", "Unordered", "No; 1 null key (Map)"],
            ["LinkedHashMap", "O(1) avg", "O(1) avg", "Insertion or Access (LRU)", "No; 1 null key"],
            ["TreeMap / TreeSet", "O(log N)", "O(log N)", "Sorted (Comparable/Comparator)", "No; Null keys FORBIDDEN"],
            ["ConcurrentHashMap", "O(1) avg (lock-free get)", "O(1) avg (CAS / bucket lock)", "Unordered", "Yes; Nulls FORBIDDEN"]
          ]
        },
        codeDemo: {
          language: "java",
          code: `import java.util.*;

public class SelectionGuide {
    public static void main(String[] args) {
        // 1. LIFO Stack / FIFO Queue -> ALWAYS prefer ArrayDeque over Stack / LinkedList!
        Deque<String> stack = new ArrayDeque<>();
        stack.push("task-1");

        // 2. Ordered + O(1) Lookup + LRU -> LinkedHashMap
        Map<String, String> recent = new LinkedHashMap<>(16, 0.75f, true);

        // 3. Sorted Range Queries -> NavigableMap (TreeMap)
        NavigableMap<Integer, String> scores = new TreeMap<>();
        scores.put(90, "A"); scores.put(75, "B");
        System.out.println(scores.ceilingEntry(80)); // 90=A in O(log N)
    }
}`,
          explanation:
            "`ArrayDeque` beats both `Stack` (unsynchronized!) and `LinkedList` (contiguous CPU cache-friendly array vs scattered heap node objects)."
        },
        tradeoffs:
          "`LinkedList` almost NEVER outperforms `ArrayList` in real Java benchmarks because linked nodes waste 24+ bytes overhead per node and wreck CPU L1/L2 cache prefetching—only choose `LinkedList` if mutating via a `ListIterator` in the middle frequently.",
        usedInProduction:
          "`ArrayList` + `HashMap` + `ArrayDeque` + `ConcurrentHashMap` account for ~95% of production container allocations.",
        importantTakeaways: [
          "Never use legacy `Stack`, `Vector`, or `Hashtable` in new code—use `ArrayDeque`, `ArrayList`, or `ConcurrentHashMap`.",
          "`PriorityQueue.remove(Object)` and `contains()` are **O(N)** linear scans, NOT O(log N)!"
        ],
        followUpQuestions: [
          {
            "question": "When does `HashMap.get()` degrade from O(1) to O(log N)?",
            "answer": "When poor hash distribution places >= 8 keys in the same bucket (and capacity >= 64), Java 8+ converts the linked chain into a balanced Red-Black Tree giving worst-case O(log N) instead of O(N)."
          },
          {
            "question": "What is the time complexity of `new ArrayList<>(existingList)` vs `LinkedList.get(i)`?",
            "answer": "Copying an `ArrayList` runs an `O(N)` `Arrays.copyOf`, whereas `LinkedList.get(i)` walks links from head or tail taking `O(N)` per index lookup!"
          }
        ],
        relatedTopics: [
          { title: "ArrayList Internals vs Vector & ArrayDeque vs Stack", id: "java-col-11" },
          { title: "ArrayList vs LinkedList vs ArrayDeque", id: "jc-col-3" }
        ]
      }
    }
  ]
};

export const collectionsListsQueuesSubTopic: SubTopic = {
  id: "collections-lists-queues",
  title: "List, Stack, ArrayDeque, PriorityQueue & Red-Black TreeMap",
  questions: [
    {
      id: "java-col-11",
      question: "How does `ArrayList` resize internally (`1.5x` growth), and why should you replace `Stack` and `Vector` with `ArrayDeque` / `CopyOnWriteArrayList`?",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Internal Working",
      answer: {
        quickAnswer:
          "`ArrayList` backs elements with an `Object[] elementData` lazily initialized to capacity **10** on the first `add()` (not at `new ArrayList<>()`!). When full, `grow()` allocates a new array at **1.5x capacity** (`oldCapacity + (oldCapacity >> 1)`) and copies elements via `Arrays.copyOf()`. `Vector` and `Stack` synchronize every individual method call on `this`, serializing even single-threaded access and exposing broken compound calls—always replace `Stack` with **`ArrayDeque`** and use `Collections.synchronizedList` or `CopyOnWriteArrayList` for concurrency.",
        whyItExists:
          "Memory pre-sizing (`new ArrayList<>(expectedSize)`) avoids repeated `Arrays.copyOf` reallocations and GC garbage when parsing large batches.",
        whatItIs:
          "Internal `grow()` resizing math and concurrency shortcomings of Java 1.0 synchronized wrappers (`Vector`/`Stack`).",
        mentalModel:
          "`ArrayList` buys a 1.5x larger suitcase whenever full and repacks once—amortizing resizing to O(1). `Vector`/`Stack` lock the entire suitcase zipper for every sock added, slowing everything down even when only one person is packing.",
        codeDemo: {
          language: "java",
          code: `import java.util.*;

public class ListAndStackModern {
    public static void main(String[] args) {
        // Pre-size ArrayList when count is known -> ZERO intermediate array resizes!
        List<Integer> batch = new ArrayList<>(10_000);

        // Replacement for legacy java.util.Stack (which extends synchronized Vector!)
        Deque<String> stack = new ArrayDeque<>();
        stack.push("frame-1");
        stack.push("frame-2");
        System.out.println("Popped: " + stack.pop()); // frame-2
    }
}`,
          explanation:
            "`new ArrayList<>()` creates a zero-length shared empty array `DEFAULTCAPACITY_EMPTY_ELEMENTDATA` until the first `add()` allocates length `10`."
        },
        tradeoffs:
          "`ArrayList` grows 1.5x (saving memory over `Vector`'s 2x growth) and `CopyOnWriteArrayList` copies the entire backing array on EVERY write—great for read-heavy observer/listener lists, disastrous for frequent writes.",
        usedInProduction:
          "Database result mappers (`JdbcTemplate`) pre-size `new ArrayList<>(rowCount)` to minimize GC pressure under high QPS.",
        importantTakeaways: [
          "Initial lazy capacity = 10; growth factor = **1.5x** (`old + (old >> 1)`).",
          "`Stack` extends `Vector` (inherits `add(index, e)` breaking LIFO and holds unnecessary locks)—ALWAYS use `Deque<T> = new ArrayDeque<>()`."
        ],
        followUpQuestions: [
          {
            "question": "What happens if you call `Arrays.asList(arr).add(x)` vs `List.of(x).add(y)`?",
            "answer": "Both throw `UnsupportedOperationException`: `Arrays.asList` returns a fixed-size mutable-element wrapper backed by the original array (allowing `set(i, val)` and `null`), while `List.of` is deeply unmodifiable and forbids `null`."
          },
          {
            "question": "How does `ArrayList.subList(from, to)` handle structural mutations?",
            "answer": "`subList` returns a live view backed by the original list—adding/removing on the original list directly causes the subList iterator to throw `ConcurrentModificationException`."
          }
        ],
        relatedTopics: [
          { title: "ArrayList vs LinkedList vs ArrayDeque", id: "jc-col-3" },
          { title: "CopyOnWriteArrayList vs Synchronized List", id: "java-17-c-coll-3" }
        ]
      }
    },
    {
      id: "java-col-12",
      question: "How does `PriorityQueue` work internally (Binary Heap, `siftUp` / `siftDown`, O(log N) vs O(N) trap) and how does it compare with `BlockingQueue`?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Internal Working",
      answer: {
        quickAnswer:
          "`PriorityQueue` implements an unbounded **Min-Heap** backed by a flat `Object[] queue` array (`parent(i) = (i-1)/2`, `left(i) = 2*i+1`, `right(i) = 2*i+2`). `offer()` appends at the end and runs `siftUp` (`O(log N)`); `poll()` removes root `[0]`, moves the last leaf to `[0]`, and runs `siftDown` (`O(log N)`). Note: **Iterating a `PriorityQueue` does NOT return sorted order**, and `PriorityQueue` is NOT thread-safe (use `PriorityBlockingQueue` for concurrency).",
        whyItExists:
          "Frequently tested alongside Top-K DSA problems and Producer-Consumer bounded queues (`ArrayBlockingQueue` vs `LinkedBlockingQueue`).",
        whatItIs:
          "Array-backed binary heap layout plus thread-safe `BlockingQueue` bounded backpressure counterpart.",
        mentalModel:
          "A tournament bracket stored flat in an array: the winner always sits at index `0` (`peek()` in O(1)), while the rest of the array only preserves parent-beats-child heap order—not full sorted order.",
        codeDemo: {
          language: "java",
          code: `import java.util.*;

record Task(String name, int priority) {}

public class PriorityHeapDemo {
    public static void main(String[] args) {
        // Max-Heap by priority using Comparator (or Comparator.reverseOrder())
        PriorityQueue<Task> pq = new PriorityQueue<>(
            Comparator.comparingInt(Task::priority).reversed()
        );
        pq.offer(new Task("Low", 1));
        pq.offer(new Task("Urgent", 10));
        pq.offer(new Task("Medium", 5));

        while (!pq.isEmpty()) {
            System.out.println(pq.poll()); // Urgent -> Medium -> Low
        }
    }
}`,
          explanation:
            "Building a `PriorityQueue(Collection)` via heapify takes **O(N)** linear time (Floyd's bottom-up algorithm), faster than `N` separate `offer()` calls `O(N log N)`."
        },
        tradeoffs:
          "Deleting an arbitrary element via `pq.remove(obj)` takes **O(N)** because finding `obj` scans linearly; for fast arbitrary deletion + priority retrieval, use a `TreeSet` (if elements are unique) or lazy-deletion hash map + heap.",
        usedInProduction:
          "Task schedulers, Dijkstra's shortest path, K-way log merge, and `DelayQueue` (wraps `PriorityQueue` with a `ReentrantLock` + `Condition`).",
        importantTakeaways: [
          "`PriorityQueue` rejects `null` elements and fails with `ClassCastException` if no `Comparator` and items aren't `Comparable`.",
          "Iteration (`for (x : pq)`) walks the internal array in heap order, NOT sorted order—poll repeatedly to drain sorted."
        ],
        followUpQuestions: [
          {
            "question": "How do you create a Min-Heap vs Max-Heap efficiently in Java?",
            "answer": "`new PriorityQueue<>()` is a Min-Heap; pass `Comparator.reverseOrder()` or `(a, b) -> Integer.compare(b, a)` (never subtraction `b - a`, which risks integer overflow!) for a Max-Heap."
          },
          {
            "question": "Why does `new PriorityQueue<>(collection)` beat inserting N elements via `offer()`?",
            "answer": "Passing an existing `Collection` executes Floyd's bottom-up heapify in **O(N)** time rather than `O(N log N)` separate `siftUp` calls."
          }
        ],
        relatedTopics: [
          { title: "BlockingQueue: Array vs Linked vs Synchronous", id: "java-17-c-coll-4" },
          { title: "TreeMap Red-Black Tree & Range Queries", id: "java-col-13" }
        ]
      }
    },
    {
      id: "java-col-13",
      question: "How do `TreeMap` and `TreeSet` work internally (Red-Black Tree), and why must `Comparator` remain consistent with `equals()`?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-12-07",
      questionType: "Internal Working",
      answer: {
        quickAnswer:
          "`TreeMap` is implemented as a self-balancing **Red-Black Tree** (`NavigableMap`), guaranteeing **O(log N)** `get`, `put`, `remove`, and sorted range operations (`floorKey`, `ceilingKey`, `subMap`). `TreeSet` is simply a thin wrapper around a `TreeMap<E, Object>`. Crucially, `TreeMap`/`TreeSet` determine key uniqueness using **`compareTo() == 0` / `compare() == 0`**, NOT `equals()`—so inconsistent comparators silently drop or overwrite distinct objects!",
        whyItExists:
          "Classic `BigDecimal(\"1.0\")` vs `BigDecimal(\"1.00\")` trap: `equals()` returns `false` (different scale), yet `compareTo()` returns `0`—so `HashSet` stores BOTH while `TreeSet` stores ONLY ONE!",
        whatItIs:
          "Balanced BST (`Red-Black Tree`) invariants and ordering-based equality contract.",
        mentalModel:
          "`HashSet` asks: 'Do `hashCode()` and `equals()` match?' `TreeSet` doesn't even look at `hashCode()` or `equals()`—it navigates Left (< 0), Right (> 0), or Replace/Skip (== 0).",
        codeDemo: {
          language: "java",
          code: `import java.math.BigDecimal;
import java.util.*;

public class TreeMapTrapAndRanges {
    public static void main(String[] args) {
        Set<BigDecimal> hashSet = new HashSet<>();
        Set<BigDecimal> treeSet = new TreeSet<>();

        hashSet.add(new BigDecimal("1.0"));
        hashSet.add(new BigDecimal("1.00"));
        treeSet.add(new BigDecimal("1.0"));
        treeSet.add(new BigDecimal("1.00"));

        System.out.println("HashSet size: " + hashSet.size()); // 2 (equals checks scale!)
        System.out.println("TreeSet size: " + treeSet.size()); // 1 (compareTo == 0!)

        NavigableMap<Integer, String> buckets = new TreeMap<>();
        buckets.put(100, "Tier1"); buckets.put(500, "Tier2");
        System.out.println("Floor(250): " + buckets.floorEntry(250)); // 100=Tier1
    }
}`,
          explanation:
            "`TreeMap` supports `floorEntry`, `ceilingEntry`, `higherKey`, `lowerKey`, and view-backed `subMap(from, to)`—all in O(log N) time."
        },
        tradeoffs:
          "`TreeMap` rejects `null` keys (throwing `NullPointerException` when comparing against `null`) unless your custom `Comparator` handles `null` explicitly via `Comparator.nullsFirst(...)`.",
        usedInProduction:
          "Consistent Hashing rings (`TreeMap<Long, ServerNode>` calling `ceilingEntry(hash)`), SLA latency percentile lookup tables, and rate-limiter sliding time windows.",
        importantTakeaways: [
          "Consistent Hashing implementation in Java almost always uses `TreeMap.ceilingEntry(keyHash)` wrapped to `firstEntry()`.",
          "`TreeSet` uses a dummy `PRESENT = new Object()` value inside a `TreeMap`."
        ],
        followUpQuestions: [
          {
            "question": "Why does `TreeSet` throw `ClassCastException` on the FIRST `add()` in Java 8+ (or why did older Java wait until the 2nd add)?",
            "answer": "Modern `TreeMap` explicitly checks `compare(key, key)` on the very first insertion so missing `Comparable` / `Comparator` fails fast with `ClassCastException` instead of silently hiding bugs."
          },
          {
            "question": "How do `subMap` / `headMap` / `tailMap` memory views behave?",
            "answer": "They return **backed range views** bounded to `[fromKey, toKey]`—writes inside range reflect immediately in the parent `TreeMap`, while writes outside range throw `IllegalArgumentException: key out of range`."
          }
        ],
        relatedTopics: [
          { title: "HashSet vs LinkedHashSet vs TreeSet", id: "jc-col-6" },
          { title: "Comparable vs Comparator", id: "jc-col-4" }
        ]
      }
    }
  ]
};

export const collectionsSpecializedMapsIteratorsSubTopic: SubTopic = {
  id: "collections-specialized-maps-iterators",
  title: "Hashtable, WeakHashMap, EnumMap, Iterators & Mutable Key Bugs",
  questions: [
    {
      id: "java-col-14",
      question: "Compare `Hashtable` vs `WeakHashMap` vs `IdentityHashMap` vs `EnumMap`—when is each used in real Java systems?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-12-07",
      questionType: "Comparison",
      answer: {
        quickAnswer:
          "**`Hashtable`**: legacy Java 1.0 thread-safe map locking the whole table on every method (obsolete—use `ConcurrentHashMap`). **`WeakHashMap`**: stores keys wrapped in `WeakReference` so entries auto-evict once the external key reference is GC'd (great for metadata caches). **`IdentityHashMap`**: compares keys using `==` (`System.identityHashCode`) instead of `equals()`/`hashCode()` (used in graph traversal & serialization object graphs). **`EnumMap`**: ultra-fast array-backed Map indexed by `enum.ordinal()`—no hashing overhead at all!",
        whyItExists:
          "Shows deep JDK library fluency beyond `HashMap`: e.g., using `EnumMap` for finite state machines cuts memory and lookup latency dramatically.",
        whatItIs:
          "Comparison of 4 specialized `Map` implementations built for concurrency legacy, GC sensitivity, reference identity, and enum bit-indexing.",
        mentalModel:
          "`EnumMap` = numbered pigeonholes directly matching enum order (fastest possible). `WeakHashMap` = self-destructing Post-it notes that vanish when nobody outside holds the key anymore.",
        comparisonTable: {
          title: "Specialized Map Implementations",
          headers: ["Map Class", "Key Matching", "Null Keys/Values?", "Primary Use Case"],
          rows: [
            ["Hashtable", "`equals()` & `hashCode()`", "Neither key nor value null", "Legacy Java 1.0 synchronized map (avoid)"],
            ["WeakHashMap", "`equals()` via `WeakReference`", "Allows null key & values", "ClassLoader/Thread metadata caches cleared by GC"],
            ["IdentityHashMap", "Reference equality `k1 == k2`", "Allows null key & values", "Cyclic object graph serialization / Hibernate Session tracking"],
            ["EnumMap", "Enum `ordinal()` array slot", "Null key FORBIDDEN; null value OK", "Finite state machines, strategy registries keyed by Enum"]
          ]
        },
        codeDemo: {
          language: "java",
          code: `import java.util.*;

enum OrderStatus { PENDING, PAID, SHIPPED }

public class SpecializedMaps {
    public static void main(String[] args) {
        // 1. EnumMap: O(1) array indexing, preserves Enum declaration order, minimal RAM!
        Map<OrderStatus, String> labels = new EnumMap<>(OrderStatus.class);
        labels.put(OrderStatus.PENDING, "Awaiting payment");

        // 2. IdentityHashMap: distinguishes two equal-by-value Strings with distinct instances!
        Map<String, Integer> idMap = new IdentityHashMap<>();
        idMap.put(new String("A"), 1);
        idMap.put(new String("A"), 2);
        System.out.println("IdentityHashMap size: " + idMap.size()); // Prints 2!
    }
}`,
          explanation:
            "Note a common `WeakHashMap` gotcha: using `String` literals (`\"key\"`) or interned keys keeps strong references inside the String Pool, preventing GC eviction!"
        },
        tradeoffs:
          "`EnumMap` + `EnumSet` (`long` bitmask!) outperform `HashMap`/`HashSet` in both CPU and memory whenever keys are finite `enum` constants.",
        usedInProduction:
          "Jackson, Kryo, and Hibernate use `IdentityHashMap` to detect cycles in arbitrary POJO object graphs; Spring uses `EnumMap` for HTTP status / method dispatch tables.",
        importantTakeaways: [
          "NEVER put `String` literals as keys in `WeakHashMap` expecting eviction—the String Pool holds a permanent strong reference.",
          "Prefer `EnumMap` and `EnumSet` over `HashMap`/`HashSet` whenever keys are Enums."
        ],
        followUpQuestions: [
          {
            "question": "Why is `EnumSet` faster and smaller than `HashSet<MyEnum>`?",
            "answer": "`RegularEnumSet` encodes up to 64 enum constants inside a single primitive `long` 64-bit bitmask (`O(1)` bitwise AND/OR with zero node objects!)."
          },
          {
            "question": "In what real framework does `IdentityHashMap` appear?",
            "answer": "Hibernate `PersistenceContext` / object-graph traversal serializers use `IdentityHashMap` to track distinct in-memory object instances even if domain `equals()` matches."
          }
        ],
        relatedTopics: [
          { title: "Java Reference Types (Strong, Soft, Weak, Phantom)", id: "jc-jvm-6" },
          { title: "HashMap vs ConcurrentHashMap vs Collections.synchronizedMap", id: "jc-col-2" }
        ]
      }
    },
    {
      id: "java-col-15",
      question: "Compare `Iterator` vs `ListIterator` vs `Enumeration`, and trace the **Mutable Key `HashMap` Bug** (how a stored entry becomes permanently unreachable!).",
      difficulty: "Hard",
      frequency: 5,
      lastVerified: "2026-12-07",
      questionType: "Scenario-Based",
      answer: {
        quickAnswer:
          "`Enumeration` is a legacy read-only cursor (`Vector`/`Hashtable`, no `remove()`). `Iterator` supports forward traversal and safe `it.remove()` across all `Collection`s (`fail-fast`). `ListIterator` extends `Iterator` exclusively for `List`s—adding **bidirectional traversal (`hasPrevious`/`previous`)**, index inspection, `set()`, and `add()`. Separately, **mutating a field used in `hashCode()` AFTER inserting a key into a `HashMap`/`HashSet`** orphans the entry in its original bucket—causing `get()`, `contains()`, and `remove()` to miss it forever (memory leak!).",
        whyItExists:
          "Combines collection cursor fluency with one of the deadliest real-world `HashMap` production leaks.",
        whatItIs:
          "Cursor capability comparison plus step-by-step memory-leak trace of mutable keys inside hash-based containers.",
        mentalModel:
          "Imagine filing a book under 'Red' shelf (`hashCode = 10`) and then painting its cover 'Blue' (`hashCode = 42`) without moving it. Later when searching 'Blue' shelf (`bucket 42`), the librarian finds nothing, AND 'Red' shelf (`bucket 10`) still holds an orphaned copy you can't easily look up by key!",
        codeDemo: {
          language: "java",
          code: `import java.util.*;

class MutableUser {
    String name;
    MutableUser(String name) { this.name = name; }
    @Override public int hashCode() { return Objects.hash(name); }
    @Override public boolean equals(Object o) {
        return o instanceof MutableUser u && Objects.equals(name, u.name);
    }
}

public class MutableKeyTrap {
    public static void main(String[] args) {
        Map<MutableUser, String> cache = new HashMap<>();
        MutableUser key = new MutableUser("Alice");
        cache.put(key, "VIP");

        key.name = "Bob"; // MUTATED AFTER PUT! Entry still sits in "Alice" bucket!

        System.out.println("Get by key: " + cache.get(key));            // null!!
        System.out.println("Get new Bob: " + cache.get(new MutableUser("Bob"))); // null!!
        System.out.println("Orphaned size: " + cache.size());           // 1 (Leaked!)
    }
}`,
          explanation:
            "Neither `key` nor `new MutableUser(\"Alice\")` finds the entry cleanly now (`\"Alice\"` passes bucket hash yet fails `equals(\"Bob\")`; `\"Bob\"` misses bucket completely!)."
        },
        tradeoffs:
          "Always use **immutable keys** (`String`, `UUID`, `Integer`, `record`) as `HashMap`/`HashSet` keys so `hashCode()` never shifts after insertion.",
        usedInProduction:
          "Checkstyle & Sonar rules warn whenever mutable POJOs/JPA `@Entity` objects serve as `Map` keys; prefer `String`/`Long`/`record` composite keys.",
        importantTakeaways: [
          "HashMap keys MUST be effectively immutable with respect to `hashCode()` and `equals()`.",
          "`ListIterator` adds `hasPrevious()`, `previous()`, `nextIndex()`, `previousIndex()`, `set(E)`, and `add(E)`—only available on `List`."
        ],
        followUpQuestions: [
          {
            "question": "How do you safely remove matching items while iterating a `List`?",
            "answer": "Use `list.removeIf(cond)` (fastest—shifts elements cleanly in a single pass on `ArrayList`!) or explicit `Iterator.remove()`, never `for (T x : list) list.remove(x)`."
          },
          {
            "question": "Are `ConcurrentHashMap` iterators Fail-Fast or Fail-Safe?",
            "answer": "They are **Weakly Consistent** (never throw `ConcurrentModificationException`)—reflecting updates made during construction and *may* or may not reflect concurrent writes without copying the whole table."
          }
        ],
        relatedTopics: [
          { title: "Fail-Fast vs Fail-Safe Iterators (modCount)", id: "jc-col-8" },
          { title: "How HashMap Executes put() and get()", id: "jc-col-1" }
        ]
      }
    }
  ]
};
