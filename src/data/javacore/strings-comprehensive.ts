import { Category } from "@/types";

export const stringHandlingExpandedCategory: Category = {
  id: "strings-handling-comprehensive",
  title: "String Handling, Pool & Coding Scenarios",
  icon: "🔤",
  subTopics: [
    {
      id: "string-internals-pool-coding",
      title: "String Pool, Interning, Performance & Coding",
      questions: [
        {
          id: "java-str-4",
          question: "How does `String.intern()` work, and how many objects are created by `new String(\"abc\")`?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "`new String(\"abc\")` creates 1 or 2 objects: the literal `\"abc\"` goes into the String Constant Pool (if it is not already there), and `new` always creates a separate `String` object on the regular heap. Calling `.intern()` returns the single shared copy from the pool.",
            mentalModel:
              "Think of the String Constant Pool as a library's master dictionary. Writing `String s = new String(\"abc\")` is like photocopying a page onto your own desk. Calling `.intern()` asks the librarian for the master copy so you don't hold onto a duplicate.",
            whyItExists:
              "Knowing the difference between the regular heap and the String Constant Pool (which moved into the main heap in Java 7 so unused strings can be garbage collected) prevents subtle memory bloat and explains why `==` often returns `false` on dynamically built strings.",
            whatItIs:
              "Java handles string literals, `new String(...)`, and `.intern()` in three distinct ways:\n\n1. **String Literal (`String s1 = \"revizo\";`):** The JVM checks its **String Constant Pool** (a shared lookup table inside the heap). If `\"revizo\"` already exists there, Java simply reuses that exact object; otherwise it adds one copy to the pool.\n2. **Constructor (`String s2 = new String(\"revizo\");`):** The `new` keyword always forces Java to allocate a brand-new `String` object on the regular heap, separate from the pooled literal. Because `s1` and `s2` sit at different memory addresses, `s1 == s2` is `false`, while `s1.equals(s2)` is `true`.\n3. **`s2.intern()`:** Checks the pool for an equal string. If one exists, it returns that pooled reference (`s1 == s2.intern()` is `true`); if not, it adds `s2` to the pool and returns it.\n4. **Compile-Time Folding vs Runtime Joining:** Joining literals like `\"ja\" + \"va\"` happens when compiling, so it goes straight into the pool. Joining a variable like `half + \"va\"` runs at runtime and creates a new heap object.",
            internalWorking:
              "Under the hood, the JVM maintains a native C++ hash table (`StringTable`) holding references to pooled `String` objects on the main heap.\n\n• Since **Java 9 (Compact Strings)**, each `String` stores characters in a `private final byte[] value` array plus a 1-byte `coder` flag (`0` for 1-byte Latin-1/ASCII text, `1` for 2-byte UTF-16 text), instead of the older 2-byte `char[]`. That single change cuts string memory usage by roughly 40% in typical English/JSON backend services.",
            codeDemo: {
              language: "java",
              code: `public class StringInternDemo {
    public static void main(String[] args) {
        String s1 = "revizo";                 // Pooled
        String s2 = new String("revizo");     // Heap copy
        String s3 = s2.intern();              // Pooled reference

        System.out.println(s1 == s2);         // false (Heap vs Pool)
        System.out.println(s1 == s3);         // true  (same pooled reference)
        System.out.println(s1.equals(s2));    // true  (value equality)

        // Compile-time constant folding vs runtime concat:
        String c1 = "ja" + "va";              // Folded at compile time -> pooled "java"
        String half = "ja";
        String c2 = half + "va";              // Runtime concat -> new Heap String
        System.out.println("java" == c1);     // true
        System.out.println("java" == c2);     // false
    }
}`,
              explanation: "Literals like `s1` and compile-time folds like `\"ja\" + \"va\"` share the same pooled reference, whereas `new String(...)` and runtime variable concatenation allocate new objects on the heap.",
            },
            tradeoffs:
              "• **Advantages:** Manual `.intern()` saves RAM when your app processes millions of copies of a small, fixed set of strings (such as country codes or currency codes).\n• **Limitations:** Never call `.intern()` on unbounded user input (request IDs, URLs, log lines)—the JVM's global `StringTable` uses fixed hash buckets and locks, which can slow down your app and fill Old Gen memory.",
            usedInProduction:
              "JSON parsers like Jackson use a small bounded map (`InternCache`) to deduplicate recurring field names (`\"id\"`, `\"createdAt\"`, `\"status\"`) without polluting the global JVM `StringTable`.",
            importantTakeaways: [
              "`new String(\"abc\")` creates 2 objects if `\"abc\"` is not yet in the pool, or 1 heap object if it is already pooled.",
              "Since Java 7, the String Pool lives in the main heap (eligible for garbage collection), not in PermGen.",
              "Java 9+ Compact Strings store ASCII/Latin-1 text at 1 byte per character instead of 2 bytes.",
            ],
            followUpQuestions: [
              {
                question: "Why is `char[]` preferred over `String` for storing passwords in security-sensitive Java code?",
                answer: "Because `String` objects are immutable and can sit in heap memory or the String Pool until garbage collection runs—making them readable in memory dumps. A `char[]` can be overwritten with zeros (`Arrays.fill(pwd, '\\0')`) the moment authentication finishes.",
              },
            ],
            relatedTopics: ["jc-str-1", "jc-str-2", "jc-core-3"],
          },
        },
        {
          id: "java-str-5",
          question: "How does String Concatenation (`+` in Loops vs `StringBuilder` vs Java 9+ `StringConcatFactory`) affect performance?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "A single `+` expression like `a + b + c` is fast because modern Java compiles it with `StringConcatFactory`. Inside a loop, however, `res += item` still creates a brand-new `String` and copies all previous text on every pass (`O(N^2)`), so always declare a `StringBuilder` before the loop (`O(N)`).",
            mentalModel:
              "Using `res += word` inside a 10,000-step loop is like retyping your entire 50-page essay onto a fresh sheet of paper just to add one word at the bottom. A `StringBuilder` is a single notepad where you keep writing at the end until you're finished.",
            whyItExists:
              "Accidentally using `+=` inside loops when building CSV exports, HTML emails, or SQL queries allocates gigabytes of short-lived arrays, causing heavy garbage collection pauses and latency spikes.",
            whatItIs:
              "Java handles string joining very differently depending on whether it happens on one line or inside a loop:\n\n1. **Single-Line Expressions (`a + b + c`):** Fast and clean. The compiler merges literals at compile time, and for variables in Java 9+ it uses `StringConcatFactory` to size and fill the exact final array in one pass.\n2. **Loop Concatenation (`res += item`):** Slow (`O(N^2)` time and memory). Every iteration builds a new intermediate object copying all characters accumulated so far—10,000 iterations copy tens of millions of characters.\n3. **Explicit `StringBuilder` Outside the Loop:** Fast (`O(N)`). `StringBuilder` maintains an internal resizable byte array and appends new text at the end, converting to a `String` only once when `.toString()` is called.",
            internalWorking:
              "The bytecode differs significantly across Java versions:\n\n1. **Java 8:** `javac` turns `a + b` into `new StringBuilder().append(a).append(b).toString()`. Inside a loop, every pass allocates a fresh `StringBuilder` and `String`.\n2. **Java 9+ (`invokedynamic`):** Single-line `+` emits an `invokedynamic` call to `StringConcatFactory.makeConcatWithConstants`, which pre-calculates total length and copies everything into one `byte[]` without intermediate `StringBuilder` objects. Inside a `for` loop, however, each iteration is still its own call copying the growing `res` prefix all over again (`1 + 2 + ... + N = O(N^2)` bytes copied).",
            codeDemo: {
              language: "java",
              code: `import java.util.List;

public class ConcatPerfDemo {
    // BAD: O(N^2) time and massive GC allocation
    public String joinBad(List<String> items) {
        String res = "";
        for (String s : items) {
            res += s + ","; // reallocates entire prefix every iteration!
        }
        return res;
    }

    // GOOD: O(N) time with single resizable buffer (or String.join / Collectors.joining)
    public String joinGood(List<String> items) {
        StringBuilder sb = new StringBuilder(items.size() * 16);
        for (int i = 0; i < items.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(items.get(i));
        }
        return sb.toString();
    }
}`,
              explanation: "`joinBad` copies the entire string on every loop iteration, whereas `joinGood` pre-sizes one `StringBuilder` buffer and appends in linear `O(N)` time.",
            },
            tradeoffs:
              "• **Advantages:** `StringBuilder` is unsynchronized and gives you `O(N)` speed for loops, while `String.join(\",\", items)` or `Collectors.joining(\",\")` keeps delimiter joins concise and readable.\n• **Limitations:** `StringBuffer` synchronizes every `.append()` call for thread safety, which adds unnecessary locking overhead when building strings inside a single method.",
            usedInProduction:
              "Batch CSV exporters and reporting endpoints build 50,000-row files in milliseconds with a pre-sized `StringBuilder` (or streaming `Writer`), whereas using `+=` in the same loop takes several seconds and spikes garbage collection.",
            importantTakeaways: [
              "Using `+` on a single line is fast in Java 9+, but `+=` inside a loop is still `O(N^2)`.",
              "Always declare `StringBuilder` outside the loop and pass an estimated capacity when you know the approximate output size.",
              "For simple lists with separators, `String.join(\",\", list)` already uses a fast internal builder.",
            ],
            followUpQuestions: [
              {
                question: "Is `StringBuilder` better than `String.format()` in high-throughput logging?",
                answer: "Yes. `String.format()` parses format patterns with regex on every call and boxes primitive numbers into objects. Using `StringBuilder` or SLF4J's `{}` placeholders avoids that overhead and runs much faster.",
              },
            ],
            relatedTopics: ["jc-str-2", "java-str-4", "j8-util-3"],
          },
        },
        {
          id: "java-str-6",
          question: "Coding: How do you solve classic Java String interview problems cleanly (First Non-Repeating Char, Anagram Check, Reverse Words)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Code-Based",
          answer: {
            quickAnswer:
              "Most Java string coding problems boil down to two fast patterns: fixed-size `int[26]` or `int[256]` arrays to count character frequencies in `O(1)` extra space, and two-pointer scans with `StringBuilder` to slice words in `O(N)` time without regex `split()` overhead.",
            mentalModel:
              "Instead of creating a heavy `HashMap<Character, Integer>` that boxes every letter into an object, treat each character like a mailbox slot (`c - 'a'` for `'a'` to `'z'`) inside a tiny `int[]` array.",
            whyItExists:
              "Naive solutions that call `String.split(\"\\\\s+\")`, sort character arrays (`O(N log N)`), or concatenate strings with `+` inside loops waste CPU and heap memory. Knowing how to combine index pointers with `StringBuilder` and frequency arrays keeps text-processing code both fast and allocation-light.",
            whatItIs:
              "Here is how the three most common string patterns work step by step:\n\n1. **First Non-Repeating Character (`O(N)` time, `O(1)` space):** Make two quick passes. Pass 1 counts how many times each ASCII character appears in `int[256]`. Pass 2 walks the string left to right and returns the first index whose count equals `1`.\n2. **Valid Anagram (`O(N)` time, `O(1)` space):** Verify both strings have the same length. Walk both strings together with one loop: increment `count[s.charAt(i) - 'a']` and decrement `count[t.charAt(i) - 'a']`. If every bucket finishes at `0`, they are anagrams.\n3. **Reverse Words Without `split()` (`O(N)` time):** Walk backward from the end of the string with two index pointers (`i` and `end`) to skip extra spaces and find each word's boundaries, then append the slice directly with `sb.append(s, start, end)` so no temporary `substring()` strings are created.",
            codeDemo: {
              language: "java",
              code: `public class StringCodingPatterns {
    // 1. First Unique Character Index — O(N) time, O(1) space
    public static int firstUniqueChar(String s) {
        if (s == null || s.isEmpty()) return -1;
        int[] freq = new int[256];
        for (int i = 0; i < s.length(); i++) freq[s.charAt(i)]++;
        for (int i = 0; i < s.length(); i++) {
            if (freq[s.charAt(i)] == 1) return i;
        }
        return -1;
    }

    // 2. Valid Anagram — O(N) time, O(1) space
    public static boolean isAnagram(String s, String t) {
        if (s == null || t == null || s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }

    // 3. Reverse Words in String (handles multiple spaces) — O(N)
    public static String reverseWords(String s) {
        StringBuilder sb = new StringBuilder();
        int i = s.length() - 1;
        while (i >= 0) {
            while (i >= 0 && s.charAt(i) == ' ') i--;
            if (i < 0) break;
            int end = i;
            while (i >= 0 && s.charAt(i) != ' ') i--;
            if (sb.length() > 0) sb.append(' ');
            sb.append(s, i + 1, end + 1); // zero substring copy!
        }
        return sb.toString();
    }
}`,
              explanation: "In `reverseWords`, `sb.append(s, i + 1, end + 1)` copies characters straight from `s` into `StringBuilder`, avoiding extra heap allocations from `substring()` or `split()`.",
            },
            tradeoffs:
              "• **Advantages:** An `int[26]` array beats sorting (`O(N log N)`) and avoids boxing `Character` keys in a `HashMap`.\n• **Limitations:** Fixed `int[26]` or `int[256]` arrays only cover lowercase English or extended ASCII—if inputs include accented characters or emojis, switch to a `HashMap<Integer, Integer>` over `s.codePoints()`.",
            usedInProduction:
              "Search-query normalizers, URL path parsers, and log tokenizers rely on index scanning and `StringBuilder.append(CharSequence, start, end)` instead of `String.split()` to avoid regex compilation and intermediate string allocations.",
            importantTakeaways: [
              "Check for `null` and empty strings up front before indexing with `charAt()`.",
              "Use `sb.append(s, start, end)` instead of `s.substring(start, end)` to skip creating throwaway `String` objects.",
              "Switch from `charAt()` to `s.codePoints()` whenever your text can contain emojis or full Unicode.",
            ],
            followUpQuestions: [
              {
                question: "How would `isAnagram` change if inputs contained arbitrary Unicode characters or emojis?",
                answer: "Replace `int[26]` with a `HashMap<Integer, Integer>` and iterate with `s.codePoints()`. In Java, an emoji takes two `char` slots (a UTF-16 surrogate pair), whereas `codePoints()` reads the complete Unicode character as one `int`.",
              },
            ],
            relatedTopics: ["java-str-5", "j8-code-3", "j8-code-12"],
          },
        },
      ],
    },
  ],
};
