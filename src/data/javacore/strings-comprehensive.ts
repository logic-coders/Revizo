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
              "`new String(\"abc\")` creates 1 or 2 objects: the literal `\"abc\"` is placed in the String Constant Pool on class load (if not already present), and `new` always allocates a brand-new `String` object on the regular Heap. `intern()` returns the canonical pooled reference.",
            mentalModel:
              "The String Constant Pool is a library master archive; `new String(\"abc\")` photocopies that book onto your desk. Calling `.intern()` asks the librarian: 'Give me the master archive copy instead of my photocopy.'",
            whyItExists:
              "Understanding Heap vs String Constant Pool (stored inside main Heap since Java 7+, NOT PermGen!) prevents subtle memory leaks and clarifies why `==` fails on dynamically constructed strings.",
            whatItIs:
              "• **Literal `String s1 = \"revizo\";`:** Reuses canonical reference from the String Pool.\n• **Constructor `String s2 = new String(\"revizo\");`:** Forces a new Heap object wrapper pointing to the internal array.\n• **`s2.intern()`:** Checks the JVM StringTable (`HashTable` in C++). If present, returns pooled reference; otherwise inserts `s2` into the pool and returns `s2`.",
            internalWorking:
              "In **Java 9+ (JEP 254 Compact Strings)**, `String` stores `private final byte[] value` plus a `coder` byte (`LATIN1 = 0` for 1-byte ASCII/Latin-1, `UTF16 = 1` for 2-byte chars) instead of `char[]`, cutting String heap consumption by ~40% in typical backend apps.",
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
              explanation: "Compile-time literal concatenation (`\"ja\" + \"va\"`) folds into the pool; variable concatenation allocates at runtime.",
            },
            tradeoffs:
              "**Manual `intern()`** saves RAM only for a small finite set of repeating enum-like strings (country codes, currency codes).\n\n**Do NOT intern unbounded user strings** (IDs, logs, URLs): the JVM StringTable has fixed lock overhead and fills Old Gen unnecessarily (use `-XX:StringTableSize` or application caches instead).",
            usedInProduction:
              "XML/JSON parsers (`Jackson`'s `InternCache`) maintain small bounded maps to deduplicate recurring field keys (`\"id\"`, `\"createdAt\"`) safely without bloating the global JVM StringTable.",
            importantTakeaways: [
              "Since Java 7, the String Pool lives in the main **Heap** (eligible for GC), NOT PermGen.",
              "Java 9+ Compact Strings use `byte[]` + `coder` (1 byte per Latin-1 char instead of 2 bytes `char[]`).",
              "Constant expressions (`\"a\" + \"b\"`) resolve at compile time; variable expressions resolve at runtime.",
            ],
            followUpQuestions: [
              {
                question: "Why is `char[]` preferred over `String` for storing passwords in security-sensitive Java code?",
                answer: "Because `String` objects are immutable and may linger in the Heap or String Pool until GC runs (appearing in heap dumps), whereas a `char[]` can be explicitly zeroed out (`Arrays.fill(pwd, '\\0')`) immediately after authentication.",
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
              "One-off `+` expressions compile cleanly via `invokedynamic` (`StringConcatFactory` in Java 9+), but `+` inside a loop still creates a fresh `StringBuilder` and copies all prior characters on every iteration (`O(N^2)` time & garbage)—so always declare an explicit `StringBuilder` outside loops (`O(N)`).",
            mentalModel:
              "Using `result += word` in a 10,000-step loop is like retyping your entire 50-page essay on a new sheet of paper just to add one word. A single `StringBuilder` keeps appending to the bottom of the same notepad.",
            whyItExists:
              "Loop string concatenation is one of the fastest ways to cause GC thrashing and latency spikes in reporting/CSV/SQL builders.",
            whatItIs:
              "• **Single Expression (`a + b + c`):** Fast! Compiler optimizes via `StringConcatFactory.makeConcatWithConstants`.\n• **Loop Concatenation (`s += item`):** Allocates a new `StringBuilder` + `String` every iteration (`O(N^2)`).\n• **Explicit `StringBuilder(capacity)`:** Amortized `O(1)` append (`O(N)` total), even faster when pre-sized.",
            internalWorking:
              "In Java 8, `javac` translated `s = s + x` inside a loop into `s = new StringBuilder(s).append(x).toString()`. In Java 9+, `invokedynamic` calls `StringConcatFactory` for a single statement, sizing the exact output `byte[]` in one allocation—yet inside a `for` loop, each iteration is still its own `invokedynamic` call copying `s` all over again (`1 + 2 + ... + N = O(N^2)` bytes copied)!",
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
              explanation: "For delimited joins, `String.join(\",\", items)` or `StringBuilder` declared outside the loop stays strictly linear `O(N)`.",
            },
            tradeoffs:
              "**`StringBuilder`** is non-synchronized and fastest for single-threaded construction.\n\n**`StringBuffer`** synchronizes every method (`O(N)` lock overhead) and is rarely needed outside legacy code.\n\n**`String.join` / `StringJoiner`** improves readability for delimiter joins.",
            usedInProduction:
              "Batch CSV exporters and dynamic audit loggers avoid `+` in loops; formatting 50k rows with `+=` takes seconds instead of milliseconds.",
            importantTakeaways: [
              "`+` on one line is fast (compile-time or `StringConcatFactory`), but `+=` inside a loop is `O(N^2)`.",
              "Always hoist `StringBuilder` outside loops and pass an estimated capacity when known.",
            ],
            followUpQuestions: [
              {
                question: "Is `StringBuilder` better than `String.format()` in high-throughput logging?",
                answer: "Yes. `String.format()` parses regex format strings on every call and boxes primitives, making `StringBuilder` or SLF4J `{}` parameterized placeholders dramatically faster.",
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
              "String interview problems combine two core techniques: fixed-size `int[26]`/`int[256]` frequency arrays (for `O(1)` space character counting) and two-pointer / `StringBuilder` scans (for `O(N)` reversals without `split()` regex overhead).",
            mentalModel:
              "Treat characters as array indices (`c - 'a'`) instead of heavy boxed `Map<Character, Integer>` entries whenever the alphabet is ASCII or lowercase English.",
            whyItExists:
              "Interviewers frequently ask string manipulation in Java rounds to test awareness of String immutability, Unicode/ASCII handling, null checks, and `O(N)` time vs `O(1)` space optimization.",
            whatItIs:
              "Three canonical Java String coding patterns:\n1. **First Non-Repeating Character:** Count frequencies in `int[256]`, then scan the string left-to-right for the first char with `freq[c] == 1`.\n2. **Anagram Check (`O(N)` time, `O(1)` space):** Increment `+1` for `s`, decrement `-1` for `t` in a single frequency array and check all counts are `0`.\n3. **Reverse Words Without Regex Overhead:** Walk backwards with two pointers `i` and `end`, appending trimmed words to `StringBuilder`.",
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
              explanation: "Using `sb.append(s, start, end)` copies directly from `s` into `StringBuilder` without allocating intermediate `substring()` objects.",
            },
            tradeoffs:
              "**`int[26]` array** beats sorting (`O(N log N)`) and `HashMap<Character, Integer>` (avoids boxing every `char`), while `HashMap<Integer, Integer>` with `codePoints()` handles arbitrary Unicode/emojis cleanly.",
            usedInProduction:
              "Text tokenizers and search-query normalizers prefer `charAt` index slices + `StringBuilder.append(CharSequence, start, end)` to minimize transient object allocations.",
            importantTakeaways: [
              "Use `sb.append(s, start, end)` instead of `s.substring(start, end)` to avoid extra heap allocation.",
              "Mention Unicode support (`s.codePoints()`) as a follow-up when asked about emojis or non-ASCII text.",
            ],
            followUpQuestions: [
              {
                question: "How would `isAnagram` change if inputs contained arbitrary Unicode characters or emojis?",
                answer: "Replace `int[26]` with a `HashMap<Integer, Integer>` iterating over `s.codePoints()` (surrogate-pair safe), since UTF-16 `char` splits emojis into two `char` units.",
              },
            ],
            relatedTopics: ["java-str-5", "j8-code-3", "j8-code-12"],
          },
        },
      ],
    },
  ],
};
