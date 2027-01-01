import { CoreCSTopic } from "@/types/core-cs";

export const DSA_HASHING_PROG_TOPICS: CoreCSTopic[] = [
  // ===========================================================================
  // MODULE 6: HASHING & HASH TABLES
  // ===========================================================================
  {
    id: "dsa-t-hashing",
    title: "1. Hashing & Hash Tables",
    moduleId: "dsa-mod-hashing",
    moduleTitle: "Module 6 · Hashing & Hash Tables",
    summary:
      "Average O(1) key-value lookup via hash functions, collision math, separate chaining, open addressing (linear, quadratic, double hashing), rehashing, and Java HashMap / C++ unordered_map internals.",
    concepts: [
      {
        id: "dsa-hash-intro",
        title: "Introduction to Hashing & Hash Table ADT",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Hashing Fundamentals",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "**Hashing** is the technique of mapping an arbitrarily large key (such as a string, object, or 64-bit integer) through a deterministic **hash function** $h(k)$ into a fixed-range array index $[0, m - 1]$ inside a **Hash Table**, achieving $O(1)$ average-case insert, lookup, and delete.",
        whyItExists:
          "Balanced BSTs (`TreeMap`, `std::map`) guarantee $O(\\log n)$ lookups by comparing keys step-by-step, while a direct-address array requires wasteful gigabytes if keys span $0$ to $10^9$. Hashing compresses sparse large key spaces into compact arrays without key comparisons.",
        howItWorks:
          "1. **Key Universe Mapping**: Accept any immutable key `k` and compute an integer hash code.\n2. **Index Compression**: Reduce the raw hash integer into bucket range `0 .. capacity - 1`, usually via `hashCode & (capacity - 1)` (power-of-two capacity) or `Math.abs(hashCode) % capacity`.\n3. **Bucket Placement**: Store the `(key, value)` entry inside bucket `index`.\n4. **Collision Policy**: Because $|U| \\gg m$, two distinct keys may map to the same slot; a collision strategy resolves conflicts cleanly.",
        keyDetails: [
          "**Direct Address Table vs Hash Table**: Direct addressing uses `arr[key]` directly ($O(1)$ worst case, infeasible for strings or huge integers); hash tables apply `h(key) % m` to bound RAM to $O(n)$.",
          "**Hash Code Contract**: Equal keys **must** always produce equal hash codes (`k1.equals(k2) => k1.hashCode() == k2.hashCode()`). Mutating a key field after insertion strands the entry in the wrong bucket!",
          "**No Ordering Guarantee**: Hash tables trade sorted range queries (`floor`, `ceiling`, sorted iteration) for $O(1)$ point lookups."
        ],
        workedExample: {
          title: "Storing Sparse Student Roll Numbers into an 8-Slot Table",
          scenario:
            "Suppose student IDs are `[1042, 2099, 4105, 8117]` and table capacity is `m = 8` using $h(k) = k \\bmod 8$. Compute each bucket slot.",
          expectedOutcome:
            "`1042 % 8 = 2`, `2099 % 8 = 3`, `4105 % 8 = 1`, `8117 % 8 = 5`. Four sparse 4-digit keys pack cleanly into an 8-element array with zero collisions."
        },
        visual: {
          title: "Hash Table Direct Bucket Mapping (m = 8)",
          caption: "Hash function compresses large integer IDs directly into array buckets `0..7`.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "null", highlight: "dim" },
              { index: "1", value: "4105 → Ana", highlight: "accent" },
              { index: "2", value: "1042 → Raj", highlight: "success" },
              { index: "3", value: "2099 → Lee", highlight: "accent" },
              { index: "4", value: "null", highlight: "dim" },
              { index: "5", value: "8117 → Sam", highlight: "warn" },
              { index: "6", value: "null", highlight: "dim" },
              { index: "7", value: "null", highlight: "dim" }
            ],
            pointers: [{ label: "h(1042)=2", cellIndex: 2, color: "success" }]
          },
          components: [
            { label: "Hash Function h(k)", desc: "Deterministic arithmetic converting key `1042` to index `2`." },
            { label: "Bucket Array", desc: "Fixed contiguous array of length `m = 8` enabling $O(1)$ direct indexing." }
          ],
          walkthroughSteps: [
            "Compute `h(1042) = 1042 % 8 = 2`; write `(1042, Raj)` at index `2`.",
            "Compute `h(2099) = 2099 % 8 = 3`; write `(2099, Lee)` at index `3`.",
            "Compute `h(4105) = 1` and `h(8117) = 5`; lookups jump straight to the index without scanning empty buckets."
          ]
        },
        examples: [
          {
            title: "Simple Dictionary Lookup & Frequency Count (Java + C++)",
            description: "O(1) average frequency counting vs O(n log n) tree map alternative.",
            language: "java",
            code: `import java.util.HashMap;
import java.util.Map;

public class HashIntroDemo {
    public static void main(String[] args) {
        int[] ids = {1042, 2099, 4105, 8117};
        String[] names = {"Raj", "Lee", "Ana", "Sam"};

        Map<Integer, String> directory = new HashMap<>();
        for (int i = 0; i < ids.length; i++) {
            directory.put(ids[i], names[i]); // Average O(1) per insert
        }

        // Direct hash lookup without scanning all students
        System.out.println("ID 2099 -> " + directory.get(2099));
        System.out.println("Has 9999 -> " + directory.containsKey(9999));
    }
}`,
            output: `ID 2099 -> Lee
Has 9999 -> false`
          }
        ],
        complexity: {
          timeBest: "O(1) search / insert / delete",
          timeAverage: "O(1) under Simple Uniform Hashing",
          timeWorst: "O(n) if all keys collide into one bucket",
          space: "O(n + m) for n entries and m buckets",
          notes: "Hash tables assume hash calculation time is O(L) where key length L is small/bounded."
        },
        prosCons: {
          advantages: [
            "Fastest point lookup, insertion, and deletion on average: O(1)",
            "Supports arbitrary keys (strings, tuples, UUIDs) via custom hash functions"
          ],
          disadvantages: [
            "Worst-case O(n) degradation on pathological hash collisions",
            "Cannot answer range queries (`>=`, `<=`), min/max, or sorted traversal efficiently"
          ],
          useCases: [
            "Symbol tables in compilers and runtime interpreters",
            "In-memory caches, session stores, and frequency counters",
            "Database hash indexes for equality predicates (`WHERE id = 42`)"
          ]
        },
        comparisonTable: {
          title: "Hash Table vs Balanced BST (Red-Black / AVL)",
          headers: ["Dimension", "Hash Table", "Balanced BST (TreeMap / std::map)"],
          rows: [
            ["Search / Insert / Delete (Avg)", "O(1)", "O(log n)"],
            ["Worst-Case Search", "O(n) (or O(log n) in Java 8 tree bins)", "O(log n) strict guarantee"],
            ["Iteration Order", "Unordered / hash-dependent", "Sorted ascending by key"],
            ["Range Queries (`[L, R]`)", "O(n) scan", "O(log n + k)"],
            ["Memory Overhead", "Empty load-factor headroom (~25–50%)", "2–3 child/parent pointers per node"]
          ]
        },
        examPoints: [
          "Hash Table average $O(1)$ relies on **Simple Uniform Hashing** and bounded load factor $\\alpha = n / m$.",
          "Never use mutable objects as HashMap keys—if a key's fields mutate after `put()`, its `hashCode()` changes and `get()` returns `null`.",
          "Java `HashMap` allows one `null` key (always mapped to bucket `0`), whereas `Hashtable` and `ConcurrentHashMap` forbid `null` keys."
        ],
        relatedConceptIds: ["dsa-hash-functions", "dsa-hash-collisions", "dsa-hash-internals"],
        quickRevision: [
          {
            id: "qr-hash-intro-1",
            type: "Conceptual",
            question: "Why does Java require overriding `equals()` and `hashCode()` together for custom HashMap key classes?",
            answer: "Equal objects must map to the same bucket before `equals()` is checked; breaking this invariant makes keys unfindable.",
            explanation: "`HashMap` first narrows search to a single bucket using `hashCode()`, then scans that bucket using `equals()`."
          },
          {
            id: "qr-hash-intro-2",
            type: "Comparison",
            question: "When should you choose a `TreeMap` instead of a `HashMap` despite slower O(log n) point lookups?",
            answer: "When you need sorted keys, floor/ceiling queries, or `[low, high]` range scans.",
            explanation: "Hash tables scatter keys unpredictably, making sorted/range queries require O(n log n) sorting."
          }
        ]
      },
      {
        id: "dsa-hash-functions",
        title: "Hash Functions (Division, Multiplication & Polynomial Rolling)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Hashing Fundamentals",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "A **hash function** is a pure, fast mathematical transformation $h(k) \\to [0, m - 1]$ that distributes keys uniformly and unpredictably across all table buckets to minimize clustering.",
        whyItExists:
          "A poor hash function (e.g., taking only the first letter of a username or taking `key % 100` when keys are multiples of 10) piles thousands of keys into a handful of buckets, collapsing $O(1)$ performance into $O(n)$.",
        howItWorks:
          "1. **Division Method**: $h(k) = k \\bmod m$. Choose $m$ as a **prime** far from powers of 2 ($2^p$) and powers of 10 so trailing bit/digit patterns do not skew buckets.\n2. **Multiplication Method (Knuth)**: $h(k) = \\lfloor m \\cdot ((k \\cdot A) \\bmod 1) \\rfloor$, where $A \\approx (\\sqrt{5}-1)/2 \\approx 0.6180339887$; insensitive to $m = 2^p$.\n3. **Polynomial Rolling Hash (Strings)**: $h(s) = \\left(\\sum_{i=0}^{L-1} s[i] \\cdot p^i\\right) \\bmod M$, where $p = 31$ or $131$ and $M = 10^9 + 7$ (computed iteratively via Horner's rule).\n4. **Bit Mixing / Murmur / SplitMix**: XOR-shift high bits into low bits (`h ^ (h >>> 16)`) so power-of-two masking uses entropy from all bits.",
        keyDetails: [
          "**Determinism Rule**: Given identical input `k`, $h(k)$ must always return the exact same integer—random numbers inside $h(k)$ make entries unretrievable.",
          "**Power-of-Two Mask Trap**: Computing `h & (m - 1)` when `m = 2^k` ignores all upper 28+ bits unless a bit-mixer (`h ^ (h >>> 16)`) spreads high-bit entropy downward.",
          "**String Hash Formula**: Java `String.hashCode()` uses base $p = 31$ via `h = 31 * h + ch` (fast shift-subtract `31 * h = (h << 5) - h`)."
        ],
        workedExample: {
          title: "Computing Polynomial Rolling Hash for \"cat\" (p = 31, M = 101)",
          scenario:
            "Encode lowercase ASCII characters with `a=1, b=2, c=3, ..., t=20` using Horner's rule $h = (h \\cdot 31 + val) \\bmod 101$. Compare against a naive character sum (`'act'` vs `'cat'`).",
          expectedOutcome:
            "Naive sum gives `'cat' = 3+1+20 = 24` and `'act' = 1+3+20 = 24` (guaranteed anagram collision!). Polynomial hash gives `'cat' -> 54` while `'act' -> 12`, distinguishing permutations cleanly."
        },
        visual: {
          title: "Horner's Rule String Hash Evaluation for \"cat\"",
          caption: "Position-weighted multiplication ensures anagrams produce distinct bucket indices.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Step 1: 'c' (val = 3)",
                statusNote: "h = (0 * 31 + 3) mod 101",
                cells: [
                  { label: "char = 'c'", highlight: "accent" },
                  { label: "h = 3", highlight: "success" }
                ]
              },
              {
                stepTitle: "Step 2: 'a' (val = 1)",
                statusNote: "h = (3 * 31 + 1) mod 101 = 94",
                cells: [
                  { label: "prev = 3", highlight: "dim" },
                  { label: "char = 'a'", highlight: "accent" },
                  { label: "h = 94", highlight: "success" }
                ]
              },
              {
                stepTitle: "Step 3: 't' (val = 20)",
                statusNote: "h = (94 * 31 + 20) mod 101 = 2934 mod 101 = 5",
                cells: [
                  { label: "prev = 94", highlight: "dim" },
                  { label: "char = 't'", highlight: "accent" },
                  { label: "bucket = 5", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Prime Base p = 31", desc: "Breaks permutation symmetry so `'cat'` and `'act'` hash differently." },
            { label: "Prime Modulus M = 101", desc: "Prevents integer overflow while distributing modulo remainders evenly." }
          ],
          walkthroughSteps: [
            "Initialize `h = 0`, then fold `'c'` (`3`): `h = 3`.",
            "Multiply previous `h` by `31` and add `'a'` (`1`): `h = 94`.",
            "Multiply `94 * 31 + 20 = 2934`, reduce mod `101`: `2934 = 29 * 101 + 5`, landing cleanly in bucket `5`."
          ]
        },
        examples: [
          {
            title: "String Polynomial Rolling Hash & Bit-Mixing Helper (Java)",
            description: "O(L) string hashing with 64-bit modular arithmetic plus HashMap-style high-bit mixing.",
            language: "java",
            code: `public class HashFunctionDemo {
    public static int polyHash(String s, int mod) {
        long h = 0;
        long p = 31;
        for (int i = 0; i < s.length(); i++) {
            int val = s.charAt(i) - 'a' + 1;
            h = (h * p + val) % mod;
        }
        return (int) h;
    }

    // Java HashMap-style bit spread before (n - 1) & hash mask
    public static int spreadBits(int hashCode) {
        return hashCode ^ (hashCode >>> 16);
    }

    public static void main(String[] args) {
        System.out.println("hash('cat') % 101 = " + polyHash("cat", 101));
        System.out.println("hash('act') % 101 = " + polyHash("act", 101));
    }
}`,
            output: `hash('cat') % 101 = 5
hash('act') % 101 = 52`
          }
        ],
        complexity: {
          timeBest: "O(1) for fixed-width integers",
          timeAverage: "O(L) for strings of length L",
          timeWorst: "O(L) deterministic evaluation",
          space: "O(1) auxiliary variables",
          notes: "Cryptographic hashes (SHA-256) are overkill for HashMaps; non-cryptographic mixers like MurmurHash3 / xxHash are much faster."
        },
        prosCons: {
          advantages: [
            "Uniform bit diffusion keeps average chain length bounded near load factor alpha",
            "Horner's rule computes arbitrary-length polynomial hashes in one linear pass"
          ],
          disadvantages: [
            "Deterministic hashes can be exploited by HashDoS attacks unless seeded (SipHash)",
            "Bad choice of modulus m (e.g., even or multiple of key stride) destroys uniformity"
          ],
          useCases: [
            "Language runtime hash tables (`HashMap`, Python `dict` using SipHash)",
            "Rabin-Karp substring rolling hashes and Bloom filters"
          ]
        },
        examPoints: [
          "Naive character sum hashes collide on all anagrams (`\"stop\"`, `\"pots\"`, `\"tops\"`); always weight positions with a prime base `p`.",
          "In Java `HashMap`, `(h = key.hashCode()) ^ (h >>> 16)` mixes upper 16 bits into lower 16 bits before masking with `table.length - 1`.",
          "For Division Method $h(k) = k \\bmod m$, avoid $m = 2^p$ unless bits are pre-mixed, because $k \\bmod 2^p$ depends solely on the lowest $p$ bits."
        ],
        relatedConceptIds: ["dsa-hash-intro", "dsa-hash-collisions", "algo-rabin-karp"],
        quickRevision: [
          {
            id: "qr-hash-func-1",
            type: "Conceptual",
            question: "Why does `h(k) = k % 16` perform poorly if keys are 16-byte-aligned memory addresses?",
            answer: "Every 16-byte-aligned address ends in binary `0000`, so every single key hashes to bucket `0`.",
            explanation: "Modulo a power of 2 only inspects the lowest $\\log_2 m$ bits, causing 100% collisions on stride-aligned keys."
          },
          {
            id: "qr-hash-func-2",
            type: "Technical",
            question: "What problem does `(h ^ (h >>> 16))` solve in a power-of-two capacity hash table?",
            answer: "It propagates entropy from the upper 16 bits into the lower bits used by bitmask indexing.",
            explanation: "Keys differing only in higher bits (like consecutive floats or packed coordinates) would otherwise land in the same small bucket range."
          }
        ]
      },
      {
        id: "dsa-hash-collisions",
        title: "Hash Collisions, Birthday Paradox & Load Factor",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Hashing Fundamentals",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "A **hash collision** occurs whenever two distinct keys $k_1 \\neq k_2$ map to the same bucket ($h(k_1) = h(k_2)$). The **load factor** $\\alpha = n / m$ measures how full a hash table with $n$ entries and $m$ buckets currently is.",
        whyItExists:
          "Because the universe of possible keys (strings, 64-bit IDs) vastly outnumbers any finite bucket array (Pigeonhole Principle), collisions are mathematically inevitable even in sparsely filled tables.",
        howItWorks:
          "1. **Pigeonhole Principle**: If $n > m$, at least one bucket strictly holds $\\ge 2$ keys.\n2. **Birthday Paradox Surprise**: Even when $n \\ll m$, a collision probability crosses **50%** once $n \\approx 1.18 \\sqrt{m}$ (e.g., just **23 keys** in $m = 365$ buckets!).\n3. **Load Factor Control**: Keeping $\\alpha = n / m$ below threshold (`0.75` for chaining in Java, `0.5` for open addressing) bounds expected probe/chain length to $O(1)$.\n4. **Resolution Families**: Collisions are resolved either externally per bucket (**Separate Chaining**) or inside unused table slots (**Open Addressing**).",
        keyDetails: [
          "**Birthday Paradox Rule**: Collisions begin happening around $\\sqrt{m}$ elements, never wait until $n = m$!",
          "**Load Factor Bounds**: In Separate Chaining $\\alpha$ can exceed `1.0` (expected chain length $= \\alpha$); in Open Addressing $\\alpha$ **must stay strictly $< 1.0$** because entries reside directly in table slots.",
          "**Java Default**: `HashMap` uses initial capacity `16` and `DEFAULT_LOAD_FACTOR = 0.75`, giving an optimal balance between cache space and probe cost."
        ],
        workedExample: {
          title: "Birthday Paradox & Load Factor Calculation on m = 100 Buckets",
          scenario:
            "Suppose a hash table has `m = 100` buckets and `75` inserted keys, with `h(12) = 2` and `h(112) = 2`.",
          expectedOutcome:
            "Load factor is $\\alpha = 75 / 100 = 0.75$. Even though 25+ buckets remain untouched due to random clustering (first collision likely occurred around $\\sqrt{100} \\approx 12$ inserts), keys `12` and `112` collide at bucket `2` and must be disambiguated."
        },
        visual: {
          title: "Collision at Bucket 2 & Load Factor Impact",
          caption: "Two distinct keys (12 and 112) hash to index 2 while empty buckets remain nearby.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "300", highlight: "dim" },
              { index: "1", value: "empty", highlight: "dim" },
              { index: "2", value: "12 vs 112", highlight: "warn" },
              { index: "3", value: "403", highlight: "success" },
              { index: "4", value: "empty", highlight: "dim" },
              { index: "5", value: "205", highlight: "success" }
            ],
            pointers: [{ label: "COLLISION!", cellIndex: 2, color: "warn" }]
          },
          components: [
            { label: "Bucket 2 Collision", desc: "`12 % 10 == 2` and `112 % 10 == 2` compete for index 2." },
            { label: "Load Factor α = n/m", desc: "Determines whether chains/probes remain constant or degrade toward O(n)." }
          ],
          walkthroughSteps: [
            "Key `12` inserts cleanly into empty bucket `2`.",
            "Key `112` hashes to `112 % 10 = 2`, finding `12` already present (collision!).",
            "Resolution stores both without overwriting `12` (unlike naive array assignment)."
          ]
        },
        examples: [
          {
            title: "Measuring Load Factor & Collision Rate (Java)",
            description: "Simulates inserting N keys into M buckets and printing load factor vs actual collisions.",
            language: "java",
            code: `public class CollisionStatsDemo {
    public static void main(String[] args) {
        int m = 10;
        int[] keys = {12, 25, 33, 112, 45, 78, 91};
        boolean[] occupied = new boolean[m];
        int collisions = 0;

        for (int k : keys) {
            int idx = k % m;
            if (occupied[idx]) {
                collisions++;
                System.out.println("Collision for key " + k + " at bucket " + idx);
            } else {
                occupied[idx] = true;
            }
        }
        double alpha = (double) keys.length / m;
        System.out.printf("Load factor alpha = %.2f, total collisions = %d%n", alpha, collisions);
    }
}`,
            output: `Collision for key 112 at bucket 2
Collision for key 45 at bucket 5
Load factor alpha = 0.70, total collisions = 2`
          }
        ],
        complexity: {
          timeBest: "O(1) collision check",
          timeAverage: "O(1 + α) lookup under uniform hashing",
          timeWorst: "O(n) if α grows unbounded or adversary forces all collisions",
          space: "O(n + m)",
          notes: "For Open Addressing with random probing, unsuccessful search expects roughly 1 / (1 - α) probes."
        },
        prosCons: {
          advantages: [
            "Tracking load factor predicts exact moment to resize before lookup latency spikes",
            "Explicit collision handling guarantees zero data loss across arbitrary key sets"
          ],
          disadvantages: [
            "Requires storing full keys (not just hashes) inside entries to verify equality on collision",
            "High load factor (> 0.8) rapidly degrades open-addressed probe lengths"
          ],
          useCases: [
            "Capacity tuning in `HashMap(initialCapacity, loadFactor)` when item count is known",
            "HashDoS defense by switching colliding buckets to balanced trees or randomized seeds"
          ]
        },
        examPoints: [
          "If a table holds 365 slots, by the **Birthday Paradox** just **23 keys** already yield >50% collision chance!",
          "For Open Addressing, load factor $\\alpha = n/m$ can **never** exceed `1.0`; for Chaining, $\\alpha > 1.0$ is possible cleanly.",
          "Always verify `existingKey.equals(searchKey)` inside a bucket—matching `hashCode()` alone never proves key equality."
        ],
        relatedConceptIds: ["dsa-hash-chaining", "dsa-hash-open-addressing", "dsa-hash-rehashing"],
        quickRevision: [
          {
            id: "qr-hash-col-1",
            type: "Technical",
            question: "What is the load factor $\\alpha$ of a hash table with 128 buckets and 96 entries?",
            answer: "$\\alpha = 96 / 128 = 0.75$.",
            explanation: "Load factor $\\alpha$ is strictly $n / m$ (stored entries divided by total bucket slots)."
          },
          {
            id: "qr-hash-col-2",
            type: "Conceptual",
            question: "Can two non-equal keys safely exist in the same bucket if their `hashCode()` values match?",
            answer: "Yes — that is a normal hash collision resolved by chaining or probing plus `equals()` checks.",
            explanation: "Because hash values map an infinite space into 32-bit ints and finite buckets, distinct keys often share hashes."
          }
        ]
      },
      {
        id: "dsa-hash-chaining",
        title: "Separate Chaining Collision Resolution",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Collision Resolution",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "**Separate Chaining** resolves hash collisions by making every bucket index store a pointer to a secondary container—typically a **linked list** (or balanced red-black tree under high collision load)—holding all entries that hash to that bucket.",
        whyItExists:
          "Storing colliding entries outside the main table array keeps other buckets completely unaffected (no primary/secondary clustering) and allows deletions and $\\alpha > 1$ capacities cleanly without tombstone bugs.",
        howItWorks:
          "1. **Compute Bucket**: `idx = h(key)`.\n2. **Search Chain**: Traverse nodes in `table[idx]`; compare full keys (`node.key.equals(key)`).\n3. **Insert / Update**: If found, overwrite `value`. Otherwise append/prepend a new node to `table[idx]`.\n4. **Delete**: Unlink node from `table[idx]`'s list directly in $O(1)$ once located—no tombstones needed.\n5. **Treeify (Java 8 Optimization)**: If a single bucket exceeds length `8` (and table capacity $\\ge 64$), convert that bucket's linked list into a Red-Black Tree so worst-case search improves from $O(n)$ to $O(\\log n)$.",
        keyDetails: [
          "**Expected Chain Length**: Under uniform hashing with load factor $\\alpha = n/m$, unsuccessful lookup inspects $\\alpha$ nodes and successful lookup inspects $1 + \\alpha / 2$ nodes on average.",
          "**Clean Deletions**: Removing a node simply relinks pointers; it never degrades subsequent searches like open-addressing tombstones.",
          "**Memory Trade-off**: Requires per-node heap allocations (`Node` object + `next` pointer), reducing CPU cache locality relative to flat open-addressed arrays."
        ],
        workedExample: {
          title: "Inserting [12, 22, 32, 15] into m = 5 Separate Chaining Table",
          scenario:
            "Hash function is $h(k) = k \\bmod 5$. Trace insertions `12`, `22`, `32`, then `15`.",
          expectedOutcome:
            "Bucket `2` holds chain `12 → 22 → 32` (`h = 2` for all three); Bucket `0` holds `15` (`15 % 5 = 0`); buckets `1, 3, 4` remain `null`."
        },
        visual: {
          title: "Separate Chaining Linked Lists per Bucket (m = 5)",
          caption: "Colliding keys chain cleanly off bucket 2 without spilling into bucket 3 or 4.",
          spec: {
            kind: "linked-nodes",
            nodes: [
              { value: "Bucket[2]", subLabel: "head" },
              { value: "key=12", subLabel: "12%5=2", highlight: true },
              { value: "key=22", subLabel: "22%5=2", highlight: true },
              { value: "key=32", subLabel: "32%5=2", highlight: true }
            ]
          },
          components: [
            { label: "Bucket[2] Head Pointer", desc: "Entry point to the chain for all keys with `k % 5 == 2`." },
            { label: "Node Next Pointers", desc: "Connect colliding entries sequentially for linear key equality checks." }
          ],
          walkthroughSteps: [
            "Insert `12` (`12 % 5 = 2`): Bucket `2` points to `Node(12)`.",
            "Insert `22` (`22 % 5 = 2`): Walk `Node(12)`, verify `22 != 12`, link `Node(22)` cleanly.",
            "Insert `32` (`32 % 5 = 2`): Traverse chain to confirm absence and link `Node(32)`. Bucket `3` stays empty."
          ]
        },
        examples: [
          {
            title: "Separate Chaining Hash Table Implementation in Java",
            description: "Generic array-of-linked-lists table supporting put, get, and clean remove without tombstones.",
            language: "java",
            code: `public class ChainedHashMap<K, V> {
    private static class Node<K, V> {
        final K key;
        V val;
        Node<K, V> next;
        Node(K key, V val, Node<K, V> next) {
            this.key = key;
            this.val = val;
            this.next = next;
        }
    }

    @SuppressWarnings("unchecked")
    private final Node<K, V>[] buckets = new Node[8];

    private int index(K key) {
        return Math.floorMod(key.hashCode(), buckets.length);
    }

    public void put(K key, V val) {
        int idx = index(key);
        for (Node<K, V> cur = buckets[idx]; cur != null; cur = cur.next) {
            if (cur.key.equals(key)) {
                cur.val = val; // Update existing
                return;
            }
        }
        buckets[idx] = new Node<>(key, val, buckets[idx]); // O(1) prepend
    }

    public V get(K key) {
        int idx = index(key);
        for (Node<K, V> cur = buckets[idx]; cur != null; cur = cur.next) {
            if (cur.key.equals(key)) return cur.val;
        }
        return null;
    }

    public static void main(String[] args) {
        ChainedHashMap<Integer, String> map = new ChainedHashMap<>();
        map.put(10, "A");
        map.put(18, "B"); // 18 % 8 == 2 == 10 % 8 (collides cleanly)
        System.out.println("10 -> " + map.get(10) + ", 18 -> " + map.get(18));
    }
}`,
            output: `10 -> A, 18 -> B`
          }
        ],
        complexity: {
          timeBest: "O(1) when bucket has 0–1 nodes",
          timeAverage: "O(1 + α) = O(1) with resizing",
          timeWorst: "O(n) with linked lists (O(log n) with Red-Black tree bins)",
          space: "O(n + m) including node link pointers",
          notes: "Used by Java HashMap, C++ std::unordered_map, and Go maps (chunked array buckets)."
        },
        prosCons: {
          advantages: [
            "Simple deletion without tombstone markers",
            "Gracefully tolerates temporary load factors > 1.0 without overflowing",
            "Immune to primary/secondary clustering across unrelated buckets"
          ],
          disadvantages: [
            "Poor CPU cache locality due to pointer chasing across heap nodes",
            "Extra memory overhead per entry for `next` pointers and node headers"
          ],
          useCases: [
            "Java `HashMap`, C++ `std::unordered_map`, PostgreSQL hash buckets",
            "Tables with frequent deletions or unknown peak key counts"
          ]
        },
        examPoints: [
          "Expected average lookup time with Separate Chaining under uniform hashing is $\\Theta(1 + \\alpha)$.",
          "Deleting an element in Separate Chaining **never** needs tombstones; standard singly linked-list unlinking suffices.",
          "Java 8+ converts buckets exceeding length `8` (`TREEIFY_THRESHOLD`) into Red-Black Trees to guarantee $O(\\log n)$ worst-case lookup even under attack."
        ],
        relatedConceptIds: ["dsa-hash-open-addressing", "dsa-hash-internals", "dsa-hash-collisions"],
        quickRevision: [
          {
            id: "qr-hash-chain-1",
            type: "Conceptual",
            question: "Why does Separate Chaining handle frequent deletions much more cleanly than Open Addressing?",
            answer: "Unlinking a node from a bucket's chain does not affect probe paths for keys hashed to any other slot.",
            explanation: "Open addressing puts colliding keys along shared probe sequences inside the table itself, so removing an entry breaks downstream searches unless a tombstone is left."
          },
          {
            id: "qr-hash-chain-2",
            type: "Technical",
            question: "If $n = 200$ items are stored in $m = 50$ buckets using Separate Chaining under uniform hashing, what is the expected unsuccessful lookup length?",
            answer: "$\\alpha = 200 / 50 = 4$ node inspections on average.",
            explanation: "An unsuccessful search must inspect all keys stored inside the target bucket chain, averaging $\\alpha = n/m$ nodes."
          }
        ]
      },
      {
        id: "dsa-hash-open-addressing",
        title: "Open Addressing (Linear, Quadratic Probing & Double Hashing)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Collision Resolution",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "**Open Addressing** (Closed Hashing) stores every entry directly inside the hash table array itself with zero external linked lists. When bucket `h(k)` is occupied, it follows a deterministic **probe sequence** $h(k, i)$ for $i = 0, 1, 2, \\dots$ until finding an empty slot.",
        whyItExists:
          "Pointer chasing in linked lists triggers frequent CPU L1/L2 cache misses. Packing keys directly inside a flat contiguous array maximizes spatial locality and avoids heap allocation per entry (used by Python `dict`, Rust `HashMap`/SwissTable, and Chrome V8).",
        howItWorks:
          "1. **Linear Probing**: $h(k, i) = (h_1(k) + i) \\bmod m$. Great cache locality, but creates **Primary Clustering** (long contiguous filled blocks that grow faster as more keys hit anywhere in the block).\n2. **Quadratic Probing**: $h(k, i) = (h_1(k) + c_1 i + c_2 i^2) \\bmod m$. Avoids primary clustering, but causes **Secondary Clustering** (keys with same $h_1(k)$ trace identical paths) and may miss empty slots unless $m$ is prime with $\\alpha \\le 0.5$.\n3. **Double Hashing**: $h(k, i) = (h_1(k) + i \\cdot h_2(k)) \\bmod m$, where $h_2(k) \\neq 0$ and $\\gcd(h_2(k), m) = 1$. Eliminates both primary and secondary clustering.\n4. **Lazy Deletion (Tombstones)**: Deleting a slot marks it `DELETED` (tombstone) rather than `EMPTY`, so downstream searches continue probing past the deleted slot instead of stopping prematurely.",
        keyDetails: [
          "**$h_2(k)$ Requirements**: Must NEVER evaluate to `0` (or the probe loops forever on one slot!), commonly $h_2(k) = R - (k \\bmod R)$ where prime $R < m$.",
          "**Tombstone Rule**: Insertions may reuse `DELETED` slots; searches MUST keep probing past `DELETED` and only terminate upon hitting `EMPTY` (or checking all $m$ slots).",
          "**Cluster Comparison**: Linear = primary + secondary clustering; Quadratic = secondary clustering only; Double Hashing = virtually no clustering."
        ],
        workedExample: {
          title: "Linear Probing vs Double Hashing on m = 7 Table (Keys: 50, 700, 76, 85)",
          scenario:
            "Insert keys `[50, 700, 76, 85]` with $h_1(k) = k \\bmod 7$. In Double Hashing, use $h_2(k) = 5 - (k \\bmod 5)$. Compare Linear Probing (`50->1`, `700->0`, `76->6`, `85->1 collides!`) against Double Hashing.",
          expectedOutcome:
            "With Linear Probing: `85 % 7 = 1` (taken by `50`), probes `2` (empty) -> places `85` at index `2` adjacent to `50`. With Double Hashing: $h_2(85) = 5 - (85 \\bmod 5) = 5$, so next slot is $(1 + 1 \\cdot 5) \\bmod 7 = 6$ (taken by `76`), then $(1 + 2 \\cdot 5) \\bmod 7 = 4$ -> spreads `85` to index `4`, avoiding cluster growth."
        },
        visual: {
          title: "Linear Probing vs Double Hashing Placement on m = 7",
          caption: "Linear probing creates a contiguous run `[0,1,2]`; double hashing jumps straight to open slot `4`.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "700", highlight: "success" },
              { index: "1", value: "50", highlight: "accent" },
              { index: "2", value: "85 (LP)", highlight: "warn" },
              { index: "3", value: "EMPTY", highlight: "dim" },
              { index: "4", value: "85 (DH)", highlight: "success" },
              { index: "5", value: "EMPTY", highlight: "dim" },
              { index: "6", value: "76", highlight: "accent" }
            ],
            pointers: [
              { label: "LP +1", cellIndex: 2, color: "warn" },
              { label: "DH i=2", cellIndex: 4, color: "success" }
            ]
          },
          components: [
            { label: "Primary Cluster [0,1,2]", desc: "Linear probing merges adjacent keys into one contiguous block, raising hit probability." },
            { label: "Double Hash Jump", desc: "Key-dependent stride `h2(85) = 5` skips crowded regions." }
          ],
          walkthroughSteps: [
            "Insert `50 -> 1`, `700 -> 0`, `76 -> 6` directly with zero collisions.",
            "Insert `85`: primary index `85 % 7 = 1` collides with `50`.",
            "Linear probing checks `(1 + 1) % 7 = 2` (clumps onto `[0,1,2]`). Double hashing uses `h2 = 5`, probes `(1+5)%7=6` (hit), then `(1+10)%7=4` (placed cleanly)."
          ]
        },
        examples: [
          {
            title: "Open Addressing with Double Hashing & Tombstones (Java)",
            description: "Demonstrates insert, search, and tombstone-safe delete on a fixed table.",
            language: "java",
            code: `public class DoubleHashTable {
    private static final int EMPTY = Integer.MIN_VALUE;
    private static final int DELETED = Integer.MIN_VALUE + 1;
    private final int[] table;
    private final int m = 7;

    public DoubleHashTable() {
        table = new int[m];
        java.util.Arrays.fill(table, EMPTY);
    }

    private int h1(int k) { return Math.floorMod(k, m); }
    private int h2(int k) { return 5 - Math.floorMod(k, 5); } // Always in [1..5], never 0

    public void insert(int key) {
        int start = h1(key), step = h2(key);
        for (int i = 0; i < m; i++) {
            int idx = (start + i * step) % m;
            if (table[idx] == EMPTY || table[idx] == DELETED || table[idx] == key) {
                table[idx] = key;
                return;
            }
        }
        throw new IllegalStateException("Table full!");
    }

    public boolean contains(int key) {
        int start = h1(key), step = h2(key);
        for (int i = 0; i < m; i++) {
            int idx = (start + i * step) % m;
            if (table[idx] == EMPTY) return false; // Safe early stop
            if (table[idx] == key) return true;    // Keeps walking over DELETED
        }
        return false;
    }

    public void remove(int key) {
        int start = h1(key), step = h2(key);
        for (int i = 0; i < m; i++) {
            int idx = (start + i * step) % m;
            if (table[idx] == EMPTY) return;
            if (table[idx] == key) { table[idx] = DELETED; return; }
        }
    }

    public static void main(String[] args) {
        DoubleHashTable ht = new DoubleHashTable();
        for (int k : new int[]{50, 700, 76, 85}) ht.insert(k);
        ht.remove(76);
        System.out.println("Contains 85 after removing 76 along its probe path: " + ht.contains(85));
    }
}`,
            output: `Contains 85 after removing 76 along its probe path: true`
          }
        ],
        complexity: {
          timeBest: "O(1) on first probe",
          timeAverage: "O(1 / (1 - α)) expected probes for α < 0.7",
          timeWorst: "O(n) full table scan when near α = 1.0",
          space: "O(m) fixed array with zero linked-node pointer overhead",
          notes: "Quadratic probing guarantees finding an empty slot for α < 0.5 only when table size m is prime."
        },
        prosCons: {
          advantages: [
            "Superior CPU cache locality (flat array slots fit within single cache lines)",
            "Zero dynamic node allocation or GC pointer chasing overhead"
          ],
          disadvantages: [
            "Load factor strictly limited (< 1.0); performance collapses steeply above α = 0.75",
            "Deletion requires tombstones (`DELETED`), which slowly accumulate and force periodic rehashes"
          ],
          useCases: [
            "Python `dict` (compact open-addressing array), Rust `HashMap` (SwissTable), Google Abseil `flat_hash_map`",
            "High-throughput embedded systems and HFT lookup tables"
          ]
        },
        comparisonTable: {
          title: "Open Addressing Probing Strategies Compared",
          headers: ["Strategy", "Probe Formula", "Clustering Issue", "Cache Locality"],
          rows: [
            ["Linear Probing", "(h1 + i) mod m", "Primary + Secondary clustering", "Highest (sequential cache line)"],
            ["Quadratic Probing", "(h1 + i^2) mod m", "Secondary clustering only", "Medium"],
            ["Double Hashing", "(h1 + i * h2) mod m", "None (near-uniform)", "Lower (strided jumps)"]
          ]
        },
        examPoints: [
          "**Primary Clustering** occurs ONLY in Linear Probing; **Secondary Clustering** occurs in Quadratic Probing; **Double Hashing** eliminates both.",
          "In Open Addressing deletion, setting a removed slot to `EMPTY` causes false negatives for later keys that probed past it — always use a **Tombstone (`DELETED`)**.",
          "For Double Hashing step function $h_2(k)$: $h_2(k)$ must never be `0` and must be coprime to table size $m$ (easy if $m$ is prime, or if $m = 2^p$ and $h_2(k)$ is always odd)."
        ],
        relatedConceptIds: ["dsa-hash-chaining", "dsa-hash-rehashing", "dsa-hash-collisions"],
        quickRevision: [
          {
            id: "qr-hash-oa-1",
            type: "Conceptual",
            question: "What breaks if you replace a deleted element with `EMPTY` instead of a Tombstone in Linear Probing?",
            answer: "Searches for elements placed later along that probe chain terminate early at the gap and falsely return `not found`.",
            explanation: "A search stops immediately upon seeing `EMPTY`; Tombstones signal \"available for reuse on insert, but keep probing during search\"."
          },
          {
            id: "qr-hash-oa-2",
            type: "Technical",
            question: "Why must a secondary hash function $h_2(k)$ in Double Hashing never return 0?",
            answer: "If $h_2(k) = 0$, every probe `(h1 + i * 0) % m` inspects the exact same slot infinitely.",
            explanation: "Common safeguard: $h_2(k) = R - (k \\bmod R)$ where prime $R < m$, ensuring values strictly in `[1 .. R]`."
          }
        ]
      },
      {
        id: "dsa-hash-rehashing",
        title: "Rehashing & Dynamic Hash Table Resizing",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Collision Resolution",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "**Rehashing** is the process of allocating a larger bucket array (typically doubling capacity, e.g., $2m$ or next prime $\\ge 2m$) once load factor $\\alpha = n / m$ exceeds a threshold, and reinserting every existing `(key, value)` entry under the new capacity modulus.",
        whyItExists:
          "Without resizing, adding thousands of entries into a fixed 16-bucket table drives $\\alpha \\to 100+$ (or stalls open addressing at $\\alpha = 1$), turning $O(1)$ operations into $O(n)$ scans. Crucially, you cannot simply copy buckets index-by-index because `key % newCapacity != key % oldCapacity`!",
        howItWorks:
          "1. **Threshold Trigger**: On `insert()`, check if `(size + 1) > capacity * loadFactor` (e.g., `16 * 0.75 = 12`).\n2. **Allocate New Table**: Create new bucket array with double capacity (`newCap = oldCap * 2` or next prime).\n3. **Recompute Bucket Indices**: Iterate over every old non-empty bucket (skipping Open Addressing `DELETED` tombstones—cleaning them up for free!) and recompute `newIndex = h(key) % newCap`.\n4. **Power-of-Two Shortcut**: In Java `HashMap`, when `cap` doubles from `2^k` to `2^{k+1}`, any key either stays at `oldIndex` OR moves cleanly to `oldIndex + oldCap` depending solely on one newly revealed bit!\n5. **Amortized Cost**: Each rehash costs $O(n)$ once per doubling, yielding $O(1)$ amortized cost per insertion.",
        keyDetails: [
          "**Why Simple `Arrays.copyOf` Breaks**: Entry `19` in capacity `8` sits at `19 % 8 = 3`; in capacity `16`, `19 % 16 = 3`, whereas entry `11` (`11 % 8 = 3`) moves to `11 % 16 = 11`! Copying blindly breaks `get(11)`.",
          "**Tombstone Purge**: Rehashing an open-addressed table drops all accumulated `DELETED` markers, restoring search latency.",
          "**Pre-Sizing Tip**: Knowing final size $N$ up front? Pass `capacity = ceil(N / 0.75)` to skip multiple $O(n)$ rehashes during bulk loads."
        ],
        workedExample: {
          title: "Rehashing Capacity 4 → 8 at Threshold α = 0.75",
          scenario:
            "A table with `m = 4` (`threshold = 3`) currently holds `[5, 9, 13]`. Notice `5%4=1`, `9%4=1`, `13%4=1` (all collided at index 1!). Insert key `17`, triggering a resize to `m = 8`.",
          expectedOutcome:
            "Under `m = 8`: `5 % 8 = 5`, `9 % 8 = 1`, `13 % 8 = 5`, `17 % 8 = 1`. The 3-node collision chain splits cleanly across buckets `1` and `5`, and load factor drops from `1.0` back down to `4/8 = 0.5`."
        },
        visual: {
          title: "Rehashing Splits Colliding Bucket 1 across m = 4 → m = 8",
          caption: "Keys previously trapped in bucket 1 disperse across buckets 1 and 5 upon doubling.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Old Table (m = 4, alpha = 0.75 -> trigger)",
            beforeHeaders: ["Bucket", "Entries (k % 4)"],
            beforeRows: [
              ["0", "empty"],
              ["1", "5 → 9 → 13 (heavy collision!)"],
              ["2", "empty"],
              ["3", "empty"]
            ],
            afterTitle: "Rehashed Table (m = 8, alpha = 0.50)",
            afterTables: [
              {
                name: "New Buckets (k % 8)",
                headers: ["Bucket", "Entries"],
                rows: [
                  ["1", "9, 17"],
                  ["5", "5, 13"],
                  ["0,2,3,4,6,7", "empty"]
                ]
              }
            ]
          },
          components: [
            { label: "Threshold Exceeded", desc: "Inserting 4th item into `m = 4` exceeds `4 * 0.75 = 3`." },
            { label: "Bit Split", desc: "High bit `(k & 4)` cleanly partitions bucket `1` entries into `{1, 1+4=5}`." }
          ],
          walkthroughSteps: [
            "Allocate new array of length `m' = 8` (`2 * 4`).",
            "Rehash old entries `[5, 9, 13]` using `k % 8`: `9 -> 1`, `5 -> 5`, `13 -> 5`.",
            "Insert new key `17 -> 17 % 8 = 1`; replace table reference atomically."
          ]
        },
        examples: [
          {
            title: "Resizing Separate Chaining Map on Load Factor > 0.75 (Java)",
            description: "Complete `resize()` doubling table size and splitting each chain cleanly.",
            language: "java",
            code: `import java.util.LinkedList;

public class ResizableHashTable {
    private static class Entry {
        int key, val;
        Entry(int k, int v) { key = k; val = v; }
    }

    @SuppressWarnings("unchecked")
    private LinkedList<Entry>[] table = new LinkedList[4];
    private int size = 0;

    public ResizableHashTable() {
        for (int i = 0; i < table.length; i++) table[i] = new LinkedList<>();
    }

    public void put(int key, int val) {
        if ((double) (size + 1) / table.length > 0.75) {
            rehash(table.length * 2);
        }
        int idx = Math.floorMod(key, table.length);
        for (Entry e : table[idx]) {
            if (e.key == key) { e.val = val; return; }
        }
        table[idx].add(new Entry(key, val));
        size++;
    }

    @SuppressWarnings("unchecked")
    private void rehash(int newCap) {
        LinkedList<Entry>[] old = table;
        table = new LinkedList[newCap];
        for (int i = 0; i < newCap; i++) table[i] = new LinkedList<>();
        for (LinkedList<Entry> bucket : old) {
            for (Entry e : bucket) {
                table[Math.floorMod(e.key, newCap)].add(e);
            }
        }
        System.out.println("Rehashed from " + old.length + " to " + newCap + " buckets");
    }

    public static void main(String[] args) {
        ResizableHashTable ht = new ResizableHashTable();
        for (int k : new int[]{5, 9, 13, 17}) ht.put(k, k * 10);
    }
}`,
            output: `Rehashed from 4 to 8 buckets`
          }
        ],
        complexity: {
          timeBest: "O(1) on normal insertions without resize",
          timeAverage: "O(1) amortized across n geometric doublings",
          timeWorst: "O(n) single spike during rehash step",
          space: "O(n) final table (briefly 2n during copy)",
          notes: "Redis avoids single O(n) latency freezes via Incremental Rehashing: keeping two tables simultaneously and migrating a few buckets per request."
        },
        prosCons: {
          advantages: [
            "Preserves O(1) amortized lookup regardless of how large n grows",
            "Purges stale Open Addressing tombstones automatically"
          ],
          disadvantages: [
            "Periodic O(n) latency spikes during stop-the-world table rebuilds",
            "Temporarily uses ~1.5x–2x RAM while both old and new tables exist"
          ],
          useCases: [
            "Java `HashMap.resize()`, Python `dict` growth, Redis incremental dict rehashing"
          ]
        },
        examPoints: [
          "Always **recompute indices (`hash % newCap`)** during rehashing—you cannot memcpy old buckets directly!",
          "Doubling capacity geometrically guarantees $O(1)$ amortized insertion; increasing capacity by a constant ($m + 10$) degrades total insertions to $O(n^2)$!",
          "In systems with strict tail latency (Redis, real-time caches), incremental rehashing migrates entries gradually across operations."
        ],
        relatedConceptIds: ["dsa-hash-internals", "dsa-arr-resizing", "dsa-hash-collisions"],
        quickRevision: [
          {
            id: "qr-hash-rehash-1",
            type: "Conceptual",
            question: "Why does growing a hash table by adding a fixed +16 buckets instead of doubling make n insertions $O(n^2)$?",
            answer: "Rehashing happens every 16 inserts, copying $16 + 32 + 48 + \\dots + n = \\Theta(n^2)$ items total.",
            explanation: "Geometric expansion ($2m$) ensures total work sums to $n + n/2 + n/4 + \\dots < 2n = O(n)$, yielding O(1) amortized per insert."
          },
          {
            id: "qr-hash-rehash-2",
            type: "Technical",
            question: "In Java `HashMap`, when capacity doubles from 16 to 32, what are the ONLY two bucket indices an entry originally at index 5 can move to?",
            answer: "Either index `5` or index `21` (`5 + 16`).",
            explanation: "Because capacity is a power of 2, only bit 4 (`16`) newly enters the mask `newCap - 1`: `0` keeps index `5`, `1` adds `16`."
          }
        ]
      },
      {
        id: "dsa-hash-internals",
        title: "Java HashMap vs C++ unordered_map Internals",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Collision Resolution",
        syllabusTags: ["Programming Concepts (30%)", "Data Structures & Algorithms"],
        definition:
          "Production hash tables combine bit mixing, geometric resizing, and collision fallbacks: Java's **`HashMap`** uses separate chaining with power-of-two array capacity plus Java 8 **Red-Black Tree bins**, while C++'s **`std::unordered_map`** uses prime-sized singly linked-list buckets with pointer stability.",
        whyItExists:
          "Interview and competitive exams heavily test why Java `HashMap` survives worst-case collision attacks ($O(\\log n)$ vs $O(n)$), why `ConcurrentHashMap` locks per-bucket with CAS, and why `unordered_map` invalidates iterators on rehash.",
        howItWorks:
          "1. **Java `HashMap` Bit Spread**: Computes `h = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)`, then locates slot `(n - 1) & h`.\n2. **Java 8 Treeification**: Each bucket starts as a linked list. Once a bucket exceeds `TREEIFY_THRESHOLD = 8` AND total array `n >= MIN_TREEIFY_CAPACITY = 64`, that single bucket converts into a **Red-Black Tree** (`TreeNode`), dropping worst-case search from $O(n)$ to $O(\\log n)$. If shrinking drops it below `UNTREEIFY_THRESHOLD = 6`, it reverts to a list.\n3. **C++ `std::unordered_map`**: Uses prime bucket counts (`next_prime(size)`) via division modulo, preserving strict C++ **pointer/reference stability** to values even after rehashes (at the cost of extra pointer chasing).",
        keyDetails: [
          "**Java `HashMap` Defaults**: Initial capacity `16`, load factor `0.75f` (resizes at `12`), treeifies at bucket size `>= 8` (and table capacity `>= 64`).",
          "**C++ Anti-Hack Trap**: Standard `std::unordered_map` hashes integers via identity `hash<int>(x) == x`! Competitive programmers use a custom `splitmix64` hash to prevent anti-hash tests (`107897` multiples) from triggering $O(n^2)$ TLE.",
          "**Thread Safety**: Plain `HashMap` is NOT thread-safe (infinite loop or lost updates under concurrent writes); use `ConcurrentHashMap` (CAS + bucket-head `synchronized`) in multithreaded Java."
        ],
        workedExample: {
          title: "Explaining Java 8 Treeification Threshold on Adversarial Keys",
          scenario:
            "Insert 10 distinct keys that all intentionally return the identical `hashCode() == 42` into a `new HashMap<>(64)`.",
          expectedOutcome:
            "Entries 1..8 chain inside bucket `42` as linked `Node`s. Upon inserting the 9th colliding key (since `cap = 64 >= MIN_TREEIFY_CAPACITY`), Java converts bucket `42` from a linked list into a balanced `TreeNode` Red-Black Tree so lookups require at most ~4 comparisons instead of 9+."
        },
        visual: {
          title: "Java 8 Hybrid HashMap Bucket Architecture",
          caption: "Normal buckets stay lightweight linked nodes; overloaded buckets (≥ 8 & cap ≥ 64) auto-upgrade to Red-Black Trees.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "key", title: "Key k", subtitle: "hash ^ (hash >>> 16)", items: ["Bit-spread 32-bit int"], tone: "accent" },
              { id: "mask", title: "Bucket Index", subtitle: "(cap - 1) & h", items: ["Power-of-2 bitmask"], tone: "neutral" },
              { id: "list", title: "Linked Chain (< 8)", subtitle: "Node<K,V>", items: ["O(1) average scan"], tone: "success" },
              { id: "rbt", title: "Red-Black Tree (≥ 8)", subtitle: "TreeNode<K,V>", items: ["O(log n) HashDoS guard"], tone: "warn" }
            ],
            links: [
              { from: "key", to: "mask", label: "spread" },
              { from: "mask", to: "list", label: "len < 8" },
              { from: "list", to: "rbt", label: "treeify (cap>=64)" }
            ]
          },
          components: [
            { label: "Bit Spreader", desc: "Prevents upper-bit collisions when `cap` is small." },
            { label: "TreeNode Fallback", desc: "Eliminates worst-case O(n) HashDoS latency spikes." }
          ],
          walkthroughSteps: [
            "Spread upper 16 bits of `key.hashCode()` down via XOR shift.",
            "Index into power-of-2 bucket array via fast bitwise AND `(cap - 1) & h` (no slow division).",
            "Follow short linked chain (< 8 nodes) or auto-convert overloaded bucket (≥ 8, cap ≥ 64) to a Red-Black Tree."
          ]
        },
        examples: [
          {
            title: "Custom Anti-Hash Safe Hasher in C++ (`splitmix64`) & Java HashMap Check",
            description: "Competitive C++ safe `unordered_map` custom hasher neutralizing anti-hash test suites.",
            language: "cpp",
            code: `#include <iostream>
#include <unordered_map>
#include <chrono>
#include <cstdint>

struct SafeHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t FIXED_RANDOM =
            std::chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + FIXED_RANDOM);
    }
};

int main() {
    std::unordered_map<int, int, SafeHash> freq;
    freq[107897] = 1;
    freq[215794] = 2; // Adversary prime multiples no longer collide!
    std::cout << "freq[215794] = " << freq[215794] << "\\n";
    return 0;
}`,
            output: `freq[215794] = 2`
          }
        ],
        complexity: {
          timeBest: "O(1)",
          timeAverage: "O(1)",
          timeWorst: "O(log n) in Java 8 HashMap (with Comparable keys); O(n) in C++ unordered_map",
          space: "O(n)",
          notes: "TreeNodes are roughly 2x larger than plain Nodes, which is why Java only treeifies buckets of size >= 8 (less than 1 in 10 million under random hashing)."
        },
        prosCons: {
          advantages: [
            "Java 8 `HashMap` resists HashDoS O(n) attacks automatically via tree bins",
            "Power-of-two masking in Java is significantly faster than integer modulo division"
          ],
          disadvantages: [
            "C++ `std::unordered_map` guarantees pointer stability, preventing cache-friendly flat storage",
            "Neither structure preserves insertion order (`LinkedHashMap` does via doubly linked list)"
          ],
          useCases: [
            "Java backend caching, configuration registries, frequency histograms",
            "Competitive programming lookups using randomized `SafeHash` or `gp_hash_table`"
          ]
        },
        examPoints: [
          "Java 8 `HashMap` constants: default cap `16`, load factor `0.75`, `TREEIFY_THRESHOLD = 8`, `UNTREEIFY_THRESHOLD = 6`, `MIN_TREEIFY_CAPACITY = 64`.",
          "Before Java 64 capacity is reached, overloading a bucket triggers **resize** first rather than treeification.",
          "In Java, `LinkedHashMap` maintains insertion (or LRU access) order by threading a doubly linked list across buckets."
        ],
        relatedConceptIds: ["dsa-hash-chaining", "dsa-hash-rehashing", "dsa-prog-collections-stl"],
        quickRevision: [
          {
            id: "qr-hash-int-1",
            type: "Technical",
            question: "If bucket length reaches 8 in a newly created `new HashMap<>()` (capacity 16), does Java immediately convert that bucket to a Red-Black Tree?",
            answer: "No — it **resizes** the table first until capacity reaches at least `MIN_TREEIFY_CAPACITY` (`64`).",
            explanation: "For tiny tables (< 64 buckets), doubling capacity cheaply separates accidental collisions without paying 2x `TreeNode` overhead."
          },
          {
            id: "qr-hash-int-2",
            type: "Conceptual",
            question: "Why can competitive programming inputs cause TLE on default `std::unordered_map<int, int>`?",
            answer: "GCC's default `std::hash<int>` is the identity function (`x -> x`), allowing crafted multiples of GCC's prime bucket count to collide into O(n^2).",
            explanation: "Using a time-seeded `splitmix64` custom hasher eliminates predictable modulo collisions."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 7: PROGRAMMING CONCEPTS (JAVA / C / C++) — 30% EXAM WEIGHTAGE
  // ===========================================================================
  {
    id: "dsa-t-prog-concepts",
    title: "2. Programming Concepts (Java / C / C++) — Memory, Pointers, OOP & Tracing",
    moduleId: "dsa-mod-prog-concepts",
    moduleTitle: "Module 7 · Programming Concepts (Java / C / C++) (30%)",
    summary:
      "Highest-weight examination module covering process memory segments (Stack vs Heap), C/C++ pointers and arithmetic, pass-by-value vs reference, dynamic allocation & RAII/GC, OOP inheritance & dynamic vtable polymorphism, generics/type erasure, recursion tracing, STL vs Collections, and bit manipulation.",
    concepts: [
      {
        id: "dsa-prog-memory-model",
        title: "Program Memory Model: Text, Data, BSS, Stack & Heap",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Memory & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "When an executable loads into virtual RAM, the operating system partitions its virtual address space into distinct segments: **Text** (machine instructions), **Initialized Data**, **BSS** (zero-initialized globals/statics), **Heap** (grows upward for dynamic allocations), and **Stack** (grows downward for function call frames).",
        whyItExists:
          "Every pointer bug, dangling reference, static counter puzzle, `StackOverflowError`, and `OutOfMemoryError` stems directly from confusing where a variable lives and when its lifetime ends.",
        howItWorks:
          "1. **Text / Code Segment**: Read-only compiled machine bytecode/instructions shared across instances.\n2. **Data Segment**: Globals and `static` variables explicitly initialized (`int x = 10;`).\n3. **BSS (Block Started by Symbol)**: Uninitialized or zero-initialized globals/`static` vars (`static int cnt;`), zeroed by OS before `main()`.\n4. **Heap Segment**: Dynamic allocations (`malloc`, `new`), persists until explicitly `free`/`delete` (C/C++) or Garbage Collected (Java). Shared across all threads.\n5. **Stack Segment**: Per-thread LIFO call frames containing parameters, local primitives/references, and return address. Automatically reclaimed on function `return`.",
        keyDetails: [
          "**Static Lifetime vs Local Scope**: `static int count = 0;` inside a C function lives in **Data/BSS** (retains values across calls!) even though its variable name is scoped only inside that function.",
          "**Dangling Pointer Trap**: Returning `&localVar` from a C/C++ function yields a pointer into popped **Stack** memory—later calls overwrite it silently.",
          "**Java Reference Clarification**: In Java, local object reference `Student s = new Student();` lives on the **Stack**, while the actual `Student` object instance ALWAYS lives on the **Heap**."
        ],
        workedExample: {
          title: "Tracing Address Regions of Globals, Statics, Locals, and `malloc` in C",
          scenario:
            "A C program declares global `int g = 5;`, uninitialized global `int u;`, local `int loc = 1;`, static local `static int s = 0;`, and `int *p = malloc(sizeof(int));`. Identify each region and lifetime.",
          expectedOutcome:
            "`g` -> Data (program lifetime); `u` -> BSS (zeroed to `0`, program lifetime); `s` -> BSS (retains incremented values across calls); `loc` and pointer `p` itself -> Stack frame (destroyed at return); `*p` target memory -> Heap (leaks if not `free(p)`)."
        },
        visual: {
          title: "Virtual Address Space Layout (Low → High Addresses)",
          caption: "Text/Data/BSS stay fixed; Heap grows upward toward Stack growing downward.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Low RAM", value: "Text (Code R-X)", address: "0x00400000", highlight: "dim" },
              { index: "Static Init", value: "Data (int g=5)", address: "0x00601000", highlight: "accent" },
              { index: "Static Zero", value: "BSS (int u, static)", address: "0x00602000", highlight: "accent" },
              { index: "Dynamic ↑", value: "Heap (malloc/new)", address: "0x01800000", highlight: "success" },
              { index: "Unmapped", value: "Guard Gap", address: "...", highlight: "dim" },
              { index: "Auto ↓", value: "Stack (locals/RA)", address: "0x7fffffffe000", highlight: "warn" }
            ],
            pointers: [
              { label: "Heap grows ↑", cellIndex: 3, color: "success" },
              { label: "↓ Stack grows", cellIndex: 5, color: "warn" }
            ]
          },
          components: [
            { label: "Data / BSS", desc: "Fixed size at compile time; persists from process start until exit." },
            { label: "Heap vs Stack", desc: "Grow toward each other across the unmapped virtual address gap." }
          ],
          walkthroughSteps: [
            "OS maps read-only executable Text and global Data/BSS before jumping to `main`.",
            "Each function call pushes a Stack frame downward storing locals and the return address.",
            "`malloc()` / `new` allocates blocks upward on the Heap that outlive the allocating stack frame."
          ]
        },
        examples: [
          {
            title: "Static Persistence vs Stack Frame Destruction (C Code Output Check)",
            description: "Demonstrates `static` local retaining state in BSS/Data while automatic local resets every call.",
            language: "c",
            code: `#include <stdio.h>
#include <stdlib.h>

int globalInit = 10; // Data segment
int globalZero;      // BSS segment -> guaranteed 0

int counter() {
    static int persist = 0; // Data/BSS -> survives returns!
    int resetEachCall = 0;  // Stack -> recreated every call
    persist++;
    resetEachCall++;
    return persist * 10 + resetEachCall;
}

int main() {
    printf("u=%d ", globalZero);
    printf("%d ", counter());
    printf("%d ", counter());
    int *heapPtr = (int *)malloc(sizeof(int));
    *heapPtr = 99;
    printf("heap=%d\\n", *heapPtr);
    free(heapPtr);
    return 0;
}`,
            output: `u=0 11 21 heap=99`
          }
        ],
        complexity: {
          timeBest: "Stack push/pop: O(1) (single register SP adjustment)",
          timeAverage: "Heap malloc/free: O(1) amortized (free-list/tcache)",
          timeWorst: "Heap fragmentation/OS brk/mmap syscall latency",
          space: "Stack capped (~1–8 MB per thread); Heap scales up to virtual RAM",
          notes: "Exceeding stack cap triggers StackOverflowError (Java) or SIGSEGV (C/C++)."
        },
        prosCons: {
          advantages: [
            "Stack allocation is nearly free (single `sub rsp, frame_size` instruction) and cache-hot",
            "Heap enables dynamically sized structures whose lifetime outlives creating functions"
          ],
          disadvantages: [
            "Heap requires manual deallocation (C/C++) or Garbage Collection pauses (Java)",
            "Stack size is tightly bounded (~1–8 MB), prohibiting large local arrays like `int a[10000000]`"
          ],
          useCases: [
            "Putting small fixed variables on Stack, huge buffers on Heap or static BSS",
            "Thread-local execution stacks vs shared process Heap"
          ]
        },
        comparisonTable: {
          title: "Stack Memory vs Heap Memory",
          headers: ["Property", "Stack Memory", "Heap Memory"],
          rows: [
            ["Allocation Mechanism", "Automatic LIFO on call/return", "Explicit (`malloc`/`new`) + `free`/GC"],
            ["Speed", "Fastest (1 CPU instruction)", "Slower (allocator metadata / GC)"],
            ["Thread Sharing", "Private per thread", "Shared across all threads in process"],
            ["Fragmentation", "None (contiguous top-down)", "Can suffer external fragmentation"],
            ["Overflow Error", "`StackOverflowError` / `SIGSEGV`", "`OutOfMemoryError` / `NULL` / `bad_alloc`"]
          ]
        },
        examPoints: [
          "Uninitialized **local** automatic variables in C/C++ contain **garbage** (undefined behavior); uninitialized **global/`static`** variables live in **BSS** and are strictly zero-initialized.",
          "`String` literals (`\"hello\"`) reside in a **Read-Only Data** segment (or JVM String Pool)—modifying `char *s = \"abc\"; s[0] = 'x';` crashes with `SIGSEGV`!",
          "Use `char s[] = \"abc\";` to copy the literal onto writable Stack RAM before modifying characters."
        ],
        relatedConceptIds: ["dsa-prog-pointers-c", "dsa-prog-dynamic-memory", "dsa-prog-recursion-stack"],
        quickRevision: [
          {
            id: "qr-prog-mem-1",
            type: "Output-Based",
            question: "What does `static int s = 5;` inside a recursive C function do across 3 nested calls?",
            answer: "All 3 invocations share ONE single variable `s` located in Data/BSS; changes made inside deeper calls remain visible to callers.",
            explanation: "Unlike automatic stack variables (one copy per frame), `static` storage exists once for the whole program."
          },
          {
            id: "qr-prog-mem-2",
            type: "Conceptual",
            question: "In Java, when you write `int[] arr = new int[5];` inside a method, where are `arr` and the 5 `int` elements stored?",
            answer: "The local reference variable `arr` is stored on the **Stack**, while the actual array object containing the 5 `int`s resides on the **Heap**.",
            explanation: "Java allocates every object and array on the Heap; only primitive locals and object references reside on Stack frames."
          }
        ]
      },
      {
        id: "dsa-prog-pointers-c",
        title: "C/C++ Pointers, Dereferencing & Pointer Arithmetic",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Memory & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "A **pointer** is a variable whose stored value is the raw **memory address** of another variable or function. **Dereferencing** (`*p`) accesses the value stored at that address, and **pointer arithmetic** (`p + k`) steps by $k \\times \\text{sizeof}(T)$ bytes automatically.",
        whyItExists:
          "Pointers allow C/C++ code to mutate caller variables directly, iterate arrays cleanly, build dynamic linked data structures, pass function callbacks, and interact directly with hardware buffers without copying memory.",
        howItWorks:
          "1. **Address-Of (`&`) & Dereference (`*`)**: `int x = 42; int *p = &x;` stores `x`'s address in `p`. `*p = 99;` writes `99` directly into `x`.\n2. **Scaled Arithmetic**: If `p` points to an `int` (4 bytes) at `0x1000`, then `p + 1` computes `0x1000 + 1 * sizeof(int) = 0x1004`—NEVER `0x1001`!\n3. **Array Decay Rule**: In almost all expressions, array name `arr` decays into `&arr[0]`, so `arr[i]` is defined by C/C++ literally as `*(arr + i)` (hence `i[arr]` is valid in C!).\n4. **Double Pointer (`int **pp`)**: Stores address of another pointer—used to reassign caller pointer heads (`head` of a linked list) or represent ragged 2D arrays.",
        keyDetails: [
          "**Pointer Size**: Depends solely on CPU architecture (`8` bytes on 64-bit systems, `4` bytes on 32-bit), NOT on pointed type (`sizeof(char*) == sizeof(double*)`!).",
          "**Precedence Trap**: `*p++` increments the **pointer** `p` (`*(p++)`) and returns the old `*p`; `(*p)++` increments the **pointed integer value**! Memorize right-to-left precedence of unary `*` and postfix `++`.",
          "**Null / Dangling Guards**: Always initialize unseated pointers to `NULL` (`nullptr` in C++11+) and never dereference a pointer after `free()`."
        ],
        workedExample: {
          title: "Tracing `arr`, `*p++`, `++*p`, and Byte Offsets on `int arr[] = {10, 20, 30}`",
          scenario:
            "Assume `arr` starts at `0x1000` on a 64-bit machine (`sizeof(int) = 4`). Execute `int *p = arr; int a = *p++; int b = ++*p;`.",
          expectedOutcome:
            "`p` starts at `0x1000` (`*p = 10`). First, `*p++` evaluates `*(p++)`: returns `10` (`a = 10`) and advances `p` by 4 bytes to `0x1004` (`arr[1] = 20`). Next, `++*p` increments the pointed `20` to `21`, so `b = 21` and `arr` becomes `{10, 21, 30}`."
        },
        visual: {
          title: "Pointer Scaling & Array Equivalence (sizeof(int) = 4)",
          caption: "Incrementing `int *p` advances by 4 bytes (`sizeof(int)`), aligning directly onto `arr[1]`.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "arr[0]", value: "10", address: "0x1000", highlight: "dim" },
              { index: "arr[1]", value: "21 (was 20)", address: "0x1004", highlight: "warn" },
              { index: "arr[2]", value: "30", address: "0x1008", highlight: "accent" }
            ],
            pointers: [
              { label: "initial p", cellIndex: 0, color: "accent" },
              { label: "p after p++", cellIndex: 1, color: "warn" }
            ]
          },
          components: [
            { label: "Byte Address Scaling", desc: "`p + 1` translates to `0x1000 + 1 * 4 = 0x1004`, respecting element width." },
            { label: "Postfix ++ vs Prefix ++", desc: "`*p++` moves pointer; `(*p)++` / `++*p` mutates value at target address." }
          ],
          walkthroughSteps: [
            "`p` points to `arr[0]` at `0x1000` holding `10`.",
            "`a = *p++` reads `10` before postfix `++` advances `p` to `0x1004`.",
            "`b = ++*p` dereferences `0x1004` (`20`) and increments it in-place to `21`."
          ]
        },
        examples: [
          {
            title: "Pointer Precedence, Array Arithmetic & Double Pointer Swap (C)",
            description: "High-frequency exam code trace verifying precedence and pointer-difference count.",
            language: "c",
            code: `#include <stdio.h>

int main() {
    int arr[] = {10, 20, 30, 40};
    int *p = arr;

    int a = *p++;   // reads arr[0]=10, advances p to &arr[1]
    int b = (*p)++; // reads arr[1]=20, then mutates arr[1] to 21
    int c = *++p;   // advances p to &arr[2], then reads 30

    printf("a=%d b=%d c=%d arr[1]=%d\\n", a, b, c, arr[1]);
    printf("Element distance (p - arr) = %td\\n", p - arr); // prints 2, NOT 8 bytes!
    return 0;
}`,
            output: `a=10 b=20 c=30 arr[1]=21
Element distance (p - arr) = 2`
          }
        ],
        complexity: {
          timeBest: "O(1) pointer dereference and arithmetic",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(1) (8 bytes per pointer on 64-bit OS)",
          notes: "Subtracting two pointers in the same array returns element count, not raw byte difference."
        },
        prosCons: {
          advantages: [
            "Zero-copy array traversal and in-place mutation across function boundaries",
            "Enables dynamic linked nodes (`next`, `prev`) and generic callbacks via function pointers"
          ],
          disadvantages: [
            "Out-of-bounds, wild, or dangling pointer dereferencing causes silent corruption or `SIGSEGV`",
            "Pointer aliasing (`int *a, *b` overlapping) can prevent compiler vectorization optimizations"
          ],
          useCases: [
            "C systems kernels, device drivers, custom allocators, and string parsing",
            "Passing output parameters and building custom trees/graphs in C/C++"
          ]
        },
        examPoints: [
          "`*p++` == `*(p++)` (moves pointer, returns old value); `*++p` == `*(++p)` (moves pointer first, returns new value); `(*p)++` increments the target integer.",
          "Pointer subtraction `q - p` divides `(addr(q) - addr(p)) / sizeof(*p)` — subtracting pointers from different arrays is undefined behavior.",
          "`void *` (generic pointer) cannot be directly dereferenced or incremented without casting first because `sizeof(void)` is undefined in standard C."
        ],
        relatedConceptIds: ["dsa-prog-memory-model", "dsa-prog-pass-by", "dsa-arr-memory-rep"],
        quickRevision: [
          {
            id: "qr-prog-ptr-1",
            type: "Output-Based",
            question: "Given `char s[] = \"REVIZO\"; char *p = s;`, what does `printf(\"%c %s\", *p + 1, p + 2);` print?",
            answer: "`S VIZO`",
            explanation: "`*p` is `'R'`, so `*p + 1` is ASCII `'S'`. Meanwhile `p + 2` shifts the pointer 2 characters right to `\"VIZO\"`."
          },
          {
            id: "qr-prog-ptr-2",
            type: "Technical",
            question: "On a 64-bit machine, what is `sizeof(char*)` vs `sizeof(double*)`?",
            answer: "Both equal **8 bytes**.",
            explanation: "A pointer stores a 64-bit virtual memory address regardless of the size of the data type it points to."
          }
        ]
      },
      {
        id: "dsa-prog-pass-by",
        title: "Pass-by-Value vs Pass-by-Reference vs Java Object References",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Memory & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Pass-by-Value** copies the argument's value into the callee's local parameter; **Pass-by-Reference** (C++ `&`) binds the parameter as a direct alias to the caller's original variable. Crucially, **Java is strictly Pass-by-Value**—even for objects, where the *reference address itself* is copied by value.",
        whyItExists:
          "Misunderstanding Java's parameter semantics (expecting `swap(Obj a, Obj b)` to swap caller variables) or C++'s expensive copy-by-value on large vectors (`std::vector<int> v` vs `const std::vector<int>& v`) causes subtle bugs and accidental $O(n)$ timeouts.",
        howItWorks:
          "1. **Pass-by-Value (C, Java primitives)**: Changing parameter `x = 99` inside `foo(x)` leaves caller variable untouched.\n2. **Pointer Passing (C/C++)**: Passing `&x` copies the address by value; `*p = 99` mutates caller `x`, whereas `p = &other` only updates local `p`.\n3. **Pass-by-Reference (C++ `int &x`)**: Callee parameter IS an alias for caller's memory slot; `x = 99` mutates caller `x` directly, and `const T&` avoids $O(n)$ copies safely.\n4. **Java Object References**: Passing `list` copies the **pointer bit-pattern** (`0xA00`) by value. Mutating heap contents (`list.add(5)`) shows up in caller; reassigning the parameter (`list = new ArrayList<>()`) ONLY changes the local copy!",
        keyDetails: [
          "**The Java Swap Trap**: `void swap(Integer a, Integer b)` or `void reset(Node n) { n = null; }` NEVER affects the caller's variable reference!",
          "**C++ Large Vector Trap**: Passing `int sum(vector<int> v)` copies ALL $N$ integers every recursive/loop call -> $O(N)$ overhead per call! Always use `const vector<int>& v` unless mutation/copy is intentional.",
          "**Aliasing Benefit**: Use `const` references in C++ for fast $O(1)$ zero-copy read access."
        ],
        workedExample: {
          title: "Testing `reset(Node p)` vs `mutate(Node p)` in Java",
          scenario:
            "Caller holds `Node head = new Node(10)`. Call `test(head)` which runs `p.val = 99; p = new Node(500);`. What is `head.val` after `test` returns?",
          expectedOutcome:
            "`head.val` is **99** (NOT 500!). Inside `test`, `p` initially holds a copy of reference `0xA00` pointing to `Node(10)`, so `p.val = 99` mutates that shared heap object. Reassigning `p = new Node(500)` only overwrites local variable `p` on `test`'s stack frame."
        },
        visual: {
          title: "Java Pass-by-Value of Reference vs Heap Mutation",
          caption: "Mutating `p.val` hits shared Heap `0xA00`; reassigning `p` disconnects only the callee copy.",
          spec: {
            kind: "sequence",
            actors: ["Caller Frame (head=0xA00)", "Callee Frame (p=0xA00)", "Heap Object 0xA00"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Copy ref value 0xA00 -> p", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "p.val = 99 (mutates shared heap!)", tone: "warn" },
              { step: 3, from: 1, to: 1, label: "p = new Node(500) -> p becomes 0xB20", tone: "neutral" },
              { step: 4, from: 0, to: 2, label: "Return: caller head STILL 0xA00 (val=99)", tone: "success" }
            ]
          },
          components: [
            { label: "Copied Reference Value", desc: "Stack copies `0xA00`, never a C++-style alias to `head` variable itself." },
            { label: "Shared Heap Object", desc: "Field writes before reassignment persist cleanly in caller." }
          ],
          walkthroughSteps: [
            "Calling `test(head)` passes a bitwise copy of address `0xA00` into `p`.",
            "`p.val = 99` dereferences `0xA00` on the Heap, updating caller-visible `val` to `99`.",
            "`p = new Node(500)` changes `p` locally to `0xB20`, leaving caller's `head` untouched at `0xA00`."
          ]
        },
        examples: [
          {
            title: "Pass-by-Reference (C++) vs Pass-by-Value-of-Reference (Java)",
            description: "Contrast C++ `int&` true reference aliasing against Java's copy-of-reference behavior.",
            language: "cpp",
            code: `#include <iostream>
using namespace std;

void byVal(int x) { x = 99; }
void byRef(int &x) { x = 99; }
void byPtr(int *p) { *p = 77; p = nullptr; }

int main() {
    int a = 10, b = 10, c = 10;
    byVal(a);
    byRef(b);
    byPtr(&c);
    cout << "a=" << a << " b=" << b << " c=" << c << "\\n";
    return 0;
}`,
            output: `a=10 b=99 c=77`
          }
        ],
        complexity: {
          timeBest: "O(1) reference/pointer pass (zero copying)",
          timeAverage: "O(n) if huge container passed by value in C++",
          timeWorst: "O(n) deep struct copy",
          space: "O(1) stack slot per ref/pointer",
          notes: "For primitives (`int`, `double`), passing by value is faster than passing by reference due to zero pointer indirection."
        },
        prosCons: {
          advantages: [
            "Pass-by-Value protects primitive callers from accidental side effects",
            "C++ `const T&` gives zero-copy O(1) read speed with compile-time immutability guarantee"
          ],
          disadvantages: [
            "Pass-by-Value on C++ `std::vector` copies every element unless `&` is written",
            "Java developers cannot write a generic `swap(a, b)` for immutable types (`Integer`, `String`)"
          ],
          useCases: [
            "DFS/DP helpers in C++ passing grid/graph as `const vector<vector<int>>&`",
            "Mutating tree/list `Node` fields in Java while returning new `root` from recursion"
          ]
        },
        examPoints: [
          "**Java is ALWAYS strictly Pass-by-Value** — there is NO pass-by-reference in Java (even for objects; the reference handle is copied by value).",
          "In recursive C++ LeetCode/exam solutions, forgetting `&` on `vector<int> nums` turns an $O(n)$ DFS into $O(n^2)$ time + MLE!",
          "Because `String` and wrapper types (`Integer`) in Java are **immutable**, passing them to a method can never change what the caller sees."
        ],
        relatedConceptIds: ["dsa-prog-pointers-c", "dsa-prog-memory-model", "dsa-ll-reverse"],
        quickRevision: [
          {
            id: "qr-prog-pb-1",
            type: "Output-Based",
            question: "In Java: `String s = \"hi\"; change(s);` where `void change(String x) { x = x + \"!\"; }` — what does `s` print afterwards?",
            answer: "`hi`",
            explanation: "Strings are immutable and `x` is a copy of the reference; `x = x + \"!\"` binds `x` to a brand-new heap String, leaving caller's `s` unchanged."
          },
          {
            id: "qr-prog-pb-2",
            type: "Technical",
            question: "Why should a large C++ `std::vector<int>` passed to a read-only helper use `const vector<int>&`?",
            answer: "Passing by `const` reference passes only an 8-byte address in O(1) without copying all $n$ elements, while preventing accidental writes.",
            explanation: "Omitting `&` duplicates the entire vector onto the heap every single call."
          }
        ]
      },
      {
        id: "dsa-prog-dynamic-memory",
        title: "Dynamic Memory Management (`malloc`/`free`, `new`/`delete`, RAII & GC)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Memory & Pointers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Dynamic Memory Management** governs allocating heap blocks at runtime when object count or lifetime exceeds compile-time fixed stack bounds—using manual `malloc`/`free` (C), constructors/destructors and **RAII** smart pointers (C++), or automatic **Garbage Collection** (Java).",
        whyItExists:
          "Compile-time fixed arrays waste memory or overflow on real inputs. Unmanaged heap memory causes catastrophic leaks (exhausting RAM) or use-after-free security exploits.",
        howItWorks:
          "1. **C (`malloc`/`calloc`/`realloc`/`free`)**: `malloc(bytes)` allocates raw uninitialized memory (`garbage`); `calloc(n, size)` zeroes memory; `free(p)` returns memory without nullifying `p`.\n2. **C++ (`new`/`delete` & RAII)**: `new T()` both allocates RAM AND invokes constructor `T()`; `delete` invokes `~T()` then frees (`delete[]` for arrays!). Modern C++ wraps pointers in **`std::unique_ptr` / `std::shared_ptr`**, freeing automatically when exiting scope (**RAII**).\n3. **Java (GC)**: `new T()` allocates via TLAB (Thread-Local Allocation Buffer); unreachable objects from GC Roots (active stack frames, statics) are automatically reclaimed via **Mark-Sweep-Compact / G1 / ZGC**.",
        keyDetails: [
          "**`malloc` vs `calloc`**: `malloc(n * sizeof(int))` is faster because bytes contain old garbage; `calloc(n, sizeof(int))` initializes every byte to `0`.",
          "**Mismatched Deallocation Trap**: Calling `delete p` on `new int[10]` (instead of `delete[] p`) or `free()` on `new` is **Undefined Behavior**.",
          "**Java Memory Leaks Still Happen**: Even with GC, holding unused objects in a global `static List`, unclosed streams, or forgotten cache entries keeps them reachable from GC Roots forever!"
        ],
        workedExample: {
          title: "Preventing Memory Leak & Use-After-Free via C++ RAII vs Manual `free`",
          scenario:
            "Compare allocating a 4-int buffer inside an early-returning C function (`if (err) return;` before `free(p)`) against C++ `std::unique_ptr<int[]> p(new int[4])`.",
          expectedOutcome:
            "In manual C, an early `return` leaks all 16 bytes permanently. In C++ RAII (`unique_ptr`), stack unwinding automatically executes `delete[]` regardless of early returns or thrown exceptions."
        },
        visual: {
          title: "Manual C vs C++ RAII vs JVM Reachability GC",
          caption: "Memory safety improves monotonically from raw C pointers to RAII smart pointers and managed GC.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "c", title: "C (malloc / free)", subtitle: "Manual & Unchecked", items: ["No constructors", "Leaks / Use-after-free risk"], tone: "error" },
              { id: "raii", title: "C++ RAII (unique_ptr)", subtitle: "Deterministic Scope Free", items: ["Zero runtime GC pause", "Destructor fires on scope exit"], tone: "success" },
              { id: "jvm", title: "Java JVM Garbage Collector", subtitle: "GC Root Reachability", items: ["Auto Mark/Compact", "Stops leaks from missing free()"], tone: "accent" }
            ],
            links: [
              { from: "c", to: "raii", label: "adds deterministic ownership" },
              { from: "raii", to: "jvm", label: "moves tracking to runtime GC" }
            ]
          },
          components: [
            { label: "RAII Ownership", desc: "Tie heap allocation strictly to stack object lifetime (`unique_ptr` / `vector`)." },
            { label: "GC Roots", desc: "JVM traces live stack locals and static fields to mark reachable heap graphs." }
          ],
          walkthroughSteps: [
            "C `malloc` returns `void*` raw memory; failing to reach `free()` leaks forever.",
            "C++ `unique_ptr` owns the pointer and guarantees `delete[]` whenever control leaves scope.",
            "Java tracks object graphs from Stack/Static roots and compacts live objects without dangling pointers."
          ]
        },
        examples: [
          {
            title: "Safe Dynamic Arrays: C `calloc`/`realloc` vs C++ `unique_ptr`",
            description: "Shows proper zero-initialized allocation, pointer-safe realloc pattern, and RAII cleanup.",
            language: "c",
            code: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int *arr = (int *)calloc(3, sizeof(int)); // [0, 0, 0]
    if (!arr) return 1;
    arr[0] = 10; arr[1] = 20;

    // Safe realloc uses temp pointer so original arr isn't leaked on failure
    int *tmp = (int *)realloc(arr, 5 * sizeof(int));
    if (!tmp) { free(arr); return 1; }
    arr = tmp;
    arr[3] = 40;

    printf("arr[0]=%d arr[2]=%d arr[3]=%d\\n", arr[0], arr[2], arr[3]);
    free(arr);
    arr = NULL; // Guard against dangling reuse!
    return 0;
}`,
            output: `arr[0]=10 arr[2]=0 arr[3]=40`
          }
        ],
        complexity: {
          timeBest: "O(1) stack / TLAB bump allocation",
          timeAverage: "O(1) allocator bin reuse",
          timeWorst: "O(n) realloc copy or full GC cycle",
          space: "O(n) heap + allocator block headers (8–16 B per chunk)",
          notes: "Reference counting (`shared_ptr`) leaks on reference cycles unless broken with `std::weak_ptr`."
        },
        prosCons: {
          advantages: [
            "C++ RAII provides deterministic zero-overhead cleanup even under exceptions",
            "Java GC eliminates entire classes of use-after-free and double-free memory corruption vulnerabilities"
          ],
          disadvantages: [
            "Manual C `malloc`/`free` is prone to double-free, leaks, and heap corruption bugs",
            "Java GC introduces non-deterministic Stop-The-World pauses and extra heap headroom (2–3x live set)"
          ],
          useCases: [
            "Low-latency HFT, OS kernels, and game engines (C/C++ RAII)",
            "Enterprise services and microservices valuing memory safety (Java/Go)"
          ]
        },
        examPoints: [
          "**Dangling pointer** = pointer still holding the address of already-freed memory. Always set `ptr = NULL;` after `free(ptr)`.",
          "**Memory leak** = losing all references/pointers to an allocated heap block without calling `free`/`delete`.",
          "In C++, two `std::shared_ptr` objects pointing to each other form a **reference cycle** (refcount stays `1`, never freed)—break cycles using `std::weak_ptr`."
        ],
        relatedConceptIds: ["dsa-prog-memory-model", "dsa-prog-pointers-c", "dsa-prog-oop-encap-inherit"],
        quickRevision: [
          {
            id: "qr-prog-dyn-1",
            type: "Comparison",
            question: "What is the key difference between `malloc(40)` and `calloc(10, 4)` in C?",
            answer: "`malloc(40)` leaves allocated bytes uninitialized (garbage), whereas `calloc(10, 4)` zero-initializes all 40 bytes.",
            explanation: "Always use `calloc` when clean zero state is required (e.g., frequency counters or adjacency structures)."
          },
          {
            id: "qr-prog-dyn-2",
            type: "Conceptual",
            question: "Why does `std::shared_ptr` still risk leaking a doubly linked list unless `prev` is `std::weak_ptr`?",
            answer: "Mutual `shared_ptr` links keep both nodes' reference counts `>= 1` permanently, forming a cycle that never drops to zero.",
            explanation: "A `weak_ptr` observes without incrementing the strong reference count, breaking cyclic ownership cleanly."
          }
        ]
      },
      {
        id: "dsa-prog-oop-encap-inherit",
        title: "OOP: Encapsulation, Inheritance & Constructor Execution Order",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "OOP & Polymorphism",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Encapsulation** bundles internal data fields (`private`) with invariant-preserving methods (`public`), while **Inheritance** creates an `IS-A` specialization hierarchy where a subclass inherits non-private members and extends/overrides superclass behavior.",
        whyItExists:
          "Public fields allow arbitrary callers to violate invariants (e.g., setting `balance = -500`), and copy-pasting shared logic across similar classes creates maintenance nightmares. Encapsulation protects state; inheritance reuses contracts cleanly.",
        howItWorks:
          "1. **Access Specifiers**: `private` (class only), `protected` (subclasses + same package in Java), `public` (anywhere).\n2. **Constructor Chaining Rule**: Creating a `Child` object **ALWAYS** executes parent constructors from root (`Object` / `Base`) down to `Child` first (`super(...)` in Java, initializer list in C++) so inherited fields initialize before subclass logic touches them!\n3. **Multiple Inheritance Difference**: C++ allows inheriting multiple base classes (risking the **Diamond Problem**, solved via `virtual` inheritance); Java allows only **single class inheritance** (`extends`) alongside multiple `implements` interfaces.\n4. **Composition > Inheritance Trap**: Favor `HAS-A` composition unless a strict behavioral `IS-A` substitution contract holds (Liskov Substitution).",
        keyDetails: [
          "**Static Initialization Order (Java)**: `Parent static block -> Child static block` (once at class load), then per instance: `Parent init/constructor -> Child init/constructor`.",
          "**Method Hiding vs Overriding**: `static` methods in Java are resolved at compile time on the reference type (**Method Hiding**, NOT polymorphic overriding!).",
          "**C++ Struct vs Class**: Only default visibility differs (`public` in `struct`, `private` in `class`)."
        ],
        workedExample: {
          title: "Tracing Constructor Order in `Base -> Derived` Hierarchy (Java & C++)",
          scenario:
            "`class Base { Base() { print(\"B\"); } }` and `class Derived extends Base { Derived() { print(\"D\"); } }`. Execute `new Derived()`.",
          expectedOutcome:
            "Prints **`B` then `D`**. Java implicitly inserts `super()` as the very first statement of `Derived()` (C++ runs `Base::Base()` before `Derived`'s constructor body)."
        },
        visual: {
          title: "Object Initialization & Inheritance Memory Sequence",
          caption: "Base class slice initializes strictly before subclass fields and constructor body.",
          spec: {
            kind: "sequence",
            actors: ["new Derived()", "Parent Static/Ctor", "Child Static/Ctor"],
            messages: [
              { step: 1, from: 0, to: 1, label: "1. Classload: Parent static block (once)", tone: "dim" },
              { step: 2, from: 0, to: 2, label: "2. Classload: Child static block (once)", tone: "dim" },
              { step: 3, from: 0, to: 1, label: "3. super(): Parent instance init + ctor", tone: "accent" },
              { step: 4, from: 1, to: 2, label: "4. Child instance init + ctor runs", tone: "success" }
            ]
          },
          components: [
            { label: "Classload Phase", desc: "`static` initializers execute once when classes first load." },
            { label: "Per-Instance Chain", desc: "Every `new` invocation builds base state top-down before subclass code." }
          ],
          walkthroughSteps: [
            "First load runs Parent `static` blocks, then Child `static` blocks.",
            "`new Derived()` runs implicit `super()`, completing `Base` fields and `Base()` body.",
            "Control returns to `Derived()` constructor body, which now safely uses initialized base state."
          ]
        },
        examples: [
          {
            title: "Static vs Instance Constructor Order Trace (Java)",
            description: "Frequently tested output-tracing question combining static blocks and `super()`.",
            language: "java",
            code: `class Parent {
    static { System.out.print("1 "); }
    Parent() { System.out.print("3 "); }
}

class Child extends Parent {
    static { System.out.print("2 "); }
    Child() {
        super(); // implicit even if omitted
        System.out.print("4 ");
    }
}

public class InitOrder {
    public static void main(String[] args) {
        new Child();
        new Child(); // static blocks do NOT re-run!
    }
}`,
            output: `1 2 3 4 3 4 `
          }
        ],
        complexity: {
          timeBest: "O(depth) constructor chain execution",
          timeAverage: "O(depth)",
          timeWorst: "O(depth)",
          space: "Subobject layout = sizeof(Base) + sizeof(Derived fields) + optional vptr",
          notes: "Destructors in C++ execute in the exact reverse order: ~Derived() then ~Base()."
        },
        prosCons: {
          advantages: [
            "Encapsulation hides representation changes behind stable getters/methods",
            "Inheritance eliminates duplicated boilerplate across specialized classes"
          ],
          disadvantages: [
            "Deep inheritance hierarchies tightly couple subclasses to parent internals (Fragile Base Class)",
            "C++ multiple inheritance without `virtual` duplicates base subobjects (Diamond ambiguity)"
          ],
          useCases: [
            "GUI widget hierarchies, exception hierarchies (`RuntimeException`), domain modeling",
            "Encapsulating validated invariants (`BankAccount`, `Stack` capacity)"
          ]
        },
        examPoints: [
          "Java constructor chaining order: `Parent static -> Child static -> Parent instance -> Parent ctor -> Child instance -> Child ctor`.",
          "In C++, **destruction runs in reverse**: `~Child()` executes FIRST, then `~Base()`.",
          "Never call an overridable method inside a parent constructor! Subclass fields are NOT initialized yet when the parent constructor invokes it."
        ],
        relatedConceptIds: ["dsa-prog-polymorphism-vtable", "dsa-prog-interfaces-generics", "dsa-prog-dynamic-memory"],
        quickRevision: [
          {
            id: "qr-prog-oop-1",
            type: "Output-Based",
            question: "What prints if a Java class `B extends A` prints `'A'` in `A()` and `'B'` in `B()`, and in C++ destructors print `'~B'` and `'~A'` when `B b;` goes out of scope?",
            answer: "Constructors print **`AB`**; C++ destructors print **`~B~A`**.",
            explanation: "Construction is top-down (`Base` then `Derived`); destruction unwinds bottom-up (`~Derived` then `~Base`)."
          },
          {
            id: "qr-prog-oop-2",
            type: "Conceptual",
            question: "How does C++ solve the Diamond Problem when `D` inherits from both `B` and `C` which both inherit from `A`?",
            answer: "By declaring **`virtual` inheritance** (`class B : virtual public A`, `class C : virtual public A`).",
            explanation: "Virtual inheritance merges the shared `A` subobject into a single instance inside `D` instead of duplicating `A`."
          }
        ]
      },
      {
        id: "dsa-prog-polymorphism-vtable",
        title: "Polymorphism: Compile-Time Overloading vs Runtime vtable Dispatch",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "OOP & Polymorphism",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Polymorphism** enables one interface or base reference to execute type-specific behavior. **Compile-time (static) polymorphism** selects overloaded methods or templates statically at compile time, while **runtime (dynamic) polymorphism** dispatches overridden methods via a **Virtual Method Table (`vtable`)** based on the actual object in heap/RAM.",
        whyItExists:
          "Without dynamic dispatch, collections like `List<Shape>` would require fragile `if (s instanceof Circle) ... else if (s instanceof Rect) ...` chains everywhere—breaking open-closed extensibility whenever a new shape is added.",
        howItWorks:
          "1. **Compile-Time Overloading**: Same method name, different parameter count/types; resolved strictly by **compile-time reference type** (NOT runtime object!).\n2. **Runtime Overriding**: In Java, all non-`private`, non-`final`, non-`static` instance methods are **virtual by default**. In C++, you MUST mark the base method **`virtual`** (otherwise base pointer calls base method statically!).\n3. **vptr & vtable Internals**: Each polymorphic class owns one static **vtable** array of function pointers (`[&Dog::speak]`). Every object instance holds a hidden **`vptr`** (8 bytes) pointing to its actual class's vtable. Calling `a->speak()` jumps through `a->vptr[slot]` at runtime in $O(1)$.",
        keyDetails: [
          "**C++ Non-Virtual Trap**: `Base* p = new Derived(); p->nonVirtualFn();` invokes **`Base::nonVirtualFn`**! Adding `virtual` activates `vtable` dispatch to `Derived::nonVirtualFn`.",
          "**Virtual Destructor Rule (C++)**: Deleting a `Derived` object via `Base* p` without `virtual ~Base()` skips `~Derived()`, leaking resources! Always give polymorphic C++ base classes a `virtual` destructor.",
          "**Fields & Static Methods Are NEVER Polymorphic**: `Base ref = new Child(); ref.x` reads `Base.x` and `ref.staticFn()` calls `Base.staticFn()`!"
        ],
        workedExample: {
          title: "Tracing Overridden Instance Method vs Shadowed Field & `static` Method",
          scenario:
            "`class A { int x = 1; static void s() { print(\"As\"); } void m() { print(\"Am\"); } }` and `class B extends A { int x = 2; static void s() { print(\"Bs\"); } void m() { print(\"Bm\"); } }`. Run `A obj = new B();` and evaluate `obj.x`, `obj.s()`, `obj.m()`.",
          expectedOutcome:
            "Prints **`1`, `As`, `Bm`**! Variable `x` and static method `s()` bind at compile time to reference type `A`; ONLY instance method `m()` undergoes dynamic vtable dispatch to runtime type `B`."
        },
        visual: {
          title: "vptr -> vtable Runtime Method Dispatch Mechanism",
          caption: "Base reference reads object's hidden `vptr` to locate the true runtime `Derived::m()` address.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "ref", title: "Base *obj", subtitle: "Compile type = Base", items: ["Static fields & static fn resolve here!"], tone: "neutral" },
              { id: "inst", title: "Heap Object (B)", subtitle: "Hidden vptr (8 B)", items: ["vptr points to B's vtable", "field B.x = 2"], tone: "accent" },
              { id: "vt", title: "B::vtable", subtitle: "Static Class Table", items: ["slot[0] → &B::m()", "slot[1] → &B::~B()"], tone: "success" }
            ],
            links: [
              { from: "ref", to: "inst", label: "points to heap" },
              { from: "inst", to: "vt", label: "vptr lookup" }
            ]
          },
          components: [
            { label: "Hidden vptr", desc: "Stored inside every polymorphic instance; adds 1 pointer size per object." },
            { label: "vtable Lookup", desc: "2 memory dereferences (`obj->vptr[slot]`) resolve the overridden implementation cleanly." }
          ],
          walkthroughSteps: [
            "Reference `obj` (static type `Base`) points to a `Derived` (`B`) instance in Heap.",
            "Non-virtual calls (`obj.x` or `static` calls) bypass `vptr` and resolve statically via `Base`.",
            "Virtual/overridden call `obj.m()` follows `obj->vptr` to `B::vtable[0]`, executing `B::m()`."
          ]
        },
        examples: [
          {
            title: "C++ `virtual` Dispatch & Virtual Destructor vs Static Shadowing (C++)",
            description: "High-yield exam snippet distinguishing `virtual` vs non-virtual dispatch in C++.",
            language: "cpp",
            code: `#include <iostream>
using namespace std;

struct Base {
    void nonVirt() { cout << "Base::nonVirt\\n"; }
    virtual void virt() { cout << "Base::virt\\n"; }
    virtual ~Base() { cout << "~Base\\n"; }
};

struct Derived : Base {
    void nonVirt() { cout << "Derived::nonVirt\\n"; }
    void virt() override { cout << "Derived::virt\\n"; }
    ~Derived() override { cout << "~Derived\\n"; }
};

int main() {
    Base* p = new Derived();
    p->nonVirt(); // Static dispatch -> Base!
    p->virt();    // Dynamic vtable -> Derived!
    delete p;     // Virtual dtor runs ~Derived then ~Base!
    return 0;
}`,
            output: `Base::nonVirt
Derived::virt
~Derived
~Base`
          }
        ],
        complexity: {
          timeBest: "Compile-time dispatch: 0 runtime indirection (inlinable)",
          timeAverage: "Dynamic dispatch: O(1) (single vptr->vtable dereference)",
          timeWorst: "O(1) (may defeat devirtualization / branch predictor on megamorphic sites)",
          space: "O(classes * virtual_methods) for vtables + 1 pointer (`vptr`) per object",
          notes: "Marking Java methods/classes `final` or C++ methods `final` allows JIT/compiler devirtualization back to direct static calls."
        },
        prosCons: {
          advantages: [
            "Plugins and polymorphic collections work without `switch(type)` boilerplate",
            "Clean separation between interface contract and concrete implementations"
          ],
          disadvantages: [
            "Every polymorphic C++ object pays an extra `sizeof(void*)` (`vptr`) overhead",
            "Indirect function calls through `vtable` can prevent aggressive compile-time inlining"
          ],
          useCases: [
            "Strategy / Command / Factory design patterns and AST evaluators",
            "Collections like `List<Comparator>` or `std::vector<std::unique_ptr<Shape>>`"
          ]
        },
        comparisonTable: {
          title: "Method Overloading vs Method Overriding",
          headers: ["Dimension", "Method Overloading", "Method Overriding"],
          rows: [
            ["Polymorphism Kind", "Compile-time (Static)", "Runtime (Dynamic via vtable)"],
            ["Where Defined", "Same class (or subclass)", "Subclass re-implementing Superclass method"],
            ["Signature Rule", "Must differ in parameter list", "Exact same name & parameters"],
            ["Return Type", "Can vary independently", "Same or covariant subtype"],
            ["`static` / `private` / `final`", "Can be overloaded freely", "Cannot be overridden polymorphically"]
          ]
        },
        examPoints: [
          "Java resolves **fields (`obj.x`)**, **`static` methods**, and **overloaded methods** using **compile-time reference type**; ONLY overridden non-static methods use runtime type.",
          "In C++, base methods MUST be marked **`virtual`** to enable runtime dispatch; without `virtual`, `Base*` calls `Base`'s version.",
          "Deleting a derived C++ class through `Base*` requires **`virtual ~Base()`**; otherwise `~Derived()` is skipped cleanly -> Undefined Behavior."
        ],
        relatedConceptIds: ["dsa-prog-oop-encap-inherit", "dsa-prog-interfaces-generics"],
        quickRevision: [
          {
            id: "qr-prog-poly-1",
            type: "Output-Based",
            question: "In C++, `struct A { void f(){cout<<1;} virtual void g(){cout<<2;} }; struct B:A { void f(){cout<<3;} void g(){cout<<4;} }; A* p = new B(); p->f(); p->g();` prints?",
            answer: "`14`",
            explanation: "`f()` is non-virtual so it binds statically to `A` (`1`). `g()` is virtual so `vtable` dispatches to runtime `B` (`4`)."
          },
          {
            id: "qr-prog-poly-2",
            type: "Conceptual",
            question: "Can a `private` or `static` method in Java be overridden polymorphically?",
            answer: "No — `private` methods are invisible to subclasses, and `static` methods belong to the class (creating **Method Hiding**, not overriding).",
            explanation: "`@Override` on either triggers a compile-time error in Java."
          }
        ]
      },
      {
        id: "dsa-prog-interfaces-generics",
        title: "Abstract Classes, Interfaces, C++ Templates & Java Generics (Type Erasure)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "OOP & Polymorphism",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Abstract classes** share partial implementation and instance state among closely related subclasses, whereas **Interfaces** (and C++ pure abstract classes) define pure behavioral contracts allowing multiple inheritance of type. **Generics / Templates** parameterize code by type cleanly with compile-time type safety.",
        whyItExists:
          "Without generics, early Java `ArrayList` held `Object` and crashed at runtime with `ClassCastException`; without interfaces, unrelated classes (`Thread`, `NetworkTask`) couldn't share a `Runnable` contract without diamond inheritance issues.",
        howItWorks:
          "1. **Abstract Class vs Interface**: An `abstract class` can hold constructors, non-final state fields, and protected concrete methods (`extends` one max). An `interface` has `public static final` constants plus abstract/`default`/`static` methods (Java 8+), allowing `implements A, B, C`.\n2. **C++ Templates (Monomorphization)**: `template <typename T>` generates **separate specialized machine code** for `vector<int>` and `vector<double>` at compile time (zero runtime boxing, larger binary size).\n3. **Java Generics (Type Erasure)**: Java validates `<T>` at compile time, then **erases** `<T>` to `Object` (or upper bound `T extends Number`) in bytecode, automatically inserting casts—which is why `new T()`, `T.class`, and `List<int>` primitives are forbidden in Java!",
        keyDetails: [
          "**Type Erasure Consequence**: At runtime in Java, `ArrayList<String>` and `ArrayList<Integer>` share the exact same class (`ArrayList.class`)!",
          "**Primitives Forbidden in Java Generics**: Always use boxed wrappers (`List<Integer>`, NOT `List<int>`), paying heap-object boxing overhead vs C++ `vector<int>` contiguous primitive layout.",
          "**Functional Interfaces**: An interface with a single abstract method (`Comparable`, `Comparator`, `Runnable`, `Predicate`) enables Java Lambda expressions `x -> x + 1`."
        ],
        workedExample: {
          title: "Tracing Java Type Erasure & C++ Template Instantiation",
          scenario:
            "Compare `List<String> a = new ArrayList<>(); List<Integer> b = new ArrayList<>(); System.out.println(a.getClass() == b.getClass());` in Java against C++ `sizeof(vector<int>)`.",
          expectedOutcome:
            "Java prints **`true`**! Due to **type erasure**, generic type arguments `<String>` and `<Integer>` do not exist as distinct runtime classes—both instantiate `java.util.ArrayList`. Meanwhile C++ compiles `std::vector<int>` and `std::vector<std::string>` as completely separate specialized types."
        },
        visual: {
          title: "Java Type Erasure vs C++ Template Monomorphization",
          caption: "Java erases type arguments to `Object` into one classfile; C++ stamps out native specialized types.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "java_src", title: "Java Source", subtitle: "Box<String>, Box<Integer>", items: ["Compile-time type check"], tone: "accent" },
              { id: "java_bc", title: "JVM Bytecode (Erased)", subtitle: "Single Box class (Object)", items: ["Auto casts inserted", "No `new T()` / `List<int>`"], tone: "warn" },
              { id: "cpp_tmp", title: "C++ Template Instantiation", subtitle: "Box<int> + Box<string>", items: ["Separate native structs", "Zero boxing overhead"], tone: "success" }
            ],
            links: [
              { from: "java_src", to: "java_bc", label: "Type Erasure" },
              { from: "java_src", to: "cpp_tmp", label: "contrast vs C++" }
            ]
          },
          components: [
            { label: "Bytecode Erasure", desc: "Preserves backward compatibility with pre-Java-5 JVM bytecode without bloating classes." },
            { label: "Monomorphization", desc: "C++ emits dedicated inlineable instructions per type `T`, working directly on unboxed primitives." }
          ],
          walkthroughSteps: [
            "Java compiler checks `Box<String>` types statically and catches mismatches immediately.",
            "During bytecode emission, Java replaces `<T>` with `Object` (or its `extends` bound) and adds explicit cast bytecodes.",
            "By contrast, C++ stamps out separate optimized code for `Box<int>` directly storing raw `int` values inline."
          ]
        },
        examples: [
          {
            title: "Bounded Generic Comparator & Interface Contract (Java)",
            description: "Shows functional interface lambda plus bounded generics (`<T extends Comparable<T>>`).",
            language: "java",
            code: `import java.util.List;

interface Drawable {
    default void info() { System.out.println("Drawable v1"); }
    void draw();
}

public class GenericsDemo {
    public static <T extends Comparable<T>> T maxOf(List<T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println("Max = " + maxOf(List.of(12, 45, 9)));
        Drawable d = () -> System.out.println("Drawing Circle");
        d.info();
        d.draw();
    }
}`,
            output: `Max = 45
Drawable v1
Drawing Circle`
          }
        ],
        complexity: {
          timeBest: "C++ Templates: O(1) zero-cost abstraction; Java: minor boxing overhead on wrappers",
          timeAverage: "Java Generics add cast check (`checkcast`) only at bytecode boundary",
          timeWorst: "C++ heavy templates can lengthen compile times & code size",
          space: "Java boxed `List<Integer>` ~20 bytes/element vs C++ `vector<int>` 4 bytes/element",
          notes: "Bounded Java generics `<T extends Foo>` erase to `Foo` instead of `Object`."
        },
        prosCons: {
          advantages: [
            "Interfaces enable clean multiple capability contracts (`Comparable`, `Serializable`) without diamond conflicts",
            "Generics catch type mismatch bugs at compile time instead of runtime `ClassCastException`"
          ],
          disadvantages: [
            "Java Type Erasure forbids `new T()`, `new T[n]`, and `if (x instanceof T)` at runtime",
            "Autoboxing (`int -> Integer`) inside Java generic collections increases GC pressure"
          ],
          useCases: [
            "Designing `Comparable<T>`, repository interfaces, and dependency injection boundaries",
            "Writing reusable sorting, heap, and tree containers across arbitrary element types"
          ]
        },
        examPoints: [
          "Java allows `implements` of **multiple** interfaces, but `extends` of **at most one** class (even if abstract).",
          "Because of **Type Erasure**, `new T()`, `new T[size]`, `obj instanceof List<String>`, and `List<int>` are ALL illegal in Java!",
          "An interface with **exactly one abstract method** (excluding `default`/`static` methods) is a **Functional Interface** (`@FunctionalInterface`)."
        ],
        relatedConceptIds: ["dsa-prog-polymorphism-vtable", "dsa-prog-collections-stl"],
        quickRevision: [
          {
            id: "qr-prog-gen-1",
            type: "Conceptual",
            question: "Why does Java forbid `new T()` inside a generic method `void foo<T>()` while C++ allows `T x;` inside a template?",
            answer: "Java erases `<T>` to `Object` (or its bound) during compilation, so runtime bytecode does not know which constructor `T()` to invoke.",
            explanation: "C++ generates distinct compiled code per type `T` at compile time, knowing `T`'s exact size and constructor."
          },
          {
            id: "qr-prog-gen-2",
            type: "Comparison",
            question: "Which supports private mutable instance fields and constructors: an Abstract Class or an Interface?",
            answer: "An **Abstract Class**.",
            explanation: "Interfaces can hold `public static final` constants and concrete `default`/`static` methods, NOT instance state fields or constructors."
          }
        ]
      },
      {
        id: "dsa-prog-recursion-stack",
        title: "Recursion, Base Cases, Tail Recursion & Stack Frames",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Execution & Containers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Recursion** solves a problem by breaking it into smaller instances of the exact same subproblem until reaching a non-recursive **base case**. Each recursive invocation pushes a fresh **stack frame** onto the thread's Call Stack storing arguments, local variables, and return address.",
        whyItExists:
          "Hierarchical algorithms (Tree DFS, Backtracking, QuickSort, Merge Sort, parsing grammars) map far more naturally and cleanly to recursive call stacks than awkward manual explicit stacks.",
        howItWorks:
          "1. **Base Case First**: Prevents infinite recursion and stack exhaustion (`StackOverflowError` / `SIGSEGV`).\n2. **Winding Phase (Pre-Order Work)**: Statements executed BEFORE the recursive call run top-down while pushing frames onto the stack.\n3. **Unwinding Phase (Post-Order Work)**: Once base case returns, stack frames pop LIFO and resume code AFTER the recursive call.\n4. **Tail Call Optimization (TCO)**: If the recursive call is the **very last operation** (not `n * fact(n-1)`!), C++/GCC `-O2` reuses the current stack frame in $O(1)$ space! Note: **HotSpot JVM does NOT perform general TCO**.",
        keyDetails: [
          "**Space Cost Trap**: Recursion ALWAYS uses $O(d)$ auxiliary stack space where $d$ is maximum call depth—even if no arrays/lists are created!",
          "**Code Tracing Output Order**: Printing *before* recursive call outputs **top-down (`n .. 1`)**; printing *after* recursive call outputs **bottom-up (`1 .. n`)**.",
          "**Tree Recursion Explosion**: Naive `fib(n) = fib(n-1) + fib(n-2)` recomputes subtrees exponentially ($O(2^n)$ calls, though stack depth stays $O(n)$!)."
        ],
        workedExample: {
          title: "Pre-Order vs Post-Order Print Output Check (`fun(3)`)",
          scenario:
            "Trace `void fun(int n) { if (n == 0) return; print(n); fun(n - 1); print(n); }` called with `fun(3)`.",
          expectedOutcome:
            "Prints **`3 2 1 1 2 3`**. Descending calls print `3`, `2`, `1` before base return `n == 0`; unwinding pops frames in reverse LIFO order and resumes the second `print(n)` to print `1`, `2`, `3`."
        },
        visual: {
          title: "Call Stack Winding & Unwinding for `fun(3)`",
          caption: "Frames build top-down printing `3,2,1`, then unwind LIFO printing `1,2,3`.",
          spec: {
            kind: "stack-queue",
            mode: "stack",
            items: [
              { label: "fun(0) -> base return!", highlight: true },
              { label: "fun(1) [paused at line 2]" },
              { label: "fun(2) [paused at line 2]" },
              { label: "fun(3) [paused at line 2]" }
            ]
          },
          components: [
            { label: "Saved Return PC", desc: "Each frame remembers whether it paused before the second `print(n)`." },
            { label: "Private Local `n`", desc: "Every frame holds its own independent copy of parameter `n`." }
          ],
          walkthroughSteps: [
            "`fun(3)` prints `3`, pushes `fun(2)` -> prints `2`, pushes `fun(1)` -> prints `1`, pushes `fun(0)`.",
            "`fun(0)` hits `n == 0` base check and returns immediately without pushing.",
            "Frames pop LIFO (`fun(1)` -> `fun(2)` -> `fun(3)`), completing the second `print` to emit `1 2 3`."
          ]
        },
        examples: [
          {
            title: "Recursive Output Trace & Tail-Recursive Accumulator (Java + C++)",
            description: "High-frequency exam code tracing contrasting dual-side prints against tail recursion.",
            language: "java",
            code: `public class RecursionTraceDemo {
    static void traceBoth(int n) {
        if (n == 0) return;
        System.out.print(n + " "); // Winding (Pre-order)
        traceBoth(n - 1);
        System.out.print(n + " "); // Unwinding (Post-order)
    }

    static long factTail(int n, long acc) {
        if (n <= 1) return acc;
        return factTail(n - 1, acc * n); // Tail call (no pending multiply!)
    }

    public static void main(String[] args) {
        traceBoth(3);
        System.out.println("\\n5! = " + factTail(5, 1));
    }
}`,
            output: `3 2 1 1 2 3 
5! = 120`
          }
        ],
        complexity: {
          timeBest: "O(1) base hit",
          timeAverage: "Linear O(n) for single branch; exponential O(2^n) for un-memoized branching",
          timeWorst: "O(b^d) branching factor b, depth d",
          space: "O(d) call stack frames (where d is max depth, unless tail-optimized in C++)",
          notes: "Convert deep recursion (> 10^4 depth in Java) to an explicit ArrayDeque stack to avoid StackOverflowError."
        },
        prosCons: {
          advantages: [
            "Concise, readable solutions for trees, graphs, Divide & Conquer, and backtracking",
            "Eliminates manual stack state management overhead"
          ],
          disadvantages: [
            "Linear depth > ~10,000 triggers `StackOverflowError` on JVM (~1 MB thread stack)",
            "Overhead of repeated call-frame push/pop and potential subproblem recomputation without memoization"
          ],
          useCases: [
            "Tree/Graph DFS, Merge Sort / QuickSort, expression AST evaluation",
            "N-Queens, Sudoku, and permutation backtracking"
          ]
        },
        examPoints: [
          "Standard `fact(n) = n * fact(n - 1)` is **NOT tail-recursive** because multiplication (`n * ...`) remains pending after the recursive call returns!",
          "Recursion space complexity equals **maximum stack depth** at any single moment (`O(h)` for DFS on a tree of height `h`), NOT total function calls.",
          "HotSpot **Java JVM does NOT automatically optimize tail recursion** into jumps—keep deep Java chains iterative."
        ],
        relatedConceptIds: ["dsa-stack-intro", "dsa-prog-memory-model", "algo-recurrence-relations"],
        quickRevision: [
          {
            id: "qr-prog-rec-1",
            type: "Output-Based",
            question: "What does `void g(int n){ if(n<=0) return; g(n-1); printf(\"%d\", n); g(n-1); }` print for `g(3)`?",
            answer: "`1213121`",
            explanation: "That follows an Inorder traversal pattern on a height-3 binary recursion tree: `g(2)` (`121`) + `3` + `g(2)` (`121`)."
          },
          {
            id: "qr-prog-rec-2",
            type: "Conceptual",
            question: "Why does `return n + sum(n - 1)` fail Tail Call Optimization?",
            answer: "Because the caller must wait for `sum(n - 1)` to return so it can perform the pending `+ n` addition, forcing its stack frame to remain allocated.",
            explanation: "Tail recursion requires the recursive call's return value to be returned directly without modification (`sumTail(n - 1, acc + n)`)."
          }
        ]
      },
      {
        id: "dsa-prog-collections-stl",
        title: "Standard Containers: Java Collections vs C++ STL Internals",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Execution & Containers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "Modern standard libraries—Java's **`java.util` Collections Framework** and C++'s **Standard Template Library (STL)**—provide battle-tested containers (dynamic arrays, doubly linked lists, hash maps, balanced trees, heaps) whose underlying structures dictate exact performance guarantees.",
        whyItExists:
          "Knowing only syntax without internal mechanics causes major mistakes: e.g., using `LinkedList.get(i)` in a `for` loop turns $O(n)$ into $O(n^2)$, or using C++ `std::map` instead of `unordered_map` unnecessarily pays an extra $\\log n$ factor.",
        howItWorks:
          "1. **Dynamic Arrays**: Java `ArrayList` (1.5x growth) & C++ `std::vector` (2x growth) -> $O(1)$ random access, $O(1)$ amortized push-back, $O(n)$ front insert.\n2. **Ordered Associative Maps/Sets**: Java `TreeMap`/`TreeSet` & C++ `std::map`/`std::set` -> **Red-Black Trees** ($O(\\log n)$ guaranteed + sorted keys + `lower_bound`/`ceilingKey`).\n3. **Hash Maps/Sets**: Java `HashMap`/`HashSet` & C++ `unordered_map`/`unordered_set` -> Hash tables ($O(1)$ average, unordered).\n4. **Deques & Priority Queues**: Use `ArrayDeque` (Java) and `std::deque` for stacks/queues; `PriorityQueue` (Min-Heap in Java!) vs `std::priority_queue` (Max-Heap in C++!).",
        keyDetails: [
          "**Min vs Max Heap Exam Trap**: Java `new PriorityQueue<>()` defaults to **Min-Heap** (smallest item polled first); C++ `std::priority_queue<int>` defaults to **Max-Heap** (largest item on top)!",
          "**Fail-Fast Iterator Trap**: Mutating a Java `ArrayList`/`HashMap` inside a `for-each` loop throws `ConcurrentModificationException` unless you use `Iterator.remove()` or `removeIf()`.",
          "**`TreeSet` vs `HashSet`**: `HashSet` relies on `hashCode()/equals()`; `TreeSet` relies on `Comparable.compareTo()` (if `compareTo` returns `0`, `TreeSet` merges entries even if `equals()` is false!)."
        ],
        workedExample: {
          title: "Contrasting Default Priority Queue Direction (`Java Min-Heap` vs `C++ Max-Heap`)",
          scenario:
            "Push `[10, 3, 25]` into default Java `PriorityQueue<Integer>` and default C++ `std::priority_queue<int>`, then peek/pop the top item.",
          expectedOutcome:
            "Java `pq.poll()` returns **`3`** (smallest / Min-Heap), whereas C++ `pq.top()` returns **`25`** (largest / Max-Heap)."
        },
        visual: {
          title: "Java Collections vs C++ STL Backing Data Structures",
          caption: "Choosing the right container requires mapping API requirements onto exact backing structures.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Access & Ordering Requirements",
            beforeHeaders: ["Need", "Lookup Time", "Order"],
            beforeRows: [
              ["Fast index arr[i]", "O(1)", "Insertion index"],
              ["Fast key lookup", "O(1) avg", "Unordered"],
              ["Sorted / range [L..R]", "O(log n)", "Ascending key"],
              ["Top K min / max", "O(log n) push/pop", "Heap priority"]
            ],
            afterTitle: "Exact Language Containers",
            afterTables: [
              {
                name: "Java & C++ Mapping",
                headers: ["Java", "C++ STL", "Backing Structure"],
                rows: [
                  ["ArrayList", "std::vector", "Contiguous Dynamic Array"],
                  ["HashMap / HashSet", "unordered_map / unordered_set", "Hash Table"],
                  ["TreeMap / TreeSet", "std::map / std::set", "Red-Black Tree"],
                  ["PriorityQueue (Min)", "priority_queue (Max)", "Binary Heap Array"]
                ]
              }
            ]
          },
          components: [
            { label: "Heap Polarity Difference", desc: "Remember Java = Min by default (`Collections.reverseOrder()` for Max); C++ = Max by default (`greater<int>` for Min)." },
            { label: "Deque Over Legacy Stack", desc: "Prefer `ArrayDeque` over synchronized `java.util.Stack` and `LinkedList`." }
          ],
          walkthroughSteps: [
            "Identify whether you need index access, O(1) point hash lookup, sorted ordering, or min/max heap extraction.",
            "Map sorted/range requirements strictly to Red-Black Trees (`TreeMap` / `std::map`).",
            "Verify heap direction (`PriorityQueue` Min vs `priority_queue` Max) and safe iterator removal rules."
          ]
        },
        examples: [
          {
            title: "Safe Iteration Removal & Min/Max Heaps in Java",
            description: "Avoids ConcurrentModificationException and compares default Min-Heap vs Max-Heap comparator.",
            language: "java",
            code: `import java.util.*;

public class CollectionsTrapDemo {
    public static void main(String[] args) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
        for (int x : new int[]{10, 3, 25}) {
            minHeap.offer(x);
            maxHeap.offer(x);
        }
        System.out.println("Java minHeap top=" + minHeap.peek() + ", maxHeap top=" + maxHeap.peek());

        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        nums.removeIf(n -> n % 2 == 0); // Safe; direct nums.remove() inside for-each throws CME!
        System.out.println("Odds = " + nums);
    }
}`,
            output: `Java minHeap top=3, maxHeap top=25
Odds = [1, 3, 5]`
          }
        ],
        complexity: {
          timeBest: "ArrayList/vector get: O(1); HashMap get: O(1)",
          timeAverage: "TreeMap/map get & PriorityQueue offer/poll: O(log n)",
          timeWorst: "Vector/ArrayList middle insert/remove: O(n)",
          space: "ArrayList/vector tightest O(n); TreeMap/LinkedList pay 24–40B node pointers per element",
          notes: "In C++, pushing beyond vector capacity invalidates ALL pointers/iterators into that vector."
        },
        prosCons: {
          advantages: [
            "Standard containers eliminate buggy custom memory management and re-implementation",
            "Well-documented amortized and worst-case bounds simplify complexity proofs"
          ],
          disadvantages: [
            "Misusing `LinkedList` or `TreeMap` where `ArrayList` / `HashMap` fits wastes huge RAM & cache",
            "Boxing `ArrayList<Integer>` in Java allocates an `Integer` object per element unless specialized arrays are used"
          ],
          useCases: [
            "Dijkstra priority queue, LRU cache (`LinkedHashMap`), Graph adjacency (`ArrayList<List<Integer>>`)",
            "Fast C++ sliding-window min/max via `std::deque` + `std::map` ordered sweeps"
          ]
        },
        examPoints: [
          "Java `PriorityQueue` is a **Min-Heap** by default; C++ `std::priority_queue` is a **Max-Heap** by default.",
          "Prefer `ArrayDeque` over `LinkedList` (for Queue/Stack) and `java.util.Stack` (legacy `Vector` lock overhead).",
          "`Arrays.asList(...)` and `List.of(...)` return fixed/unmodifiable lists — calling `.add()` throws `UnsupportedOperationException`!"
        ],
        relatedConceptIds: ["dsa-hash-internals", "dsa-tree-heap", "dsa-stack-intro"],
        quickRevision: [
          {
            id: "qr-prog-col-1",
            type: "Output-Based",
            question: "What happens if you run `for (Integer x : list) { if (x == 2) list.remove(x); }` on a Java `ArrayList` containing `[1, 2, 3]`?",
            answer: "Throws **`ConcurrentModificationException`** at runtime on the next `iterator.next()` check.",
            explanation: "ArrayList tracks a structural `modCount` and fails fast; use `Iterator.remove()` or `list.removeIf(...)` instead."
          },
          {
            id: "qr-prog-col-2",
            type: "Technical",
            question: "Why is `ArrayDeque` faster than `LinkedList` when used as a FIFO Queue in Java?",
            answer: "`ArrayDeque` stores elements in a contiguous circular array with high CPU cache locality and zero per-node heap allocations.",
            explanation: "`LinkedList` allocates a separate 24+ byte `Node` object on the Heap for every single enqueue."
          }
        ]
      },
      {
        id: "dsa-prog-bit-manipulation",
        title: "Bitwise Operators & Bit-Masking Idioms",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Execution & Containers",
        syllabusTags: ["Programming Concepts (30%)"],
        definition:
          "**Bit Manipulation** operates directly on individual binary bits (`0` and `1`) using hardware bitwise operators (`&`, `|`, `^`, `~`, `<<`, `>>`, `>>>`) to test flags, pack booleans into a single integer mask, or perform arithmetic tricks in single CPU clock cycles.",
        whyItExists:
          "Boolean arrays waste 8x–32x memory and cannot hash or index DP states (`dp[mask]`) cleanly. Bitmasks encode subsets, permissions (`rwx`), parity, and powers of two cleanly inside one CPU register.",
        howItWorks:
          "1. **Check i-th bit**: `(n & (1 << i)) != 0` (or `(n >> i) & 1`).\n2. **Set i-th bit**: `n | (1 << i)`.\n3. **Clear i-th bit**: `n & ~(1 << i)`.\n4. **Toggle i-th bit**: `n ^ (1 << i)`.\n5. **Brian Kernighan Trick (`n & (n - 1)`)**: Clears the **lowest set bit** (`1`)! Therefore `(n > 0) && (n & (n - 1)) == 0` checks Power of 2 in $O(1)$, and looping `while (n != 0) { n &= (n - 1); count++; }` counts set bits in `popcount` iterations.\n6. **XOR Cancellation**: $x \\oplus x = 0$ and $x \\oplus 0 = x$ finds the lone unpaired number in an array of duplicates in $O(1)$ space.",
        keyDetails: [
          "**Signed vs Unsigned Right Shift (Java)**: `>>` preserves sign bit (arithmetic shift, fills `1`s for negative numbers); `>>>` always shifts `0`s from the left (logical shift).",
          "**Precedence Trap**: Relational `==`, `!=` have **HIGHER precedence than bitwise `&`, `^`, `|`**! Always write `(n & 1) == 0`, NEVER `n & 1 == 0` (which parses as `n & (1 == 0)`!).",
          "**Left Shift Overflow Trap**: In Java/C++ 32-bit `int`, `1 << 31` flips the sign bit (`MIN_VALUE`); use `1L << i` for 64-bit masks!"
        ],
        workedExample: {
          title: "Tracing Power-of-Two Check & Lowest Set Bit Extraction on `n = 12`",
          scenario:
            "Take `n = 12` (binary `1100`). Compute `n & (n - 1)` and `n & (-n)` (2's complement isolation).",
          expectedOutcome:
            "`12 = 1100_2`, `11 = 1011_2` -> `12 & 11 = 1000_2 = 8` (lowest set bit cleared, non-zero so 12 is NOT a power of 2!). Meanwhile `-12 = ...11110100_2`, so `12 & (-12) = 0100_2 = 4` isolates the exact lowest set bit (used in Fenwick Trees!)."
        },
        visual: {
          title: "Bitwise Operations on `n = 12 (1100₂)`",
          caption: "Single-cycle bit masks isolate, clear, and toggle individual bit positions cleanly.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "bit 3 (8)", value: "1", highlight: "accent" },
              { index: "bit 2 (4)", value: "1 (LSB set)", highlight: "warn" },
              { index: "bit 1 (2)", value: "0", highlight: "dim" },
              { index: "bit 0 (1)", value: "0", highlight: "dim" }
            ],
            pointers: [
              { label: "n & -n isolates", cellIndex: 1, color: "warn" },
              { label: "n & (n-1) keeps", cellIndex: 0, color: "accent" }
            ]
          },
          components: [
            { label: "Lowest Set Bit (bit 2)", desc: "`n & (n - 1)` zeroes bit 2 -> `1000₂ = 8`; `n & -n` keeps ONLY bit 2 -> `0100₂ = 4`." },
            { label: "Clear Bit 1..0", desc: "Trailing zeros invert to `11` in `n - 1`, letting `&` wipe the rightmost `1` cleanly." }
          ],
          walkthroughSteps: [
            "Start with `12 = 1100₂`; rightmost set bit sits at weight `4` (bit `2`).",
            "`n - 1 = 11 = 1011₂` flips bit `2` to `0` and lower bits to `1`.",
            "Bitwise AND produces `1000₂ = 8` (dropping rightmost `1`), confirming `12` is not a power of 2."
          ]
        },
        examples: [
          {
            title: "Classic Bit Manipulation Suite (Java): Power-of-2, Set Bits, Lone XOR",
            description: "Core exam bit-manipulation routines with explicit parentheses around bitwise ops.",
            language: "java",
            code: `public class BitTricksDemo {
    static boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
    }

    static int countSetBits(int n) {
        int count = 0;
        while (n != 0) {
            n &= (n - 1); // Clears lowest set bit each iteration
            count++;
        }
        return count;
    }

    static int singleNonDuplicate(int[] nums) {
        int ans = 0;
        for (int x : nums) ans ^= x; // Paired elements cancel (x ^ x == 0)
        return ans;
    }

    public static void main(String[] args) {
        System.out.println("isPow2(16)=" + isPowerOfTwo(16) + ", isPow2(12)=" + isPowerOfTwo(12));
        System.out.println("setBits(29)=" + countSetBits(29)); // 29 = 11101 -> 4 bits
        System.out.println("lone=" + singleNonDuplicate(new int[]{4, 1, 2, 1, 2}));
    }
}`,
            output: `isPow2(16)=true, isPow2(12)=false
setBits(29)=4
lone=4`
          }
        ],
        complexity: {
          timeBest: "O(1) single-cycle ALU operation",
          timeAverage: "O(popcount) for Kernighan set-bit counting; O(n) for array XOR",
          timeWorst: "O(w) where w = 32 or 64 word bits",
          space: "O(1) register storage (encodes up to 32–64 flags in 4–8 bytes)",
          notes: "Java Integer.bitCount(n) and C++ __builtin_popcount(n) compile to a single hardware POPCNT instruction."
        },
        prosCons: {
          advantages: [
            "Compact subset/permission representation and single-cycle CPU execution",
            "Enables O(1) space XOR pair cancellation and O(log n) Fenwick Tree LSB jumps (`i & -i`)"
          ],
          disadvantages: [
            "Cryptic code if overused without clear constants (`READ_PERM`, `WRITE_PERM`)",
            "Operator precedence traps (`&` below `==`) and signed left-shift UB in C/C++"
          ],
          useCases: [
            "Unix file permission bits (`0755`), TCP header flags (`SYN | ACK`), Bitmask DP (`dp[mask]`)",
            "Fenwick Trees (`idx += idx & -idx`) and Bloom filter bit arrays"
          ]
        },
        examPoints: [
          "ALWAYS parenthesize `(n & 1) == 0` because `==` binds tighter than `&`, `^`, and `|`!",
          "Brian Kernighan's `n & (n - 1)` strips the rightmost set bit in 1 step; `n & -n` (used in Binary Indexed Trees) isolates it.",
          "In Java, `>>` is **signed** arithmetic right shift; `>>>` is **unsigned** logical right shift (`-1 >> 1 == -1`, `-1 >>> 1 == Integer.MAX_VALUE`)."
        ],
        relatedConceptIds: ["dsa-tree-fenwick", "coa-twos-complement", "coa-cpu-alu"],
        quickRevision: [
          {
            id: "qr-prog-bit-1",
            type: "Output-Based",
            question: "What does `System.out.println((-8 >> 1) + \" \" + (-8 >>> 1));` output in Java?",
            answer: "`-4 2147483644`",
            explanation: "`>>` arithmetic right shift preserves the `1` sign bit (`-8 / 2 = -4`); `>>>` shifts a `0` into the sign bit, turning negative into a huge positive int."
          },
          {
            id: "qr-prog-bit-2",
            type: "Technical",
            question: "Why does `if (x & 1 == 0)` fail to test evenness in C/Java/C++?",
            answer: "Because `==` has higher precedence than `&`, parsing as `x & (1 == 0)` (`x & 0 = 0`), which is ALWAYS false!",
            explanation: "You must explicitly parenthesize `(x & 1) == 0`."
          }
        ]
      }
    ]
  }
];
