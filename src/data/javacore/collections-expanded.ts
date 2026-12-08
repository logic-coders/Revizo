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
          "`Iterable` sits at the root so any container can work in a `for-each` loop, and `Collection` extends it to define single-item containers (`List`, `Set`, `Queue`). `Map` stays separate because it stores key-value pairs (`put(k, v)`) rather than individual items (`add(e)`).",
        whyItExists:
          "Separating `Map` from `Collection` keeps method contracts clean and type-safe. If `Map` extended `Collection`, single-argument methods like `add(E)` and `contains(Object)` would be ambiguous for key-value pairs and break polymorphism.",
        whatItIs:
          "Here is how the Java Collections Framework hierarchy is organized from top to bottom:\n\n1. **`Iterable<T>` (`java.lang` package):**\n   • Sits at the very top of single-element containers and provides `iterator()`, `forEach()`, and `spliterator()`.\n   • Any class implementing `Iterable` can be looped over directly using Java's enhanced `for (Item x : container)` syntax.\n\n2. **`Collection<E>` (`java.util` package):**\n   • Extends `Iterable<E>` and adds container operations like `add(e)`, `remove(o)`, `size()`, `clear()`, and `stream()`.\n   • Branches into three main sub-interfaces based on ordering and uniqueness:\n     - **`List<E>`:** Ordered by index and allows duplicates (`ArrayList`, `LinkedList`).\n     - **`Set<E>`:** Rejects duplicate elements (`HashSet`, `LinkedHashSet`, `TreeSet`).\n     - **`Queue<E>` / `Deque<E>`:** Processes elements in FIFO, LIFO, or priority order (`ArrayDeque`, `PriorityQueue`).\n\n3. **Why `Map<K, V>` is a separate hierarchy:**\n   • A `Map` associates two values (`key -> value`) rather than holding standalone items, so `Collection.add(E)` does not fit `map.put(K, V)`.\n   • When you need to iterate or stream a `Map`, Java gives you three `Collection` views backed by the map: `keySet()` (`Set<K>`), `values()` (`Collection<V>`), and `entrySet()` (`Set<Map.Entry<K, V>>`).\n\n4. **Bonus distinction — `Collection` vs `Collections`:**\n   • `Collection` is an **interface**, while `Collections` (plural) is a **utility class** containing static helper methods like `Collections.sort()` and `Collections.unmodifiableList()`.",
        mentalModel:
          "`Collection` is a shopping basket that holds individual items (`add(item)`). `Map` is a coat-check counter that pairs ticket numbers with coats (`put(ticket, coat)`). The counter is not a basket itself, though you can ask for a basket of all tickets (`keySet()`) or all coats (`values()`).",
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
            "Calling `scores.values()` or `scores.entrySet()` bridges a `Map` back into standard `Collection` views so you can loop or stream over entries cleanly."
        },
        tradeoffs:
          "• **Advantage — Clean contracts:** Keeping `Map` separate prevents awkward `UnsupportedOperationException` mismatches between single-element `add(E)` and two-argument `put(K, V)`.\n• **Limitation — Extra step for Streams:** You cannot call `map.stream()` directly; you must choose a view first, such as `map.entrySet().stream()` or `map.keySet().stream()`.",
        usedInProduction:
          "Spring MVC request models, Jackson JSON object deserialization (`Map<String, Object>`), and Java Stream `Collectors.groupingBy()` pipelines rely on these `Collection` and `Map` contracts.",
        importantTakeaways: [
          "`Iterable` enables `for-each` loops; `Collection` adds container operations (`add`, `remove`, `size`, `stream`).",
          "`Map` is not a `Collection` because it pairs keys with values, but `keySet()`, `values()`, and `entrySet()` expose `Collection` views.",
          "Always code against interface types (`List`, `Set`, `Map`) rather than concrete classes (`ArrayList`, `HashMap`) so implementations can swap easily."
        ],
        followUpQuestions: [
          {
            question: "Why did Java 21 introduce `SequencedCollection`, `SequencedSet`, and `SequencedMap`?",
            answer: "Before Java 21 (JEP 431), reading the first, last, or reversed elements required different APIs across classes (`list.get(0)`, `deque.getFirst()`, `treeSet.first()`). `SequencedCollection` unifies `getFirst()`, `getLast()`, and `reversed()` across all ordered collections."
          },
          {
            question: "Difference between `Collection` (interface) and `Collections` (utility class)?",
            answer: "`Collection<E>` is the root interface for Lists, Sets, and Queues, whereas `java.util.Collections` is a utility class of static helper methods like `sort()`, `emptyList()`, and `unmodifiableMap()`."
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
          "Pick `ArrayList` or `ArrayDeque` for `O(1)` indexed or end access, `HashMap` or `HashSet` for `O(1)` average lookups, `LinkedHashMap` to keep insertion order, `TreeMap` for `O(log N)` sorted ranges, and `PriorityQueue` for `O(log N)` min/max heaps.",
        whyItExists:
          "Picking the wrong collection turns fast code into a production bottleneck—for example, calling `LinkedList.get(i)` inside a loop turns an `O(N)` scan into `O(N^2)`, and checking `ArrayList.contains()` across a million items scans linearly every time.",
        whatItIs:
          "Use this decision guide to match each problem requirement to the right collection:\n\n1. **Fast indexed list (`ArrayList`):**\n   • Backed by a contiguous array, so `get(i)` is `O(1)` and appending at the end is amortized `O(1)`.\n   • Searching with `contains()` or inserting in the middle is `O(N)`.\n\n2. **Fast queue or stack (`ArrayDeque`):**\n   • Backed by a circular array with `O(1)` amortized adds and removals at both ends (`push`, `pop`, `offer`, `poll`).\n   • Does not allow `null` elements and has no `get(index)` method.\n\n3. **Fast uniqueness or key-value lookup (`HashSet` / `HashMap`):**\n   • Average `O(1)` `get`, `put`, `contains`, and `remove` using hashing.\n   • Worst-case bucket lookup improves to `O(log N)` in Java 8+ once a crowded bucket converts to a Red-Black Tree.\n   • Add `LinkedHashSet` / `LinkedHashMap` when you also need predictable insertion or LRU access order.\n\n4. **Sorted keys or range queries (`TreeMap` / `TreeSet`):**\n   • Backed by a Red-Black Tree, giving guaranteed `O(log N)` lookups, inserts, and range queries like `ceilingEntry()` and `subMap()`.\n\n5. **Always-ready min or max element (`PriorityQueue`):**\n   • `peek()` returns the top priority element in `O(1)`, while `offer()` and `poll()` take `O(log N)`.\n   • Watch out for the hidden trap: `contains(obj)` and `remove(obj)` must scan the heap array linearly in `O(N)` time.",
        mentalModel:
          "Match your access pattern to the structure: use `ArrayList` for numbered shelves, `ArrayDeque` for a double-ended conveyor belt, `HashMap`/`HashSet` for instant label lookup, `TreeMap`/`TreeSet` for an alphabetized binder, and `PriorityQueue` for an emergency-room triage board.",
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
            "`ArrayDeque` outperforms both legacy `Stack` (which synchronizes every call) and `LinkedList` (which allocates scattered wrapper nodes instead of using one contiguous array)."
        },
        tradeoffs:
          "• **Advantage — Pick for CPU cache and predictability:** Array-backed structures (`ArrayList`, `ArrayDeque`) keep elements contiguous in RAM for fast CPU caching.\n• **Limitation — Watch hidden `O(N)` traps:** `LinkedList.get(i)` walks nodes linearly, and `PriorityQueue.remove(obj)` or `contains(obj)` scans the whole heap array in `O(N)` time.",
        usedInProduction:
          "`ArrayList`, `HashMap`, `ArrayDeque`, and `ConcurrentHashMap` cover roughly 95% of real-world Java backend allocations, with `TreeMap` and `PriorityQueue` handling range queries and scheduling.",
        importantTakeaways: [
          "Never use legacy `Stack`, `Vector`, or `Hashtable` in new code—use `ArrayDeque`, `ArrayList`, or `ConcurrentHashMap` instead.",
          "`PriorityQueue.remove(Object)` and `contains()` run in `O(N)` linear time, not `O(log N)`.",
          "Switch from `ArrayList.contains()` to a `HashSet` whenever checking membership repeatedly inside a loop."
        ],
        followUpQuestions: [
          {
            question: "When does `HashMap.get()` degrade from O(1) to O(log N)?",
            answer: "When hash collisions place 8 or more keys into the same bucket and total table capacity is at least 64, Java 8+ converts that bucket's linked list into a Red-Black Tree, bounding worst-case lookup to `O(log N)`."
          },
          {
            question: "What is the time complexity of `new ArrayList<>(existingList)` vs `LinkedList.get(i)`?",
            answer: "Copying an `ArrayList` takes `O(N)` once using `Arrays.copyOf()`, whereas `LinkedList.get(i)` walks links from head or tail and takes `O(N)` on every single index lookup."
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
          "`ArrayList` backs elements with an `Object[]` array that starts empty, allocates 10 slots on the first `add()`, and grows by 1.5x whenever full. Replace legacy `Stack` and `Vector` with `ArrayDeque` for stacks or `CopyOnWriteArrayList` for read-heavy thread safety.",
        whyItExists:
          "Without understanding `ArrayList` growth, loading large database batches into an unsized list triggers repeated array allocations and memory copies that create unnecessary garbage collection pause time. Legacy `Vector` and `Stack` also hurt single-threaded speed because they lock every method call.",
        whatItIs:
          "Here is how `ArrayList` manages memory and why modern Java replaces `Stack` and `Vector`:\n\n1. **Lazy initial allocation (capacity 10):**\n   • Calling `new ArrayList<>()` does **not** immediately allocate 10 slots—it points to a shared empty array (`DEFAULTCAPACITY_EMPTY_ELEMENTDATA`) to save memory if the list stays empty.\n   • On the very first `add()`, Java allocates an `Object[10]` array.\n\n2. **How `grow()` resizes (`1.5x` formula):**\n   • Suppose your `ArrayList` has capacity `10` and you add an 11th item.\n   • `ArrayList` computes `newCapacity = oldCapacity + (oldCapacity >> 1)` (bit-shifting right by 1 divides by 2, so `10 + 5 = 15`), allocates a new `Object[15]`, and copies elements with `Arrays.copyOf()`.\n   • Although a single resize takes `O(N)`, doubling/1.5x growth keeps the amortized cost of `add()` at **`O(1)`**.\n\n3. **Why `Vector` and `Stack` are obsolete:**\n   • `Vector` (Java 1.0) puts `synchronized` on every individual method, adding lock overhead even when only one thread uses it—and still fails on compound sequences like `if (!v.isEmpty()) v.get(0)`.\n   • `Stack` extends `Vector`, so it inherits that slow locking plus `Vector`'s `add(index, element)` methods that violate LIFO stack rules.\n\n4. **Modern replacements:**\n   • Use `Deque<T> stack = new ArrayDeque<>()` for stacks and queues.\n   • For concurrent lists, use `CopyOnWriteArrayList` when reads vastly outnumber writes, or `Collections.synchronizedList(new ArrayList<>())` with an explicit `synchronized` block around iterations.",
        mentalModel:
          "`ArrayList` buys a 1.5x larger suitcase whenever the current one overflows and repacks once, keeping average packing fast. `Vector` and `Stack` lock the suitcase zipper every single time you drop in one sock, slowing everyone down even when nobody else is packing.",
        internalWorking:
          "1. **Why 1.5x instead of 2x (`Vector`):** Growing by `1.5x` wastes less unused trailing memory than `2x` growth while still keeping total resize copies logarithmic (`O(log N)` resizes for `N` inserts).\n2. **Pre-sizing tip:** Passing `new ArrayList<>(10_000)` allocates `Object[10_000]` upfront so zero intermediate arrays are allocated or garbage-collected while filling those items.",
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
            "`new ArrayList<>()` shares an empty placeholder array until the first `add()` allocates capacity `10`, while passing `10_000` avoids intermediate resize copies."
        },
        tradeoffs:
          "• **`ArrayList` advantage & limitation:** Uses less wasted memory than `Vector`'s 2x growth and gives `O(1)` indexed access, though it is not thread-safe.\n• **`CopyOnWriteArrayList` advantage & pitfall:** Gives lock-free, CME-free reads across threads, but copies the entire backing array on *every* write—making frequent writes very slow.",
        usedInProduction:
          "Database mappers like Spring `JdbcTemplate` pre-size `new ArrayList<>(rowCount)` to reduce garbage collection overhead during high-throughput queries, while `ArrayDeque` backs parser and traversal stacks.",
        importantTakeaways: [
          "`new ArrayList<>()` allocates `10` slots lazily on the first `add()` and grows by `1.5x` (`old + (old >> 1)`).",
          "Pre-size `ArrayList` when you know the approximate item count to prevent repeated `Arrays.copyOf()` garbage.",
          "Replace legacy `Stack` with `ArrayDeque` (faster, no unnecessary locking, enforces clean Deque APIs)."
        ],
        followUpQuestions: [
          {
            question: "What happens if you call `Arrays.asList(arr).add(x)` vs `List.of(x).add(y)`?",
            answer: "Both throw `UnsupportedOperationException`. `Arrays.asList` returns a fixed-size wrapper backed by the original array (allowing `set(i, val)` and `null`s), while `List.of` is deeply unmodifiable and forbids `null`."
          },
          {
            question: "How does `ArrayList.subList(from, to)` handle structural mutations?",
            answer: "`subList` returns a live view backed by the original list—not a copy. Adding or removing directly on the original list invalidates the view and causes `subList` operations to throw `ConcurrentModificationException`."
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
          "`PriorityQueue` stores elements in an array-backed binary Min-Heap where the smallest item always sits at index `0` for `O(1)` `peek()` and `O(log N)` `offer()`/`poll()`. It is not thread-safe or bounded—use `PriorityBlockingQueue` or bounded `BlockingQueue` implementations for concurrent producer-consumer pipelines.",
        whyItExists:
          "Sorting an entire list just to grab the highest-priority item takes `O(N log N)` on every insert. A binary heap keeps the top priority item immediately accessible in `O(log N)` per update, and `BlockingQueue` counterparts add thread safety and backpressure when threads produce faster than consumers drain.",
        whatItIs:
          "Here is how `PriorityQueue` organizes elements and how it compares to `BlockingQueue`:\n\n1. **Array-backed binary heap layout:**\n   • `PriorityQueue` stores a complete binary tree inside a flat `Object[] queue` array (default initial capacity `11`, unbounded growth).\n   • For any node at index `i`: its parent is at `(i - 1) / 2`, left child at `2 * i + 1`, and right child at `2 * i + 2`.\n   • By default, it is a **Min-Heap** (smallest item at `queue[0]`). Pass `Comparator.reverseOrder()` or a custom `Comparator` to make a Max-Heap.\n\n2. **How `offer()` and `poll()` keep heap order (`O(log N)`):**\n   • **`offer(e)` (`siftUp`):** Places the new item at the end of the array and swaps it upward with its parent until heap order holds.\n   • **`poll()` (`siftDown`):** Removes `queue[0]`, moves the last leaf element to `queue[0]`, and swaps it downward with its smaller child until heap order is restored.\n   • **`peek()`:** Simply returns `queue[0]` in **`O(1)`**.\n\n3. **Two common `PriorityQueue` traps:**\n   • **Iterating is NOT sorted:** Looping with `for (Task t : pq)` prints the raw heap array order, not sorted order. You must call `poll()` repeatedly to drain elements in priority order.\n   • **`remove(obj)` and `contains(obj)` are `O(N)`:** Because the heap only guarantees parent-before-child order, finding an arbitrary object requires scanning the array linearly.\n\n4. **`PriorityQueue` vs `BlockingQueue`:**\n   • `PriorityQueue` is not thread-safe and forbids `null`. For multi-threaded priority scheduling, use `PriorityBlockingQueue`; for bounded producer-consumer queues with waiting backpressure (`put()`/`take()`), use `ArrayBlockingQueue` or `LinkedBlockingQueue`.",
        mentalModel:
          "Think of `PriorityQueue` as a tournament bracket written in a flat array: the champion always stands at position `0` (`peek()` in `O(1)`), while everyone else only has to sit behind whoever beat them—not in a fully sorted line.",
        internalWorking:
          "1. **Heap growth math:** When `PriorityQueue`'s backing array fills up, capacity doubles (`oldCapacity * 2`) if `oldCapacity < 64`, and grows by `1.5x` once larger.\n2. **Linear-time heapify (`O(N)`):** Passing an existing collection to `new PriorityQueue<>(collection)` uses Floyd's bottom-up heapify algorithm, which runs in `O(N)` time instead of `O(N log N)` separate `offer()` calls.",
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
            "Building a `PriorityQueue` from an existing collection uses bottom-up heapify in `O(N)` linear time, which is faster than inserting `N` items one by one in `O(N log N)`."
        },
        tradeoffs:
          "• **Advantage — Fast top-element access:** Keeps the highest-priority item at index `0` in `O(1)` peek time without keeping the entire collection sorted.\n• **Limitation — Slow arbitrary delete & no thread safety:** Calling `remove(obj)` or `contains(obj)` takes `O(N)` linear time, and concurrent threads require `PriorityBlockingQueue` (or a `TreeSet` if items are unique and need `O(log N)` arbitrary deletion).",
        usedInProduction:
          "Job and task schedulers, Dijkstra's shortest-path routing, K-way log merging, and `DelayQueue` (which wraps `PriorityQueue` with a `ReentrantLock` for scheduled delays).",
        importantTakeaways: [
          "`PriorityQueue` is an unbounded Min-Heap by default; `peek()` is `O(1)`, `offer()`/`poll()` are `O(log N)`, and `remove(obj)`/`contains(obj)` are `O(N)`.",
          "Iterating over a `PriorityQueue` does not yield sorted order—poll repeatedly to drain items in order.",
          "It forbids `null` elements and throws `ClassCastException` if elements are not `Comparable` and no `Comparator` is provided."
        ],
        followUpQuestions: [
          {
            question: "How do you create a Min-Heap vs Max-Heap efficiently in Java?",
            answer: "`new PriorityQueue<>()` creates a Min-Heap. For a Max-Heap, pass `Comparator.reverseOrder()` or `(a, b) -> Integer.compare(b, a)`—never use `b - a`, which can overflow on large values."
          },
          {
            question: "Why does `new PriorityQueue<>(collection)` beat inserting N elements via `offer()`?",
            answer: "Passing an existing `Collection` runs Floyd's bottom-up heapify in `O(N)` linear time rather than `O(N log N)` separate `siftUp` insertions."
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
          "`TreeMap` stores entries in a self-balancing Red-Black Tree for `O(log N)` lookups and sorted range queries, while `TreeSet` wraps a `TreeMap`. Both decide key equality using `compareTo() == 0` (or `compare() == 0`) instead of `equals()`, so inconsistent comparators can silently drop or overwrite distinct objects.",
        whyItExists:
          "Hash tables give `O(1)` lookups but cannot answer sorted range questions like 'find the nearest key <= 250' or 'return all keys between A and M'. `TreeMap` solves ordered queries in `O(log N)` time, though mixing up `compareTo()` and `equals()`—such as `BigDecimal(\"1.0\")` vs `BigDecimal(\"1.00\")`—causes subtle missing-entry bugs.",
        whatItIs:
          "Here is how `TreeMap` and `TreeSet` maintain sorted order and equality:\n\n1. **Red-Black Tree structure (`O(log N)` guaranteed):**\n   • `TreeMap` implements `NavigableMap` using a Red-Black Tree (a binary search tree that automatically rebalances via rotations and color flips so tree height never exceeds `2 * log2(N)`).\n   • Operations like `get()`, `put()`, `remove()`, `floorEntry()`, and `ceilingEntry()` all run in guaranteed `O(log N)` time.\n   • `TreeSet` simply wraps a `TreeMap<E, Object>` using a dummy `PRESENT` value.\n\n2. **Why `Comparator` must stay consistent with `equals()`:**\n   • `HashMap` compares keys using `hashCode()` and `equals()`. `TreeMap` never calls either—it navigates Left (`< 0`), Right (`> 0`), or Match (`== 0`) purely via `compareTo()` or `Comparator.compare()`.\n   • **Concrete `BigDecimal` trap:** `new BigDecimal(\"1.0\").equals(new BigDecimal(\"1.00\"))` is `false` (different decimal scales), yet `compareTo()` returns `0`. So `HashSet` stores **both** objects (size `2`), while `TreeSet` treats them as identical and stores **only one** (size `1`).\n\n3. **Null key behavior:**\n   • Natural ordering rejects `null` keys with a `NullPointerException` because calling `null.compareTo(other)` fails, unless you explicitly wrap your comparator with `Comparator.nullsFirst(...)`.",
        mentalModel:
          "`HashSet` asks: 'Do `hashCode()` and `equals()` match?' `TreeSet` never looks at either—it acts like a binary search guide that only asks 'go left (< 0), go right (> 0), or same spot (== 0)?' using `compareTo()`.",
        internalWorking:
          "1. **Red-Black Tree invariants:** Every node (`TreeMap.Entry` with `left`, `right`, `parent`, and `color` boolean) keeps the root black, forbids two consecutive red nodes, and ensures every root-to-leaf path has the same number of black nodes.\n2. **Fail-fast first insert check:** In Java 8+, even inserting the very first key calls `compare(key, key)` so a non-`Comparable` object fails immediately with `ClassCastException` rather than hiding until a second key is inserted.",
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
            "Demonstrates how `BigDecimal(\"1.0\")` and `\"1.00\"` behave differently in `HashSet` vs `TreeSet`, and shows `O(log N)` range lookups with `floorEntry()`."
        },
        tradeoffs:
          "• **Advantage — Sorted order and range queries:** Supports `floorEntry`, `ceilingEntry`, `higherKey`, and `subMap` in guaranteed `O(log N)` time with no hash collisions.\n• **Limitation — Slower than `HashMap` and forbids `null` keys:** `O(log N)` comparisons and pointer traversals are slower than `HashMap`'s `O(1)` lookup, and natural ordering throws `NullPointerException` on `null` keys unless you use `Comparator.nullsFirst(...)`.",
        usedInProduction:
          "Consistent hashing rings (`TreeMap<Long, ServerNode>` using `ceilingEntry(hash)`), SLA latency bucket lookups, and sliding time-window schedulers.",
        importantTakeaways: [
          "`TreeMap` and `TreeSet` determine uniqueness via `compareTo() == 0` or `compare() == 0`, not `equals()`.",
          "Use `NavigableMap` methods (`floorEntry`, `ceilingEntry`, `subMap`) for `O(log N)` range lookups and consistent hashing rings.",
          "Natural-order `TreeMap`/`TreeSet` forbid `null` keys unless given a null-safe `Comparator`."
        ],
        followUpQuestions: [
          {
            question: "Why does `TreeSet` throw `ClassCastException` on the FIRST `add()` in Java 8+ (or why did older Java wait until the 2nd add)?",
            answer: "Modern `TreeMap` calls `compare(key, key)` on the very first insertion so a missing `Comparable` or `Comparator` fails immediately with `ClassCastException` instead of hiding until a second key arrives."
          },
          {
            question: "How do `subMap` / `headMap` / `tailMap` memory views behave?",
            answer: "They return live backed views bounded to `[fromKey, toKey]`: writes inside the range update the parent `TreeMap` immediately, while writes outside the range throw `IllegalArgumentException`."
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
          "`Hashtable` is a legacy synchronized map replaced by `ConcurrentHashMap`. `WeakHashMap` auto-removes entries when keys are garbage collected, `IdentityHashMap` matches keys by `==` reference instead of `equals()`, and `EnumMap` uses a fast array indexed by enum ordinal.",
        whyItExists:
          "Using `HashMap` everywhere wastes memory and CPU when keys are finite enums, leaks memory when caching metadata for unloaded classes or threads, and breaks object-graph cycle tracking when two distinct instances happen to pass `equals()`.",
        whatItIs:
          "Here is what makes each of these four specialized `Map` implementations unique:\n\n1. **`Hashtable` (Legacy — avoid in new code):**\n   • A Java 1.0 thread-safe map that puts `synchronized` on every method, locking the entire table for both reads and writes, and forbids `null` keys and values.\n   • Always replace it with `ConcurrentHashMap`.\n\n2. **`WeakHashMap` (GC-sensitive caches):**\n   • Wraps each key in a `WeakReference`. Once no strong reference to that key exists anywhere else in your program, the Garbage Collector reclaims the key and `WeakHashMap` automatically clears that entry.\n   • **Gotcha:** Never use `String` literals like `\"user-1\"` as keys expecting eviction—the JVM String Pool holds a permanent strong reference to them.\n\n3. **`IdentityHashMap` (Reference equality `k1 == k2`):**\n   • Compares keys with `==` and `System.identityHashCode()` instead of `equals()` and `hashCode()`.\n   • For example, two separate `new String(\"A\")` objects count as two distinct keys.\n\n4. **`EnumMap` (Fastest map for `enum` keys):**\n   • Stores values directly inside a compact `Object[]` array indexed by `key.ordinal()`—no hashing, no buckets, and zero collision overhead.\n   • Forbids `null` keys (values may be `null`) and iterates in enum declaration order.",
        mentalModel:
          "`EnumMap` is a row of numbered pigeonholes matching your enum values in order—the fastest map possible. `WeakHashMap` is a board of self-destructing sticky notes that vanish once nobody outside holds onto the key. `IdentityHashMap` checks twin IDs (`==`) rather than identical faces (`equals()`).",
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
            "`EnumMap` gives `O(1)` array access with minimal memory for enum keys, while `IdentityHashMap` treats two `new String(\"A\")` instances as separate keys because their memory addresses differ."
        },
        tradeoffs:
          "• **Advantage — Specialized efficiency:** `EnumMap` and `EnumSet` (`long` bitmasks) beat `HashMap` and `HashSet` in both CPU and RAM whenever keys are `enum` constants, and `WeakHashMap` prevents metadata leaks.\n• **Limitation — Narrow contracts:** `IdentityHashMap` violates the standard `Map` contract (`equals()`), `WeakHashMap` is not thread-safe and won't evict String-pool literals, and `EnumMap` only accepts one specific `enum` type.",
        usedInProduction:
          "Jackson, Kryo, and Hibernate use `IdentityHashMap` to detect cycles in object graphs; Spring uses `EnumMap` for HTTP status/method lookup tables and `WeakHashMap` for reflection metadata caches.",
        importantTakeaways: [
          "Prefer `EnumMap` and `EnumSet` over `HashMap`/`HashSet` whenever keys are `enum` constants.",
          "Never use `String` literals as keys in `WeakHashMap` expecting GC eviction—the String Pool keeps them alive permanently.",
          "Use `IdentityHashMap` for object-graph traversal and proxy tracking, and replace `Hashtable` with `ConcurrentHashMap`."
        ],
        followUpQuestions: [
          {
            question: "Why is `EnumSet` faster and smaller than `HashSet<MyEnum>`?",
            answer: "`RegularEnumSet` stores up to 64 enum constants inside a single primitive `long` 64-bit bitmask, giving `O(1)` bitwise operations with zero `HashMap.Node` object allocations."
          },
          {
            question: "In what real framework does `IdentityHashMap` appear?",
            answer: "Hibernate `PersistenceContext` and serialization engines like Jackson/Kryo use `IdentityHashMap` to track distinct in-memory object instances even if domain `equals()` returns `true`."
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
          "`Enumeration` is a legacy read-only cursor, `Iterator` adds safe `remove()` across all collections, and `ListIterator` adds bidirectional movement and `set()`/`add()` for `List`s. Separately, changing a key's `hashCode()` fields after inserting it into a `HashMap` orphans the entry in its old bucket so lookups miss it forever.",
        whyItExists:
          "Modifying a collection during traversal without the right cursor triggers `ConcurrentModificationException`, while using mutable objects (like JPA entities whose fields change) as `HashMap` keys silently loses cached entries and leaks heap memory.",
        whatItIs:
          "Let's break down both the three cursor interfaces and the mutable-key `HashMap` bug:\n\n1. **Comparing the three cursors:**\n   • **`Enumeration` (Java 1.0 legacy):** Forward-only, read-only cursor (`hasMoreElements()`, `nextElement()`) used on `Vector` and `Hashtable`. Cannot remove elements.\n   • **`Iterator` (All `Collection`s):** Moves forward (`hasNext()`, `next()`), safely deletes the current item with `remove()`, and fails fast with `ConcurrentModificationException` if the collection is modified externally.\n   • **`ListIterator` (`List` only):** Extends `Iterator` to support moving backward (`hasPrevious()`, `previous()`), reading indexes (`nextIndex()`, `previousIndex()`), replacing (`set(e)`), and inserting (`add(e)`).\n\n2. **Tracing the Mutable Key `HashMap` Bug step by step:**\n   • **Step 1 — Insert:** You create `key = new MutableUser(\"Alice\")` (`hashCode = 100`, bucket `4`) and call `map.put(key, \"VIP\")`. The entry is stored inside `table[4]`.\n   • **Step 2 — Mutate:** Later, your code sets `key.name = \"Bob\"` (`hashCode = 200`, bucket `12`). The entry inside `table[4]` does **not** move automatically!\n   • **Step 3 — Lookup fails:** Calling `map.get(key)` computes bucket `12`, finds nothing, and returns `null`. Even calling `map.get(new MutableUser(\"Alice\"))` reaches bucket `4` and fails `equals()` because the stored key's name is now `\"Bob\"`.\n   • **Step 4 — Memory leak:** `map.size()` is still `1`—the entry is trapped inside `table[4]` until the map is cleared or discarded.",
        mentalModel:
          "Imagine filing a book on the 'Red' shelf (`bucket 4`), then repainting its cover 'Blue' (`bucket 12`) without moving it. Searching the 'Blue' shelf finds nothing, and searching the 'Red' shelf finds a blue book that no longer matches—leaving an unreachable orphan sitting on the shelf.",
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
            "After `key.name` changes from `\"Alice\"` to `\"Bob\"`, neither `cache.get(key)` nor `cache.get(new MutableUser(\"Bob\"))` can find the entry—yet `cache.size()` remains `1`, leaking the orphaned entry."
        },
        tradeoffs:
          "• **Advantage of immutable keys:** Using `String`, `UUID`, `Integer`, or Java `record`s guarantees `hashCode()` and `equals()` never drift after insertion.\n• **Pitfall with JPA `@Entity` keys:** Entities often start with `id = null` and receive a generated ID after `save()`, so putting unpersisted mutable entities into a `HashSet` or `HashMap` easily orphans them.",
        usedInProduction:
          "Static analyzers like SonarQube and Checkstyle flag mutable fields in `hashCode()`/`equals()`, and production services prefer immutable `record` or `String`/`Long` keys in maps and sets.",
        importantTakeaways: [
          "Keys placed in a `HashMap` or `HashSet` must keep their `hashCode()` and `equals()` fields immutable after insertion.",
          "`Enumeration` is legacy read-only; `Iterator` supports forward traversal and `remove()`; `ListIterator` adds backward traversal, `set()`, and `add()` for `List`s.",
          "To filter a `List` safely without `ConcurrentModificationException`, prefer `list.removeIf(...)` or `iterator.remove()`."
        ],
        followUpQuestions: [
          {
            question: "How do you safely remove matching items while iterating a `List`?",
            answer: "Use `list.removeIf(cond)` (the fastest option, shifting elements cleanly in one pass on `ArrayList`) or an explicit `Iterator.remove()`. Never call `list.remove(x)` inside a `for-each` loop."
          },
          {
            question: "Are `ConcurrentHashMap` iterators Fail-Fast or Fail-Safe?",
            answer: "They are weakly consistent (never throwing `ConcurrentModificationException`): they traverse live `volatile` nodes without copying the whole table and may or may not reflect concurrent writes."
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
