import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_09: DSACodingProblem[] = [
  {
    id: "letter-combinations-of-a-phone-number",
    sequenceNumber: 157,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--hard",
    topicTitle: "Hard",
    title: "Letter Combinations of a Phone Number",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Strings", "Hashing"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/letter-combinations-of-a-phone-number",
      leetcodeUrl: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `digits` containing characters from `'2'` through `'9'` inclusive, return all possible letter strings that the digit sequence can map to on a classic telephone keypad (`2 -> abc`, `3 -> def`, `4 -> ghi`, `5 -> jkl`, `6 -> mno`, `7 -> pqrs`, `8 -> tuv`, `9 -> wxyz`).",
      inputFormat:
        "A string `digits` composed solely of digits `'2'` to `'9'`.",
      outputFormat:
        "Return a list of all valid letter combinations matching the digit positions.",
      constraints: [
        "1 <= digits.length <= 4",
        "digits[i] is a digit in the range ['2', '9']",
      ],
      examples: [
        {
          input: 'digits = "34"',
          output: '["dg", "dh", "di", "eg", "eh", "ei", "fg", "fh", "fi"]',
          explanation:
            "Digit '3' maps to \"def\" and '4' maps to \"ghi\". Taking the Cartesian product across positions produces 3 x 3 = 9 combinations.",
        },
        {
          input: 'digits = "3"',
          output: '["d", "e", "f"]',
          explanation:
            "Digit '3' maps to \"def\", yielding three 1-letter combinations.",
        },
        {
          input: 'digits = "8"',
          output: '["t", "u", "v"]',
          explanation:
            "Digit '8' maps to \"tuv\", yielding three 1-letter combinations.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<string> letterCombinations(string digits)` | Java: `public List<String> letterCombinations(String digits)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Iterative BFS Level-by-Level Cartesian Expansion",
      intuition: {
        thinking:
          "How can we build all combinations iteratively without recursion? Starting from an empty string, each new digit expands every existing prefix by appending each of that digit's keypad letters.",
        coreIdea:
          "Maintain a queue/list `cur` initialized to `[\"\"]` (or return `[]` if `digits` is empty). For each digit `d` in `digits`, create a fresh list `next`, iterate through every existing `prefix` in `cur` and every mapped character `ch`, and append `prefix + ch` into `next`, then replace `cur = next`.",
        whyItWorks:
          "After processing `k` digits, `cur` contains the exact `k`-fold Cartesian product of the first `k` keypad sets, so after all `N` digits it holds every valid combination.",
      },
      visual: {
        title: 'BFS Cartesian Expansion Tree for digits = "34"',
        caption: "Level 1 materializes [\"d\", \"e\", \"f\"], then Level 2 clones each prefix 3 times.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 240,
          nodes: [
            { id: "r", x: 330, y: 24, label: '"" (seed)', highlight: "accent" },
            { id: "d", x: 115, y: 98, label: '"d"', highlight: "accent" },
            { id: "e", x: 330, y: 98, label: '"e"', highlight: "accent" },
            { id: "f", x: 545, y: 98, label: '"f"', highlight: "accent" },
            { id: "dg", x: 45, y: 185, label: '"dg"', highlight: "success" },
            { id: "dh", x: 115, y: 185, label: '"dh"', highlight: "success" },
            { id: "di", x: 185, y: 185, label: '"di"', highlight: "success" },
            { id: "eg", x: 260, y: 185, label: '"eg"', highlight: "success" },
            { id: "eh", x: 330, y: 185, label: '"eh"', highlight: "success" },
            { id: "ei", x: 400, y: 185, label: '"ei"', highlight: "success" },
            { id: "fg", x: 475, y: 185, label: '"fg"', highlight: "success" },
            { id: "fh", x: 545, y: 185, label: '"fh"', highlight: "success" },
            { id: "fi", x: 615, y: 185, label: '"fi"', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "d", label: "d" },
            { from: "r", to: "e", label: "e" },
            { from: "r", to: "f", label: "f" },
            { from: "d", to: "dg", label: "g" },
            { from: "d", to: "dh", label: "h" },
            { from: "d", to: "di", label: "i" },
            { from: "e", to: "eg", label: "g" },
            { from: "e", to: "eh", label: "h" },
            { from: "e", to: "ei", label: "i" },
            { from: "f", to: "fg", label: "g" },
            { from: "f", to: "fh", label: "h" },
            { from: "f", to: "fi", label: "i" },
          ],
        },
        components: [
          { label: "Level Buffer cur", desc: "Holds all intermediate k-length prefix strings before processing digit k + 1." },
          { label: "Cartesian Multiplier", desc: "Allocates a new string object for every (prefix, letter) pair at every level." },
        ],
        walkthroughSteps: [
          'Start with cur = [""]; for digit "3" ("def"), build next = ["d", "e", "f"].',
          'For digit "4" ("ghi"), expand each of the 3 prefixes into 3 strings each.',
          'Return the 9 completed strings ["dg", ..., "fi"].',
        ],
      },
      algorithm: {
        steps: [
          "If `digits` is empty, return an empty list immediately.",
          "Initialize a keypad lookup array mapping `'2'..'9'` to their letter strings, and start `cur = [\"\"]`.",
          "For each character `d` in `digits`: create an empty `next` list, append `prefix + ch` for every `prefix` in `cur` and `ch` in `keypad[d]`, then assign `cur = next`.",
          "Return `cur` after processing all digits.",
        ],
        pseudocode: `function letterCombinationsBFS(digits):
    if digits is empty: return []
    keypad = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"]
    cur = [""]
    for d in digits:
        next = []
        for prefix in cur:
            for ch in keypad[d - '0']:
                next.push(prefix + ch)
        cur = next
    return cur`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        static const array<string, 10> keypad = {
            "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
        };

        vector<string> cur = {""};
        for (char d : digits) {
            const string& letters = keypad[d - '0'];
            vector<string> next;
            next.reserve(cur.size() * letters.size());
            // Expand every existing prefix with each candidate letter
            for (const string& prefix : cur) {
                for (char ch : letters) {
                    next.push_back(prefix + ch);
                }
            }
            cur = move(next);
        }
        return cur;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final String[] KEYPAD = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };

    public List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();
        List<String> cur = new ArrayList<>();
        cur.add("");

        for (int i = 0; i < digits.length(); i++) {
            String letters = KEYPAD[digits.charAt(i) - '0'];
            List<String> next = new ArrayList<>(cur.size() * letters.length());
            // Expand every existing prefix with each candidate letter
            for (String prefix : cur) {
                for (int j = 0; j < letters.length(); j++) {
                    next.add(prefix + letters.charAt(j));
                }
            }
            cur = next;
        }
        return cur;
    }
}`,
        lineByLineNotes: [
          "Pre-reserving `cur.size() * letters.size()` avoids repeated vector/ArrayList reallocations during each digit level.",
          "String concatenation `prefix + ch` allocates temporary prefix strings at intermediate levels `1 .. N - 1`, unlike in-place backtracking.",
        ],
        equivalenceNote:
          "Both C++ and Java expand digits left-to-right into fresh level lists, yielding identical lexicographical combinations.",
      },
      complexity: {
        time: "O(N * 4^N)",
        space: "O(N * 4^N)",
        timeExplanation:
          "Each digit branches at most 4 ways (`'7'` and `'9'`), creating up to `4^N` final strings of length `N`, plus partial copies across intermediate levels (`sum_{k=1..N} k * 4^k = O(N * 4^N)`).",
        spaceExplanation:
          "Simultaneously holds previous and next prefix lists of total size up to `O(4^(N-1) * N)` in addition to the `4^N` output strings.",
      },
    },
    optimized: {
      label: "In-Place DFS Backtracking with Mutable Path Buffer",
      intuition: {
        thinking:
          "Instead of materializing every partial prefix string at every level on the heap, can we maintain a single `N`-character buffer and modify one slot at a time along one root-to-leaf path?",
        bruteForceBottleneck:
          "BFS expansion allocates `O(4^(N-1))` intermediate prefix string objects at level `N - 1` before any final answer is even complete.",
        coreIdea:
          "Recurse `dfs(idx, digits, curr, ans)` using a single mutable string/`StringBuilder` `curr` of length `N`. At index `idx`, loop through each letter mapped to `digits[idx]`, write `curr[idx] = ch`, recurse to `idx + 1`, and restore on return.",
        eliminatedWork:
          "Eliminates all intermediate heap-allocated prefix vectors and partial string copies across levels `1 .. N - 1`, only copying when a full `N`-character leaf is reached.",
        techniqueUsed: "Depth-First Backtracking with Single Mutable Path Buffer",
        whyItWorks:
          "Every leaf combination has exact length `N` and corresponds uniquely to one choice per index `0 .. N - 1`. Overwriting slot `curr[idx]` (or pushing and popping) visits all `prod(len(keypad[d]))` leaves cleanly in `O(N)` working memory.",
        comparisonWithBruteForce:
          "Retains the optimal output-bound `O(N * 4^N)` runtime while cutting working auxiliary space (excluding output) from `O(N * 4^(N-1))` intermediate queues down to `O(N)` stack + buffer.",
      },
      visual: {
        title: 'DFS Backtracking Trace on digits = "34"',
        caption: "A single 2-char buffer mutates in place along one branch at a time.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 240,
          nodes: [
            { id: "r", x: 320, y: 24, label: 'idx=0, curr=""', highlight: "accent" },
            { id: "d", x: 130, y: 98, label: 'idx=1, "d_"', highlight: "accent" },
            { id: "e", x: 330, y: 98, label: 'idx=1, "e_"', highlight: "warn" },
            { id: "f", x: 520, y: 98, label: 'idx=1, "f_"', highlight: "warn" },
            { id: "dg", x: 60, y: 185, label: '"dg" emit', highlight: "success" },
            { id: "dh", x: 130, y: 185, label: '"dh" emit', highlight: "success" },
            { id: "di", x: 200, y: 185, label: '"di" emit', highlight: "success" },
            { id: "eg", x: 280, y: 185, label: '"eg" emit', highlight: "success" },
            { id: "eh", x: 350, y: 185, label: '"eh" emit', highlight: "success" },
            { id: "fi", x: 520, y: 185, label: '"fg..fi" emit', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "d", label: "3->d", highlight: true },
            { from: "r", to: "e", label: "3->e" },
            { from: "r", to: "f", label: "3->f" },
            { from: "d", to: "dg", label: "4->g", highlight: true },
            { from: "d", to: "dh", label: "4->h" },
            { from: "d", to: "di", label: "4->i" },
            { from: "e", to: "eg", label: "4->g" },
            { from: "e", to: "eh", label: "4->h" },
            { from: "f", to: "fi", label: "4->g..i" },
          ],
        },
        components: [
          { label: "Mutable Buffer curr", desc: "Fixed-length N buffer overwritten at curr[idx] with zero heap churn." },
          { label: "Leaf Snapshot", desc: "Only when idx == digits.length() is a complete N-char string copied into ans." },
        ],
        walkthroughSteps: [
          'At idx=0, write curr[0] = "d" and descend to idx=1.',
          'At idx=1, try "g", "h", "i" in slot curr[1] to emit "dg", "dh", "di".',
          'Backtrack to idx=0, overwrite curr[0] = "e", then "f", emitting remaining 6 strings.',
        ],
      },
      algorithm: {
        steps: [
          "Return an empty list if `digits` is empty.",
          "Allocate a single buffer `curr` of length `digits.length()`.",
          "In `dfs(idx)`: if `idx == digits.length()`, push a snapshot of `curr` to `ans` and return.",
          "Otherwise iterate `ch` over `KEYPAD[digits[idx] - '0']`, set `curr[idx] = ch`, and recurse `dfs(idx + 1)`.",
        ],
        pseudocode: `function letterCombinationsDFS(digits):
    if digits is empty: return []
    ans = []
    curr = string of size length(digits)
    function dfs(idx):
        if idx == length(digits):
            ans.push(copy(curr))
            return
        for ch in KEYPAD[digits[idx] - '0']:
            curr[idx] = ch
            dfs(idx + 1)
    dfs(0)
    return ans`,
      },
      code: {
        cpp: `#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int idx, const string& digits, string& curr, vector<string>& ans) {
        if (idx == static_cast<int>(digits.size())) {
            ans.push_back(curr);
            return;
        }
        static const array<const char*, 10> keypad = {
            "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
        };
        const char* letters = keypad[digits[idx] - '0'];
        for (int i = 0; letters[i] != 0; ++i) {
            curr[idx] = letters[i];
            dfs(idx + 1, digits, curr, ans);
        }
    }

public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        vector<string> ans;
        string curr(digits.size(), ' ');
        dfs(0, digits, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final String[] KEYPAD = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
    };

    private static void dfs(int idx, String digits, char[] curr, List<String> ans) {
        if (idx == digits.length()) {
            ans.add(new String(curr));
            return;
        }
        String letters = KEYPAD[digits.charAt(idx) - '0'];
        for (int i = 0; i < letters.length(); i++) {
            curr[idx] = letters.charAt(i);
            dfs(idx + 1, digits, curr, ans);
        }
    }

    public List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();
        List<String> ans = new ArrayList<>();
        char[] curr = new char[digits.length()];
        dfs(0, digits, curr, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Pre-sizing `curr` to `digits.length()` (`string(n, ' ')` in C++, `char[n]` in Java) removes even `push_back`/`pop_back` length changes.",
          "Null-terminator check `letters[i] != 0` avoids creating temporary `std::string` objects inside the recursion.",
        ],
        equivalenceNote:
          "Both C++ and Java traverse the exact same DFS order over keypad letters using a preallocated `N`-character array/string buffer.",
      },
      complexity: {
        time: "O(N * 4^N)",
        space: "O(N)",
        timeExplanation:
          "Up to `4^N` leaves exist, and each leaf copies an `N`-character string into the answer (`O(N * 4^N)` total, optimal since the output itself has size `Theta(N * 4^N)`).",
        spaceExplanation:
          "Recursion depth and mutable `curr` buffer both use `O(N)` auxiliary space (excluding the returned output list).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "BFS level-by-level expansion creating intermediate lists",
          optimized: "DFS backtracking over a single pre-sized N-char buffer",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 4^N)` (with extra intermediate string allocations)",
          optimized: "`O(N * 4^N)` (copies only at leaves)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N * 4^N)` auxiliary level buffers",
          optimized: "`O(N)` call stack + `curr` buffer (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative, avoids recursion call stack",
          optimized: "Zero intermediate list/string churn; minimal working memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Stores `O(4^(N-1))` partial strings in memory simultaneously",
          optimized: "Uses `O(N)` recursion depth (tiny here since `N <= 4`)",
        },
      ],
      preferableReason:
        "DFS backtracking with a single mutable buffer avoids allocating millions of intermediate partial strings if `N` grows, keeping working space `O(N)`.",
      tradeoffNote:
        "For `N <= 4` (`4^4 = 256`), both approaches are sub-millisecond; DFS backtracking is the standard interview pattern and generalizes cleanly to pruning constraints.",
    },
    takeaways: {
      keyConcept:
        "Every digit index `i` maps independently to 3 or 4 choices; mutating slot `curr[i]` in DFS generates the full Cartesian product with `O(N)` working space.",
      algorithmicPattern: "Positional Choice Backtracking (Cartesian Product DFS)",
      commonMistakes: [
        "Forgetting the empty-input check (`digits == \"\"` should return `[]`, not `[\"\"]`).",
        "Using `O(N^2)` string concatenation repeatedly in Java/C++ instead of a mutable `char[]` / `string` buffer.",
      ],
      edgeCases: [
        "`digits = \"\"`: returns `[]` cleanly instead of `[\"\"]`.",
        "`digits = \"79\"`: includes 4-letter mappings `'pqrs'` and `'wxyz'` (`4 x 4 = 16` combinations).",
        "Single digit (`\"2\"`, `\"8\"`): produces 3 single-character strings.",
      ],
      interviewTips: [
        "Note explicitly that `O(N * 4^N)` time is output-optimal because there can be `4^N` valid strings of length `N`.",
        "Explain why mutating a fixed `char[N]` buffer beats `String + char` inside recursion.",
      ],
      relatedProblemIds: ["power-set", "generate-parentheses", "palindrome-partitioning"],
    },
  },
  {
    id: "palindrome-partitioning",
    sequenceNumber: 158,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "Palindrome partitioning",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Dynamic Programming", "Strings"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/palindrome-partitioning",
      leetcodeUrl: "https://leetcode.com/problems/palindrome-partitioning/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/palindromic-partitioning",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, partition `s` into non-empty substrings such that every substring in the partition is a palindrome. Return all possible palindromic partitions of `s`.",
      inputFormat:
        "A lowercase English string `s`.",
      outputFormat:
        "Return a list of all valid partitions, where each partition is a list of palindromic substrings whose concatenation equals `s`.",
      constraints: [
        "1 <= s.length <= 16",
        "s consists only of lowercase English letters",
      ],
      examples: [
        {
          input: 's = "aabaa"',
          output: '[["a","a","b","a","a"], ["a","a","b","aa"], ["a","aba","a"], ["aa","b","a","a"], ["aa","b","aa"], ["aabaa"]]',
          explanation:
            "All 6 listed partitions split \"aabaa\" into substrings that read the same forwards and backwards.",
        },
        {
          input: 's = "baa"',
          output: '[["b","a","a"], ["b","aa"]]',
          explanation:
            "Starting with \"b\" leaves \"aa\", which can stay \"aa\" or split into \"a\", \"a\". Multi-char prefixes \"ba\" and \"baa\" are not palindromes.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<string>> partition(string s)` | Java: `public List<List<String>> partition(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "DFS Partitioning with On-the-Fly Two-Pointer Palindrome Scans",
      intuition: {
        thinking:
          "At index `start`, we can try ending the next substring at every position `end` from `start` to `n - 1`. When is `s[start..end]` allowed as a cut?",
        coreIdea:
          "Recursively explore cuts starting at `idx`. For every `end` from `idx` to `n - 1`, run a fresh two-pointer `isPalindrome(s, idx, end)` scan; only if it returns true, slice `s[idx..end]` onto `path` and recurse to `end + 1`.",
        whyItWorks:
          "Every valid partition chooses a sequence of cut points dividing `[0 .. n - 1]` into contiguous palindromic blocks. Testing every valid prefix cut from `idx` exhaustively discovers all valid cut sequences.",
      },
      visual: {
        title: 'Partition Backtracking Tree on s = "aabaa"',
        caption: "Non-palindromic prefixes prune immediately; valid cuts advance idx to end + 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 265,
          nodes: [
            { id: "r", x: 330, y: 24, label: 'idx=0 ("aabaa")', highlight: "accent" },
            { id: "a", x: 140, y: 98, label: '["a"] idx=1', highlight: "accent" },
            { id: "aa", x: 340, y: 98, label: '["aa"] idx=2', highlight: "accent" },
            { id: "aab", x: 480, y: 98, label: '"aab" !pal', highlight: "pruned" },
            { id: "all", x: 590, y: 98, label: '["aabaa"] ok', highlight: "success" },
            { id: "aa_b", x: 90, y: 175, label: '["a","a"] idx=2', highlight: "accent" },
            { id: "aba", x: 225, y: 175, label: '["a","aba"] idx=4', highlight: "accent" },
            { id: "aab_ok", x: 340, y: 175, label: '["aa","b"] idx=3', highlight: "accent" },
            { id: "leaf1", x: 90, y: 240, label: '["a","a","b","aa"]...', highlight: "success" },
            { id: "leaf2", x: 225, y: 240, label: '["a","aba","a"]', highlight: "success" },
            { id: "leaf3", x: 360, y: 240, label: '["aa","b","aa"]...', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "a", label: '"a"', highlight: true },
            { from: "r", to: "aa", label: '"aa"' },
            { from: "r", to: "aab", label: '"aab"', dashed: true },
            { from: "r", to: "all", label: '"aabaa"' },
            { from: "a", to: "aa_b", label: '"a"' },
            { from: "a", to: "aba", label: '"aba"', highlight: true },
            { from: "aa", to: "aab_ok", label: '"b"' },
            { from: "aa_b", to: "leaf1", label: '"b"...' },
            { from: "aba", to: "leaf2", label: '"a"', highlight: true },
            { from: "aab_ok", to: "leaf3", label: '"a"/"aa"' },
          ],
        },
        components: [
          { label: "Cut Loop end = idx..n-1", desc: "Enumerates every prefix starting at idx before recursing on the suffix." },
          { label: "isPalindrome(idx, end)", desc: "Scans inward from idx and end each time a branch reaches (idx, end)." },
        ],
        walkthroughSteps: [
          'From idx=0, valid palindromic prefixes are "a", "aa", and "aabaa"; "aab" and "aaba" fail palindrome checks.',
          'Along "a", idx=1 tests "a" and "aba" (valid), skipping "ab" and "abaa".',
          'Reaching idx == 5 copies the accumulated path into ans (6 total partitions).',
        ],
      },
      algorithm: {
        steps: [
          "Write helper `isPal(s, l, r)` that moves `l++`, `r--` while `l < r` and checks `s[l] == s[r]`.",
          "Define `dfs(idx, s, path, ans)`: if `idx == s.length()`, push a copy of `path` to `ans` and return.",
          "Loop `end` from `idx` to `s.length() - 1`: if `isPal(s, idx, end)`, append `s[idx..end]` to `path`, recurse `dfs(end + 1)`, and pop.",
        ],
        pseudocode: `function partitionBrute(s):
    ans = []
    function isPal(l, r):
        while l < r:
            if s[l] != s[r]: return false
            l++; r--
        return true
    function dfs(idx, path):
        if idx == length(s):
            ans.push(copy(path))
            return
        for end from idx to length(s) - 1:
            if isPal(idx, end):
                path.push(s[idx..end])
                dfs(end + 1, path)
                path.pop()
    dfs(0, [])
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isPalindrome(const string& s, int l, int r) {
        while (l < r) {
            if (s[l] != s[r]) return false;
            ++l;
            --r;
        }
        return true;
    }

    static void dfs(int idx, const string& s, vector<string>& path, vector<vector<string>>& ans) {
        if (idx == static_cast<int>(s.size())) {
            ans.push_back(path);
            return;
        }
        for (int end = idx; end < static_cast<int>(s.size()); ++end) {
            if (isPalindrome(s, idx, end)) {
                path.push_back(s.substr(idx, end - idx + 1));
                dfs(end + 1, s, path, ans);
                path.pop_back();
            }
        }
    }

public:
    vector<vector<string>> partition(string s) {
        vector<vector<string>> ans;
        vector<string> path;
        dfs(0, s, path, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isPalindrome(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) return false;
            l++;
            r--;
        }
        return true;
    }

    private static void dfs(int idx, String s, List<String> path, List<List<String>> ans) {
        if (idx == s.length()) {
            ans.add(new ArrayList<>(path));
            return;
        }
        for (int end = idx; end < s.length(); end++) {
            if (isPalindrome(s, idx, end)) {
                path.add(s.substring(idx, end + 1));
                dfs(end + 1, s, path, ans);
                path.remove(path.size() - 1);
            }
        }
    }

    public List<List<String>> partition(String s) {
        List<List<String>> ans = new ArrayList<>();
        dfs(0, s, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "C++ `s.substr(idx, end - idx + 1)` takes `(start, length)`, whereas Java `s.substring(idx, end + 1)` takes `(start, exclusiveEnd)`.",
          "Repeated suffixes like `s[10..15]` are re-scanned for palindromicity across thousands of distinct prefix paths.",
        ],
        equivalenceNote:
          "Both C++ and Java test substring palindromes on demand and emit partitions in identical depth-first cut order.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "There are `2^(N-1)` possible cut configurations; in the worst case (`\"aaa...a\"`), copying each partition costs `O(N)` and checking substrings adds `O(N)` per recursive branch (`O(N * 2^N)`).",
        spaceExplanation:
          "Recursion stack and `path` list hold at most `N` substrings (`O(N)` auxiliary working space, excluding output).",
      },
    },
    optimized: {
      label: "DP-Precomputed Palindrome Table + Backtracking",
      intuition: {
        thinking:
          "Notice that the same suffix substring `s[idx..end]` is tested for palindromicity exponentially many times across different prefix choices. Can we answer every `(l, r)` palindrome query in `O(1)`?",
        bruteForceBottleneck:
          "Re-runs an `O(N)` two-pointer palindrome scan inside every node of the `2^N` recursion tree for identical `(idx, end)` pairs.",
        coreIdea:
          "Precompute an `N x N` boolean DP table `isPal[l][r]` in `O(N^2)` using `isPal[l][r] = (s[l] == s[r]) && (r - l <= 2 || isPal[l + 1][r - 1])` (filling `l` downwards from `n - 1` to `0`). During DFS, check `isPal[idx][end]` in `O(1)` time.",
        eliminatedWork:
          "Removes all redundant character-by-character palindrome comparisons inside the exponential DFS tree.",
        techniqueUsed: "Interval DP Precomputation + Backtracking",
        whyItWorks:
          "A substring `s[l..r]` is a palindrome iff its outer characters match (`s[l] == s[r]`) and its inner slice `s[l+1..r-1]` is already a palindrome (or has length `<= 1`, i.e., `r - l <= 2`). Iterating `l` descending ensures `isPal[l + 1][r - 1]` is already computed.",
        comparisonWithBruteForce:
          "Reduces per-cut check inside DFS from `O(N)` to `O(1)` with only `O(N^2)` (`<= 256` booleans for `N <= 16`) precomputation overhead.",
      },
      visual: {
        title: 'DP-Backed Cut Lookup on s = "aabaa"',
        caption: "isPal[l][r] resolves every cut check in O(1) during DFS.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 320, y: 24, label: "idx=0 (lookup isPal[0][end])", highlight: "accent" },
            { id: "c0", x: 110, y: 98, label: "isPal[0][0]=T", highlight: "accent" },
            { id: "c1", x: 270, y: 98, label: "isPal[0][1]=T", highlight: "accent" },
            { id: "c2", x: 420, y: 98, label: "isPal[0][2]=F", sub: "O(1) skip", highlight: "pruned" },
            { id: "c4", x: 560, y: 98, label: "isPal[0][4]=T", highlight: "success" },
            { id: "d1", x: 110, y: 175, label: "isPal[1][1]=T, [1][3]=T", highlight: "accent" },
            { id: "d2", x: 270, y: 175, label: "isPal[2][2]=T", highlight: "accent" },
            { id: "out", x: 190, y: 225, label: "Emit valid partitions", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "c0", label: "a", highlight: true },
            { from: "r", to: "c1", label: "aa" },
            { from: "r", to: "c2", label: "aab", dashed: true },
            { from: "r", to: "c4", label: "aabaa" },
            { from: "c0", to: "d1", label: "idx=1", highlight: true },
            { from: "c1", to: "d2", label: "idx=2" },
            { from: "d1", to: "out", label: "leaf", highlight: true },
            { from: "d2", to: "out", label: "leaf" },
          ],
        },
        components: [
          { label: "isPal[l][r] DP Table", desc: "Precomputed bottom-up in O(N^2) so every DFS transition checks palindromicity in O(1)." },
          { label: "Zero Redundant Scans", desc: "Substrings like \"aba\" or \"aa\" are checked once in DP rather than per DFS prefix." },
        ],
        walkthroughSteps: [
          "Build isPal[5][5] by iterating l from 4 down to 0 and r from l to 4.",
          "Query isPal[0][end] in O(1): only end in {0, 1, 4} pass immediately.",
          "Emit all 6 partitions without repeating any inner character comparisons.",
        ],
      },
      algorithm: {
        steps: [
          "Create `isPal[n][n]` initialized to `false`.",
          "For `l` from `n - 1` down to `0`, and `r` from `l` to `n - 1`: set `isPal[l][r] = (s[l] == s[r]) && (r - l <= 2 || isPal[l + 1][r - 1])`.",
          "Run `dfs(idx, path)`: if `idx == n`, emit `path`; otherwise loop `end = idx..n-1`, and when `isPal[idx][end]` is true, slice `s[idx..end]`, recurse `end + 1`, and pop.",
        ],
        pseudocode: `function partitionDP(s):
    n = length(s)
    isPal = n x n boolean matrix filled with false
    for l from n - 1 down to 0:
        for r from l to n - 1:
            if s[l] == s[r] and (r - l <= 2 or isPal[l + 1][r - 1]):
                isPal[l][r] = true
    ans = []
    function dfs(idx, path):
        if idx == n:
            ans.push(copy(path))
            return
        for end from idx to n - 1:
            if isPal[idx][end]:
                path.push(s[idx..end])
                dfs(end + 1, path)
                path.pop()
    dfs(0, [])
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int idx, const string& s, const vector<vector<bool>>& isPal,
                    vector<string>& path, vector<vector<string>>& ans) {
        int n = static_cast<int>(s.size());
        if (idx == n) {
            ans.push_back(path);
            return;
        }
        for (int end = idx; end < n; ++end) {
            if (isPal[idx][end]) {
                path.push_back(s.substr(idx, end - idx + 1));
                dfs(end + 1, s, isPal, path, ans);
                path.pop_back();
            }
        }
    }

public:
    vector<vector<string>> partition(string s) {
        int n = static_cast<int>(s.size());
        vector<vector<bool>> isPal(n, vector<bool>(n, false));
        // Fill bottom-up by decreasing left endpoint so [l+1][r-1] is ready
        for (int l = n - 1; l >= 0; --l) {
            for (int r = l; r < n; ++r) {
                if (s[l] == s[r] && (r - l <= 2 || isPal[l + 1][r - 1])) {
                    isPal[l][r] = true;
                }
            }
        }
        vector<vector<string>> ans;
        vector<string> path;
        dfs(0, s, isPal, path, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int idx, String s, boolean[][] isPal,
                            List<String> path, List<List<String>> ans) {
        int n = s.length();
        if (idx == n) {
            ans.add(new ArrayList<>(path));
            return;
        }
        for (int end = idx; end < n; end++) {
            if (isPal[idx][end]) {
                path.add(s.substring(idx, end + 1));
                dfs(end + 1, s, isPal, path, ans);
                path.remove(path.size() - 1);
            }
        }
    }

    public List<List<String>> partition(String s) {
        int n = s.length();
        boolean[][] isPal = new boolean[n][n];
        // Fill bottom-up by decreasing left endpoint so [l+1][r-1] is ready
        for (int l = n - 1; l >= 0; l--) {
            for (int r = l; r < n; r++) {
                if (s.charAt(l) == s.charAt(r) && (r - l <= 2 || isPal[l + 1][r - 1])) {
                    isPal[l][r] = true;
                }
            }
        }
        List<List<String>> ans = new ArrayList<>();
        dfs(0, s, isPal, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "The condition `r - l <= 2` cleanly merges 1-char (`r == l`), 2-char (`r == l + 1`), and 3-char (`r == l + 2`) base cases when `s[l] == s[r]`.",
          "Iterating `l` from `n - 1` down to `0` guarantees `isPal[l + 1][r - 1]` is already computed before `isPal[l][r]` reads it.",
        ],
        equivalenceNote:
          "Both C++ and Java populate identical `isPal` matrices and traverse the exact same backtracking cut order.",
      },
      complexity: {
        time: "O(N^2 + N * 2^N)",
        space: "O(N^2)",
        timeExplanation:
          "DP table construction takes `O(N^2)`. Backtracking checks `isPal[idx][end]` in `O(1)` and spends `O(N)` per valid partition (`<= 2^(N-1)` partitions) copying substrings.",
        spaceExplanation:
          "Stores the `N x N` boolean matrix (`O(N^2)`) plus `O(N)` call stack and `path` (excluding the output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Backtracking + fresh `O(N)` two-pointer scan per cut",
          optimized: "Interval DP `isPal[N][N]` precomputation + `O(1)` lookup during DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 2^N)` with repeated inner substring checks",
          optimized: "`O(N^2 + N * 2^N)` with `O(1)` palindrome checks",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary",
          optimized: "`O(N^2)` DP table + `O(N)` stack (tiny: `16^2 = 256` bools)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal working memory (`O(N)`)",
          optimized: "Zero repeated character comparisons across overlapping recursion branches",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeatedly scans identical suffix substrings",
          optimized: "Allocates `N x N` boolean table upfront",
        },
      ],
      preferableReason:
        "DP precomputation eliminates redundant palindrome scans inside the exponential backtracking tree for just `N^2 <= 256` bits of memory.",
      tradeoffNote:
        "Both share the output-bound `O(N * 2^N)` worst-case factor on all-equal strings like `\"aaaa...\"`, while DP saves substantial constant-factor work when many prefixes share valid suffixes.",
    },
    takeaways: {
      keyConcept:
        "Partitioning problems naturally combine interval DP (`isPal[l][r]`) for `O(1)` substring validity checks with cut-index backtracking.",
      algorithmicPattern: "Interval-DP Assisted Partition Backtracking",
      commonMistakes: [
        "Filling the `isPal` table with `l` increasing (`0 .. n-1`), which reads uncomputed `isPal[l+1][r-1]` entries!",
        "Forgetting to pop the last substring from `path` after returning from the recursive call.",
      ],
      edgeCases: [
        "All identical characters (`\"aaa\"`): produces `2^(n-1) = 4` partitions.",
        "Single character (`\"z\"`): returns `[[\"z\"]]`.",
        "All distinct characters (`\"abc\"`): returns only `[[\"a\", \"b\", \"c\"]]`.",
      ],
      interviewTips: [
        "Discuss why `O(N * 2^N)` cannot be improved asymptotically when returning ALL partitions, because `" + `"a"^N` + "` literally has `2^(N-1)` valid answers.",
        "Mention the natural follow-up: Palindrome Partitioning II (minimum cuts) uses the exact same `isPal` table with 1D DP!",
      ],
      relatedProblemIds: ["letter-combinations-of-a-phone-number", "subsets-i", "expression-add-operators"],
    },
  },
  {
    id: "word-search",
    sequenceNumber: 159,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "Word Search",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Strings", "Arrays"],
    patternTags: ["Constraint Satisfaction"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/word-search",
      leetcodeUrl: "https://leetcode.com/problems/word-search/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` grid of characters `board` and a string `word`, determine whether `word` can be formed by sequentially traversing horizontally or vertically adjacent cells without visiting any cell more than once.",
      inputFormat:
        "A 2D character matrix `board` of size `n x m` and a target string `word`.",
      outputFormat:
        "Return `true` if `word` exists along a simple 4-directional path in `board`, or `false` otherwise.",
      constraints: [
        "n = board.length, m = board[i].length",
        "1 <= n, m <= 6",
        "1 <= word.length <= 15",
        "board and word consist solely of lowercase and uppercase English letters",
      ],
      examples: [
        {
          input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
          output: "true",
          explanation:
            "Starting at (0,0)='A', moving right to (0,1)='B', right to (0,2)='C', down to (1,2)='C', down to (2,2)='E', left to (2,1)='D' forms \"ABCCED\".",
        },
        {
          input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"',
          output: "true",
          explanation:
            "Starting at (1,3)='S', moving down to (2,3)='E', left to (2,2)='E' forms \"SEE\".",
        },
        {
          input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"',
          output: "false",
          explanation:
            "After visiting (0,0)->(0,1)->(0,2), cell (0,1)='B' cannot be reused.",
        },
      ],
      starterSignatureNote:
        "C++: `bool exist(vector<vector<char>>& board, string word)` | Java: `public boolean exist(char[][] board, String word)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Grid Backtracking with Auxiliary Visited Matrix",
      intuition: {
        thinking:
          "Every cell matching `word[0]` is a potential starting point. From each candidate start, how do we verify if a valid 4-directional path spells the rest of `word` without revisiting cells?",
        coreIdea:
          "Allocate a separate `n x m` boolean `visited` matrix. Loop over every cell `(r, c)`; when `board[r][c] == word[0]`, run DFS exploring all 4 orthogonal neighbors while marking `visited[r][c] = true` on entry and resetting `visited[r][c] = false` on backtrack.",
        whyItWorks:
          "Resetting `visited[r][c]` on backtrack ensures sibling paths can reuse `(r, c)` while preventing self-intersection along the current active path.",
      },
      visual: {
        title: '4-Directional DFS Tree for word = "ABCCED"',
        caption: "From (0,0)='A', dead-end branches prune immediately on mismatch or visited cell.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 255,
          nodes: [
            { id: "r", x: 330, y: 24, label: "(0,0) 'A' idx=0", highlight: "accent" },
            { id: "b", x: 200, y: 92, label: "(0,1) 'B' idx=1", highlight: "accent" },
            { id: "s", x: 460, y: 92, label: "(1,0) 'S' != 'B'", highlight: "pruned" },
            { id: "c1", x: 200, y: 158, label: "(0,2) 'C' idx=2", highlight: "accent" },
            { id: "f", x: 360, y: 158, label: "(1,1) 'F' != 'C'", highlight: "pruned" },
            { id: "c2", x: 200, y: 222, label: "(1,2)->(2,2)->(2,1) 'CED'", highlight: "success" },
            { id: "e", x: 410, y: 222, label: "(0,3) 'E' != 'C'", highlight: "pruned" },
          ],
          edges: [
            { from: "r", to: "b", label: "R", highlight: true },
            { from: "r", to: "s", label: "D", dashed: true },
            { from: "b", to: "c1", label: "R", highlight: true },
            { from: "b", to: "f", label: "D", dashed: true },
            { from: "c1", to: "c2", label: "D->D->L", highlight: true },
            { from: "c1", to: "e", label: "R", dashed: true },
          ],
        },
        components: [
          { label: "visited[n][m]", desc: "Tracks active path cells so no cell is visited twice in the same word." },
          { label: "4-Direction Delta", desc: "Tries (-1,0), (1,0), (0,-1), (0,1) within grid bounds." },
        ],
        walkthroughSteps: [
          "Try (0,0)='A': down (1,0)='S' fails immediately; right (0,1)='B' matches word[1].",
          "From (0,1)='B', down (1,1)='F' fails; right (0,2)='C' matches word[2].",
          "Continue down to (1,2)='C', down to (2,2)='E', left to (2,1)='D' -> return true.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `visited[n][m]` initialized to `false`.",
          "Iterate every `(r, c)`: if `dfs(r, c, 0)` returns `true`, return `true`.",
          "In `dfs(r, c, idx)`: return `false` if out of bounds, `visited[r][c]` is true, or `board[r][c] != word[idx]`.",
          "If `idx == word.length() - 1`, return `true`. Mark `visited[r][c] = true`, recurse on 4 neighbors with `idx + 1`, restore `visited[r][c] = false`, and return whether any neighbor succeeded.",
        ],
        pseudocode: `function existBrute(board, word):
    n = rows(board), m = cols(board)
    visited = n x m false matrix
    function dfs(r, c, idx):
        if r < 0 or r >= n or c < 0 or c >= m: return false
        if visited[r][c] or board[r][c] != word[idx]: return false
        if idx == length(word) - 1: return true
        visited[r][c] = true
        for (dr, dc) in [(-1,0), (1,0), (0,-1), (0,1)]:
            if dfs(r + dr, c + dc, idx + 1): return true
        visited[r][c] = false
        return false
    for r in 0..n-1:
        for c in 0..m-1:
            if dfs(r, c, 0): return true
    return false`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool dfs(const vector<vector<char>>& board, const string& word,
                    int r, int c, int idx, vector<vector<bool>>& visited) {
        int n = static_cast<int>(board.size());
        int m = static_cast<int>(board[0].size());
        if (r < 0 || r >= n || c < 0 || c >= m) return false;
        if (visited[r][c] || board[r][c] != word[idx]) return false;
        if (idx == static_cast<int>(word.size()) - 1) return true;

        visited[r][c] = true;
        static const int dr[4] = {-1, 1, 0, 0};
        static const int dc[4] = {0, 0, -1, 1};
        for (int k = 0; k < 4; ++k) {
            if (dfs(board, word, r + dr[k], c + dc[k], idx + 1, visited)) {
                visited[r][c] = false;
                return true;
            }
        }
        visited[r][c] = false;
        return false;
    }

public:
    bool exist(vector<vector<char>>& board, string word) {
        int n = static_cast<int>(board.size());
        int m = static_cast<int>(board[0].size());
        vector<vector<bool>> visited(n, vector<bool>(m, false));
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (dfs(board, word, r, c, 0, visited)) return true;
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[] DR = {-1, 1, 0, 0};
    private static final int[] DC = {0, 0, -1, 1};

    private static boolean dfs(char[][] board, String word, int r, int c, int idx, boolean[][] visited) {
        int n = board.length, m = board[0].length;
        if (r < 0 || r >= n || c < 0 || c >= m) return false;
        if (visited[r][c] || board[r][c] != word.charAt(idx)) return false;
        if (idx == word.length() - 1) return true;

        visited[r][c] = true;
        for (int k = 0; k < 4; k++) {
            if (dfs(board, word, r + DR[k], c + DC[k], idx + 1, visited)) {
                visited[r][c] = false;
                return true;
            }
        }
        visited[r][c] = false;
        return false;
    }

    public boolean exist(char[][] board, String word) {
        int n = board.length, m = board[0].length;
        boolean[][] visited = new boolean[n][m];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (dfs(board, word, r, c, 0, visited)) return true;
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Returning `true` only after restoring `visited[r][c] = false` keeps shared state clean if the caller checks anything afterward.",
          "Without frequency pruning, impossible queries like `\"AAAAAB\"` on an all-`'A'` grid explore massive dead search trees before returning `false`.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical 4-directional backtracking with an explicit `visited` matrix.",
      },
      complexity: {
        time: "O(N * M * 3^L)",
        space: "O(N * M + L)",
        timeExplanation:
          "From up to `N * M` starts, each step branches into at most 3 unvisited neighbors (never back to parent), yielding `O(N * M * 3^L)` where `L = word.length`.",
        spaceExplanation:
          "The `visited` matrix requires `O(N * M)` space and recursion depth reaches `L`.",
      },
    },
    optimized: {
      label: "In-Place Sentinel Marking + Frequency & Rare-End Pruning",
      intuition: {
        thinking:
          "Two bottlenecks hurt grid word search: (1) allocating a `visited` matrix, and (2) starting DFS from a very frequent starting letter like `'A'` in `\"AAAAAB\"` when the ending letter `'B'` barely appears (or doesn't appear at all!).",
        bruteForceBottleneck:
          "Allocates `O(N * M)` extra memory and launches full exponential DFS even when `board` lacks the required character counts or when starting from the opposite end of `word` has far fewer branches.",
        coreIdea:
          "First check `word.length <= N * M` and compare character frequencies on `board` vs `word`: return `false` immediately if any character is short. If `freq[word.back()] < freq[word.front()]`, reverse `word` so DFS starts from the rarer endpoint! During DFS, overwrite `board[r][c] = '#'` in place and restore it on backtrack.",
        eliminatedWork:
          "Eliminates the `visited` matrix (`O(N * M)` -> `O(L)` space), instantly rejects impossible character multisets in `O(N * M)`, and slashes branching when one endpoint is common and the other is rare.",
        techniqueUsed: "In-Place Sentinel Backtracking + Multiset & Endpoint-Rarity Pruning",
        whyItWorks:
          "Grid adjacency is symmetric: a simple path spelling `word` exists iff the reversed path spells `reverse(word)`. Replacing `board[r][c]` with `'#'` (never a letter) prevents revisiting while restoring the original character on backtrack leaves `board` unmodified.",
        comparisonWithBruteForce:
          "Cuts auxiliary space from `O(N * M + L)` to `O(L)` and prevents worst-case exponential blowups on near-uniform boards with rare trailing characters.",
      },
      visual: {
        title: 'Rare-End Reversal + In-Place "#" Pruning on word = "SEE"',
        caption: "Freq('S')=2, Freq('E')=3 -> keep \"SEE\"; mark visited cells '#' in place.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "chk", x: 320, y: 24, label: "Multiset Check: S<=2, E<=3 OK", highlight: "accent" },
            { id: "s1", x: 145, y: 98, label: "Start (1,0) '#' (was S)", highlight: "warn" },
            { id: "s2", x: 470, y: 98, label: "Start (1,3) '#' (was S)", highlight: "accent" },
            { id: "s1_no", x: 145, y: 175, label: "Neighbors F,A != 'E'", highlight: "pruned" },
            { id: "e1", x: 380, y: 175, label: "(0,3) 'E' -> no 'E' adj", highlight: "pruned" },
            { id: "e2", x: 540, y: 175, label: "(2,3) '#' -> (2,2) 'E'", highlight: "success" },
          ],
          edges: [
            { from: "chk", to: "s1", label: "(1,0)" },
            { from: "chk", to: "s2", label: "(1,3)", highlight: true },
            { from: "s1", to: "s1_no", label: "4-dir", dashed: true },
            { from: "s2", to: "e1", label: "U", dashed: true },
            { from: "s2", to: "e2", label: "D->L", highlight: true },
          ],
        },
        components: [
          { label: "Multiset + Rarity Guard", desc: "Rejects missing letters in O(N*M) and reverses word if tail is rarer than head." },
          { label: "In-Place Sentinel '#'", desc: "Temporarily hides board[r][c] to avoid an extra N x M visited matrix." },
        ],
        walkthroughSteps: [
          "Count letter frequencies across the 3x4 board and verify word needs <= board counts.",
          "Start at (1,0)='S': mark '#', neighbors fail 'E', restore 'S'.",
          "Start at (1,3)='S': mark '#', move down to (2,3)='E' -> left to (2,2)='E', restore cells, return true.",
        ],
      },
      algorithm: {
        steps: [
          "If `word.length() > n * m`, return `false`. Count ASCII letter frequencies (`128` array) across `board` and check every character of `word` is available; return `false` if any count drops below `0`.",
          "Compare board frequency of `word.front()` vs `word.back()`: if `boardFreq[word.front()] > boardFreq[word.back()]`, reverse `word`.",
          "Loop over all `(r, c)` matching `word[0]` and call `dfs(r, c, 0)`.",
          "In `dfs`: save `ch = board[r][c]`, set `board[r][c] = '#'`, check 4 neighbors for `idx + 1`, restore `board[r][c] = ch`, and return result.",
        ],
        pseudocode: `function existOptimized(board, word):
    if length(word) > n * m: return false
    count = array[128] of board character counts
    if count[word[0]] > count[word[last]]:
        reverse(word)
    for ch in word:
        if --count[ch] < 0: return false
    function dfs(r, c, idx):
        if r,c out of bounds or board[r][c] != word[idx]: return false
        if idx == length(word) - 1: return true
        saved = board[r][c]
        board[r][c] = '#'
        found = any dfs(r + dr, c + dc, idx + 1) for 4 neighbors
        board[r][c] = saved
        return found
    for each cell (r, c):
        if board[r][c] == word[0] and dfs(r, c, 0): return true
    return false`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool dfs(vector<vector<char>>& board, const string& word, int r, int c, int idx) {
        int n = static_cast<int>(board.size());
        int m = static_cast<int>(board[0].size());
        if (r < 0 || r >= n || c < 0 || c >= m || board[r][c] != word[idx]) return false;
        if (idx == static_cast<int>(word.size()) - 1) return true;

        char saved = board[r][c];
        board[r][c] = '#';
        static const int dr[4] = {-1, 1, 0, 0};
        static const int dc[4] = {0, 0, -1, 1};
        bool found = false;
        for (int k = 0; k < 4; ++k) {
            if (dfs(board, word, r + dr[k], c + dc[k], idx + 1)) {
                found = true;
                break;
            }
        }
        board[r][c] = saved; // Restore original character before returning
        return found;
    }

public:
    bool exist(vector<vector<char>>& board, string word) {
        int n = static_cast<int>(board.size());
        int m = static_cast<int>(board[0].size());
        if (static_cast<int>(word.size()) > n * m) return false;

        array<int, 128> freq{};
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                ++freq[static_cast<unsigned char>(board[r][c])];
            }
        }
        // Start from the rarer end of word to minimize initial DFS branching
        if (freq[static_cast<unsigned char>(word.front())] >
            freq[static_cast<unsigned char>(word.back())]) {
            reverse(word.begin(), word.end());
        }
        for (char ch : word) {
            if (--freq[static_cast<unsigned char>(ch)] < 0) return false;
        }

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (board[r][c] == word[0] && dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[] DR = {-1, 1, 0, 0};
    private static final int[] DC = {0, 0, -1, 1};

    private static boolean dfs(char[][] board, String word, int r, int c, int idx) {
        int n = board.length, m = board[0].length;
        if (r < 0 || r >= n || c < 0 || c >= m || board[r][c] != word.charAt(idx)) return false;
        if (idx == word.length() - 1) return true;

        char saved = board[r][c];
        board[r][c] = '#';
        boolean found = false;
        for (int k = 0; k < 4; k++) {
            if (dfs(board, word, r + DR[k], c + DC[k], idx + 1)) {
                found = true;
                break;
            }
        }
        board[r][c] = saved; // Restore original character before returning
        return found;
    }

    public boolean exist(char[][] board, String word) {
        int n = board.length, m = board[0].length;
        if (word.length() > n * m) return false;

        int[] freq = new int[128];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                freq[board[r][c]]++;
            }
        }
        // Start from the rarer end of word to minimize initial DFS branching
        if (freq[word.charAt(0)] > freq[word.charAt(word.length() - 1)]) {
            word = new StringBuilder(word).reverse().toString();
        }
        for (int i = 0; i < word.length(); i++) {
            if (--freq[word.charAt(i)] < 0) return false;
        }

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (board[r][c] == word.charAt(0) && dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "The rare-end check compares `freq[word[0]]` vs `freq[word[last]]` BEFORE decrementing `freq` across `word`.",
          "Restoring `board[r][c] = saved` guarantees the caller's matrix is completely intact whether `exist` returns `true` or `false`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical frequency feasibility checks, rare-endpoint reversal, and `'#'` sentinel backtracking.",
      },
      complexity: {
        time: "O(N * M * 3^L)",
        space: "O(L)",
        timeExplanation:
          "Worst-case branching remains `O(N * M * 3^L)`, but frequency checking rejects impossible words in `O(N * M + L)` and rare-end reversal drastically prunes asymmetric paths.",
        spaceExplanation:
          "Uses only `O(1)` (`128`-slot) frequency array and `O(L)` recursion call stack (no `N x M` visited matrix).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Backtracking with separate `visited[N][M]` matrix",
          optimized: "In-place `'#'` masking + multiset & rare-endpoint pruning",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * M * 3^L)` always",
          optimized: "`O(N * M * 3^L)` worst case; `O(N * M)` on character-short inputs",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N * M + L)`",
          optimized: "`O(L)` recursion stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not mutate `board` at all (thread/read-only safe)",
          optimized: "Zero `visited` heap allocation and massive speedup on adversarial grids",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(3^L)` calls on missing chars or dense starting prefixes",
          optimized: "Temporarily mutates `board` during traversal (restored before return)",
        },
      ],
      preferableReason:
        "In-place sentinel marking saves `O(N * M)` space while frequency pruning and rare-endpoint reversal avoid catastrophic DFS blowups on near-uniform boards.",
      tradeoffNote:
        "If `board` lives in read-only memory or concurrent threads read it simultaneously, keep the explicit `visited` matrix from the brute-force solution.",
    },
    takeaways: {
      keyConcept:
        "Always restore grid marks on backtrack so unrelated branches stay valid, and exploit path-reversal symmetry (`reverse(word)`) when one endpoint is far rarer.",
      algorithmicPattern: "Grid Backtracking with In-Place Sentinel & Symmetry Pruning",
      commonMistakes: [
        "Marking a cell visited AFTER looping or forgetting to unmark when a branch returns `true` (leaving `board` mutated!).",
        "Checking `idx == word.length()` before validating `board[r][c]` on a 1-character word on an out-of-bounds cell.",
      ],
      edgeCases: [
        "`1 x 1` grid with `word` of length 1 (matching and non-matching).",
        "`word` longer than `n * m`: instant `false` without starting DFS.",
        "Adversarial `\"AAAA...AB\"` on an all-`'A'` grid: multiset check rejects in `O(N * M)`.",
      ],
      interviewTips: [
        "Bring up why branching factor is `3` (not `4`) after the first cell: you never step immediately back to the predecessor.",
        "Explain the rare-endpoint reversal optimization—interviewers love seeing symmetry exploited for practical pruning.",
      ],
      relatedProblemIds: ["rat-in-a-maze", "n-queen", "sudoko-solver"],
    },
  },
  {
    id: "n-queen",
    sequenceNumber: 160,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "N Queen",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Constraint Satisfaction"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/n-queen",
      leetcodeUrl: "https://leetcode.com/problems/n-queens/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Place `n` queens on an `n x n` chessboard such that no two queens attack each other horizontally, vertically, or diagonally. Return all distinct valid board configurations, using `'Q'` for a queen and `'.'` for an empty square.",
      inputFormat:
        "An integer `n` representing the board side length and number of queens.",
      outputFormat:
        "Return a list of all distinct valid `n x n` boards, each represented as `n` strings of length `n`. Return an empty list if no configuration exists.",
      constraints: [
        "1 <= n <= 9",
      ],
      examples: [
        {
          input: "n = 4",
          output: '[[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]',
          explanation:
            "Exactly two distinct placements of 4 non-attacking queens exist on a 4x4 board.",
        },
        {
          input: "n = 2",
          output: "[]",
          explanation:
            "On a 2x2 board, placing one queen attacks every square in the other row, so no valid placement exists.",
        },
        {
          input: "n = 1",
          output: '[["Q"]]',
          explanation:
            "A single queen trivially occupies the sole 1x1 cell.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<string>> solveNQueens(int n)` | Java: `public List<List<String>> solveNQueens(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Row-by-Row Backtracking with Linear Board Attack Scans",
      intuition: {
        thinking:
          "Since each row must contain exactly one queen, we can decide which column holds the queen in row `0`, then row `1`, and so on. Before putting a queen at `(row, col)`, how do we verify she is safe?",
        coreIdea:
          "Recurse row by row (`row = 0 .. n - 1`). For each candidate `col` in `0 .. n - 1`, call `isSafe(board, row, col)` to scan straight up the column, up-left diagonal, and up-right diagonal for any existing `'Q'`. If safe, place `'Q'`, recurse `row + 1`, and reset to `'.'`.",
        whyItWorks:
          "Processing strictly one row per recursion level guarantees no two queens share a row. Scanning upward in the column and both upper diagonals checks every previously placed queen in rows `0 .. row - 1`.",
      },
      visual: {
        title: "N-Queens Backtracking Tree for n = 4",
        caption: "Placing Q at (0,0) eventually dead-ends; placing Q at (0,1) yields the first valid solution.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 265,
          nodes: [
            { id: "r", x: 330, y: 24, label: "row=0 (empty 4x4)", highlight: "accent" },
            { id: "c0", x: 165, y: 95, label: "Q@(0,0)", highlight: "warn" },
            { id: "c1", x: 470, y: 95, label: "Q@(0,1)", highlight: "accent" },
            { id: "c0_2", x: 80, y: 170, label: "Q@(1,2) -> r2 dead", highlight: "pruned" },
            { id: "c0_3", x: 235, y: 170, label: "Q@(1,3) -> r2(1)->r3 dead", highlight: "pruned" },
            { id: "c1_3", x: 470, y: 170, label: "Q@(1,3) -> Q@(2,0)", highlight: "accent" },
            { id: "sol1", x: 470, y: 238, label: "Q@(3,2) -> Solution 1!", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "c0", label: "col=0" },
            { from: "r", to: "c1", label: "col=1", highlight: true },
            { from: "c0", to: "c0_2", label: "col=2", dashed: true },
            { from: "c0", to: "c0_3", label: "col=3", dashed: true },
            { from: "c1", to: "c1_3", label: "col=3,0", highlight: true },
            { from: "c1_3", to: "sol1", label: "col=2", highlight: true },
          ],
        },
        components: [
          { label: "Row-Level Recursion", desc: "Guarantees one queen per row, cutting candidates from n^2 cells to n columns per row." },
          { label: "isSafe Upward Scan", desc: "Walks O(N) steps up column, upper-left, and upper-right diagonals before placing Q." },
        ],
        walkthroughSteps: [
          "At row=0, trying col=0 places Q at (0,0); row=1 can try col=2 or col=3, both of which stall before row 3.",
          "Backtrack to row=0 and try col=1: row=1 forces col=3, row=2 forces col=0, row=3 forces col=2.",
          "Reaching row=4 emits [\".Q..\", \"...Q\", \"Q...\", \"..Q.\"]; symmetric col=2 yields the second solution.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an `n x n` board filled with `'.'`.",
          "Implement `isSafe(board, r, c, n)` checking `(r-1..0, c)`, `(r-k, c-k)`, and `(r-k, c+k)` for `'Q'`.",
          "In `dfs(row)`: if `row == n`, add a copy of `board` to `ans` and return.",
          "For `col` from `0` to `n - 1`: if `isSafe(board, row, col, n)`, set `board[row][col] = 'Q'`, call `dfs(row + 1)`, and reset `board[row][col] = '.'`.",
        ],
        pseudocode: `function solveNQueensBrute(n):
    board = n x n grid of '.'
    ans = []
    function isSafe(r, c):
        for i in 0..r-1: if board[i][c] == 'Q': return false
        for (i, j) = (r-1, c-1) while i>=0 and j>=0: if board[i][j] == 'Q': return false
        for (i, j) = (r-1, c+1) while i>=0 and j<n:  if board[i][j] == 'Q': return false
        return true
    function dfs(r):
        if r == n: ans.push(copy(board)); return
        for c in 0..n-1:
            if isSafe(r, c):
                board[r][c] = 'Q'
                dfs(r + 1)
                board[r][c] = '.'
    dfs(0)
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isSafe(const vector<string>& board, int r, int c, int n) {
        for (int i = 0; i < r; ++i) {
            if (board[i][c] == 'Q') return false;
        }
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; --i, --j) {
            if (board[i][j] == 'Q') return false;
        }
        for (int i = r - 1, j = c + 1; i >= 0 && j < n; --i, ++j) {
            if (board[i][j] == 'Q') return false;
        }
        return true;
    }

    static void dfs(int r, int n, vector<string>& board, vector<vector<string>>& ans) {
        if (r == n) {
            ans.push_back(board);
            return;
        }
        for (int c = 0; c < n; ++c) {
            if (isSafe(board, r, c, n)) {
                board[r][c] = 'Q';
                dfs(r + 1, n, board, ans);
                board[r][c] = '.';
            }
        }
    }

public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> ans;
        vector<string> board(n, string(n, '.'));
        dfs(0, n, board, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isSafe(char[][] board, int r, int c, int n) {
        for (int i = 0; i < r; i++) {
            if (board[i][c] == 'Q') return false;
        }
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) {
            if (board[i][j] == 'Q') return false;
        }
        for (int i = r - 1, j = c + 1; i >= 0 && j < n; i--, j++) {
            if (board[i][j] == 'Q') return false;
        }
        return true;
    }

    private static void dfs(int r, int n, char[][] board, List<List<String>> ans) {
        if (r == n) {
            List<String> snapshot = new ArrayList<>(n);
            for (int i = 0; i < n; i++) snapshot.add(new String(board[i]));
            ans.add(snapshot);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (isSafe(board, r, c, n)) {
                board[r][c] = 'Q';
                dfs(r + 1, n, board, ans);
                board[r][c] = '.';
            }
        }
    }

    public List<List<String>> solveNQueens(int n) {
        List<List<String>> ans = new ArrayList<>();
        char[][] board = new char[n][n];
        for (char[] row : board) Arrays.fill(row, '.');
        dfs(0, n, board, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Only upper rows `0 .. r - 1` need checking because lower rows are guaranteed empty.",
          "Every validity test repeats three `O(N)` loops (`<= 3 * N` cell inspections per candidate placement).",
        ],
        equivalenceNote:
          "Both C++ and Java run identical row-wise backtracking with linear upward column/diagonal scans.",
      },
      complexity: {
        time: "O(N! * N)",
        space: "O(N^2)",
        timeExplanation:
          "At most `N!` queen column permutations are explored, and each placement runs up to `O(N)` scanning for safety.",
        spaceExplanation:
          "Stores the `N x N` board and `O(N)` recursion call stack (excluding the returned solutions).",
      },
    },
    optimized: {
      label: "O(1) Column & Diagonal Lookup Hashing Arrays",
      intuition: {
        thinking:
          "Notice that every square along a top-left-to-bottom-right diagonal shares the exact same difference `row - col`, and every anti-diagonal shares the same sum `row + col`. Can we check all three attack lines in `O(1)`?",
        bruteForceBottleneck:
          "Scans up to `3 * N` cells via three loops inside `isSafe` for every single `(row, col)` candidate tested in the search tree.",
        coreIdea:
          "Maintain three boolean occupancy arrays: `colUsed[n]`, `diag1[2*n - 1]` (main diagonal `r - c + n - 1`), and `diag2[2*n - 1]` (anti-diagonal `r + c`). Checking safety and toggling occupancy when placing/removing a queen each take `O(1)` time.",
        eliminatedWork:
          "Completely eliminates the `O(N)` `isSafe` board traversal loops at every recursive step.",
        techniqueUsed: "Diagonal Index Hashing (`r - c + n - 1` and `r + c`) + Backtracking",
        whyItWorks:
          "Because `0 <= r, c < n`, `r - c` lies in `[-(n - 1), n - 1]`, so adding `n - 1` maps each main diagonal bijectively to `[0, 2n - 2]`; similarly `r + c` maps each anti-diagonal bijectively to `[0, 2n - 2]`.",
        comparisonWithBruteForce:
          "Drops per-candidate safety validation from `O(N)` to `O(1)` using only `5n - 2` booleans, significantly speeding up larger boards.",
      },
      visual: {
        title: "O(1) Diagonal Hashing Trace on n = 4",
        caption: "Three O(1) boolean lookups replace all upward row/diagonal loops.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 320, y: 24, label: "colUsed=0, d1=0, d2=0", highlight: "accent" },
            { id: "p0", x: 160, y: 98, label: "r=0,c=0: col[0],d1[3],d2[0]", highlight: "warn" },
            { id: "p1", x: 470, y: 98, label: "r=0,c=1: col[1],d1[2],d2[1]", highlight: "accent" },
            { id: "x0", x: 160, y: 175, label: "r=1,c=0/1 hit O(1) skip", highlight: "pruned" },
            { id: "ok1", x: 470, y: 175, label: "r=1,c=3: col[3],d1[1],d2[4] free", highlight: "accent" },
            { id: "done", x: 470, y: 228, label: "r=2,c=0 & r=3,c=2 -> Emit!", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "p0", label: "c=0" },
            { from: "r", to: "p1", label: "c=1", highlight: true },
            { from: "p0", to: "x0", label: "blocked", dashed: true },
            { from: "p1", to: "ok1", label: "c=3 O(1)", highlight: true },
            { from: "ok1", to: "done", label: "0, 2", highlight: true },
          ],
        },
        components: [
          { label: "colUsed[c]", desc: "True if column c already hosts a queen in rows 0..r-1." },
          { label: "diag1[r-c+n-1] & diag2[r+c]", desc: "Maps main and anti-diagonals to unique integer slots for O(1) attack checks." },
        ],
        walkthroughSteps: [
          "Place Q at (0,1): set colUsed[1] = diag1[2] = diag2[1] = true in O(1).",
          "At row=1, c=0 hits diag2[1], c=1 hits colUsed[1], c=2 hits diag1[2]; only c=3 passes in O(1).",
          "Continue through row=2 (c=0) and row=3 (c=2), unmarking flags cleanly on backtrack.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `colUsed[n]`, `diag1[2 * n - 1]`, and `diag2[2 * n - 1]` initialized to `false`, plus `board[n][n]` of `'.'`.",
          "In `dfs(r)`: if `r == n`, snapshot `board` into `ans` and return.",
          "For `c = 0 .. n - 1`: compute `d1 = r - c + n - 1` and `d2 = r + c`. If `colUsed[c] || diag1[d1] || diag2[d2]`, skip in `O(1)`.",
          "Mark all three flags `true` and set `board[r][c] = 'Q'`, recurse `dfs(r + 1)`, then reset all three flags to `false` and `board[r][c] = '.'`.",
        ],
        pseudocode: `function solveNQueensHashed(n):
    colUsed = bool[n], diag1 = bool[2*n-1], diag2 = bool[2*n-1]
    board = n x n '.'
    ans = []
    function dfs(r):
        if r == n: ans.push(copy(board)); return
        for c in 0..n-1:
            d1 = r - c + n - 1
            d2 = r + c
            if colUsed[c] or diag1[d1] or diag2[d2]: continue
            colUsed[c] = diag1[d1] = diag2[d2] = true
            board[r][c] = 'Q'
            dfs(r + 1)
            board[r][c] = '.'
            colUsed[c] = diag1[d1] = diag2[d2] = false
    dfs(0)
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int r, int n, vector<string>& board,
                    vector<bool>& colUsed, vector<bool>& diag1, vector<bool>& diag2,
                    vector<vector<string>>& ans) {
        if (r == n) {
            ans.push_back(board);
            return;
        }
        for (int c = 0; c < n; ++c) {
            int d1 = r - c + n - 1;
            int d2 = r + c;
            if (colUsed[c] || diag1[d1] || diag2[d2]) continue;

            colUsed[c] = diag1[d1] = diag2[d2] = true;
            board[r][c] = 'Q';
            dfs(r + 1, n, board, colUsed, diag1, diag2, ans);
            board[r][c] = '.';
            colUsed[c] = diag1[d1] = diag2[d2] = false;
        }
    }

public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> ans;
        vector<string> board(n, string(n, '.'));
        vector<bool> colUsed(n, false);
        vector<bool> diag1(2 * n - 1, false);
        vector<bool> diag2(2 * n - 1, false);
        dfs(0, n, board, colUsed, diag1, diag2, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int r, int n, char[][] board,
                            boolean[] colUsed, boolean[] diag1, boolean[] diag2,
                            List<List<String>> ans) {
        if (r == n) {
            List<String> snapshot = new ArrayList<>(n);
            for (int i = 0; i < n; i++) snapshot.add(new String(board[i]));
            ans.add(snapshot);
            return;
        }
        for (int c = 0; c < n; c++) {
            int d1 = r - c + n - 1;
            int d2 = r + c;
            if (colUsed[c] || diag1[d1] || diag2[d2]) continue;

            colUsed[c] = diag1[d1] = diag2[d2] = true;
            board[r][c] = 'Q';
            dfs(r + 1, n, board, colUsed, diag1, diag2, ans);
            board[r][c] = '.';
            colUsed[c] = diag1[d1] = diag2[d2] = false;
        }
    }

    public List<List<String>> solveNQueens(int n) {
        List<List<String>> ans = new ArrayList<>();
        char[][] board = new char[n][n];
        for (char[] row : board) Arrays.fill(row, '.');
        boolean[] colUsed = new boolean[n];
        boolean[] diag1 = new boolean[2 * n - 1];
        boolean[] diag2 = new boolean[2 * n - 1];
        dfs(0, n, board, colUsed, diag1, diag2, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Offsetting `r - c` by `n - 1` keeps `d1` strictly within `[0, 2n - 2]`, avoiding negative array indices.",
          "For even tighter constant factors (like counting N-Queens II), `colUsed`, `diag1`, and `diag2` can be packed into three integer bitmasks.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical O(1) column and diagonal occupancy hashing, producing identical board configurations in identical order.",
      },
      complexity: {
        time: "O(N!)",
        space: "O(N^2)",
        timeExplanation:
          "Each candidate placement is validated in `O(1)` rather than `O(N)`, bounding node work by `O(N!)` (plus `O(N^2)` copying only at valid solution leaves).",
        spaceExplanation:
          "Working board uses `O(N^2)` characters and the three occupancy arrays plus call stack take `O(N)` space (or `O(N)` total if only column indices `queens[r]` are stored until formatting leaves).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Row backtracking with `O(N)` upward column/diagonal scans",
          optimized: "Row backtracking with `O(1)` diagonal-hash arrays",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N! * N)`",
          optimized: "`O(N!)` (plus `O(N^2)` per emitted valid board)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N^2)` working board + `O(N)` stack",
          optimized: "`O(N^2)` working board + `5N - 2` hash flags",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no diagonal index math",
          optimized: "Instant `O(1)` conflict check; directly extends to bitwise N-Queens",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeats `O(N)` loops at every tried square",
          optimized: "Requires remembering `(r - c + n - 1)` and `(r + c)` formulas",
        },
      ],
      preferableReason:
        "Diagonal hashing cuts safety validation from `O(N)` to `O(1)` per trial placement and naturally bridges to bitmask-accelerated backtracking.",
      tradeoffNote:
        "You can reduce working memory even further from `O(N^2)` to `O(N)` by storing just `int cols[n]` during recursion and building the `N` strings only at `r == n`.",
    },
    takeaways: {
      keyConcept:
        "All cells on a main diagonal share constant `r - c`, and all cells on an anti-diagonal share constant `r + c`, enabling `O(1)` attack checks.",
      algorithmicPattern: "Constraint Satisfaction Backtracking with Diagonal Hashing",
      commonMistakes: [
        "Using `r - c` directly as an array index without adding `n - 1`, causing negative out-of-bounds access.",
        "Sizing `diag1` and `diag2` as `n` instead of `2 * n - 1`.",
      ],
      edgeCases: [
        "`n = 1`: returns `[[\"Q\"]]`.",
        "`n = 2` and `n = 3`: no valid solution exists, returning empty list `[]`.",
        "`n = 9`: produces 352 distinct boards without exceeding time limits.",
      ],
      interviewTips: [
        "Explain both the `O(N)` scan and the `O(1)` `(r - c + n - 1)` / `(r + c)` optimization cleanly.",
        "Mention bitmask optimization (`avail = ~ (cols | d1 | d2) & allMask`, `bit = avail & -avail`) if asked how to push `n` to `14+`.",
      ],
      relatedProblemIds: ["sudoko-solver", "m-coloring-problem", "rat-in-a-maze"],
    },
  },
  {
    id: "rat-in-a-maze",
    sequenceNumber: 161,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "Rat in a Maze",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Constraint Satisfaction"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rat-in-a-maze",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/rat-in-a-maze",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an `n x n` binary grid where `1` indicates an open cell and `0` indicates a blocked cell, find all simple paths from `(0, 0)` to `(n - 1, n - 1)` using moves `'U'` (up), `'D'` (down), `'L'` (left), and `'R'` (right) without revisiting any cell in the same path.",
      inputFormat:
        "An `n x n` integer matrix `grid` containing only `0` and `1`.",
      outputFormat:
        "Return a list of all valid path strings in lexicographical order, or an empty list if no path exists.",
      constraints: [
        "2 <= n <= 5",
        "0 <= grid[i][j] <= 1",
      ],
      examples: [
        {
          input: "n = 4, grid = [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]",
          output: '["DDRDRR", "DRDDRR"]',
          explanation:
            "Two valid paths connect (0,0) to (3,3): (0,0)->(1,0)->(2,0)->(2,1)->(3,1)->(3,2)->(3,3) (\"DDRDRR\") and (0,0)->(1,0)->(1,1)->(2,1)->(3,1)->(3,2)->(3,3) (\"DRDDRR\").",
        },
        {
          input: "n = 2, grid = [[1,0],[1,0]]",
          output: "[]",
          explanation:
            "Destination (1,1) is blocked (0), so no valid path exists.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<string> findPath(vector<vector<int>>& grid)` | Java: `public List<String> findPath(int[][] grid)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Arbitrary-Order DFS with Visited Matrix + Final Sort",
      intuition: {
        thinking:
          "How can we discover every simple path from `(0, 0)` to `(n - 1, n - 1)`? At each open cell, try all 4 directions while preventing cycles with a `visited` matrix, then sort collected path strings.",
        coreIdea:
          "First check if `grid[0][0] == 0` or `grid[n-1][n-1] == 0` (return empty). Use an `n x n` boolean `visited` array and recurse in arbitrary order (`U, R, D, L`), appending valid paths at `(n - 1, n - 1)`, then sort `ans` lexicographically at the end.",
        whyItWorks:
          "Exploring all unvisited open neighbors generates every simple path from `(0, 0)` to `(n - 1, n - 1)`, and sorting the output list guarantees lexicographical ordering regardless of exploration order.",
      },
      visual: {
        title: "Maze Exploration Tree on 4x4 Example Grid",
        caption: "Only open unvisited cells branch; dead ends backtrack cleanly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 320, y: 24, label: '(0,0) ""', highlight: "accent" },
            { id: "d1", x: 240, y: 95, label: '(1,0) "D"', highlight: "accent" },
            { id: "r1", x: 470, y: 95, label: "(0,1)=0 blocked", highlight: "pruned" },
            { id: "dd", x: 130, y: 168, label: '(2,0) "DD"', highlight: "accent" },
            { id: "dr", x: 350, y: 168, label: '(1,1) "DR"', highlight: "accent" },
            { id: "p1", x: 130, y: 225, label: '"DDRDRR" goal!', highlight: "success" },
            { id: "p2", x: 350, y: 225, label: '"DRDDRR" goal!', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "d1", label: "D", highlight: true },
            { from: "r", to: "r1", label: "R", dashed: true },
            { from: "d1", to: "dd", label: "D", highlight: true },
            { from: "d1", to: "dr", label: "R", highlight: true },
            { from: "dd", to: "p1", label: "RDRR", highlight: true },
            { from: "dr", to: "p2", label: "DDRR", highlight: true },
          ],
        },
        components: [
          { label: "visited[n][n]", desc: "Prevents revisiting any cell along the current path." },
          { label: "Post-Search Sort", desc: "Sorts collected strings at the end when directions aren't tried alphabetically." },
        ],
        walkthroughSteps: [
          "From (0,0), right (0,1) is 0 (blocked); only down (1,0) is open -> \"D\".",
          "From (1,0), down (2,0) leads to \"DDRDRR\" and right (1,1) leads to \"DRDDRR\".",
          "Sort collected paths at the end to ensure lexicographical order.",
        ],
      },
      algorithm: {
        steps: [
          "If `grid` is empty, `grid[0][0] == 0`, or `grid[n-1][n-1] == 0`, return `[]`.",
          "Allocate `visited[n][n]` and mark `visited[0][0] = true`.",
          "In `dfs(r, c, path)`: if `(r, c) == (n - 1, n - 1)`, push `path` into `ans` and return.",
          "Try all 4 directions: if `(nr, nc)` is inside `[0, n)`, `grid[nr][nc] == 1`, and `!visited[nr][nc]`, mark visited, append move character, recurse, unmark visited, and pop move character. Sort `ans` before returning.",
        ],
        pseudocode: `function findPathBrute(grid):
    n = length(grid)
    if n == 0 or grid[0][0] == 0 or grid[n-1][n-1] == 0: return []
    visited = n x n false matrix
    ans = []
    function dfs(r, c, path):
        if r == n - 1 and c == n - 1:
            ans.push(path)
            return
        for (dr, dc, move) in [(-1,0,'U'), (0,1,'R'), (1,0,'D'), (0,-1,'L')]:
            nr = r + dr, nc = c + dc
            if nr in 0..n-1 and nc in 0..n-1 and grid[nr][nc] == 1 and not visited[nr][nc]:
                visited[nr][nc] = true
                dfs(nr, nc, path + move)
                visited[nr][nc] = false
    visited[0][0] = true
    dfs(0, 0, "")
    sort(ans)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int r, int c, int n, const vector<vector<int>>& grid,
                    vector<vector<bool>>& visited, string& path, vector<string>& ans) {
        if (r == n - 1 && c == n - 1) {
            ans.push_back(path);
            return;
        }
        static const int dr[4] = {-1, 0, 1, 0};
        static const int dc[4] = {0, 1, 0, -1};
        static const char moves[4] = {'U', 'R', 'D', 'L'};

        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                grid[nr][nc] == 1 && !visited[nr][nc]) {
                visited[nr][nc] = true;
                path.push_back(moves[k]);
                dfs(nr, nc, n, grid, visited, path, ans);
                path.pop_back();
                visited[nr][nc] = false;
            }
        }
    }

public:
    vector<string> findPath(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        if (n == 0 || grid[0][0] == 0 || grid[n - 1][n - 1] == 0) return {};

        vector<vector<bool>> visited(n, vector<bool>(n, false));
        vector<string> ans;
        string path;
        visited[0][0] = true;
        dfs(0, 0, n, grid, visited, path, ans);
        sort(ans.begin(), ans.end());
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[] DR = {-1, 0, 1, 0};
    private static final int[] DC = {0, 1, 0, -1};
    private static final char[] MOVES = {'U', 'R', 'D', 'L'};

    private static void dfs(int r, int c, int n, int[][] grid,
                            boolean[][] visited, StringBuilder path, List<String> ans) {
        if (r == n - 1 && c == n - 1) {
            ans.add(path.toString());
            return;
        }
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k];
            int nc = c + DC[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n &&
                grid[nr][nc] == 1 && !visited[nr][nc]) {
                visited[nr][nc] = true;
                path.append(MOVES[k]);
                dfs(nr, nc, n, grid, visited, path, ans);
                path.deleteCharAt(path.length() - 1);
                visited[nr][nc] = false;
            }
        }
    }

    public List<String> findPath(int[][] grid) {
        int n = grid.length;
        List<String> ans = new ArrayList<>();
        if (n == 0 || grid[0][0] == 0 || grid[n - 1][n - 1] == 0) return ans;

        boolean[][] visited = new boolean[n][n];
        visited[0][0] = true;
        dfs(0, 0, n, grid, visited, new StringBuilder(), ans);
        Collections.sort(ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Checking `grid[n - 1][n - 1] == 0` up front avoids exploring any paths when the destination itself is blocked.",
          "Exploring `'U', 'R', 'D', 'L'` requires `sort(ans)` afterward because `'D' < 'L' < 'R' < 'U'` alphabetically.",
        ],
        equivalenceNote:
          "Both C++ and Java explore all simple paths with an external `visited` grid and sort emitted paths lexicographically.",
      },
      complexity: {
        time: "O(4^(N^2) + K * N^2 * log K)",
        space: "O(N^2)",
        timeExplanation:
          "Each of up to `N^2` cells has up to 3 unvisited exits (`O(3^(N^2))` / bounded by `O(4^(N^2))`), and sorting `K` valid paths adds `O(K * N^2 * log K)`.",
        spaceExplanation:
          "Requires `visited[n][n]` (`O(N^2)`) plus `O(N^2)` recursion depth and path string buffer (excluding output).",
      },
    },
    optimized: {
      label: "Lexicographical Direction Order ('D','L','R','U') + In-Place Grid Marking",
      intuition: {
        thinking:
          "Notice that `'D' < 'L' < 'R' < 'U'` in ASCII alphabetical order! If we branch in that exact order, are paths already emitted sorted? And do we even need the separate `visited` matrix?",
        bruteForceBottleneck:
          "Allocates a separate `n x n` boolean `visited` array and runs an extra `O(K * L * log K)` string sort over all discovered paths.",
        coreIdea:
          "Explore neighbors strictly in `'D'`, `'L'`, `'R'`, `'U'` order so DFS naturally emits every valid path in sorted lexicographical order without post-sorting. Mark the active cell in place (`grid[r][c] = 0`) upon entry and restore `grid[r][c] = 1` upon backtrack.",
        eliminatedWork:
          "Eliminates the `visited[n][n]` allocation and removes the post-DFS `sort(ans)` pass completely.",
        techniqueUsed: "Lexicographical DFS Ordering + In-Place Cell Blocking",
        whyItWorks:
          "Because every path emitted down an earlier alphabetical direction `'D'` has `'D'` before any path starting with `'L'`, `'R'`, or `'U'` at the first point of divergence, DFS output is intrinsically sorted. Temporarily setting `grid[r][c] = 0` treats the active cell identically to a wall until backtracking restores `1`.",
        comparisonWithBruteForce:
          "Removes `O(K * L * log K)` sorting overhead and saves `n x n` `visited` memory while keeping `grid` completely unchanged after completion.",
      },
      visual: {
        title: "Sorted DFS ('D','L','R','U') + In-Place Blocking",
        caption: "Trying D -> L -> R -> U emits \"DDRDRR\" before \"DRDDRR\" directly with zero sort.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 320, y: 24, label: "(0,0) grid=0", highlight: "accent" },
            { id: "d1", x: 185, y: 95, label: '(1,0) "D", grid=0', highlight: "accent" },
            { id: "r1", x: 470, y: 95, label: "L:oob, R:(0,1)=0, U:oob", highlight: "pruned" },
            { id: "dd", x: 100, y: 168, label: '(2,0) "DD"', highlight: "accent" },
            { id: "dr", x: 280, y: 168, label: '(1,1) "DR"', highlight: "accent" },
            { id: "out1", x: 100, y: 226, label: '1st emit: "DDRDRR"', highlight: "success" },
            { id: "out2", x: 280, y: 226, label: '2nd emit: "DRDDRR"', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "d1", label: "1. D", highlight: true },
            { from: "r", to: "r1", label: "2-4 L,R,U", dashed: true },
            { from: "d1", to: "dd", label: "1. D", highlight: true },
            { from: "d1", to: "dr", label: "3. R", highlight: true },
            { from: "dd", to: "out1", label: "RDRR", highlight: true },
            { from: "dr", to: "out2", label: "DDRR", highlight: true },
          ],
        },
        components: [
          { label: "D-L-R-U Order", desc: "ASCII order ('D' < 'L' < 'R' < 'U') emits solutions sorted automatically." },
          { label: "In-Place Mark grid[r][c] = 0", desc: "Blocks re-entry along current path and restores 1 on backtrack." },
        ],
        walkthroughSteps: [
          "Set grid[0][0] = 0 and test D, L, R, U in order; only D -> (1,0) is open.",
          "At (1,0), D -> (2,0) explores before R -> (1,1), emitting \"DDRDRR\" first.",
          "Restore grid[1][0], continue R -> (1,1) to emit \"DRDDRR\", leaving grid restored.",
        ],
      },
      algorithm: {
        steps: [
          "Return `[]` immediately if `n == 0`, `grid[0][0] == 0`, or `grid[n-1][n-1] == 0`.",
          "Mark `grid[0][0] = 0` and call `dfs(0, 0)` using fixed direction array `D, L, R, U` (`(+1,0), (0,-1), (0,+1), (-1,0)`).",
          "At `(n - 1, n - 1)`, append `path` to `ans` and return.",
          "For each `(nr, nc)` in `[0, n)` with `grid[nr][nc] == 1`: set `grid[nr][nc] = 0`, push move char, recurse `dfs(nr, nc)`, pop move char, and restore `grid[nr][nc] = 1`.",
          "Restore `grid[0][0] = 1` before returning `ans`.",
        ],
        pseudocode: `function findPathOptimized(grid):
    n = length(grid)
    if n == 0 or grid[0][0] == 0 or grid[n-1][n-1] == 0: return []
    ans = []
    dirs = [(1, 0, 'D'), (0, -1, 'L'), (0, 1, 'R'), (-1, 0, 'U')]
    function dfs(r, c, path):
        if r == n - 1 and c == n - 1:
            ans.push(copy(path))
            return
        for (dr, dc, ch) in dirs:
            nr = r + dr, nc = c + dc
            if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 1:
                grid[nr][nc] = 0
                path.push(ch)
                dfs(nr, nc, path)
                path.pop()
                grid[nr][nc] = 1
    grid[0][0] = 0
    dfs(0, 0, "")
    grid[0][0] = 1
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int r, int c, int n, vector<vector<int>>& grid,
                    string& path, vector<string>& ans) {
        if (r == n - 1 && c == n - 1) {
            ans.push_back(path);
            return;
        }
        // D < L < R < U guarantees lexicographically sorted output without sorting
        static const int dr[4] = {1, 0, 0, -1};
        static const int dc[4] = {0, -1, 1, 0};
        static const char moves[4] = {'D', 'L', 'R', 'U'};

        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                grid[nr][nc] = 0;
                path.push_back(moves[k]);
                dfs(nr, nc, n, grid, path, ans);
                path.pop_back();
                grid[nr][nc] = 1;
            }
        }
    }

public:
    vector<string> findPath(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        if (n == 0 || grid[0][0] == 0 || grid[n - 1][n - 1] == 0) return {};

        vector<string> ans;
        string path;
        grid[0][0] = 0;
        dfs(0, 0, n, grid, path, ans);
        grid[0][0] = 1; // Leave input grid unchanged
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    // D < L < R < U guarantees lexicographically sorted output without sorting
    private static final int[] DR = {1, 0, 0, -1};
    private static final int[] DC = {0, -1, 1, 0};
    private static final char[] MOVES = {'D', 'L', 'R', 'U'};

    private static void dfs(int r, int c, int n, int[][] grid,
                            StringBuilder path, List<String> ans) {
        if (r == n - 1 && c == n - 1) {
            ans.add(path.toString());
            return;
        }
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k];
            int nc = c + DC[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                grid[nr][nc] = 0;
                path.append(MOVES[k]);
                dfs(nr, nc, n, grid, path, ans);
                path.deleteCharAt(path.length() - 1);
                grid[nr][nc] = 1;
            }
        }
    }

    public List<String> findPath(int[][] grid) {
        int n = grid.length;
        List<String> ans = new ArrayList<>();
        if (n == 0 || grid[0][0] == 0 || grid[n - 1][n - 1] == 0) return ans;

        grid[0][0] = 0;
        dfs(0, 0, n, grid, new StringBuilder(), ans);
        grid[0][0] = 1; // Leave input grid unchanged
        return ans;
    }
}`,
        lineByLineNotes: [
          "Notice `(0, 0)` is marked `0` BEFORE `dfs(0, 0)` so the rat never moves back into `(0, 0)` via `'U'` or `'L'`.",
          "Direction order `D, L, R, U` relies on `'D' (68) < 'L' (76) < 'R' (82) < 'U' (85)`, making post-sorting unnecessary.",
        ],
        equivalenceNote:
          "Both C++ and Java emit the exact same lexicographical path sequence directly using `D, L, R, U` priority and in-place grid toggling.",
      },
      complexity: {
        time: "O(3^(N^2))",
        space: "O(N^2)",
        timeExplanation:
          "Every cell has at most 3 unvisited neighbors (never back to the incoming cell), bounding search nodes by `O(3^(N^2))` with zero post-sort cost.",
        spaceExplanation:
          "Only `O(N^2)` recursion stack depth + `path` buffer (`<= N^2 - 1` chars); eliminates the `visited` matrix.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Arbitrary-order DFS + `visited[N][N]` + `sort(ans)`",
          optimized: "`D, L, R, U` sorted DFS + in-place `grid[r][c] = 0` marking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(4^(N^2) + K * N^2 * log K)`",
          optimized: "`O(3^(N^2))` with zero sorting",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N^2)` visited matrix + `O(N^2)` stack",
          optimized: "`O(N^2)` stack only (no `visited` matrix)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Leaves input `grid` completely untouched during execution",
          optimized: "Zero extra `visited` matrix and naturally sorted emission",
        },
        {
          parameter: "Limitations",
          bruteForce: "Extra `O(N^2)` allocation and `O(K log K)` sort",
          optimized: "Temporarily modifies `grid` during recursion (restored on exit)",
        },
      ],
      preferableReason:
        "Ordering directions `'D', 'L', 'R', 'U'` guarantees sorted output directly from DFS, and marking `grid[r][c] = 0` in place removes the `visited` matrix.",
      tradeoffNote:
        "If `grid` is immutable/shared across threads, keep `visited[n][n]` while still adopting `D, L, R, U` order to eliminate the final sort.",
    },
    takeaways: {
      keyConcept:
        "Choose DFS branch order (`D, L, R, U`) to match required output order and use temporary in-place `0` marking to prevent revisiting `(0, 0)` or intermediate cells.",
      algorithmicPattern: "Sorted-Branch Grid Backtracking",
      commonMistakes: [
        "Forgetting to mark `(0, 0)` visited before the first recursive step, allowing `(0,0) -> (1,0) -> (0,0)` loops!",
        "Leaving `grid[0][0] == 0` unguarded—when the start cell is blocked, no path can ever start.",
      ],
      edgeCases: [
        "`grid[0][0] == 0` or `grid[n-1][n-1] == 0`: immediately returns `[]`.",
        "All `1`s in `2x2`: returns `[\"DR\", \"RD\"]`.",
        "Disconnected open cells with unreachable destination: returns `[]`.",
      ],
      interviewTips: [
        "Point out immediately that `'D' < 'L' < 'R' < 'U'` in alphabetical order saves calling `sort()` at the end.",
        "Always check both start `(0,0)` and target `(n-1,n-1)` before starting DFS.",
      ],
      relatedProblemIds: ["word-search", "n-queen", "m-coloring-problem"],
    },
  },
  {
    id: "m-coloring-problem",
    sequenceNumber: 162,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "M Coloring Problem",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Constraint Satisfaction"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/m-coloring-problem",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an undirected graph with `n` vertices (`0` to `n - 1`), an edge list `edges` of `[u, v]` pairs, and an integer `m`, determine whether every vertex can be assigned one of at most `m` colors such that no two adjacent vertices share the same color.",
      inputFormat:
        "An edge list `edges` (`E x 2`), maximum color count `m`, and vertex count `n`.",
      outputFormat:
        "Return `true` if a valid `m`-coloring exists, or `false` otherwise.",
      constraints: [
        "1 <= n <= 20",
        "1 <= E <= n * (n - 1) / 2",
        "1 <= m <= n",
      ],
      examples: [
        {
          input: "n = 4, m = 3, edges = [[0,1], [1,2], [2,3], [3,0], [0,2]]",
          output: "true",
          explanation:
            "Assign colors (1, 2, 3, 2) to vertices (0, 1, 2, 3); every edge connects endpoints with different colors.",
        },
        {
          input: "n = 3, m = 2, edges = [[0,1], [1,2], [0,2]]",
          output: "false",
          explanation:
            "A triangle (K3) requires 3 distinct colors, so 2 colors cannot properly color all 3 vertices.",
        },
      ],
      starterSignatureNote:
        "C++: `bool graphColoring(vector<vector<int>>& edges, int m, int n)` | Java: `boolean graphColoring(int[][] edges, int m, int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive M^N Color Assignment + Leaf Edge Verification",
      intuition: {
        thinking:
          "At its core, graph coloring asks whether any assignment vector `color[0..n-1]` with values in `{1..m}` avoids monochromatic edges. What happens if we enumerate every coloring first and verify all edges at the leaf?",
        coreIdea:
          "Recursively assign every color `1 .. m` to vertex `node` from `0` to `n - 1`. Once `node == n` (all `n` vertices have colors), scan every edge `[u, v]` in `edges` and return `true` iff `color[u] != color[v]` for all edges.",
        whyItWorks:
          "Checking all `m^n` complete colorings against every edge `[u, v]` is guaranteed to find a valid `m`-coloring if one exists.",
      },
      visual: {
        title: "Generate-and-Test Tree on K3 (n = 3, m = 2)",
        caption: "Exhaustive backtracking builds all 2^3 = 8 full assignments before checking edges at leaves.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 330, y: 24, label: "node=0", highlight: "accent" },
            { id: "c1", x: 175, y: 92, label: "v0=1", highlight: "accent" },
            { id: "c2", x: 485, y: 92, label: "v0=2", highlight: "accent" },
            { id: "c11", x: 95, y: 162, label: "[1,1,?]", highlight: "warn" },
            { id: "c12", x: 255, y: 162, label: "[1,2,?]", highlight: "warn" },
            { id: "c21", x: 405, y: 162, label: "[2,1,?]", highlight: "warn" },
            { id: "c22", x: 565, y: 162, label: "[2,2,?]", highlight: "warn" },
            { id: "leaf1", x: 175, y: 222, label: "[1,2,1] & [1,2,2] fail (0,2)/(1,2)", highlight: "pruned" },
            { id: "leaf2", x: 485, y: 222, label: "[2,1,1] & [2,1,2] fail (1,2)/(0,2)", highlight: "pruned" },
          ],
          edges: [
            { from: "r", to: "c1", label: "c=1" },
            { from: "r", to: "c2", label: "c=2" },
            { from: "c1", to: "c11", label: "v1=1" },
            { from: "c1", to: "c12", label: "v1=2" },
            { from: "c2", to: "c21", label: "v1=1" },
            { from: "c2", to: "c22", label: "v1=2" },
            { from: "c11", to: "leaf1", dashed: true },
            { from: "c12", to: "leaf1", label: "leaf check" },
            { from: "c21", to: "leaf2", label: "leaf check" },
            { from: "c22", to: "leaf2", dashed: true },
          ],
        },
        components: [
          { label: "Blind Assignment", desc: "Explores invalid partial assignments like [1, 1, ...] all the way down to node == n." },
          { label: "Leaf Edge Scan", desc: "Verifies color[u] != color[v] across all E edges only after coloring all n nodes." },
        ],
        walkthroughSteps: [
          "Try v0=1, v1=1 even though edge (0,1) already violates coloring.",
          "Explore all 8 leaves [1,1,1] .. [2,2,2] and scan edges (0,1), (1,2), (0,2) at each leaf.",
          "Every leaf detects a monochromatic edge and returns false.",
        ],
      },
      algorithm: {
        steps: [
          "Create `color[n]` initialized to `0`.",
          "Define `dfs(node)`: if `node == n`, iterate over all `[u, v]` in `edges` and return `false` if `color[u] == color[v]`; otherwise return `true`.",
          "Otherwise loop `c` from `1` to `m`, set `color[node] = c`, and if `dfs(node + 1)` is `true`, return `true`.",
          "Return `false` if no color choice succeeds.",
        ],
        pseudocode: `function graphColoringBrute(edges, m, n):
    color = array of size n filled with 0
    function isValidAll():
        for (u, v) in edges:
            if color[u] == color[v]: return false
        return true
    function dfs(node):
        if node == n: return isValidAll()
        for c from 1 to m:
            color[node] = c
            if dfs(node + 1): return true
        return false
    return dfs(0)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static bool isValidAll(const vector<vector<int>>& edges, const vector<int>& color) {
        for (const auto& e : edges) {
            if (color[e[0]] == color[e[1]]) return false;
        }
        return true;
    }

    static bool dfs(int node, int m, int n, const vector<vector<int>>& edges, vector<int>& color) {
        if (node == n) return isValidAll(edges, color);
        for (int c = 1; c <= m; ++c) {
            color[node] = c;
            if (dfs(node + 1, m, n, edges, color)) return true;
        }
        return false;
    }

public:
    bool graphColoring(vector<vector<int>>& edges, int m, int n) {
        if (m >= n) return true;
        vector<int> color(n, 0);
        return dfs(0, m, n, edges, color);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isValidAll(int[][] edges, int[] color) {
        for (int[] e : edges) {
            if (color[e[0]] == color[e[1]]) return false;
        }
        return true;
    }

    private static boolean dfs(int node, int m, int n, int[][] edges, int[] color) {
        if (node == n) return isValidAll(edges, color);
        for (int c = 1; c <= m; c++) {
            color[node] = c;
            if (dfs(node + 1, m, n, edges, color)) return true;
        }
        return false;
    }

    public boolean graphColoring(int[][] edges, int m, int n) {
        if (m >= n) return true;
        int[] color = new int[n];
        return dfs(0, m, n, edges, color);
    }
}`,
        lineByLineNotes: [
          "The trivial `if (m >= n) return true;` shortcut handles the case where every vertex can get its own distinct color (valid for simple graphs).",
          "Checking conflicts only at `node == n` explores huge subtrees under early monochromatic edges like `color[0] == color[1]`.",
        ],
        equivalenceNote:
          "Both C++ and Java exhaustively assign colors `1..m` across all vertices and validate `edges` at recursion leaves.",
      },
      complexity: {
        time: "O(M^N * E)",
        space: "O(N)",
        timeExplanation:
          "Explores up to `M^N` complete assignments and inspects all `E` edges at each leaf.",
        spaceExplanation:
          "Uses `O(N)` memory for `color[n]` and the `N`-deep recursion call stack.",
      },
    },
    optimized: {
      label: "Adjacency-List Pruned Backtracking + Color-Symmetry Breaking",
      intuition: {
        thinking:
          "Why continue coloring vertices `2 .. n - 1` when `color[1]` already clashes with `color[0]`? And since all `m` color labels are symmetric, does vertex `0` ever need to try colors `2 .. m`?",
        bruteForceBottleneck:
          "Never checks adjacent vertices until reaching leaf `node == n`, wasting exponential subtrees on impossible partial colorings, and repeats identical colorings up to `m!` label permutations.",
        coreIdea:
          "Build an undirected adjacency list `adj[n]`. Before assigning color `c` to `node`, verify in `O(deg(node))` that no neighbor `nb` in `adj[node]` already uses `c`. Furthermore, fix `color[0] = 1` (since color names are interchangeable) and start DFS from `node = 1` (plus `m >= n -> true` early exit).",
        eliminatedWork:
          "Prunes every conflicting partial subtree immediately upon conflict and cuts redundant root color symmetries by a factor of `m`.",
        techniqueUsed: "Conflict-Pruned Backtracking with Adjacency List & Symmetry Breaking",
        whyItWorks:
          "Any valid `m`-coloring can have its color labels permuted so vertex `0` receives color `1` without changing edge inequalities. Checking `adj[node]` before recursing guarantees every visited partial state `[0 .. node]` is strictly conflict-free.",
        comparisonWithBruteForce:
          "Avoids exploring dead conflict subtrees and trims root branching by `m`, solving `N = 20` graphs easily where leaf-only checking `M^20` would time out.",
      },
      visual: {
        title: "Conflict-Pruned Backtracking on Example 1 (n=4, m=3)",
        caption: "Fixing v0=1 and checking adj[node] before recursing reaches [1,2,3,2] cleanly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 250,
          nodes: [
            { id: "v0", x: 320, y: 24, label: "v0 = 1 (symmetry fixed)", highlight: "accent" },
            { id: "v1_1", x: 140, y: 95, label: "v1=1 clashes v0", highlight: "pruned" },
            { id: "v1_2", x: 430, y: 95, label: "v1 = 2 (adj: v0=1 OK)", highlight: "accent" },
            { id: "v2_1", x: 250, y: 170, label: "v2=1/2 clash v0,v1", highlight: "pruned" },
            { id: "v2_3", x: 500, y: 170, label: "v2 = 3 (OK)", highlight: "accent" },
            { id: "v3_2", x: 500, y: 228, label: "v3 = 2 (v0=1, v2=3) -> true!", highlight: "success" },
          ],
          edges: [
            { from: "v0", to: "v1_1", label: "c=1", dashed: true },
            { from: "v0", to: "v1_2", label: "c=2", highlight: true },
            { from: "v1_2", to: "v2_1", label: "c=1,2", dashed: true },
            { from: "v1_2", to: "v2_3", label: "c=3", highlight: true },
            { from: "v2_3", to: "v3_2", label: "c=2", highlight: true },
          ],
        },
        components: [
          { label: "Adjacency List adj[n]", desc: "Checks only direct neighbors of node in O(deg(node)) before descending." },
          { label: "Symmetry Break color[0]=1", desc: "Eliminates m-1 symmetric root branches without losing validity." },
        ],
        walkthroughSteps: [
          "Fix color[0] = 1 and start DFS at node = 1.",
          "At v1, c=1 clashes with neighbor v0, so skip immediately and pick v1=2.",
          "At v2 (neighbors v0=1, v1=2), pick v2=3; at v3 (neighbors v0=1, v2=3), pick v3=2 -> return true!",
        ],
      },
      algorithm: {
        steps: [
          "If `m >= n`, return `true`. If `m <= 0`, return `false`. Build undirected adjacency list `adj[n]` from `edges`.",
          "Initialize `color[n] = {0}` and set `color[0] = 1` (symmetry breaking).",
          "Define `isSafe(node, c)`: return `false` if any neighbor `nb` in `adj[node]` has `color[nb] == c`; else `true`.",
          "Define `dfs(node)`: if `node == n`, return `true`. Try `c` from `1` to `m`: if `isSafe(node, c)`, set `color[node] = c`, recurse `dfs(node + 1)`, and on failure reset `color[node] = 0`.",
          "Call `dfs(1)` and return the boolean result.",
        ],
        pseudocode: `function graphColoringPruned(edges, m, n):
    if m >= n: return true
    if m == 0: return false
    adj = adjacency list of size n from edges
    color = array of size n filled with 0
    color[0] = 1
    function isSafe(node, c):
        for nb in adj[node]:
            if color[nb] == c: return false
        return true
    function dfs(node):
        if node == n: return true
        for c from 1 to m:
            if isSafe(node, c):
                color[node] = c
                if dfs(node + 1): return true
                color[node] = 0
        return false
    return dfs(1)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static bool isSafe(int node, int c, const vector<vector<int>>& adj, const vector<int>& color) {
        for (int nb : adj[node]) {
            if (color[nb] == c) return false;
        }
        return true;
    }

    static bool dfs(int node, int m, int n, const vector<vector<int>>& adj, vector<int>& color) {
        if (node == n) return true;
        for (int c = 1; c <= m; ++c) {
            if (isSafe(node, c, adj, color)) {
                color[node] = c;
                if (dfs(node + 1, m, n, adj, color)) return true;
                color[node] = 0; // Reset before trying next color
            }
        }
        return false;
    }

public:
    bool graphColoring(vector<vector<int>>& edges, int m, int n) {
        if (m >= n) return true;
        if (m <= 0) return false;
        vector<vector<int>> adj(n);
        for (const auto& e : edges) {
            if (e[0] == e[1]) return false; // Self-loop cannot be colored
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        vector<int> color(n, 0);
        color[0] = 1; // Fix first vertex color by label symmetry
        return dfs(1, m, n, adj, color);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isSafe(int node, int c, List<List<Integer>> adj, int[] color) {
        for (int nb : adj.get(node)) {
            if (color[nb] == c) return false;
        }
        return true;
    }

    private static boolean dfs(int node, int m, int n, List<List<Integer>> adj, int[] color) {
        if (node == n) return true;
        for (int c = 1; c <= m; c++) {
            if (isSafe(node, c, adj, color)) {
                color[node] = c;
                if (dfs(node + 1, m, n, adj, color)) return true;
                color[node] = 0; // Reset before trying next color
            }
        }
        return false;
    }

    public boolean graphColoring(int[][] edges, int m, int n) {
        if (m >= n) return true;
        if (m <= 0) return false;
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            if (e[0] == e[1]) return false; // Self-loop cannot be colored
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        int[] color = new int[n];
        color[0] = 1; // Fix first vertex color by label symmetry
        return dfs(1, m, n, adj, color);
    }
}`,
        lineByLineNotes: [
          "Resetting `color[node] = 0` on backtrack is critical so future vertices don't treat stale failed colors as assigned.",
          "Fixing `color[0] = 1` reduces search states by a factor of `m` since permuting color IDs preserves validity.",
        ],
        equivalenceNote:
          "Both C++ and Java construct identical undirected adjacency lists, break color-1 symmetry on vertex `0`, and prune neighbor conflicts immediately.",
      },
      complexity: {
        time: "O(M^N * N)",
        space: "O(N + E)",
        timeExplanation:
          "Worst-case exponential remains `O(M^(N-1) * N)`, though immediate conflict pruning and `color[0]=1` make practical runtime orders of magnitude faster than blind leaf checking.",
        spaceExplanation:
          "Adjacency list stores `2E` entries (`O(N + E)`), plus `O(N)` for `color` and recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Assign all `M^N` colorings first, then check `edges` at leaf",
          optimized: "Adjacency-list conflict pruning + `color[0] = 1` symmetry break",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(M^N * E)` (always traverses full depth)",
          optimized: "Pruned `O(M^(N-1) * N)` (early cutoff on first neighbor conflict)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N + E)` for adjacency list",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no adjacency list construction",
          optimized: "Prunes dead partial colorings immediately and handles `n = 20` easily",
        },
        {
          parameter: "Limitations",
          bruteForce: "Intractable (`M^20`) even on trivial graphs like a triangle + 17 nodes",
          optimized: "Still NP-complete worst case on dense near-critical graphs",
        },
      ],
      preferableReason:
        "Immediate neighbor pruning and color-label symmetry breaking eliminate nearly all invalid states before exploring deeper vertices.",
      tradeoffNote:
        "For bipartite checking (`m == 2`), an `O(N + E)` BFS/DFS 2-coloring is linear, whereas for general `m >= 3` pruned backtracking is required.",
    },
    takeaways: {
      keyConcept:
        "Never defer constraint checking to the leaves of a backtracking tree—checking `adj[node]` before recursing prunes entire invalid subtrees at the root of the conflict.",
      algorithmicPattern: "Graph Constraint Satisfaction Backtracking",
      commonMistakes: [
        "Treating `edges` as an `n x n` adjacency matrix instead of an `E x 2` edge list!",
        "Forgetting to reset `color[node] = 0` when backtracking after a color fails deeper in the graph.",
      ],
      edgeCases: [
        "Disconnected graph or `edges` empty (`E = 0`): returns `true` for any `m >= 1`.",
        "Complete graph `K4` with `m = 3`: requires 4 colors, returning `false`.",
        "`m >= n` on a simple graph: trivially `true` by giving every vertex its own color.",
      ],
      interviewTips: [
        "Double-check the input format (`edge list` vs `adjacency matrix`) right away during interviews.",
        "Explain both `color[0] = 1` symmetry breaking and `m == 2` linear-time bipartite special case.",
      ],
      relatedProblemIds: ["n-queen", "sudoko-solver", "rat-in-a-maze"],
    },
  },
  {
    id: "sudoko-solver",
    sequenceNumber: 163,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "Sudoku Solver",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Arrays", "Hashing"],
    patternTags: ["Constraint Satisfaction"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sudoko-solver",
      leetcodeUrl: "https://leetcode.com/problems/sudoku-solver/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Fill every empty cell `'.'` in a partially completed `9 x 9` Sudoku grid so that each row, each column, and each of the nine `3 x 3` sub-boxes contains the digits `'1'` through `'9'` exactly once.",
      inputFormat:
        "A `9 x 9` character matrix `board` containing digit characters `'1'`–`'9'` and `'.'` for blank cells.",
      outputFormat:
        "Modify `board` in place to represent the unique valid Sudoku solution.",
      constraints: [
        "board.length == 9 and board[i].length == 9",
        "board[i][j] is a digit '1'..'9' or '.'",
        "The input board is guaranteed to have a unique valid solution",
      ],
      examples: [
        {
          input: 'board = [["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]',
          output: '[["5","3","4","6","7","8","9","1","2"],["6","7","2","1","9","5","3","4","8"],["1","9","8","3","4","2","5","6","7"],["8","5","9","7","6","1","4","2","3"],["4","2","6","8","5","3","7","9","1"],["7","1","3","9","2","4","8","5","6"],["9","6","1","5","3","7","2","8","4"],["2","8","7","4","1","9","6","3","5"],["3","4","5","2","8","6","1","7","9"]]',
          explanation:
            "Every row, column, and 3x3 box contains digits '1' through '9' exactly once while preserving all prefilled clues.",
        },
        {
          input: 'board = [[".",".",".",".",".",".","7",".","."],["7",".","5",".",".",".","9",".","."],[".",".",".","9","7","5","4","3","1"],["9",".",".",".","4","1",".",".","7"],[".","5",".","8",".","7","6","4","."],[".","7",".",".","2",".",".",".","."],[".","4",".",".",".",".",".","6","9"],["1","6",".","4","3",".",".",".","."],[".",".",".",".","6","2","3",".","4"]]',
          output: '[["4","1","9","3","8","6","7","5","2"],["7","3","5","2","1","4","9","8","6"],["8","2","6","9","7","5","4","3","1"],["9","8","3","6","4","1","5","2","7"],["2","5","1","8","9","7","6","4","3"],["6","7","4","5","2","3","1","9","8"],["3","4","7","1","5","8","2","6","9"],["1","6","2","4","3","9","8","7","5"],["5","9","8","7","6","2","3","1","4"]]',
          explanation:
            "Backtracking fills all blank cells consistently with the 9 row, column, and 3x3 box constraints.",
        },
      ],
      starterSignatureNote:
        "C++: `void solveSudoku(vector<vector<char>>& board)` | Java: `public void solveSudoku(char[][] board)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Row-Major Cell Scan + Linear 27-Cell Validation",
      intuition: {
        thinking:
          "How can we solve Sudoku systematically from left to right, top to bottom? Find the very first blank cell `'.'`, try placing `'1'..'9'`, verify row/col/box legality by scanning the board, and recurse.",
        coreIdea:
          "Scan `board` in row-major order for the first `'.'` cell `(r, c)`. Try digits `'1'` to `'9'`: run an `isValid(board, r, c, ch)` loop checking all 9 row entries, 9 column entries, and 9 `3x3` sub-box entries (`(r/3)*3 + i/3`, `(c/3)*3 + i%3`). On match, recurse; if all cells are filled, return `true`.",
        whyItWorks:
          "Each step fills the earliest blank cell with a locally valid digit. Because the puzzle has a unique solution, backtracking unwinds any dead-end choices until the complete valid `9 x 9` board is reached.",
      },
      visual: {
        title: "Row-Major Backtracking on Example 1 Cell (0,2)",
        caption: "Cell (0,2) rejects {3,5,6,7,8,9} by scanning row 0, col 2, and box 0; tries 1, 2, then succeeds with 4.",
        spec: {
          kind: "tree",
          viewBoxWidth: 650,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 325, y: 24, label: "First empty cell (0,2)", highlight: "accent" },
            { id: "rej", x: 115, y: 98, label: "3,5,6,7,8,9 invalid", highlight: "pruned" },
            { id: "d1", x: 280, y: 98, label: "try '1' (fails later)", highlight: "warn" },
            { id: "d2", x: 430, y: 98, label: "try '2' (fails later)", highlight: "warn" },
            { id: "d4", x: 565, y: 98, label: "try '4'", highlight: "accent" },
            { id: "dead1", x: 280, y: 175, label: "conflict -> backtrack", highlight: "pruned" },
            { id: "dead2", x: 430, y: 175, label: "conflict -> backtrack", highlight: "pruned" },
            { id: "ok", x: 565, y: 175, label: "(0,3)='6'.. Solved!", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "rej", label: "isValid=F", dashed: true },
            { from: "r", to: "d1", label: "'1'" },
            { from: "r", to: "d2", label: "'2'" },
            { from: "r", to: "d4", label: "'4'", highlight: true },
            { from: "d1", to: "dead1", dashed: true },
            { from: "d2", to: "dead2", dashed: true },
            { from: "d4", to: "ok", label: "recurse", highlight: true },
          ],
        },
        components: [
          { label: "Row-Major Search", desc: "Always picks the top-most, left-most empty '.' cell next." },
          { label: "isValid(r, c, ch)", desc: "Scans 9 row cells, 9 col cells, and 9 box cells per candidate digit." },
        ],
        walkthroughSteps: [
          "Scan from (0,0) and stop at the first blank cell (0,2).",
          "Test digits '1'..'9': row 0 has {5,3,7}, col 2 has {8}, box 0 has {6,9}; only {1,2,4} pass isValid.",
          "Branches '1' and '2' hit dead ends deeper down and backtrack; '4' completes the unique board.",
        ],
      },
      algorithm: {
        steps: [
          "Write `isValid(board, r, c, ch)` looping `i = 0 .. 8` to check `board[r][i] == ch`, `board[i][c] == ch`, and `board[3*(r/3) + i/3][3*(c/3) + i%3] == ch`.",
          "In `solve(board)`: scan `r = 0..8, c = 0..8` for the first `'.'` cell.",
          "If none is found, return `true` (board solved!).",
          "Try `ch = '1'..'9'`: if `isValid`, set `board[r][c] = ch`, return `true` if `solve(board)` succeeds, else reset `board[r][c] = '.'`. Return `false` if all 9 digits fail.",
        ],
        pseudocode: `function solveSudokuBrute(board):
    function isValid(r, c, ch):
        br = 3 * (r / 3), bc = 3 * (c / 3)
        for i from 0 to 8:
            if board[r][i] == ch or board[i][c] == ch: return false
            if board[br + i / 3][bc + i % 3] == ch: return false
        return true
    function solve():
        for r in 0..8:
            for c in 0..8:
                if board[r][c] == '.':
                    for ch in '1'..'9':
                        if isValid(r, c, ch):
                            board[r][c] = ch
                            if solve(): return true
                            board[r][c] = '.'
                    return false
        return true
    solve()`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static bool isValid(const vector<vector<char>>& board, int r, int c, char ch) {
        int br = 3 * (r / 3);
        int bc = 3 * (c / 3);
        for (int i = 0; i < 9; ++i) {
            if (board[r][i] == ch || board[i][c] == ch) return false;
            if (board[br + i / 3][bc + i % 3] == ch) return false;
        }
        return true;
    }

    static bool solve(vector<vector<char>>& board) {
        for (int r = 0; r < 9; ++r) {
            for (int c = 0; c < 9; ++c) {
                if (board[r][c] == '.') {
                    for (char ch = '1'; ch <= '9'; ++ch) {
                        if (isValid(board, r, c, ch)) {
                            board[r][c] = ch;
                            if (solve(board)) return true;
                            board[r][c] = '.';
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

public:
    void solveSudoku(vector<vector<char>>& board) {
        solve(board);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isValid(char[][] board, int r, int c, char ch) {
        int br = 3 * (r / 3);
        int bc = 3 * (c / 3);
        for (int i = 0; i < 9; i++) {
            if (board[r][i] == ch || board[i][c] == ch) return false;
            if (board[br + i / 3][bc + i % 3] == ch) return false;
        }
        return true;
    }

    private static boolean solve(char[][] board) {
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') {
                    for (char ch = '1'; ch <= '9'; ch++) {
                        if (isValid(board, r, c, ch)) {
                            board[r][c] = ch;
                            if (solve(board)) return true;
                            board[r][c] = '.';
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    public void solveSudoku(char[][] board) {
        solve(board);
    }
}`,
        lineByLineNotes: [
          "The unified index expression `br + i / 3` and `bc + i % 3` visits all 9 cells of the `3 x 3` sub-box inside the same loop.",
          "Re-scanning from `(0, 0)` on every recursive call and scanning 27 cells per candidate repeats work when puzzles have deep branching.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical row-major first-blank backtracking with 27-cell validation checks.",
      },
      complexity: {
        time: "O(9^K)",
        space: "O(K)",
        timeExplanation:
          "Where `K <= 81` is the number of empty cells; each step scans up to `81` cells to locate `'.'` and up to `9 * 9 = 81` checks across digits.",
        spaceExplanation:
          "Uses only `O(K)` recursion stack frames (at most `81`, hence `O(1)` bounded constant space for `9 x 9`).",
      },
    },
    optimized: {
      label: "Bitmask Constraint Tracking + Minimum Remaining Values (MRV)",
      intuition: {
        thinking:
          "Why pick the top-left empty cell blindly if it has 6 valid options, while another blank cell in the grid has only 1 forced digit? And why loop 9 times to check row/col/box legality when three 9-bit integers tell us all valid candidates in a single bitwise instruction?",
        bruteForceBottleneck:
          "Scans the board repeatedly for empty cells, checks `isValid` linearly for every digit, and expands fixed row-major order even when single-choice forced cells exist elsewhere.",
        coreIdea:
          "Maintain three `9`-element bitmasks `rowMask[9]`, `colMask[9]`, `boxMask[9]` where bit `d` (`1 << (d - 1)`) records whether digit `d` is placed. Store all empty coordinates in `empties`. At step `idx`, use Minimum Remaining Values (MRV) to swap into `empties[idx]` the remaining cell with the smallest popcount of `avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF`, then iterate only set bits via `bit = avail & -avail`.",
        eliminatedWork:
          "Replaces 27-cell board scans with `O(1)` bitwise OR/AND, eliminates testing already-blocked digits, and resolves forced (`popcount == 1`) cells first to collapse the search tree dramatically.",
        techniqueUsed: "Bitmask State Encoding + Minimum Remaining Values (MRV) Heuristic",
        whyItWorks:
          "Every valid Sudoku solution satisfies the exact same constraints regardless of the order in which empty cells are filled. Choosing the most constrained empty cell (`min popcount(avail)`) maximizes immediate pruning (if any cell has `avail == 0`, fail immediately in `O(1)`) while XOR bit flips keep state updates reversible.",
        comparisonWithBruteForce:
          "Orders of magnitude faster on hard puzzles: `O(1)` candidate generation via bitmasks + forced-cell MRV ordering often solves standard Sudokus with near-zero backtracking.",
      },
      visual: {
        title: "Bitmask + MRV Cell Selection on Example 1",
        caption: "Bitmasks find forced (1-candidate) cells first; MRV resolves (4,4)='5' before branching.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 245,
          nodes: [
            { id: "init", x: 320, y: 24, label: "Precompute row/col/box 9-bit masks", highlight: "accent" },
            { id: "mrv1", x: 320, y: 92, label: "MRV min-popcount: (4,4) avail={5} (1 bit)", highlight: "accent" },
            { id: "mrv2", x: 320, y: 160, label: "Propagate forced cells -> (4,1)=2, (4,6)=7...", highlight: "accent" },
            { id: "done", x: 320, y: 225, label: "idx == empties.size() -> Solved!", highlight: "success" },
          ],
          edges: [
            { from: "init", to: "mrv1", label: "51 blanks", highlight: true },
            { from: "mrv1", to: "mrv2", label: "bit=(1<<4) XOR", highlight: true },
            { from: "mrv2", to: "done", label: "MRV cascade", highlight: true },
          ],
        },
        components: [
          { label: "9-Bit Masks (0..8)", desc: "rowMask[r] | colMask[c] | boxMask[b] yields used digits in 1 CPU cycle." },
          { label: "MRV Selection", desc: "Swaps the empty cell with fewest available candidates to index idx before branching." },
        ],
        walkthroughSteps: [
          "Initialize rowMask[9], colMask[9], boxMask[9] and collect all empty cell coordinates in empties.",
          "Scan remaining empties[idx..] for smallest popcount(~(row|col|box) & 0x1FF): cell (4,4) has only bit '5' available!",
          "Toggle bit '5' via XOR, recurse cleanly through forced cascade, and unwind if needed.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `rowMask[9]`, `colMask[9]`, `boxMask[9]` to `0` and collect empty `(r, c)` cells into `empties`.",
          "For every prefilled clue `board[r][c] != '.'`, set bit `1 << (board[r][c] - '1')` in `rowMask[r]`, `colMask[c]`, and `boxMask[(r/3)*3 + c/3]`.",
          "In `dfs(idx)`: if `idx == empties.size()`, return `true`.",
          "Scan `j = idx .. empties.size() - 1` to pick the cell with minimum `popcount(avail)` where `avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF` (if `0`, return `false` immediately; if `1`, break early).",
          "Swap `empties[idx]` with that best cell, iterate each lowest set bit `bit = avail & -avail`, toggle `rowMask/colMask/boxMask` with `^= bit`, set `board[r][c]`, recurse `dfs(idx + 1)`, and restore on backtrack.",
        ],
        pseudocode: `function solveSudokuMRV(board):
    rowMask = int[9], colMask = int[9], boxMask = int[9]
    empties = []
    for r in 0..8, c in 0..8:
        if board[r][c] == '.': empties.push((r, c))
        else:
            bit = 1 << (board[r][c] - '1')
            rowMask[r] |= bit; colMask[c] |= bit; boxMask[3*(r/3)+c/3] |= bit
    function dfs(idx):
        if idx == length(empties): return true
        pick j in idx..end minimizing popcount(avail(empties[j]))
        if minAvail == 0: return false
        swap(empties[idx], empties[j])
        (r, c) = empties[idx], b = 3*(r/3) + c/3
        avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF
        while avail != 0:
            bit = avail & -avail
            avail ^= bit
            d = trailingZeros(bit)
            rowMask[r] ^= bit; colMask[c] ^= bit; boxMask[b] ^= bit
            board[r][c] = '1' + d
            if dfs(idx + 1): return true
            board[r][c] = '.'
            rowMask[r] ^= bit; colMask[c] ^= bit; boxMask[b] ^= bit
        return false
    dfs(0)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    static int popcount9(int mask) {
        int cnt = 0;
        while (mask) {
            mask &= (mask - 1);
            ++cnt;
        }
        return cnt;
    }

    static int bitIndex(int bit) {
        int idx = 0;
        while ((bit & 1) == 0) {
            bit >>= 1;
            ++idx;
        }
        return idx;
    }

    static bool dfs(int idx, vector<vector<char>>& board, vector<pair<int, int>>& empties,
                    int rowMask[9], int colMask[9], int boxMask[9]) {
        int total = static_cast<int>(empties.size());
        if (idx == total) return true;

        int bestPos = idx;
        int bestCount = 10;
        for (int j = idx; j < total; ++j) {
            int r = empties[j].first, c = empties[j].second;
            int b = 3 * (r / 3) + c / 3;
            int avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF;
            int cnt = popcount9(avail);
            if (cnt == 0) return false; // Dead end detected immediately
            if (cnt < bestCount) {
                bestCount = cnt;
                bestPos = j;
                if (bestCount == 1) break; // Naked single: cannot do better than 1
            }
        }

        swap(empties[idx], empties[bestPos]);
        int r = empties[idx].first, c = empties[idx].second;
        int b = 3 * (r / 3) + c / 3;
        int avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF;

        while (avail) {
            int bit = avail & -avail;
            avail ^= bit;
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
            board[r][c] = static_cast<char>('1' + bitIndex(bit));

            if (dfs(idx + 1, board, empties, rowMask, colMask, boxMask)) return true;

            board[r][c] = '.';
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
        }
        // Restore swap order on backtrack so outer state remains clean
        swap(empties[idx], empties[bestPos]);
        return false;
    }

public:
    void solveSudoku(vector<vector<char>>& board) {
        int rowMask[9] = {}, colMask[9] = {}, boxMask[9] = {};
        vector<pair<int, int>> empties;
        empties.reserve(81);

        for (int r = 0; r < 9; ++r) {
            for (int c = 0; c < 9; ++c) {
                if (board[r][c] == '.') {
                    empties.emplace_back(r, c);
                } else {
                    int bit = 1 << (board[r][c] - '1');
                    rowMask[r] |= bit;
                    colMask[c] |= bit;
                    boxMask[3 * (r / 3) + c / 3] |= bit;
                }
            }
        }
        dfs(0, board, empties, rowMask, colMask, boxMask);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean dfs(int idx, char[][] board, int[] emptyR, int[] emptyC, int total,
                               int[] rowMask, int[] colMask, int[] boxMask) {
        if (idx == total) return true;

        int bestPos = idx;
        int bestCount = 10;
        for (int j = idx; j < total; j++) {
            int r = emptyR[j], c = emptyC[j];
            int b = 3 * (r / 3) + c / 3;
            int avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF;
            int cnt = Integer.bitCount(avail);
            if (cnt == 0) return false; // Dead end detected immediately
            if (cnt < bestCount) {
                bestCount = cnt;
                bestPos = j;
                if (bestCount == 1) break;
            }
        }

        int r = emptyR[bestPos], c = emptyC[bestPos];
        emptyR[bestPos] = emptyR[idx]; emptyC[bestPos] = emptyC[idx];
        emptyR[idx] = r; emptyC[idx] = c;

        int b = 3 * (r / 3) + c / 3;
        int avail = ~(rowMask[r] | colMask[c] | boxMask[b]) & 0x1FF;

        while (avail != 0) {
            int bit = avail & -avail;
            avail ^= bit;
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
            board[r][c] = (char) ('1' + Integer.numberOfTrailingZeros(bit));

            if (dfs(idx + 1, board, emptyR, emptyC, total, rowMask, colMask, boxMask)) return true;

            board[r][c] = '.';
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
        }

        emptyR[idx] = emptyR[bestPos]; emptyC[idx] = emptyC[bestPos];
        emptyR[bestPos] = r; emptyC[bestPos] = c;
        return false;
    }

    public void solveSudoku(char[][] board) {
        int[] rowMask = new int[9], colMask = new int[9], boxMask = new int[9];
        int[] emptyR = new int[81], emptyC = new int[81];
        int total = 0;

        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') {
                    emptyR[total] = r;
                    emptyC[total] = c;
                    total++;
                } else {
                    int bit = 1 << (board[r][c] - '1');
                    rowMask[r] |= bit;
                    colMask[c] |= bit;
                    boxMask[3 * (r / 3) + c / 3] |= bit;
                }
            }
        }
        dfs(0, board, emptyR, emptyC, total, rowMask, colMask, boxMask);
    }
}`,
        lineByLineNotes: [
          "Mask `0x1FF` (`511 = (1 << 9) - 1`) masks off upper bits after bitwise complement `~(...)` so only digits 1..9 remain.",
          "Breaking early when `bestCount == 1` picks forced naked singles immediately without scanning further.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical 9-bit constraint masks and MRV cell selection, resolving the unique valid Sudoku board cleanly.",
      },
      complexity: {
        time: "O(9^K)",
        space: "O(K)",
        timeExplanation:
          "Worst-case theoretical bound remains exponential in blank cells `K <= 81`, while `O(1)` bitmasks + MRV cut actual explored states by orders of magnitude on every real Sudoku.",
        spaceExplanation:
          "Uses fixed `27` integers for masks, up to `81` coordinates in `empties`, and `O(K)` (`<= 81`) recursion depth (`O(1)` for fixed `9 x 9` board).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Row-major first-blank backtracking + 27-cell `isValid` loop",
          optimized: "9-bit row/col/box bitmasks + MRV (fewest-candidates-first) selection",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(9^K)` with `O(81)` board scanning per node",
          optimized: "`O(9^K)` theoretical, near-linear on forced puzzles via MRV + `O(1)` bit ops",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(K)` recursion stack",
          optimized: "`O(K)` stack + 27 integers + `empties` list (`O(1)` for `9x9`)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Short, easy to code under interview time pressure",
          optimized: "Instant `O(1)` validity checks and dramatic search-tree pruning via MRV",
        },
        {
          parameter: "Limitations",
          bruteForce: "Struggles on sparse \"hard\" Sudokus with early branching",
          optimized: "Slightly more code to maintain swaps and XOR masks",
        },
      ],
      preferableReason:
        "Bitmask state tracking with MRV cell ordering avoids blind early branching and eliminates 27-cell scans per trial digit.",
      tradeoffNote:
        "In a 20-minute coding round, writing clean boolean arrays (`row[9][10]`, `col[9][10]`, `box[9][10]`) gives `O(1)` checks with half the code, and adding MRV/bitmasks completes the top-tier optimization.",
    },
    takeaways: {
      keyConcept:
        "Constraint satisfaction puzzles speed up massively when you both check conflicts in `O(1)` (bitmasks) and branch on the most constrained variable first (MRV).",
      algorithmicPattern: "Constraint Propagation / MRV Bitmask Backtracking",
      commonMistakes: [
        "Wrong box index formula: must be `3 * (r / 3) + c / 3` (NOT `r / 3 + c / 3`!).",
        "Forgetting to mask `~(...)` with `& 0x1FF` in bitmask Sudoku, leaving sign/upper bits set!",
      ],
      edgeCases: [
        "Already solved board (`empties` empty): exits immediately without mutating clues.",
        "Hard sparse Sudoku (17 clues): MRV resolves forced singles immediately instead of exploding.",
        "Board requiring multiple backtracks across boxes: XOR masks stay consistent across unwinds.",
      ],
      interviewTips: [
        "Start by verifying `3 * (r / 3) + c / 3` on corner coordinates like `(8, 8) -> box 8` and `(4, 4) -> box 4`.",
        "Highlight Minimum Remaining Values (MRV) as the key heuristic used by real SAT/CSP Sudoku solvers.",
      ],
      relatedProblemIds: ["n-queen", "m-coloring-problem", "word-search"],
    },
  },
  {
    id: "expression-add-operators",
    sequenceNumber: 164,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-hard",
    topicTitle: "FAQs (Hard)",
    title: "Expression Add Operators",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Strings", "Mathematics"],
    patternTags: ["Permutations & Combinations", "Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/expression-add-operators",
      leetcodeUrl: "https://leetcode.com/problems/expression-add-operators/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s` consisting only of digits and an integer `target`, return all valid ways to insert the binary operators `'+'`, `'-'`, and `'*'` between digits of `s` so that the resulting arithmetic expression evaluates to `target`. Multi-digit numbers are allowed, provided no operand contains leading zeros (only a single `'0'` is permitted).",
      inputFormat:
        "A digit string `s` and a 32-bit signed integer `target`.",
      outputFormat:
        "Return a list of all valid expression strings evaluating to `target`.",
      constraints: [
        "1 <= s.length <= 10",
        "s consists solely of digits '0'..'9'",
        "-2^31 <= target <= 2^31 - 1",
      ],
      examples: [
        {
          input: 's = "123", target = 6',
          output: '["1+2+3", "1*2*3"]',
          explanation:
            "Both 1 + 2 + 3 = 6 and 1 * 2 * 3 = 6 equal target 6.",
        },
        {
          input: 's = "0232", target = 8',
          output: '["0+2*3+2", "0+2+3*2"]',
          explanation:
            "\"02\" has a forbidden leading zero, so '0' must stand alone. Both \"0+2*3+2\" and \"0+2+3*2\" evaluate to 8.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<string> addOperators(string s, int target)` | Java: `public List<String> addOperators(String s, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Operator Placement + Full Expression Evaluator",
      intuition: {
        thinking:
          "Between every pair of adjacent digits there are 4 possibilities: concatenate them (no operator), or insert `'+'`, `'-'`, or `'*'`. How does a direct generate-and-evaluate solution work?",
        coreIdea:
          "Recursively decide for each gap between digits `idx - 1` and `idx` whether to append nothing (extending the current number token) or insert `'+'`, `'-'`, or `'*'`. At leaf `idx == n`, parse the completed expression string: reject any multi-digit token with a leading `'0'`, evaluate multiplications first, then sum terms using 64-bit arithmetic (`long long`/`long`), and emit if equal to `target`.",
        whyItWorks:
          "Enumerating all `4^(N-1)` gap choices covers every possible multi-digit partitioning and operator assignment; evaluating precedence at the leaf enforces standard `*`-before-`+-` arithmetic accurately.",
      },
      visual: {
        title: 'Generate-and-Evaluate Tree on s = "123", target = 6',
        caption: "Generates all 4^2 = 16 strings and evaluates operator precedence at leaves.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 255,
          nodes: [
            { id: "r", x: 330, y: 24, label: 'seed "1"', highlight: "accent" },
            { id: "c", x: 100, y: 98, label: '"12"', highlight: "warn" },
            { id: "p", x: 260, y: 98, label: '"1+2"', highlight: "accent" },
            { id: "m", x: 420, y: 98, label: '"1-2"', highlight: "warn" },
            { id: "t", x: 560, y: 98, label: '"1*2"', highlight: "accent" },
            { id: "c3", x: 100, y: 185, label: '"12+3"=15 != 6', highlight: "pruned" },
            { id: "p3", x: 260, y: 185, label: '"1+2+3" -> eval 6!', highlight: "success" },
            { id: "m3", x: 420, y: 185, label: '"1-2*3"=-5 != 6', highlight: "pruned" },
            { id: "t3", x: 560, y: 185, label: '"1*2*3" -> eval 6!', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "c", label: '""' },
            { from: "r", to: "p", label: "+", highlight: true },
            { from: "r", to: "m", label: "-" },
            { from: "r", to: "t", label: "*", highlight: true },
            { from: "c", to: "c3", label: "+3", dashed: true },
            { from: "p", to: "p3", label: "+3", highlight: true },
            { from: "m", to: "m3", label: "*3", dashed: true },
            { from: "t", to: "t3", label: "*3", highlight: true },
          ],
        },
        components: [
          { label: "4-Way Gap Split", desc: "Inserts '', '+', '-', or '*' at each of the N-1 gaps between digits." },
          { label: "Leaf Evaluator", desc: "Parses tokens, rejects leading zeros like '02', handles '*' precedence in 64-bit." },
        ],
        walkthroughSteps: [
          'Start with expr = "1" and expand all 4 choices before digit "2".',
          'At leaf idx == 3, parse each expression string left-to-right using curSum + lastTerm.',
          'Keep only "1+2+3" and "1*2*3" whose 64-bit evaluation equals 6.',
        ],
      },
      algorithm: {
        steps: [
          "Write `evaluate(expr, ok)`: scan tokens separated by `'+', '-', '*'`. If any multi-digit token starts with `'0'`, set `ok = false`.",
          "Evaluate each token as 64-bit integer `val` (`long long` / `long`). Apply `'+'` (`total += last; last = val`), `'-'` (`total += last; last = -val`), and `'*'` (`last *= val`). Final value is `total + last`.",
          "Recursively try inserting `\"\"`, `'+'`, `'-'`, `'*'` before `s[idx]`, checking `evaluate(expr)` at `idx == s.length()`.",
        ],
        pseudocode: `function addOperatorsBrute(s, target):
    ans = []
    function evalExpr(expr):
        parse tokens in 64-bit; return invalid if any token has length > 1 and starts with '0'
        maintain total = 0, last = firstVal
        for (op, val) in remaining:
            if op == '+': total += last; last = val
            if op == '-': total += last; last = -val
            if op == '*': last *= val
        return total + last
    function dfs(idx, expr):
        if idx == length(s):
            if evalExpr(expr) == target: ans.push(expr)
            return
        dfs(idx + 1, expr + s[idx])
        for op in ['+', '-', '*']:
            dfs(idx + 1, expr + op + s[idx])
    dfs(1, s[0])
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool evaluate(const string& expr, long long& outVal) {
        int n = static_cast<int>(expr.size());
        long long total = 0, last = 0;
        char op = '+';
        int i = 0;

        while (i < n) {
            int start = i;
            long long num = 0;
            while (i < n && expr[i] >= '0' && expr[i] <= '9') {
                num = num * 10 + (expr[i] - '0');
                ++i;
            }
            // Reject multi-digit operands with a leading zero (e.g., "02")
            if (i - start > 1 && expr[start] == '0') return false;

            if (op == '+') {
                total += last;
                last = num;
            } else if (op == '-') {
                total += last;
                last = -num;
            } else {
                last *= num;
            }
            if (i < n) op = expr[i++];
        }
        outVal = total + last;
        return true;
    }

    static void dfs(int idx, const string& s, long long target, string& expr, vector<string>& ans) {
        if (idx == static_cast<int>(s.size())) {
            long long val = 0;
            if (evaluate(expr, val) && val == target) {
                ans.push_back(expr);
            }
            return;
        }
        // Choice 1: concatenate digit without operator
        expr.push_back(s[idx]);
        dfs(idx + 1, s, target, expr, ans);
        expr.pop_back();

        // Choices 2..4: insert binary operator
        static const char ops[3] = {'+', '-', '*'};
        for (char op : ops) {
            expr.push_back(op);
            expr.push_back(s[idx]);
            dfs(idx + 1, s, target, expr, ans);
            expr.pop_back();
            expr.pop_back();
        }
    }

public:
    vector<string> addOperators(string s, int target) {
        vector<string> ans;
        if (s.empty()) return ans;
        string expr(1, s[0]);
        dfs(1, s, static_cast<long long>(target), expr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean evaluate(StringBuilder expr, long[] outVal) {
        int n = expr.length();
        long total = 0, last = 0;
        char op = '+';
        int i = 0;

        while (i < n) {
            int start = i;
            long num = 0;
            while (i < n && expr.charAt(i) >= '0' && expr.charAt(i) <= '9') {
                num = num * 10 + (expr.charAt(i) - '0');
                i++;
            }
            // Reject multi-digit operands with a leading zero (e.g., "02")
            if (i - start > 1 && expr.charAt(start) == '0') return false;

            if (op == '+') {
                total += last;
                last = num;
            } else if (op == '-') {
                total += last;
                last = -num;
            } else {
                last *= num;
            }
            if (i < n) op = expr.charAt(i++);
        }
        outVal[0] = total + last;
        return true;
    }

    private static void dfs(int idx, String s, long target, StringBuilder expr, List<String> ans) {
        if (idx == s.length()) {
            long[] val = new long[1];
            if (evaluate(expr, val) && val[0] == target) {
                ans.add(expr.toString());
            }
            return;
        }
        int savedLen = expr.length();
        // Choice 1: concatenate digit without operator
        expr.append(s.charAt(idx));
        dfs(idx + 1, s, target, expr, ans);
        expr.setLength(savedLen);

        // Choices 2..4: insert binary operator
        char[] ops = {'+', '-', '*'};
        for (char op : ops) {
            expr.append(op).append(s.charAt(idx));
            dfs(idx + 1, s, target, expr, ans);
            expr.setLength(savedLen);
        }
    }

    public List<String> addOperators(String s, int target) {
        List<String> ans = new ArrayList<>();
        if (s.isEmpty()) return ans;
        StringBuilder expr = new StringBuilder();
        expr.append(s.charAt(0));
        dfs(1, s, (long) target, expr, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Both operand parsing and intermediate sums use 64-bit integers (`long long` / `long`) because 10-digit operands exceed 32-bit `INT_MAX`.",
          "Leading-zero subtrees like `\"02...\"` still explore all `4^(N-2)` suffixes before being rejected at the leaf.",
        ],
        equivalenceNote:
          "Both C++ and Java expand identical 4-way choices across gaps and run identical 64-bit expression evaluators at leaves.",
      },
      complexity: {
        time: "O(N * 4^N)",
        space: "O(N)",
        timeExplanation:
          "Up to `4^(N-1)` expressions are constructed and re-parsed in `O(N)` each at the leaves (`O(N * 4^N)`).",
        spaceExplanation:
          "Working buffer `expr` and recursion stack both require `O(N)` auxiliary space (excluding output).",
      },
    },
    optimized: {
      label: "Incremental Running-Eval Backtracking with Early Leading-Zero Break",
      intuition: {
        thinking:
          "Why wait until a leaf to evaluate the expression AND why even enter subtrees starting with a multi-digit leading `'0'`? Can we maintain the running evaluation `(eval, prevTerm)` in `O(1)` per operand as we build it?",
        bruteForceBottleneck:
          "Re-parses every completed expression string from scratch at every leaf (`O(N)` per leaf) and wastes exponential branching beneath invalid leading-zero numbers like `\"02\"`.",
        coreIdea:
          "Slice one complete operand `s[idx..i]` at a time, parsing `val` incrementally (`val = val * 10 + (s[i] - '0')` in 64-bit!). Immediately `break` if `i > idx && s[idx] == '0'` (pruning all leading-zero multi-digit operands at the root!). Track running `eval` and signed previous multiplicative operand `prev`: `'+' -> (eval + val, +val)`, `'-' -> (eval - val, -val)`, `'*' -> (eval - prev + prev * val, prev * val)`.",
        eliminatedWork:
          "Eliminates the leaf expression parser completely (`O(1)` evaluation per step) and cuts out every invalid leading-zero subtree immediately via `break`.",
        techniqueUsed: "Incremental Precedence-Tracking Backtracking + Early Leading-Zero Break",
        whyItWorks:
          "Because `*` has higher precedence than `+` and `-`, appending `* val` only alters the immediately preceding signed product `prev`. Subtracting `prev` from `eval` undoes the last `+ prev` (or `- |prev|`) and replaces it with `prev * val`, preserving exact precedence in `O(1)` with 64-bit precision.",
        comparisonWithBruteForce:
          "Replaces `O(N)` leaf parsing with `O(1)` incremental updates and prunes invalid leading-zero branches immediately instead of expanding all `4^k` suffixes.",
      },
      visual: {
        title: 'Incremental (eval, prev) Backtracking on s = "0232", target = 8',
        caption: "Leading-zero break halts \"02...\" immediately; * undoes prev via eval - prev + prev * val.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 255,
          nodes: [
            { id: "r", x: 330, y: 24, label: 'idx=0 (s="0232", target=8)', highlight: "accent" },
            { id: "z0", x: 200, y: 95, label: '"0" eval=0, prev=0', highlight: "accent" },
            { id: "z02", x: 510, y: 95, label: '"02" s[0]==0 && i>0', sub: "break!", highlight: "pruned" },
            { id: "p2", x: 200, y: 168, label: '"0+2" eval=2, prev=+2', highlight: "accent" },
            { id: "m3", x: 95, y: 232, label: '"0+2*3+2" (2-2+6)+2=8!', highlight: "success" },
            { id: "p3m2", x: 330, y: 232, label: '"0+2+3*2" 2+(5-3+6)=8!', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "z0", label: "i=0", highlight: true },
            { from: "r", to: "z02", label: "i=1", dashed: true },
            { from: "z0", to: "p2", label: "+2", highlight: true },
            { from: "p2", to: "m3", label: "*3, +2", highlight: true },
            { from: "p2", to: "p3m2", label: "+3, *2", highlight: true },
          ],
        },
        components: [
          { label: "(eval, prev) Invariant", desc: "Undo last additive term (eval - prev) and add prev * val whenever '*' is chosen." },
          { label: "Leading-Zero Break", desc: "if (i > idx && s[idx] == '0') break; stops invalid '02..' branches in 1 check." },
        ],
        walkthroughSteps: [
          'At idx=0, s[0]=="0": i=0 processes "0" (eval=0, prev=0), then i=1 breaks immediately.',
          'At idx=1, try "+2" (eval=2, prev=2), then "*3" updates eval = 2 - 2 + 2*3 = 6, prev = 6.',
          'Appending "+2" reaches idx == 4 with eval == 8, emitting "0+2*3+2" (and likewise "0+2+3*2").',
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(idx, eval, prev, path)`: if `idx == s.length()`, append `path` to `ans` iff `eval == target`, then return.",
          "Initialize `long val = 0`, `savedLen = path.length()`. Loop `i` from `idx` to `s.length() - 1`.",
          "If `i > idx && s[idx] == '0'`, `break` immediately (prevents leading zeros).",
          "Accumulate `val = val * 10 + (s[i] - '0')` in 64-bit, append `s[i]` to `path` (or slice `s[idx..i]`).",
          "If `idx == 0`, recurse `dfs(i + 1, val, val)`; otherwise try `'+'` `(eval + val, val)`, `'-'` `(eval - val, -val)`, and `'*'` `(eval - prev + prev * val, prev * val)`, restoring `path` length after each branch.",
        ],
        pseudocode: `function addOperatorsOptimized(s, target):
    ans = []
    function dfs(idx, eval, prev, path):
        if idx == length(s):
            if eval == target: ans.push(copy(path))
            return
        val = 0
        savedLen = length(path)
        for i from idx to length(s) - 1:
            if i > idx and s[idx] == '0': break
            val = val * 10 + (s[i] - '0')
            seg = s[idx..i]
            if idx == 0:
                path.append(seg)
                dfs(i + 1, val, val, path)
                path.setLength(savedLen)
            else:
                for op in ['+', '-', '*']:
                    path.append(op + seg)
                    if op == '+': dfs(i + 1, eval + val, val, path)
                    if op == '-': dfs(i + 1, eval - val, -val, path)
                    if op == '*': dfs(i + 1, eval - prev + prev * val, prev * val, path)
                    path.setLength(savedLen)
    dfs(0, 0, 0, "")
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int idx, long long eval, long long prev,
                    const string& s, long long target,
                    string& path, vector<string>& ans) {
        int n = static_cast<int>(s.size());
        if (idx == n) {
            if (eval == target) ans.push_back(path);
            return;
        }

        long long val = 0;
        size_t savedLen = path.size();
        for (int i = idx; i < n; ++i) {
            // Single '0' is valid; multi-digit operands starting with '0' are forbidden
            if (i > idx && s[idx] == '0') break;
            val = val * 10 + (s[i] - '0');

            if (idx == 0) {
                path.append(s, idx, i - idx + 1);
                dfs(i + 1, val, val, s, target, path, ans);
                path.resize(savedLen);
            } else {
                path.push_back('+');
                path.append(s, idx, i - idx + 1);
                dfs(i + 1, eval + val, val, s, target, path, ans);
                path.resize(savedLen);

                path.push_back('-');
                path.append(s, idx, i - idx + 1);
                dfs(i + 1, eval - val, -val, s, target, path, ans);
                path.resize(savedLen);

                path.push_back('*');
                path.append(s, idx, i - idx + 1);
                dfs(i + 1, eval - prev + prev * val, prev * val, s, target, path, ans);
                path.resize(savedLen);
            }
        }
    }

public:
    vector<string> addOperators(string s, int target) {
        vector<string> ans;
        if (s.empty()) return ans;
        string path;
        path.reserve(2 * s.size());
        dfs(0, 0, 0, s, static_cast<long long>(target), path, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int idx, long eval, long prev,
                            String s, long target,
                            StringBuilder path, List<String> ans) {
        int n = s.length();
        if (idx == n) {
            if (eval == target) ans.add(path.toString());
            return;
        }

        long val = 0;
        int savedLen = path.length();
        for (int i = idx; i < n; i++) {
            // Single '0' is valid; multi-digit operands starting with '0' are forbidden
            if (i > idx && s.charAt(idx) == '0') break;
            val = val * 10 + (s.charAt(i) - '0');

            if (idx == 0) {
                path.append(s, idx, i + 1);
                dfs(i + 1, val, val, s, target, path, ans);
                path.setLength(savedLen);
            } else {
                path.append('+').append(s, idx, i + 1);
                dfs(i + 1, eval + val, val, s, target, path, ans);
                path.setLength(savedLen);

                path.append('-').append(s, idx, i + 1);
                dfs(i + 1, eval - val, -val, s, target, path, ans);
                path.setLength(savedLen);

                path.append('*').append(s, idx, i + 1);
                dfs(i + 1, eval - prev + prev * val, prev * val, s, target, path, ans);
                path.setLength(savedLen);
            }
        }
    }

    public List<String> addOperators(String s, int target) {
        List<String> ans = new ArrayList<>();
        if (s.isEmpty()) return ans;
        StringBuilder path = new StringBuilder(2 * s.length());
        dfs(0, 0L, 0L, s, (long) target, path, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "C++ `path.resize(savedLen)` and Java `path.setLength(savedLen)` restore the mutable path buffer in `O(1)` without popping character by character.",
          "Both `val`, `eval`, `prev`, and `target` are promoted to 64-bit (`long long` / `long`) so inputs like `\"2147483648\"` or `target = -2147483648` never overflow.",
        ],
        equivalenceNote:
          "Both C++ and Java parse operands identically in 64-bit with leading-zero breaking and running `(eval, prev)` precedence tracking.",
      },
      complexity: {
        time: "O(N * 4^N)",
        space: "O(N)",
        timeExplanation:
          "At most `4^N` valid branches exist, with `O(1)` incremental arithmetic per call and `O(N)` string snapshot only when `eval == target`.",
        spaceExplanation:
          "Working path buffer (`<= 2N` chars) and recursion depth (`<= N`) take `O(N)` auxiliary space (excluding output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "4-way gap expansion + `O(N)` expression parser at every leaf",
          optimized: "Operand-slice DFS with `O(1)` `(eval, prev)` tracking & early `0`-break",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 4^N)` (re-parses every leaf, explores leading-zero subtrees)",
          optimized: "`O(N * 4^N)` worst case, copies strings only when `eval == target`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` stack + buffer",
          optimized: "`O(N)` stack + pre-reserved buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Separates string generation from precedence parsing",
          optimized: "No repeated leaf parsing; instant leading-zero subtree pruning",
        },
        {
          parameter: "Limitations",
          bruteForce: "Much slower on strings with `'0'`s and `N = 10`",
          optimized: "Requires carefully tracking signed `prev` for `*` precedence",
        },
      ],
      preferableReason:
        "Incremental `(eval, prev)` tracking avoids re-parsing strings at every leaf and prunes invalid multi-digit `'0...'` operands immediately via `break`.",
      tradeoffNote:
        "Always check 64-bit overflow (`long long` / `long`) because `10`-digit operands reach `9,999,999,999 > 2^31 - 1`.",
    },
    takeaways: {
      keyConcept:
        "Handle `*` precedence in `O(1)` during DFS by storing the last signed multiplicative term `prev`, applying `eval - prev + prev * val` on multiplication.",
      algorithmicPattern: "Incremental Precedence-Aware Backtracking",
      commonMistakes: [
        "Using 32-bit `int` for `val`, `eval`, or `prev`—overflows on `num = \"2147483648\"` or `num = \"9999999999\"`!",
        "Allowing leading zeros (`\"02\"`) or blocking single `'0'` (`i == idx` must be allowed!).",
        "Forgetting to restore `path` length after each operator branch (`+`, `-`, `*`).",
      ],
      edgeCases: [
        "`s = \"00\", target = 0`: single zeros allowed -> `[\"0+0\", \"0-0\", \"0*0\"]`.",
        "`s = \"02\", target = 0`: returns `[\"0*2\"]`, while `s = \"02\", target = 2` returns `[\"0+2\"]` because `\"02\"` has a forbidden leading zero.",
        "`s = \"2147483648\", target = -2147483648`: requires 64-bit `val` (`[]`) and `s = \"105\", target = 5 -> [\"1*0+5\", \"10-5\"]`.",
      ],
      interviewTips: [
        "Write out the `(eval, prev)` multiplication formula on a small trace like `1 + 2 * 3` before coding to prove correctness.",
        "Explicitly highlight both 64-bit arithmetic and `if (i > idx && s[idx] == '0') break;` as the two classic interview traps.",
      ],
      relatedProblemIds: ["palindrome-partitioning", "letter-combinations-of-a-phone-number", "combination-sum-ii"],
    },
  },
  {
    id: "traversal-in-linked-list",
    sequenceNumber: 165,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Traversal in Linked List",
    difficulty: "Basic",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/traversal-in-linked-list",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `head` pointer of a singly linked list, traverse the nodes sequentially from `head` to `null` and return all node values in an array preserving their list order.",
      inputFormat:
        "A pointer/reference `head` to the first `ListNode` (`data`, `next`) of a singly linked list (possibly `null`).",
      outputFormat:
        "Return a list/vector of integers containing the `data` fields of all nodes in traversal order.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.data <= 10^4",
      ],
      examples: [
        {
          input: "linkedList = [5, 4, 3, 1, 0]",
          output: "[5, 4, 3, 1, 0]",
          explanation:
            "Starting at head (5), following next pointers visits 5 -> 4 -> 3 -> 1 -> 0 -> null.",
        },
        {
          input: "linkedList = [1]",
          output: "[1]",
          explanation:
            "A single-node list emits [1] before reaching null.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> LLTraversal(ListNode* head)` | Java: `public List<Integer> LLTraversal(ListNode head)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Recursive Linked List Traversal",
      intuition: {
        thinking:
          "A linked list is a recursive data structure: a list is either empty, or a `head` node followed by a smaller linked list starting at `head->next`. How do we collect elements recursively?",
        coreIdea:
          "Write a recursive helper `collect(node, out)`: if `node == null`, return; otherwise push `node->data` into `out` and recurse on `node->next`.",
        whyItWorks:
          "Pre-order processing visits `head` before the remainder `head->next`, guaranteeing elements appear in exact head-to-tail order.",
      },
      visual: {
        title: "Recursive Call Chain on [5, 4, 3, 1, 0]",
        caption: "Each node opens a stack frame before advancing to node.next, reaching depth N.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "5", subLabel: "frame 1", highlight: true },
            { value: "4", subLabel: "frame 2" },
            { value: "3", subLabel: "frame 3" },
            { value: "1", subLabel: "frame 4" },
            { value: "0", subLabel: "frame 5" },
          ],
        },
        components: [
          { label: "Head Value Push", desc: "Appends node->data upon entering the call frame." },
          { label: "Call Stack Depth", desc: "Holds up to N active frames simultaneously before returning." },
        ],
        walkthroughSteps: [
          "Enter collect(5): push 5, call collect(4).",
          "Descend through frames for 4, 3, 1, and 0 until collect(null) hits the base case.",
          "Unwind all 5 stack frames and return [5, 4, 3, 1, 0].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty result list `ans`.",
          "Define `dfs(node)`: if `node == null`, return.",
          "Append `node->data` to `ans` and call `dfs(node->next)`.",
          "Call `dfs(head)` and return `ans`.",
        ],
        pseudocode: `function LLTraversalRecursive(head):
    ans = []
    function dfs(node):
        if node == null: return
        ans.push(node.data)
        dfs(node.next)
    dfs(head)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
private:
    static void dfs(ListNode* node, vector<int>& ans) {
        if (node == nullptr) return;
        ans.push_back(node->data);
        dfs(node->next, ans);
    }

public:
    vector<int> LLTraversal(ListNode* head) {
        vector<int> ans;
        dfs(head, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    private static void dfs(ListNode node, List<Integer> ans) {
        if (node == null) return;
        ans.add(node.data);
        dfs(node.next, ans);
    }

    public List<Integer> LLTraversal(ListNode head) {
        List<Integer> ans = new ArrayList<>();
        dfs(head, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Java does not perform tail-call optimization, so `N = 10^5` nodes creates `10^5` stack frames and risks `StackOverflowError`.",
          "Never overwrite `head` directly inside iterative code if you still need the original start pointer, though here recursion passes `node->next` by value.",
        ],
        equivalenceNote:
          "Both C++ and Java traverse the linked list recursively in pre-order using `data` and `next`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Visits each of the `N` nodes once, spending `O(1)` per node.",
        spaceExplanation:
          "Call stack grows linearly to depth `N` (`O(N)` auxiliary working space even excluding the output array).",
      },
    },
    optimized: {
      label: "Iterative Runner Pointer Traversal",
      intuition: {
        thinking:
          "Since each node has only one `next` link, there is zero branching—why use the call stack at all when a single moving pointer variable suffices?",
        bruteForceBottleneck:
          "Consumes `O(N)` call-stack space (`10^5` frames at maximum constraint), risking stack overflow in languages without guaranteed tail-call elimination.",
        coreIdea:
          "Initialize a runner pointer `curr = head`. While `curr != null`, append `curr->data` to `ans` and advance `curr = curr->next`.",
        eliminatedWork:
          "Eliminates all `N` recursive function calls and call-stack frame allocations completely.",
        techniqueUsed: "Single-Pointer Iterative Linear Walk",
        whyItWorks:
          "Each `curr = curr->next` step transitions strictly forward along the acyclic chain until `curr` reaches the terminal `null` sentinel.",
        comparisonWithBruteForce:
          "Maintains optimal `O(N)` time while reducing auxiliary working space (beyond the output array) from `O(N)` stack frames to `O(1)`.",
      },
      visual: {
        title: "Iterative curr Runner on [5, 4, 3, 1, 0]",
        caption: "A single curr reference advances across nodes in O(1) auxiliary space.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "5", subLabel: "step 1 (head)", highlight: true },
            { value: "4", subLabel: "step 2" },
            { value: "3", subLabel: "step 3" },
            { value: "1", subLabel: "step 4" },
            { value: "0", subLabel: "step 5" },
          ],
        },
        components: [
          { label: "Runner Pointer curr", desc: "Starts at head so head itself stays intact, stepping curr = curr.next." },
          { label: "Null Guard", desc: "Loop stops cleanly as soon as curr == null, handling empty lists automatically." },
        ],
        walkthroughSteps: [
          "Set curr = head (node 5).",
          "In each loop iteration, append curr.data and advance curr = curr.next: 5 -> 4 -> 3 -> 1 -> 0.",
          "When curr becomes null after node 0, terminate and return [5, 4, 3, 1, 0].",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty list `ans` and set `curr = head`.",
          "While `curr != null`: append `curr->data` to `ans` and update `curr = curr->next`.",
          "Return `ans`.",
        ],
        pseudocode: `function LLTraversalIterative(head):
    ans = []
    curr = head
    while curr != null:
        ans.push(curr.data)
        curr = curr.next
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    vector<int> LLTraversal(ListNode* head) {
        vector<int> ans;
        ListNode* curr = head;
        while (curr != nullptr) {
            ans.push_back(curr->data);
            curr = curr->next;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public List<Integer> LLTraversal(ListNode head) {
        List<Integer> ans = new ArrayList<>();
        ListNode curr = head;
        while (curr != null) {
            ans.add(curr.data);
            curr = curr.next;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using a separate `curr` pointer preserves `head` unchanged in case further operations are needed later.",
          "Handles `head == nullptr` / `null` automatically because the `while` condition fails on entry and returns `[]`.",
        ],
        equivalenceNote:
          "Both C++ and Java walk `curr` from `head` to `nullptr`/`null`, collecting identical sequences in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits each of the `N` nodes exactly once in a single linear pass.",
        spaceExplanation:
          "Uses only one pointer variable `curr` (`O(1)` auxiliary space, excluding the output vector/list).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive pre-order traversal (`dfs(node->next)`)",
          optimized: "Iterative single-pointer `while (curr != null)` loop",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)` (no function call overhead)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` recursion call stack",
          optimized: "`O(1)` auxiliary space (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Illustrates recursive definition of a linked list",
          optimized: "Safe for `N = 10^5` without stack overflow; faster in practice",
        },
        {
          parameter: "Limitations",
          bruteForce: "Risks `StackOverflowError` / segfault at `N = 10^5`",
          optimized: "Requires explicit loop pointer variable `curr`",
        },
      ],
      preferableReason:
        "Iterative traversal runs in `O(1)` auxiliary space and safely scales to `N = 10^5` nodes without risking call-stack overflow.",
      tradeoffNote:
        "Recursion is helpful for reverse-order processing (like printing backwards), whereas forward traversal should always be written iteratively.",
    },
    takeaways: {
      keyConcept:
        "Always traverse with a temporary `curr = head` pointer so `head` is never lost, and prefer iteration over recursion for linear chains up to `10^5` nodes.",
      algorithmicPattern: "Iterative Linked List Runner Pointer",
      commonMistakes: [
        "Advancing `head` itself without keeping a copy when `head` is still needed afterward.",
        "Using `while (curr->next != nullptr)` instead of `while (curr != nullptr)`, which skips the tail node (and crashes on empty list!).",
      ],
      edgeCases: [
        "Empty list (`head == null`): immediately returns `[]`.",
        "Single node (`[1]`): loop executes once and returns `[1]`.",
        "Max length (`N = 10^5`): iterative loop avoids stack overflow completely.",
      ],
      interviewTips: [
        "Explicitly mention stack overflow risk at `10^5` nodes when comparing recursive vs iterative linked list traversal.",
        "Confirm whether node payload field is `data` or `val` before writing helper code.",
      ],
      relatedProblemIds: ["find-the-length-of-the-linked-list", "search-in-linked-list", "convert-array-to-dll"],
    },
  },
  {
    id: "deletion-of-the-head-of-ll",
    sequenceNumber: 166,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Deletion of the head of LL",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/deletion-of-the-head-of-ll",
      leetcodeUrl: "https://leetcode.com/problems/delete-node-in-a-linked-list/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, remove the very first node (the current head) and return the new head of the modified list.",
      inputFormat:
        "A singly linked list `head` (passed by reference `ListNode* &head` in C++).",
      outputFormat:
        "Return the updated `head` pointing to the second node (or `null` if the list had at most one node).",
      constraints: [
        "1 <= number of nodes in the Linked List <= 1000",
        "0 <= ListNode.data <= 100",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3]",
          output: "[2, 3]",
          explanation:
            "Deleting node 1 makes node 2 the new head, resulting in 2 -> 3.",
        },
        {
          input: "linkedList = [1]",
          output: "[]",
          explanation:
            "Removing the sole node leaves an empty list (head becomes null).",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* deleteHead(ListNode* &head)` | Java: `public ListNode deleteHead(ListNode head)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Extraction & List Reconstruction Without First Node",
      intuition: {
        thinking:
          "If we think of the list purely as a sequence of values, deleting the first element corresponds to copying elements `[1 .. n - 1]` into an array and building a brand-new linked list.",
        coreIdea:
          "Traverse from `head->next` to the end, storing each value in a dynamic array, free the original nodes (in C++), build a fresh chain of nodes from those values, update `head`, and return it.",
        whyItWorks:
          "Rebuilding nodes for every value after index `0` produces an exact linked list missing the original head.",
      },
      visual: {
        title: "Rebuilding [2, 3] After Skipping Head [1]",
        caption: "Brute force copies remaining values and reallocates nodes; optimized simply moves head.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "old head (skip)", highlight: true },
            { value: "2", subLabel: "new head" },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "Value Buffer", desc: "Extracts all N - 1 remaining elements into an auxiliary array." },
          { label: "List Rebuild", desc: "Allocates N - 1 fresh nodes and links them sequentially." },
        ],
        walkthroughSteps: [
          "Skip node 1 and copy [2, 3] into an auxiliary array.",
          "Allocate new nodes 2 -> 3 and free old nodes.",
          "Return node 2 as the new head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Collect `curr->data` for all nodes starting from `head->next` into an array `vals`.",
          "Free old nodes (in C++) and build a new linked list using a dummy head from `vals`.",
          "Assign `head = dummy.next` and return `head`.",
        ],
        pseudocode: `function deleteHeadBrute(head):
    if head == null: return null
    vals = []
    curr = head.next
    while curr != null:
        vals.push(curr.data)
        curr = curr.next
    free old list nodes
    head = buildList(vals)
    return head`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteHead(ListNode* &head) {
        if (head == nullptr) return nullptr;
        vector<int> vals;
        for (ListNode* curr = head->next; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    int data;
    ListNode next;
    ListNode() { this.data = 0; this.next = null; }
    ListNode(int x) { this.data = x; this.next = null; }
    ListNode(int x, ListNode next) { this.data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteHead(ListNode head) {
        if (head == null) return null;
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head.next; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Reconstructing `N - 1` nodes touches every single element of the list even though only the first link changes.",
          "Notice the C++ signature takes `ListNode* &head`, so updating `head` also updates the caller's pointer variable.",
        ],
        equivalenceNote:
          "Both C++ and Java extract remaining values after the head and rebuild an identical singly linked list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses all `N - 1` remaining nodes and allocates `N - 1` fresh nodes.",
        spaceExplanation:
          "Stores `N - 1` values in an auxiliary array and allocates `N - 1` new nodes.",
      },
    },
    optimized: {
      label: "O(1) In-Place Head Pointer Advancement",
      intuition: {
        thinking:
          "Why touch nodes `2 .. N` at all when node `2` already holds the intact chain `2 -> 3 -> ... -> N`?",
        bruteForceBottleneck:
          "Copies `N - 1` elements and reallocates the entire remaining list, wasting `O(N)` time and memory.",
        coreIdea:
          "Guard `if (head == null) return null;`. Save `temp = head`, advance `head = head->next`, free `temp` in C++ (garbage collected automatically in Java), and return `head`.",
        eliminatedWork:
          "Eliminates the full list traversal, auxiliary vector, and `N - 1` heap allocations completely.",
        techniqueUsed: "O(1) Pointer Reassignment",
        whyItWorks:
          "Every node from the second node onward already has valid `next` pointers; shifting the external `head` entry point by one hop removes the first node immediately.",
        comparisonWithBruteForce:
          "Improves both time and auxiliary space from `O(N)` to strict `O(1)`.",
      },
      visual: {
        title: "O(1) Head Pointer Shift on [1, 2, 3]",
        caption: "Advancing head = head.next detaches node 1 in a single pointer assignment.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "2", subLabel: "new head", highlight: true },
            { value: "3", subLabel: "tail (unchanged)" },
          ],
        },
        components: [
          { label: "Saved Pointer temp", desc: "Retains address of old head [1] in C++ so delete temp frees memory safely." },
          { label: "Updated head", desc: "head = head.next shifts entry directly to [2] (or null if single node)." },
        ],
        walkthroughSteps: [
          "Check head != null; save temp = head (node 1).",
          "Advance head = head.next so head now points to node 2.",
          "Delete temp in C++ (GC handles it in Java) and return head ([2, 3]).",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Store `temp = head` and update `head = head->next`.",
          "In C++, `delete temp` to avoid leaking the removed node.",
          "Return `head`.",
        ],
        pseudocode: `function deleteHeadO1(head):
    if head == null: return null
    temp = head
    head = head.next
    delete temp   // manual memory languages
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteHead(ListNode* &head) {
        if (head == nullptr) return nullptr;
        ListNode* temp = head;
        head = head->next;
        delete temp; // Free removed head node to prevent memory leak
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    int data;
    ListNode next;
    ListNode() { this.data = 0; this.next = null; }
    ListNode(int x) { this.data = x; this.next = null; }
    ListNode(int x, ListNode next) { this.data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteHead(ListNode head) {
        if (head == null) return null;
        return head.next;
    }
}`,
        lineByLineNotes: [
          "Always save `temp = head` BEFORE calling `delete head`—advancing `head = head->next` first avoids reading freed memory.",
          "In Java, once no external reference remains to the old head node, the garbage collector reclaims it automatically.",
        ],
        equivalenceNote:
          "Both C++ and Java shift the list entry point to `head.next` in `O(1)` time and `O(1)` space.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Performs only a null check and one pointer reassignment regardless of list length.",
        spaceExplanation:
          "Uses at most one temporary pointer `temp` (`O(1)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy remaining `N - 1` values and reconstruct nodes",
          optimized: "Advance `head = head->next` and free old head",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Leaves original nodes untouched if non-destructively copied",
          optimized: "True constant-time deletion—the signature advantage of linked lists over arrays",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear cost defeats `O(1)` front deletion of linked lists",
          optimized: "Mutates the original list structure in place",
        },
      ],
      preferableReason:
        "Advancing `head = head->next` runs in strict `O(1)` time and `O(1)` space without copying or allocating any remaining nodes.",
      tradeoffNote:
        "Unlike contiguous arrays where deleting index 0 takes `O(N)` shifting, singly linked lists support `O(1)` front deletion naturally.",
    },
    takeaways: {
      keyConcept:
        "Deleting the head of a singly linked list is an `O(1)` pointer advance (`head = head->next`)—just save `temp` before freeing in C++.",
      algorithmicPattern: "O(1) Head Pointer Rewiring",
      commonMistakes: [
        "Calling `delete head;` BEFORE moving `head = head->next;`, causing undefined use-after-free!",
        "Forgetting `if (head == nullptr) return nullptr;` on empty lists.",
      ],
      edgeCases: [
        "Single-node list `[1]`: `head->next` is `null`, returning `null` (`[]`).",
        "Empty list `[]`: guard returns `null` without null-pointer dereference.",
      ],
      interviewTips: [
        "Contrast `O(1)` head deletion in a linked list with `O(N)` front-element removal in a vector/ArrayList.",
        "Note why C++ takes `ListNode* &head` by reference while Java returns the new `ListNode` reference.",
      ],
      relatedProblemIds: ["deletion-of-the-tail-of-ll", "deletion-of-the-kth-element-of-ll", "insertion-at-the-head-of-ll"],
    },
  },
  {
    id: "deletion-of-the-tail-of-ll",
    sequenceNumber: 167,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Deletion of the tail of Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/deletion-of-the-tail-of-ll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list, delete the last node (tail) and return the `head` of the updated list.",
      inputFormat:
        "A pointer/reference `head` to the first `ListNode` (`data`, `next`) of a singly linked list.",
      outputFormat:
        "Return the modified list head after removing the tail node (or `null` if the list becomes empty).",
      constraints: [
        "1 <= number of nodes in the Linked List <= 1000",
        "0 <= ListNode.data <= 100",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3]",
          output: "[1, 2]",
          explanation:
            "Removing the last node (3) sets node 2's next pointer to null.",
        },
        {
          input: "linkedList = [1]",
          output: "[]",
          explanation:
            "A 1-node list loses its sole node, making head null.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* deleteTail(ListNode* &head)` | Java: `public ListNode deleteTail(ListNode head)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Extraction & Reconstruction Dropping Last Element",
      intuition: {
        thinking:
          "How can we drop the tail if we first collect the sequence into a random-access array?",
        coreIdea:
          "Traverse the list to store all `N` values in an array, free the old nodes (in C++), and build a new linked list from only the first `N - 1` values (`0 .. N - 2`).",
        whyItWorks:
          "Popping or omitting the last value from an array of all `N` node values reconstructs the exact list without its tail.",
      },
      visual: {
        title: "Dropping Last Element on [1, 2, 3]",
        caption: "Array rebuild copies [1, 2] into fresh nodes; optimized unlinks node 3 directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "new tail", highlight: true },
            { value: "3", subLabel: "removed" },
          ],
        },
        components: [
          { label: "Array vals[0..N-1]", desc: "Buffers all N node payloads before truncating the last one." },
          { label: "Rebuild Chain", desc: "Allocates N - 1 new nodes in memory." },
        ],
        walkthroughSteps: [
          "Read [1, 2, 3] into vals.",
          "Loop over indices 0..1 ([1, 2]) to build a fresh 2-node list.",
          "Return new head [1, 2].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null` or `head->next == null`, free `head` (in C++) and return `null`.",
          "Copy all node values into `vals`.",
          "Free old nodes (in C++) and build a new list using `vals[0 .. vals.size() - 2]`.",
          "Update `head` and return it.",
        ],
        pseudocode: `function deleteTailBrute(head):
    if head == null or head.next == null: return null
    vals = []
    curr = head
    while curr != null:
        vals.push(curr.data)
        curr = curr.next
    vals.popBack()
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteTail(ListNode* &head) {
        if (head == nullptr) return nullptr;
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        if (vals.size() <= 1) {
            head = nullptr;
            return nullptr;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (size_t i = 0; i + 1 < vals.size(); ++i) {
            tail->next = new ListNode(vals[i]);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteTail(ListNode head) {
        if (head == null || head.next == null) return null;
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int i = 0; i < vals.size() - 1; i++) {
            tail.next = new ListNode(vals.get(i));
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Creating `N - 1` brand-new heap nodes wastes `O(N)` auxiliary memory when only the penultimate node's `.next` link changes.",
          "Separately handling `vals.size() <= 1` ensures single-node `[1]` cleanly returns `nullptr` / `null`.",
        ],
        equivalenceNote:
          "Both C++ and Java collect node values, drop the last value, and rebuild the shortened linked list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Performs one pass to extract `N` values and another pass to allocate `N - 1` nodes.",
        spaceExplanation:
          "Requires `O(N)` extra array storage and `N - 1` node allocations.",
      },
    },
    optimized: {
      label: "Single-Pass Two-Hop Lookahead (`curr->next->next != null`)",
      intuition: {
        thinking:
          "In a singly linked list there are no `prev` pointers, so once our runner reaches the tail we cannot step backward. How do we stop at the second-to-last node directly in one pass?",
        bruteForceBottleneck:
          "Copies all elements into an auxiliary array and allocates `N - 1` new nodes instead of simply nulling the penultimate node's `next` link.",
        coreIdea:
          "Handle `head == null` or `head->next == null` (0 or 1 nodes) immediately by deleting `head` (in C++) and returning `null`. For lists with `>= 2` nodes, advance `curr` while `curr->next->next != null`. When the loop ends, `curr` is the second-to-last node: delete `curr->next` in C++ and set `curr->next = null`.",
        eliminatedWork:
          "Eliminates the `O(N)` array allocation, node rebuild, and second pass—mutating only a single `.next` pointer in place.",
        techniqueUsed: "Lookahead Pointer (`curr->next->next`) Traversal",
        whyItWorks:
          "Checking `curr->next->next != null` is safe because `head` and `head->next` are guaranteed non-null on entry, and every step guarantees `curr->next != null` upon entering the next check. The loop halts exactly when `curr->next` is the tail.",
        comparisonWithBruteForce:
          "Reduces auxiliary space from `O(N)` to `O(1)` and performs a single traversal modifying just one pointer.",
      },
      visual: {
        title: "Two-Hop Lookahead Unlink on [1, 2, 3]",
        caption: "curr stops at node [2] because curr.next.next == null, then severs [3].",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "curr (next.next == null)", highlight: true },
          ],
        },
        components: [
          { label: "0/1-Node Guard", desc: "head == null or head.next == null immediately yields null." },
          { label: "Lookahead Loop", desc: "while (curr.next.next != null) stops precisely at the penultimate node." },
        ],
        walkthroughSteps: [
          "Verify [1, 2, 3] has >= 2 nodes (head != null and head.next != null).",
          "Start curr = node 1: curr.next.next is node 3 (!= null), so advance curr to node 2.",
          "At node 2, curr.next.next == null: delete node 3 in C++, set node 2.next = null, return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "If `head->next == null`, `delete head; head = nullptr;` (C++) and return `null`.",
          "Initialize `curr = head`; loop `while (curr->next->next != null) curr = curr->next;`.",
          "Free `curr->next` (C++), set `curr->next = null`, and return `head`.",
        ],
        pseudocode: `function deleteTailLookahead(head):
    if head == null: return null
    if head.next == null:
        delete head; head = null
        return null
    curr = head
    while curr.next.next != null:
        curr = curr.next
    delete curr.next
    curr.next = null
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteTail(ListNode* &head) {
        if (head == nullptr) return nullptr;
        if (head->next == nullptr) {
            delete head;
            head = nullptr;
            return nullptr;
        }
        ListNode* curr = head;
        // Stop at the second-to-last node whose next->next is nullptr
        while (curr->next->next != nullptr) {
            curr = curr->next;
        }
        delete curr->next;
        curr->next = nullptr;
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteTail(ListNode head) {
        if (head == null || head.next == null) return null;
        ListNode curr = head;
        // Stop at the second-to-last node whose next.next is null
        while (curr.next.next != null) {
            curr = curr.next;
        }
        curr.next = null;
        return head;
    }
}`,
        lineByLineNotes: [
          "Guarding `head->next == nullptr` BEFORE entering `curr->next->next != nullptr` prevents a null-pointer dereference on 1-node lists.",
          "In C++, assigning `head = nullptr` when deleting a 1-node list keeps the reference parameter `ListNode* &head` consistent with the return value.",
        ],
        equivalenceNote:
          "Both C++ and Java locate the penultimate node in one pass using `curr->next->next != null` and unlink the tail in `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Walks `N - 2` hops in a single pass to reach the penultimate node.",
        spaceExplanation:
          "Uses only one temporary pointer `curr` (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Extract to array, drop last, and rebuild `N - 1` nodes",
          optimized: "Single-pass `curr->next->next != null` lookahead unlink",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes + heap allocations)",
          optimized: "`O(N)` (single pass, zero allocations)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not modify original nodes if cloned",
          optimized: "In-place `O(1)` space; unlinks tail cleanly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N)` memory and allocation time",
          optimized: "Requires `O(N)` walk unless a `tail` + `prev` (DLL) is maintained",
        },
      ],
      preferableReason:
        "Two-hop lookahead finds the penultimate node in one pass and unlinks the tail with `O(1)` space and zero extra allocations.",
      tradeoffNote:
        "In a singly linked list without a `prev` link, even knowing `tail` isn't enough for `O(1)` tail deletion—you need a doubly linked list for `O(1)` tail removal.",
    },
    takeaways: {
      keyConcept:
        "To delete the tail in a singly linked list, you must stop at the second-to-last node (`curr->next->next == nullptr`) after guarding 0-node and 1-node lists.",
      algorithmicPattern: "Penultimate Lookahead Pointer Traversal",
      commonMistakes: [
        "Evaluating `curr->next->next` when `head->next == nullptr` (1-node list), causing a null-pointer crash!",
        "Stopping at the tail (`curr->next == nullptr`) instead of the node before it—in a singly LL you cannot go back.",
      ],
      edgeCases: [
        "Single node `[1]`: must set `head = nullptr` and return `nullptr`.",
        "Two nodes `[7, 8]`: `curr` never moves (`curr->next->next == null` immediately), unlinks `8`, returns `[7]`.",
      ],
      interviewTips: [
        "Always check `head == null || head.next == null` first before accessing `next.next`.",
        "Note that tail deletion becomes `O(1)` only in a doubly linked list with a `tail` pointer.",
      ],
      relatedProblemIds: ["deletion-of-the-head-of-ll", "deletion-of-the-kth-element-of-ll", "insertion-at-the-tail-of-ll"],
    },
  },
  {
    id: "deletion-of-the-kth-element-of-ll",
    sequenceNumber: 168,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Deletion of the Kth element of Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/deletion-of-the-kth-element-of-ll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and a 1-based integer position `k`, delete the `k`-th node from the linked list and return the updated `head`.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`) and 1-based integer `k`.",
      outputFormat:
        "Return the `head` of the linked list with the `k`-th node removed.",
      constraints: [
        "n == number of nodes in the Linked List",
        "1 <= n <= 1000",
        "0 <= ListNode.data <= 100",
        "1 <= k <= n",
      ],
      examples: [
        {
          input: "linkedList = [3, 4, 5], k = 2",
          output: "[3, 5]",
          explanation:
            "The 2nd node (value 4) is bypassed so node 3 points directly to node 5.",
        },
        {
          input: "linkedList = [1, 2, 3], k = 1",
          output: "[2, 3]",
          explanation:
            "Removing the 1st node updates head to node 2.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* deleteKthNode(ListNode* &head, int k)` | Java: `public ListNode deleteKthNode(ListNode head, int k)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Copy Skipping Index (k - 1) + Rebuild",
      intuition: {
        thinking:
          "How can we delete by 1-based index `k` if we convert the linked list into an indexed array first?",
        coreIdea:
          "Copy all node values into a dynamic array `vals`, omit index `k - 1` (if valid), free the old list (in C++), and build a new linked list from the remaining values.",
        whyItWorks:
          "Arrays natively support 0-based index exclusion (`i != k - 1`), so reconstructing nodes yields the list without its `k`-th element.",
      },
      visual: {
        title: "Deleting 2nd Node on [3, 4, 5] (k = 2)",
        caption: "Brute force rebuilds [3, 5]; optimized rewires node [3] -> [5] directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "pos 1 (prev)" },
            { value: "4", subLabel: "pos 2 (k=2 delete)", highlight: true },
            { value: "5", subLabel: "pos 3" },
          ],
        },
        components: [
          { label: "Full Extraction", desc: "Reads all N nodes even when k = 1 or k = 2." },
          { label: "Index Filter", desc: "Skips 0-based index k - 1 during reconstruction." },
        ],
        walkthroughSteps: [
          "Extract [3, 4, 5] into vals.",
          "Rebuild chain skipping index k - 1 = 1 (value 4).",
          "Return reconstructed [3, 5].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null` or `k <= 0`, return `head`.",
          "Extract all node values into `vals`.",
          "Free old nodes (in C++), and rebuild a new list appending `vals[i]` for every `i != k - 1`.",
          "Update `head` and return it.",
        ],
        pseudocode: `function deleteKthBrute(head, k):
    if head == null or k <= 0: return head
    vals = toArray(head)
    free old list
    dummy = Node(0), tail = dummy
    for i from 0 to length(vals) - 1:
        if i != k - 1:
            tail.next = Node(vals[i])
            tail = tail.next
    return dummy.next`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteKthNode(ListNode* &head, int k) {
        if (head == nullptr || k <= 0) return head;
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int i = 0; i < static_cast<int>(vals.size()); ++i) {
            if (i != k - 1) {
                tail->next = new ListNode(vals[i]);
                tail = tail->next;
            }
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteKthNode(ListNode head, int k) {
        if (head == null || k <= 0) return head;
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int i = 0; i < vals.size(); i++) {
            if (i != k - 1) {
                tail.next = new ListNode(vals.get(i));
                tail = tail.next;
            }
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Scans all `N` nodes and allocates `N - 1` fresh nodes even if `k = 1` or `k = 2`.",
          "Safely handles `k > n` by keeping all elements intact instead of crashing.",
        ],
        equivalenceNote:
          "Both C++ and Java dump node payloads into an array, exclude 0-based index `k - 1`, and rebuild the list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Always traverses all `N` nodes regardless of `k` and builds `N - 1` new nodes.",
        spaceExplanation:
          "Allocates `O(N)` array storage and `N - 1` nodes.",
      },
    },
    optimized: {
      label: "Early-Stop In-Place Predecessor Rewiring (`O(k)` Time, `O(1)` Space)",
      intuition: {
        thinking:
          "To delete node `k`, we only need a pointer to node `k - 1` (or handle `k == 1` directly as head deletion). Why walk past node `k` at all?",
        bruteForceBottleneck:
          "Scans the entire list (`O(N)` always) and allocates `O(N)` memory instead of stopping at position `k - 1`.",
        coreIdea:
          "If `head == null || k <= 0`, return `head`. If `k == 1`, advance `head = head->next` (freeing old head in C++). For `k >= 2`, walk `curr` up to `k - 2` hops so `curr` lands on the `(k - 1)`-th node; if `curr != null && curr->next != null`, unlink `target = curr->next` via `curr->next = target->next` and free `target`.",
        eliminatedWork:
          "Eliminates the `O(N)` auxiliary array, avoids creating any new nodes, and halts traversal at position `k` (`O(min(k, N))` steps).",
        techniqueUsed: "Single-Pass Predecessor Bypass with Early Stop",
        whyItWorks:
          "Position `k - 1` precedes the target node `k`. Bypassing `curr->next = curr->next->next` splices out the `k`-th node cleanly while keeping nodes `1 .. k - 1` and `k + 1 .. N` untouched.",
        comparisonWithBruteForce:
          "Cuts time from `O(N)` to `O(min(k, N))` (`O(1)` when `k = 1`) and auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Predecessor Bypass for [3, 4, 5], k = 2",
        caption: "curr stops at pos k - 1 = 1 (value 3) and rewires 3 -> 5 directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "curr (k-1 = 1)", highlight: true },
            { value: "5", subLabel: "curr.next (was pos 3)" },
          ],
        },
        components: [
          { label: "k == 1 Fast Path", desc: "Delegates directly to O(1) head advancement." },
          { label: "Predecessor Stop (k - 1)", desc: "Stops after k - 2 steps so curr.next is the node to delete." },
        ],
        walkthroughSteps: [
          "Since k = 2 != 1, start curr = head (pos 1, node 3) with pos = 1.",
          "pos < k - 1 (1 < 1) is false, so loop ends immediately at predecessor node 3.",
          "Save target = node 4, set node 3.next = node 5, delete target in C++, return [3, 5].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null || k <= 0`, return `head`.",
          "If `k == 1`: save `temp = head`, set `head = head->next`, `delete temp` (C++), return `head`.",
          "Set `curr = head` and `pos = 1`. While `curr != null && pos < k - 1`: advance `curr = curr->next`, `pos++`.",
          "If `curr != null && curr->next != null`: save `target = curr->next`, set `curr->next = target->next`, `delete target` (C++).",
          "Return `head`.",
        ],
        pseudocode: `function deleteKthInPlace(head, k):
    if head == null or k <= 0: return head
    if k == 1:
        temp = head
        head = head.next
        delete temp
        return head
    curr = head, pos = 1
    while curr != null and pos < k - 1:
        curr = curr.next
        pos++
    if curr != null and curr.next != null:
        target = curr.next
        curr.next = target.next
        delete target
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteKthNode(ListNode* &head, int k) {
        if (head == nullptr || k <= 0) return head;
        if (k == 1) {
            ListNode* temp = head;
            head = head->next;
            delete temp;
            return head;
        }
        ListNode* curr = head;
        for (int pos = 1; curr != nullptr && pos < k - 1; ++pos) {
            curr = curr->next;
        }
        if (curr != nullptr && curr->next != nullptr) {
            ListNode* target = curr->next;
            curr->next = target->next;
            delete target;
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteKthNode(ListNode head, int k) {
        if (head == null || k <= 0) return head;
        if (k == 1) return head.next;

        ListNode curr = head;
        for (int pos = 1; curr != null && pos < k - 1; pos++) {
            curr = curr.next;
        }
        if (curr != null && curr.next != null) {
            curr.next = curr.next.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Stopping at `pos == k - 1` makes `curr` the predecessor of node `k`, avoiding an extra `prev` pointer.",
          "Checking `curr != nullptr && curr->next != nullptr` protects safely even if a caller passes `k > length`.",
        ],
        equivalenceNote:
          "Both C++ and Java treat `k == 1` in `O(1)` and walk `k - 2` hops to unlink `curr->next` in `O(min(k, N))` time.",
      },
      complexity: {
        time: "O(min(k, N))",
        space: "O(1)",
        timeExplanation:
          "Takes `O(1)` when `k = 1` and traverses at most `k - 2` steps (`O(N)` worst case when `k = N`).",
        spaceExplanation:
          "Uses only `O(1)` extra pointer and counter variables.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, omit index `k - 1`, and rebuild `N - 1` nodes",
          optimized: "Handle `k == 1` + walk to `(k - 1)`-th node and rewire `next`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(min(k, N))` (`O(1)` at head, `O(N)` at tail)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple index-based exclusion",
          optimized: "Early termination at `k`, zero heap allocations, modifies 1 pointer",
        },
        {
          parameter: "Limitations",
          bruteForce: "Always visits all `N` nodes and reallocates list",
          optimized: "Mutates the original linked list in place",
        },
      ],
      preferableReason:
        "Stopping directly at node `k - 1` deletes the `k`-th node in `O(k)` time and `O(1)` space without touching nodes `k + 1 .. N`.",
      tradeoffNote:
        "You can unify `k == 1` and `k >= 2` cleanly using a dummy sentinel node (`dummy.next = head`), at the cost of one stack-allocated dummy node.",
    },
    takeaways: {
      keyConcept:
        "To remove the `k`-th node (`k >= 2`) in a singly linked list, advance exactly `k - 2` hops from `head` to reach node `k - 1` and rewire `curr->next = curr->next->next`.",
      algorithmicPattern: "Predecessor-Stop Pointer Bypass",
      commonMistakes: [
        "Off-by-one errors: walking `k - 1` steps instead of `k - 2` lands on node `k` itself instead of node `k - 1`!",
        "Forgetting to guard `curr != nullptr && curr->next != nullptr` when `k` exceeds the list length.",
      ],
      edgeCases: [
        "`k = 1` on `[1, 2, 3]` -> `[2, 3]`; `k = 1` on `[1]` -> `[]`.",
        "`k = n` (`[7, 7, 7], k = 3`) -> `[7, 7]` (deletes tail cleanly).",
        "`k > n` -> safely leaves list untouched.",
      ],
      interviewTips: [
        "Trace `k = 1`, `k = 2`, and `k = n` aloud so off-by-one loop bounds (`pos < k - 1`) are crystal clear.",
        "Highlight the `O(min(k, N))` early exit benefit over scanning the whole list.",
      ],
      relatedProblemIds: ["deletion-of-the-head-of-ll", "deletion-of-the-tail-of-ll", "delete-the-element-with-value-x"],
    },
  },
  {
    id: "delete-the-element-with-value-x",
    sequenceNumber: 169,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Delete the element with value X",
    difficulty: "Core",
    topicTags: ["Linked List", "Arrays"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/delete-the-element-with-value-x",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and an integer `X`, delete the node whose `data` equals `X` (if it exists) and return the `head` of the modified linked list.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`) and an integer target value `X`.",
      outputFormat:
        "Return the `head` of the modified list, unchanged if no node equals `X`.",
      constraints: [
        "n == number of nodes in the Linked List",
        "1 <= n <= 1000",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
        "Number of nodes with value X is either 0 or 1",
      ],
      examples: [
        {
          input: "linkedList = [3, 4, 5], X = 5",
          output: "[3, 4]",
          explanation:
            "The tail node with value 5 is located and removed.",
        },
        {
          input: "linkedList = [3, 4, 5], X = 7",
          output: "[3, 4, 5]",
          explanation:
            "Value 7 does not appear in the list, so the list remains unchanged.",
        },
        {
          input: "linkedList = [3, 4, 5], X = 3",
          output: "[4, 5]",
          explanation:
            "When X matches the head node, head moves to node 4.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* deleteNodeWithValueX(ListNode* &head, int X)` | Java: `public ListNode deleteNodeWithValueX(ListNode head, int X)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Filtering & List Reconstruction",
      intuition: {
        thinking:
          "How can we remove value `X` without reasoning about head vs middle pointer edge cases?",
        coreIdea:
          "Copy all node values into a dynamic array skipping the matching value `X` (at most once), free the original nodes (in C++), and build a fresh linked list from the filtered array.",
        whyItWorks:
          "Filtering values in an array and rebuilding nodes avoids modifying any pointers directly during search.",
      },
      visual: {
        title: "Value-X Filtering on [3, 4, 5], X = 5",
        caption: "Brute force copies [3, 4] into fresh nodes; optimized unlinks [5] in place.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "keep" },
            { value: "4", subLabel: "keep" },
            { value: "5", subLabel: "matches X=5", highlight: true },
          ],
        },
        components: [
          { label: "Filtered Buffer", desc: "Appends every payload except the matched value X." },
          { label: "Reconstructed List", desc: "Allocates up to N new nodes regardless of whether X existed." },
        ],
        walkthroughSteps: [
          "Traverse [3, 4, 5]: keep 3, keep 4, skip 5.",
          "Free old nodes and build fresh list [3, 4].",
          "Return head of reconstructed list.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Traverse `curr = head`, appending `curr->data` to `vals` unless it is the first occurrence equal to `X`.",
          "Free old nodes (C++) and rebuild a new linked list from `vals`.",
          "Update `head` and return it.",
        ],
        pseudocode: `function deleteValueXBrute(head, X):
    if head == null: return null
    vals = []
    removed = false
    curr = head
    while curr != null:
        if not removed and curr.data == X:
            removed = true
        else:
            vals.push(curr.data)
        curr = curr.next
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteNodeWithValueX(ListNode* &head, int X) {
        if (head == nullptr) return nullptr;
        vector<int> vals;
        bool removed = false;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            if (!removed && curr->data == X) {
                removed = true;
            } else {
                vals.push_back(curr->data);
            }
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteNodeWithValueX(ListNode head, int X) {
        if (head == null) return null;
        List<Integer> vals = new ArrayList<>();
        boolean removed = false;
        for (ListNode curr = head; curr != null; curr = curr.next) {
            if (!removed && curr.data == X) {
                removed = true;
            } else {
                vals.add(curr.data);
            }
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Even when `X` is missing (`X = 7`), the brute-force approach reallocates every node in the list.",
          "Tracking `removed` guarantees at most one node is deleted even if duplicates existed outside the stated constraint.",
        ],
        equivalenceNote:
          "Both C++ and Java filter out the matching `X` payload and reconstruct an identical linked list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Always scans all `N` nodes and constructs `N - 1` or `N` fresh nodes.",
        spaceExplanation:
          "Uses `O(N)` auxiliary array space and allocates new heap nodes.",
      },
    },
    optimized: {
      label: "In-Place Predecessor-Lookahead Deletion with Early Exit",
      intuition: {
        thinking:
          "By inspecting `curr->next->data` (after handling `head->data == X` first, or using a dummy sentinel node), we always hold the predecessor right when we discover `X`!",
        bruteForceBottleneck:
          "Allocates `O(N)` extra array and list memory and always traverses all `N` nodes even if `X` is at the very front.",
        coreIdea:
          "Guard `head == null`. Check if `head->data == X`: if so, advance `head = head->next`, delete the old head in C++, and return immediately (`O(1)`!). Otherwise walk `curr = head` while `curr->next != null`: the moment `curr->next->data == X`, unlink `target = curr->next` via `curr->next = target->next`, free `target` in C++, and `break` immediately.",
        eliminatedWork:
          "Eliminates the `O(N)` array, zero node allocations, and stops scanning as soon as `X` is found.",
        techniqueUsed: "Single-Pass Lookahead Scan + Early Termination",
        whyItWorks:
          "Checking `head->data == X` separately handles the only node lacking a predecessor; every subsequent node is checked via `curr->next->data`, ensuring `curr` is already the predecessor needed to splice out `curr->next`.",
        comparisonWithBruteForce:
          "Drops auxiliary space from `O(N)` to `O(1)` and halts immediately upon finding `X`.",
      },
      visual: {
        title: "In-Place Lookahead Deletion on [3, 4, 5], X = 5",
        caption: "curr advances to [4], spots curr.next.data == 5, and sets 4.next = null.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "3", subLabel: "head" },
            { value: "4", subLabel: "curr (next.data == 5)", highlight: true },
          ],
        },
        components: [
          { label: "Head Check", desc: "If head.data == X, deletes head in O(1) without scanning." },
          { label: "Lookahead curr.next.data", desc: "Keeps curr one node behind the candidate so rewiring needs no separate prev." },
        ],
        walkthroughSteps: [
          "Check head (3 != 5), so start curr = node 3.",
          "curr.next is 4 (!= 5), advance curr to node 4; now curr.next.data == 5 matches X!",
          "Save target = node 5, set node 4.next = null, delete target in C++, and return [3, 4].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "If `head->data == X`: save `temp = head`, set `head = head->next`, `delete temp` (C++), return `head`.",
          "Set `curr = head`. While `curr->next != null`: if `curr->next->data == X`, save `target = curr->next`, set `curr->next = target->next`, `delete target` (C++), and `break`; else `curr = curr->next`.",
          "Return `head`.",
        ],
        pseudocode: `function deleteValueXInPlace(head, X):
    if head == null: return null
    if head.data == X:
        temp = head
        head = head.next
        delete temp
        return head
    curr = head
    while curr.next != null:
        if curr.next.data == X:
            target = curr.next
            curr.next = target.next
            delete target
            break
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* deleteNodeWithValueX(ListNode* &head, int X) {
        if (head == nullptr) return nullptr;
        if (head->data == X) {
            ListNode* temp = head;
            head = head->next;
            delete temp;
            return head;
        }
        ListNode* curr = head;
        while (curr->next != nullptr) {
            if (curr->next->data == X) {
                ListNode* target = curr->next;
                curr->next = target->next;
                delete target;
                break;
            }
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode deleteNodeWithValueX(ListNode head, int X) {
        if (head == null) return null;
        if (head.data == X) return head.next;

        ListNode curr = head;
        while (curr.next != null) {
            if (curr.next.data == X) {
                curr.next = curr.next.next;
                break;
            }
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Stopping via `break` immediately after unlinking handles both single-occurrence constraints and avoids touching trailing nodes.",
          "If a follow-up asks to delete ALL nodes equal to `X`, replace `break` with an `else` advance and use a `while (head != null && head.data == X)` loop (or a dummy sentinel node!).",
        ],
        equivalenceNote:
          "Both C++ and Java handle head deletion in `O(1)` and scan with `curr->next->data == X` lookahead to splice out `X` in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Best case `O(1)` if `X` is at head; worst case `O(N)` if `X` is at the tail or absent.",
        spaceExplanation:
          "Uses only one temporary pointer `curr` (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array skipping `X` and reconstruct linked list",
          optimized: "Head guard + lookahead `curr->next->data == X` in-place unlink",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(1)` best (at head), `O(N)` worst (absent or at tail)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "No special head-vs-middle case logic",
          optimized: "Zero allocations, early exit on match, `O(1)` auxiliary memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary allocations even when `X` is missing",
          optimized: "Requires explicit head check (unless using a dummy node)",
        },
      ],
      preferableReason:
        "In-place lookahead stops immediately upon matching `X` and removes it by updating a single pointer in `O(1)` space.",
      tradeoffNote:
        "A stack-allocated dummy node (`ListNode dummy(0, head)`) removes the separate `head->data == X` check cleanly if multiple deletions are expected.",
    },
    takeaways: {
      keyConcept:
        "Lookahead (`curr->next->data == X`) eliminates maintaining a lagging `prev` pointer once the `head` node itself has been checked.",
      algorithmicPattern: "Dummy/Head-Guarded Lookahead Deletion",
      commonMistakes: [
        "Forgetting the `head->data == X` check when `X` is the very first node.",
        "Advancing `curr = curr->next` even after deleting `curr->next` when adapting to 'delete all occurrences', which skips checking consecutive `X`s!",
      ],
      edgeCases: [
        "`X` absent from list (`[3,4,5], X=7`): returns `[3,4,5]` unchanged.",
        "`X` is head (`[3,4,5], X=3`) or sole node (`[3], X=3`): returns `[4,5]` / `[]`.",
        "`X` is tail (`[3,4,5], X=5`): sets `4.next = null`, returns `[3,4]`.",
      ],
      interviewTips: [
        "Ask whether only the first occurrence or ALL occurrences of `X` should be removed (and explain how a dummy node makes 'remove all' trivial).",
        "Mention `O(1)` best-case exit when `X` sits at `head`.",
      ],
      relatedProblemIds: ["deletion-of-the-kth-element-of-ll", "insertion-before-the-value-x-in-ll", "search-in-linked-list"],
    },
  },
  {
    id: "insertion-at-the-head-of-ll",
    sequenceNumber: 170,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Insertion at the head of Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insertion-at-the-head-of-ll",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-a-node-at-the-beginning-of-a-singly-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and an integer `X`, insert a new node containing value `X` at the front (head) of the linked list and return the updated `head`.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`, possibly `null`) and an integer `X`.",
      outputFormat:
        "Return the new `head` node pointing to `[X, ...originalList]`.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 1000",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3], X = 7",
          output: "[7, 1, 2, 3]",
          explanation:
            "A new node with value 7 points to node 1 and becomes the new head.",
        },
        {
          input: "linkedList = [], X = 7",
          output: "[7]",
          explanation:
            "Inserting into an empty list creates a single-node list [7].",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertAtHead(ListNode* &head, int X)` | Java: `public ListNode insertAtHead(ListNode head, int X)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Prepend & Full List Reconstruction",
      intuition: {
        thinking:
          "How does inserting at index 0 behave if you think of the list as a sequence in an array?",
        coreIdea:
          "Initialize an array `vals = [X]`, append all existing `N` node values from `head`, free the old list (in C++), and allocate a brand-new linked list of `N + 1` nodes.",
        whyItWorks:
          "Placing `X` at index `0` of `vals` followed by all existing elements constructs `[X, ...original]` identically.",
      },
      visual: {
        title: "Prepending X = 7 Before [1, 2, 3]",
        caption: "Brute force copies [7, 1, 2, 3] into 4 fresh nodes; optimized links 7 -> 1 directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "7", subLabel: "new node (X)", highlight: true },
            { value: "1", subLabel: "old head" },
            { value: "2", subLabel: "node 2" },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "Array [X, ...]", desc: "Simulates front insertion like shifting elements in a contiguous array." },
          { label: "Full Reallocation", desc: "Allocates N + 1 nodes even though existing nodes 1->2->3 never changed." },
        ],
        walkthroughSteps: [
          "Create vals = [7] and append 1, 2, 3 by walking head.",
          "Rebuild 4 nodes 7 -> 1 -> 2 -> 3 and return new head.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vals = [X]`.",
          "Traverse `curr = head`, appending `curr->data` to `vals`.",
          "Free old list (C++) and allocate a fresh chain from `vals`.",
          "Assign `head` and return it.",
        ],
        pseudocode: `function insertAtHeadBrute(head, X):
    vals = [X]
    curr = head
    while curr != null:
        vals.push(curr.data)
        curr = curr.next
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtHead(ListNode* &head, int X) {
        vector<int> vals;
        vals.push_back(X);
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtHead(ListNode head, int X) {
        List<Integer> vals = new ArrayList<>();
        vals.add(X);
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Rebuilding all `N + 1` nodes turns an inherently `O(1)` operation into `O(N)` time and space.",
          "Still handles `head == nullptr` cleanly because `vals` contains `[X]`.",
        ],
        equivalenceNote:
          "Both C++ and Java prepend `X` before existing values and reconstruct the full list.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses all `N` nodes and creates `N + 1` new nodes.",
        spaceExplanation:
          "Stores `N + 1` elements in an auxiliary array and allocates `N + 1` nodes.",
      },
    },
    optimized: {
      label: "O(1) Direct Head Prepend (`new ListNode(X, head)`)",
      intuition: {
        thinking:
          "The existing list `1 -> 2 -> 3` already has all its internal links intact. All we need is a single new node holding `X` whose `next` points directly to the old `head`!",
        bruteForceBottleneck:
          "Walks and reallocates all `N` existing nodes unnecessarily.",
        coreIdea:
          "Allocate `newNode = new ListNode(X, head)` (setting `newNode.next = head`), update `head = newNode`, and return `head`.",
        eliminatedWork:
          "Eliminates the `O(N)` traversal, temporary vector, and `N` extra node allocations completely.",
        techniqueUsed: "O(1) Node Allocation & Head Reassignment",
        whyItWorks:
          "Linking `newNode->next = head` works seamlessly whether `head` is non-null (`7 -> 1 -> 2 -> 3`) or `null` (`7 -> null`), taking exactly one allocation and two pointer writes.",
        comparisonWithBruteForce:
          "Improves time and auxiliary space from `O(N)` to `O(1)`—strictly optimal.",
      },
      visual: {
        title: "O(1) Head Insertion of X = 7 into [1, 2, 3]",
        caption: "Create node(7) with next = old head (1) and point head to node(7) in O(1).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "7", subLabel: "new head (next -> 1)", highlight: true },
            { value: "1", subLabel: "former head" },
            { value: "2", subLabel: "unchanged" },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "Constructor ListNode(X, head)", desc: "Sets data = X and next = head atomically in one step." },
          { label: "head = newNode", desc: "Updates caller reference (C++) and returns the new entry node." },
        ],
        walkthroughSteps: [
          "Allocate newNode with data = 7 and next = head (pointing to node 1).",
          "Assign head = newNode so head points to 7 -> 1 -> 2 -> 3 -> null.",
          "Return head in O(1) time and O(1) auxiliary space.",
        ],
      },
      algorithm: {
        steps: [
          "Construct `newNode = new ListNode(X, head)` (so `newNode->data = X` and `newNode->next = head`).",
          "Assign `head = newNode`.",
          "Return `head`.",
        ],
        pseudocode: `function insertAtHeadO1(head, X):
    head = new ListNode(X, head)
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtHead(ListNode* &head, int X) {
        head = new ListNode(X, head);
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtHead(ListNode head, int X) {
        return new ListNode(X, head);
    }
}`,
        lineByLineNotes: [
          "In C++, `head = new ListNode(X, head)` evaluates the right-hand constructor argument `head` BEFORE updating `head`, keeping the expression concise and safe.",
          "When `head` is `nullptr` / `null`, the new node's `next` automatically becomes `nullptr` / `null`, handling empty lists without an `if` branch.",
        ],
        equivalenceNote:
          "Both C++ and Java create one `ListNode(X, head)` pointing to the prior head and return it in `O(1)` time.",
      },
      complexity: {
        time: "O(1)",
        space: "O(1)",
        timeExplanation:
          "Performs one node allocation and two pointer writes regardless of list length.",
        spaceExplanation:
          "Allocates only the single new node required for the inserted element (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy list after `X` into array and rebuild `N + 1` nodes",
          optimized: "Allocate `new ListNode(X, head)` and reassign `head`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Produces a fresh copy leaving original nodes untouched",
          optimized: "True `O(1)` front insertion; handles empty lists with zero extra branches",
        },
        {
          parameter: "Limitations",
          bruteForce: "Linear cost defeats the main benefit of linked lists",
          optimized: "Mutates the caller's list head",
        },
      ],
      preferableReason:
        "Creating a single `ListNode(X, head)` takes `O(1)` time and space, making linked lists ideal for stack/deque front insertions.",
      tradeoffNote:
        "Even `ArrayList` / `std::vector` needs `O(N)` shifts for front insertion (unless using a ring buffer), whereas linked lists handle front insertion in `O(1)`.",
    },
    takeaways: {
      keyConcept:
        "Inserting at the head of a singly linked list is always `new ListNode(X, head)` in `O(1)` time, even when `head == null`.",
      algorithmicPattern: "O(1) Front Node Splice",
      commonMistakes: [
        "Setting `head = new ListNode(X)` BEFORE saving the old `head` for `newNode->next`, losing the entire existing list!",
        "Writing unnecessary `if (head == null)` special cases when `new ListNode(X, head)` already sets `next = null` for empty lists.",
      ],
      edgeCases: [
        "Empty list (`[]`, `X = 7`): creates `[7]` with `next = null`.",
        "Single-node list (`[1]`, `X = 0`): creates `0 -> 1 -> null`.",
      ],
      interviewTips: [
        "Point out how `new ListNode(X, head)` uses the 2-argument constructor to avoid separate null checks.",
        "Note that `Stack` implementations backed by a linked list rely directly on `insertAtHead` (`push`) and `deleteHead` (`pop`) in `O(1)`.",
      ],
      relatedProblemIds: ["deletion-of-the-head-of-ll", "insertion-at-the-tail-of-ll", "insertion-at-the-kth-position-of-ll"],
    },
  },
  {
    id: "insertion-at-the-tail-of-ll",
    sequenceNumber: 171,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Insertion at the tail of Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insertion-at-the-tail-of-ll",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and an integer `X`, append a new node containing `X` at the end (tail) of the linked list and return the updated `head`.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`, possibly `null`) and an integer `X`.",
      outputFormat:
        "Return the `head` of the linked list after appending `X` as the final node.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 1000",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3], X = 7",
          output: "[1, 2, 3, 7]",
          explanation:
            "Walking to the tail node 3 and linking node 7 produces 1 -> 2 -> 3 -> 7.",
        },
        {
          input: "linkedList = [], X = 0",
          output: "[0]",
          explanation:
            "When the input list is empty, the newly allocated node [0] becomes head.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertAtTail(ListNode* &head, int X)` | Java: `public ListNode insertAtTail(ListNode head, int X)` inside `class Solution` (uses `data` and `next`).",
    },
    bruteForce: {
      label: "Array Copy Append & Full List Reconstruction",
      intuition: {
        thinking:
          "How can we append `X` to the end if we first treat the linked list as an array?",
        coreIdea:
          "Extract all `N` node values into a dynamic array `vals`, push `X` onto the back of `vals`, free the old nodes (in C++), and allocate a brand-new linked list of `N + 1` nodes.",
        whyItWorks:
          "Appending to the back of an array and converting back to nodes preserves order and adds `X` at the tail.",
      },
      visual: {
        title: "Appending X = 7 to [1, 2, 3]",
        caption: "Brute force rebuilds 4 fresh nodes; optimized walks directly to [3] and sets 3.next = 7.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "node 2" },
            { value: "3", subLabel: "old tail" },
            { value: "7", subLabel: "appended (X)", highlight: true },
          ],
        },
        components: [
          { label: "Array Buffer", desc: "Copies all existing N values plus X into contiguous memory." },
          { label: "Node Reallocation", desc: "Allocates N + 1 new ListNode objects instead of 1." },
        ],
        walkthroughSteps: [
          "Copy [1, 2, 3] into vals and push 7 -> [1, 2, 3, 7].",
          "Reallocate 4 fresh nodes and return the new head.",
        ],
      },
      algorithm: {
        steps: [
          "Collect all node values into `vals` and append `X`.",
          "Free existing nodes (in C++).",
          "Construct a fresh chain from `vals`, update `head`, and return `head`.",
        ],
        pseudocode: `function insertAtTailBrute(head, X):
    vals = toArray(head)
    vals.push(X)
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtTail(ListNode* &head, int X) {
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        vals.push_back(X);
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtTail(ListNode head, int X) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        vals.add(X);
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Allocating `N + 1` nodes wastes `O(N)` memory when only a single new node is actually needed.",
          "Notice the empty-list case `head == nullptr` is handled naturally because `vals` still receives `X`.",
        ],
        equivalenceNote:
          "Both C++ and Java dump list payloads, append `X`, and construct an identical new chain.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses `N` nodes and allocates `N + 1` new nodes.",
        spaceExplanation:
          "Uses `O(N)` auxiliary array space plus `N` extra allocations.",
      },
    },
    optimized: {
      label: "Single-Pass Tail Walk & Direct Attachment",
      intuition: {
        thinking:
          "Nodes `1 .. N - 1` don't change at all! We just need to walk to the current last node (whose `next` is `null`) and point its `next` to a single new `ListNode(X)`.",
        bruteForceBottleneck:
          "Copies all `N` values to an array and reallocates the entire list (`O(N)` extra heap memory).",
        coreIdea:
          "Handle the empty list (`head == null`) by setting `head = new ListNode(X)` and returning `head`. Otherwise start `curr = head`, advance `while (curr->next != null) curr = curr->next;`, and attach `curr->next = new ListNode(X)`.",
        eliminatedWork:
          "Eliminates the auxiliary array and `N` unnecessary node allocations—allocating strictly 1 node in `O(1)` auxiliary space.",
        techniqueUsed: "Single-Pointer Tail Walk (`curr->next != null`)",
        whyItWorks:
          "Because `head` is non-null inside the `else` path, `curr` advances until `curr->next == null`, which uniquely identifies the final node. Setting `curr->next = new ListNode(X)` appends `[X]` at the end while preserving `head`.",
        comparisonWithBruteForce:
          "Keeps `O(N)` single-pass traversal (cannot avoid walking to the tail without a cached tail pointer) while cutting auxiliary working memory from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Tail Attachment on [1, 2, 3], X = 7",
        caption: "curr advances until curr.next == null (node 3), then attaches new ListNode(7).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "head" },
            { value: "2", subLabel: "step 1" },
            { value: "3", subLabel: "curr (old tail)", highlight: true },
            { value: "7", subLabel: "new tail (X)", highlight: true },
          ],
        },
        components: [
          { label: "Empty Guard", desc: "If head == null, allocates ListNode(X) as the new head in O(1)." },
          { label: "Tail Stop Loop", desc: "while (curr.next != null) halts on the final node instead of falling off to null." },
        ],
        walkthroughSteps: [
          "Check head != null; set curr = node 1.",
          "Advance curr -> node 2 -> node 3; stop because node 3.next == null.",
          "Allocate a single new node(7) and set node 3.next = node(7), returning head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`: set `head = new ListNode(X)` and return `head`.",
          "Initialize `curr = head`.",
          "While `curr->next != null`, advance `curr = curr->next`.",
          "Set `curr->next = new ListNode(X)` and return `head`.",
        ],
        pseudocode: `function insertAtTailInPlace(head, X):
    if head == null:
        head = new ListNode(X)
        return head
    curr = head
    while curr.next != null:
        curr = curr.next
    curr.next = new ListNode(X)
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtTail(ListNode* &head, int X) {
        if (head == nullptr) {
            head = new ListNode(X);
            return head;
        }
        ListNode* curr = head;
        while (curr->next != nullptr) {
            curr = curr->next;
        }
        curr->next = new ListNode(X);
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtTail(ListNode head, int X) {
        if (head == null) return new ListNode(X);
        ListNode curr = head;
        while (curr.next != null) {
            curr = curr.next;
        }
        curr.next = new ListNode(X);
        return head;
    }
}`,
        lineByLineNotes: [
          "Loop condition `curr->next != nullptr` stops ON the tail node rather than stepping off to `nullptr`, where we could no longer attach anything.",
          "In C++, assigning `head = new ListNode(X)` when `head == nullptr` updates the caller's reference parameter as well as the returned pointer.",
        ],
        equivalenceNote:
          "Both C++ and Java walk to the last node with `curr->next != null` and attach a single `ListNode(X)` in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Walks `N - 1` links in one pass (`O(1)` if empty).",
        spaceExplanation:
          "Allocates only the 1 new tail node and uses 1 runner pointer (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, append `X`, and rebuild `N + 1` nodes",
          optimized: "Guard empty list + walk to `curr->next == null` and attach `new ListNode(X)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (plus `N` extra allocations)",
          optimized: "`O(N)` single walk (`O(1)` if empty)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids special empty-list pointer case",
          optimized: "Zero wasted allocations; strict `O(1)` working memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary array & heap churn",
          optimized: "Still `O(N)` time unless the list struct maintains a cached `tail` pointer",
        },
      ],
      preferableReason:
        "Walking to the tail with `curr->next != null` attaches the single new node directly in `O(1)` auxiliary space.",
      tradeoffNote:
        "If an application appends to the tail frequently (such as a Queue), storing an explicit `tail` pointer makes `insertAtTail` `O(1)` time.",
    },
    takeaways: {
      keyConcept:
        "Use `while (curr->next != nullptr)` to stop ON the tail node, and always guard `head == nullptr` separately because `nullptr->next` crashes!",
      algorithmicPattern: "Tail-Stop Single-Pointer Append",
      commonMistakes: [
        "Using `while (curr != nullptr)`—when the loop exits, `curr` is `null` and you lost the tail node!",
        "Forgetting to update `head` by reference (`head = new ListNode(X)`) when the input list is empty.",
      ],
      edgeCases: [
        "Empty list `[]`, `X = 0`: returns `[0]`.",
        "Single-node list `[5]`, `X = 8`: `curr` stays at `5` and attaches `8 -> null`.",
      ],
      interviewTips: [
        "Contrast singly LL tail insertion (`O(N)` without a tail pointer) vs maintaining a `(head, tail)` pair (`O(1)`).",
        "Point out how `while (curr != null)` reads nodes while `while (curr.next != null)` stops at the last node.",
      ],
      relatedProblemIds: ["insertion-at-the-head-of-ll", "insertion-at-the-kth-position-of-ll", "deletion-of-the-tail-of-ll"],
    },
  },
  {
    id: "insertion-at-the-kth-position-of-ll",
    sequenceNumber: 172,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Insertion at the Kth position of Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insertion-at-the-kth-position-of-ll",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-node-at-kth-position-in-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and two integers `X` and `K`, insert a new node with value `X` so that it becomes the 1-indexed `K`-th node of the list, and return the updated `head`.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`, possibly `null`), integer value `X`, and 1-based position `K`.",
      outputFormat:
        "Return the modified list `head` with `X` placed at position `K`.",
      constraints: [
        "n == number of nodes in the Linked List",
        "0 <= n <= 1000",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
        "1 <= K <= n + 1",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3], X = 5, K = 2",
          output: "[1, 5, 2, 3]",
          explanation:
            "Inserting 5 at 1-based position 2 places it between node 1 and node 2.",
        },
        {
          input: "linkedList = [], X = 7, K = 1",
          output: "[7]",
          explanation:
            "At K = 1 on an empty list, node 7 becomes the new head.",
        },
        {
          input: "linkedList = [1, 2], X = 15, K = 3",
          output: "[1, 2, 15]",
          explanation:
            "Inserting at K = n + 1 appends 15 after the tail node 2.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertAtKthPosition(ListNode* &head, int X, int K)` | Java: `public ListNode insertAtKthPosition(ListNode head, int X, int K)` inside `class Solution` (note `(head, X, K)` parameter order!).",
    },
    bruteForce: {
      label: "Array Materialization, Indexed Insert & Rebuild",
      intuition: {
        thinking:
          "In an array, inserting `X` at 1-based position `K` (0-based index `K - 1`) is built-in. How does converting to an array solve this directly?",
        coreIdea:
          "Copy all node values into a dynamic array `vals`, insert `X` at index `min(K - 1, vals.size())` (if `K >= 1`), free the old nodes (in C++), and build a fresh linked list of `N + 1` nodes.",
        whyItWorks:
          "Shifting elements right at index `K - 1` inside an array places `X` at 1-based position `K`, and rebuilding nodes preserves the exact sequence.",
      },
      visual: {
        title: "Inserting X = 5 at Position K = 2 into [1, 2, 3]",
        caption: "Brute force rebuilds [1, 5, 2, 3]; optimized splices node(5) after pos 1 directly.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "pos 1 (K-1)" },
            { value: "5", subLabel: "inserted at K=2", highlight: true },
            { value: "2", subLabel: "shifted to pos 3" },
            { value: "3", subLabel: "tail (pos 4)" },
          ],
        },
        components: [
          { label: "vals.insert(K - 1, X)", desc: "Shifts array suffix right and builds N + 1 fresh nodes." },
          { label: "Full Reallocation", desc: "Visits all N nodes even when K = 1 or K = 2." },
        ],
        walkthroughSteps: [
          "Extract [1, 2, 3] into vals.",
          "Insert 5 at 0-based index K - 1 = 1 -> [1, 5, 2, 3].",
          "Reallocate 4 nodes and return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `K <= 0`, return `head`.",
          "Extract all values from `head` into `vals`.",
          "If `K - 1 <= vals.size()`, insert `X` at index `K - 1`.",
          "Free old list (C++) and rebuild from `vals`.",
        ],
        pseudocode: `function insertAtKthBrute(head, X, K):
    if K <= 0: return head
    vals = toArray(head)
    if K - 1 <= length(vals):
        vals.insertAt(K - 1, X)
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtKthPosition(ListNode* &head, int X, int K) {
        if (K <= 0) return head;
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        if (K - 1 <= static_cast<int>(vals.size())) {
            vals.insert(vals.begin() + (K - 1), X);
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtKthPosition(ListNode head, int X, int K) {
        if (K <= 0) return head;
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        if (K - 1 <= vals.size()) {
            vals.add(K - 1, X);
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Checks `K - 1 <= vals.size()` so `K = n + 1` cleanly appends to the end while `K > n + 1` leaves the list unchanged.",
          "Always spends `O(N)` time and `O(N)` memory reallocating the entire list.",
        ],
        equivalenceNote:
          "Both C++ and Java convert the list to an array, insert `X` at index `K - 1`, and rebuild all nodes.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Traverses all `N` nodes, shifts up to `N` elements on array insert, and allocates `N + 1` nodes.",
        spaceExplanation:
          "Uses `O(N)` auxiliary array storage plus `N` extra node allocations.",
      },
    },
    optimized: {
      label: "Early-Stop Predecessor Splice (`O(min(K, N))` Time, `O(1)` Space)",
      intuition: {
        thinking:
          "To place a new node at 1-based position `K`, we only need to stop at node `K - 1` (or update `head` directly if `K == 1`), allocate ONE node, and splice two `next` pointers!",
        bruteForceBottleneck:
          "Walks past position `K` to the very end and reallocates all `N + 1` nodes in `O(N)` extra space.",
        coreIdea:
          "If `K == 1`, set `head = new ListNode(X, head)` and return (`O(1)`—handles both empty and non-empty lists!). For `K >= 2`, walk `curr = head` for up to `K - 2` steps (`pos < K - 1`) while `curr != null`; if `curr != null`, set `curr->next = new ListNode(X, curr->next)`.",
        eliminatedWork:
          "Eliminates the `O(N)` array, avoids reallocating existing nodes, and stops immediately after `K - 2` hops without scanning the tail.",
        techniqueUsed: "Predecessor-Stop Single-Node Splice",
        whyItWorks:
          "When `curr` sits at position `K - 1`, `new ListNode(X, curr->next)` points the new node to the former `K`-th node (or `null` when `K == n + 1`), and assigning `curr->next` inserts it cleanly in `O(1)`.",
        comparisonWithBruteForce:
          "Improves time from `O(N)` to `O(min(K, N))` (`O(1)` at `K = 1`) and auxiliary space from `O(N)` to `O(1)`.",
      },
      visual: {
        title: "In-Place Predecessor Splice for [1, 2, 3], X = 5, K = 2",
        caption: "curr stops at pos K - 1 = 1 (node 1) and splices node(5) -> node(2) in O(1).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "curr (pos 1)", highlight: true },
            { value: "5", subLabel: "new node (K=2)", highlight: true },
            { value: "2", subLabel: "former pos 2" },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "K == 1 Base Case", desc: "head = new ListNode(X, head) covers both [] and non-empty lists." },
          { label: "Atomic Splice", desc: "curr.next = new ListNode(X, curr.next) links right-hand tail before updating curr.next." },
        ],
        walkthroughSteps: [
          "Since K = 2 != 1, start curr = node 1 at pos = 1.",
          "Loop condition pos < K - 1 (1 < 1) stops right at node 1.",
          "Allocate node(5, next = node 2) and assign node 1.next = node(5), returning [1, 5, 2, 3].",
        ],
      },
      algorithm: {
        steps: [
          "If `K <= 0`, return `head`.",
          "If `K == 1`: set `head = new ListNode(X, head)` and return `head`.",
          "Set `curr = head`. Loop `pos = 1` while `curr != null && pos < K - 1`: `curr = curr->next`.",
          "If `curr != null`: set `curr->next = new ListNode(X, curr->next)`.",
          "Return `head`.",
        ],
        pseudocode: `function insertAtKthInPlace(head, X, K):
    if K <= 0: return head
    if K == 1:
        head = new ListNode(X, head)
        return head
    curr = head, pos = 1
    while curr != null and pos < K - 1:
        curr = curr.next
        pos++
    if curr != null:
        curr.next = new ListNode(X, curr.next)
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertAtKthPosition(ListNode* &head, int X, int K) {
        if (K <= 0) return head;
        if (K == 1) {
            head = new ListNode(X, head);
            return head;
        }
        ListNode* curr = head;
        for (int pos = 1; curr != nullptr && pos < K - 1; ++pos) {
            curr = curr->next;
        }
        if (curr != nullptr) {
            curr->next = new ListNode(X, curr->next);
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertAtKthPosition(ListNode head, int X, int K) {
        if (K <= 0) return head;
        if (K == 1) return new ListNode(X, head);

        ListNode curr = head;
        for (int pos = 1; curr != null && pos < K - 1; pos++) {
            curr = curr.next;
        }
        if (curr != null) {
            curr.next = new ListNode(X, curr.next);
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Using `new ListNode(X, curr->next)` sets the new node's `next` BEFORE overwriting `curr->next`, preventing accidental loss of the suffix.",
          "When `K == n + 1`, `curr` stops at the tail (`pos == n`), where `curr->next` is `null`, so `new ListNode(X, null)` naturally appends to the tail!",
        ],
        equivalenceNote:
          "Both C++ and Java treat `K == 1` in `O(1)` and walk `K - 2` steps to splice `X` at position `K` in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(min(K, N))",
        space: "O(1)",
        timeExplanation:
          "Runs in `O(1)` when `K = 1` and takes `K - 2` steps (`O(N)` worst case at `K = N + 1`).",
        spaceExplanation:
          "Allocates only the single inserted node (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Convert to array, insert at `K - 1`, and rebuild `N + 1` nodes",
          optimized: "Handle `K == 1` + walk to `(K - 1)`-th node and splice `new ListNode(X, curr->next)`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(min(K, N))` (`O(1)` at head, `O(N)` at tail)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple index semantics",
          optimized: "Early exit at `K - 1`, zero wasted allocations, handles `K = n + 1` seamlessly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Shifting and rebuilding `N + 1` nodes",
          optimized: "Requires careful `K == 1` vs `K >= 2` off-by-one indexing",
        },
      ],
      preferableReason:
        "Stopping at node `K - 1` splices the new node directly in `O(min(K, N))` time and `O(1)` space without scanning past `K`.",
      tradeoffNote:
        "Notice how `insertAtKthPosition` unifies both `insertAtHead` (`K = 1`) and `insertAtTail` (`K = n + 1`) cleanly.",
    },
    takeaways: {
      keyConcept:
        "Always link `newNode->next = curr->next` BEFORE assigning `curr->next = newNode` (or use `new ListNode(X, curr->next)`) so the remaining list is never severed.",
      algorithmicPattern: "Predecessor-Stop Single-Node Splice",
      commonMistakes: [
        "Setting `curr->next = newNode` before `newNode->next = curr->next`, creating a self-loop `newNode -> newNode` and losing the tail!",
        "Forgetting `K = n + 1` (inserting right after the tail) or `head == null, K == 1`.",
      ],
      edgeCases: [
        "Empty list `[]`, `X = 7`, `K = 1`: creates `[7]`.",
        "`K = n + 1` (`[1, 2], X = 15, K = 3`): `curr` lands on `2`, splices `15 -> null`.",
        "`K > n + 1` (out of bounds guard): `curr` reaches `null` and leaves list safely intact.",
      ],
      interviewTips: [
        "Notice the parameter signature order `(head, X, K)` carefully—value `X` comes BEFORE position `K`.",
        "Trace `K = 1`, `K = 2`, and `K = n + 1` to demonstrate off-by-one precision.",
      ],
      relatedProblemIds: ["insertion-at-the-head-of-ll", "insertion-at-the-tail-of-ll", "insertion-before-the-value-x-in-ll"],
    },
  },
  {
    id: "insertion-before-the-value-x-in-ll",
    sequenceNumber: 173,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Insertion before the value X in Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/insertion-before-the-value-x-in-ll",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-node-before-value-x-in-linked-list",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and two integers `X` and `val`, insert a new node containing `val` immediately before the node whose value equals `X` (if `X` exists in the list) and return the modified `head`.",
      inputFormat:
        "A singly linked list `head` (`data`, `next`), target value `X`, and new node value `val`.",
      outputFormat:
        "Return the `head` of the updated list (unchanged if `X` is not found).",
      constraints: [
        "n == number of nodes in the Linked List",
        "1 <= n <= 1000",
        "0 <= ListNode.data <= 100",
        "0 <= X <= 100",
        "0 <= val <= 100",
        "Number of nodes with value X is either 0 or 1",
      ],
      examples: [
        {
          input: "linkedList = [1, 2, 3], X = 2, val = 5",
          output: "[1, 5, 2, 3]",
          explanation:
            "Value 2 is found at the second node, so node 5 is spliced between 1 and 2.",
        },
        {
          input: "linkedList = [1, 2, 3], X = 7, val = 5",
          output: "[1, 2, 3]",
          explanation:
            "Because 7 does not appear in the list, no insertion occurs.",
        },
        {
          input: "linkedList = [1], X = 1, val = 10",
          output: "[10, 1]",
          explanation:
            "When X equals the head node's value, node 10 becomes the new head.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* insertBeforeX(ListNode* &head, int X, int val)` | Java: `public ListNode insertBeforeX(ListNode head, int X, int val)` inside `class Solution` (note `(head, X, val)` parameter order!).",
    },
    bruteForce: {
      label: "Array Search, Pre-Element Insert & Rebuild",
      intuition: {
        thinking:
          "How can we insert `val` before `X` if we offload pointer rewiring to a dynamic array?",
        coreIdea:
          "Copy all node payloads into `vals`. Find the first index `i` where `vals[i] == X`; if found, insert `val` at index `i`. Free the old nodes (in C++) and reconstruct a fresh linked list from `vals`.",
        whyItWorks:
          "Array insertion at index `i` places `val` directly ahead of `X`, and if `X` is absent `vals` stays unmodified.",
      },
      visual: {
        title: "Inserting val = 5 Before X = 2 in [1, 2, 3]",
        caption: "Brute force rebuilds [1, 5, 2, 3]; optimized splices 5 in place when curr.next.data == 2.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "before X" },
            { value: "5", subLabel: "inserted (val)", highlight: true },
            { value: "2", subLabel: "target X = 2", highlight: true },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "Linear Array Scan", desc: "Finds index of X in vals and inserts val ahead of it." },
          { label: "Full Reallocation", desc: "Rebuilds up to N + 1 nodes even when X is absent." },
        ],
        walkthroughSteps: [
          "Copy [1, 2, 3] into vals.",
          "Locate 2 at index 1 and insert 5 -> [1, 5, 2, 3].",
          "Reallocate 4 fresh nodes and return head.",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "Traverse `head` and copy values into `vals`.",
          "Scan `vals` for the first index `i` with `vals[i] == X`; if found, insert `val` at index `i`.",
          "Free old nodes (C++) and rebuild the list from `vals`.",
        ],
        pseudocode: `function insertBeforeXBrute(head, X, val):
    if head == null: return null
    vals = toArray(head)
    for i from 0 to length(vals) - 1:
        if vals[i] == X:
            vals.insertAt(i, val)
            break
    free old list
    return buildList(vals)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertBeforeX(ListNode* &head, int X, int val) {
        if (head == nullptr) return nullptr;
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->data);
        }
        for (size_t i = 0; i < vals.size(); ++i) {
            if (vals[i] == X) {
                vals.insert(vals.begin() + static_cast<ptrdiff_t>(i), val);
                break;
            }
        }
        while (head != nullptr) {
            ListNode* nxt = head->next;
            delete head;
            head = nxt;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) {
            tail->next = new ListNode(v);
            tail = tail->next;
        }
        head = dummy.next;
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeX(ListNode head, int X, int val) {
        if (head == null) return null;
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.data);
        }
        for (int i = 0; i < vals.size(); i++) {
            if (vals.get(i) == X) {
                vals.add(i, val);
                break;
            }
        }
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (int v : vals) {
            tail.next = new ListNode(v);
            tail = tail.next;
        }
        return dummy.next;
    }
}`,
        lineByLineNotes: [
          "Even when `X` is at index 0 or absent altogether, brute force scans all `N` nodes and allocates `N` new nodes.",
          "Breaking after the first match ensures `val` is inserted once even if `X` appeared multiple times.",
        ],
        equivalenceNote:
          "Both C++ and Java locate `X` in an extracted array, insert `val` before it, and rebuild the chain.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Copies `N` values, potentially shifts `O(N)` array elements, and constructs `N + 1` nodes.",
        spaceExplanation:
          "Uses `O(N)` auxiliary array storage plus `N` extra node allocations.",
      },
    },
    optimized: {
      label: "Head Check + Lookahead Predecessor Splice (`curr->next->data == X`)",
      intuition: {
        thinking:
          "To insert BEFORE the node with value `X`, we must stop at the node immediately preceding `X` (unless `X` is already at `head`). Checking `curr->next->data == X` gives us that predecessor directly!",
        bruteForceBottleneck:
          "Allocates an `O(N)` array and reallocates the entire list even when `X` is at the head or missing.",
        coreIdea:
          "If `head == null`, return `null`. If `head->data == X`, prepend `head = new ListNode(val, head)` in `O(1)` and return. Otherwise walk `curr = head` while `curr->next != null`: the moment `curr->next->data == X`, splice `curr->next = new ListNode(val, curr->next)` and `break` immediately.",
        eliminatedWork:
          "Eliminates all array memory and extra node allocations, stopping immediately once `X` is matched (`O(1)` at head).",
        techniqueUsed: "Head-Guarded Lookahead Splice",
        whyItWorks:
          "By inspecting `curr->next->data` rather than `curr->data`, `curr` already holds the predecessor of `X` when a match occurs, so `new ListNode(val, curr->next)` links `val -> X` and `curr->next = newNode` links `curr -> val` cleanly.",
        comparisonWithBruteForce:
          "Reduces auxiliary working space from `O(N)` to `O(1)` and stops early upon finding `X`.",
      },
      visual: {
        title: "Lookahead Splice Before X = 2 in [1, 2, 3] (val = 5)",
        caption: "At curr = [1], curr.next.data == 2 matches X, so 1.next becomes new ListNode(5, node 2).",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "curr (next.data == 2)", highlight: true },
            { value: "5", subLabel: "new node (val)", highlight: true },
            { value: "2", subLabel: "X = 2" },
            { value: "3", subLabel: "tail" },
          ],
        },
        components: [
          { label: "Head-Match Fast Path", desc: "If head.data == X, inserts val before head in O(1)." },
          { label: "Lookahead curr.next.data", desc: "Stops at predecessor [1] so new node(5) links cleanly before [2]." },
        ],
        walkthroughSteps: [
          "Check head != null and head.data (1) != X (2).",
          "Start curr = node 1: check curr.next.data == 2 -> match!",
          "Set node 1.next = new ListNode(5, node 2) and break, returning [1, 5, 2, 3].",
        ],
      },
      algorithm: {
        steps: [
          "If `head == null`, return `null`.",
          "If `head->data == X`: set `head = new ListNode(val, head)` and return `head`.",
          "Set `curr = head`. While `curr->next != null`: if `curr->next->data == X`, set `curr->next = new ListNode(val, curr->next)` and `break`; else `curr = curr->next`.",
          "Return `head`.",
        ],
        pseudocode: `function insertBeforeXInPlace(head, X, val):
    if head == null: return null
    if head.data == X:
        head = new ListNode(val, head)
        return head
    curr = head
    while curr.next != null:
        if curr.next.data == X:
            curr.next = new ListNode(val, curr.next)
            break
        curr = curr.next
    return head`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    ListNode* insertBeforeX(ListNode* &head, int X, int val) {
        if (head == nullptr) return nullptr;
        if (head->data == X) {
            head = new ListNode(val, head);
            return head;
        }
        ListNode* curr = head;
        while (curr->next != nullptr) {
            if (curr->next->data == X) {
                curr->next = new ListNode(val, curr->next);
                break;
            }
            curr = curr->next;
        }
        return head;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public ListNode insertBeforeX(ListNode head, int X, int val) {
        if (head == null) return null;
        if (head.data == X) return new ListNode(val, head);

        ListNode curr = head;
        while (curr.next != null) {
            if (curr.next.data == X) {
                curr.next = new ListNode(val, curr.next);
                break;
            }
            curr = curr.next;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Stopping via `break` immediately after `curr->next = new ListNode(val, curr->next)` is crucial—without `break`, `curr` would step onto `newNode` whose `next` STILL equals `X`, causing an infinite insertion loop!",
          "Double-check argument roles: `X` is searched for, and `val` is inserted.",
        ],
        equivalenceNote:
          "Both C++ and Java check `head` first and use `curr->next->data == X` lookahead to splice `val` before `X` in `O(1)` auxiliary space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Best case `O(1)` when `X` is at the head; worst case `O(N)` when `X` is at the tail or missing.",
        spaceExplanation:
          "Allocates at most 1 new node (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy to array, insert `val` before `X`, and rebuild list",
          optimized: "Head check + lookahead `curr->next->data == X` in-place splice",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(1)` best (at head), `O(N)` worst (at tail or absent)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "No special head-match branch needed",
          optimized: "Zero wasted allocations, early termination, strict `O(1)` space",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unnecessary copy/rebuild even if `X` is absent",
          optimized: "Needs explicit `head->data == X` check (or a dummy sentinel)",
        },
      ],
      preferableReason:
        "Lookahead splicing inserts `val` right before `X` in `O(1)` auxiliary space and avoids touching nodes after `X`.",
      tradeoffNote:
        "Watch out for the infinite-loop bug if someone omits `break` when `curr->next` becomes `newNode` whose own `next` still holds `X`.",
    },
    takeaways: {
      keyConcept:
        "Because singly linked lists have no `prev` link, inserting BEFORE `X` requires lookahead (`curr->next->data == X`) after checking `head->data == X` first.",
      algorithmicPattern: "Head-Guarded Lookahead Splice",
      commonMistakes: [
        "Swapping `X` and `val` (`insertBeforeX(head, X, val)` searches for `X` and inserts `val`).",
        "Omitting `break` after inserting `newNode` before `X`, causing `curr->next->data == X` to trigger infinitely if `curr` advances onto `newNode`!",
      ],
      edgeCases: [
        "`X` equals `head->data` (`[1], X = 1, val = 10`): updates `head` to `[10, 1]`.",
        "`X` missing (`[1, 2, 3], X = 7, val = 5`): returns `[1, 2, 3]` unchanged.",
        "Empty list `[]`: safely returns `null`.",
      ],
      interviewTips: [
        "Explain why `break` (or `curr = curr->next->next` if inserting before every occurrence) prevents an infinite loop!",
        "Mention how a dummy sentinel (`ListNode dummy(0, head)`) eliminates the `head->data == X` branch cleanly.",
      ],
      relatedProblemIds: ["insertion-at-the-kth-position-of-ll", "delete-the-element-with-value-x", "insertion-at-the-head-of-ll"],
    },
  },
  {
    id: "find-the-length-of-the-linked-list",
    sequenceNumber: 174,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Find the length of the Linked List",
    difficulty: "Basic",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-the-length-of-the-linked-list",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `head` pointer of a singly linked list, compute and return the total number of nodes in the list.",
      inputFormat:
        "A pointer/reference `head` to the first `ListNode` of a singly linked list (possibly `null`).",
      outputFormat:
        "Return an integer equal to the total count of nodes from `head` to `null`.",
      constraints: [
        "0 <= number of nodes in the Linked List <= 10^5",
        "0 <= ListNode.data <= 10^4",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4, 5]",
          output: "5",
          explanation:
            "Counting nodes along 1 -> 2 -> 3 -> 4 -> 5 -> null yields 5.",
        },
        {
          input: "head = [8, 6]",
          output: "2",
          explanation:
            "Two nodes are visited before reaching null.",
        },
        {
          input: "head = [1]",
          output: "1",
          explanation:
            "Single-node list has length 1.",
        },
      ],
      starterSignatureNote:
        "C++: `int getLength(ListNode* head)` | Java: `public int getLength(ListNode head)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Recursive Node Counting (`1 + getLength(head->next)`)",
      intuition: {
        thinking:
          "How can the length of a linked list be expressed recursively? An empty list has length `0`, and any non-empty list has length `1 + length(head->next)`.",
        coreIdea:
          "Write `getLength(head)`: base case `if (head == null) return 0;` and recursive case `return 1 + getLength(head->next);`.",
        whyItWorks:
          "By structural induction on the singly linked list, every node contributes `+1` as the recursion unwinds from the terminal `null`.",
      },
      visual: {
        title: "Recursive Stack Unwinding on [1, 2, 3, 4, 5]",
        caption: "Opens 5 active call frames down to null (returns 0), then sums +1 per frame back up.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "1 + 4 = 5", highlight: true },
            { value: "2", subLabel: "1 + 3 = 4" },
            { value: "3", subLabel: "1 + 2 = 3" },
            { value: "4", subLabel: "1 + 1 = 2" },
            { value: "5", subLabel: "1 + 0 = 1" },
          ],
        },
        components: [
          { label: "Base Case (null -> 0)", desc: "Terminates recursion at the end of the list." },
          { label: "Call Stack Overhead", desc: "Accumulates N stacked frames—dangerous near N = 10^5." },
        ],
        walkthroughSteps: [
          "Call getLength recursively from node 1 down through node 5 to null.",
          "Base case null returns 0; each returning frame adds 1 -> 2 -> 3 -> 4 -> 5.",
        ],
      },
      algorithm: {
        steps: [
          "Check the base case: if `head == null`, return `0`.",
          "Recursively compute the length of the remaining tail list via `tailLen = getLength(head->next)`.",
          "Add `1` for the current `head` node and return `1 + tailLen`.",
        ],
        pseudocode: `function getLengthRecursive(head):
    if head == null: return 0
    return 1 + getLengthRecursive(head.next)`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    int getLength(ListNode* head) {
        if (head == nullptr) return 0;
        return 1 + getLength(head->next);
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public int getLength(ListNode head) {
        if (head == null) return 0;
        return 1 + getLength(head.next);
    }
}`,
        lineByLineNotes: [
          "Note that `getLength` never accesses `.data` or `.val`—it only follows `.next` until `null`.",
          "At `N = 10^5` nodes, `1 + getLength(head->next)` is NOT tail-recursive and can exhaust the default JVM/OS call stack.",
        ],
        equivalenceNote:
          "Both C++ and Java compute length via recursive structural induction `1 + getLength(head.next)`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Visits each of the `N` nodes once.",
        spaceExplanation:
          "Consumes `O(N)` recursion stack frames (risking stack overflow at `10^5` nodes).",
      },
    },
    optimized: {
      label: "Iterative Pointer Counter (`O(N)` Time, `O(1)` Space)",
      intuition: {
        thinking:
          "Counting nodes requires no postponed addition—we can simply increment an integer `count` on every step of a `while` loop!",
        bruteForceBottleneck:
          "Uses `O(N)` stack memory (`10^5` stacked frames at max constraint), risking stack overflow.",
        coreIdea:
          "Initialize `count = 0` and `curr = head`. While `curr != null`, increment `count++` and advance `curr = curr->next`. Return `count`.",
        eliminatedWork:
          "Eliminates all `N` recursive stack frames, keeping auxiliary space strictly constant.",
        techniqueUsed: "Iterative Counter Traversal",
        whyItWorks:
          "Each node is visited once in sequence before `curr` reaches `null`, incrementing `count` exactly once per node (and returning `0` on an empty list).",
        comparisonWithBruteForce:
          "Same `O(N)` single-pass traversal, but shrinks space complexity from `O(N)` call stack to `O(1)` and completely prevents stack overflow up to `N = 10^5`.",
      },
      visual: {
        title: "Iterative Length Counting on [1, 2, 3, 4, 5]",
        caption: "Increments scalar count from 0 to 5 in O(1) space while advancing curr.",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "count=1", highlight: true },
            { value: "2", subLabel: "count=2" },
            { value: "3", subLabel: "count=3" },
            { value: "4", subLabel: "count=4" },
            { value: "5", subLabel: "count=5 (done)", highlight: true },
          ],
        },
        components: [
          { label: "Scalar Counter count", desc: "Replaces N stacked return additions with one integer register." },
          { label: "Runner Pointer curr", desc: "Advances from head to null without altering head." },
        ],
        walkthroughSteps: [
          "Start with count = 0, curr = head (node 1).",
          "Loop through nodes 1..5, incrementing count to 5 as curr advances to null.",
          "Return count = 5 in O(1) auxiliary space.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `count = 0` and `curr = head`.",
          "While `curr != null`: increment `count` and set `curr = curr->next`.",
          "Return `count`.",
        ],
        pseudocode: `function getLengthIterative(head):
    count = 0
    curr = head
    while curr != null:
        count++
        curr = curr.next
    return count`,
      },
      code: {
        cpp: `/*
Definition of singly linked list:
class ListNode {
public:
    int data;
    ListNode *next;
    ListNode() : data(0), next(nullptr) {}
    ListNode(int x) : data(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : data(x), next(next) {}
};
*/

class Solution {
public:
    int getLength(ListNode* head) {
        int count = 0;
        ListNode* curr = head;
        while (curr != nullptr) {
            ++count;
            curr = curr->next;
        }
        return count;
    }
};`,
        java: `/*
Definition of singly linked list:
class ListNode {
    public int data;
    public ListNode next;
    ListNode() { data = 0; next = null; }
    ListNode(int x) { data = x; next = null; }
    ListNode(int x, ListNode next) { data = x; this.next = next; }
}
*/

class Solution {
    public int getLength(ListNode head) {
        int count = 0;
        ListNode curr = head;
        while (curr != null) {
            count++;
            curr = curr.next;
        }
        return count;
    }
}`,
        lineByLineNotes: [
          "Because `getLength` only follows `.next` pointers, it works regardless of whether node payloads are named `data` or `val`.",
          "For `head == nullptr` / `null`, the loop runs 0 times and returns `0` cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java count nodes iteratively in a single `curr != null` pass using `O(1)` space.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Visits each of the `N` nodes exactly once.",
        spaceExplanation:
          "Uses only scalar `count` and pointer `curr` (`O(1)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive `1 + getLength(head->next)`",
          optimized: "Iterative `while (curr != null)` counter loop",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` call stack",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Two-line recursive definition",
          optimized: "Stack-safe at `N = 10^5`; zero call overhead",
        },
        {
          parameter: "Limitations",
          bruteForce: "Stack overflow risk on long lists (`10^5` nodes)",
          optimized: "Still `O(N)` unless a cached `size` field is tracked on every insert/delete",
        },
      ],
      preferableReason:
        "Iterative counting achieves `O(1)` space and handles `10^5`-node lists safely without call-stack overflow.",
      tradeoffNote:
        "Wrapper `LinkedList` classes in standard libraries (`std::list`, `java.util.LinkedList`) cache a `size` field for `O(1)` length queries; raw node heads require `O(N)` counting.",
    },
    takeaways: {
      keyConcept:
        "Never use non-tail recursion on linked lists that can reach `10^5` nodes; iterative pointer counting runs in `O(1)` space safely.",
      algorithmicPattern: "Iterative Counter Traversal",
      commonMistakes: [
        "Using `while (curr->next != nullptr)` starting at `count = 0`, which undercounts by 1 (and crashes on `head == nullptr`!).",
        "Writing recursive length on `10^5`-node constraints in Java, risking `StackOverflowError`.",
      ],
      edgeCases: [
        "Empty list (`head == null`): returns `0`.",
        "Single node (`[1]`): returns `1`.",
        "Large list (`N = 10^5`): iterative loop succeeds cleanly in `O(1)` space.",
      ],
      interviewTips: [
        "Notice how `count = 0; while (curr != null)` handles empty list `0` and 1-node list `1` uniformly without special branches.",
        "Point out that cycle-containing lists (covered in later topics) would loop infinitely here—Floyd's cycle detection guards against that.",
      ],
      relatedProblemIds: ["traversal-in-linked-list", "search-in-linked-list", "find-middle-of-linked-list"],
    },
  },
  {
    id: "search-in-linked-list",
    sequenceNumber: 175,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-single-ll",
    topicTitle: "Fundamentals (Single LL)",
    title: "Search in Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/search-in-linked-list",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given the `head` of a singly linked list and an integer `key`, determine whether any node in the list holds value `key`, returning `true` if present and `false` otherwise.",
      inputFormat:
        "A singly linked list `head` (`val`, `next`) and an integer target `key`.",
      outputFormat:
        "Return `true` if `key` appears in at least one node, or `false` otherwise.",
      constraints: [
        "1 <= n <= 10^5",
        "1 <= ListNode.val <= 10^5",
        "1 <= key <= 10^5",
      ],
      examples: [
        {
          input: "head = [1, 2, 3, 4], key = 3",
          output: "true",
          explanation:
            "Traversing 1 -> 2 -> 3 matches key = 3 at the third node.",
        },
        {
          input: "head = [7, 8, 9, 10, 11], key = 5",
          output: "false",
          explanation:
            "None of the nodes up to null hold value 5.",
        },
      ],
      starterSignatureNote:
        "C++: `bool searchKey(ListNode* head, int key)` | Java: `public boolean searchKey(ListNode head, int key)` inside `class Solution` (note: this problem's `ListNode` uses `val` and `next`!).",
    },
    bruteForce: {
      label: "Copy Values to Hash Set / Array & Query",
      intuition: {
        thinking:
          "What if we first materialize all node values from the linked list into an array (or hash set) and then search that collection for `key`?",
        coreIdea:
          "Walk the entire linked list from `head` to `null`, copying every `curr->val` into a dynamic array `vals` (or hash set), then scan `vals` to return whether `key` is present.",
        whyItWorks:
          "Storing all node values in `vals` preserves the exact multiset of list payloads so searching `vals` gives the exact membership answer.",
      },
      visual: {
        title: "Materializing [1, 2, 3, 4] Before Searching key = 3",
        caption: "Brute force reads all N nodes into memory first; optimized stops immediately at [3].",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "!= 3" },
            { value: "2", subLabel: "!= 3" },
            { value: "3", subLabel: "match! (key=3)", highlight: true },
            { value: "4", subLabel: "unneeded read" },
          ],
        },
        components: [
          { label: "Auxiliary Buffer vals", desc: "Allocates O(N) memory to store all node values before checking key." },
          { label: "Full Traversal", desc: "Always visits all N nodes even when key sits at head." },
        ],
        walkthroughSteps: [
          "Copy [1, 2, 3, 4] from head to null into vals.",
          "Scan vals: match 3 and return true.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty array `vals`.",
          "Traverse `curr = head` to `null`, pushing `curr->val` into `vals`.",
          "Scan `vals`: if any element equals `key`, return `true`; otherwise return `false`.",
        ],
        pseudocode: `function searchKeyBrute(head, key):
    vals = []
    curr = head
    while curr != null:
        vals.push(curr.val)
        curr = curr.next
    for x in vals:
        if x == key: return true
    return false`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition of ListNode:
class ListNode {
public:
    int val;
    ListNode* next;
    ListNode(int value) : val(value), next(nullptr) {}
    ~ListNode() { delete next; }
};
*/

class Solution {
public:
    bool searchKey(ListNode* head, int key) {
        vector<int> vals;
        for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
            vals.push_back(curr->val);
        }
        for (int x : vals) {
            if (x == key) return true;
        }
        return false;
    }
};`,
        java: `import java.util.*;

/*
Definition of ListNode:
class ListNode {
    int val;
    ListNode next;
    ListNode(int value) { this.val = value; this.next = null; }
}
*/

class Solution {
    public boolean searchKey(ListNode head, int key) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode curr = head; curr != null; curr = curr.next) {
            vals.add(curr.val);
        }
        for (int x : vals) {
            if (x == key) return true;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Always reads all `N` nodes into `vals` (`O(N)` auxiliary memory) even if `head->val == key`.",
          "Note carefully: this problem uses `curr->val` / `curr.val` (unlike earlier Single-LL problems that used `data`).",
        ],
        equivalenceNote:
          "Both C++ and Java dump all `val` fields into an array/list and linearly scan for `key`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Always scans all `N` nodes first and up to `N` array slots afterward.",
        spaceExplanation:
          "Allocates `O(N)` auxiliary storage for `vals` (`10^5` integers at max constraint).",
      },
    },
    optimized: {
      label: "Early-Exit Iterative Pointer Scan (`O(1)` Space)",
      intuition: {
        thinking:
          "Why store node values in another container when we can compare `curr->val == key` on the fly and return `true` the very instant we find a match?",
        bruteForceBottleneck:
          "Uses `O(N)` extra array space and traverses the entire list even when `key` is at position `1`.",
        coreIdea:
          "Walk `curr = head` while `curr != null`: if `curr->val == key`, return `true` immediately; otherwise advance `curr = curr->next`. If the loop reaches `null`, return `false`.",
        eliminatedWork:
          "Eliminates `O(N)` auxiliary storage completely and skips scanning every node after the first match.",
        techniqueUsed: "Early-Termination Single-Pointer Linear Scan",
        whyItWorks:
          "Because linked list nodes can only be reached sequentially from `head`, testing `curr->val == key` during the initial walk is both necessary and optimal—returning immediately as soon as `key` is found.",
        comparisonWithBruteForce:
          "Cuts auxiliary space from `O(N)` to `O(1)` and improves best-case time from `O(N)` to `O(1)` when `key` sits at `head`.",
      },
      visual: {
        title: "Early-Exit Pointer Search on [1, 2, 3, 4], key = 3",
        caption: "Stops immediately at node [3] and returns true without touching node [4].",
        spec: {
          kind: "linked-nodes",
          nodes: [
            { value: "1", subLabel: "1 != 3" },
            { value: "2", subLabel: "2 != 3" },
            { value: "3", subLabel: "3 == 3 -> return true!", highlight: true },
            { value: "4", subLabel: "never visited" },
          ],
        },
        components: [
          { label: "Early Match Return", desc: "Returns true immediately on curr.val == key without reading remaining tail." },
          { label: "O(1) Runner curr", desc: "Traverses safely up to 10^5 nodes with zero extra heap or stack memory." },
        ],
        walkthroughSteps: [
          "Start curr = node 1: 1 != 3 -> advance to node 2.",
          "At node 2: 2 != 3 -> advance to node 3.",
          "At node 3: curr.val == 3 matches key -> return true immediately without visiting node 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `curr = head`.",
          "While `curr != null`: if `curr->val == key`, return `true`; else set `curr = curr->next`.",
          "Return `false` if `curr` reaches `null`.",
        ],
        pseudocode: `function searchKeyOptimized(head, key):
    curr = head
    while curr != null:
        if curr.val == key:
            return true
        curr = curr.next
    return false`,
      },
      code: {
        cpp: `/*
Definition of ListNode:
class ListNode {
public:
    int val;
    ListNode* next;
    ListNode(int value) : val(value), next(nullptr) {}
    ~ListNode() { delete next; }
};
*/

class Solution {
public:
    bool searchKey(ListNode* head, int key) {
        ListNode* curr = head;
        while (curr != nullptr) {
            if (curr->val == key) return true;
            curr = curr->next;
        }
        return false;
    }
};`,
        java: `/*
Definition of ListNode:
class ListNode {
    int val;
    ListNode next;
    ListNode(int value) { this.val = value; this.next = null; }
}
*/

class Solution {
    public boolean searchKey(ListNode head, int key) {
        ListNode curr = head;
        while (curr != null) {
            if (curr.val == key) return true;
            curr = curr.next;
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Uses `curr->val` / `curr.val` matching the exact `ListNode` definition for this problem.",
          "Note that `~ListNode() { delete next; }` in the C++ platform definition recursively frees chains on destruction—our `searchKey` never allocates or deletes nodes.",
        ],
        equivalenceNote:
          "Both C++ and Java scan `curr` iteratively from `head` to `null` and return `true` immediately on `curr->val == key`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Best case `O(1)` when `head->val == key`; worst case `O(N)` when `key` is at the tail or absent.",
        spaceExplanation:
          "Uses only one runner pointer `curr` (`O(1)` auxiliary space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Copy all `val` fields to array/set, then scan",
          optimized: "Iterative `while (curr != null)` scan with early `return true`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` always",
          optimized: "`O(1)` best, `O(N)` worst",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Repeated lookups become `O(1)` if stored in a hash set",
          optimized: "Zero allocations, early exit, stack-safe for `N = 10^5`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes `O(N)` memory for a single membership query",
          optimized: "Linear search `O(N)` even if the list is sorted (no `O(1)` random access)",
        },
      ],
      preferableReason:
        "Early-exit iterative search checks each node in place in `O(1)` space without copying `10^5` elements or risking stack overflow.",
      tradeoffNote:
        "Even if the linked list is sorted, binary search cannot achieve `O(log N)` pointer hops on a plain linked list; skip lists add layered express links to do so.",
    },
    takeaways: {
      keyConcept:
        "Always check the platform's exact `ListNode` member name (`val` vs `data`), and return immediately from iterative search once `key` matches.",
      algorithmicPattern: "Early-Exit Linked List Linear Search",
      commonMistakes: [
        "Writing `curr->data` instead of `curr->val` on this problem—check the starter `ListNode` comment carefully!",
        "Using recursion up to `N = 10^5` nodes, which risks `StackOverflowError`.",
      ],
      edgeCases: [
        "Single-node list `[42], key = 42` -> `true`; `[42], key = 7` -> `false`.",
        "Empty list (`head == null`): safely returns `false`.",
        "Large values (`10^5`) and max list length (`10^5`): handled cleanly in `O(1)` space.",
      ],
      interviewTips: [
        "Explain why sorted linked lists still take `O(N)` time to search (finding the middle takes `O(N)` pointer steps unless using a skip list).",
        "Highlight early exit + `O(1)` auxiliary space.",
      ],
      relatedProblemIds: ["traversal-in-linked-list", "find-the-length-of-the-linked-list", "delete-the-element-with-value-x"],
    },
  },
  {
    id: "convert-array-to-dll",
    sequenceNumber: 176,
    moduleOrder: 8,
    moduleSlug: "linked-list",
    moduleTitle: "Linked-List",
    topicId: "linked-list--fundamentals-doubly-ll",
    topicTitle: "Fundamentals (Doubly LL)",
    title: "Convert Array to Doubly Linked List",
    difficulty: "Core",
    topicTags: ["Linked List"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/convert-array-to-dll",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an integer array `arr`, construct a doubly linked list containing the elements of `arr` in the exact same order, properly wiring both `next` and `prev` pointers, and return the `head` of the list.",
      inputFormat:
        "An array/list of integers `arr` (`vector<int>&` in C++, `List<Integer>` in Java).",
      outputFormat:
        "Return the `head` `ListNode` (`data`, `prev`, `next`) of the constructed doubly linked list (or `null` if `arr` is empty).",
      constraints: [
        "n == arr.length",
        "0 <= n <= 100",
        "0 <= arr[i] <= 100",
      ],
      examples: [
        {
          input: "arr = [1, 2, 3, 4]",
          output: "[1, 2, 3, 4]",
          explanation:
            "Creates doubly linked chain null <- 1 <-> 2 <-> 3 <-> 4 -> null and returns head (1).",
        },
        {
          input: "arr = [7, 7]",
          output: "[7, 7]",
          explanation:
            "Duplicate values are preserved as distinct doubly linked nodes 7 <-> 7.",
        },
        {
          input: "arr = [3]",
          output: "[3]",
          explanation:
            "A 1-element array produces a single node with prev = null and next = null.",
        },
      ],
      starterSignatureNote:
        "C++: `ListNode* arrayToDoublyLinkedList(vector<int>& arr)` | Java: `public ListNode arrayToDoublyLinkedList(List<Integer> arr)` inside `class Solution` (uses `data`, `prev`, and `next`).",
    },
    bruteForce: {
      label: "Repeated Tail-Walk Append from Head (`O(N^2)`)",
      intuition: {
        thinking:
          "How might someone build a doubly linked list naively by reusing an `appendToTail(head, x)` helper without caching the tail pointer?",
        coreIdea:
          "Start with `head = null`. For each element `x` in `arr`: if `head == null`, create `head = new ListNode(x)`. Otherwise walk from `head` all the way to the current tail (`curr->next != null`), allocate `node = new ListNode(x, curr, null)`, and link `curr->next = node`.",
        whyItWorks:
          "Walking to the current tail on every insertion ensures `curr` is the predecessor for the next node, linking both `curr->next = node` and `node->prev = curr`.",
      },
      visual: {
        title: "Doubly Linked Chain Constructed for [1, 2, 3, 4]",
        caption: "Repeatedly walking from head costs 0 + 1 + 2 + 3 = O(N^2) steps to wire all <-> links.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "prev=null (head)", highlight: true },
            { value: "2", subLabel: "prev->1, next->3" },
            { value: "3", subLabel: "prev->2, next->4" },
            { value: "4", subLabel: "next=null (tail)" },
          ],
        },
        components: [
          { label: "Bidirectional Links", desc: "Each node stores prev pointing backward and next pointing forward." },
          { label: "Repeated Head Walk", desc: "Re-traverses 0..i-1 nodes on every element arr[i], costing O(N^2) total steps." },
        ],
        walkthroughSteps: [
          "Insert 1 as head (0 hops).",
          "Insert 2 after walking 1 hop; insert 3 after walking 2 hops; insert 4 after walking 3 hops.",
          "Return head (1) with all prev and next links wired.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `head = null`.",
          "For each `x` in `arr`: if `head == null`, set `head = new ListNode(x)`.",
          "Else set `curr = head`, loop `while (curr->next != null) curr = curr->next`, and link `curr->next = new ListNode(x, curr, null)`.",
          "Return `head`.",
        ],
        pseudocode: `function arrayToDLLBrute(arr):
    head = null
    for x in arr:
        if head == null:
            head = new ListNode(x, null, null)
        else:
            curr = head
            while curr.next != null:
                curr = curr.next
            curr.next = new ListNode(x, curr, null)
    return head`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition for doubly-linked list:
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
*/

class Solution {
public:
    ListNode* arrayToDoublyLinkedList(vector<int>& arr) {
        ListNode* head = nullptr;
        for (int x : arr) {
            if (head == nullptr) {
                head = new ListNode(x);
            } else {
                ListNode* curr = head;
                while (curr->next != nullptr) {
                    curr = curr->next;
                }
                curr->next = new ListNode(x, curr, nullptr);
            }
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition for a Node:
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() {}
    public ListNode(int data) { this.data = data; }
    public ListNode(int data, ListNode prev, ListNode next) {
        this.data = data; this.prev = prev; this.next = next;
    }
}
*/

class Solution {
    public ListNode arrayToDoublyLinkedList(List<Integer> arr) {
        ListNode head = null;
        for (int x : arr) {
            if (head == null) {
                head = new ListNode(x);
            } else {
                ListNode curr = head;
                while (curr.next != null) {
                    curr = curr.next;
                }
                curr.next = new ListNode(x, curr, null);
            }
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Walking from `head` inside the loop turns linear array conversion into `O(N^2)` quadratic time (`1 + 2 + ... + (N - 1)` hops).",
          "Notice the 3-argument constructor `new ListNode(x, prev, next)` sets `prev = curr` and `next = null` cleanly.",
        ],
        equivalenceNote:
          "Both C++ and Java repeatedly scan to the tail to append each element of `arr` with bidirectional links.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Appending element `i` walks `i` nodes from `head`, summing to `N * (N - 1) / 2 = O(N^2)` steps.",
        spaceExplanation:
          "Uses `O(1)` auxiliary space beyond the `N` constructed output `ListNode` objects.",
      },
    },
    optimized: {
      label: "Single-Pass Construction with Running `tail` Pointer (`O(N)`)",
      intuition: {
        thinking:
          "Why restart from `head` to find the end of the list on every element when we JUST created the previous tail node on the previous iteration?",
        bruteForceBottleneck:
          "Re-traverses the growing list from `head` for every `arr[i]`, wasting `O(N^2)` pointer hops.",
        coreIdea:
          "Guard `arr.empty()` returning `null`. Allocate `head = new ListNode(arr[0])` and maintain `tail = head`. For `i = 1 .. n - 1`, allocate `node = new ListNode(arr[i], tail, null)`, link `tail->next = node`, and advance `tail = node`.",
        eliminatedWork:
          "Eliminates all redundant `head`-to-`tail` re-traversals, wiring each node in `O(1)` amortized and worst-case time per element.",
        techniqueUsed: "Single-Pass Tail-Pointer Construction",
        whyItWorks:
          "Because `tail` always points to the `(i - 1)`-th node, setting `node->prev = tail` and `tail->next = node` establishes the full bidirectional invariant (`tail->next->prev == tail`) in two pointer writes per element.",
        comparisonWithBruteForce:
          "Speeds up conversion from `O(N^2)` to optimal `O(N)` time while keeping `O(1)` auxiliary space (excluding output nodes).",
      },
      visual: {
        title: "O(N) Tail-Pointer Doubly LL Build on [1, 2, 3, 4]",
        caption: "tail advances in lockstep with i = 1..3, setting tail.next = node and node.prev = tail in O(1).",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "1", subLabel: "head (i=0)" },
            { value: "2", subLabel: "i=1 (<->1)" },
            { value: "3", subLabel: "i=2 (<->2)" },
            { value: "4", subLabel: "tail (i=3, <->3)", highlight: true },
          ],
        },
        components: [
          { label: "head (Fixed Entry)", desc: "Anchored at arr[0] so it can be returned directly at the end." },
          { label: "tail (prevNode)", desc: "Tracks the most recently appended node to wire prev and next in O(1)." },
        ],
        walkthroughSteps: [
          "If arr is empty, return null; otherwise initialize head = tail = new ListNode(arr[0]).",
          "For i = 1..3: create node(arr[i], prev = tail, next = null), set tail.next = node, advance tail = node.",
          "Return head pointing to null <- 1 <-> 2 <-> 3 <-> 4 -> null in O(N) time.",
        ],
      },
      algorithm: {
        steps: [
          "If `arr` is empty, return `null`.",
          "Allocate `head = new ListNode(arr[0])` and set `tail = head`.",
          "For `i` from `1` to `arr.size() - 1`: create `node = new ListNode(arr[i], tail, null)`, assign `tail->next = node`, and update `tail = node`.",
          "Return `head`.",
        ],
        pseudocode: `function arrayToDLLOptimized(arr):
    if arr is empty: return null
    head = new ListNode(arr[0])
    tail = head
    for i from 1 to length(arr) - 1:
        node = new ListNode(arr[i], tail, null)
        tail.next = node
        tail = node
    return head`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

/*
Definition for doubly-linked list:
class ListNode {
public:
    int data;
    ListNode *prev;
    ListNode *next;
    ListNode() : data(0), prev(nullptr), next(nullptr) {}
    ListNode(int x) : data(x), prev(nullptr), next(nullptr) {}
    ListNode(int x, ListNode *prev, ListNode *next) : data(x), prev(prev), next(next) {}
};
*/

class Solution {
public:
    ListNode* arrayToDoublyLinkedList(vector<int>& arr) {
        if (arr.empty()) return nullptr;
        ListNode* head = new ListNode(arr[0]);
        ListNode* tail = head;
        for (size_t i = 1; i < arr.size(); ++i) {
            ListNode* node = new ListNode(arr[i], tail, nullptr);
            tail->next = node;
            tail = node;
        }
        return head;
    }
};`,
        java: `import java.util.*;

/*
Definition for a Node:
class ListNode {
    public int data;
    public ListNode prev;
    public ListNode next;
    public ListNode() {}
    public ListNode(int data) { this.data = data; }
    public ListNode(int data, ListNode prev, ListNode next) {
        this.data = data; this.prev = prev; this.next = next;
    }
}
*/

class Solution {
    public ListNode arrayToDoublyLinkedList(List<Integer> arr) {
        if (arr == null || arr.isEmpty()) return null;
        ListNode head = new ListNode(arr.get(0));
        ListNode tail = head;
        for (int i = 1; i < arr.size(); i++) {
            ListNode node = new ListNode(arr.get(i), tail, null);
            tail.next = node;
            tail = node;
        }
        return head;
    }
}`,
        lineByLineNotes: [
          "Notice the constructor order in `new ListNode(data, prev, next)`: `prev` comes BEFORE `next`—passing `(arr[i], tail, nullptr)` wires the back-link immediately!",
          "In Java, the parameter type is `List<Integer> arr` (not `int[]`), and `arr.isEmpty()` returns `null` safely.",
        ],
        equivalenceNote:
          "Both C++ and Java convert `arr` into an identical doubly linked list in a single `O(N)` pass using a running `tail` pointer.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Processes each of the `N` elements once with `O(1)` pointer wiring per node.",
        spaceExplanation:
          "Uses only `head` and `tail` pointers (`O(1)` auxiliary space beyond the `N` output DLL nodes themselves).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated tail-walk from `head` for every `arr[i]`",
          optimized: "Maintain running `tail` pointer while scanning `arr` once",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary (plus `N` output nodes)",
          optimized: "`O(1)` auxiliary (plus `N` output nodes)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no extra `tail` variable",
          optimized: "Strict linear `O(N)` build time; clean bidirectional wiring",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic slowdown on large arrays",
          optimized: "Must guard empty `arr` before reading `arr[0]`",
        },
      ],
      preferableReason:
        "Tracking `tail` converts `O(N^2)` array-to-DLL construction into optimal `O(N)` single-pass construction with zero extra memory.",
      tradeoffNote:
        "If `new ListNode(x)` defaults `prev` and `next` to `null` (verify constructors in Java!), setting `prev` explicitly via the 3-arg constructor or `node.prev = tail` prevents uninitialized links.",
    },
    takeaways: {
      keyConcept:
        "Maintaining a `tail` (`prevNode`) pointer lets you construct any singly or doubly linked list from an array in one `O(N)` pass while wiring both `next` and `prev` links.",
      algorithmicPattern: "Single-Pass Tail-Pointer Linked List Builder",
      commonMistakes: [
        "Forgetting to check `arr.empty()` / `arr.isEmpty()` before indexing `arr[0]` (`0 <= n <= 100` includes `n = 0`!).",
        "Wiring `tail->next = node` while forgetting `node->prev = tail` (leaving `prev` as `null` breaks backward DLL traversal!).",
        "Using `int[] arr` instead of `List<Integer> arr` in Java—always match the exact starter signature.",
      ],
      edgeCases: [
        "Empty array `[]` (`n = 0`): returns `null`.",
        "Single element `[3]`: `head.prev == null`, `head.next == null`, `head.data == 3`.",
        "Duplicate elements `[7, 7]`: two distinct nodes wired `null <- 7 <-> 7 -> null`.",
      ],
      interviewTips: [
        "Always check BOTH forward (`next`) and backward (`prev`) links when verifying a DLL construction.",
        "Confirm constructor argument order `(data, prev, next)` before calling the 3-arg constructor.",
      ],
      relatedProblemIds: ["delete-tail-of-dll", "delete-head-of-dll", "traversal-in-linked-list"],
    },
  },
];
