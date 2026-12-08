import { SubTopic } from "@/types";

export const streamCodingSubTopic: SubTopic = {
  id: "stream-coding-problems",
  title: "Top Stream Coding Problems",
  questions: [
    {
      id: "j8-code-1",
      question: "How do you count the frequency of each character in a String using Streams?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-10-01",
      answer: {
        quickAnswer: "Convert the string into a character stream using `str.chars()`, box each code point to `Character` with `mapToObj`, and group with `Collectors.groupingBy(Function.identity(), Collectors.counting())`.",
        mentalModel: "Imagine sorting Scrabble tiles from a word into labeled cups—one cup for `'a'`, one for `'b'`—and then counting how many tiles ended up in each cup.",
        whatItIs: "Java's `String` class has no `stream()` method, so you bridge from a primitive `IntStream` to a frequency `Map` in four steps:\n\n1. **`str.chars()`**: Produces an `IntStream` of UTF-16 code units for each character.\n2. **`filter(...)` (optional)**: Drops whitespace or non-letter characters before boxing.\n3. **`mapToObj(c -> (char) c)`**: Converts each primitive `int` into a `Character` object so `Collectors` can store it as a `Map` key.\n4. **`Collectors.groupingBy(Function.identity(), Collectors.counting())`**: Uses the character itself (`Function.identity()`) as the key and increments a `Long` count per group.\n\n**Small Trace (`\"aab\"`):**\n• `\"aab\".chars()` emits `97, 97, 98`.\n• `mapToObj` converts them to `'a', 'a', 'b'`.\n• `groupingBy` creates bucket `'a'` (`count = 2`) and bucket `'b'` (`count = 1`) -> `{a=2, b=1}`.",
        whyItExists: "Counting item or character occurrences manually requires initializing a `HashMap`, checking `containsKey` or calling `map.merge(c, 1L, Long::sum)` inside a loop. Using `groupingBy` with `counting()` turns frequency histograms into a single declarative expression.",
        codeDemo: {
          language: "java",
          code: "String input = \"java stream api\";\n\nMap<Character, Long> charFrequencies = input.chars()\n    .filter(c -> !Character.isWhitespace(c)) // Exclude spaces if desired\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(\n        Function.identity(), \n        Collectors.counting()\n    ));\n\nSystem.out.println(charFrequencies);\n// Output: {p=1, a=4, r=1, s=1, t=1, e=1, v=1, i=2, j=1, m=1}",
          explanation: "`Function.identity()` uses each character as its own map key, while `Collectors.counting()` tallies occurrences into a `Long` value per character."
        },
        tradeoffs: "• **Advantages:** Concise, readable, and easy to extend with `LinkedHashMap::new` for insertion order or `TreeMap::new` for alphabetical order.\n• **Limitations:** Boxing every character into a `Character` and `Long` allocates heap objects; for tight ASCII performance loops, a primitive `int[256]` array is faster.",
        followUpQuestions: [
          {
            "question": "How do you preserve insertion order of characters in the resulting map?",
            "answer": "Pass `LinkedHashMap::new` as the map supplier: `Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting())`."
          },
          {
            "question": "Why should you use str.codePoints() instead of str.chars() when handling emojis or non-BMP Unicode?",
            "answer": "`str.chars()` splits 4-byte Unicode characters (like emojis `😀`) into two separate UTF-16 surrogate integers, distorting the counts. `str.codePoints()` reads full Unicode code points accurately, which you can convert with `Character.toString(cp)`."
          }
        ],
        usedInProduction: "Text tokenizers, search query analyzers, and input validation rules use character and token frequency maps to detect patterns or measure symbol distribution.",
        importantTakeaways: [
          "Bridge `String` to `Stream<Character>` using `str.chars().mapToObj(c -> (char) c)` (or `str.codePoints()` for emojis).",
          "Use `Collectors.groupingBy(Function.identity(), Collectors.counting())` to build the frequency map.",
          "Pass `LinkedHashMap::new` as the second argument if encounter order matters."
        ],
        relatedTopics: ["Collectors.groupingBy", "IntStream.mapToObj", "Function.identity"]
      }
    },
    {
      id: "j8-code-2",
      question: "How do you find duplicate elements in a List or Array using Streams?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-10-02",
      answer: {
        quickAnswer: "Track seen items in a `HashSet` and filter with `!seen.add(element)` so any item that fails insertion is captured as a duplicate in a single `O(N)` pass—or group and count items where `count > 1`.",
        mentalModel: "Imagine checking names onto a sign-in sheet: each person tries to write their name down (`seen.add(x)`). The first time succeeds (`true`); if their name is already on the sheet, `add()` returns `false`, immediately flagging a duplicate.",
        whatItIs: "There are two clean `O(N)` ways to find duplicates with Streams:\n\n1. **`!seen.add(n)` with a `HashSet` (sequential)**: `Set.add(e)` returns `true` if `e` was not in the set yet, and `false` if `e` was already present. Filtering on `!seen.add(n)` catches every second or later occurrence and collects them into a `Set`.\n2. **`groupingBy` + `counting()` (stateless & parallel-safe)**: Group elements by identity, then keep map entries whose count is greater than `1`.\n\n**Small Trace (`[5, 13, 4, 13, 5]`):**\n• `5` -> `seen.add(5)` is `true` -> `!true` is `false` (skip).\n• `13` -> `seen.add(13)` is `true` -> skip.\n• `4` -> `seen.add(4)` is `true` -> skip.\n• `13` -> `seen.add(13)` is `false` -> `!false` is `true` (keep `13`).\n• `5` -> `seen.add(5)` is `false` -> keep `5`. Result: `[5, 13]`.",
        whyItExists: "Detecting duplicate IDs, SKUs, or email addresses in incoming batches is a routine backend validation task. Knowing the `O(N)` set-insertion pattern prevents developers from writing accidental `O(N^2)` nested scans.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(5, 13, 4, 21, 13, 27, 2, 59, 59, 34);\n\n// Method 1: Using HashSet.add (O(N) time complexity - Recommended!)\nSet<Integer> seen = new HashSet<>();\nSet<Integer> duplicates = numbers.stream()\n    .filter(n -> !seen.add(n))\n    .collect(Collectors.toSet());\nSystem.out.println(\"Duplicates: \" + duplicates); // [59, 13]\n\n// Method 2: Using groupingBy & counting (O(N) time complexity)\nSet<Integer> dupesByGrouping = numbers.stream()\n    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))\n    .entrySet().stream()\n    .filter(entry -> entry.getValue() > 1)\n    .map(Map.Entry::getKey)\n    .collect(Collectors.toSet());",
          explanation: "Method 1 runs in a single `O(N)` pass with one `HashSet`, while Method 2 uses stateless `groupingBy` so it also works safely with `parallelStream()`."
        },
        tradeoffs: "• **Advantages:** Both `HashSet.add` and `groupingBy` run in `O(N)` linear time.\n• **Pitfalls:** Never use `Collections.frequency(list, n) > 1` inside `filter()`—that scans the whole list for every item (`O(N^2)`). Also, never share an unsynchronized `HashSet` inside `parallelStream()`.",
        followUpQuestions: [
          {
            "question": "Why is Collections.frequency inside filter an anti-pattern?",
            "answer": "`Collections.frequency(list, n)` walks the entire list on every element check, turning an `O(N)` scan into an `O(N^2)` bottleneck on large inputs."
          },
          {
            "question": "Why should you avoid stateful seen.add(x) inside parallelStream()?",
            "answer": "A standard `HashSet` is not thread-safe, so concurrent `add()` calls from `ForkJoinPool` workers cause race conditions or infinite loops. Use `groupingBy(Function.identity(), Collectors.counting())` for parallel streams."
          }
        ],
        usedInProduction: "ETL jobs and CSV upload validators use `O(N)` duplicate detection to reject batch files containing duplicate transaction IDs or customer emails before hitting the database.",
        importantTakeaways: [
          "Use `!seen.add(x)` with a `HashSet` for a fast single-pass `O(N)` sequential duplicate check.",
          "Use `groupingBy(Function.identity(), Collectors.counting())` when you need exact counts or parallel execution.",
          "Never call `Collections.frequency(list, x)` inside `filter()`, as it degrades to `O(N^2)`."
        ],
        relatedTopics: ["HashSet.add", "Stream.filter", "Time Complexity"]
      }
    },
    {
      id: "j8-code-3",
      question: "How do you find the first non-repeated (unique) character in a String using Streams?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-10-03",
      answer: {
        quickAnswer: "Count character frequencies into a `LinkedHashMap` so original character order is preserved, then stream its `entrySet()` and call `findFirst()` on entries with a count of `1`.",
        mentalModel: "Imagine dropping numbered tickets into labeled slots arranged left-to-right in the exact order each letter first appeared (`LinkedHashMap`). Afterward, walk left-to-right and pick the first slot holding just one ticket.",
        whatItIs: "Finding the first unique character requires knowing two things: each character's total count and the order characters appeared:\n\n1. **Count while keeping order**: Collect `str.chars().mapToObj(c -> (char) c)` using `Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting())`.\n2. **Why `LinkedHashMap::new` is essential**: Default `groupingBy` creates a `HashMap`, which scrambles key order by hash code.\n3. **Pick the first count of 1**: Stream `.entrySet()`, filter `entry -> entry.getValue() == 1L`, map to `Map.Entry::getKey`, and call `.findFirst()`.\n\n**Small Trace (`\"swiss\"`):**\n• Pass 1 builds ordered map: `{'s'=3, 'w'=1, 'i'=1}`.\n• Pass 2 checks `'s'` (`3 != 1`), checks `'w'` (`1 == 1`) -> `findFirst()` stops and returns `'w'`.",
        whyItExists: "Preserving encounter order while aggregating frequencies is a common requirement when scanning event logs, streams of tokens, or identifiers where the earliest non-repeating signal matters.",
        codeDemo: {
          language: "java",
          code: "String input = \"swiss\";\n\nCharacter firstNonRepeated = input.chars()\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(\n        Function.identity(),\n        LinkedHashMap::new, // CRITICAL: Preserves encounter order!\n        Collectors.counting()\n    ))\n    .entrySet().stream()\n    .filter(entry -> entry.getValue() == 1L)\n    .map(Map.Entry::getKey)\n    .findFirst()\n    .orElse(null);\n\nSystem.out.println(\"First unique character: \" + firstNonRepeated); // 'w'",
          explanation: "In `\"swiss\"`, `'s'` appears 3 times while `'w'` and `'i'` each appear once; `LinkedHashMap` preserves insertion order so `findFirst()` reliably returns `'w'`."
        },
        tradeoffs: "• **Advantages:** Clean `O(N)` two-step solution that handles any Unicode character.\n• **Pitfalls:** Forgetting `LinkedHashMap::new` falls back to `HashMap`, which can randomly return `'i'` before `'w'` depending on hash buckets.",
        followUpQuestions: [
          {
            "question": "What happens if all characters in the string are repeated?",
            "answer": "`findFirst()` returns `Optional.empty()`, so `.orElse(null)` safely returns `null` (or you can return `Optional<Character>` directly to force callers to handle the missing case)."
          },
          {
            "question": "Why would omitting LinkedHashMap::new break the result even if the counts are correct?",
            "answer": "A standard `HashMap` orders keys by hash bucket rather than insertion order. For a string like `\"stress\"`, `'r'` or `'e'` could appear in the entry set before `'t'`, returning the wrong first unique character."
          }
        ],
        usedInProduction: "Token parsers, compression encoders, and anomaly detectors use ordered frequency maps to locate the earliest non-recurring symbol in a sequence.",
        importantTakeaways: [
          "Pass `LinkedHashMap::new` to `Collectors.groupingBy()` whenever insertion order must be preserved.",
          "Scan `entrySet().stream()` for `entry.getValue() == 1L` and short-circuit with `findFirst()`.",
          "Runs in `O(N)` time because building the map and scanning unique entries are both linear."
        ],
        relatedTopics: ["LinkedHashMap", "findFirst", "Collectors.counting"]
      }
    },
    {
      id: "j8-code-4",
      question: "How do you find the first repeated character in a String using Streams?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-10-04",
      answer: {
        quickAnswer: "Stream the characters sequentially, filter with `!seen.add(c)` against a `HashSet`, and call `findFirst()` so the pipeline stops the exact moment a character appears for the second time.",
        mentalModel: "Imagine greeting guests at a door with a clipboard. You write down each guest's name as they enter; the instant someone walks up whose name is already on the clipboard, you stop checking the line.",
        whatItIs: "Unlike finding the first unique character (which must read the whole string to confirm a count stays `1`), finding the first repeated character can stop early:\n\n1. **Maintain a `Set<Character> seen = new HashSet<>()`**: Tracks every character encountered so far.\n2. **Filter with `!seen.add(c)`**: Returns `false` on a character's first appearance and `true` on its second appearance.\n3. **Short-circuit with `findFirst()`**: Immediately stops pulling characters from the string as soon as the first repeat is found.\n\n**Small Trace (`\"abcb\"`):**\n• `'a'`: `seen.add('a')` -> `true` (`!true` skips).\n• `'b'`: `seen.add('b')` -> `true` (skips).\n• `'c'`: `seen.add('c')` -> `true` (skips).\n• `'b'`: `seen.add('b')` -> `false` (`!false` passes) -> `findFirst()` returns `'b'` immediately.",
        whyItExists: "Short-circuiting as soon as a duplicate appears saves reading the remainder of a long payload or log line, turning a full-string scan into `O(1)` best-case work.",
        codeDemo: {
          language: "java",
          code: "String input = \"java stream api\";\nSet<Character> seen = new HashSet<>();\n\nCharacter firstRepeated = input.chars()\n    .filter(c -> !Character.isWhitespace(c))\n    .mapToObj(c -> (char) c)\n    .filter(c -> !seen.add(c)) // Returns true on first duplicate seen!\n    .findFirst()                // Short-circuits immediately!\n    .orElse(null);\n\nSystem.out.println(\"First repeated character: \" + firstRepeated); // 'a'",
          explanation: "As the stream reads `j`, `a`, `v`, `a`, the second `'a'` fails `seen.add('a')` and `findFirst()` halts immediately without reading `\" stream api\"`."
        },
        tradeoffs: "• **Advantages:** Short-circuits in `O(k)` time where `k` is the index of the first repeat, and uses at most `O(alphabet)` space.\n• **Limitations:** Relies on a stateful external `HashSet`, so it must only be used on sequential streams, never `parallelStream()`.",
        followUpQuestions: [
          {
            "question": "Can this be safely executed on a parallel stream?",
            "answer": "No. A regular `HashSet` is not thread-safe, and even with `ConcurrentHashMap.newKeySet()`, parallel threads process chunks out of order—so you could get a later repeat instead of the first one in encounter order."
          },
          {
            "question": "Does this still read all 10 million characters if a string has a duplicate at index 3?",
            "answer": "No. Because `findFirst()` is a short-circuiting terminal operation, the stream stops after inspecting only 4 characters (`O(1)` work) and leaves the rest untouched."
          }
        ],
        usedInProduction: "Streaming token validators and protocol parsers use early-exit duplicate detection to reject repeated IDs or malformed repeated headers as soon as they appear.",
        importantTakeaways: [
          "Use `!seen.add(c)` + `findFirst()` to stop at the exact first repeated character.",
          "Short-circuiting avoids scanning the rest of the string after the match.",
          "Keep this pattern strictly sequential because `seen` is shared mutable state."
        ],
        relatedTopics: ["Short-circuiting", "findFirst", "HashSet"]
      }
    },
    {
      id: "j8-code-5",
      question: "How do you find the second highest (or Nth highest) number in a List of integers?",
      difficulty: "Medium",
      frequency: 5,
      lastVerified: "2026-10-05",
      answer: {
        quickAnswer: "Remove duplicates with `distinct()`, sort descending using `sorted(Comparator.reverseOrder())`, skip `N - 1` elements with `skip(N - 1)`, and take `findFirst()`.",
        mentalModel: "Imagine ranking race finish times on a podium: first merge tied gold-medal scores (`distinct`), line everyone up from fastest to slowest (`sorted` descending), step past the winner (`skip(1)`), and crown the silver medalist (`findFirst`).",
        whatItIs: "To find the Nth distinct highest value in a `List<Integer>`:\n\n1. **`.distinct()`**: Eliminates duplicate top values so `[90, 90, 85]` does not treat `90` as both 1st and 2nd highest.\n2. **`.sorted(Comparator.reverseOrder())`**: Orders unique values from largest to smallest.\n3. **`.skip(N - 1).findFirst()`**: Discards the top `N - 1` values (e.g., `skip(1)` for 2nd highest) and returns an `Optional<Integer>`.\n\n**Small Trace (`[10, 90, 90, 85]`, `N = 2`):**\n• `distinct()` -> `[10, 90, 85]`.\n• `sorted(reverseOrder())` -> `[90, 85, 10]`.\n• `skip(1)` -> `[85, 10]`.\n• `findFirst()` -> `Optional.of(85)`.",
        whyItExists: "Reporting dashboards and ranking features frequently need the runner-up value or top-K cutoff (such as second-highest bid in an auction or Nth percentile threshold) without mutating the source list.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(10, 45, 90, 23, 90, 67, 85);\n\nInteger secondHighest = numbers.stream()\n    .distinct()                     // Drop duplicate 90s!\n    .sorted(Comparator.reverseOrder()) // Descending: 90, 85, 67, 45, 23, 10\n    .skip(1)                        // Skip 90\n    .findFirst()                    // Pick 85\n    .orElseThrow(() -> new IllegalArgumentException(\"List has fewer than 2 distinct elements\"));\n\nSystem.out.println(\"Second highest: \" + secondHighest); // 85",
          explanation: "Calling `distinct()` before sorting ensures the duplicate `90` is removed so `skip(1).findFirst()` returns `85` instead of `90`."
        },
        tradeoffs: "• **Advantages:** Very concise, readable, and works for any `N` by changing `skip(N - 1)`.\n• **Limitations:** `sorted()` runs in `O(N log N)` time and buffers all unique elements; for massive lists where `N = 2`, a single `O(N)` loop tracking `max1` and `max2` (or a size-`N` `PriorityQueue`) avoids sorting.",
        followUpQuestions: [
          {
            "question": "How would you find the 3rd lowest number using this pattern?",
            "answer": "Use natural ascending order: `numbers.stream().distinct().sorted().skip(2).findFirst()`."
          },
          {
            "question": "What is the time complexity of sorted().skip(1).findFirst() compared to tracking two variables in a loop?",
            "answer": "Sorting takes `O(N log N)` time and `O(N)` buffer memory, whereas tracking `max1` and `max2` in a single pass (or keeping a min-heap of size `K` for Kth largest) runs in `O(N)` / `O(N log K)` time with `O(1)` / `O(K)` space."
          }
        ],
        usedInProduction: "Auction systems use runner-up logic for second-price (Vickrey) bidding, and analytics dashboards use it to compute top-N cutoffs.",
        importantTakeaways: [
          "Always call `.distinct()` before `.sorted(Comparator.reverseOrder()).skip(N - 1).findFirst()` if ties shouldn't count twice.",
          "Remember `skip(1)` gets the 2nd highest (0-based offset `N - 1`).",
          "For very large datasets, prefer an `O(N)` single-pass scan or bounded `PriorityQueue` over `O(N log N)` sorting."
        ],
        relatedTopics: ["sorted", "skip", "distinct"]
      }
    },
    {
      id: "j8-code-6",
      question: "How do you partition a list of numbers into odd and even using Collectors.partitioningBy?",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-10-06",
      answer: {
        quickAnswer: "Pass a boolean predicate to `Collectors.partitioningBy(n -> n % 2 == 0)`, which splits the stream in a single pass into a `Map<Boolean, List<Integer>>` where `true` holds evens and `false` holds odds.",
        mentalModel: "Imagine sorting laundry into exactly two baskets labeled `true` (lights) and `false` (darks). Even if all clothes are dark, both baskets are always waiting on the floor.",
        whatItIs: "`Collectors.partitioningBy(Predicate<T>)` is a specialized binary version of `groupingBy`:\n\n1. **Single pass**: Evaluates the predicate once per element and routes `true` results into `map.get(true)` and `false` results into `map.get(false)`.\n2. **Both keys always present**: Unlike `groupingBy`, `partitioningBy` guarantees both `true` and `false` keys exist in the returned `Map`—if a list has no odd numbers, `map.get(false)` is safely an empty `List`, never `null`.\n3. **Supports downstream collectors**: You can pass a second collector such as `Collectors.counting()` or `Collectors.summingInt(...)`.\n\n**Small Trace (`[1, 2, 3, 4]`):**\n`1` -> `false`; `2` -> `true`; `3` -> `false`; `4` -> `true`. Result: `{false=[1, 3], true=[2, 4]}`.",
        whyItExists: "Splitting data into two buckets (valid vs invalid, passed vs failed, even vs odd) previously required running two separate `filter()` passes over the list or maintaining two lists inside a loop. `partitioningBy` splits the stream cleanly in one pass and prevents `NullPointerException` on empty buckets.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);\n\nMap<Boolean, List<Integer>> oddEven = numbers.stream()\n    .collect(Collectors.partitioningBy(n -> n % 2 == 0));\n\nList<Integer> evens = oddEven.get(true);  // [2, 4, 6, 8, 10]\nList<Integer> odds  = oddEven.get(false); // [1, 3, 5, 7, 9]\n\nSystem.out.println(\"Evens: \" + evens);\nSystem.out.println(\"Odds: \" + odds);",
          explanation: "`partitioningBy(n -> n % 2 == 0)` tests each integer once and populates both the `true` (even) and `false` (odd) lists."
        },
        tradeoffs: "• **Advantages:** Single-pass `O(N)` split, always initializes both `true` and `false` keys, and works with downstream collectors.\n• **Limitations:** Supports only two boolean groups (`true`/`false`); if you need 3 or more categories (e.g., by status or enum), use `Collectors.groupingBy()`.",
        followUpQuestions: [
          {
            "question": "Can partitioningBy take a downstream collector?",
            "answer": "Yes. For example, `Collectors.partitioningBy(n -> n % 2 == 0, Collectors.counting())` returns `{false=5L, true=5L}` directly without storing the element lists."
          },
          {
            "question": "How can you sum even and odd numbers in one pass without keeping the lists?",
            "answer": "Pass `Collectors.summingInt(Integer::intValue)` as the second argument: `numbers.stream().collect(Collectors.partitioningBy(n -> n % 2 == 0, Collectors.summingInt(Integer::intValue)))`."
          }
        ],
        usedInProduction: "Batch processors use `partitioningBy` to split incoming payloads into valid records (to persist) and failed records (to send to a dead-letter queue) in one pass.",
        importantTakeaways: [
          "`Collectors.partitioningBy(predicate)` always returns a `Map<Boolean, ...>` with both `true` and `false` keys present.",
          "It splits a stream in a single `O(N)` pass instead of filtering twice.",
          "Add a downstream collector like `counting()` or `summingInt()` to aggregate each partition directly."
        ],
        relatedTopics: ["Collectors.partitioningBy", "Predicate", "Collectors.groupingBy"]
      }
    },
    {
      id: "j8-code-7",
      question: "How do you sort a Map<String, Integer> by its values using Streams?",
      difficulty: "Hard",
      frequency: 5,
      lastVerified: "2026-10-07",
      answer: {
        quickAnswer: "Stream `map.entrySet()`, sort using `Map.Entry.comparingByValue()`, and collect the sorted entries into a `LinkedHashMap` via `Collectors.toMap(..., LinkedHashMap::new)` so the sorted order is preserved.",
        mentalModel: "Imagine taking price-tagged items out of an unsorted bin (`HashMap`), lining them up on a counter by price (`comparingByValue()`), and placing them onto an ordered display shelf (`LinkedHashMap`) so they stay in that exact order.",
        whatItIs: "Because a standard `HashMap` hashes keys into unordered buckets, sorting a `Map` by value requires three specific steps:\n\n1. **Stream entries**: Call `map.entrySet().stream()` to get `Stream<Map.Entry<String, Integer>>`.\n2. **Sort by value**: Use `Map.Entry.comparingByValue()` (or `Map.Entry.comparingByValue(Comparator.reverseOrder())` for descending).\n3. **Collect into `LinkedHashMap::new`**: Pass `LinkedHashMap::new` as the 4th argument of `Collectors.toMap(...)`. Without it, `toMap` builds a plain `HashMap` and discards your sort order.\n\n**Small Trace (`{\"Java\": 50, \"Python\": 80, \"Go\": 40}` sorted descending):**\n• `entrySet()` sorted -> `Python=80`, `Java=50`, `Go=40`.\n• Collected into `LinkedHashMap` -> iteration order is `{Python=80, Java=50, Go=40}`.",
        whyItExists: "Word frequency tables, leaderboard scores, and API usage counters are naturally stored in `Map<K, Integer>` structures, which Java stores unsorted by default. Turning them into sorted rankings requires sorting entries and preserving insertion order.",
        codeDemo: {
          language: "java",
          code: "Map<String, Integer> wordCounts = new HashMap<>();\nwordCounts.put(\"Java\", 50);\nwordCounts.put(\"Python\", 80);\nwordCounts.put(\"Rust\", 65);\nwordCounts.put(\"Go\", 40);\n\nMap<String, Integer> sortedByValue = wordCounts.entrySet().stream()\n    .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder())) // Descending\n    .collect(Collectors.toMap(\n        Map.Entry::getKey,\n        Map.Entry::getValue,\n        (oldVal, newVal) -> oldVal,\n        LinkedHashMap::new // CRITICAL: Preserves sorted order!\n    ));\n\nSystem.out.println(sortedByValue);\n// Output: {Python=80, Rust=65, Java=50, Go=40}",
          explanation: "Passing `LinkedHashMap::new` as the 4th argument to `Collectors.toMap` preserves the descending value order; `(oldVal, newVal) -> oldVal` is required by the 4-arg overload even though entrySet keys are unique."
        },
        tradeoffs: "• **Advantages:** Preserves a sorted `Map` view cleanly without changing key/value types.\n• **Pitfalls:** Forgetting `LinkedHashMap::new` (or collecting into `TreeMap`, which sorts by keys, not values) silently breaks value ordering; also, `Collectors.toMap` throws `NullPointerException` if any map value is `null`.",
        followUpQuestions: [
          {
            "question": "How do you sort by key instead of value?",
            "answer": "Replace `Map.Entry.comparingByValue()` with `Map.Entry.comparingByKey()`, or simply copy the entries into a `new TreeMap<>(map)`."
          },
          {
            "question": "How do you break ties alphabetically by key when two map values are equal?",
            "answer": "Chain `.thenComparing(Map.Entry.comparingByKey())` onto the entry comparator: `Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()).thenComparing(Map.Entry.comparingByKey())`."
          }
        ],
        usedInProduction: "Search engines and analytics dashboards sort tag counts, top-selling SKU maps, and error-code frequency maps by descending value before returning top-K results.",
        importantTakeaways: [
          "Stream `map.entrySet()` and sort with `Map.Entry.comparingByValue()`.",
          "Always collect into `LinkedHashMap::new` using the 4-argument `Collectors.toMap()` overload.",
          "Use `.thenComparing(Map.Entry.comparingByKey())` to break value ties deterministically."
        ],
        relatedTopics: ["Map.Entry.comparingByValue", "LinkedHashMap", "Collectors.toMap"]
      }
    },
    {
      id: "j8-code-8",
      question: "How do you flatten a List<List<String>> into a single List<String> using flatMap?",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-10-08",
      answer: {
        quickAnswer: "Stream the outer list and call `.flatMap(Collection::stream)` (or `List::stream`) to turn each inner list into a stream and merge all elements into one flat `List<String>`.",
        mentalModel: "Imagine three boxes each holding a few tools. Instead of carrying three separate boxes, `flatMap` opens each box and pours all the tools into one single toolbox.",
        whatItIs: "Calling `.map(List::stream)` on a `List<List<String>>` produces `Stream<Stream<String>>`, which is still nested. `flatMap()` solves this in one step:\n\n1. **Outer stream**: `skills.stream()` emits each inner `List<String>` one by one.\n2. **Flatten**: `.flatMap(Collection::stream)` opens each inner list into a `Stream<String>` and stitches all of them into a single continuous `Stream<String>`.\n3. **Collect**: `.collect(Collectors.toList())` (or `.toList()` in Java 16+) gathers the flat strings.\n\n**Small Trace (`[[\"Java\", \"Spring\"], [\"Kafka\"]]`):**\n• Inner list 1 -> emits `\"Java\"`, `\"Spring\"`.\n• Inner list 2 -> emits `\"Kafka\"`.\n• Output: `[\"Java\", \"Spring\", \"Kafka\"]`.",
        whyItExists: "Nested lists appear constantly when querying grouped records—such as tags per article, skills per candidate, or items per order. `flatMap()` replaces nested `for` loops and `addAll()` boilerplate with one lazy pipeline.",
        codeDemo: {
          language: "java",
          code: "List<List<String>> skills = Arrays.asList(\n    Arrays.asList(\"Java\", \"Spring\"),\n    Arrays.asList(\"Kafka\", \"Docker\"),\n    Arrays.asList(\"AWS\", \"Kubernetes\")\n);\n\nList<String> flatSkills = skills.stream()\n    .flatMap(Collection::stream) // Flattens each sub-list\n    .collect(Collectors.toList());\n\nSystem.out.println(flatSkills);\n// Output: [Java, Spring, Kafka, Docker, AWS, Kubernetes]",
          explanation: "`flatMap(Collection::stream)` turns each inner `List<String>` into its elements so `collect(Collectors.toList())` produces one flat `List<String>`."
        },
        tradeoffs: "• **Advantages:** Concise, lazy, and easy to chain with `.distinct()` or `.sorted()` afterward.\n• **Pitfalls:** If any inner list element in the outer list is `null`, calling `Collection::stream` throws `NullPointerException`—add `.filter(Objects::nonNull)` before `.flatMap(...)` when inner lists may be null.",
        followUpQuestions: [
          {
            "question": "How do you flatten an array of arrays (e.g. String[][])?",
            "answer": "Use `Arrays.stream(array).flatMap(Arrays::stream).toArray(String[]::new)`."
          },
          {
            "question": "When might Java 16's mapMulti() be preferable to flatMap()?",
            "answer": "When each outer item maps to 0 or 1 element (or a tiny collection) inside a performance-critical loop, `mapMulti((item, consumer) -> ...)` pushes items directly downstream without creating a new `Stream` wrapper object for every element."
          }
        ],
        usedInProduction: "Order-management and search services use `flatMap()` to extract all line items across a user's orders or collect all unique permission tags across multiple user roles.",
        importantTakeaways: [
          "Use `.flatMap(Collection::stream)` to turn `List<List<T>>` into a single `List<T>`.",
          "Guard against `null` inner lists with `.filter(Objects::nonNull)` before `flatMap`.",
          "For `String[][]`, use `Arrays.stream(arr).flatMap(Arrays::stream)`."
        ],
        relatedTopics: ["flatMap", "Collection::stream", "Nested Collections"]
      }
    },
    {
      id: "j8-code-9",
      question: "How do you find the highest paid employee in each department using groupingBy and maxBy?",
      difficulty: "Hard",
      frequency: 5,
      lastVerified: "2026-10-09",
      answer: {
        quickAnswer: "Use `Collectors.groupingBy(Employee::getDept, Collectors.collectingAndThen(Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary)), Optional::get))` to group by department and unwrap each department's top earner.",
        mentalModel: "Imagine sending employees into separate rooms by department (`groupingBy`), having each room pick its highest earner (`maxBy`), and opening the winner's envelope (`collectingAndThen(..., Optional::get)`) so you get the `Employee` directly.",
        whatItIs: "This pipeline combines a classifier with a two-stage downstream collector:\n\n1. **Group by department**: `Collectors.groupingBy(Employee::getDept, ...)` buckets employees by department name.\n2. **Find maximum per bucket**: `Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary))` keeps only the highest-paid employee in each bucket, returning `Optional<Employee>`.\n3. **Unwrap safely**: Wrapping `maxBy` in `Collectors.collectingAndThen(..., Optional::get)` transforms `Map<String, Optional<Employee>>` into `Map<String, Employee>`. Calling `Optional::get` is safe here because `groupingBy` only creates a key when at least one employee exists in that department.\n\n**Small Trace (`[Alice(IT, 95k), Bob(IT, 110k), Carol(HR, 80k)]`):**\n• Bucket `\"IT\"`: compares `Alice (95k)` vs `Bob (110k)` -> keeps `Bob`.\n• Bucket `\"HR\"`: only `Carol (80k)` -> keeps `Carol`.\n• Unwraps both `Optional`s -> `{IT=Bob, HR=Carol}`.",
        whyItExists: "Performing SQL-style `GROUP BY` + `MAX` aggregations in memory previously required maintaining a `Map<String, Employee>` manually and comparing salaries on every `put`. Composing `groupingBy` with `maxBy` computes every group's winner in one `O(N)` scan.",
        codeDemo: {
          language: "java",
          code: "class Employee {\n    String name;\n    String dept;\n    double salary;\n    Employee(String name, String dept, double salary) {\n        this.name = name; this.dept = dept; this.salary = salary;\n    }\n    public String getDept() { return dept; }\n    public double getSalary() { return salary; }\n    public String toString() { return name + \" ($ \" + salary + \")\"; }\n}\n\nList<Employee> staff = Arrays.asList(\n    new Employee(\"Alice\", \"IT\", 95000),\n    new Employee(\"Bob\", \"IT\", 110000),\n    new Employee(\"Carol\", \"HR\", 80000),\n    new Employee(\"Dave\", \"HR\", 85000)\n);\n\n// Clean version unwrapping the Optional with collectingAndThen:\nMap<String, Employee> topEarners = staff.stream()\n    .collect(Collectors.groupingBy(\n        Employee::getDept,\n        Collectors.collectingAndThen(\n            Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary)),\n            Optional::get\n        )\n    ));\n\nSystem.out.println(topEarners);\n// Output: {IT=Bob ($ 110000.0), HR=Dave ($ 85000.0)}",
          explanation: "`collectingAndThen(maxBy(...), Optional::get)` unwraps the `Optional<Employee>` produced by `maxBy` so the resulting map holds `Employee` values directly."
        },
        tradeoffs: "• **Advantages:** Computes all group maximums in a single `O(N)` pass with `O(groups)` memory.\n• **Limitations:** `maxBy` keeps only one employee if two people tie for the exact same highest salary; also, `Collectors.toMap(Employee::getDept, Function.identity(), BinaryOperator.maxBy(...))` is an alternative if you prefer skipping `collectingAndThen`.",
        followUpQuestions: [
          {
            "question": "How do you find the second highest earner in each department?",
            "answer": "Group into `Map<String, List<Employee>>` with `groupingBy(Employee::getDept)` (or use `collectingAndThen` to sort each department list descending and return `.stream().skip(1).findFirst()`)."
          },
          {
            "question": "What does Collectors.maxBy do if two employees in the same department tie for the highest salary?",
            "answer": "`maxBy` keeps only the first matching employee it encounters (using `>` rather than `>=`). If you need all tied top earners, first find the max salary per department or group by salary into a `TreeMap` and take `lastEntry().getValue()`."
          }
        ],
        usedInProduction: "HR analytics, sales quota dashboards, and telemetry aggregators use `groupingBy` + `maxBy` to find the top-performing region, highest-latency endpoint per service, or latest record per entity ID.",
        importantTakeaways: [
          "Combine `groupingBy` with `maxBy` to compute per-group maximums in one `O(N)` pass.",
          "Wrap `maxBy` in `collectingAndThen(..., Optional::get)` to return `Map<K, V>` instead of `Map<K, Optional<V>>`.",
          "Remember `maxBy` keeps only one winner on salary ties."
        ],
        relatedTopics: ["groupingBy", "maxBy", "collectingAndThen"]
      }
    },
    {
      id: "j8-code-10",
      question: "How do you calculate the sum and average of an employee salary list using mapToDouble, sum(), and average()?",
      difficulty: "Easy",
      frequency: 4,
      lastVerified: "2026-10-10",
      answer: {
        quickAnswer: "Convert the stream to a primitive `DoubleStream` with `.mapToDouble(Employee::getSalary)`, then call `.sum()` for the total or `.average().orElse(0.0)` for the mean—or use `summarizingDouble` to get all stats in one pass.",
        mentalModel: "Imagine feeding salary numbers straight into a hardware calculator (`DoubleStream`) instead of wrapping every number in a paper envelope (`Double` object) before adding them.",
        whatItIs: "Using `mapToDouble()` avoids creating boxed `Double` objects and unlocks direct numeric terminal operations:\n\n1. **`.mapToDouble(Employee::getSalary)`**: Produces a primitive `DoubleStream`.\n2. **`.sum()`**: Returns a primitive `double` (`0.0` if the stream is empty).\n3. **`.average()`**: Returns an `OptionalDouble` because the average of zero elements (`0 / 0`) is undefined—unwrap safely with `.orElse(0.0)`.\n4. **`Collectors.summarizingDouble(...)`**: Computes `count`, `sum`, `min`, `average`, and `max` in a single pass.\n\n**Small Trace (`[90_000, 110_000, 70_000]`):**\n• `.mapToDouble(Employee::getSalary)` extracts raw doubles `90000.0, 110000.0, 70000.0`.\n• `.sum()` -> `270000.0`; `.average().orElse(0.0)` -> `90000.0`.",
        whyItExists: "Summing and averaging collections with `Stream.reduce()` forces repeated `Double` boxing and unboxing, and dividing by `list.size()` manually risks division-by-zero bugs on empty lists. Primitive streams solve both cleanly.",
        codeDemo: {
          language: "java",
          code: "List<Employee> employees = Arrays.asList(\n    new Employee(\"Alice\", \"IT\", 90000),\n    new Employee(\"Bob\", \"IT\", 110000),\n    new Employee(\"Charlie\", \"HR\", 70000)\n);\n\n// 1. Total salary sum:\ndouble totalSalary = employees.stream()\n    .mapToDouble(Employee::getSalary)\n    .sum();\nSystem.out.println(\"Total: $\" + totalSalary); // $270,000.0\n\n// 2. Average salary:\ndouble avgSalary = employees.stream()\n    .mapToDouble(Employee::getSalary)\n    .average()\n    .orElse(0.0);\nSystem.out.println(\"Average: $\" + avgSalary); // $90,000.0\n\n// 3. Or compute everything in a single pass:\nDoubleSummaryStatistics stats = employees.stream()\n    .collect(Collectors.summarizingDouble(Employee::getSalary));\nSystem.out.println(\"Count: \" + stats.getCount() + \", Max: \" + stats.getMax());",
          explanation: "`mapToDouble()` computes `sum()` and `average()` without boxing, while `Collectors.summarizingDouble()` gathers count, sum, min, average, and max in one pass."
        },
        tradeoffs: "• **Advantages:** Zero `Double` wrapper allocations and built-in empty-stream safety via `OptionalDouble`.\n• **Pitfalls:** Binary floating-point `double` arithmetic can introduce tiny rounding errors in currency; for exact financial accounting, use `BigDecimal` with `reduce(BigDecimal.ZERO, BigDecimal::add)`.",
        followUpQuestions: [
          {
            "question": "Why does average() return OptionalDouble while sum() returns double?",
            "answer": "The sum of zero numbers is cleanly `0.0`, whereas the average of zero numbers (`0 / 0`) is mathematically undefined—so `OptionalDouble` forces you to pick a fallback like `.orElse(0.0)`."
          },
          {
            "question": "What do sum() and average() return when called on an empty list?",
            "answer": "`.sum()` returns `0.0` directly, while `.average()` returns `OptionalDouble.empty()`, which unwraps to `0.0` when you chain `.orElse(0.0)`."
          }
        ],
        usedInProduction: "Payroll summaries, invoice totals, and real-time SLA latency metrics (min/avg/max) use primitive streams and `DoubleSummaryStatistics` to compute rollups in one pass.",
        importantTakeaways: [
          "Use `.mapToDouble()` to avoid boxing `Double` objects during numeric aggregations.",
          "`.sum()` returns `double` (`0.0` if empty); `.average()` returns `OptionalDouble`.",
          "Use `Collectors.summarizingDouble()` when you need sum, average, min, max, and count together—and `BigDecimal` for exact money."
        ],
        relatedTopics: ["DoubleStream", "summaryStatistics", "OptionalDouble"]
      }
    },
    {
      id: "j8-code-11",
      question: "How do you merge two unsorted integer arrays into a single sorted array without duplicates?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-10-11",
      answer: {
        quickAnswer: "Concatenate both arrays as primitive streams with `IntStream.concat(Arrays.stream(arr1), Arrays.stream(arr2))`, then chain `.distinct().sorted().toArray()` to deduplicate, sort, and return an `int[]`.",
        mentalModel: "Imagine pouring two unsorted bags of numbered balls onto one conveyor belt (`IntStream.concat`), tossing out duplicates (`distinct`), lining the rest up in order (`sorted`), and packing them into a single box (`toArray`).",
        whatItIs: "Using `IntStream` keeps every element as a raw primitive `int` from start to finish:\n\n1. **`IntStream.concat(s1, s2)`**: Lazily appends the second stream right after the first without allocating a combined intermediate list.\n2. **`.distinct()`**: Drops duplicate numbers before sorting.\n3. **`.sorted()`**: Sorts the remaining unique primitives in ascending order.\n4. **`.toArray()`**: Materializes a primitive `int[]` directly.\n\n**Small Trace (`[7, 2, 5]` + `[5, 8, 2]`):**\n• `IntStream.concat` streams `7, 2, 5, 5, 8, 2`.\n• `distinct()` keeps `7, 2, 5, 8`.\n• `sorted()` orders them to `2, 5, 7, 8` -> returns `int[] {2, 5, 7, 8}`.",
        whyItExists: "Merging IDs or numeric results from two separate sources without duplicates previously required building a `TreeSet<Integer>` with manual loops and converting `Integer[]` back to `int[]`. `IntStream.concat` avoids all boxing and loop boilerplate.",
        codeDemo: {
          language: "java",
          code: "int[] arr1 = {7, 2, 9, 1, 5};\nint[] arr2 = {5, 8, 2, 4, 10};\n\nint[] mergedSortedUnique = IntStream.concat(\n        Arrays.stream(arr1),\n        Arrays.stream(arr2)\n    )\n    .distinct()\n    .sorted()\n    .toArray();\n\nSystem.out.println(Arrays.toString(mergedSortedUnique));\n// Output: [1, 2, 4, 5, 7, 8, 9, 10]",
          explanation: "All steps run on primitive `int` values inside `IntStream`, avoiding `Integer` boxing while deduplicating and sorting in one fluent pipeline."
        },
        tradeoffs: "• **Advantages:** Concise, zero-boxing primitive pipeline returning `int[]` directly.\n• **Limitations:** Runs in `O((N + M) log(N + M))` time; if both input arrays are already sorted, a manual two-pointer merge runs faster in `O(N + M)` time.",
        followUpQuestions: [
          {
            "question": "How do you merge two Object arrays (e.g. String[])?",
            "answer": "Use `Stream.concat(Arrays.stream(a1), Arrays.stream(a2)).distinct().sorted().toArray(String[]::new)`."
          },
          {
            "question": "Does it matter whether you call .distinct() before .sorted() or after?",
            "answer": "Both give the same result, but calling `.distinct()` before `.sorted()` removes duplicates upfront so `sorted()` has fewer elements to sort when inputs contain many repeats."
          }
        ],
        usedInProduction: "Search and caching layers merge sorted or unsorted ID lists from multiple shards or local/remote caches using stream concatenation and deduplication.",
        importantTakeaways: [
          "Use `IntStream.concat(Arrays.stream(a), Arrays.stream(b)).distinct().sorted().toArray()` for primitive `int[]`.",
          "Place `.distinct()` before `.sorted()` to shrink the array being sorted.",
          "If both arrays are already sorted, a two-pointer merge avoids the `log(N + M)` sort cost."
        ],
        relatedTopics: ["IntStream.concat", "distinct", "sorted"]
      }
    },
    {
      id: "j8-code-12",
      question: "How do you check if two Strings are anagrams using Java 8 Streams?",
      difficulty: "Medium",
      frequency: 4,
      lastVerified: "2026-10-12",
      answer: {
        quickAnswer: "Verify both strings have the same length, sort each string's character stream via `.chars().sorted()`, collect them back into strings, and compare with `.equals()`—or compare character frequency maps in `O(N)` time.",
        mentalModel: "Imagine taking two words made of letter tiles, arranging both sets of tiles alphabetically from A to Z, and checking whether the two sorted rows match letter for letter.",
        whatItIs: "Two strings are anagrams if they contain the exact same characters with the exact same frequencies:\n\n1. **Length guard**: If either string is `null` or `s1.length() != s2.length()`, return `false` immediately.\n2. **Sort-and-compare approach (`O(N log N)`)**: Stream `s.chars().sorted()`, rebuild a normalized `String` using `StringBuilder::appendCodePoint`, and check `sorted1.equals(sorted2)`.\n3. **Frequency-map approach (`O(N)`)**: Build `Map<Integer, Long>` frequency maps with `codePoints().boxed().collect(groupingBy(identity(), counting()))` and compare `map1.equals(map2)`.\n\n**Small Trace (`\"listen\"` vs `\"silent\"`):**\n• `\"listen\"` sorted -> `\"eilnst\"`.\n• `\"silent\"` sorted -> `\"eilnst\"`.\n• `\"eilnst\".equals(\"eilnst\")` -> `true`.",
        whyItExists: "Detecting reordered strings or scrambled tokens comes up in text normalization, puzzle/word-game engines, and fuzzy duplicate matching.",
        codeDemo: {
          language: "java",
          code: "public static boolean isAnagram(String s1, String s2) {\n    if (s1 == null || s2 == null || s1.length() != s2.length()) return false;\n\n    // Method: Sort characters and compare\n    String sorted1 = s1.chars()\n        .sorted()\n        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)\n        .toString();\n\n    String sorted2 = s2.chars()\n        .sorted()\n        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)\n        .toString();\n\n    return sorted1.equals(sorted2);\n}\n\n// Test:\nSystem.out.println(isAnagram(\"listen\", \"silent\")); // true\nSystem.out.println(isAnagram(\"triangle\", \"integral\")); // true\nSystem.out.println(isAnagram(\"apple\", \"pale\")); // false",
          explanation: "The 3-argument `collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)` converts the sorted `IntStream` of character codes back into a `String` for `.equals()`."
        },
        tradeoffs: "• **Advantages:** Concise and works on any Unicode characters without hardcoding a 26-letter ASCII array.\n• **Limitations:** Sorting takes `O(N log N)` time; for long strings, comparing frequency maps or an `int[26]` array for lowercase ASCII runs faster in `O(N)` time.",
        followUpQuestions: [
          {
            "question": "How can you ignore case and whitespace?",
            "answer": "Filter with `.filter(Character::isLetter)` and normalize with `.map(Character::toLowerCase)` before sorting—and move the length check after normalization if whitespace differs."
          },
          {
            "question": "Can you solve the anagram check in O(N) time instead of O(N log N) using Streams?",
            "answer": "Yes. Collect both strings into character frequency maps (`codePoints().boxed().collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))`) and return `map1.equals(map2)` in `O(N)` time."
          }
        ],
        usedInProduction: "Spell-checkers, word-game validators, and text-deduplication utilities use normalized character signatures or frequency maps to group reordered variants.",
        importantTakeaways: [
          "Fail fast when either string is `null` or lengths differ (after normalization).",
          "Sorting `chars()` takes `O(N log N)` time; comparing frequency maps takes `O(N)` time.",
          "Use `StringBuilder::appendCodePoint` to rebuild a `String` from an `IntStream`."
        ],
        relatedTopics: ["IntStream", "appendCodePoint", "String Sorting"]
      }
    },
    {
      id: "j8-code-13",
      question: "How do you find common elements between two lists or arrays using Streams?",
      difficulty: "Easy",
      frequency: 4,
      lastVerified: "2026-10-13",
      answer: {
        quickAnswer: "Load one list into a `HashSet` for `O(1)` membership checks, then stream the other list and filter with `set::contains` to find common elements in `O(N + M)` total time.",
        mentalModel: "Imagine comparing two guest lists: instead of scanning all of List B from top to bottom for every single person on List A, put List B into an indexed phonebook (`HashSet`) first so each lookup is instant.",
        whatItIs: "Computing set intersection efficiently with Streams takes two steps:\n\n1. **Build a lookup `HashSet`**: `Set<Integer> set2 = new HashSet<>(list2);` (tip: put the smaller list into the `HashSet` to save memory).\n2. **Filter the first list**: `list1.stream().filter(set2::contains).distinct().collect(Collectors.toList())` checks each item against `set2` in `O(1)` time.\n\n**Small Trace (`list1 = [1, 3, 4, 8]`, `list2 = [3, 4, 7]`):**\n• `set2` holds `{3, 4, 7}`.\n• `1` -> `set2.contains(1)` is `false` (drop); `3` -> `true` (keep); `4` -> `true` (keep); `8` -> `false` (drop). Output: `[3, 4]`.",
        whyItExists: "Using `list2::contains` inside a stream filter looks innocent on 10 elements, but turns into an `O(N * M)` performance outage on 100,000 elements. Wrapping the lookup collection in a `HashSet` keeps intersection linear at `O(N + M)`.",
        codeDemo: {
          language: "java",
          code: "List<Integer> list1 = Arrays.asList(1, 2, 3, 4, 5, 8);\nList<Integer> list2 = Arrays.asList(3, 4, 5, 6, 7, 8);\n\n// Efficient O(N + M) intersection:\nSet<Integer> set2 = new HashSet<>(list2); // O(1) lookup set\n\nList<Integer> commonElements = list1.stream()\n    .filter(set2::contains) // O(1) lookup per item!\n    .collect(Collectors.toList());\n\nSystem.out.println(\"Common: \" + commonElements); // [3, 4, 5, 8]",
          explanation: "Converting `list2` into `set2` makes each `set2::contains` check `O(1)` instead of `O(M)`, giving `O(N + M)` overall complexity."
        },
        tradeoffs: "• **Advantages:** Non-mutating, preserves `list1`'s order, and runs in `O(N + M)` time.\n• **Limitations:** Allocates `O(M)` extra heap for the `HashSet` (convert the smaller list to minimize memory), and add `.distinct()` if `list1` itself can contain duplicates you only want once.",
        followUpQuestions: [
          {
            "question": "How does this compare with list1.retainAll(list2)?",
            "answer": "`retainAll` mutates `list1` in place (and still runs slowly unless `list2` is a `Set`), whereas the Stream approach leaves both input lists untouched and returns a new result."
          },
          {
            "question": "What happens if someone writes .filter(list2::contains) directly without a HashSet?",
            "answer": "`List.contains()` performs a linear scan `O(M)` on every element of `list1`, degrading total time to `O(N * M)`. For two 100,000-item lists, that turns a few milliseconds into a multi-second CPU stall."
          }
        ],
        usedInProduction: "Recommendation engines and access-control checks intersect user permissions with required roles, or match mutual contacts and overlapping product IDs across datasets.",
        importantTakeaways: [
          "Always convert the lookup list to a `HashSet` before filtering with `set::contains` (`O(N + M)` vs `O(N * M)`).",
          "Convert the smaller collection into the `HashSet` to minimize memory overhead.",
          "Add `.distinct()` if duplicates in the streamed list should appear only once in the intersection."
        ],
        relatedTopics: ["HashSet.contains", "Time Complexity", "Set Intersection"]
      }
    },
    {
      id: "j8-code-14",
      question: "How do you join a list of strings with delimiter, prefix, and suffix using Collectors.joining?",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-10-14",
      answer: {
        quickAnswer: "Use `stream.collect(Collectors.joining(delimiter, prefix, suffix))` to concatenate strings cleanly with separators between items and opening/closing wrappers—without ever leaving a trailing comma.",
        mentalModel: "Imagine stringing beads onto a bracelet: `prefix` is the starting clasp, `delimiter` is the spacer placed strictly between beads, and `suffix` is the closing clasp.",
        whatItIs: "`Collectors.joining` wraps Java 8's `StringJoiner` behind three convenient overloads:\n\n1. **`Collectors.joining()`**: Concatenates strings back-to-back with no separator.\n2. **`Collectors.joining(delimiter)`**: Places `delimiter` only between elements (never after the last one).\n3. **`Collectors.joining(delimiter, prefix, suffix)`**: Wraps the joined text in `prefix` and `suffix`.\n\n**Small Trace (`[\"AuthService\", \"OrderService\"]` with `\", \"`, `\"[\"`, `\"]\"`):**\nStarts with `\"[\"` -> adds `\"AuthService\"` -> adds `\", \"` + `\"OrderService\"` -> closes with `\"]\"` -> `\"[AuthService, OrderService]\"`.",
        whyItExists: "Formatting lists into CSV lines, JSON arrays, or SQL `IN (...)` clauses manually with `StringBuilder` required error-prone `if (i > 0) sb.append(\", \")` checks to avoid ugly trailing commas. `Collectors.joining` handles boundaries automatically.",
        codeDemo: {
          language: "java",
          code: "List<String> microservices = Arrays.asList(\"AuthService\", \"OrderService\", \"PaymentService\");\n\n// Joining with delimiter, prefix, and suffix:\nString formattedList = microservices.stream()\n    .collect(Collectors.joining(\", \", \"Services: [\", \"]\"));\n\nSystem.out.println(formattedList);\n// Output: Services: [AuthService, OrderService, PaymentService]\n\n// Simple comma delimiter:\nString csv = microservices.stream().collect(Collectors.joining(\",\"));\nSystem.out.println(csv); // AuthService,OrderService,PaymentService",
          explanation: "`Collectors.joining(\", \", \"Services: [\", \"]\")` inserts `\", \"` only between elements and wraps the result in `\"Services: [\"` and `\"]\"`."
        },
        tradeoffs: "• **Advantages:** Eliminates off-by-one trailing delimiter bugs and integrates directly with `map()` or `filter()` inside a Stream.\n• **Limitations:** Only accepts `Stream<CharSequence>` (so non-string objects require `.map(Object::toString)` first); for a plain `List<String>` with no transformations or prefix/suffix, `String.join(\", \", list)` is even simpler.",
        followUpQuestions: [
          {
            "question": "What does Collectors.joining() return if the stream is empty?",
            "answer": "With the 3-argument overload, it returns `prefix + suffix` (for example, `\"[]\"`); with the no-arg or delimiter-only overload, it returns an empty string `\"\"`."
          },
          {
            "question": "What happens if an element in the stream is null when calling Collectors.joining()?",
            "answer": "`StringJoiner` (which powers `Collectors.joining`) converts `null` to the literal string `\"null\"` via `String.valueOf()`. Filter with `.filter(Objects::nonNull)` beforehand if nulls should be omitted."
          }
        ],
        usedInProduction: "Export generators and query builders use `Collectors.joining` to format CSV rows, log summaries, and parameterized SQL `IN (?, ?, ?)` placeholders.",
        importantTakeaways: [
          "Use `Collectors.joining(delimiter, prefix, suffix)` to avoid trailing-comma `StringBuilder` boilerplate.",
          "An empty stream yields `prefix + suffix` (no delimiters inside).",
          "Map non-string items with `.map(String::valueOf)` and filter nulls first if needed."
        ],
        relatedTopics: ["StringJoiner", "String.join", "Formatting"]
      }
    },
    {
      id: "j8-code-15",
      question: "Coding: Find unique characters in a string and return them sorted",
      difficulty: "Easy",
      frequency: 5,
      lastVerified: "2026-10-30",
      answer: {
        quickAnswer: "Stream the string's characters with `str.chars()`, deduplicate using `.distinct()`, sort with `.sorted()`, convert code points back to characters, and collect with `Collectors.joining()` or `Collectors.toList()`.",
        mentalModel: "Imagine dumping all the letter tiles from a word onto a table, removing any duplicate letters (`distinct`), arranging the remaining tiles alphabetically (`sorted`), and reading the final sequence.",
        whatItIs: "This pipeline combines primitive stream operations with stateful deduplication and sorting:\n\n1. **`str.chars()`**: Produces an `IntStream` of integer character codes.\n2. **`.distinct()`**: Keeps only the first occurrence of each character code.\n3. **`.sorted()`**: Orders the unique character codes in ascending ASCII/Unicode order.\n4. **`.mapToObj(...)`**: Converts each `int` back to a single-character `String` (for joining) or a `Character` (for a `List<Character>`).\n5. **`.collect(...)`**: Joins into a `String` via `Collectors.joining()` or collects into a `List<Character>`.\n\n**Small Trace (`\"banana\"`):**\n• `chars()` -> `'b', 'a', 'n', 'a', 'n', 'a'`.\n• `distinct()` -> `'b', 'a', 'n'`.\n• `sorted()` -> `'a', 'b', 'n'`.\n• `Collectors.joining()` -> `\"abn\"`.",
        whyItExists: "Normalizing a word or character set into a canonical sorted-unique signature is a clean building block for search indexing, anagram keys, and password character-set checks.",
        codeDemo: {
          language: "java",
          code: "import java.util.List;\nimport java.util.stream.Collectors;\n\npublic class UniqueSortedChars {\n    public static void main(String[] args) {\n        String input = \"engineering\";\n\n        // Approach 1: Return as sorted String\n        String sortedUniqueStr = input.chars()\n            .distinct()                           // Keep unique chars: e, n, g, i, r\n            .sorted()                             // Sort alphabetically: e, g, i, n, r\n            .mapToObj(c -> String.valueOf((char) c))\n            .collect(Collectors.joining());\n\n        System.out.println(\"Sorted Unique String: \" + sortedUniqueStr); // \"eginr\"\n\n        // Approach 2: Return as List<Character>\n        List<Character> sortedCharList = input.chars()\n            .distinct()\n            .sorted()\n            .mapToObj(c -> (char) c)\n            .collect(Collectors.toList());\n\n        System.out.println(\"Sorted Unique List: \" + sortedCharList); // [e, g, i, n, r]\n    }\n}",
          explanation: "Performing `.distinct()` and `.sorted()` while still in `IntStream` avoids boxing until the final conversion to `String` or `Character`."
        },
        tradeoffs: "• **Advantages:** Runs in `O(N + K log K)` time (where `K` is unique character count) and avoids boxing during `distinct()` and `sorted()`.\n• **Limitations:** `IntStream.sorted()` only sorts ascending; for descending order or case-insensitive sorting, box to `Character` before calling `.sorted(Comparator)`.",
        followUpQuestions: [
          {
            question: "How would you return unique characters sorted in descending order?",
            answer: "Because `IntStream.sorted()` only supports natural ascending order, convert to objects first with `.mapToObj(c -> (char) c)` and then call `.sorted(Comparator.reverseOrder())`."
          },
          {
            question: "What if the input contains uppercase and lowercase letters and you want case-insensitive unique sorting?",
            answer: "Normalize case upfront (`str.toLowerCase().chars()`) if you want `'A'` and `'a'` treated as the same character, or box first and sort with `Comparator.comparingInt(Character::toLowerCase)` if original casing must be preserved."
          }
        ],
        usedInProduction: "Search query normalizers, password complexity validators, and string-hashing canonicalizers use sorted unique character sets to index and validate inputs.",
        importantTakeaways: [
          "Run `.distinct().sorted()` on `IntStream` before `.mapToObj(...)` to minimize object boxing.",
          "Collect with `Collectors.joining()` for a `String` or `Collectors.toList()` for a `List<Character>`.",
          "Box to `Stream<Character>` first whenever you need `Comparator.reverseOrder()`."
        ],
        relatedTopics: ["IntStream.chars", "Stream.distinct", "Stream.sorted", "Collectors.joining"]
      }
    }
  ]
};
