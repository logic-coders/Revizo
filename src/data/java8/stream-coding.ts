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
        quickAnswer: "Use str.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(Function.identity(), Collectors.counting())).",
        mentalModel: "Like sorting physical mail into bins labeled by each letter of the alphabet, then counting how many letters landed in each bin.",
        whatItIs: "- str.chars() returns an IntStream of code points. mapToObj converts each integer into a Character object.\n\n- Collectors.groupingBy groups identical characters together using Function.identity() as the classification key, and Collectors.counting() counts how many times each character occurred.\n\n**Concrete Example Trace (`\"aab\"`):** `\"aab\".chars().mapToObj(c -> (char) c).collect(groupingBy(identity(), LinkedHashMap::new, counting()))` outputs ordered `{a=2, b=1}` cleanly.",
        whyItExists: "A standard interview test checking your ability to bridge primitive streams with boxed object collectors.",
        codeDemo: {
          language: "java",
          code: "String input = \"java stream api\";\n\nMap<Character, Long> charFrequencies = input.chars()\n    .filter(c -> !Character.isWhitespace(c)) // Exclude spaces if desired\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(\n        Function.identity(), \n        Collectors.counting()\n    ));\n\nSystem.out.println(charFrequencies);\n// Output: {p=1, a=4, r=1, s=1, t=1, e=1, v=1, i=2, j=1, m=1}",
          explanation: "Function.identity() returns the character itself as the map key; Collectors.counting() produces the count as a Long."
        },
        tradeoffs: "Boxing every char code point into a Character object allocates heap; for ultra-low latency, a primitive int[256] frequency array is faster.",
        followUpQuestions: [
          {
            "question": "How do you preserve insertion order of characters in the resulting map?",
            "answer": "Pass LinkedHashMap::new as the map factory: Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting())."
          },
          {
            "question": "Why use **`str.codePoints()`** instead of `str.chars()` cleanly for Emoji / Unicode safety?",
            "answer": "`str.chars()` chops 4-byte surrogate pairs (`😀`) into two broken invalid `char` UTF-16 halves, whereas `codePoints()` handles full Unicode emojis accurately!"
          }
        ],
        usedInProduction: "Natural language processing tokenizers, word clouds, and string analytics engines.",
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
        quickAnswer: "Filter elements using !set.add(element) to capture elements that fail insertion into a HashSet, or use Collections.frequency().",
        mentalModel: "A guest list clipboard: you try to write each guest's name on a blank sheet. If the name is already there (set.add returns false), you flag that person as an impostor/duplicate.",
        whatItIs: "- Set.add(e) returns true if the element was successfully added, and false if the element already exists in the set.\n\n- Negating this with !set.add(e) inside filter() identifies every element that appears for the second (or subsequent) time.\n\n**Concrete Trick (`Set.add() returns false!`):** Wrap `Set<Integer> seen = new HashSet<>(); list.stream().filter(x -> !seen.add(x)).collect(Collectors.toSet())` finds duplicates cleanly in ONE single **`O(N)` pass**!",
        whyItExists: "One of the most frequently asked Java 8 coding interview questions testing stateful filtering vs grouping.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(5, 13, 4, 21, 13, 27, 2, 59, 59, 34);\n\n// Method 1: Using HashSet.add (O(N) time complexity - Recommended!)\nSet<Integer> seen = new HashSet<>();\nSet<Integer> duplicates = numbers.stream()\n    .filter(n -> !seen.add(n))\n    .collect(Collectors.toSet());\nSystem.out.println(\"Duplicates: \" + duplicates); // [59, 13]\n\n// Method 2: Using groupingBy & counting (O(N) time complexity)\nSet<Integer> dupesByGrouping = numbers.stream()\n    .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))\n    .entrySet().stream()\n    .filter(entry -> entry.getValue() > 1)\n    .map(Map.Entry::getKey)\n    .collect(Collectors.toSet());",
          explanation: "Method 1 runs in a single O(N) pass and avoids intermediate Map allocations."
        },
        tradeoffs: "Avoid Collections.frequency(list, n) inside stream.filter() as it results in an atrocious O(N^2) quadratic time complexity.",
        followUpQuestions: [
          {
            "question": "Why is Collections.frequency inside filter an anti-pattern?",
            "answer": "Because frequency() iterates through the entire list for every single element, turning an O(N) problem into an O(N^2) disaster."
          },
          {
            "question": "Wait: why avoid using stateful `seen.add(x)` inside `list.parallelStream()`?",
            "answer": "A regular non-threadsafe `HashSet` breaks race-conditions under `parallelStream()`; for parallel duplicate counting cleanly use `groupingBy(identity(), counting())` filtered by `val > 1`!"
          }
        ],
        usedInProduction: "Detecting duplicate database keys in ETL pipelines, validating CSV batch uploads, and reconciling billing records.",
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
        quickAnswer: "Group characters into a LinkedHashMap with Collectors.counting() to preserve order, then stream the entrySet to find the first key with count == 1.",
        mentalModel: "Count votes in the exact order ballots were cast into an ordered ballot box (LinkedHashMap), then inspect boxes from left to right for the first box containing exactly one ballot.",
        whatItIs: "- Uses Collectors.groupingBy with LinkedHashMap::new to preserve encounter order while calculating frequencies.\n\n- Then streams entrySet().filter(e -> e.getValue() == 1L).map(Map.Entry::getKey).findFirst().\n\n**Concrete Step Trace (`\"stress\"`):** Collecting counts inside **`LinkedHashMap::new`** preserves exact character encounter order `{s=3, t=1, r=1, e=1}`, letting `.filter(e -> e.getValue() == 1).findFirst()` return **`'t'`** immediately!",
        whyItExists: "Classic technical interview problem checking your understanding of Map ordering contracts and downstream collectors.",
        codeDemo: {
          language: "java",
          code: "String input = \"swiss\";\n\nCharacter firstNonRepeated = input.chars()\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(\n        Function.identity(),\n        LinkedHashMap::new, // CRITICAL: Preserves encounter order!\n        Collectors.counting()\n    ))\n    .entrySet().stream()\n    .filter(entry -> entry.getValue() == 1L)\n    .map(Map.Entry::getKey)\n    .findFirst()\n    .orElse(null);\n\nSystem.out.println(\"First unique character: \" + firstNonRepeated); // 'w'",
          explanation: "In swiss, s appears 3 times, w appears 1 time, i appears 1 time. The first non-repeated character in encounter order is w."
        },
        tradeoffs: "Failing to pass LinkedHashMap::new will default to HashMap, which scrambles key order and produces incorrect answers.",
        followUpQuestions: [
          {
            "question": "What happens if all characters in the string are repeated?",
            "answer": "findFirst() returns Optional.empty(), which orElse(null) safely unwraps to null."
          },
          {
            "question": "Why would omitting `LinkedHashMap::new` break first-non-repeated character order?",
            "answer": "Standard `groupingBy` defaults to unordered `HashMap`, scrambling key order so `'r'` or `'e'` might return ahead of true first unique `'t'`!"
          }
        ],
        usedInProduction: "Data sanitization, cipher decoding, and compression algorithms (e.g. Run-Length Encoding).",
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
        quickAnswer: "Stream chars to Character objects, filter using a stateful HashSet (!seen.add(c)), and invoke findFirst().",
        mentalModel: "Walking through a ticket gate: you keep a list of people who walked in. The very first time someone arrives whose name is already on your list, you blow the whistle immediately.",
        whatItIs: "By filtering against !seen.add(c) and immediately calling findFirst(), short-circuiting ensures traversal terminates at the exact first recurring character without processing the rest of the string.\n\n**Concrete Short-Circuit Example (`\"abcb\"`):** Stream chars updating `seen = new HashSet<>()` cleanly -> `filter(c -> !seen.add(c)).findFirst()` short-circuits cleanly on index 3 returning **`'b'`** immediately!",
        whyItExists: "Tests short-circuiting stream evaluation combined with stateful filtering.",
        codeDemo: {
          language: "java",
          code: "String input = \"java stream api\";\nSet<Character> seen = new HashSet<>();\n\nCharacter firstRepeated = input.chars()\n    .filter(c -> !Character.isWhitespace(c))\n    .mapToObj(c -> (char) c)\n    .filter(c -> !seen.add(c)) // Returns true on first duplicate seen!\n    .findFirst()                // Short-circuits immediately!\n    .orElse(null);\n\nSystem.out.println(\"First repeated character: \" + firstRepeated); // 'a'",
          explanation: "In java stream api, j, a, v, a -> a is seen for the second time at index 3, so processing stops immediately."
        },
        tradeoffs: "Using stateful lambdas in streams should be limited to sequential streams; parallel streams could encounter race conditions in seen.add().",
        followUpQuestions: [
          {
            "question": "Can this be safely executed on a parallel stream?",
            "answer": "Not with a standard HashSet. You would need a ConcurrentHashMap.newKeySet(), but parallel execution would not guarantee finding the first repeated character in encounter order."
          },
          {
            "question": "Does checking `!seen.add(c)` work on `Stream` if the input string is 10M characters long with duplicate at index 2?",
            "answer": "YES! Because `.findFirst()` is a **short-circuiting terminal op**, Streams evaluate strictly elements `0, 1, 2, 3` (`O(1)` time!) and halt immediately without reading remaining 9.9M characters!"
          }
        ],
        usedInProduction: "Input verification, packet checksum validation, and duplicate token scanning.",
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
        quickAnswer: "Use list.stream().distinct().sorted(Comparator.reverseOrder()).skip(N - 1).findFirst().",
        mentalModel: "Lining up runners on a podium: first remove duplicate identical times (distinct), rank runners from fastest to slowest (sorted reverse), step past the gold medalist (skip(1)), and hand the silver medal to the next person (findFirst).",
        whatItIs: "• **`distinct()`**: Deduplicates identical max elements so repeated numbers don't claim both 1st and 2nd place.\n\n• **`sorted(Comparator.reverseOrder())`**: Orders numbers from highest to lowest.\n\n• **`skip(1)` -> `findFirst()`**: Skips the absolute maximum and picks the second highest.\n\n**Concrete Bug Fix (`Duplicates [90, 90, 80]`):** Skipping `.distinct()` before `.sorted(reverseOrder()).skip(1)` returns `90` falsely instead of `80`! Always apply **`.distinct()`** before `.skip(n - 1)`.",
        whyItExists: "One of the top 3 most requested coding questions in Java interviews across Indian and Global MNCs.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(10, 45, 90, 23, 90, 67, 85);\n\nInteger secondHighest = numbers.stream()\n    .distinct()                     // Drop duplicate 90s!\n    .sorted(Comparator.reverseOrder()) // Descending: 90, 85, 67, 45, 23, 10\n    .skip(1)                        // Skip 90\n    .findFirst()                    // Pick 85\n    .orElseThrow(() -> new IllegalArgumentException(\"List has fewer than 2 distinct elements\"));\n\nSystem.out.println(\"Second highest: \" + secondHighest); // 85",
          explanation: "Without distinct(), having two 90s would cause 90 to be mistakenly returned as the second highest."
        },
        tradeoffs: "sorted() takes O(N log N) time; for huge datasets of 100M items, a single O(N) pass tracking max and secondMax in variables is more optimal.",
        followUpQuestions: [
          {
            "question": "How would you find the 3rd lowest number using this pattern?",
            "answer": "numbers.stream().distinct().sorted().skip(2).findFirst()."
          },
          {
            "question": "What is the time complexity of `stream.sorted().skip(1).findFirst()` vs tracking top-2 in `O(N)` loop?",
            "answer": "Full sorting takes **`O(N log N)`** allocating an internal array; tracking two variables `(max1, max2)` or bounded min-heap of size `K` executes cleanly in **`O(N)`** / `O(N log K)` time with zero sorting memory!"
          }
        ],
        usedInProduction: "Leaderboards, benchmark rankings, and percentile threshold computations.",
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
        quickAnswer: "Use list.stream().collect(Collectors.partitioningBy(n -> n % 2 == 0)), which partitions elements into a Map<Boolean, List<T>>.",
        mentalModel: "Sorting socks into two baskets: Clean (true) and Dirty (false). You only ever have two baskets.",
        whatItIs: "- `Collectors.partitioningBy(Predicate)` is a specialized form of `groupingBy` where the map key is strictly a `Boolean` (`true` / `false`).\n\n- Unlike `groupingBy`, it guarantees **both** `true` and `false` keys always exist in the returned `Map`, even when one partition has zero matching elements.\n\n- **Concrete Output (`[1, 2, 3, 4]`)**: Returns `Map<Boolean, List<Integer>>` cleanly with exact keys `{false=[1, 3], true=[2, 4]}` in one single `O(n)` pass!",
        whyItExists: "High performance binary splitting without having to filter the list twice.",
        codeDemo: {
          language: "java",
          code: "List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);\n\nMap<Boolean, List<Integer>> oddEven = numbers.stream()\n    .collect(Collectors.partitioningBy(n -> n % 2 == 0));\n\nList<Integer> evens = oddEven.get(true);  // [2, 4, 6, 8, 10]\nList<Integer> odds  = oddEven.get(false); // [1, 3, 5, 7, 9]\n\nSystem.out.println(\"Evens: \" + evens);\nSystem.out.println(\"Odds: \" + odds);",
          explanation: "partitioningBy evaluates the predicate once per element and routes it into true or false buckets."
        },
        tradeoffs: "If you need 3 or more partitions, you must use groupingBy instead of partitioningBy.",
        followUpQuestions: [
          {
            "question": "Can partitioningBy take a downstream collector?",
            "answer": "Yes, e.g. Collectors.partitioningBy(n -> n % 2 == 0, Collectors.counting()) to count even vs odd numbers."
          },
          {
            "question": "How can you also count or sum inside each boolean partition simultaneously without keeping raw lists?",
            "answer": "Pass a downstream collector as 2nd arg: `Collectors.partitioningBy(n -> n % 2 == 0, Collectors.summingInt(Integer::intValue))` returning `{true: 6, false: 4}` directly!"
          }
        ],
        usedInProduction: "Separating successful vs failed batch transaction records, or active vs inactive customer accounts.",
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
        quickAnswer: "Stream map.entrySet(), sort using Map.Entry.comparingByValue(), and collect into a LinkedHashMap to preserve the sorted order.",
        mentalModel: "Take items off the shelves, arrange them on a table strictly by price tag, and reload them into an ordered display rack (LinkedHashMap) so the order never shifts.",
        whatItIs: "Standard HashMaps do not preserve order. To sort by value:\n\n1. Stream entrySet().\n\n2. Sort with Map.Entry.comparingByValue().\n\n3. Collect into LinkedHashMap via Collectors.toMap(Entry::getKey, Entry::getValue, (e1, e2) -> e1, LinkedHashMap::new).\n\n**Concrete Order Retention Example:** Sorting `map.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed())` MUST collect into **`LinkedHashMap::new`**—if collected into default `HashMap`, all sorting work vanishes instantly!",
        whyItExists: "One of the most requested live-coding interview challenges for senior Java developers.",
        codeDemo: {
          language: "java",
          code: "Map<String, Integer> wordCounts = new HashMap<>();\nwordCounts.put(\"Java\", 50);\nwordCounts.put(\"Python\", 80);\nwordCounts.put(\"Rust\", 65);\nwordCounts.put(\"Go\", 40);\n\nMap<String, Integer> sortedByValue = wordCounts.entrySet().stream()\n    .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder())) // Descending\n    .collect(Collectors.toMap(\n        Map.Entry::getKey,\n        Map.Entry::getValue,\n        (oldVal, newVal) -> oldVal,\n        LinkedHashMap::new // CRITICAL: Preserves sorted order!\n    ));\n\nSystem.out.println(sortedByValue);\n// Output: {Python=80, Rust=65, Java=50, Go=40}",
          explanation: "LinkedHashMap::new is mandatory; without it, Collectors.toMap instantiates a regular HashMap, destroying the sort order."
        },
        tradeoffs: "Forgetting the merge function (oldVal, newVal) -> oldVal will prevent specifying the LinkedHashMap factory.",
        followUpQuestions: [
          {
            "question": "How do you sort by key instead of value?",
            "answer": "Use Map.Entry.comparingByKey() instead of comparingByValue()."
          },
          {
            "question": "How do you break ties alphabetically by key when two map values are equal cleanly?",
            "answer": "Chain `Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey())`!"
          }
        ],
        usedInProduction: "Ranking top searched keywords, sorting products by sales volume, and displaying leaderboards.",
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
        quickAnswer: "Use nestedList.stream().flatMap(List::stream).collect(Collectors.toList()).",
        mentalModel: "Opening three boxes containing letters and dumping all letters into one continuous bag.",
        whatItIs: "- `flatMap` applies a 1-to-N mapper function converting each inner container (`List<T>`, `Optional<T>`, or `String[]`) into a nested `Stream<T>`, then lazily flattens all inner streams into one contiguous `Stream<T>`.\n\n- **Concrete Example (`List<List<String>>`)**: Calling `nested.stream().flatMap(Collection::stream).toList()` turns `[[\"a\", \"b\"], [\"c\"]]` cleanly into flat `[\"a\", \"b\", \"c\"]` in a single lazy pipeline.",
        whyItExists: "Standard flattening problem encountered when consolidating data across groups, nested JSON, or multi-department lists.",
        codeDemo: {
          language: "java",
          code: "List<List<String>> skills = Arrays.asList(\n    Arrays.asList(\"Java\", \"Spring\"),\n    Arrays.asList(\"Kafka\", \"Docker\"),\n    Arrays.asList(\"AWS\", \"Kubernetes\")\n);\n\nList<String> flatSkills = skills.stream()\n    .flatMap(Collection::stream) // Flattens each sub-list\n    .collect(Collectors.toList());\n\nSystem.out.println(flatSkills);\n// Output: [Java, Spring, Kafka, Docker, AWS, Kubernetes]",
          explanation: "flatMap replaces nested loops with a clean, single-pass pipeline."
        },
        tradeoffs: "If inner lists contain nulls, add .filter(Objects::nonNull) before flatMap.",
        followUpQuestions: [
          {
            "question": "How do you flatten an array of arrays (e.g. String[][])?",
            "answer": "Arrays.stream(array).flatMap(Arrays::stream).toArray(String[]::new)."
          },
          {
            "question": "How do Java 16's **`mapMulti()`** (`consumer.accept`) beat `flatMap()` cleanly when flattening tiny optional/0-or-1 subsets?",
            "answer": "`flatMap()` allocates a fresh tiny wrapper `Stream` object per input element; `mapMulti((elem, sink) -> { if (valid) sink.accept(elem); })` avoids all intermediate stream object allocations cleanly!"
          }
        ],
        usedInProduction: "Aggregating order line-items across a customer's order history.",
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
        quickAnswer: "Use Collectors.groupingBy(Employee::getDepartment, Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary))), optionally wrapped in collectingAndThen to extract the Employee directly.",
        mentalModel: "Divide the company into department rooms. In each room, have employees compare salaries and crown the winner with the gold medal.",
        whatItIs: "Combines two levels of collectors: the primary classifier groups employees by department, and the downstream collector uses Collectors.maxBy with a salary comparator to find the maximum in each department.\n\n**Concrete Example (`Top Earner Per Dept`):** `collect(groupingBy(Emp::dept, collectingAndThen(maxBy(comparing(Emp::salary)), Optional::orElseThrow)))` computes every department's winner in ONE single scan!",
        whyItExists: "The most classic SQL-like GROUP BY department, MAX(salary) coding question asked by interviewers.",
        codeDemo: {
          language: "java",
          code: "class Employee {\n    String name;\n    String dept;\n    double salary;\n    Employee(String name, String dept, double salary) {\n        this.name = name; this.dept = dept; this.salary = salary;\n    }\n    public String getDept() { return dept; }\n    public double getSalary() { return salary; }\n    public String toString() { return name + \" ($ \" + salary + \")\"; }\n}\n\nList<Employee> staff = Arrays.asList(\n    new Employee(\"Alice\", \"IT\", 95000),\n    new Employee(\"Bob\", \"IT\", 110000),\n    new Employee(\"Carol\", \"HR\", 80000),\n    new Employee(\"Dave\", \"HR\", 85000)\n);\n\n// Clean version unwrapping the Optional with collectingAndThen:\nMap<String, Employee> topEarners = staff.stream()\n    .collect(Collectors.groupingBy(\n        Employee::getDept,\n        Collectors.collectingAndThen(\n            Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary)),\n            Optional::get\n        )\n    ));\n\nSystem.out.println(topEarners);\n// Output: {IT=Bob ($ 110000.0), HR=Dave ($ 85000.0)}",
          explanation: "collectingAndThen(maxBy(...), Optional::get) cleanly unwraps the Optional so the map value is directly Employee instead of Optional<Employee>."
        },
        tradeoffs: "Optional::get is safe here because groupingBy only invokes the collector on non-empty groups.",
        followUpQuestions: [
          {
            "question": "How do you find the second highest earner in each department?",
            "answer": "Collect into a List via groupingBy, then sort each department list descending and pick skip(1).findFirst()."
          },
          {
            "question": "Notice if TWO employees tie for highest salary in one department, what does `Collectors.maxBy` return vs SQL `DENSE_RANK()`?",
            "answer": "`maxBy` keeps ONLY the **first** encountered tie element (`arbitrary on unordered parallel streams!`); collecting into a `TreeMap` by salary groups ALL tied earners accurately cleanly."
          }
        ],
        usedInProduction: "Departmental salary budgeting, sales quota leaderboards, and regional top-performer reporting.",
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
        quickAnswer: "Use stream.mapToDouble(Employee::getSalary).sum() for total salary, and mapToDouble(Employee::getSalary).average().orElse(0.0) for average.",
        mentalModel: "Tapping into the numeric stream directly with a digital calculator rather than packaging each salary into an envelope.",
        whatItIs: "- `mapToDouble` converts an object stream into an unboxed primitive `DoubleStream`, eliminating `Double` wrapper allocations across huge collections.\n\n- Terminal `.sum()` returns a `double` directly (`0.0` if empty), whereas `.average()` returns an `OptionalDouble` so empty streams never divide by zero silently.\n\n- **Concrete Guard**: Always chain `.mapToDouble(Emp::salary).average().orElse(0.0)` cleanly on unfiltered lists.",
        whyItExists: "Avoids boxed arithmetic and computes statistical totals in O(N) time with minimal memory.",
        codeDemo: {
          language: "java",
          code: "List<Employee> employees = Arrays.asList(\n    new Employee(\"Alice\", \"IT\", 90000),\n    new Employee(\"Bob\", \"IT\", 110000),\n    new Employee(\"Charlie\", \"HR\", 70000)\n);\n\n// 1. Total salary sum:\ndouble totalSalary = employees.stream()\n    .mapToDouble(Employee::getSalary)\n    .sum();\nSystem.out.println(\"Total: $\" + totalSalary); // $270,000.0\n\n// 2. Average salary:\ndouble avgSalary = employees.stream()\n    .mapToDouble(Employee::getSalary)\n    .average()\n    .orElse(0.0);\nSystem.out.println(\"Average: $\" + avgSalary); // $90,000.0\n\n// 3. Or compute everything in a single pass:\nDoubleSummaryStatistics stats = employees.stream()\n    .collect(Collectors.summarizingDouble(Employee::getSalary));\nSystem.out.println(\"Count: \" + stats.getCount() + \", Max: \" + stats.getMax());",
          explanation: "DoubleSummaryStatistics computes count, sum, min, average, and max in a single iteration over the list."
        },
        tradeoffs: "For financial applications requiring exact penny precision, use BigDecimal instead of double to prevent floating-point rounding errors.",
        followUpQuestions: [
          {
            "question": "Why does average() return OptionalDouble while sum() returns double?",
            "answer": "If the stream is empty, sum is mathematically 0, but average is undefined (0/0 = division by zero), requiring OptionalDouble."
          },
          {
            "question": "What happens if an empty list runs `.mapToDouble(Emp::salary).sum()` vs `.average()`?",
            "answer": "`.sum()` safely returns `0.0` primitive cleanly directly (`summing zero items = 0`), whereas `.average()` returns empty **`OptionalDouble.empty()`** (`0 / 0` undefined!)."
          }
        ],
        usedInProduction: "Payroll accounting, monthly expense reports, and real-time billing aggregation.",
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
        quickAnswer: "Use IntStream.concat(Arrays.stream(arr1), Arrays.stream(arr2)).distinct().sorted().toArray().",
        mentalModel: "Dumping two buckets of numbered balls onto a conveyor belt, filtering out identical numbers, lining them up in order, and packing them into a single clean box.",
        whatItIs: "- `IntStream.concat(s1, s2)` lazily stitches two primitive `int` streams sequentially without intermediate list allocation or `Integer` boxing overhead.\n\n- Chaining `.distinct().sorted().toArray()` deduplicates, sorts in `O(n log n)` via dual-pivot Quicksort primitives, and materializes a clean `int[]`.\n\n- **Concrete Trace (`[3,1]` + `[2,3]`)**: Outputs primitive `int[] {1, 2, 3}` with zero wrapper objects allocated.",
        whyItExists: "A concise, idiomatic modern Java solution to the classic array merging problem.",
        codeDemo: {
          language: "java",
          code: "int[] arr1 = {7, 2, 9, 1, 5};\nint[] arr2 = {5, 8, 2, 4, 10};\n\nint[] mergedSortedUnique = IntStream.concat(\n        Arrays.stream(arr1),\n        Arrays.stream(arr2)\n    )\n    .distinct()\n    .sorted()\n    .toArray();\n\nSystem.out.println(Arrays.toString(mergedSortedUnique));\n// Output: [1, 2, 4, 5, 7, 8, 9, 10]",
          explanation: "All operations happen without autoboxing, keeping performance near bare-metal C speeds."
        },
        tradeoffs: "If both arrays are already sorted, a two-pointer merge runs in O(N + M); IntStream.concat().sorted() takes O((N+M) log(N+M)).",
        followUpQuestions: [
          {
            "question": "How do you merge two Object arrays (e.g. String[])?",
            "answer": "Stream.concat(Arrays.stream(a1), Arrays.stream(a2)).distinct().sorted().toArray(String[]::new)."
          },
          {
            "question": "Wait: compare calling `.distinct().sorted()` vs `.sorted().distinct()` on huge arrays.",
            "answer": "Both produce identical output (`sorted deduplicates adjacent equal values well too`), though running **`.distinct()` first** shrinks the sort buffer size upfront whenever arrays contain heavy duplicate ratios (`smaller N log N sort!`)."
          }
        ],
        usedInProduction: "Merging query results from multiple search shard partitions or caching tiers.",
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
        quickAnswer: "Normalize strings, sort their characters into joined strings via stream, and compare using equals(), or compare their character frequency maps.",
        mentalModel: "Take letters from both words, organize them alphabetically into two racks, and verify if both racks look identical.",
        whatItIs: "An anagram is a word formed by rearranging the letters of another (e.g., listen and silent). Using streams:\n\n1. **Sort approach**: s.chars().sorted().collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString().\n\n2. **Map frequency approach**: compare charCountMap1.equals(charCountMap2).\n\n**Concrete Case-Normalization Trace (`\"Listen\"` vs `\"Silent\"`):** Lowercase, drop whitespace, sort chars via `.chars().sorted()` -> compare equal string/array signatures (`O(N log N)`); for interview optimum, mention `O(N)` int[26] frequency comparison cleanly!",
        whyItExists: "A popular string manipulation question testing stream sorting, character codepoints, and collection comparisons.",
        codeDemo: {
          language: "java",
          code: "public static boolean isAnagram(String s1, String s2) {\n    if (s1 == null || s2 == null || s1.length() != s2.length()) return false;\n\n    // Method: Sort characters and compare\n    String sorted1 = s1.chars()\n        .sorted()\n        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)\n        .toString();\n\n    String sorted2 = s2.chars()\n        .sorted()\n        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)\n        .toString();\n\n    return sorted1.equals(sorted2);\n}\n\n// Test:\nSystem.out.println(isAnagram(\"listen\", \"silent\")); // true\nSystem.out.println(isAnagram(\"triangle\", \"integral\")); // true\nSystem.out.println(isAnagram(\"apple\", \"pale\")); // false",
          explanation: "collect(StringBuilder::new, appendCodePoint, append) efficiently rebuilds the sorted string."
        },
        tradeoffs: "Sorting approach takes O(N log N); counting frequencies in an int[26] array is O(N) and uses less memory for ASCII strings.",
        followUpQuestions: [
          {
            "question": "How can you ignore case and whitespace?",
            "answer": "Filter out whitespace using Character::isLetter and map to lower case with Character::toLowerCase before sorting."
          },
          {
            "question": "Can you solve the Anagram Stream problem in strictly **`O(N)` time** instead of `O(N log N)` sorting using Streams?",
            "answer": "Yes! Collect character counts via `groupingBy(Function.identity(), counting())` on both lowercased strings and check **`map1.equals(map2)`** in `O(N)` time cleanly!"
          }
        ],
        usedInProduction: "Spell checkers, linguistic text indexing, and puzzle solver algorithms.",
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
        quickAnswer: "Dump the second list into a HashSet for O(1) lookups, then filter the first list stream using set::contains.",
        mentalModel: "Two party invite lists: put list 2 into a computer database, then scan list 1 person by person to see who appears in the database.",
        whatItIs: "- Filtering list1.stream().filter(set2::contains).distinct().collect(toList()).\n\n- Using a HashSet ensures O(1) containment checks, giving an overall optimal O(N + M) time complexity.\n\n**Concrete Complexity Example:** Convert smaller list into `HashSet<T> setB = new HashSet<>(listB)` FIRST, then run `listA.stream().filter(setB::contains).distinct().toList()` (`O(N + M)` total instead of catastrophic `O(N * M)` nested `listB.contains()`!).",
        whyItExists: "Tests whether a developer understands the hidden performance trap of calling list2.contains(e) (O(N*M)) vs set2.contains(e) (O(N+M)).",
        codeDemo: {
          language: "java",
          code: "List<Integer> list1 = Arrays.asList(1, 2, 3, 4, 5, 8);\nList<Integer> list2 = Arrays.asList(3, 4, 5, 6, 7, 8);\n\n// Efficient O(N + M) intersection:\nSet<Integer> set2 = new HashSet<>(list2); // O(1) lookup set\n\nList<Integer> commonElements = list1.stream()\n    .filter(set2::contains) // O(1) lookup per item!\n    .collect(Collectors.toList());\n\nSystem.out.println(\"Common: \" + commonElements); // [3, 4, 5, 8]",
          explanation: "Filtering against set2::contains gives optimal O(N) performance."
        },
        tradeoffs: "Do NOT do filter(list2::contains) on large lists, as List.contains() does a linear search O(M), degrading to O(N * M).",
        followUpQuestions: [
          {
            "question": "How does this compare with list1.retainAll(list2)?",
            "answer": "retainAll mutates list1 in-place, whereas streams produce a new immutable result list without mutating either input."
          },
          {
            "question": "What performance disaster happens if someone accidentally filters `.filter(listB::contains)` directly without wrapping `listB` in a `HashSet`?",
            "answer": "`ArrayList.contains()` scans linearly `O(M)` on EVERY element of `listA`—turning a 10ms intersection of 100k items cleanly into a **10-second `O(N * M)` CPU stall**!"
          }
        ],
        usedInProduction: "Finding mutual social media connections, cross-referencing customer IDs across CRM databases.",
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
        quickAnswer: "Use stream.collect(Collectors.joining(\", \", \"[\", \"]\")), which handles prefixes, delimiters, and suffixes without trailing commas.",
        mentalModel: "Wrapping presents: prefix is the opening gift wrap, delimiter is the ribbon between items, suffix is the final ribbon bow.",
        whatItIs: "- Collectors.joining(delimiter, prefix, suffix) uses StringJoiner internally.\n\n- It concatenates the stream elements in encounter order with the specified delimiter between items and wraps the result with the given prefix and suffix.\n\n**Concrete JSON/SQL Trace:** `List.of(\"Alice\", \"Bob\").stream().collect(Collectors.joining(\"', '\", \"('\", \"')\") )` produces clean SQL tuple `('Alice', 'Bob')` cleanly!",
        whyItExists: "Eliminates frustrating manual StringBuilder loops that had to check if (i > 0) sb.append(\", \") to avoid trailing commas.",
        codeDemo: {
          language: "java",
          code: "List<String> microservices = Arrays.asList(\"AuthService\", \"OrderService\", \"PaymentService\");\n\n// Joining with delimiter, prefix, and suffix:\nString formattedList = microservices.stream()\n    .collect(Collectors.joining(\", \", \"Services: [\", \"]\"));\n\nSystem.out.println(formattedList);\n// Output: Services: [AuthService, OrderService, PaymentService]\n\n// Simple comma delimiter:\nString csv = microservices.stream().collect(Collectors.joining(\",\"));\nSystem.out.println(csv); // AuthService,OrderService,PaymentService",
          explanation: "Collectors.joining seamlessly formats collections without trailing commas."
        },
        tradeoffs: "For non-stream collections, String.join(\", \", collection) in Java 8 is even more concise.",
        followUpQuestions: [
          {
            "question": "What does Collectors.joining() return if the stream is empty?",
            "answer": "If prefix and suffix are specified, it returns prefix + suffix (e.g. []); otherwise an empty string."
          },
          {
            "question": "What does `Collectors.joining()` output when given a completely **empty** stream cleanly?",
            "answer": "Concatenates strictly `prefix + suffix` (`\"()\"` or `\"[]\"`) cleanly with zero delimiters!"
          }
        ],
        usedInProduction: "Constructing SQL IN (?, ?) query clauses, formatting CSV exports, and generating JSON string representations.",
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
        quickAnswer: "Convert the string to an IntStream using str.chars(), filter distinct code points via .distinct(), sort alphabetically using .sorted(), convert back to characters, and collect into a sorted String using Collectors.joining() or a List<Character>.",
        mentalModel: "Think of a Scrabble tile rack: you dump all letter tiles from a word onto the table, remove all duplicate identical letters (distinct), arrange the remaining unique letter tiles alphabetically in a neat row (sorted), and read the final word.",
        whatItIs: "- **The solution uses functional Java 8 stream primitives**: 1.\n\n- `str.chars()`: returns an `IntStream` of character code points.\n2.\n\n- `.distinct()`: stateful intermediate operation that retains only the first occurrence of each character code point, discarding duplicates in O(N) time using an internal set.\n3.\n\n- `.sorted()`: sorts code points in natural ascending numerical (ASCII / Unicode) order.\n4.\n\n- `.mapToObj(c -> String.valueOf((char) c))`: casts primitive integer code points to single-character Strings.\n5.\n\n- `.collect(Collectors.joining())`: concatenates the sorted distinct characters into a clean string without delimiters.",
        whyItExists: "A live coding test asked in product and service firm technical interviews (e.g. Publicis Sapient, Amazon) to verify understanding of primitive streams, boxing, stateful stream operations (`distinct()`, `sorted()`), and collectors.",
        codeDemo: {
          language: "java",
          code: "import java.util.List;\nimport java.util.stream.Collectors;\n\npublic class UniqueSortedChars {\n    public static void main(String[] args) {\n        String input = \"engineering\";\n\n        // Approach 1: Return as sorted String\n        String sortedUniqueStr = input.chars()\n            .distinct()                           // Keep unique chars: e, n, g, i, r\n            .sorted()                             // Sort alphabetically: e, g, i, n, r\n            .mapToObj(c -> String.valueOf((char) c))\n            .collect(Collectors.joining());\n\n        System.out.println(\"Sorted Unique String: \" + sortedUniqueStr); // \"eginr\"\n\n        // Approach 2: Return as List<Character>\n        List<Character> sortedCharList = input.chars()\n            .distinct()\n            .sorted()\n            .mapToObj(c -> (char) c)\n            .collect(Collectors.toList());\n\n        System.out.println(\"Sorted Unique List: \" + sortedCharList); // [e, g, i, n, r]\n    }\n}",
          explanation: "Approach 1 returns a consolidated String via Collectors.joining(), while Approach 2 returns a List<Character> via Collectors.toList()."
        },
        tradeoffs: "- Streams provide clean, declarative one-liners with O(N + K log K) time complexity (where N is string length and K is count of unique characters).\n\n- For ultra-tight micro-benchmarks or memory-constrained embedded environments, a boolean[256] frequency array avoids object boxing entirely.",
        followUpQuestions: [
          {
            question: "How would you return unique characters sorted in descending order?",
            answer: "Since IntStream.sorted() only supports ascending order, box the stream first using `.boxed()` or `.mapToObj(c -> (char) c)`, then apply `.sorted(Comparator.reverseOrder())`."
          },
          {
            question: "What if the input contains uppercase and lowercase letters and you want case-insensitive unique sorting?",
            answer: "Convert input to lowercase first (`str.toLowerCase().chars()`), or use a custom comparator: `.mapToObj(c -> (char) c).sorted(Character::compareToIgnoreCase)`."
          }
        ],
        usedInProduction: "Used in search query normalization, anagram detection algorithms, password policy verification, and string hashing preprocesses.",
        relatedTopics: ["IntStream.chars", "Stream.distinct", "Stream.sorted", "Collectors.joining"]
      }
    }
  ]
};
