import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_08: DSACodingProblem[] = [
  {
    id: "remove-outermost-parentheses",
    sequenceNumber: 137,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--parentheses",
    topicTitle: "Parentheses",
    title: "Remove Outermost Parentheses",
    difficulty: "Core",
    topicTags: ["Strings", "Stack & Queues"],
    patternTags: ["Parentheses Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/remove-outermost-parentheses",
      leetcodeUrl: "https://leetcode.com/problems/remove-outermost-parentheses/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/remove-outermost-parentheses",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "A valid parentheses string is called **primitive** if it is non-empty and cannot be split into two smaller non-empty valid parentheses strings. Given a valid parentheses string `s`, decompose it into consecutive primitive substrings `P_1 + P_2 + ... + P_k`, remove the outermost `(` and `)` from each `P_i`, and return the concatenated result.",
      inputFormat:
        "A valid parentheses string `s` consisting solely of `'('` and `')'` characters.",
      outputFormat:
        "Return a string formed by stripping the outermost pair of parentheses from every primitive component of `s`.",
      constraints: [
        "1 <= s.length <= 10^5",
        "s[i] is either '(' or ')'",
        "s is a valid parentheses string",
      ],
      examples: [
        {
          input: 's = "((()))"',
          output: '"(())"',
          explanation:
            'The entire input "((()))" is a single primitive valid string. Removing its outermost "(" and ")" yields "(())".',
        },
        {
          input: 's = "()(()())(())"',
          output: '"()()()"',
          explanation:
            'Primitive decomposition is "()" + "(()())" + "(())". Stripping outermost parentheses gives "" + "()()" + "()" = "()()()".',
        },
        {
          input: 's = "()(())((()))"',
          output: '"()(())"',
          explanation:
            'Primitives are "()", "(())", and "((()))". Stripping outer layers yields "" + "()" + "(())" = "()(())".',
        },
      ],
      starterSignatureNote:
        "C++: `string removeOuterParentheses(string s)` | Java: `public String removeOuterParentheses(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Explicit Stack + Primitive Substring Slicing",
      intuition: {
        thinking:
          "How do we identify where one primitive parentheses group ends and the next begins? Whenever every previously opened `'('` has been matched, the prefix since the last boundary forms a minimal balanced group.",
        coreIdea:
          "Maintain an explicit character stack and a `start` index marking the beginning of the active primitive. Push `'('` onto the stack and pop on `')'`. Whenever the stack becomes empty at index `i`, slice `s[start + 1 .. i - 1]`, append it to the output, and reset `start = i + 1`.",
        whyItWorks:
          "Because `s` is valid, the stack size equals the current nesting depth. The stack first returns to empty after `start` at the exact closing index `i` of a primitive group, so characters at `start` and `i` are guaranteed to be that primitive's outermost pair.",
      },
      visual: {
        title: 'Stack & Primitive Slicing Trace on s = "((()))"',
        caption: "The stack reaches empty only at index 5, slicing inner substring s[1..4].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 ('(')",
              statusNote: "start = 0, push '(' -> stack = ['(']",
              cells: [
                { label: "char: (", highlight: "warn" },
                { label: "stack size: 1", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1..2 ('((')",
              statusNote: "push twice -> stack = ['(', '(', '(']",
              cells: [
                { label: "chars: ((", highlight: "accent" },
                { label: "stack size: 3", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 3..4 ('))')",
              statusNote: "pop twice -> stack = ['(']",
              cells: [
                { label: "chars: ))", highlight: "accent" },
                { label: "stack size: 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 5 (')')",
              statusNote: "pop -> stack empty! Append s[1..4] = \"(())\"",
              cells: [
                { label: "char: )", highlight: "warn" },
                { label: "stack size: 0", highlight: "success" },
                { label: 'slice: "(())"', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Character Stack", desc: "Tracks all currently unmatched '(' brackets in LIFO order." },
          { label: "Primitive Boundary [start..i]", desc: "Whenever stack empties, s[start+1..i-1] strips the outer wrapper." },
        ],
        walkthroughSteps: [
          'Start with start = 0 and push s[0] = "(" onto the stack.',
          "Push indices 1 and 2 onto the stack (peak size 3), then pop at indices 3 and 4.",
          'At index 5, popping leaves the stack empty, so slice s[1..4] = "(())" into the answer.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty character stack `st`, an empty output buffer `ans`, and `start = 0`.",
          "Scan `i` from `0` to `s.length - 1`: push `'('` onto `st` or pop from `st` when encountering `')'`.",
          "Whenever `st` becomes empty, append substring `s[start + 1 .. i - 1]` to `ans` and set `start = i + 1`.",
          "Return `ans`.",
        ],
        pseudocode: `function removeOuterParenthesesBrute(s):
    st = empty stack
    ans = ""
    start = 0
    for i from 0 to length(s) - 1:
        if s[i] == '(':
            st.push('(')
        else:
            st.pop()
        if st.isEmpty():
            ans += substring(s, start + 1, i)
            start = i + 1
    return ans`,
      },
      code: {
        cpp: `#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    string removeOuterParentheses(string s) {
        stack<char> st;
        string ans;
        ans.reserve(s.size());
        int start = 0;

        for (int i = 0; i < static_cast<int>(s.size()); ++i) {
            if (s[i] == '(') {
                st.push('(');
            } else {
                st.pop();
            }
            // Empty stack marks the end of one primitive valid substring [start..i]
            if (st.empty()) {
                ans.append(s, start + 1, i - start - 1);
                start = i + 1;
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String removeOuterParentheses(String s) {
        Deque<Character> st = new ArrayDeque<>();
        StringBuilder ans = new StringBuilder(s.length());
        int start = 0;

        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') {
                st.push('(');
            } else {
                st.pop();
            }
            // Empty stack marks the end of one primitive valid substring [start..i]
            if (st.isEmpty()) {
                ans.append(s, start + 1, i);
                start = i + 1;
            }
        }
        return ans.toString();
    }
}`,
        lineByLineNotes: [
          "C++ `ans.append(s, start + 1, i - start - 1)` takes a count, whereas Java `ans.append(s, start + 1, i)` takes an exclusive end index `i`.",
          "When a primitive is `\"()\"`, `start = 0` and `i = 1`, so zero inner characters are appended and `start` advances cleanly to `2`.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack<char>`) and Java (`ArrayDeque<Character>`) detect identical empty-stack primitive boundaries and append identical inner slices.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each character is pushed/popped at most once and copied into the output at most once, giving linear `O(N)` time.",
        spaceExplanation:
          "The explicit stack can hold up to `N / 2` unmatched `'('` characters in deeply nested inputs like `\"((()))\"`.",
      },
    },
    optimized: {
      label: "Single-Pass Nesting Depth Counter",
      intuition: {
        thinking:
          "Since every item stored on the stack is the exact same character `'('`, we do not need the stack at all—an integer `depth` counter tells us everything the stack size did.",
        bruteForceBottleneck:
          "The stack-based approach allocates `O(N)` auxiliary stack memory even though only `'('` is ever pushed, and delays writing characters until a primitive closes.",
        coreIdea:
          "Track open parenthesis count with an integer `depth`. Append `'('` only if `depth > 0` before incrementing `depth`; decrement `depth` on `')'` and append `')'` only if `depth > 0` afterward.",
        eliminatedWork:
          "Eliminates the explicit stack structure (`O(N)` memory) and primitive index tracking by filtering outermost brackets on the fly.",
        techniqueUsed: "Stateless Nesting-Depth Balance Counting",
        whyItWorks:
          "The outermost `'('` of every primitive transitions `depth` from `0 -> 1` (so `depth == 0` before increment -> skipped), while its matching outermost `')'` transitions `depth` from `1 -> 0` (so `depth == 0` after decrement -> skipped). Every inner character executes while `depth >= 1` and is preserved.",
        comparisonWithBruteForce:
          "Maintains `O(N)` single-pass runtime while cutting auxiliary working memory (excluding the returned string) from `O(N)` to `O(1)`.",
      },
      visual: {
        title: 'Depth-Counter Filtering Trace on s = "((()))"',
        caption: "Only brackets with inner depth >= 1 are appended; depth 0 transitions are skipped.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "(", address: "0->1 skip", highlight: "warn" },
            { index: "1", value: "(", address: "1->2 keep", highlight: "success" },
            { index: "2", value: "(", address: "2->3 keep", highlight: "success" },
            { index: "3", value: ")", address: "3->2 keep", highlight: "success" },
            { index: "4", value: ")", address: "2->1 keep", highlight: "success" },
            { index: "5", value: ")", address: "1->0 skip", highlight: "warn" },
          ],
          pointers: [
            { label: "outer '('", cellIndex: 0, color: "warn" },
            { label: "outer ')'", cellIndex: 5, color: "warn" },
          ],
          bracket: { from: 1, to: 4, label: 'Kept -> "(())"' },
        },
        components: [
          { label: "depth Counter", desc: "Replaces stack.size() using a single scalar integer." },
          { label: "Keep Rule", desc: "Append '(' when depth > 0 before ++; append ')' when depth > 0 after --." },
        ],
        walkthroughSteps: [
          "At index 0, depth is 0 so '(' is skipped and depth becomes 1.",
          "At indices 1..4, depth transitions 1->2->3->2->1, appending \"(())\".",
          "At index 5, depth decrements 1->0 so the closing ')' is skipped, returning \"(())\".",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `depth = 0` and an empty output buffer `ans`.",
          "Iterate through each character `ch` in `s`: if `ch == '('`, append `'('` to `ans` when `depth > 0`, then increment `depth`.",
          "If `ch == ')'`, decrement `depth`, then append `')'` to `ans` when `depth > 0`.",
          "Return `ans`.",
        ],
        pseudocode: `function removeOuterParentheses(s):
    depth = 0
    ans = ""
    for ch in s:
        if ch == '(':
            if depth > 0: ans += '('
            depth += 1
        else:
            depth -= 1
            if depth > 0: ans += ')'
    return ans`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string removeOuterParentheses(string s) {
        string ans;
        ans.reserve(s.size());
        int depth = 0;

        for (char ch : s) {
            if (ch == '(') {
                // Skip the outermost '(' that brings depth from 0 to 1
                if (depth > 0) ans.push_back(ch);
                ++depth;
            } else {
                // Decrement first so the outermost ')' brings depth to 0 and is skipped
                --depth;
                if (depth > 0) ans.push_back(ch);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String removeOuterParentheses(String s) {
        StringBuilder ans = new StringBuilder(s.length());
        int depth = 0;

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                // Skip the outermost '(' that brings depth from 0 to 1
                if (depth > 0) ans.append(ch);
                depth++;
            } else {
                // Decrement first so the outermost ')' brings depth to 0 and is skipped
                depth--;
                if (depth > 0) ans.append(ch);
            }
        }
        return ans.toString();
    }
}`,
        lineByLineNotes: [
          "Checking `depth > 0` BEFORE `++depth` on `'('` and AFTER `--depth` on `')'` cleanly excludes depth-0 boundary parentheses without extra flags.",
          "Pre-reserving `s.length()` capacity avoids repeated buffer reallocations as inner characters are appended.",
        ],
        equivalenceNote:
          "Both C++ (`string::push_back`) and Java (`StringBuilder::append`) evaluate identical `depth` guard conditions per character.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Single sequential scan of `N` characters with `O(1)` work per character.",
        spaceExplanation:
          "Only scalar variable `depth` is used as auxiliary working memory (excluding the output string itself, which is required by the return type).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit stack + primitive boundary slicing",
          optimized: "Single-pass scalar nesting depth counter",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` stack space",
          optimized: "`O(1)` auxiliary space (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly reveals primitive decomposition segments `[start..i]`",
          optimized: "Zero stack allocation, branch-light single pass, cache-friendly",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates up to `N/2` stack entries when only `'('` is stored",
          optimized: "Relies on `s` being guaranteed valid; would need balance validation for untrusted input",
        },
      ],
      preferableReason:
        "Replacing a homogeneous stack of `'('` with a single `depth` integer eliminates `O(N)` stack memory and substring slicing overhead.",
      tradeoffNote:
        "For single-type parentheses (`'('` and `')'`), stack size carries all needed state; note that mixed bracket types (`()[]{}`) would still require a real stack.",
    },
    takeaways: {
      keyConcept:
        "When a stack only stores one symbol (`'('`), its entire state reduces to a single integer counter `depth`.",
      algorithmicPattern: "Parentheses Nesting-Depth Filtering",
      commonMistakes: [
        "Checking `depth > 0` AFTER incrementing on `'('` or BEFORE decrementing on `')'`, which accidentally keeps one outer bracket and drops an inner one.",
        "Splitting only once across the whole string instead of resetting at every primitive boundary (`()()` must return `\"\"`, not `\")(\"`).",
      ],
      edgeCases: [
        'Minimal primitive `s = "()"`: `depth` goes `0 -> 1 -> 0`, returning `""`.',
        'Deeply nested single primitive `s = "((()))"` up to `N = 10^5`: counter handles arbitrary depth without stack overhead.',
      ],
      interviewTips: [
        "Explain the `0 -> 1` and `1 -> 0` transition symmetry aloud before writing code—interviewers love seeing why the order of `++depth` vs `--depth` differs.",
        "Highlight why `O(1)` auxiliary space excludes the output string while acknowledging `O(N)` output size.",
      ],
      relatedProblemIds: [
        "maximum-nesting-depth-of-the-parentheses",
        "generate-parentheses",
      ],
    },
  },

  {
    id: "maximum-nesting-depth-of-the-parentheses",
    sequenceNumber: 138,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--parentheses",
    topicTitle: "Parentheses",
    title: "Maximum Nesting Depth of the Parentheses",
    difficulty: "Core",
    topicTags: ["Strings", "Stack & Queues"],
    patternTags: ["Parentheses Matching"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-nesting-depth-of-the-parentheses",
      leetcodeUrl: "https://leetcode.com/problems/maximum-nesting-depth-of-the-parentheses/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/maximum-nesting-depth-of-parentheses-stack-and-counter",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a valid parentheses string `s` containing digits `'0'-'9'`, arithmetic operators (`+`, `-`, `*`, `/`), and parentheses `'('`, `')'`, compute its **maximum nesting depth**—the largest number of simultaneously open parentheses at any position in `s`.",
      inputFormat:
        "A valid parentheses string `s` of length `1 <= s.length <= 100`.",
      outputFormat:
        "Return a single integer equal to the maximum number of nested parentheses open at once.",
      constraints: [
        "1 <= s.length <= 100",
        "s consists of digits 0-9, operators (+, -, *, /), and parentheses '(' and ')'",
        "s is guaranteed to be a valid parentheses string (VPS)",
      ],
      examples: [
        {
          input: 's = "(1+(2*3)+((8)/4))+1"',
          output: "3",
          explanation:
            "The deepest nested sub-expression is ((8)/4), where three parentheses are open around digit 8.",
        },
        {
          input: 's = "(1)+((2))+(((3)))"',
          output: "3",
          explanation: "Digit 3 sits inside three nested pairs of parentheses.",
        },
        {
          input: 's = "1+2-3"',
          output: "0",
          explanation: "There are no parentheses in the string, so maximum nesting depth is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int maxDepth(string s)` | Java: `public int maxDepth(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Explicit Parentheses Stack Peak Tracking",
      intuition: {
        thinking:
          "At any index in a valid arithmetic expression, the nesting depth equals the exact number of opening parentheses `'('` awaiting a matching `')'`.",
        coreIdea:
          "Push every `'('` onto an explicit stack, record `max(maxDepth, st.size())`, pop whenever `')'` is encountered, and skip digits and arithmetic operators.",
        whyItWorks:
          "Each active stack element corresponds 1-to-1 to an enclosing parenthesis layer around the current token, so the peak stack height equals the maximum nesting depth.",
      },
      visual: {
        title: 'Stack Height Trace on s = "(1+(2*3)+((8)/4))+1"',
        caption: "Digits and operators leave the stack untouched; peak height 3 occurs around '8'.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "At '1+'",
              statusNote: "pushed outer '(' -> stack = ['(']",
              cells: [
                { label: "stack size: 1", highlight: "accent" },
                { label: "best: 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "At '2*3'",
              statusNote: "pushed 2nd '(' -> stack = ['(', '(']",
              cells: [
                { label: "stack size: 2", highlight: "accent" },
                { label: "best: 2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "At ')' then '+((8'",
              statusNote: "pop to 1, then push '(' twice -> stack = ['(', '(', '(']",
              cells: [
                { label: "stack size: 3", highlight: "success" },
                { label: "best: 3", highlight: "success" },
              ],
            },
            {
              stepTitle: "Remainder ')/4))+1'",
              statusNote: "three pops return stack to empty",
              cells: [
                { label: "stack size: 0", highlight: "dim" },
                { label: "answer: 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Open-Bracket Stack", desc: "Stores every active '(' until its matching ')' pops it." },
          { label: "Peak Monitor", desc: "Updates best = max(best, stack.size()) immediately after each push." },
        ],
        walkthroughSteps: [
          "Push the first '(' before '1' (height 1) and second '(' before '2*3' (height 2).",
          "Closing ')' pops height back to 1; two subsequent '(' push stack to peak height 3 before '8'.",
          "Remaining closing brackets empty the stack, leaving maximum depth = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty character stack `st` and `best = 0`.",
          "Scan every character `ch` in `s`: if `ch == '('`, push it onto `st` and update `best = max(best, st.size())`.",
          "If `ch == ')'`, pop the top `'('` from `st`; ignore digits and operators.",
          "Return `best`.",
        ],
        pseudocode: `function maxDepthBrute(s):
    st = empty stack
    best = 0
    for ch in s:
        if ch == '(':
            st.push('(')
            best = max(best, st.size())
        else if ch == ')':
            st.pop()
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <stack>
#include <string>
using namespace std;

class Solution {
public:
    int maxDepth(string s) {
        stack<char> st;
        int best = 0;

        for (char ch : s) {
            if (ch == '(') {
                st.push(ch);
                best = max(best, static_cast<int>(st.size()));
            } else if (ch == ')') {
                st.pop();
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxDepth(String s) {
        Deque<Character> st = new ArrayDeque<>();
        int best = 0;

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                st.push(ch);
                best = Math.max(best, st.size());
            } else if (ch == ')') {
                st.pop();
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Non-parenthesis tokens (digits and `+ - * /`) neither open nor close scopes, so skipping them preserves exact depth.",
          "Casting `st.size()` from `size_t` to `int` prevents signed/unsigned comparison issues in `std::max`.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack<char>`) and Java (`ArrayDeque<Character>`) push on `'('`, pop on `')'`, and track identical peak stack sizes.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Single traversal over `N` characters with `O(1)` stack push/pop per character.",
        spaceExplanation: "In a maximally nested expression like `\"((((1))))\"`, the stack holds `O(N)` open brackets.",
      },
    },
    optimized: {
      label: "Running Balance Counter",
      intuition: {
        thinking:
          "Because every bracket pushed onto the stack is identical (`'('`) and the string is already valid, tracking `st.size()` directly with an integer counter gives the exact same peak height without heap allocation.",
        bruteForceBottleneck:
          "Allocates and mutates an explicit `O(N)` stack container even though only the count of active `'('` characters is ever queried.",
        coreIdea:
          "Maintain `currDepth = 0` and `best = 0`. Increment `currDepth` on `'('` (updating `best = max(best, currDepth)`) and decrement `currDepth` on `')'`.",
        eliminatedWork:
          "Removes the stack data structure and all push/pop heap/deque operations completely.",
        techniqueUsed: "Single-Scalar Balance Counter",
        whyItWorks:
          "At every step `i`, `currDepth` equals the exact height `st.size()` would have in the stack approach, so `max(currDepth)` over the scan is guaranteed identical.",
        comparisonWithBruteForce:
          "Preserves `O(N)` linear time while reducing auxiliary space from `O(N)` down to strict `O(1)`.",
      },
      visual: {
        title: 'Scalar Depth Trace on s = "(1+(2*3)+((8)/4))+1"',
        caption: "currDepth rises on '(' and falls on ')', reaching peak = 3 at index 10 ('8').",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Prefix \"(1+(2*3)\"",
              statusNote: "depth: 0 -> 1 -> 2 -> 1",
              cells: [
                { label: "currDepth = 1", highlight: "accent" },
                { label: "best = 2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Peak \"+((8\"",
              statusNote: "two '(' push depth 1 -> 2 -> 3",
              cells: [
                { label: "currDepth = 3", highlight: "success" },
                { label: "best = 3", highlight: "success" },
              ],
            },
            {
              stepTitle: "Suffix \")/4))+1\"",
              statusNote: "three ')' return depth 3 -> 0",
              cells: [
                { label: "currDepth = 0", highlight: "dim" },
                { label: "best = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "currDepth", desc: "Count of currently open '(' parentheses at the current scan position." },
          { label: "best", desc: "Maximum value attained by currDepth anywhere in s." },
        ],
        walkthroughSteps: [
          "Initialize currDepth = 0 and best = 0.",
          "Every '(' increments currDepth and updates best = max(best, currDepth), reaching 3 inside ((8)/4).",
          "Every ')' decrements currDepth; digits and operators leave currDepth unchanged, returning best = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `currDepth = 0` and `best = 0`.",
          "Iterate over each character `ch` in `s`: if `ch == '('`, increment `currDepth` and set `best = max(best, currDepth)`.",
          "Else if `ch == ')'`, decrement `currDepth`.",
          "Return `best`.",
        ],
        pseudocode: `function maxDepth(s):
    currDepth = 0
    best = 0
    for ch in s:
        if ch == '(':
            currDepth += 1
            best = max(best, currDepth)
        else if ch == ')':
            currDepth -= 1
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <string>
using namespace std;

class Solution {
public:
    int maxDepth(string s) {
        int currDepth = 0;
        int best = 0;

        for (char ch : s) {
            if (ch == '(') {
                ++currDepth;
                best = max(best, currDepth);
            } else if (ch == ')') {
                --currDepth;
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maxDepth(String s) {
        int currDepth = 0;
        int best = 0;

        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                currDepth++;
                best = Math.max(best, currDepth);
            } else if (ch == ')') {
                currDepth--;
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Only `'('` and `')'` modify `currDepth`; digits and operators are naturally ignored in `O(1)` time.",
          "Updating `best` strictly when incrementing `currDepth` avoids an extra comparison on `')'` or operand characters.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the same single-pass `currDepth` updates and return identical integer maxima.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Scans each of the `N` characters once with constant arithmetic per character.",
        spaceExplanation: "Uses only two integer variables (`currDepth` and `best`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Explicit character stack storing `'('`",
          optimized: "Scalar `currDepth` counter tracking active open parentheses",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` stack space",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly mirrors multi-bracket expression parsing",
          optimized: "Zero heap allocation, minimal constant factor, trivial logic",
        },
        {
          parameter: "Limitations",
          bruteForce: "Stores redundant identical `'('` tokens in memory",
          optimized: "Assumes input is already valid; does not reject mismatched bracket types",
        },
      ],
      preferableReason:
        "A single integer counter tracks exact open-bracket count in `O(1)` space with zero stack allocation overhead.",
      tradeoffNote:
        "If the input were NOT guaranteed valid or mixed `()`, `[]`, `{}` brackets, you would need a stack to check matching pairs; under the VPS guarantee, a counter is strictly superior.",
    },
    takeaways: {
      keyConcept:
        "Maximum nesting depth in a valid parentheses string equals the peak running balance of `'('` minus `')'`.",
      algorithmicPattern: "Running Parenthesis Balance Counter",
      commonMistakes: [
        "Counting total `'('` characters instead of tracking simultaneous open depth (e.g., `\"()()\"` has depth 1, not 2).",
        "Checking depth only when digits appear instead of on `'('` (an empty pair `\"(())\"` without digits still has depth 2).",
      ],
      edgeCases: [
        'No parentheses (`"1+2-3"`): `currDepth` stays 0 and function returns `0`.',
        'Sequential groups (`"(1)+(2)"`): `currDepth` drops back to 0 between groups so peak remains `1`.',
      ],
      interviewTips: [
        "Note immediately that checking `best` on `'('` works even for strings with empty pairs like `\"(())\"`.",
        "Offer to add a validity check (`if (currDepth < 0) return -1` and `currDepth == 0` at end) if the interviewer removes the VPS guarantee.",
      ],
      relatedProblemIds: [
        "remove-outermost-parentheses",
        "generate-parentheses",
      ],
    },
  },

  {
    id: "roman-to-integer",
    sequenceNumber: 139,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--string-conversions",
    topicTitle: "String Conversions",
    title: "Roman to Integer",
    difficulty: "Basic",
    topicTags: ["Strings", "Hashing", "Mathematics"],
    patternTags: ["Basic Traversal / Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/roman-to-integer",
      leetcodeUrl: "https://leetcode.com/problems/roman-to-integer/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/roman-to-integer",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Roman numerals combine seven symbols (`I=1`, `V=5`, `X=10`, `L=50`, `C=100`, `D=500`, `M=1000`). While symbols usually appear in non-increasing order from left to right and are summed, six subtractive pairs (`IV=4`, `IX=9`, `XL=40`, `XC=90`, `CD=400`, `CM=900`) place a smaller numeral before a larger one. Given a valid Roman numeral `s` in `[1, 3999]`, convert it to an integer.",
      inputFormat:
        "A valid Roman numeral string `s` (`1 <= s.length <= 15`) using only `'I'`, `'V'`, `'X'`, `'L'`, `'C'`, `'D'`, `'M'`.",
      outputFormat:
        "Return the integer value represented by `s`.",
      constraints: [
        "1 <= s.length <= 15",
        "s contains only characters ('I', 'V', 'X', 'L', 'C', 'D', 'M')",
        "s is a valid Roman numeral in the range [1, 3999]",
      ],
      examples: [
        {
          input: 's = "III"',
          output: "3",
          explanation: "III = 1 + 1 + 1 = 3.",
        },
        {
          input: 's = "XLII"',
          output: "42",
          explanation: "XL = 40 and II = 2, giving 40 + 2 = 42.",
        },
        {
          input: 's = "MCMXCIV"',
          output: "1994",
          explanation: "M (1000) + CM (900) + XC (90) + IV (4) = 1994.",
        },
      ],
      starterSignatureNote:
        "C++: `int romanToInt(string s)` | Java: `public int romanToInt(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Two-Character Substring Dictionary Matching",
      intuition: {
        thinking:
          "The most literal translation of the specification builds a dictionary containing all 7 base symbols and all 6 subtractive two-letter tokens, then greedily consumes two characters whenever they match a subtractive entry.",
        coreIdea:
          "Store all 13 Roman tokens (`\"I\"..\"M\"` and `\"IV\"..\"CM\"`) in a hash map. Scan `i` from `0` to `n - 1`: if `i + 1 < n` and `s.substr(i, 2)` is in the map, add its value and advance `i += 2`; otherwise add the value of `s.substr(i, 1)` and advance `i += 1`.",
        whyItWorks:
          "Every valid Roman numeral decomposes uniquely into greedy 2-character subtractive tokens (`IV, IX, XL, XC, CD, CM`) and single-character tokens.",
      },
      visual: {
        title: 'Dictionary Token Match Trace on s = "III"',
        caption: 'No 2-character substring ("II") exists in the dictionary, so each "I" matches singly.',
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0: check "II"',
              statusNote: '"II" not in map -> consume single "I" (+1)',
              cells: [
                { label: 'token: "I"', highlight: "accent" },
                { label: "total = 1", highlight: "dim" },
              ],
            },
            {
              stepTitle: 'i = 1: check "II"',
              statusNote: '"II" not in map -> consume single "I" (+1)',
              cells: [
                { label: 'token: "I"', highlight: "accent" },
                { label: "total = 2", highlight: "dim" },
              ],
            },
            {
              stepTitle: 'i = 2: last "I"',
              statusNote: 'consume single "I" (+1)',
              cells: [
                { label: 'token: "I"', highlight: "accent" },
                { label: "total = 3", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "13-Entry Hash Map", desc: "Maps 7 single symbols and 6 subtractive pairs to integer values." },
          { label: "2-Char Lookahead", desc: "Slices s[i..i+1] first; falls back to 1-char slice if absent." },
        ],
        walkthroughSteps: [
          'At i = 0, look up "II" in the 13-entry map (miss), then look up "I" -> +1, advance i = 1.',
          'At i = 1, look up "II" (miss), then look up "I" -> +1, advance i = 2.',
          'At i = 2 (no right neighbor), look up "I" -> +1, returning total = 3.',
        ],
      },
      algorithm: {
        steps: [
          "Populate a hash map `dict` with all 7 single Roman numerals and all 6 subtractive pairs.",
          "Initialize `total = 0` and index `i = 0`.",
          "While `i < s.length`: if `i + 1 < s.length` and `s[i..i+1]` is in `dict`, add `dict[s[i..i+1]]` and increment `i` by `2`; otherwise add `dict[s[i..i]]` and increment `i` by `1`.",
          "Return `total`.",
        ],
        pseudocode: `function romanToIntBrute(s):
    dict = {"I":1, "V":5, "X":10, "L":50, "C":100, "D":500, "M":1000,
            "IV":4, "IX":9, "XL":40, "XC":90, "CD":400, "CM":900}
    total = 0, i = 0
    while i < length(s):
        if i + 1 < length(s) and substring(s, i, i + 2) in dict:
            total += dict[substring(s, i, i + 2)]
            i += 2
        else:
            total += dict[substring(s, i, i + 1)]
            i += 1
    return total`,
      },
      code: {
        cpp: `#include <string>
#include <unordered_map>
using namespace std;

class Solution {
public:
    int romanToInt(string s) {
        unordered_map<string, int> dict = {
            {"I", 1}, {"V", 5}, {"X", 10}, {"L", 50},
            {"C", 100}, {"D", 500}, {"M", 1000},
            {"IV", 4}, {"IX", 9}, {"XL", 40},
            {"XC", 90}, {"CD", 400}, {"CM", 900}
        };

        int total = 0;
        int n = static_cast<int>(s.size());
        for (int i = 0; i < n; ) {
            if (i + 1 < n) {
                string two = s.substr(i, 2);
                auto it = dict.find(two);
                if (it != dict.end()) {
                    total += it->second;
                    i += 2;
                    continue;
                }
            }
            total += dict[s.substr(i, 1)];
            i += 1;
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int romanToInt(String s) {
        Map<String, Integer> dict = new HashMap<>();
        dict.put("I", 1);   dict.put("V", 5);
        dict.put("X", 10);  dict.put("L", 50);
        dict.put("C", 100); dict.put("D", 500);
        dict.put("M", 1000);
        dict.put("IV", 4);  dict.put("IX", 9);
        dict.put("XL", 40); dict.put("XC", 90);
        dict.put("CD", 400);dict.put("CM", 900);

        int total = 0;
        int n = s.length();
        for (int i = 0; i < n; ) {
            if (i + 1 < n && dict.containsKey(s.substring(i, i + 2))) {
                total += dict.get(s.substring(i, i + 2));
                i += 2;
            } else {
                total += dict.get(s.substring(i, i + 1));
                i += 1;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Every iteration allocates temporary 1- or 2-character strings (`substr`/`substring`) and hashes them against a 13-entry map.",
          "Advancing `i += 2` on a subtractive match avoids double-counting the second symbol.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_map<string, int>`) and Java (`HashMap<String, Integer>`) perform the exact same greedy 2-char then 1-char lookup.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Since `N <= 15` and dictionary size is constant (13 entries), each scan step takes `O(1)` amortized time, though with high constant overhead from hash tables and substring allocations.",
        spaceExplanation:
          "The 13-entry dictionary is constant size (`O(1)`), though temporary string slices and hash buckets allocate heap memory.",
      },
    },
    optimized: {
      label: "Zero-Allocation Neighbor Comparison with Switch Lookup",
      intuition: {
        thinking:
          "Why store subtractive pairs at all? In `IV` (`1, 5`), adding `-1 + 5` equals `4`; in `CM` (`100, 1000`), adding `-100 + 1000` equals `900`!",
        bruteForceBottleneck:
          "Allocates a 13-entry hash map and creates temporary 1- and 2-character strings on every iteration.",
        coreIdea:
          "Map each single character via a direct `switch` helper `val(c)`. Scan left to right: if `i + 1 < n` and `val(s[i]) < val(s[i + 1])`, subtract `val(s[i])` from `total`; otherwise add `val(s[i])`.",
        eliminatedWork:
          "Eliminates the hash map, all 6 special-case strings, and all substring allocations completely.",
        techniqueUsed: "Algebraic Sign Rule (`curr < next ? -curr : +curr`) + Switch Table",
        whyItWorks:
          "In every subtractive pair `AB`, `val(A) < val(B)` and `B` itself is never immediately followed by a larger symbol (`val(B) >= val(next)`), so `-val(A) + val(B)` yields the exact pair value `val(B) - val(A)`.",
        comparisonWithBruteForce:
          "Keeps `O(N)` time and `O(1)` space while slashing constant-factor overhead to zero heap allocations and direct register arithmetic.",
      },
      visual: {
        title: 'Neighbor-Comparison Scan on s = "III"',
        caption: "Each symbol satisfies curr >= next (1 >= 1), so all three values are added.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "I (1)", address: "1>=1 -> +1", highlight: "success" },
            { index: "1", value: "I (1)", address: "1>=1 -> +1", highlight: "success" },
            { index: "2", value: "I (1)", address: "end -> +1", highlight: "success" },
          ],
          pointers: [
            { label: "curr", cellIndex: 0, color: "accent" },
            { label: "next", cellIndex: 1, color: "warn" },
          ],
        },
        components: [
          { label: "val(char) Switch", desc: "Converts any of the 7 Roman characters to its integer value in O(1) with zero memory." },
          { label: "Sign Rule", desc: "Subtracts val(s[i]) iff val(s[i]) < val(s[i+1]); otherwise adds val(s[i])." },
        ],
        walkthroughSteps: [
          "i = 0: val('I') = 1 is not < val('I') = 1, so add +1 (total = 1).",
          "i = 1: val('I') = 1 is not < val('I') = 1, so add +1 (total = 2).",
          "i = 2: last character has no right neighbor, so add +1, returning total = 3.",
        ],
      },
      algorithm: {
        steps: [
          "Define a helper `val(ch)` returning `1, 5, 10, 50, 100, 500, 1000` for `'I', 'V', 'X', 'L', 'C', 'D', 'M'`.",
          "Initialize `total = 0`.",
          "For `i` from `0` to `n - 1`: compute `curr = val(s[i])`. If `i + 1 < n` and `curr < val(s[i + 1])`, subtract `curr` from `total`; else add `curr`.",
          "Return `total`.",
        ],
        pseudocode: `function romanToInt(s):
    total = 0
    for i from 0 to length(s) - 1:
        curr = val(s[i])
        if i + 1 < length(s) and curr < val(s[i + 1]):
            total -= curr
        else:
            total += curr
    return total`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    static int val(char c) {
        switch (c) {
            case 'I': return 1;
            case 'V': return 5;
            case 'X': return 10;
            case 'L': return 50;
            case 'C': return 100;
            case 'D': return 500;
            case 'M': return 1000;
            default:  return 0;
        }
    }

public:
    int romanToInt(string s) {
        int total = 0;
        int n = static_cast<int>(s.size());

        for (int i = 0; i < n; ++i) {
            int curr = val(s[i]);
            // A smaller symbol before a larger one represents subtraction (e.g., IV = -1 + 5)
            if (i + 1 < n && curr < val(s[i + 1])) {
                total -= curr;
            } else {
                total += curr;
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static int val(char c) {
        switch (c) {
            case 'I': return 1;
            case 'V': return 5;
            case 'X': return 10;
            case 'L': return 50;
            case 'C': return 100;
            case 'D': return 500;
            case 'M': return 1000;
            default:  return 0;
        }
    }

    public int romanToInt(String s) {
        int total = 0;
        int n = s.length();

        for (int i = 0; i < n; i++) {
            int curr = val(s.charAt(i));
            // A smaller symbol before a larger one represents subtraction (e.g., XL = -10 + 50)
            if (i + 1 < n && curr < val(s.charAt(i + 1))) {
                total -= curr;
            } else {
                total += curr;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "The `switch` statement compiles to a compact jump table with zero heap allocations.",
          "Checking `i + 1 < n` guards the right-neighbor lookahead cleanly on the final character.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical `switch` character mappings and identical `curr < next` sign logic.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single pass of `N` iterations (`N <= 15`) doing two `O(1)` switch lookups per step.",
        spaceExplanation: "Only scalar integers `total`, `n`, `i`, and `curr` on the stack; zero heap memory.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "13-entry hash map matching 2-char and 1-char substrings",
          optimized: "Single-pass `curr < next` comparison with `switch` lookup",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (hash + substring allocation per char)",
          optimized: "`O(N)` (zero-allocation direct arithmetic)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` (13-entry map + transient slices)",
          optimized: "`O(1)` (strictly scalar stack variables)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Explicitly enumerates all 6 valid subtractive pairs",
          optimized: "Zero heap allocation, tiny code footprint, fastest possible constant factor",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates `HashMap`/`unordered_map` and string objects unnecessarily",
          optimized: "Accepts invalid subtractions like `IC` unless explicit validity checks are added",
        },
      ],
      preferableReason:
        "Using `curr < next ? -curr : +curr` with a `switch` lookup avoids all hash-table and string allocations while executing cleanly in a single pass.",
      tradeoffNote:
        "While both are asymptotically `O(N)` time and `O(1)` space (bounded by `N <= 15`), the `switch` + neighbor-comparison method eliminates heap allocation completely; if strict validation against malformed numerals like `IL` were needed, the explicit dictionary approach would be safer.",
    },
    takeaways: {
      keyConcept:
        "A subtractive Roman numeral `AB` simply means `-val(A) + val(B)`, which reduces to comparing each symbol against its right neighbor.",
      algorithmicPattern: "Single-Pass Adjacent Value Comparison",
      commonMistakes: [
        "Forgetting bounds check `i + 1 < n` before inspecting `s[i + 1]`.",
        "Handling `IV` and `IX` with nested `if` chains while missing `XL`, `XC`, `CD`, or `CM`.",
      ],
      edgeCases: [
        'Single symbol (`"M"` -> `1000`, `"I"` -> `1`): loop handles `i == n - 1` cleanly.',
        'Maximum standard Roman numeral `"MMMCMXCIX"` -> `3999` (multiple subtractive pairs `CM`, `XC`, `IX` back-to-back).',
      ],
      interviewTips: [
        "Explain both left-to-right (`curr < next` subtract) and right-to-left (`curr < prevMax` subtract) variants cleanly.",
        "Highlight why a `switch` helper beats `HashMap<Character, Integer>` in latency and zero garbage collection.",
      ],
      relatedProblemIds: ["string-to-integer-atoi"],
    },
  },

  {
    id: "string-to-integer-atoi",
    sequenceNumber: 140,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--string-conversions",
    topicTitle: "String Conversions",
    title: "String to Integer (atoi)",
    difficulty: "Core",
    topicTags: ["Strings"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/string-to-integer-atoi",
      leetcodeUrl: "https://leetcode.com/problems/string-to-integer-atoi/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/strings/string-to-integer-atoi",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement `myAtoi(input)` to parse a string into a signed 32-bit integer: (1) ignore leading spaces `' '`; (2) read an optional `'+'` or `'-'` sign (defaulting to positive); (3) read consecutive ASCII digits `'0'-'9'` (stopping at the first non-digit character or end of string, returning `0` if no digits are found); and (4) clamp the result into the 32-bit signed integer range `[-2^31, 2^31 - 1]` (`[-2147483648, 2147483647]`).",
      inputFormat:
        "A string `input` (`0 <= input.length <= 200`) containing English letters, digits `'0'-'9'`, spaces `' '`, `'+'`, `'-'`, or `'.'`.",
      outputFormat:
        "Return the parsed 32-bit signed integer clamped to `[-2^31, 2^31 - 1]`.",
      constraints: [
        "0 <= input.length <= 200",
        "input consists of English letters, digits '0' to '9', ' ', '+', '-', and '.'",
      ],
      examples: [
        {
          input: 'input = " -12345"',
          output: "-12345",
          explanation:
            "Leading space is skipped, '-' sets negative sign, and digits 12345 parse to -12345.",
        },
        {
          input: 'input = "4193 with words"',
          output: "4193",
          explanation:
            "Digits 4193 are read until encountering space/non-digit characters, yielding 4193.",
        },
        {
          input: 'input = " +004500abc"',
          output: "4500",
          explanation:
            "Leading space and '+' are consumed, leading zeros '00' are ignored, and parsing stops at 'a' to return 4500.",
        },
      ],
      starterSignatureNote:
        "C++: `int myAtoi(string input)` | Java: `public int myAtoi(String input)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Token Extraction Buffer + 64-Bit Bounded Conversion",
      intuition: {
        thinking:
          "Separating lexical tokenization from numeric conversion makes every rule easy to verify: first extract the sign and raw digit slice, then convert the digits using a 64-bit integer with clamping.",
        coreIdea:
          "Skip leading spaces, record the optional sign, copy contiguous digits into a temporary buffer `digits` (ignoring leading `'0'`s), and then accumulate `digits` into a 64-bit `long long` / `long` while clamping early once the magnitude exceeds `INT_MAX` or `|INT_MIN|`.",
        whyItWorks:
          "Isolating the valid digit run guarantees no stray characters interfere, and accumulating in a 64-bit type with a ceiling check (`val > 2147483648LL`) safely handles arbitrary-length digit strings up to 200 characters without 64-bit overflow.",
      },
      visual: {
        title: 'Two-Phase Lexer + Converter Trace on input = " -12345"',
        caption: "Phase 1 isolates sign=-1 and digits=\"12345\"; Phase 2 accumulates -12345.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Trim Spaces",
              statusNote: "index 0 is ' ' -> advance to index 1",
              cells: [
                { label: "idx = 1", highlight: "accent" },
                { label: "char: '-'", highlight: "warn" },
              ],
            },
            {
              stepTitle: "2. Read Sign",
              statusNote: "'-' consumed -> sign = -1, idx = 2",
              cells: [
                { label: "sign = -1", highlight: "warn" },
                { label: "idx = 2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "3. Buffer Digits",
              statusNote: 'collect contiguous digits -> digits = "12345"',
              cells: [
                { label: 'digits = "12345"', highlight: "accent" },
              ],
            },
            {
              stepTitle: "4. Accumulate & Sign",
              statusNote: "val = 12345 -> apply sign -> -12345",
              cells: [
                { label: "val = 12345", highlight: "dim" },
                { label: "result = -12345", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "digits Buffer", desc: "Stores non-leading-zero digit characters extracted after whitespace and sign." },
          { label: "64-Bit Guarded Accumulator", desc: "Builds magnitude in 64-bit integer and exits immediately on 32-bit boundary crossing." },
        ],
        walkthroughSteps: [
          "Skip leading space at index 0 and consume '-' at index 1 (sign = -1).",
          'Copy digits from index 2..6 into buffer digits = "12345".',
          "Accumulate 12345 in 64-bit accumulator and return sign * 12345 = -12345.",
        ],
      },
      algorithm: {
        steps: [
          "Advance `i` past leading `' '` characters.",
          "If `i < n` and `input[i]` is `'+'` or `'-'`, record `sign` and increment `i`.",
          "Skip any `'0'` characters, then append consecutive `'0'..'9'` digits into `digits` until a non-digit or end of string.",
          "Accumulate `digits` into 64-bit `val`: if `sign * val >= INT_MAX` return `INT_MAX`, if `sign * val <= INT_MIN` return `INT_MIN`; finally return `static_cast<int>(sign * val)`.",
        ],
        pseudocode: `function myAtoiBrute(input):
    i = 0, n = length(input)
    while i < n and input[i] == ' ': i += 1
    sign = 1
    if i < n and (input[i] == '+' or input[i] == '-'):
        if input[i] == '-': sign = -1
        i += 1
    while i < n and input[i] == '0': i += 1
    digits = ""
    while i < n and isDigit(input[i]):
        digits += input[i]
        i += 1
    val = 0
    for d in digits:
        val = val * 10 + (d - '0')
        if sign == 1 and val >= INT_MAX: return INT_MAX
        if sign == -1 and -val <= INT_MIN: return INT_MIN
    return sign * val`,
      },
      code: {
        cpp: `#include <climits>
#include <string>
using namespace std;

class Solution {
public:
    int myAtoi(string input) {
        int n = static_cast<int>(input.size());
        int i = 0;

        // Step 1: skip leading spaces
        while (i < n && input[i] == ' ') ++i;

        // Step 2: optional sign
        int sign = 1;
        if (i < n && (input[i] == '+' || input[i] == '-')) {
            if (input[i] == '-') sign = -1;
            ++i;
        }

        // Step 3: extract non-leading-zero digit buffer
        while (i < n && input[i] == '0') ++i;
        string digits;
        while (i < n && input[i] >= '0' && input[i] <= '9') {
            digits.push_back(input[i]);
            ++i;
        }

        // Step 4: convert in 64-bit with early 32-bit clamping
        long long val = 0;
        for (char d : digits) {
            val = val * 10 + (d - '0');
            if (sign == 1 && val >= INT_MAX) return INT_MAX;
            if (sign == -1 && -val <= INT_MIN) return INT_MIN;
        }
        return static_cast<int>(sign * val);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int myAtoi(String input) {
        int n = input.length();
        int i = 0;

        // Step 1: skip leading spaces
        while (i < n && input.charAt(i) == ' ') i++;

        // Step 2: optional sign
        int sign = 1;
        if (i < n && (input.charAt(i) == '+' || input.charAt(i) == '-')) {
            if (input.charAt(i) == '-') sign = -1;
            i++;
        }

        // Step 3: extract non-leading-zero digit buffer
        while (i < n && input.charAt(i) == '0') i++;
        StringBuilder digits = new StringBuilder();
        while (i < n && input.charAt(i) >= '0' && input.charAt(i) <= '9') {
            digits.append(input.charAt(i));
            i++;
        }

        // Step 4: convert in 64-bit with early 32-bit clamping
        long val = 0;
        for (int k = 0; k < digits.length(); k++) {
            val = val * 10 + (digits.charAt(k) - '0');
            if (sign == 1 && val >= Integer.MAX_VALUE) return Integer.MAX_VALUE;
            if (sign == -1 && -val <= Integer.MIN_VALUE) return Integer.MIN_VALUE;
        }
        return (int) (sign * val);
    }
}`,
        lineByLineNotes: [
          "Early return inside the conversion loop guarantees `val` never exceeds `2^31` (`2147483648`), preventing even 64-bit overflow on 200-digit inputs.",
          "Separating `digits` extraction allocates an auxiliary `O(N)` string buffer that can be eliminated.",
        ],
        equivalenceNote:
          "Both C++ (`long long` + `INT_MAX`/`INT_MIN`) and Java (`long` + `Integer.MAX_VALUE`/`Integer.MIN_VALUE`) parse identical digit runs and clamp identically.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Scans `input` once to extract digits and once over the buffered `digits` string.",
        spaceExplanation: "Allocates up to `O(N)` characters for the temporary `digits` buffer.",
      },
    },
    optimized: {
      label: "Single-Pass In-Place Parsing with 32-Bit Pre-Overflow Guard",
      intuition: {
        thinking:
          "Can we parse `input` in one pass using strictly 32-bit `int` arithmetic and zero string allocation? Yes—check whether `res * 10 + digit` would exceed `INT_MAX` BEFORE multiplying!",
        bruteForceBottleneck:
          "Allocates an `O(N)` digit buffer and relies on 64-bit integers (`long long` / `long`) to detect overflow after multiplication.",
        coreIdea:
          "Advance `i` past spaces and the optional sign, then loop while `input[i]` is a digit. Before computing `res = res * 10 + d`, verify `res > INT_MAX / 10` or `(res == INT_MAX / 10 && d > 7)`; if true, immediately return `sign == 1 ? INT_MAX : INT_MIN`.",
        eliminatedWork:
          "Eliminates the temporary `digits` string (`O(N)` memory), the second pass, and 64-bit arithmetic.",
        techniqueUsed: "Single-Pass Finite State Parsing + Pre-Multiplication Overflow Check",
        whyItWorks:
          "`INT_MAX = 2147483647` (`INT_MAX / 10 = 214748364`, last digit `7`), and `|INT_MIN| = 2147483648` (last digit `8`). If `res > 214748364` or (`res == 214748364` and `d > 7`), then positive values exceed `2147483647` (`-> INT_MAX`) and negative values reach or exceed `2147483648` (`-> INT_MIN`), making clamping exact with zero signed overflow UB!",
        comparisonWithBruteForce:
          "Achieves the exact same clamping semantics in a single pass with strict `O(1)` auxiliary space and pure 32-bit integers.",
      },
      visual: {
        title: 'Single-Pass Digit Accumulation on input = " -12345"',
        caption: "No buffer or 64-bit integer is needed; pre-overflow check validates every digit step.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "' '", address: "skip", highlight: "dim" },
            { index: "1", value: "'-'", address: "sign=-1", highlight: "warn" },
            { index: "2", value: "'1'", address: "res=1", highlight: "accent" },
            { index: "3", value: "'2'", address: "res=12", highlight: "accent" },
            { index: "4", value: "'3'", address: "res=123", highlight: "accent" },
            { index: "5", value: "'4'", address: "res=1234", highlight: "accent" },
            { index: "6", value: "'5'", address: "res=12345", highlight: "success" },
          ],
          pointers: [
            { label: "sign=-1", cellIndex: 1, color: "warn" },
            { label: "final: -12345", cellIndex: 6, color: "success" },
          ],
        },
        components: [
          { label: "Pre-Overflow Guard", desc: "Tests res > INT_MAX/10 || (res == INT_MAX/10 && d > 7) before res * 10 + d." },
          { label: "Single Cursor i", desc: "Traverses whitespace, sign, and digits sequentially in O(1) space." },
        ],
        walkthroughSteps: [
          "Skip index 0 (' ') and consume '-' at index 1 to set sign = -1.",
          "Accumulate '1'..'5' in res = 1 -> 12 -> 123 -> 1234 -> 12345 (all well below 214748364).",
          "Multiply by sign = -1 and return -12345 in O(1) space.",
        ],
      },
      algorithm: {
        steps: [
          "Set `i = 0`, skip all leading `' '` characters.",
          "Initialize `sign = 1`; if `i < n` and `input[i]` is `'+'` or `'-'`, set `sign` accordingly and advance `i`.",
          "Initialize `res = 0` and `limit = INT_MAX / 10` (`214748364`). While `i < n` and `input[i]` is `'0'..'9'`: let `d = input[i] - '0'`; if `res > limit` or (`res == limit && d > 7`), return `sign == 1 ? INT_MAX : INT_MIN`; else set `res = res * 10 + d` and `i++`.",
          "Return `sign * res`.",
        ],
        pseudocode: `function myAtoi(input):
    i = 0, n = length(input)
    while i < n and input[i] == ' ': i += 1
    sign = 1
    if i < n and (input[i] == '+' or input[i] == '-'):
        if input[i] == '-': sign = -1
        i += 1
    res = 0
    while i < n and isDigit(input[i]):
        d = input[i] - '0'
        if res > INT_MAX / 10 or (res == INT_MAX / 10 and d > INT_MAX % 10):
            return INT_MAX if sign == 1 else INT_MIN
        res = res * 10 + d
        i += 1
    return sign * res`,
      },
      code: {
        cpp: `#include <climits>
#include <string>
using namespace std;

class Solution {
public:
    int myAtoi(string input) {
        int n = static_cast<int>(input.size());
        int i = 0;

        // 1. Skip leading spaces only
        while (i < n && input[i] == ' ') ++i;

        // 2. Read optional sign
        int sign = 1;
        if (i < n && (input[i] == '+' || input[i] == '-')) {
            if (input[i] == '-') sign = -1;
            ++i;
        }

        // 3. Accumulate digits with pure 32-bit pre-overflow guard
        int res = 0;
        const int limit = INT_MAX / 10;
        while (i < n && input[i] >= '0' && input[i] <= '9') {
            int d = input[i] - '0';
            if (res > limit || (res == limit && d > 7)) {
                return (sign == 1) ? INT_MAX : INT_MIN;
            }
            res = res * 10 + d;
            ++i;
        }
        return sign * res;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int myAtoi(String input) {
        int n = input.length();
        int i = 0;

        // 1. Skip leading spaces only
        while (i < n && input.charAt(i) == ' ') i++;

        // 2. Read optional sign
        int sign = 1;
        if (i < n && (input.charAt(i) == '+' || input.charAt(i) == '-')) {
            if (input.charAt(i) == '-') sign = -1;
            i++;
        }

        // 3. Accumulate digits with pure 32-bit pre-overflow guard
        int res = 0;
        final int limit = Integer.MAX_VALUE / 10;
        while (i < n && input.charAt(i) >= '0' && input.charAt(i) <= '9') {
            int d = input.charAt(i) - '0';
            if (res > limit || (res == limit && d > 7)) {
                return (sign == 1) ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            }
            res = res * 10 + d;
            i++;
        }
        return sign * res;
    }
}`,
        lineByLineNotes: [
          "Notice `-2147483648` triggers `res == 214748364 && d > 7` (`8 > 7`) and immediately returns `INT_MIN`, avoiding computing `+2147483648` in a signed 32-bit `int` (which is undefined behavior in C++).",
          "Once a non-digit such as `' '` or `'a'` appears after the sign, the `while` loop stops immediately.",
        ],
        equivalenceNote:
          "Both C++ and Java operate purely on signed 32-bit `int` values with identical pre-multiplication bounds `214748364` and `7`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation: "Single left-to-right scan over `input`, visiting each character at most once.",
        spaceExplanation: "Uses only four scalar integer variables (`n`, `i`, `sign`, `res`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Two-phase digit-buffer extraction + 64-bit integer parsing",
          optimized: "Single-pass 32-bit parsing with pre-multiplication overflow guard",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (two passes over digits)",
          optimized: "`O(N)` (single pass)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` digit buffer",
          optimized: "`O(1)` auxiliary space",
        },
        {
          parameter: "Advantages",
          bruteForce: "Decouples lexer rules from numeric overflow clamping",
          optimized: "Zero heap allocation, no 64-bit integer dependency, strictly UB-free in C++",
        },
        {
          parameter: "Limitations",
          bruteForce: "Allocates a temporary buffer and relies on 64-bit types",
          optimized: "Pre-overflow boundary (`214748364` and `7`) requires careful reasoning for `INT_MIN`",
        },
      ],
      preferableReason:
        "Checking `res > INT_MAX / 10 || (res == INT_MAX / 10 && d > 7)` handles every edge case—including `INT_MIN`—in a single pass with `O(1)` space and pure 32-bit math.",
      tradeoffNote:
        "Interviewers frequently forbid 64-bit `long long` / `long` in `atoi` problems specifically to test whether you can write the 32-bit pre-overflow check safely.",
    },
    takeaways: {
      keyConcept:
        "Guard against 32-bit signed overflow BEFORE multiplying `res * 10 + d`, and never compute `+2147483648` in a signed 32-bit `int`.",
      algorithmicPattern: "Finite-State String Parsing + Pre-Overflow Guard",
      commonMistakes: [
        "Using a `while` loop instead of an `if` for the sign, which wrongly accepts `\"+-12\"` instead of returning `0`.",
        "Negating `INT_MIN` or accumulating `res = 2147483648` inside a 32-bit C++ `int` (signed integer overflow is undefined behavior).",
        "Using `trim()` / skipping spaces after the sign (e.g., `\"- 42\"` must return `0`, not `-42`).",
      ],
      edgeCases: [
        'Empty string `""` or whitespace-only `"   "`: returns `0`.',
        'Double sign `"+-12"` or leading words `"words 987"`: returns `0`.',
        'Exact boundaries `"-2147483648"` and `"2147483647"`, plus overflow `"91283472332"` -> `2147483647`.',
      ],
      interviewTips: [
        "Explicitly walk through how `d == 8` with `sign == -1` hits `d > 7` and returns `INT_MIN` cleanly without ever forming `+2147483648`.",
        "Confirm with the interviewer whether only `' '` counts as whitespace (standard `atoi` here checks `' '`).",
      ],
      relatedProblemIds: ["roman-to-integer"],
    },
  },

  {
    id: "count-number-of-substring",
    sequenceNumber: 141,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--substring-problems",
    topicTitle: "Substring Problems",
    title: "Count Number of Substrings",
    difficulty: "Unspecified",
    topicTags: ["Strings"],
    patternTags: [],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-number-of-substring",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s` consisting only of lowercase English letters from `'a'` to `'j'`, a non-empty contiguous substring is considered **valid** if **at most one** character occurs an odd number of times within it. Return the total number of valid substrings in `s`.",
      inputFormat:
        "A string `s` (`1 <= s.length <= 10^5`) containing only characters `'a'` through `'j'`.",
      outputFormat:
        "Return a 64-bit integer representing the count of non-empty contiguous substrings having at most one odd-frequency character.",
      constraints: [
        "1 <= s.length <= 10^5",
        "s consists only of lowercase English letters from 'a' to 'j'",
      ],
      examples: [
        {
          input: 's = "aba"',
          output: "4",
          explanation:
            'The valid substrings are "a", "b", "a" (each has 1 odd character) and "aba" (a appears twice, b once -> 1 odd character). Both "ab" and "ba" have 2 odd characters.',
        },
        {
          input: 's = "aabb"',
          output: "9",
          explanation:
            'Out of 4 * 5 / 2 = 10 non-empty substrings, only "ab" has two odd-frequency characters (a:1, b:1), leaving 9 valid substrings.',
        },
        {
          input: 's = "abca"',
          output: "4",
          explanation:
            'Only the four single-character substrings "a", "b", "c", "a" have at most one odd-frequency letter.',
        },
      ],
      starterSignatureNote:
        "C++: `long long countSubstrings(string s)` | Java: `public long countSubstrings(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Substrings Enumeration with Incremental Parity Tracking",
      intuition: {
        thinking:
          "How can we test every contiguous substring `s[i..j]` directly? Start at each left index `i`, advance right index `j`, and flip the parity (even/odd) of `s[j]` while counting how many letters currently have odd parity.",
        coreIdea:
          "Fix each starting index `i` from `0` to `n - 1` with an empty 10-element parity array and `oddCount = 0`. For each `j` from `i` to `n - 1`, toggle `parity[s[j] - 'a']`, adjust `oddCount` by `+1` or `-1`, and increment the total whenever `oddCount <= 1`.",
        whyItWorks:
          "Every non-empty substring `s[i..j]` is visited once, and incrementally toggling parity maintains the exact count of odd-frequency characters in `O(1)` per extension.",
      },
      visual: {
        title: 'All-Substrings Parity Trace on s = "aba"',
        caption: "Only substrings with oddCount <= 1 contribute to the final count of 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0: "a", "ab", "aba"',
              statusNote: 'oddCounts: 1 ("a"), 2 ("ab"), 1 ("aba")',
              cells: [
                { label: '"a" -> valid (1)', highlight: "success" },
                { label: '"ab" -> skip (2)', highlight: "error" },
                { label: '"aba" -> valid (1)', highlight: "success" },
              ],
            },
            {
              stepTitle: 'i = 1: "b", "ba"',
              statusNote: 'oddCounts: 1 ("b"), 2 ("ba")',
              cells: [
                { label: '"b" -> valid (1)', highlight: "success" },
                { label: '"ba" -> skip (2)', highlight: "error" },
              ],
            },
            {
              stepTitle: 'i = 2: "a"',
              statusNote: 'oddCount: 1 ("a") -> total = 4',
              cells: [
                { label: '"a" -> valid (1)', highlight: "success" },
                { label: "ans = 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "parity[10] Array", desc: "Tracks whether letters 'a'..'j' appear an odd (1) or even (0) number of times in s[i..j]." },
          { label: "oddCount", desc: "Running number of letters with parity == 1; substring is valid iff oddCount <= 1." },
        ],
        walkthroughSteps: [
          'From i = 0, "a" gives oddCount=1 (+1), "ab" gives oddCount=2 (skip), "aba" flips a back to even leaving b odd -> oddCount=1 (+1).',
          'From i = 1, "b" gives oddCount=1 (+1), "ba" gives oddCount=2 (skip).',
          'From i = 2, "a" gives oddCount=1 (+1), yielding total = 4.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize 64-bit `ans = 0`.",
          "For each start index `i` from `0` to `n - 1`: reset `parity[10] = {0}` and `oddCount = 0`.",
          "For each end index `j` from `i` to `n - 1`: toggle `parity[s[j] - 'a'] ^= 1`, increment `oddCount` if now `1` else decrement `oddCount`, and if `oddCount <= 1`, increment `ans`.",
          "Return `ans`.",
        ],
        pseudocode: `function countSubstringsBrute(s):
    ans = 0
    for i from 0 to length(s) - 1:
        parity = array of 10 zeros
        oddCount = 0
        for j from i to length(s) - 1:
            idx = s[j] - 'a'
            parity[idx] ^= 1
            oddCount += (1 if parity[idx] == 1 else -1)
            if oddCount <= 1:
                ans += 1
    return ans`,
      },
      code: {
        cpp: `#include <array>
#include <string>
using namespace std;

class Solution {
public:
    long long countSubstrings(string s) {
        long long ans = 0;
        int n = static_cast<int>(s.size());

        for (int i = 0; i < n; ++i) {
            array<int, 10> parity{};
            int oddCount = 0;
            for (int j = i; j < n; ++j) {
                int c = s[j] - 'a';
                parity[c] ^= 1;
                oddCount += (parity[c] == 1) ? 1 : -1;
                if (oddCount <= 1) {
                    ++ans;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public long countSubstrings(String s) {
        long ans = 0;
        int n = s.length();

        for (int i = 0; i < n; i++) {
            int[] parity = new int[10];
            int oddCount = 0;
            for (int j = i; j < n; j++) {
                int c = s.charAt(j) - 'a';
                parity[c] ^= 1;
                oddCount += (parity[c] == 1) ? 1 : -1;
                if (oddCount <= 1) {
                    ans++;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Return type must be 64-bit (`long long` / `long`) because `N = 10^5` yields up to `5 * 10^9` substrings, exceeding 32-bit `int`.",
          "With `N = 10^5`, the `N(N+1)/2` double loop performs ~`5 * 10^9` iterations and exceeds typical 1-second time limits.",
        ],
        equivalenceNote:
          "Both C++ (`std::array<int, 10>`) and Java (`int[10]`) maintain identical parity toggles and 64-bit counters.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Evaluates all `N(N + 1) / 2` substrings with `O(1)` incremental update per step; too slow for `N = 10^5`.",
        spaceExplanation: "Only a fixed 10-slot parity array and scalar counters.",
      },
    },
    optimized: {
      label: "10-Bit Prefix XOR Parity Mask + Frequency Table",
      intuition: {
        thinking:
          "Notice only the parity (even/odd) of the 10 letters `'a'..'j'` matters—not their actual counts! And the parity state of `s[l..r]` is simply `prefixMask[r+1] XOR prefixMask[l]`.",
        bruteForceBottleneck:
          "Restarting from every left index `i` repeats `O(N^2)` work even though substrings ending at `r` only depend on matching prefix parities.",
        coreIdea:
          "Represent the parity of `'a'..'j'` in `s[0..r]` using a 10-bit integer `mask` (`0..1023`). Maintain `freq[1024]` counting how often each prefix mask has occurred (starting with `freq[0] = 1`). At each character, flip `mask ^= (1 << (ch - 'a'))`, add `freq[mask]` (all-even substrings) plus `freq[mask ^ (1 << k)]` for `k = 0..9` (exactly-one-odd substrings), and increment `freq[mask]`.",
        eliminatedWork:
          "Collapses scanning `O(N)` previous start indices per character into `11` constant-time array lookups (`1` exact match + `10` single-bit flips).",
        techniqueUsed: "Prefix XOR Bitmask + Hash/Direct-Array Counting",
        whyItWorks:
          "`mask ^ prevMask` has bit `k` set to `1` iff `'a' + k` appears an odd number of times in the substring between them. Therefore, at most one odd character means `mask ^ prevMask` is either `0` (`prevMask == mask`) or `1 << k` (`prevMask == mask ^ (1 << k)`).",
        comparisonWithBruteForce:
          "Improves runtime from `O(N^2)` (~`5 * 10^9` steps) down to `O(10 * N) = O(N)` (~`10^6` array lookups) using a tiny 1024-element static array.",
      },
      visual: {
        title: 'Prefix Parity Bitmask Trace on s = "aba"',
        caption: "Bit 0 tracks 'a' parity, bit 1 tracks 'b' parity; freq[00]=1 before index 0.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Init (empty prefix)",
              statusNote: "mask = 00, freq[00] = 1",
              cells: [
                { label: "freq[00] = 1", highlight: "dim" },
                { label: "ans = 0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 0 ('a')",
              statusNote: "mask = 01; hits: freq[01](0) + freq[00](1) = +1",
              cells: [
                { label: "mask: 01", highlight: "accent" },
                { label: "ans = 1", highlight: "success" },
                { label: "freq[01]=1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 ('b')",
              statusNote: "mask = 11; hits: freq[11](0) + freq[10](0) + freq[01](1) = +1",
              cells: [
                { label: "mask: 11", highlight: "accent" },
                { label: "ans = 2", highlight: "success" },
                { label: "freq[11]=1", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2 ('a')",
              statusNote: "mask = 10; hits: freq[10](0) + freq[11](1) + freq[00](1) = +2",
              cells: [
                { label: "mask: 10", highlight: "accent" },
                { label: "ans = 4", highlight: "success" },
                { label: "freq[10]=1", highlight: "dim" },
              ],
            },
          ],
        },
        components: [
          { label: "10-Bit Parity Mask", desc: "Bit k is 1 iff letter ('a' + k) has odd count in the prefix." },
          { label: "freq[1024] Table", desc: "Direct-mapped array of 2^10 states avoiding hash-map overhead." },
        ],
        walkthroughSteps: [
          "Seed freq[0] = 1 for the empty prefix before index 0.",
          "At each character, flip bit (ch - 'a') in mask and query freq[mask] (0 odd) and all 10 single-bit flips freq[mask ^ (1 << k)] (1 odd).",
          'For "aba", mask transitions 00 -> 01 (+1) -> 11 (+1) -> 10 (+2), totaling 4 valid substrings.',
        ],
      },
      algorithm: {
        steps: [
          "Allocate a fixed array `freq[1024]` initialized to `0`, and set `freq[0] = 1`.",
          "Initialize `mask = 0` and 64-bit `ans = 0`.",
          "For each character `ch` in `s`: flip `mask ^= 1 << (ch - 'a')`; add `freq[mask]` to `ans`; for `k = 0..9`, add `freq[mask ^ (1 << k)]` to `ans`; then increment `freq[mask]`.",
          "Return `ans`.",
        ],
        pseudocode: `function countSubstrings(s):
    freq = array of 1024 zeros
    freq[0] = 1
    mask = 0
    ans = 0
    for ch in s:
        mask ^= (1 << (ch - 'a'))
        ans += freq[mask]
        for k from 0 to 9:
            ans += freq[mask ^ (1 << k)]
        freq[mask] += 1
    return ans`,
      },
      code: {
        cpp: `#include <array>
#include <string>
using namespace std;

class Solution {
public:
    long long countSubstrings(string s) {
        array<long long, 1024> freq{};
        freq[0] = 1; // Empty prefix has all-even parity

        int mask = 0;
        long long ans = 0;
        for (char ch : s) {
            mask ^= (1 << (ch - 'a'));
            // Substrings ending here with 0 odd letters
            ans += freq[mask];
            // Substrings ending here with exactly 1 odd letter ('a'..'j')
            for (int k = 0; k < 10; ++k) {
                ans += freq[mask ^ (1 << k)];
            }
            ++freq[mask];
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public long countSubstrings(String s) {
        long[] freq = new long[1024];
        freq[0] = 1; // Empty prefix has all-even parity

        int mask = 0;
        long ans = 0;
        for (int i = 0; i < s.length(); i++) {
            mask ^= (1 << (s.charAt(i) - 'a'));
            // Substrings ending here with 0 odd letters
            ans += freq[mask];
            // Substrings ending here with exactly 1 odd letter ('a'..'j')
            for (int k = 0; k < 10; k++) {
                ans += freq[mask ^ (1 << k)];
            }
            freq[mask]++;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Because only `'a'..'j'` (10 characters) appear, `2^10 = 1024` fits inside L1 cache as a plain array without needing a hash map.",
          "Querying `freq` BEFORE incrementing `freq[mask]` ensures we only count non-empty substrings ending at the current index.",
        ],
        equivalenceNote:
          "Both C++ (`array<long long, 1024>`) and Java (`long[1024]`) execute identical bitmask transitions and single-bit flip lookups.",
      },
      complexity: {
        time: "O(N * |Sigma|)",
        space: "O(2^|Sigma|)",
        timeExplanation:
          "With alphabet size `|Sigma| = 10` (`'a'..'j'`), each of `N` characters does 11 array lookups, yielding `O(10 * N) = O(N)` linear time.",
        spaceExplanation:
          "Uses a constant `2^10 = 1024`-entry integer array (`8 KB`), which is `O(1)` relative to `N`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Nested `O(N^2)` substring scan with parity array",
          optimized: "Prefix XOR 10-bit parity mask + 1024-entry frequency array",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2)` (TLE for `N = 10^5`)",
          optimized: "`O(10 * N) = O(N)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` (`10`-element array)",
          optimized: "`O(1)` (`1024`-element fixed array)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple nested loop with negligible memory",
          optimized: "Handles `N = 10^5` easily in a few milliseconds via cache-resident array",
        },
        {
          parameter: "Limitations",
          bruteForce: "Performs ~`5 * 10^9` operations when `N = 10^5`",
          optimized: "Space `2^|Sigma|` scales exponentially if the alphabet grew to 26+ letters (requiring a hash map instead of a flat array)",
        },
      ],
      preferableReason:
        "Prefix XOR bitmasking cuts runtime from quadratic `O(N^2)` down to linear `O(N)` while keeping memory constant at 1024 entries.",
      tradeoffNote:
        "Because `|Sigma| = 10`, `2^10 = 1024` fits cleanly in a static array; for a 26-letter alphabet (`2^26 = 67M`), a hash map storing only seen masks is preferred to bound space to `O(N)`.",
    },
    takeaways: {
      keyConcept:
        "Character frequency parity reduces substring odd/even checks to XOR differences of prefix bitmasks.",
      algorithmicPattern: "Prefix XOR Bitmask + Single-Bit Flip Lookup",
      commonMistakes: [
        "Using `int` instead of `long long` / `long` for `ans`, causing integer overflow on `N = 10^5`.",
        "Forgetting to seed `freq[0] = 1` for the empty prefix, which drops all valid prefixes starting at index 0.",
        "Incrementing `freq[mask]` before adding `freq[mask]` to `ans`, which wrongly counts empty substrings.",
      ],
      edgeCases: [
        'All identical letters (e.g. `"aaaa"`): every substring is valid, returning `N*(N+1)/2`.',
        '10 distinct letters `"abcdefghij"`: only length-1 substrings are valid, returning `10`.',
      ],
      interviewTips: [
        "Notice the constraint `'a' to 'j'` immediately—alphabet size 10 is the classic giveaway for a `2^10` bitmask state space.",
        "Explain clearly why `mask ^ prevMask` having popcount `<= 1` splits cleanly into `prevMask == mask` (0 odds) and `prevMask == mask ^ (1 << k)` (1 odd).",
      ],
      relatedProblemIds: [
        "sum-of-beauty-of-all-substrings",
        "longest-palindromic-substring",
      ],
    },
  },

  {
    id: "longest-palindromic-substring",
    sequenceNumber: 142,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--substring-problems",
    topicTitle: "Substring Problems",
    title: "Longest Palindromic Substring",
    difficulty: "Core",
    topicTags: ["Strings", "Dynamic Programming"],
    patternTags: ["Two Pointer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/longest-palindromic-substring",
      leetcodeUrl: "https://leetcode.com/problems/longest-palindromic-substring/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-palindromic-substring",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a string `s`, return the longest palindromic contiguous substring inside `s`. A palindrome reads the same forwards and backwards; if multiple palindromic substrings share the maximum length, returning any one of them is valid.",
      inputFormat:
        "A string `s` (`1 <= s.length <= 1000`) consisting of uppercase/lowercase English letters and digits.",
      outputFormat:
        "Return the longest contiguous palindromic substring in `s`.",
      constraints: [
        "1 <= s.length <= 1000",
        "s consists of only English letters (lowercase and uppercase) and digits",
      ],
      examples: [
        {
          input: 's = "babad"',
          output: '"bab"',
          explanation: 'Both "bab" and "aba" have length 3; returning "bab" is valid.',
        },
        {
          input: 's = "cbbd"',
          output: '"bb"',
          explanation: 'The longest palindrome is "bb" of length 2.',
        },
        {
          input: 's = "a12321b"',
          output: '"12321"',
          explanation: 'Digits "12321" form the longest symmetric substring of length 5.',
        },
      ],
      starterSignatureNote:
        "C++: `string longestPalindrome(string s)` | Java: `public String longestPalindrome(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Substrings Enumeration + Two-Pointer Verification",
      intuition: {
        thinking:
          "How can we be certain we do not miss any palindrome? Simply check every substring `s[i..j]` directly from both ends inward and remember the longest match.",
        coreIdea:
          "Iterate over every pair `(i, j)` with `0 <= i <= j < n`. Whenever `j - i + 1 > bestLen`, run a two-pointer palindrome check on `s[i..j]` and update `(bestStart, bestLen)` if it matches.",
        whyItWorks:
          "Every substring of `s` corresponds to a unique `(i, j)` pair, and verifying symmetry from `i` and `j` inward accurately identifies every palindrome.",
      },
      visual: {
        title: 'All-Substrings Check Trace on s = "babad"',
        caption: "Pruning checks shorter than bestLen avoids some work, yet cubic O(N^3) remains.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0: check "b", "ba", "bab"',
              statusNote: '"bab" is a palindrome -> best = "bab" (len 3)',
              cells: [
                { label: '"b" (len 1)', highlight: "dim" },
                { label: '"bab" (len 3)', highlight: "success" },
              ],
            },
            {
              stepTitle: 'i = 0: check "baba", "babad"',
              statusNote: 'both fail s[l] == s[r]',
              cells: [
                { label: '"baba" -> no', highlight: "error" },
                { label: '"babad" -> no', highlight: "error" },
              ],
            },
            {
              stepTitle: 'i = 1..4: only len > 3 checked',
              statusNote: '"aba" has len 3 (not > 3), "abad" fails -> return "bab"',
              cells: [
                { label: 'best: "bab"', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Substring Generator (i, j)", desc: "Iterates over O(N^2) endpoint pairs." },
          { label: "isPalindrome(i, j)", desc: "Takes O(N) time per candidate pair to compare inward from ends." },
        ],
        walkthroughSteps: [
          'At i = 0, substring "b" sets bestLen = 1, then "bab" passes isPalindrome and sets best = "bab" (len 3).',
          'Longer prefixes "baba" and "babad" fail endpoint comparisons.',
          'Subsequent starts i = 1..4 find no palindrome strictly longer than 3, returning "bab".',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `bestStart = 0` and `bestLen = 1`.",
          "Loop `i` from `0` to `n - 1` and `j` from `i` to `n - 1`.",
          "If `j - i + 1 > bestLen` and `isPalindrome(s, i, j)` is true, set `bestStart = i` and `bestLen = j - i + 1`.",
          "Return `s[bestStart .. bestStart + bestLen - 1]`.",
        ],
        pseudocode: `function longestPalindromeBrute(s):
    bestStart = 0, bestLen = 1
    for i from 0 to n - 1:
        for j from i to n - 1:
            if j - i + 1 > bestLen and isPal(s, i, j):
                bestStart = i
                bestLen = j - i + 1
    return substring(s, bestStart, bestStart + bestLen)`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    static bool isPal(const string& s, int l, int r) {
        while (l < r) {
            if (s[l++] != s[r--]) return false;
        }
        return true;
    }

public:
    string longestPalindrome(string s) {
        int n = static_cast<int>(s.size());
        int bestStart = 0, bestLen = 1;

        for (int i = 0; i < n; ++i) {
            for (int j = i; j < n; ++j) {
                if (j - i + 1 > bestLen && isPal(s, i, j)) {
                    bestStart = i;
                    bestLen = j - i + 1;
                }
            }
        }
        return s.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isPal(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l++) != s.charAt(r--)) return false;
        }
        return true;
    }

    public String longestPalindrome(String s) {
        int n = s.length();
        int bestStart = 0, bestLen = 1;

        for (int i = 0; i < n; i++) {
            for (int j = i; j < n; j++) {
                if (j - i + 1 > bestLen && isPal(s, i, j)) {
                    bestStart = i;
                    bestLen = j - i + 1;
                }
            }
        }
        return s.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "Checking `j - i + 1 > bestLen` before `isPal` avoids checking candidates that cannot beat the best length found so far.",
          "Even with that pruning, inputs with many mismatches or near-palindromes still execute `O(N^3)` character comparisons in the worst case.",
        ],
        equivalenceNote:
          "Both C++ (`s.substr(bestStart, bestLen)`) and Java (`s.substring(bestStart, bestStart + bestLen)`) test identical pairs and return the first longest match.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(1)",
        timeExplanation:
          "There are `O(N^2)` pairs `(i, j)`, and `isPal` takes up to `O(N)` time per pair, giving `O(N^3)` worst-case runtime (e.g., `\"aaaa...a\"`).",
        spaceExplanation: "Only index scalars `(i, j, l, r, bestStart, bestLen)` are stored.",
      },
    },
    optimized: {
      label: "Expand Around Every Center (Odd & Even Centers)",
      intuition: {
        thinking:
          "Instead of testing endpoints `(i, j)` independently and re-verifying the interior every time, start from the middle and expand outward: every larger palindrome wraps a smaller palindrome at the same center!",
        bruteForceBottleneck:
          "Re-checks inner characters repeatedly across overlapping substrings (`s[1..3]` inside `s[0..4]`), inflating runtime to `O(N^3)`.",
        coreIdea:
          "Treat each of the `2N - 1` possible centers—every single character `(i, i)` for odd lengths and every adjacent pair `(i, i + 1)` for even lengths—as an expansion seed. Expand `l--, r++` while `s[l] == s[r]`, and record the widest range found.",
        eliminatedWork:
          "Eliminates the redundant inner palindrome verification loop by growing each candidate monotonically from its center.",
        techniqueUsed: "Two-Pointer Center Expansion",
        whyItWorks:
          "Every palindrome of length `>= 1` has a unique center (`(i, i)` if odd, `(i, i + 1)` if even). Expanding outward one symmetric pair at a time explores all maximal palindromes around every center in `O(N)` per center.",
        comparisonWithBruteForce:
          "Drops worst-case time complexity by a factor of `N`—from `O(N^3)` (~`10^9` ops) to `O(N^2)` (~`5 * 10^5` ops for `N = 1000`)—while preserving `O(1)` auxiliary space (beating `O(N^2)` DP table memory too).",
      },
      visual: {
        title: 'Center Expansion Trace on s = "babad"',
        caption: "Center i = 1 ('a') expands outward to match 'b' at idx 0 and 'b' at idx 2 -> \"bab\".",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "b", address: "l = 0", highlight: "success" },
            { index: "1", value: "a", address: "center", highlight: "warn" },
            { index: "2", value: "b", address: "r = 2", highlight: "success" },
            { index: "3", value: "a", address: "mismatch", highlight: "dim" },
            { index: "4", value: "d", highlight: "dim" },
          ],
          pointers: [
            { label: "l", cellIndex: 0, color: "accent" },
            { label: "center", cellIndex: 1, color: "warn" },
            { label: "r", cellIndex: 2, color: "accent" },
          ],
          bracket: { from: 0, to: 2, label: 'Expanded -> "bab" (len 3)' },
        },
        components: [
          { label: "Odd Seed (i, i)", desc: "Grows odd-length palindromes centered on a single character." },
          { label: "Even Seed (i, i + 1)", desc: "Grows even-length palindromes centered between adjacent characters." },
        ],
        walkthroughSteps: [
          'Center i = 0 ("b") expands only to "b" (len 1); gap (0, 1) mismatches.',
          'Center i = 1 ("a") matches s[0] == s[2] == "b" and stops at l = -1, recording "bab" (len 3).',
          'Center i = 2 ("b") matches "aba" (len 3, not > bestLen), so "bab" remains the answer.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `bestStart = 0` and `bestLen = 1`.",
          "Define helper `expand(s, l, r)` that loops while `l >= 0 && r < n && s[l] == s[r]`, decrementing `l` and incrementing `r`, then checks if `(r - l - 1) > bestLen` to update `bestStart = l + 1` and `bestLen = r - l - 1`.",
          "For every `i` from `0` to `n - 1`: call `expand(s, i, i)` (odd) and `expand(s, i, i + 1)` (even).",
          "Return `s[bestStart .. bestStart + bestLen - 1]`.",
        ],
        pseudocode: `function longestPalindrome(s):
    bestStart = 0, bestLen = 1
    function expand(l, r):
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > bestLen:
            bestLen = r - l - 1
            bestStart = l + 1
    for i from 0 to n - 1:
        expand(i, i)
        expand(i, i + 1)
    return substring(s, bestStart, bestStart + bestLen)`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
private:
    static void expand(const string& s, int l, int r, int& bestStart, int& bestLen) {
        int n = static_cast<int>(s.size());
        while (l >= 0 && r < n && s[l] == s[r]) {
            --l;
            ++r;
        }
        // After the loop exits, valid palindrome spans [l + 1 .. r - 1]
        int len = r - l - 1;
        if (len > bestLen) {
            bestLen = len;
            bestStart = l + 1;
        }
    }

public:
    string longestPalindrome(string s) {
        int n = static_cast<int>(s.size());
        if (n <= 1) return s;

        int bestStart = 0, bestLen = 1;
        for (int i = 0; i < n; ++i) {
            expand(s, i, i, bestStart, bestLen);     // Odd-length center
            expand(s, i, i + 1, bestStart, bestLen); // Even-length center
        }
        return s.substr(bestStart, bestLen);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static int[] expand(String s, int l, int r) {
        int n = s.length();
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        // Returns {start, length} of the maximal palindrome around this center
        return new int[]{l + 1, r - l - 1};
    }

    public String longestPalindrome(String s) {
        int n = s.length();
        if (n <= 1) return s;

        int bestStart = 0, bestLen = 1;
        for (int i = 0; i < n; i++) {
            int[] odd = expand(s, i, i);
            if (odd[1] > bestLen) {
                bestStart = odd[0];
                bestLen = odd[1];
            }
            int[] even = expand(s, i, i + 1);
            if (even[1] > bestLen) {
                bestStart = even[0];
                bestLen = even[1];
            }
        }
        return s.substring(bestStart, bestStart + bestLen);
    }
}`,
        lineByLineNotes: [
          "When the `while` loop terminates, `l` and `r` have moved one step past the matching boundary, so the valid span is `[l + 1 .. r - 1]` with length `(r - 1) - (l + 1) + 1 = r - l - 1`.",
          "Calling both `(i, i)` and `(i, i + 1)` handles odd centers (`\"bab\"`) and even centers (`\"bb\"`) uniformly.",
        ],
        equivalenceNote:
          "Both C++ and Java expand around identical `(i, i)` and `(i, i + 1)` centers and update `(bestStart, bestLen)` only on strictly larger length.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "There are `2N - 1` centers and each expands at most `N / 2` steps, bounding worst-case operations to `O(N^2)` (and `O(N)` on random strings with rare matches).",
        spaceExplanation:
          "Tracks only `(bestStart, bestLen)` and loop pointers in `O(1)` auxiliary space (unlike `O(N^2)` DP).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Check all `O(N^2)` substrings with inward palindrome check",
          optimized: "Expand outward around all `2N - 1` odd and even centers",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^3)`",
          optimized: "`O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(1)`",
        },
        {
          parameter: "Advantages",
          bruteForce: "Straightforward nested loop over `(i, j)`",
          optimized: "Passes `N = 1000` rapidly with zero `O(N^2)` DP table memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails time limit for `N = 1000` on repetitive inputs like `'aaaa...a'`",
          optimized: "Still `O(N^2)` worst case; Manacher's algorithm is required if `N >= 10^5` (`O(N)` time, `O(N)` space)",
        },
      ],
      preferableReason:
        "Center expansion reduces worst-case runtime from `O(N^3)` to `O(N^2)` while keeping auxiliary memory at `O(1)`—strictly better space than `O(N^2)` DP.",
      tradeoffNote:
        "For `N <= 1000`, `O(N^2)` two-pointer center expansion with `O(1)` space is the standard interview-optimal solution; mention Manacher's `O(N)` algorithm if asked how to scale to `N = 10^5`.",
    },
    takeaways: {
      keyConcept:
        "Growing palindromes outward from all `2N - 1` centers shares symmetric prefixes automatically without an `O(N^2)` DP table.",
      algorithmicPattern: "Expand-Around-Center Two Pointers",
      commonMistakes: [
        "Testing only odd centers `(i, i)` and missing even-length palindromes like `\"bb\"` in `\"cbbd\"`.",
        "Computing substring length as `r - l + 1` instead of `r - l - 1` after the `while` loop overshoots by 1 on each end.",
      ],
      edgeCases: [
        'Single character `"a"`: returns `"a"`.',
        'All distinct characters `"abcd"`: returns length-1 string `"a"`.',
        'Even-only longest palindrome `"cbbd"` or `"abba"`: caught by `(i, i + 1)`.',
      ],
      interviewTips: [
        "Explicitly mention why `r - l - 1` and `l + 1` hold after the `while` loop exits—this prevents off-by-one slips on the whiteboard.",
        "Compare `O(N^2)` time / `O(1)` space (center expansion) against `O(N^2)` time / `O(N^2)` space (bottom-up DP) and `O(N)` Manacher's algorithm.",
      ],
      relatedProblemIds: [
        "sum-of-beauty-of-all-substrings",
        "count-number-of-substring",
      ],
    },
  },

  {
    id: "sum-of-beauty-of-all-substrings",
    sequenceNumber: 143,
    moduleOrder: 6,
    moduleSlug: "strings-basic-and-medium",
    moduleTitle: "Strings (Basic and Medium)",
    topicId: "strings-basic-and-medium--substring-problems",
    topicTitle: "Substring Problems",
    title: "Sum of Beauty of All Substrings",
    difficulty: "Core",
    topicTags: ["Strings", "Hashing"],
    patternTags: ["Frequency Counting"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sum-of-beauty-of-all-substrings",
      leetcodeUrl: "https://leetcode.com/problems/sum-of-beauty-of-all-substrings/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "The **beauty** of a string is defined as `maxFreq - minFreq`, where `maxFreq` and `minFreq` are the highest and lowest character frequencies among characters that appear **at least once** in the string. Given a lowercase string `s`, return the sum of beauty values over all contiguous substrings of `s`.",
      inputFormat:
        "A string `s` (`1 <= s.length <= 500`) consisting solely of lowercase English letters `'a'` to `'z'`.",
      outputFormat:
        "Return an integer denoting the sum of beauty values of all non-empty substrings of `s`.",
      constraints: [
        "1 <= s.length <= 500",
        "s consists only of lowercase English letters ('a' to 'z')",
      ],
      examples: [
        {
          input: 's = "xyx"',
          output: "1",
          explanation:
            'Only "xyx" (x:2, y:1 -> beauty 2 - 1 = 1) has non-zero beauty; all other substrings ("x", "y", "xy", "yx") have beauty 0. Sum = 1.',
        },
        {
          input: 's = "aabcbaa"',
          output: "17",
          explanation:
            "Summing (maxFreq - minFreq) over every substring of length >= 3 gives 17.",
        },
        {
          input: 's = "zzzz"',
          output: "0",
          explanation:
            "Every substring contains only 'z', so maxFreq == minFreq for all substrings and total beauty is 0.",
        },
      ],
      starterSignatureNote:
        "C++: `int beautySum(string s)` | Java: `public int beautySum(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Substring Fresh 26-Letter Frequency Scan",
      intuition: {
        thinking:
          "How does the definition translate directly into code? Generate every substring `s[i..j]`, count its character frequencies from scratch, and add `maxFreq - minFreq`.",
        coreIdea:
          "Loop over all pairs `(i, j)` with `0 <= i <= j < n`. For each substring `s[i..j]`, allocate a fresh `freq[26]` array, scan `k` from `i` to `j` to populate counts, then scan the 26 entries for `maxFreq` and non-zero `minFreq`.",
        whyItWorks:
          "Every substring has its frequencies computed independently and accurately, guaranteeing exact beauty summation.",
      },
      visual: {
        title: 'Fresh Substring Frequency Trace on s = "xyx"',
        caption: "Only substrings of length >= 2 can have distinct non-zero min and max counts.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'Length-1: "x", "y", "x"',
              statusNote: "single letter -> maxF = 1, minF = 1 -> beauty = 0",
              cells: [
                { label: '"x": 0', highlight: "dim" },
                { label: '"y": 0', highlight: "dim" },
                { label: '"x": 0', highlight: "dim" },
              ],
            },
            {
              stepTitle: 'Length-2: "xy", "yx"',
              statusNote: "x:1, y:1 -> maxF - minF = 1 - 1 = 0",
              cells: [
                { label: '"xy": 0', highlight: "dim" },
                { label: '"yx": 0', highlight: "dim" },
              ],
            },
            {
              stepTitle: 'Length-3: "xyx"',
              statusNote: "scan [0..2]: x:2, y:1 -> beauty = 2 - 1 = 1",
              cells: [
                { label: "x:2, y:1", highlight: "accent" },
                { label: "beauty = 1", highlight: "success" },
                { label: "sum = 1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Triple Loop (i, j, k)", desc: "Rebuilds frequency counts from index i to j for each substring." },
          { label: "Zero Filter", desc: "Ignores absent letters (freq[c] == 0) when computing minFreq." },
        ],
        walkthroughSteps: [
          'Evaluate all three length-1 substrings ("x", "y", "x") -> each gives beauty 0.',
          'Evaluate length-2 substrings ("xy", "yx") -> counts are 1 and 1 -> beauty 0.',
          'Evaluate "xyx" by scanning indices 0..2 -> x:2, y:1 -> beauty = 1 -> total = 1.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `total = 0`.",
          "For `i = 0 .. n - 1` and `j = i .. n - 1`: zero out `freq[26]`, then scan `k = i .. j` incrementing `freq[s[k] - 'a']`.",
          "Find `maxF = max(freq[c])` and `minF = min(freq[c] for freq[c] > 0)`, and add `maxF - minF` to `total`.",
          "Return `total`.",
        ],
        pseudocode: `function beautySumBrute(s):
    total = 0
    for i from 0 to n - 1:
        for j from i to n - 1:
            freq = array of 26 zeros
            for k from i to j:
                freq[s[k] - 'a'] += 1
            maxF = 0, minF = INF
            for c from 0 to 25:
                if freq[c] > 0:
                    maxF = max(maxF, freq[c])
                    minF = min(minF, freq[c])
            total += maxF - minF
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <climits>
#include <string>
using namespace std;

class Solution {
public:
    int beautySum(string s) {
        int n = static_cast<int>(s.size());
        int total = 0;

        for (int i = 0; i < n; ++i) {
            for (int j = i; j < n; ++j) {
                array<int, 26> freq{};
                for (int k = i; k <= j; ++k) {
                    ++freq[s[k] - 'a'];
                }
                int maxF = 0, minF = INT_MAX;
                for (int c = 0; c < 26; ++c) {
                    if (freq[c] > 0) {
                        maxF = max(maxF, freq[c]);
                        minF = min(minF, freq[c]);
                    }
                }
                total += (maxF - minF);
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int beautySum(String s) {
        int n = s.length();
        int total = 0;

        for (int i = 0; i < n; i++) {
            for (int j = i; j < n; j++) {
                int[] freq = new int[26];
                for (int k = i; k <= j; k++) {
                    freq[s.charAt(k) - 'a']++;
                }
                int maxF = 0, minF = Integer.MAX_VALUE;
                for (int c = 0; c < 26; c++) {
                    if (freq[c] > 0) {
                        maxF = Math.max(maxF, freq[c]);
                        minF = Math.min(minF, freq[c]);
                    }
                }
                total += (maxF - minF);
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Re-scanning `k` from `i` to `j` for each `(i, j)` causes `O(N^3)` operations (~20 million inner steps at `N = 500`).",
          "Always guard `if (freq[c] > 0)` before updating `minF`, otherwise absent letters would make `minF = 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical triple nested loops and 26-bucket min/max scans.",
      },
      complexity: {
        time: "O(N^3)",
        space: "O(1)",
        timeExplanation:
          "Sums `j - i + 1` over all `N(N+1)/2` pairs, taking `N(N+1)(N+2)/6 = O(N^3)` operations plus `26 * N^2` bucket checks.",
        spaceExplanation: "Only a fixed 26-element frequency array is allocated.",
      },
    },
    optimized: {
      label: "Incremental Frequency Extension per Start Index",
      intuition: {
        thinking:
          "Substrings `s[i..j-1]` and `s[i..j]` differ by only one added character `s[j]`. Why throw away the 26-letter frequency table and rebuild it from scratch for `j`?",
        bruteForceBottleneck:
          "Re-scans the prefix `s[i..j]` on every right-endpoint increment, wasting `O(N^3)` time.",
        coreIdea:
          "Fix start index `i` and allocate one `freq[26]` array. Advance `j` from `i` to `n - 1`, increment `freq[s[j] - 'a']` in `O(1)`, and scan the 26 counts for `maxF` and non-zero `minF` to accumulate `maxF - minF`.",
        eliminatedWork:
          "Removes the entire innermost `k = i..j` loop, saving a full factor of `N`.",
        techniqueUsed: "Sliding Right-Endpoint Frequency Reuse",
        whyItWorks:
          "When `j` moves to `j + 1`, the frequency table for `s[i..j+1]` is identical to `s[i..j]` except `freq[s[j+1] - 'a']` increases by 1; scanning just 26 fixed buckets takes constant time per substring.",
        comparisonWithBruteForce:
          "Cuts time from `O(N^3)` down to `O(26 * N^2)` (~3 million operations for `N = 500`), keeping auxiliary space at `O(1)` (26 integers).",
      },
      visual: {
        title: 'Incremental Frequency Table Trace on s = "xyx"',
        caption: "From i = 0, freq[26] updates in O(1) per right extension j = 0, 1, 2.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'i = 0, j = 0 ("x")',
              statusNote: "increment x -> {x:1} -> 1 - 1 = 0",
              cells: [
                { label: "x:1", highlight: "accent" },
                { label: "beauty=0", highlight: "dim" },
              ],
            },
            {
              stepTitle: 'i = 0, j = 1 ("xy")',
              statusNote: "reuse table, increment y -> {x:1, y:1} -> 1 - 1 = 0",
              cells: [
                { label: "x:1, y:1", highlight: "accent" },
                { label: "beauty=0", highlight: "dim" },
              ],
            },
            {
              stepTitle: 'i = 0, j = 2 ("xyx")',
              statusNote: "reuse table, increment x -> {x:2, y:1} -> 2 - 1 = 1",
              cells: [
                { label: "x:2, y:1", highlight: "success" },
                { label: "beauty=1", highlight: "success" },
              ],
            },
            {
              stepTitle: 'i = 1..2 ("y", "yx", "x")',
              statusNote: "all remaining substrings give beauty 0 -> total = 1",
              cells: [
                { label: "total = 1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Incremental freq[26]", desc: "Updated in O(1) as right endpoint j advances for a fixed left endpoint i." },
          { label: "26-Bucket Min/Max", desc: "Computes maxF - minF over active non-zero letters in O(26) = O(1) time." },
        ],
        walkthroughSteps: [
          'Fix i = 0 with freq = {0}; advancing j = 0, 1, 2 updates counts incrementally to {x:1}, {x:1,y:1}, {x:2,y:1}.',
          'At j = 2, maxF = 2 and minF = 1, adding beauty 1 to total.',
          'Remaining starts i = 1 and i = 2 yield 0 beauty each, returning 1.',
        ],
      },
      algorithm: {
        steps: [
          "Initialize `total = 0`.",
          "For `i = 0 .. n - 1`: reset `freq[26] = {0}`.",
          "For `j = i .. n - 1`: increment `freq[s[j] - 'a']`, scan `c = 0..25` for `maxF` and non-zero `minF`, and add `maxF - minF` to `total`.",
          "Return `total`.",
        ],
        pseudocode: `function beautySum(s):
    total = 0
    for i from 0 to n - 1:
        freq = array of 26 zeros
        for j from i to n - 1:
            freq[s[j] - 'a'] += 1
            maxF = 0, minF = INF
            for c from 0 to 25:
                if freq[c] > 0:
                    maxF = max(maxF, freq[c])
                    minF = min(minF, freq[c])
            total += maxF - minF
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <array>
#include <climits>
#include <string>
using namespace std;

class Solution {
public:
    int beautySum(string s) {
        int n = static_cast<int>(s.size());
        int total = 0;

        for (int i = 0; i < n; ++i) {
            array<int, 26> freq{};
            for (int j = i; j < n; ++j) {
                ++freq[s[j] - 'a'];
                int maxF = 0, minF = INT_MAX;
                // Only 26 fixed buckets: scan non-zero frequencies in O(1)
                for (int c = 0; c < 26; ++c) {
                    if (freq[c] > 0) {
                        maxF = max(maxF, freq[c]);
                        minF = min(minF, freq[c]);
                    }
                }
                total += (maxF - minF);
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int beautySum(String s) {
        int n = s.length();
        int total = 0;

        for (int i = 0; i < n; i++) {
            int[] freq = new int[26];
            for (int j = i; j < n; j++) {
                freq[s.charAt(j) - 'a']++;
                int maxF = 0, minF = Integer.MAX_VALUE;
                // Only 26 fixed buckets: scan non-zero frequencies in O(1)
                for (int c = 0; c < 26; c++) {
                    if (freq[c] > 0) {
                        maxF = Math.max(maxF, freq[c]);
                        minF = Math.min(minF, freq[c]);
                    }
                }
                total += (maxF - minF);
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Reusing `freq[26]` across increasing `j` eliminates the innermost substring scan completely.",
          "Because any substring of length `<= 2` always has `maxF == minF == 1` (or `2 == 2`), beauty is always `0` there—optional optimization: skip scanning `freq` if `j - i < 2`.",
        ],
        equivalenceNote:
          "Both C++ and Java compute identical 26-letter frequency increments and sum `maxF - minF` identically.",
      },
      complexity: {
        time: "O(26 * N^2)",
        space: "O(1)",
        timeExplanation:
          "Loops over `N(N + 1) / 2` `(i, j)` pairs and scans a constant `26`-element array per pair, giving `O(N^2)` asymptotic time.",
        spaceExplanation: "Maintains only one stack/small fixed 26-entry array (`O(1)` space).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Rebuild `freq[26]` from scratch for every `(i, j)`",
          optimized: "Incrementally update `freq[26]` as `j` extends from `i`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^3)`",
          optimized: "`O(26 * N^2) = O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` (`26`-element array)",
          optimized: "`O(1)` (`26`-element array)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Stateless per `(i, j)` pair",
          optimized: "Order-of-magnitude faster (`N`x speedup) with zero extra memory",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow for `N = 500` on strict time limits",
          optimized: "26x constant factor per `(i, j)`; can be pruned for lengths `< 3`",
        },
      ],
      preferableReason:
        "Incremental frequency extension drops the complexity by an entire factor of `N` (`O(N^3) -> O(N^2)`) with zero additional memory.",
      tradeoffNote:
        "Because `N <= 500`, `26 * N^2 / 2 ~= 3.25 * 10^6` simple array reads runs in a few milliseconds; keeping a balanced tree/heap to avoid the 26-element scan would actually carry a higher constant factor.",
    },
    takeaways: {
      keyConcept:
        "Extending a fixed-start substring `s[i..j]` by one character lets you update a 26-letter histogram in `O(1)` instead of `O(N)`.",
      algorithmicPattern: "Incremental Histogram Over Expanding Substrings",
      commonMistakes: [
        "Setting `minF = 0` or including `freq[c] == 0` in `minF`, which wrongly computes `maxF - 0` for every substring.",
        "Allocating `new HashMap<>()` inside the inner loop instead of a fixed `int[26]` array.",
      ],
      edgeCases: [
        'Single character `"a"` or uniform string `"zzzz"`: `maxF == minF` everywhere, returning `0`.',
        'All distinct characters `"abcde"`: every letter frequency is `1`, returning `0`.',
      ],
      interviewTips: [
        "Note why `j - i < 2` (length 1 or 2 substrings) can never have `maxF > minF`: counts can only be `(1)`, `(1,1)`, or `(2)`, all giving beauty 0!",
        "Explain why scanning a 26-element array in L1 cache beats maintaining a heap or `TreeMap` for `|Sigma| = 26`.",
      ],
      relatedProblemIds: [
        "count-number-of-substring",
        "longest-palindromic-substring",
      ],
    },
  },

  {
    id: "pow(x,n)",
    sequenceNumber: 144,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--implementation-problems",
    topicTitle: "Implementation Problems",
    title: "Pow(x,n)",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Mathematics"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/pow(x,n)",
      leetcodeUrl: "https://leetcode.com/problems/powx-n/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Implement `myPow(x, n)` to compute `x^n` (`x` raised to the signed 32-bit integer power `n`). Handle positive, zero, and negative exponents accurately—including the extreme edge case `n = -2^31` (`INT_MIN`).",
      inputFormat:
        "A floating-point base `x` (`-100.0 <= x <= 100.0`) and a signed 32-bit integer exponent `n` (`-2^31 <= n <= 2^31 - 1`).",
      outputFormat:
        "Return a `double` equal to `x^n` (guaranteed within `[-10^4, 10^4]`).",
      constraints: [
        "-100.0 <= x <= 100.0",
        "-2^31 <= n <= 2^31 - 1",
        "-10^4 <= x^n <= 10^4",
        "Either x is not zero or n > 0",
      ],
      examples: [
        {
          input: "x = 2.0000, n = 10",
          output: "1024.0000",
          explanation: "2^10 = 1024.0.",
        },
        {
          input: "x = 2.0000, n = -2",
          output: "0.2500",
          explanation: "2^(-2) = (1 / 2)^2 = 1 / 4 = 0.25.",
        },
        {
          input: "x = 2.5000, n = 2",
          output: "6.2500",
          explanation: "2.5 * 2.5 = 6.25.",
        },
      ],
      starterSignatureNote:
        "C++: `double myPow(double x, int n)` | Java: `public double myPow(double x, int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Repeated Multiplication (64-Bit Exponent)",
      intuition: {
        thinking:
          "By definition, `x^n` multiplies `x` by itself `n` times when `n > 0`, and multiplies `1/x` by itself `|n|` times when `n < 0`.",
        coreIdea:
          "Promote `n` to a 64-bit integer `N = n` first so negating `INT_MIN` (`-2147483648`) does not overflow 32-bit signed `int`. If `N < 0`, replace `x = 1.0 / x` and `N = -N`. Then multiply `ans` by `x` exactly `N` times.",
        whyItWorks:
          "Repeated multiplication directly evaluates `x * x * ... * x` (`N` factors), and converting negative exponents via `x^(-N) = (1/x)^N` reduces both signs to a single loop.",
      },
      visual: {
        title: "Linear Multiplication Trace for x = 2.0, n = 10",
        caption: "Requires 10 sequential multiplications for n = 10 (and 2^31 steps when |n| = 2^31).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 0 (init)",
              statusNote: "N = 10 >= 0, ans = 1.0",
              cells: [
                { label: "ans = 1.0", highlight: "dim" },
                { label: "steps left: 10", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Steps 1..5",
              statusNote: "multiply by 2.0 five times -> 2, 4, 8, 16, 32",
              cells: [
                { label: "ans = 32.0", highlight: "accent" },
                { label: "steps left: 5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Steps 6..10",
              statusNote: "multiply by 2.0 five more times -> 64, 128, 256, 512, 1024",
              cells: [
                { label: "ans = 1024.0", highlight: "success" },
                { label: "done", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "64-Bit Exponent N", desc: "Prevents signed 32-bit overflow when negating n = -2147483648." },
          { label: "Sequential Loop", desc: "Performs |N| multiplications one factor at a time." },
        ],
        walkthroughSteps: [
          "Copy n = 10 into 64-bit integer N = 10 and initialize ans = 1.0.",
          "Multiply ans by 2.0 across iterations 1..5 to reach 32.0.",
          "Multiply ans by 2.0 across iterations 6..10 to obtain 1024.0.",
        ],
      },
      algorithm: {
        steps: [
          "Promote `N = static_cast<long long>(n)` (or `long N = n`).",
          "If `N < 0`, set `x = 1.0 / x` and `N = -N`.",
          "Initialize `ans = 1.0` and loop `i` from `0` to `N - 1`, multiplying `ans *= x`.",
          "Return `ans`.",
        ],
        pseudocode: `function myPowBrute(x, n):
    N = int64(n)
    if N < 0:
        x = 1.0 / x
        N = -N
    ans = 1.0
    for i from 0 to N - 1:
        ans = ans * x
    return ans`,
      },
      code: {
        cpp: `class Solution {
public:
    double myPow(double x, int n) {
        // Promote to 64-bit before negation so n == INT_MIN (-2^31) cannot overflow
        long long N = n;
        if (N < 0) {
            x = 1.0 / x;
            N = -N;
        }
        double ans = 1.0;
        for (long long i = 0; i < N; ++i) {
            ans *= x;
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public double myPow(double x, int n) {
        // Promote to 64-bit before negation so n == Integer.MIN_VALUE (-2^31) cannot overflow
        long N = n;
        if (N < 0) {
            x = 1.0 / x;
            N = -N;
        }
        double ans = 1.0;
        for (long i = 0; i < N; i++) {
            ans *= x;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Negating `INT_MIN` (`-2147483648`) inside a 32-bit `int` overflows silently in Java and triggers undefined behavior in C++; promoting to 64-bit `N` first prevents this bug.",
          "A linear loop requires up to `2^31` iterations (~2.1 billion steps), timing out on large exponents.",
        ],
        equivalenceNote:
          "Both C++ (`long long N = n`) and Java (`long N = n`) safely handle negative `INT_MIN` conversion and run the identical linear multiplication loop.",
      },
      complexity: {
        time: "O(|N|)",
        space: "O(1)",
        timeExplanation: "Executes `|N|` multiplications—up to `2^31` iterations when `n = -2^31`, causing TLE.",
        spaceExplanation: "Uses only scalar variables `N`, `ans`, and `i`.",
      },
    },
    optimized: {
      label: "Recursive Binary Exponentiation (Divide & Conquer)",
      intuition: {
        thinking:
          "Instead of multiplying by `x` one step at a time, note that `x^10 = (x^5)^2` and `x^5 = x * (x^2)^2`—halving the exponent at every recursive step!",
        bruteForceBottleneck:
          "Performs `O(|N|)` sequential multiplications, taking over `2 * 10^9` steps when `|n|` approaches `2^31`.",
        coreIdea:
          "Promote `N = n` to 64-bit (`long long` / `long`); if `N < 0`, invert `x = 1.0 / x` and negate `N = -N`. Define `fastPow(x, N)`: base case `N == 0` returns `1.0`; otherwise compute `half = fastPow(x, N / 2)`, and return `half * half` if `N` is even or `x * half * half` if `N` is odd.",
        eliminatedWork:
          "Halves the remaining exponent at every level instead of decrementing by `1`, cutting steps from `2,147,483,648` to at most `32`!",
        techniqueUsed: "Recursive Divide-and-Conquer Binary Exponentiation",
        whyItWorks:
          "By the exponent identity `x^(2k) = (x^k)^2` and `x^(2k+1) = x * (x^k)^2`, computing `half = x^(N/2)` once avoids solving two identical subproblems and shrinks `N` by a factor of `2` every recursion frame.",
        comparisonWithBruteForce:
          "Reduces runtime exponentially from `O(|N|)` to `O(log |N|)` (`<= 32` calls for any 32-bit `n`) at the tiny cost of `O(log |N|)` recursion stack frames.",
      },
      visual: {
        title: "Recursive Binary Exponentiation Call Tree for x = 2.0, n = 10",
        caption: "Only 5 calls descend to base case N = 0, squaring partial answers on unwind.",
        spec: {
          kind: "tree",
          viewBoxWidth: 560,
          viewBoxHeight: 265,
          nodes: [
            { id: "p10", x: 110, y: 36, label: "pow(2,10)", sub: "ret 1024", highlight: "success" },
            { id: "p5", x: 195, y: 88, label: "pow(2,5)", sub: "ret 32", highlight: "accent" },
            { id: "p2", x: 280, y: 140, label: "pow(2,2)", sub: "ret 4", highlight: "accent" },
            { id: "p1", x: 365, y: 192, label: "pow(2,1)", sub: "ret 2", highlight: "accent" },
            { id: "p0", x: 450, y: 240, label: "pow(2,0)", sub: "base 1", highlight: "warn" },
          ],
          edges: [
            { from: "p10", to: "p5", label: "half^2", highlight: true },
            { from: "p5", to: "p2", label: "2*half^2", highlight: true },
            { from: "p2", to: "p1", label: "half^2", highlight: true },
            { from: "p1", to: "p0", label: "2*half^2", highlight: true },
          ],
        },
        components: [
          { label: "Single Recursive Branch", desc: "Computes half = fastPow(x, N/2) once per level instead of two recursive calls." },
          { label: "64-Bit N Guard", desc: "Safely converts n = INT_MIN (-2147483648) to +2147483648 before recursion." },
        ],
        walkthroughSteps: [
          "Call chain halves exponent down to base case: pow(2,10) -> pow(2,5) -> pow(2,2) -> pow(2,1) -> pow(2,0).",
          "Base case pow(2,0) returns 1.0.",
          "Unwinding squares each half and multiplies by 2 when N is odd: 1 -> 2 -> 4 -> 32 -> 1024.",
        ],
      },
      algorithm: {
        steps: [
          "Define `fastPow(x, N)`: if `N == 0`, return `1.0`.",
          "Recursively compute `half = fastPow(x, N / 2)`.",
          "Return `half * half` if `N` is even (`N % 2 == 0`), or `x * half * half` if `N` is odd.",
          "In `myPow(x, n)`: promote `N = n` to 64-bit; if `N < 0`, set `x = 1.0 / x` and `N = -N`; return `fastPow(x, N)`.",
        ],
        pseudocode: `function fastPow(x, N):
    if N == 0: return 1.0
    half = fastPow(x, N / 2)
    if N % 2 == 0:
        return half * half
    return x * half * half

function myPow(x, n):
    N = int64(n)
    if N < 0:
        x = 1.0 / x
        N = -N
    return fastPow(x, N)`,
      },
      code: {
        cpp: `class Solution {
private:
    static double fastPow(double x, long long n) {
        if (n == 0) return 1.0;
        double half = fastPow(x, n / 2);
        // Squaring the single sub-result avoids exponential 2^log(n) branching
        if ((n & 1LL) == 0) {
            return half * half;
        }
        return x * half * half;
    }

public:
    double myPow(double x, int n) {
        // Convert to 64-bit before negation to handle n == INT_MIN (-2^31) safely
        long long N = n;
        if (N < 0) {
            x = 1.0 / x;
            N = -N;
        }
        return fastPow(x, N);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static double fastPow(double x, long n) {
        if (n == 0) return 1.0;
        double half = fastPow(x, n / 2);
        // Squaring the single sub-result keeps recursion linear in bit-length (<= 32 frames)
        if ((n & 1L) == 0) {
            return half * half;
        }
        return x * half * half;
    }

    public double myPow(double x, int n) {
        // Convert to 64-bit before negation to handle n == Integer.MIN_VALUE (-2^31) safely
        long N = n;
        if (N < 0) {
            x = 1.0 / x;
            N = -N;
        }
        return fastPow(x, N);
    }
}`,
        lineByLineNotes: [
          "Never write `fastPow(x, n/2) * fastPow(x, n/2)`—making two recursive calls degrades runtime back to `O(|N|)`!",
          "Promoting `n` to `long long` / `long` before `N = -N` prevents `INT_MIN` overflow (`-(-2147483648)` stays `-2147483648` in 32-bit `int`).",
        ],
        equivalenceNote:
          "Both C++ (`long long`) and Java (`long`) run the identical halving recursion with `O(log |N|)` depth.",
      },
      complexity: {
        time: "O(log |N|)",
        space: "O(log |N|)",
        timeExplanation:
          "Each call halves `N` (`N -> floor(N/2)`), completing in at most `floor(log2(|N|)) + 1 <= 32` calls.",
        spaceExplanation:
          "Recursion depth is `O(log |N|)` (at most 32 stack frames for 32-bit signed `n`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Linear loop multiplying `x` `|N|` times",
          optimized: "Recursive Divide-and-Conquer Binary Exponentiation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(|N|)` (TLE on `2^31`)",
          optimized: "`O(log |N|)` (at most 32 steps)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(log |N|)` recursion call stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial loop, `O(1)` stack memory",
          optimized: "Exponential speedup (`2.1e9 -> 32` ops) via halving",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large positive or negative `n`",
          optimized: "Uses `O(log |N|)` call stack frames (convertible to `O(1)` iterative loop)",
        },
      ],
      preferableReason:
        "Binary exponentiation solves `x^n` in at most 32 operations for any 32-bit `n`, whereas linear multiplication times out on `n = ±2^31`.",
      tradeoffNote:
        "Recursive divide-and-conquer uses `O(log |N|)` stack frames (<= 32); an iterative binary-exponentiation loop (`while (N > 0) { if (N & 1) ans *= x; x *= x; N >>= 1; }`) achieves the same `O(log |N|)` time in strict `O(1)` auxiliary space.",
    },
    takeaways: {
      keyConcept:
        "Binary exponentiation halves the exponent at every step using `x^n = (x^(n/2))^2` (times `x` when odd), and promoting `n` to 64-bit avoids `INT_MIN` negation overflow.",
      algorithmicPattern: "Divide-and-Conquer Binary Exponentiation",
      commonMistakes: [
        "Negating `n` while still typed as 32-bit `int`—when `n = -2147483648`, `-n` overflows!",
        "Calling `fastPow(x, n / 2) * fastPow(x, n / 2)` twice instead of caching `half`, which ruins `O(log N)` complexity back to `O(N)`.",
        "Writing `1 / fastPow(x, -N)` when `x = 0` or `x` causes intermediate overflow instead of transforming `x = 1.0 / x` upfront.",
      ],
      edgeCases: [
        "`n = 0` (with any `x`): returns `1.0` immediately.",
        "`n = INT_MIN = -2147483648` with `x = 1.0` (`-> 1.0`), `x = -1.0` (`-> 1.0`), `x = 2.0` (`-> 0.0`).",
        "Negative base with odd vs even exponent (e.g., `(-2)^3 = -8`, `(-2)^(-2) = 0.25`).",
      ],
      interviewTips: [
        "Always explicitly call out the `INT_MIN` 64-bit promotion bug—many candidates miss it under interview pressure.",
        "Be ready to rewrite the recursive solution into the `O(1)`-space iterative binary exponentiation loop if asked to optimize stack space.",
      ],
      relatedProblemIds: ["count-good-numbers", "generate-parentheses"],
    },
  },

  {
    id: "generate-parentheses",
    sequenceNumber: 145,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--implementation-problems",
    topicTitle: "Implementation Problems",
    title: "Generate Parentheses",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Dynamic Programming", "Strings"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/generate-parentheses",
      leetcodeUrl: "https://leetcode.com/problems/generate-parentheses/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a positive integer `n`, generate and return all distinct, well-formed (balanced) parentheses strings of total length `2 * n`.",
      inputFormat: "A single integer `n` (`1 <= n <= 8`).",
      outputFormat:
        "Return a list of all valid parentheses combinations containing `n` pairs of `'('` and `')'`.",
      constraints: ["1 <= n <= 8"],
      examples: [
        {
          input: "n = 3",
          output: '["((()))", "(()())", "(())()", "()(())", "()()()"]',
          explanation:
            "All 5 balanced bracket strings of length 6 (the 3rd Catalan number C_3 = 5).",
        },
        {
          input: "n = 2",
          output: '["(())", "()()"]',
          explanation: "There are C_2 = 2 well-formed combinations of 2 pairs.",
        },
        {
          input: "n = 1",
          output: '["()"]',
          explanation: "Only one balanced combination exists for 1 pair.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<string> generateParenthesis(int n)` | Java: `public List<String> generateParenthesis(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Generate All 2^(2n) Bracket Strings + Balance Validation",
      intuition: {
        thinking:
          "Any valid parentheses string of `n` pairs is simply a string of length `2n` made of `'('` and `')'`. What if we generate every possible string of length `2n` and keep only the ones that are balanced?",
        coreIdea:
          "Recursively construct all `2^(2n)` binary strings over `{'(', ')'}` of length `2n`. Whenever a string reaches length `2n`, verify in a linear pass that the running balance (`+1` for `'('`, `-1` for `')'`) never dips below `0` and ends at `0`.",
        whyItWorks:
          "Enumerating the complete `2^(2n)` string space guarantees no valid combination is missed, and the balance filter rejects every malformed sequence such as `\")(()\"` or `\"((()\"`.",
      },
      visual: {
        title: "Exhaustive 2^(2n) String Generation & Filter on n = 3",
        caption: "Out of 2^6 = 64 generated strings, 59 fail the balance check and only 5 survive.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'Leaf "((()))"',
              statusNote: "balance trace: 1 -> 2 -> 3 -> 2 -> 1 -> 0 (valid!)",
              cells: [
                { label: 'str = "((()))"', highlight: "accent" },
                { label: "keep (1/5)", highlight: "success" },
              ],
            },
            {
              stepTitle: 'Leaf "((()))" vs "(()))("',
              statusNote: 'balance of "(()))(" hits -1 at index 4 -> rejected',
              cells: [
                { label: 'str = "(()))("', highlight: "dim" },
                { label: "minBal = -1 -> drop", highlight: "error" },
              ],
            },
            {
              stepTitle: 'Leaf ")((()))" / "()()()"',
              statusNote: '")" prefix fails immediately; "()()()" passes -> 5 of 64 kept',
              cells: [
                { label: '")(((((" -> drop', highlight: "error" },
                { label: '"()()()" -> keep (5/5)', highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Unconstrained DFS", desc: "Branches on both '(' and ')' at all 2n positions, producing 4^n leaves." },
          { label: "isValid(s) Filter", desc: "Scans each leaf string of length 2n to verify prefix balance >= 0 and total == 0." },
        ],
        walkthroughSteps: [
          "For n = 3, recursively generate all 2^6 = 64 strings of length 6 over '(' and ')'.",
          'Run isValid on each completed string: "((()))" and "()()()" stay >= 0 and end at 0.',
          'Discard all 59 unbalanced strings (such as "((((((" or "(()))("), returning the 5 valid results.',
        ],
      },
      algorithm: {
        steps: [
          "Define `isValid(s)` which maintains `bal = 0`, adds `+1` on `'('` and `-1` on `')'`, returns `false` if `bal < 0` at any index, and returns `bal == 0` at the end.",
          "Define `dfs(n, curr, ans)`: if `curr.length == 2 * n`, append `curr` to `ans` iff `isValid(curr)` is true.",
          "Otherwise append `'('`, recurse, pop; then append `')'`, recurse, pop.",
          "Return `ans`.",
        ],
        pseudocode: `function isValid(s):
    bal = 0
    for ch in s:
        bal += (1 if ch == '(' else -1)
        if bal < 0: return false
    return bal == 0

function generateBrute(n, curr, ans):
    if length(curr) == 2 * n:
        if isValid(curr): ans.push(copy(curr))
        return
    curr.push('('); generateBrute(n, curr, ans); curr.pop()
    curr.push(')'); generateBrute(n, curr, ans); curr.pop()`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isValid(const string& s) {
        int bal = 0;
        for (char ch : s) {
            bal += (ch == '(') ? 1 : -1;
            if (bal < 0) return false;
        }
        return bal == 0;
    }

    static void dfs(int n, string& curr, vector<string>& ans) {
        if (static_cast<int>(curr.size()) == 2 * n) {
            if (isValid(curr)) ans.push_back(curr);
            return;
        }
        curr.push_back('(');
        dfs(n, curr, ans);
        curr.pop_back();

        curr.push_back(')');
        dfs(n, curr, ans);
        curr.pop_back();
    }

public:
    vector<string> generateParenthesis(int n) {
        vector<string> ans;
        string curr;
        curr.reserve(2 * n);
        dfs(n, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean isValid(StringBuilder s) {
        int bal = 0;
        for (int i = 0; i < s.length(); i++) {
            bal += (s.charAt(i) == '(') ? 1 : -1;
            if (bal < 0) return false;
        }
        return bal == 0;
    }

    private static void dfs(int n, StringBuilder curr, List<String> ans) {
        if (curr.length() == 2 * n) {
            if (isValid(curr)) ans.add(curr.toString());
            return;
        }
        curr.append('(');
        dfs(n, curr, ans);
        curr.deleteCharAt(curr.length() - 1);

        curr.append(')');
        dfs(n, curr, ans);
        curr.deleteCharAt(curr.length() - 1);
    }

    public List<String> generateParenthesis(int n) {
        List<String> ans = new ArrayList<>();
        dfs(n, new StringBuilder(2 * n), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "The recursion builds every single binary string of length `2n` (`2^(2n)` leaves) before checking validity at the bottom.",
          "For `n = 8`, `2^16 = 65,536` leaves are explored and validated, even though only `C_8 = 1,430` valid strings exist.",
        ],
        equivalenceNote:
          "Both C++ (`string` push/pop) and Java (`StringBuilder` append/deleteCharAt) visit all `2^(2n)` leaves in identical order and validate them identically.",
      },
      complexity: {
        time: "O(2^(2n) * n)",
        space: "O(n)",
        timeExplanation:
          "Explores `2^(2n)` leaves and runs an `O(n)` balance scan on each leaf string (`2^(2n) * 2n` operations, excluding output storage).",
        spaceExplanation:
          "The call stack depth and mutable string buffer `curr` use `O(2n) = O(n)` auxiliary memory (excluding the returned list).",
      },
    },
    optimized: {
      label: "Pruned Backtracking with Open & Close Counts",
      intuition: {
        thinking:
          "Instead of fixing mistakes at the leaves, can we guarantee the string stays valid at every single step of construction?",
        bruteForceBottleneck:
          "Wastes exponential time generating unbalanced prefixes like `\")...\"` or `\"((((...\"` (`> n` opens) and re-scanning every string at the leaves.",
        coreIdea:
          "Track `open` (number of `'('` placed) and `close` (number of `')'` placed). We may append `'('` whenever `open < n`, and we may append `')'` ONLY whenever `close < open`. Once `curr.length == 2 * n`, append `curr` directly without any validation check.",
        eliminatedWork:
          "Prunes every invalid prefix immediately (`open > n` or `close > open`) and eliminates the `O(n)` post-validation scan completely.",
        techniqueUsed: "Constrained Prefix Backtracking (Catalan Tree Pruning)",
        whyItWorks:
          "Enforcing `close <= open <= n` at every recursion step ensures the prefix balance `open - close` is always non-negative and never exceeds `n`. At length `2n`, `open + close = 2n` and `open <= n` with `close <= open` forces `open == close == n`, so every reached leaf is guaranteed well-formed.",
        comparisonWithBruteForce:
          "Shrinks explored states from `4^n` down to the `n`-th Catalan number `C_n ~ 4^n / (n^(3/2) * sqrt(pi))` (e.g., `65,536 -> 1,430` leaves for `n = 8`).",
      },
      visual: {
        title: "Pruned Backtracking Tree on n = 3",
        caption: "Every branch obeys open <= 3 and close <= open; invalid moves like ')' at root are pruned.",
        spec: {
          kind: "tree",
          viewBoxWidth: 680,
          viewBoxHeight: 310,
          nodes: [
            { id: "r", x: 340, y: 28, label: '"" (0,0)', sub: "start", highlight: "accent" },
            { id: "o1", x: 250, y: 82, label: '"(" (1,0)', highlight: "accent" },
            { id: "p0", x: 520, y: 82, label: '")" (0,1)', sub: "close>open", highlight: "pruned" },
            { id: "o2", x: 140, y: 142, label: '"((" (2,0)', highlight: "accent" },
            { id: "oc1", x: 380, y: 142, label: '"()" (1,1)', highlight: "accent" },
            { id: "o3", x: 65, y: 205, label: '"((("', highlight: "accent" },
            { id: "o2c1", x: 205, y: 205, label: '"(()"', highlight: "accent" },
            { id: "oc_o", x: 380, y: 205, label: '"()("', highlight: "accent" },
            { id: "oc_p", x: 515, y: 205, label: '"())"', sub: "close>open", highlight: "pruned" },
            { id: "l1", x: 65, y: 274, label: '"((()))"', highlight: "success" },
            { id: "l2", x: 165, y: 274, label: '"(()())"', highlight: "success" },
            { id: "l3", x: 265, y: 274, label: '"(())()"', highlight: "success" },
            { id: "l4", x: 365, y: 274, label: '"()(())"', highlight: "success" },
            { id: "l5", x: 465, y: 274, label: '"()()()"', highlight: "success" },
          ],
          edges: [
            { from: "r", to: "o1", label: "(", highlight: true },
            { from: "r", to: "p0", label: ")", dashed: true },
            { from: "o1", to: "o2", label: "(", highlight: true },
            { from: "o1", to: "oc1", label: ")", highlight: true },
            { from: "o2", to: "o3", label: "(", highlight: true },
            { from: "o2", to: "o2c1", label: ")", highlight: true },
            { from: "oc1", to: "oc_o", label: "(", highlight: true },
            { from: "oc1", to: "oc_p", label: ")", dashed: true },
            { from: "o3", to: "l1", label: ")))", highlight: true },
            { from: "o2c1", to: "l2", label: "())", highlight: true },
            { from: "o2c1", to: "l3", label: ")()", highlight: true },
            { from: "oc_o", to: "l4", label: "())", highlight: true },
            { from: "oc_o", to: "l5", label: ")()", highlight: true },
          ],
        },
        components: [
          { label: "open < n Guard", desc: "Allows appending '(' only while fewer than n opening brackets have been used." },
          { label: "close < open Guard", desc: "Allows appending ')' only when an unmatched '(' exists earlier in curr." },
        ],
        walkthroughSteps: [
          'Start at "" (open=0, close=0): ")" is never explored because close == open.',
          'At "()" (1,1), ")" is again pruned; only "(" -> "()(" proceeds.',
          'All 5 valid leaves ("((()))", "(()())", "(())()", "()(())", "()()()") are reached directly without validation.',
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(n, open, close, curr, ans)`.",
          "Base case: if `curr.length == 2 * n`, append a copy of `curr` to `ans` and return.",
          "If `open < n`, push `'('`, recurse `(open + 1, close)`, and pop.",
          "If `close < open`, push `')'`, recurse `(open, close + 1)`, and pop.",
        ],
        pseudocode: `function generateParenthesis(n):
    ans = []
    function dfs(open, close, curr):
        if length(curr) == 2 * n:
            ans.push(copy(curr))
            return
        if open < n:
            curr.push('(')
            dfs(open + 1, close, curr)
            curr.pop()
        if close < open:
            curr.push(')')
            dfs(open, close + 1, curr)
            curr.pop()
    dfs(0, 0, "")
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int n, int open, int close, string& curr, vector<string>& ans) {
        if (static_cast<int>(curr.size()) == 2 * n) {
            ans.push_back(curr);
            return;
        }
        // Can always open another '(' as long as open < n
        if (open < n) {
            curr.push_back('(');
            dfs(n, open + 1, close, curr, ans);
            curr.pop_back();
        }
        // Only close when there is at least one unmatched '('
        if (close < open) {
            curr.push_back(')');
            dfs(n, open, close + 1, curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<string> generateParenthesis(int n) {
        vector<string> ans;
        string curr;
        curr.reserve(2 * n);
        dfs(n, 0, 0, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int n, int open, int close, StringBuilder curr, List<String> ans) {
        if (curr.length() == 2 * n) {
            ans.add(curr.toString());
            return;
        }
        // Can always open another '(' as long as open < n
        if (open < n) {
            curr.append('(');
            dfs(n, open + 1, close, curr, ans);
            curr.deleteCharAt(curr.length() - 1);
        }
        // Only close when there is at least one unmatched '('
        if (close < open) {
            curr.append(')');
            dfs(n, open, close + 1, curr, ans);
            curr.deleteCharAt(curr.length() - 1);
        }
    }

    public List<String> generateParenthesis(int n) {
        List<String> ans = new ArrayList<>();
        dfs(n, 0, 0, new StringBuilder(2 * n), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Maintaining a single mutable `curr` buffer (`push_back`/`pop_back` in C++, `append`/`deleteCharAt` in Java) avoids allocating intermediate strings at internal recursion nodes.",
          "Branching `'('` before `')'` produces the exact lexicographical order shown in the examples.",
        ],
        equivalenceNote:
          "Both C++ and Java share identical `open < n` and `close < open` backtracking guards and emit identical Catalan sequences.",
      },
      complexity: {
        time: "O(4^n / sqrt(n))",
        space: "O(n)",
        timeExplanation:
          "The number of valid sequences is the `n`-th Catalan number `C_n = C(2n, n) / (n + 1) ~ 4^n / (n^(3/2) * sqrt(pi))`; copying each `2n`-length string at leaves gives `O(C_n * n) = O(4^n / sqrt(n))` total time.",
        spaceExplanation:
          "Recursion call stack and working string buffer `curr` both stay bounded by `2n = O(n)` auxiliary memory (excluding output list).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Generate all `2^(2n)` strings, then validate balance at leaves",
          optimized: "Backtrack with `open < n` and `close < open` prefix pruning",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(2^(2n) * n)`",
          optimized: "`O(C_n * n) = O(4^n / sqrt(n))`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(n)` auxiliary stack + buffer (excluding output)",
          optimized: "`O(n)` auxiliary stack + buffer (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Decouples generation from validity rules",
          optimized: "Visits zero invalid leaves; ~45x fewer leaves at `n = 8` (`65,536 -> 1,430`)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponentially wasteful on dead prefixes and leaf scans",
          optimized: "Catalan output size still grows exponentially with `n` (forcing `n <= 8`)",
        },
      ],
      preferableReason:
        "Checking `open < n` and `close < open` during DFS prunes all malformed branches at creation and matches the theoretical output lower bound `Omega(C_n * n)`.",
      tradeoffNote:
        "Because returning all `C_n` strings of length `2n` requires `Omega(C_n * n)` work, constrained backtracking is asymptotically optimal; passing immutable strings by value instead of mutating a shared buffer adds extra string allocations at internal nodes.",
    },
    takeaways: {
      keyConcept:
        "Never generate invalid parentheses prefixes—enforce `0 <= close <= open <= n` at every recursive choice.",
      algorithmicPattern: "Constrained Prefix Backtracking (Catalan Enumeration)",
      commonMistakes: [
        "Using `close < n` instead of `close < open`, which permits unmatched closing brackets like `\")(\"`.",
        "Creating new concatenated strings `curr + \"(\"` instead of mutating and popping `curr`, wasting memory across internal nodes (though readable for `n <= 8`).",
      ],
      edgeCases: [
        '`n = 1`: returns `["()"]`.',
        '`n = 8`: produces `C_8 = 1,430` valid strings; unpruned `4^8 = 65,536` runs ~45x slower.',
      ],
      interviewTips: [
        "State the Catalan number `C_n = C(2n, n) / (n + 1)` and explain why `O(C_n * n)` is optimal when returning all strings.",
        "Explain why `open < n` and `close < open` makes a final `isValid()` check completely unnecessary.",
      ],
      relatedProblemIds: [
        "remove-outermost-parentheses",
        "generate-binary-strings-without-consecutive-1s",
      ],
    },
  },

  {
    id: "power-set",
    sequenceNumber: 146,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--implementation-problems",
    topicTitle: "Implementation Problems",
    title: "Power Set",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/power-set",
      leetcodeUrl: "https://leetcode.com/problems/subsets/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` of **unique** elements, return its **power set**—the list of all `2^n` possible subsets (in any order) without duplicate subsets.",
      inputFormat:
        "An integer array `nums` of distinct values (`1 <= nums.length <= 10`, `-10 <= nums[i] <= 10`).",
      outputFormat:
        "Return a 2D list containing all `2^n` subsets of `nums`.",
      constraints: ["1 <= nums.length <= 10", "-10 <= nums[i] <= 10"],
      examples: [
        {
          input: "nums = [1, 2, 3]",
          output: "[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]",
          explanation: "All 2^3 = 8 subsets of [1, 2, 3].",
        },
        {
          input: "nums = [1, 2]",
          output: "[[], [1], [2], [1, 2]]",
          explanation: "All 2^2 = 4 subsets of [1, 2].",
        },
        {
          input: "nums = [0]",
          output: "[[], [0]]",
          explanation: "A single-element array has 2 subsets: empty [] and [0].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> powerSet(vector<int>& nums)` | Java: `public List<List<Integer>> powerSet(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bitmask Enumeration Over 0 .. (2^n - 1)",
      intuition: {
        thinking:
          "Each of the `n` elements is either absent (`0`) or present (`1`) in a subset, so every subset maps bijectively to an `n`-bit binary number from `0` to `2^n - 1`.",
        coreIdea:
          "Loop `mask` from `0` to `(1 << n) - 1`. For each `mask`, loop `i` from `0` to `n - 1` and include `nums[i]` whenever bit `i` of `mask` is `1` (`(mask >> i) & 1`).",
        whyItWorks:
          "There are `2^n` distinct `n`-bit integers, each toggling a unique combination of array indices, so every subset is produced exactly once.",
      },
      visual: {
        title: "Bitmask Subset Mapping on nums = [1, 2, 3]",
        caption: "Bit i controls whether nums[i] is included; scanning 000..111 emits all 8 subsets.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Input Array nums",
          beforeHeaders: ["Index 0", "Index 1", "Index 2"],
          beforeRows: [["1", "2", "3"]],
          afterTitle: "All 2^3 = 8 Bitmasks -> Subsets",
          afterTables: [
            {
              name: "mask (b2 b1 b0) -> Subset",
              headers: ["mask", "Binary", "Subset"],
              rows: [
                ["0", "000", "[]"],
                ["1", "001", "[1]"],
                ["2", "010", "[2]"],
                ["3", "011", "[1, 2]"],
                ["4", "100", "[3]"],
                ["5", "101", "[1, 3]"],
                ["6", "110", "[2, 3]"],
                ["7", "111", "[1, 2, 3]"],
              ],
            },
          ],
        },
        components: [
          { label: "Bitmask Counter", desc: "Ranges from 0 to (1 << n) - 1 to encode all 2^n subsets." },
          { label: "Bit-Test Inner Loop", desc: "Always tests all n bits (mask & (1 << i)) even when a subset is small or empty." },
        ],
        walkthroughSteps: [
          "Compute total = 1 << 3 = 8 masks for nums = [1, 2, 3].",
          "For mask = 3 (binary 011), bits 0 and 1 are set -> collect [1, 2].",
          "Collect subsets for all masks 0..7, returning all 8 subsets.",
        ],
      },
      algorithm: {
        steps: [
          "Set `n = nums.length` and `total = 1 << n`.",
          "For `mask` from `0` to `total - 1`: create an empty list `sub`.",
          "For `i` from `0` to `n - 1`: if `(mask & (1 << i)) != 0`, append `nums[i]` to `sub`.",
          "Add `sub` to `ans`, then return `ans` after all masks finish.",
        ],
        pseudocode: `function powerSetBrute(nums):
    n = length(nums)
    ans = []
    for mask from 0 to (1 << n) - 1:
        sub = []
        for i from 0 to n - 1:
            if (mask & (1 << i)) != 0:
                sub.push(nums[i])
        ans.push(sub)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> powerSet(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int total = 1 << n;
        vector<vector<int>> ans;
        ans.reserve(total);

        for (int mask = 0; mask < total; ++mask) {
            vector<int> sub;
            for (int i = 0; i < n; ++i) {
                if (mask & (1 << i)) {
                    sub.push_back(nums[i]);
                }
            }
            ans.push_back(move(sub));
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> powerSet(int[] nums) {
        int n = nums.length;
        int total = 1 << n;
        List<List<Integer>> ans = new ArrayList<>(total);

        for (int mask = 0; mask < total; mask++) {
            List<Integer> sub = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) {
                    sub.add(nums[i]);
                }
            }
            ans.add(sub);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Bitmask shifting `1 << n` is restricted to `n <= 30` in 32-bit signed integers (satisfied here since `n <= 10`).",
          "Notice bitmask enumeration always executes `n * 2^n` bit checks and cannot naturally prune branches when extending to constrained problems like Subset Sum or Subsets II.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate `mask` over `[0 .. 2^n - 1]` and extract bits `0..n-1` identically.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "Iterates `2^N` bitmasks and scans `N` bits per mask (`N * 2^N` operations, matching the output construction bound).",
        spaceExplanation:
          "Auxiliary temporary buffer `sub` holds at most `N` elements at a time (excluding the `O(N * 2^N)` returned power set).",
      },
    },
    optimized: {
      label: "Recursive Pick / Don't-Pick Backtracking DFS",
      intuition: {
        thinking:
          "At index `idx`, we make a clean binary decision: either skip `nums[idx]` or include `nums[idx]` in a single shared `curr` list, only cloning `curr` once at each leaf.",
        bruteForceBottleneck:
          "Bitmask enumeration inspects all `N` bit positions on every subset even for small subsets, relies on `1 << N` integer bit-widths, and cannot easily accommodate pruning or duplicate skipping.",
        coreIdea:
          "Maintain a single mutable path `curr` and index `idx`. At `idx == n`, push a copy of `curr` to `ans`. Otherwise, recurse excluding `nums[idx]` (`dfs(idx + 1)`), then push `nums[idx]`, recurse including it (`dfs(idx + 1)`), and pop `nums[idx]` on return.",
        eliminatedWork:
          "Eliminates repeated full `N`-bit scans per subset and provides an extensible recursion skeleton that adapts cleanly to pruning, target sums, and duplicate skipping.",
        techniqueUsed: "Include / Exclude Backtracking DFS",
        whyItWorks:
          "Every subset corresponds to a unique root-to-leaf path of `N` binary choices (exclude vs include), so all `2^N` leaves represent distinct subsets and `curr` is restored cleanly via backtracking.",
        comparisonWithBruteForce:
          "Shares the optimal `Theta(N * 2^N)` output lower bound while avoiding bit-width caps (`N > 30`) and enabling direct reuse across Subset Sum / Combination Sum / Subsets II.",
      },
      visual: {
        title: "Pick / Don't-Pick Recursion Tree on nums = [1, 2, 3]",
        caption: "Left branch excludes nums[idx], right branch includes nums[idx]; 8 leaves form the power set.",
        spec: {
          kind: "tree",
          viewBoxWidth: 700,
          viewBoxHeight: 300,
          nodes: [
            { id: "r", x: 350, y: 26, label: "idx=0 []", highlight: "accent" },
            { id: "n0", x: 185, y: 84, label: "idx=1 []", highlight: "accent" },
            { id: "y0", x: 515, y: 84, label: "idx=1 [1]", highlight: "accent" },
            { id: "nn", x: 100, y: 152, label: "[]", highlight: "accent" },
            { id: "ny", x: 260, y: 152, label: "[2]", highlight: "accent" },
            { id: "yn", x: 440, y: 152, label: "[1]", highlight: "accent" },
            { id: "yy", x: 600, y: 152, label: "[1,2]", highlight: "accent" },
            { id: "l0", x: 55, y: 246, label: "[]", highlight: "success" },
            { id: "l1", x: 140, y: 246, label: "[3]", highlight: "success" },
            { id: "l2", x: 225, y: 246, label: "[2]", highlight: "success" },
            { id: "l3", x: 310, y: 246, label: "[2,3]", highlight: "success" },
            { id: "l4", x: 395, y: 246, label: "[1]", highlight: "success" },
            { id: "l5", x: 480, y: 246, label: "[1,3]", highlight: "success" },
            { id: "l6", x: 565, y: 246, label: "[1,2]", highlight: "success" },
            { id: "l7", x: 650, y: 246, label: "[1,2,3]", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "n0", label: "skip 1" },
            { from: "r", to: "y0", label: "take 1", highlight: true },
            { from: "n0", to: "nn", label: "skip 2" },
            { from: "n0", to: "ny", label: "take 2", highlight: true },
            { from: "y0", to: "yn", label: "skip 2" },
            { from: "y0", to: "yy", label: "take 2", highlight: true },
            { from: "nn", to: "l0", label: "skip 3" },
            { from: "nn", to: "l1", label: "+3", highlight: true },
            { from: "ny", to: "l2", label: "skip 3" },
            { from: "ny", to: "l3", label: "+3", highlight: true },
            { from: "yn", to: "l4", label: "skip 3" },
            { from: "yn", to: "l5", label: "+3", highlight: true },
            { from: "yy", to: "l6", label: "skip 3" },
            { from: "yy", to: "l7", label: "+3", highlight: true },
          ],
        },
        components: [
          { label: "Shared Buffer curr", desc: "Mutated in-place via push/pop and cloned only at leaf idx == n." },
          { label: "Binary Choice", desc: "Each level idx decides between skip nums[idx] and include nums[idx]." },
        ],
        walkthroughSteps: [
          "Start at idx = 0 with empty curr = [].",
          "Explore skip 1 then include 1 recursively through indices 1 and 2.",
          "At each leaf idx == 3, copy curr into ans, collecting all 8 distinct subsets.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty `ans` and mutable buffer `curr`.",
          "Define `dfs(idx)`: if `idx == nums.length`, append a copy of `curr` to `ans` and return.",
          "Recurse `dfs(idx + 1)` (exclude `nums[idx]`).",
          "Push `nums[idx]` to `curr`, recurse `dfs(idx + 1)` (include `nums[idx]`), and pop `nums[idx]`.",
        ],
        pseudocode: `function powerSet(nums):
    ans = []
    curr = []
    function dfs(idx):
        if idx == length(nums):
            ans.push(copy(curr))
            return
        dfs(idx + 1)
        curr.push(nums[idx])
        dfs(idx + 1)
        curr.pop()
    dfs(0)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& nums, int idx, vector<int>& curr, vector<vector<int>>& ans) {
        if (idx == static_cast<int>(nums.size())) {
            ans.push_back(curr);
            return;
        }
        // Choice 1: exclude nums[idx]
        dfs(nums, idx + 1, curr, ans);

        // Choice 2: include nums[idx], then backtrack
        curr.push_back(nums[idx]);
        dfs(nums, idx + 1, curr, ans);
        curr.pop_back();
    }

public:
    vector<vector<int>> powerSet(vector<int>& nums) {
        vector<vector<int>> ans;
        ans.reserve(1u << nums.size());
        vector<int> curr;
        curr.reserve(nums.size());
        dfs(nums, 0, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] nums, int idx, List<Integer> curr, List<List<Integer>> ans) {
        if (idx == nums.length) {
            ans.add(new ArrayList<>(curr));
            return;
        }
        // Choice 1: exclude nums[idx]
        dfs(nums, idx + 1, curr, ans);

        // Choice 2: include nums[idx], then backtrack
        curr.add(nums[idx]);
        dfs(nums, idx + 1, curr, ans);
        curr.remove(curr.size() - 1);
    }

    public List<List<Integer>> powerSet(int[] nums) {
        List<List<Integer>> ans = new ArrayList<>(1 << nums.length);
        dfs(nums, 0, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Java MUST copy `new ArrayList<>(curr)` at `idx == nums.length`; adding `curr` directly stores `2^n` references to the same empty list after backtracking finishes!",
          "C++ `ans.push_back(curr)` copies the vector by value at leaves, while internal nodes share the single `curr` buffer.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical pick/don't-pick binary recursion and emit the exact same `2^n` subsets.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "There are `2^N` leaves and copying `curr` at each leaf averages `N / 2` elements, matching the `Omega(N * 2^N)` output lower bound.",
        spaceExplanation:
          "Recursion stack depth is `N` and working buffer `curr` has size `<= N`, using `O(N)` auxiliary memory (excluding the `O(N * 2^N)` output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bitmask iteration from `0` to `2^N - 1` testing all `N` bits",
          optimized: "Recursive Pick / Don't-Pick backtracking DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 2^N)`",
          optimized: "`O(N * 2^N)` (matches output lower bound)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` auxiliary buffer (no recursion stack)",
          optimized: "`O(N)` recursion call stack + working buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Iterative; avoids function call stack completely",
          optimized: "Works for any `N`, generalizes directly to pruning/duplicates (Subsets II, Combination Sum)",
        },
        {
          parameter: "Limitations",
          bruteForce: "Limited to `N <= 30` (or `62` with 64-bit masks) and cannot prune invalid prefixes",
          optimized: "Uses `O(N)` call stack frames",
        },
      ],
      preferableReason:
        "Pick/don't-pick backtracking matches the theoretical `O(N * 2^N)` output bound without bit-width limits and serves as the master pattern for all subsequence and subset-constraint problems.",
      tradeoffNote:
        "Because returning all `2^N` subsets inherently requires `Omega(N * 2^N)` output time, both methods share the same asymptotic time; bitmasking saves `O(N)` recursion frames for small `N`, whereas backtracking enables early pruning and duplicate skipping.",
    },
    takeaways: {
      keyConcept:
        "Every subset corresponds to a sequence of `N` independent include/exclude choices, producing `2^N` unique subsets.",
      algorithmicPattern: "Pick / Don't-Pick Recursion & Bitmask Enumeration",
      commonMistakes: [
        "Adding `curr` instead of `new ArrayList<>(curr)` in Java, resulting in `2^N` empty lists in `ans`.",
        "Forgetting to pop/remove `nums[idx]` after the include branch, corrupting sibling subsets.",
      ],
      edgeCases: [
        "`nums = [0]` (`N = 1`): returns `[[], [0]]` (always includes the empty subset `[]`).",
        "Negative integers like `nums = [-10, 0, 10]`: indices—not values—determine uniqueness.",
      ],
      interviewTips: [
        "State explicitly why `O(N * 2^N)` is optimal: `2^N` subsets with average length `N / 2` requires writing `N * 2^(N-1)` elements.",
        "Be fluent in both bitmasking (`0 .. (1<<N)-1`) and pick/don't-pick DFS, since interviewers often ask to switch between them.",
      ],
      relatedProblemIds: ["subsets-i", "subsets-ii", "combination-sum"],
    },
  },

  {
    id: "count-good-numbers",
    sequenceNumber: 147,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--implementation-problems",
    topicTitle: "Implementation Problems",
    title: "Count Good Numbers",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Mathematics"],
    patternTags: ["Divide and Conquer"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/count-good-numbers",
      leetcodeUrl: "https://leetcode.com/problems/count-good-numbers/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/count-good-numbers",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "A digit string of length `n` (0-indexed, leading zeros permitted) is **good** if every even index (`0, 2, 4, ...`) holds an even digit (`0, 2, 4, 6, 8` — 5 choices) and every odd index (`1, 3, 5, ...`) holds a prime digit (`2, 3, 5, 7` — 4 choices). Given `n`, return the count of good digit strings modulo `10^9 + 7`.",
      inputFormat: "A single 64-bit integer `n` (`1 <= n <= 10^15`).",
      outputFormat:
        "Return an integer denoting the total number of good digit strings of length `n` modulo `1,000,000,007`.",
      constraints: ["1 <= n <= 10^15"],
      examples: [
        {
          input: "n = 1",
          output: "5",
          explanation: 'Index 0 is even, allowing 5 digits ("0", "2", "4", "6", "8").',
        },
        {
          input: "n = 2",
          output: "20",
          explanation:
            "Index 0 has 5 even choices and index 1 has 4 prime choices: 5 * 4 = 20.",
        },
        {
          input: "n = 5",
          output: "2000",
          explanation:
            "3 even indices (0, 2, 4) and 2 odd indices (1, 3) yield 5^3 * 4^2 = 125 * 16 = 2000.",
        },
      ],
      starterSignatureNote:
        "C++: `int countGoodNumbers(long long n)` | Java: `public int countGoodNumbers(long n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Linear Position-by-Position Modular Multiplication",
      intuition: {
        thinking:
          "Each index `i` from `0` to `n - 1` chooses its digit independently: `5` choices if `i` is even and `4` choices if `i` is odd. Multiplying the choices across all `n` positions gives the answer.",
        coreIdea:
          "Initialize `ans = 1` and loop `i` from `0` to `n - 1`. Multiply `ans` by `5` when `i` is even or by `4` when `i` is odd, reducing modulo `10^9 + 7` at each iteration.",
        whyItWorks:
          "By the fundamental counting principle, independent positional choices multiply together, and modular arithmetic preserves exact remainders under multiplication.",
      },
      visual: {
        title: "Positional Multiplication Trace on n = 1",
        caption: "Loop executes n iterations (1 step for n=1, but 10^15 steps at max constraint).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initialize",
              statusNote: "n = 1, ans = 1, MOD = 10^9 + 7",
              cells: [
                { label: "ans = 1", highlight: "dim" },
                { label: "i = 0", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 0 (even index)",
              statusNote: "even digits = {0,2,4,6,8} (5 choices) -> ans = (1 * 5) % MOD",
              cells: [
                { label: "factor = 5", highlight: "accent" },
                { label: "ans = 5", highlight: "success" },
              ],
            },
            {
              stepTitle: "Loop End (i == n)",
              statusNote: "all positions processed -> return 5",
              cells: [
                { label: "result = 5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Positional Parity", desc: "Even index i multiplies by 5; odd index i multiplies by 4." },
          { label: "Stepwise Modulo", desc: "Keeps intermediate 64-bit product below 5 * (10^9 + 7)." },
        ],
        walkthroughSteps: [
          "Initialize ans = 1 and start scanning i from 0 to n - 1.",
          "At i = 0 (even), multiply ans by 5 modulo 10^9 + 7 to get 5.",
          "For n = 1, the loop finishes immediately and returns 5 (though n = 10^15 requires 10^15 iterations!).",
        ],
      },
      algorithm: {
        steps: [
          "Define `MOD = 1_000_000_007` and initialize 64-bit `ans = 1`.",
          "Loop `i` from `0` to `n - 1`: multiply `ans` by `5` if `i % 2 == 0`, else by `4`.",
          "Take `ans %= MOD` after each multiplication.",
          "Cast `ans` to 32-bit `int` and return.",
        ],
        pseudocode: `function countGoodNumbersBrute(n):
    MOD = 1000000007
    ans = 1
    for i from 0 to n - 1:
        factor = 5 if (i % 2 == 0) else 4
        ans = (ans * factor) % MOD
    return int(ans)`,
      },
      code: {
        cpp: `using namespace std;

class Solution {
public:
    int countGoodNumbers(long long n) {
        constexpr long long MOD = 1000000007LL;
        long long ans = 1;
        for (long long i = 0; i < n; ++i) {
            ans = (ans * ((i % 2 == 0) ? 5LL : 4LL)) % MOD;
        }
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countGoodNumbers(long n) {
        final long MOD = 1_000_000_007L;
        long ans = 1L;
        for (long i = 0; i < n; i++) {
            ans = (ans * ((i % 2 == 0) ? 5L : 4L)) % MOD;
        }
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Because `n` can reach `10^15`, a linear `O(n)` loop would take centuries and immediately trigger TLE.",
          "Multiplying `ans` in 64-bit before `% MOD` avoids 32-bit signed overflow when `ans` approaches `10^9`.",
        ],
        equivalenceNote:
          "Both C++ (`long long`) and Java (`long`) perform identical positional multiplications modulo `10^9 + 7`.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Runs `N` loop iterations—completely infeasible when `N = 10^15`.",
        spaceExplanation: "Uses only scalar variables `ans` and `i`.",
      },
    },
    optimized: {
      label: "Recursive Modular Binary Exponentiation",
      intuition: {
        thinking:
          "We do not need to multiply one digit at a time! The first `(n + 1) / 2` even positions all multiply by `5`, and the `n / 2` odd positions all multiply by `4`, so the answer is simply `(5^evenCount * 4^oddCount) % (10^9 + 7)`.",
        bruteForceBottleneck:
          "Performs up to `10^15` individual multiplications by `5` and `4` sequentially.",
        coreIdea:
          "Compute `evenCount = (n + 1) / 2` and `oddCount = n / 2`. Implement recursive `modPow(base, exp)` which halves `exp` at each call (`half = modPow(base, exp / 2)`, `sq = (half * half) % MOD`, multiplying by `base` when `exp` is odd), then return `(modPow(5, evenCount) * modPow(4, oddCount)) % MOD`.",
        eliminatedWork:
          "Replaces `10^15` sequential steps with two logarithmic `modPow` calls of at most `50` squarings each.",
        techniqueUsed: "Closed-Form Counting + Recursive Modular Exponentiation",
        whyItWorks:
          "In 0-based indexing `0..n-1`, there are `ceil(n / 2) = (n + 1) / 2` even positions and `floor(n / 2) = n / 2` odd positions. Modular exponentiation computes `a^b mod M` in `O(log b)` multiplications, and since `M = 10^9 + 7 < 2^30`, multiplying two remainders `< M` fits cleanly inside signed 64-bit integer (`< 10^18 < 9.22 * 10^18`).",
        comparisonWithBruteForce:
          "Cuts runtime exponentially from `O(N)` (`10^15` ops) down to `O(log N)` (`<= 100` recursive operations).",
      },
      visual: {
        title: "Modular Binary Exponentiation Trace on n = 1",
        caption: "Splits n = 1 into evenCount = 1 and oddCount = 0, evaluating modPow(5,1) * modPow(4,0).",
        spec: {
          kind: "tree",
          viewBoxWidth: 620,
          viewBoxHeight: 225,
          nodes: [
            { id: "root", x: 310, y: 30, label: "n = 1", sub: "even=1, odd=0", highlight: "accent" },
            { id: "e1", x: 170, y: 105, label: "modPow(5, 1)", sub: "ret 5", highlight: "accent" },
            { id: "o0", x: 450, y: 105, label: "modPow(4, 0)", sub: "base -> 1", highlight: "success" },
            { id: "e0", x: 170, y: 185, label: "modPow(5, 0)", sub: "base -> 1", highlight: "warn" },
          ],
          edges: [
            { from: "root", to: "e1", label: "5^1", highlight: true },
            { from: "root", to: "o0", label: "4^0", highlight: true },
            { from: "e1", to: "e0", label: "1*1*5=5", highlight: true },
          ],
        },
        components: [
          { label: "evenCount & oddCount", desc: "evenCount = (n + 1) / 2, oddCount = n / 2 for 0-based indices." },
          { label: "64-Bit Modulo Squaring", desc: "(half * half) % MOD fits in signed 64-bit without overflow since MOD^2 < 10^18." },
        ],
        walkthroughSteps: [
          "For n = 1, compute evenCount = (1 + 1) / 2 = 1 and oddCount = 1 / 2 = 0.",
          "modPow(5, 1) recurses to modPow(5, 0) = 1 and returns (1 * 1 * 5) % MOD = 5.",
          "modPow(4, 0) hits base case and returns 1; multiply (5 * 1) % MOD = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Define `MOD = 1_000_000_007` and helper `modPow(base, exp)`: if `exp == 0`, return `1`.",
          "Recursively compute `half = modPow(base, exp / 2)` and `res = (half * half) % MOD`.",
          "If `exp` is odd, update `res = (res * base) % MOD`; return `res`.",
          "Compute `evenCount = (n + 1) / 2` and `oddCount = n / 2`, then return `(modPow(5, evenCount) * modPow(4, oddCount)) % MOD`.",
        ],
        pseudocode: `function modPow(base, exp, MOD):
    if exp == 0: return 1
    half = modPow(base, exp / 2, MOD)
    res = (half * half) % MOD
    if exp % 2 == 1:
        res = (res * base) % MOD
    return res

function countGoodNumbers(n):
    MOD = 1000000007
    evenCount = (n + 1) / 2
    oddCount = n / 2
    return int((modPow(5, evenCount, MOD) * modPow(4, oddCount, MOD)) % MOD)`,
      },
      code: {
        cpp: `using namespace std;

class Solution {
private:
    static constexpr long long MOD = 1000000007LL;

    static long long modPow(long long base, long long exp) {
        if (exp == 0) return 1LL;
        long long half = modPow(base, exp / 2);
        long long res = (half * half) % MOD;
        if (exp & 1LL) {
            res = (res * (base % MOD)) % MOD;
        }
        return res;
    }

public:
    int countGoodNumbers(long long n) {
        long long evenCount = (n + 1) / 2;
        long long oddCount = n / 2;
        long long ans = (modPow(5LL, evenCount) * modPow(4LL, oddCount)) % MOD;
        return static_cast<int>(ans);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final long MOD = 1_000_000_007L;

    private static long modPow(long base, long exp) {
        if (exp == 0) return 1L;
        long half = modPow(base, exp / 2);
        long res = (half * half) % MOD;
        if ((exp & 1L) != 0) {
            res = (res * (base % MOD)) % MOD;
        }
        return res;
    }

    public int countGoodNumbers(long n) {
        long evenCount = (n + 1) / 2;
        long oddCount = n / 2;
        long ans = (modPow(5L, evenCount) * modPow(4L, oddCount)) % MOD;
        return (int) ans;
    }
}`,
        lineByLineNotes: [
          "Keep `half * half` in 64-bit (`long long` / `long`) before taking `% MOD`; using 32-bit `int` would overflow immediately since `(10^9)^2 = 10^18`.",
          "With `n <= 10^15`, `log2(10^15) < 50`, so recursion uses fewer than 50 stack frames.",
        ],
        equivalenceNote:
          "Both C++ and Java use identical 64-bit recursive binary exponentiation modulo `10^9 + 7`.",
      },
      complexity: {
        time: "O(log N)",
        space: "O(log N)",
        timeExplanation:
          "Both `modPow(5, (N+1)/2)` and `modPow(4, N/2)` halve the exponent on each recursive frame, requiring `<= 50` calls even at `N = 10^15`.",
        spaceExplanation:
          "Recursion call depth is `O(log N)` (`<= 50` frames); iterative modular exponentiation drops this to `O(1)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Multiply `5` or `4` in a linear loop `N` times",
          optimized: "Closed-form `(5^((N+1)/2) * 4^(N/2)) % MOD` via binary exponentiation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)` (TLE for `N = 10^15`)",
          optimized: "`O(log N)` (`<= 50` recursive steps)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)`",
          optimized: "`O(log N)` recursion call stack (`O(1)` if iterative)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Direct simulation of positional choices",
          optimized: "Solves `N = 10^15` in microseconds",
        },
        {
          parameter: "Limitations",
          bruteForce: "Completely unusable beyond `N ~ 10^8`",
          optimized: "Requires 64-bit intermediate products to prevent overflow before `% MOD`",
        },
      ],
      preferableReason:
        "Factoring independent positional choices into two powers and using binary exponentiation reduces `10^15` operations down to ~`50` operations.",
      tradeoffNote:
        "Iterative modular exponentiation achieves the same `O(log N)` runtime with strict `O(1)` stack space, while the recursive version aligns directly with divide-and-conquer recursion training.",
    },
    takeaways: {
      keyConcept:
        "Independent positional choices reduce `N`-step counting to `5^ceil(N/2) * 4^floor(N/2) mod (10^9 + 7)`, evaluated in `O(log N)` via binary exponentiation.",
      algorithmicPattern: "Combinatorial Counting + Modular Binary Exponentiation",
      commonMistakes: [
        "Using `int` for `half * half` before `% MOD`, causing silent overflow (`(10^9)^2 > 2^31 - 1`).",
        "Using `n / 2` for both counts when `n` is odd, forgetting that index `0` makes `evenCount = (n + 1) / 2`.",
        "Thinking `'1'` is prime or `'0'` is excluded: valid even digits are `{0, 2, 4, 6, 8}` (`5`) and valid prime digits are `{2, 3, 5, 7}` (`4`).",
      ],
      edgeCases: [
        "`n = 1`: `evenCount = 1`, `oddCount = 0` -> returns `5`.",
        "`n = 10^15`: `n + 1` stays safely inside signed 64-bit (`10^15 < 9.22 * 10^18`).",
      ],
      interviewTips: [
        "Double-check the digit sets aloud (`0,2,4,6,8` -> 5; `2,3,5,7` -> 4; `1` is NOT prime, and leading `'0'` is explicitly allowed).",
        "Mention how easily the recursive `modPow` translates to an `O(1)`-space iterative `while (exp > 0)` loop.",
      ],
      relatedProblemIds: ["pow(x,n)", "generate-parentheses"],
    },
  },

  {
    id: "reverse-a-stack",
    sequenceNumber: 148,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--implementation-problems",
    topicTitle: "Implementation Problems",
    title: "Reverse a Stack",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/reverse-a-stack",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a stack of integers `st`, reverse the order of its elements **in-place** using **only recursion** and standard stack operations (`push`, `pop`, `top`/`peek`, `empty`). Loop constructs (`for`, `while`, `do`) and auxiliary data structures such as arrays, lists, or queues are disallowed.",
      inputFormat:
        "A stack of integers `st` containing `N` elements (`1 <= N <= 100`).",
      outputFormat:
        "Modify `st` in-place so the original bottom element becomes the top and the original top element becomes the bottom.",
      constraints: [
        "1 <= N <= 100 (where N is the number of elements in the stack)",
        "Must use only recursion (no loops or built-in reverse methods)",
        "Auxiliary space allowed: O(N) (due to recursion stack)",
      ],
      examples: [
        {
          input: "stack = [4, 1, 3, 2]",
          output: "[2, 3, 1, 4]",
          explanation:
            "Every element's stack position flips (the bottom and top elements swap ends, yielding [2, 3, 1, 4]).",
        },
        {
          input: "stack = [10, 20, -5, 7, 15]",
          output: "[15, 7, -5, 20, 10]",
          explanation: "Reversing flips the entire 5-element sequence end-to-end.",
        },
        {
          input: "stack = [100, 90, 80, 70, 60]",
          output: "[60, 70, 80, 90, 100]",
          explanation: "Reversing turns descending stack order into ascending order.",
        },
      ],
      starterSignatureNote:
        "C++: `void reverseStack(stack<int> &st)` | Java: `public void reverseStack(Stack<Integer> st)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Recursive Auxiliary-Buffer Drain and Refill (No Loops)",
      intuition: {
        thinking:
          "If we temporarily move all elements out of `st` into a linear buffer via recursion, popping from the top puts elements into the buffer in reversed order (`[top, ..., bottom]`). Pushing them back sequentially from index `0` reverses the stack!",
        coreIdea:
          "Using pure recursion (zero loops), call `popAll(st, buf)` to pop every element from `st` into an auxiliary `vector`/`ArrayList` `buf`. Then call `pushAll(st, buf, 0)` recursively from index `0` to `buf.size() - 1` so the old top is pushed first (becoming the new bottom).",
        whyItWorks:
          "Popping from a LIFO stack naturally reverses elements into `buf`; pushing from index `0` upward inserts `buf[0]` (old top) at the bottom and `buf[N-1]` (old bottom) at the top.",
      },
      visual: {
        title: "Recursive Drain-and-Refill Trace on stack = [4, 1, 3, 2]",
        caption: "Popping builds buf = [2, 3, 1, 4] (old top first); refilling from index 0 reverses st.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial Stack",
              statusNote: "bottom=4, top=2 (st = [4, 1, 3, 2])",
              cells: [
                { label: "bottom: 4", highlight: "dim" },
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "top: 2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "After Recursive popAll",
              statusNote: "st is empty; buf holds popped order [2, 3, 1, 4]",
              cells: [
                { label: "buf = [2, 3, 1, 4]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "After Recursive pushAll",
              statusNote: "pushed 2, then 3, then 1, then 4 -> st = [2, 3, 1, 4]",
              cells: [
                { label: "bottom: 2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "top: 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "popAll(st, buf)", desc: "Recursively pops st into buf in O(N) without loops." },
          { label: "pushAll(st, buf, idx)", desc: "Recursively pushes buf[0..N-1] onto st, placing old top at bottom." },
        ],
        walkthroughSteps: [
          "popAll pops 2, 3, 1, 4 recursively into buf = [2, 3, 1, 4], emptying st.",
          "pushAll pushes buf[0]=2 first (now bottom), then 3, then 1, then 4.",
          "Stack bottom-to-top is now [2, 3, 1, 4]—completely reversed in O(N) time, though using an extra heap list.",
        ],
      },
      algorithm: {
        steps: [
          "Define `popAll(st, buf)`: if `st.empty()` return; pop `top` into `buf` and recurse `popAll(st, buf)`.",
          "Define `pushAll(st, buf, idx)`: if `idx == buf.size()` return; push `buf[idx]` onto `st` and recurse `pushAll(st, buf, idx + 1)`.",
          "In `reverseStack(st)`: create `buf`, call `popAll(st, buf)`, then call `pushAll(st, buf, 0)`.",
        ],
        pseudocode: `function popAll(st, buf):
    if st.isEmpty(): return
    buf.push(st.pop())
    popAll(st, buf)

function pushAll(st, buf, idx):
    if idx == length(buf): return
    st.push(buf[idx])
    pushAll(st, buf, idx + 1)

function reverseStackBrute(st):
    buf = []
    popAll(st, buf)
    pushAll(st, buf, 0)`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
private:
    static void popAll(stack<int>& st, vector<int>& buf) {
        if (st.empty()) return;
        buf.push_back(st.top());
        st.pop();
        popAll(st, buf);
    }

    static void pushAll(stack<int>& st, const vector<int>& buf, int idx) {
        if (idx == static_cast<int>(buf.size())) return;
        st.push(buf[idx]);
        pushAll(st, buf, idx + 1);
    }

public:
    void reverseStack(stack<int> &st) {
        vector<int> buf;
        popAll(st, buf);
        pushAll(st, buf, 0);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void popAll(Stack<Integer> st, List<Integer> buf) {
        if (st.isEmpty()) return;
        buf.add(st.pop());
        popAll(st, buf);
    }

    private static void pushAll(Stack<Integer> st, List<Integer> buf, int idx) {
        if (idx == buf.size()) return;
        st.push(buf.get(idx));
        pushAll(st, buf, idx + 1);
    }

    public void reverseStack(Stack<Integer> st) {
        List<Integer> buf = new ArrayList<>();
        popAll(st, buf);
        pushAll(st, buf, 0);
    }
}`,
        lineByLineNotes: [
          "Uses zero loop keywords (`for`/`while`), performing drain and refill strictly through tail recursion.",
          "However, allocating `buf` violates the problem's restriction against auxiliary arrays/lists.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack` + `std::vector`) and Java (`Stack` + `ArrayList`) drain and refill identically without loops.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation: "Pops `N` elements into `buf` and pushes `N` elements back in `2N = O(N)` steps.",
        spaceExplanation: "Allocates an `O(N)` auxiliary array `buf` plus `O(N)` call-stack frames.",
      },
    },
    optimized: {
      label: "Pure In-Place Recursion with insertAtBottom (Zero Extra Structures)",
      intuition: {
        thinking:
          "How can we reverse `st` without any extra array or queue? Pop the top element `topVal`, recursively reverse the remaining `N - 1` elements, and then place `topVal` at the very bottom of the reversed stack!",
        bruteForceBottleneck:
          "Relies on an auxiliary heap `vector`/`ArrayList` (`buf`), violating the strict rule against additional data structures.",
        coreIdea:
          "Implement two purely recursive helpers with zero loops and zero extra containers: (1) `reverseStack(st)` pops `topVal`, recursively calls `reverseStack(st)`, then calls `insertAtBottom(st, topVal)`; (2) `insertAtBottom(st, val)` pops until `st` is empty, pushes `val`, and pushes every popped element back on unwind.",
        eliminatedWork:
          "Eliminates all auxiliary heap data structures (`vector`, `ArrayList`, `queue`, or second `stack`), using strictly the recursion call stack.",
        techniqueUsed: "Double Recursion (Recursive Reverse + Recursive Bottom Insertion)",
        whyItWorks:
          "By induction, if `reverseStack` correctly reverses the bottom `N - 1` items, placing the original `topVal` beneath all `N - 1` items yields the exact reversed `N`-element stack. `insertAtBottom` preserves the relative order of all existing elements while placing `val` beneath them.",
        comparisonWithBruteForce:
          "Complies 100% with the strict no-extra-container and no-loop constraint (`O(N)` call-stack space only), trading `O(N)` time (with disallowed buffer) for `O(N^2)` pure-stack operations.",
      },
      visual: {
        title: "Pure Recursion + insertAtBottom Trace on stack = [4, 1, 3, 2]",
        caption: "Each popped item waits on the call stack and is inserted beneath the already-reversed sub-stack.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Unwind stack -> empty",
              statusNote: "call frames hold top=2, then 3, then 1, then 4",
              cells: [
                { label: "st = []", highlight: "dim" },
                { label: "call stack: 2, 3, 1, 4", highlight: "accent" },
              ],
            },
            {
              stepTitle: "2. insertAtBottom(4) & (1)",
              statusNote: "4 placed at bottom -> [4]; then 1 pushed below 4 -> [1, 4]",
              cells: [
                { label: "st = [1, 4]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "3. insertAtBottom(3) & (2)",
              statusNote: "3 placed below [1,4] -> [3,1,4]; 2 placed at bottom -> [2,3,1,4]",
              cells: [
                { label: "bottom: 2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "1", highlight: "success" },
                { label: "top: 4", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "reverseStack(st)", desc: "Pops topVal, reverses remaining N-1 items, then inserts topVal at bottom." },
          { label: "insertAtBottom(st, val)", desc: "Temporarily pops st to reach empty base, pushes val, and restores popped items." },
        ],
        walkthroughSteps: [
          "reverseStack recursively pops 2, 3, 1, 4 until st is empty.",
          "Unwinding from deepest frame inserts 4 ([4]), then 1 at bottom ([1, 4]), then 3 ([3, 1, 4]).",
          "Topmost frame inserts 2 at the very bottom, finishing with st = [2, 3, 1, 4].",
        ],
      },
      algorithm: {
        steps: [
          "Define `insertAtBottom(st, val)`: if `st.empty()`, `st.push(val)` and return.",
          "Otherwise pop `x = st.top()`, recurse `insertAtBottom(st, val)`, and push `x` back.",
          "Define `reverseStack(st)`: if `st.empty()`, return; pop `topVal = st.top()`, recurse `reverseStack(st)`, then call `insertAtBottom(st, topVal)`.",
        ],
        pseudocode: `function insertAtBottom(st, val):
    if st.isEmpty():
        st.push(val)
        return
    x = st.pop()
    insertAtBottom(st, val)
    st.push(x)

function reverseStack(st):
    if st.isEmpty(): return
    topVal = st.pop()
    reverseStack(st)
    insertAtBottom(st, topVal)`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

class Solution {
private:
    static void insertAtBottom(stack<int>& st, int val) {
        if (st.empty()) {
            st.push(val);
            return;
        }
        int x = st.top();
        st.pop();
        insertAtBottom(st, val);
        st.push(x);
    }

public:
    void reverseStack(stack<int> &st) {
        if (st.empty()) return;
        int topVal = st.top();
        st.pop();
        reverseStack(st);
        insertAtBottom(st, topVal);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void insertAtBottom(Stack<Integer> st, int val) {
        if (st.isEmpty()) {
            st.push(val);
            return;
        }
        int x = st.pop();
        insertAtBottom(st, val);
        st.push(x);
    }

    public void reverseStack(Stack<Integer> st) {
        if (st.isEmpty()) return;
        int topVal = st.pop();
        reverseStack(st);
        insertAtBottom(st, topVal);
    }
}`,
        lineByLineNotes: [
          "Zero loops and zero extra containers (`vector`, `ArrayList`, `queue`) are used anywhere—only the implicit JVM/C++ call stack.",
          "Because `insertAtBottom` pops and re-pushes `k` elements on the `k`-th unwind, total stack operations equal `1 + 2 + ... + N = O(N^2)`.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack<int>`) and Java (`java.util.Stack<Integer>`) use identical two-function pure recursion.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "`reverseStack` runs `N` frames; at depth `k`, `insertAtBottom` performs `O(N - k)` pops/pushes, summing to `N(N - 1)/2 = O(N^2)` operations (easily fast for `N <= 100`).",
        spaceExplanation:
          "Peak recursion call-stack depth is `N` frames (`reverseStack` finishes unwinding `k` items before `insertAtBottom` pushes at most `k` frames, or `<= 2N` total), using `O(N)` stack memory and zero heap containers.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Recursive drain to auxiliary array/list + recursive refill",
          optimized: "Pure in-place double recursion (`reverseStack` + `insertAtBottom`)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N)`",
          optimized: "`O(N^2)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` extra array + `O(N)` call stack",
          optimized: "`O(N)` call stack ONLY (zero auxiliary containers)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Linear `O(N)` time if extra arrays were allowed",
          optimized: "Strictly satisfies constraint: zero loops and zero extra data structures",
        },
        {
          parameter: "Limitations",
          bruteForce: "Violates problem rule forbidding arrays, lists, or queues",
          optimized: "Quadratic `O(N^2)` time; unsuitable if `N >= 10^4` (stack overflow risk + slow)",
        },
      ],
      preferableReason:
        "Using `insertAtBottom` is the only solution that satisfies the strict problem constraint (no loops and no extra data structures) while modifying the stack completely in-place.",
      tradeoffNote:
        "Unlike most DSA problems where optimization cuts time, here the constraint forbids extra containers—trading `O(N)` time (with an auxiliary array) for `O(N^2)` time with zero auxiliary containers! If extra queues/stacks were permitted, `O(N)` would win.",
    },
    takeaways: {
      keyConcept:
        "Reversing a stack without extra containers uses two recursive layers: pop everything while descending, then `insertAtBottom` while unwinding.",
      algorithmicPattern: "Pure Recursive Stack Manipulation (`insertAtBottom`)",
      commonMistakes: [
        "Using a `for` or `while` loop inside `insertAtBottom`, violating the recursion-only rule.",
        "Inserting `topVal` back via `st.push(topVal)` directly instead of `insertAtBottom(st, topVal)`, which leaves the stack completely unchanged!",
        "Forgetting to check `if (st.empty()) return;` on an empty stack.",
      ],
      edgeCases: [
        "Single-element stack `[42]`: `reverseStack` pops `42`, calls `reverseStack` on empty, `insertAtBottom(42)` pushes `42` back.",
        "Stack with duplicates or negative numbers (e.g., `[10, 20, -5, 7, 15]`): value-agnostic, reverses purely by LIFO position.",
      ],
      interviewTips: [
        "Draw the `reverseStack` + `insertAtBottom` call frames explicitly so the interviewer sees why `insertAtBottom` reverses order rather than restoring it.",
        "Point out the `O(N^2)` time vs strict no-auxiliary-container trade-off upfront.",
      ],
      relatedProblemIds: ["pow(x,n)", "check-if-there-exists-a-subsequence-with-sum-k"],
    },
  },

  {
    id: "check-if-there-exists-a-subsequence-with-sum-k",
    sequenceNumber: 149,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--subsequence-pattern-problems",
    topicTitle: "Subsequence Pattern Problems",
    title: "Check if there exists a subsequence with sum K",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/check-if-there-exists-a-subsequence-with-sum-k",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array of positive integers `nums` and a target integer `k`, return `true` if there exists at least one subsequence of `nums` whose elements sum to `k`, and `false` otherwise.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 20`, `1 <= nums[i] <= 100`) and target integer `k` (`1 <= k <= 2000`).",
      outputFormat:
        "Return a boolean: `true` if a subsequence summing to `k` exists, otherwise `false`.",
      constraints: [
        "1 <= nums.length <= 20",
        "1 <= nums[i] <= 100",
        "1 <= k <= 2000",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3, 4, 5], k = 8",
          output: "true",
          explanation:
            "Valid subsequences summing to 8 include [1, 2, 5], [1, 3, 4], and [3, 5].",
        },
        {
          input: "nums = [4, 3, 9, 2], k = 10",
          output: "false",
          explanation: "No subsequence of [4, 3, 9, 2] adds up to 10.",
        },
        {
          input: "nums = [1, 10, 4, 5], k = 16",
          output: "true",
          explanation: "The subsequence [1, 10, 5] sums to 1 + 10 + 5 = 16.",
        },
      ],
      starterSignatureNote:
        "C++: `bool checkSubsequenceSum(vector<int>& nums, int k)` | Java: `public boolean checkSubsequenceSum(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Pick / Don't-Pick Recursion (All 2^N Subsequences)",
      intuition: {
        thinking:
          "Every subsequence is formed by deciding at each index `idx` whether to include `nums[idx]` in the running sum or skip it. Evaluating all `2^N` combinations directly finds whether any reaches `k`.",
        coreIdea:
          "Recurse with `(idx, currSum)` from `(0, 0)`. At every index, evaluate both `take = dfs(idx + 1, currSum + nums[idx])` and `skip = dfs(idx + 1, currSum)` all the way down to `idx == n`, where we check `currSum == k`.",
        whyItWorks:
          "Exploring every pick/skip combination visits all `2^N` subsequences of `nums`, guaranteeing a match is discovered if one exists.",
      },
      visual: {
        title: "Exhaustive Pick/Skip Tree on nums = [1, 2, 3, 4, 5], k = 8",
        caption: "Without pruning or short-circuiting, all 2^5 = 32 leaf paths are evaluated even after finding sum = 8.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 270,
          nodes: [
            { id: "r", x: 330, y: 26, label: "idx=0, s=0", highlight: "accent" },
            { id: "t1", x: 185, y: 88, label: "+1 -> s=1", highlight: "accent" },
            { id: "s1", x: 475, y: 88, label: "skip 1 -> s=0", highlight: "accent" },
            { id: "t12", x: 110, y: 156, label: "+2 -> s=3", highlight: "accent" },
            { id: "s12", x: 265, y: 156, label: "skip 2 -> s=1", highlight: "accent" },
            { id: "t35", x: 515, y: 156, label: "+3,+5 -> s=8", highlight: "success" },
            { id: "over", x: 60, y: 230, label: "+3,+4 -> s=10", sub: ">8 still runs", highlight: "warn" },
            { id: "hit1", x: 185, y: 230, label: "skip 3,4 +5 -> 8", sub: "match!", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "t1", label: "take 1", highlight: true },
            { from: "r", to: "s1", label: "skip 1" },
            { from: "t1", to: "t12", label: "take 2", highlight: true },
            { from: "t1", to: "s12", label: "skip 2" },
            { from: "s1", to: "t35", label: "3, 5", highlight: true },
            { from: "t12", to: "over", label: "+3,+4" },
            { from: "t12", to: "hit1", label: "+5", highlight: true },
          ],
        },
        components: [
          { label: "Unpruned Traversal", desc: "Explores branches even when currSum already exceeds k = 8." },
          { label: "Leaf Check", desc: "Evaluates currSum == k only at idx == nums.length." },
        ],
        walkthroughSteps: [
          "Branch from idx=0 into +1 (s=1) and skip 1 (s=0).",
          "Under +1 -> +2 (s=3), branch +3+4 hits s=10 (> 8) yet still explores to idx=5; branch skip 3,4,+5 hits s=8.",
          "Evaluates both take and skip down all 2^5 = 32 paths and returns true.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(nums, idx, currSum, k)`: if `idx == nums.length`, return `currSum == k`.",
          "Evaluate `take = dfs(nums, idx + 1, currSum + nums[idx], k)`.",
          "Evaluate `skip = dfs(nums, idx + 1, currSum, k)`.",
          "Return `take || skip`.",
        ],
        pseudocode: `function checkSubsequenceBrute(nums, idx, currSum, k):
    if idx == length(nums):
        return currSum == k
    take = checkSubsequenceBrute(nums, idx + 1, currSum + nums[idx], k)
    skip = checkSubsequenceBrute(nums, idx + 1, currSum, k)
    return take or skip`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static bool dfs(const vector<int>& nums, int idx, int currSum, int k) {
        if (idx == static_cast<int>(nums.size())) {
            return currSum == k;
        }
        // Exhaustively evaluates both branches without early exit or pruning
        bool take = dfs(nums, idx + 1, currSum + nums[idx], k);
        bool skip = dfs(nums, idx + 1, currSum, k);
        return take || skip;
    }

public:
    bool checkSubsequenceSum(vector<int>& nums, int k) {
        return dfs(nums, 0, 0, k);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean dfs(int[] nums, int idx, int currSum, int k) {
        if (idx == nums.length) {
            return currSum == k;
        }
        // Exhaustively evaluates both branches without early exit or pruning
        boolean take = dfs(nums, idx + 1, currSum + nums[idx], k);
        boolean skip = dfs(nums, idx + 1, currSum, k);
        return take || skip;
    }

    public boolean checkSubsequenceSum(int[] nums, int k) {
        return dfs(nums, 0, 0, k);
    }
}`,
        lineByLineNotes: [
          "Assigning `take` and `skip` to separate variables before `||` forces both subtrees to execute completely—visiting all `2^N` leaves.",
          "Because `nums[i] >= 1`, any branch with `currSum > k` can never return to `k`, yet this brute force explores it anyway.",
        ],
        equivalenceNote:
          "Both C++ and Java exhaustively recurse through all `2^N` pick/skip combinations and compare `currSum == k` at leaves.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Always visits all `2^(N + 1) - 1` nodes of the recursion tree (`~2 * 10^6` calls when `N = 20`).",
        spaceExplanation: "Recursion call stack depth equals `N`.",
      },
    },
    optimized: {
      label: "Pruned Short-Circuiting Recursion with (idx, rem) Memoization",
      intuition: {
        thinking:
          "Two huge observations slash work: (1) once `rem == 0` we can immediately return `true` and short-circuit `||`, and if `rem < 0` (since all `nums[i] >= 1`) we prune immediately; (2) distinct subsets often land on the exact same `(idx, rem)` state!",
        bruteForceBottleneck:
          "Re-computes overlapping `(idx, rem)` subproblems exponentially, never prunes overshoots (`rem < 0`), and never short-circuits when the first match is found.",
        coreIdea:
          "Track remaining sum `rem` from `k` downward with an `N x (k + 1)` memo table `dp`. Return `true` immediately when `rem == 0`, return `false` when `rem < 0` or `idx == n`, check `dp[idx][rem]`, and evaluate `solve(idx + 1, rem - nums[idx]) || solve(idx + 1, rem)` with short-circuiting.",
        eliminatedWork:
          "Eliminates duplicate `(idx, rem)` subtrees via DP caching, halts immediately on `rem == 0` or `rem < 0`, and stops searching the moment any valid subsequence succeeds.",
        techniqueUsed: "Top-Down Subset-Sum Memoization + Short-Circuit Pruning",
        whyItWorks:
          "Because every `nums[i]` is positive, `rem` strictly decreases whenever an element is taken; once `rem < 0`, no future addition can recover `0`. Furthermore, whether `nums[idx..n-1]` can form `rem` depends solely on `(idx, rem)`, so caching each state reduces unique work to at most `N * k` transitions.",
        comparisonWithBruteForce:
          "Improves worst-case complexity from exponential `O(2^N)` to pseudo-polynomial `O(N * k)` (`<= 40,000` states for `N = 20, k = 2000`), scaling cleanly even if `N` grows to `200`.",
      },
      visual: {
        title: "Memoized & Pruned State Table on nums = [1, 2, 3, 4, 5], k = 8",
        caption: "State (idx, rem) short-circuits on rem == 0 and caches impossible pairs.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["idx=0 (v=1)", "idx=1 (v=2)", "idx=2 (v=3)", "idx=3 (v=4)", "idx=4 (v=5)"],
          colHeaders: ["rem=0", "rem=3", "rem=5", "rem=7", "rem=8"],
          cells: [
            [
              { value: "T (base)", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "T", highlight: "success" },
            ],
            [
              { value: "T (base)", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
              { value: "T", highlight: "accent" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "T (base)", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "T", highlight: "accent" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "T (base)", highlight: "success" },
              { value: "F (cache)", highlight: "warn" },
              { value: "T", highlight: "accent" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
            [
              { value: "T (base)", highlight: "success" },
              { value: "F", highlight: "dim" },
              { value: "T (5-5=0)", highlight: "success" },
              { value: "-", highlight: "dim" },
              { value: "-", highlight: "dim" },
            ],
          ],
          footnote: "Short-circuiting along [1, 2, 5] resolves (0,8)->(1,7)->(2,5)->(3,5)->(4,5)->rem=0 immediately.",
        },
        components: [
          { label: "rem == 0 Base Case", desc: "Returns true immediately without visiting suffix indices." },
          { label: "dp[idx][rem] Cache", desc: "Stores -1 (unvisited), 0 (false), or 1 (true) per (idx, rem) pair." },
        ],
        walkthroughSteps: [
          "Start at (idx=0, rem=8): take 1 -> (1, 7), take 2 -> (2, 5), take 3 -> (3, 2), take 4 -> rem=-2 (pruned!).",
          "Backtrack to (2, 5) and skip 3 -> (3, 5); skip 4 -> (4, 5); take 5 -> rem=0 returns true!",
          "Short-circuit || propagates true straight back up to (0, 8), leaving most of the table unvisited.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `dp[n][k + 1]` initialized to `-1`.",
          "In `solve(idx, rem)`: if `rem == 0`, return `true`; if `rem < 0 || idx == n`, return `false`.",
          "If `dp[idx][rem] != -1`, return `dp[idx][rem] == 1`.",
          "Compute `ok = solve(idx + 1, rem - nums[idx]) || solve(idx + 1, rem)`, store `dp[idx][rem] = ok ? 1 : 0`, and return `ok`.",
        ],
        pseudocode: `function checkSubsequenceSum(nums, k):
    dp = table[n][k + 1] filled with -1
    function solve(idx, rem):
        if rem == 0: return true
        if rem < 0 or idx == length(nums): return false
        if dp[idx][rem] != -1: return dp[idx][rem] == 1
        ok = solve(idx + 1, rem - nums[idx]) or solve(idx + 1, rem)
        dp[idx][rem] = 1 if ok else 0
        return ok
    return solve(0, k)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static bool solve(const vector<int>& nums, int idx, int rem, vector<vector<int>>& dp) {
        if (rem == 0) return true;
        if (rem < 0 || idx == static_cast<int>(nums.size())) return false;
        if (dp[idx][rem] != -1) return dp[idx][rem] == 1;

        // Short-circuit OR stops immediately upon finding the first valid subsequence
        bool ok = solve(nums, idx + 1, rem - nums[idx], dp) ||
                  solve(nums, idx + 1, rem, dp);
        dp[idx][rem] = ok ? 1 : 0;
        return ok;
    }

public:
    bool checkSubsequenceSum(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        vector<vector<int>> dp(n, vector<int>(k + 1, -1));
        return solve(nums, 0, k, dp);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean solve(int[] nums, int idx, int rem, int[][] dp) {
        if (rem == 0) return true;
        if (rem < 0 || idx == nums.length) return false;
        if (dp[idx][rem] != -1) return dp[idx][rem] == 1;

        // Short-circuit OR stops immediately upon finding the first valid subsequence
        boolean ok = solve(nums, idx + 1, rem - nums[idx], dp) ||
                     solve(nums, idx + 1, rem, dp);
        dp[idx][rem] = ok ? 1 : 0;
        return ok;
    }

    public boolean checkSubsequenceSum(int[] nums, int k) {
        int n = nums.length;
        int[][] dp = new int[n][k + 1];
        for (int[] row : dp) Arrays.fill(row, -1);
        return solve(nums, 0, k, dp);
    }
}`,
        lineByLineNotes: [
          "Short-circuiting with `||` guarantees that once any valid subsequence hits `rem == 0`, zero remaining branches are explored.",
          "Memoization table `dp[n][k + 1]` prevents exponential blowup when no valid subsequence exists (`false` case).",
        ],
        equivalenceNote:
          "Both C++ and Java implement identical top-down `(idx, rem)` memoization with `rem == 0` and `rem < 0` pruning.",
      },
      complexity: {
        time: "O(N * k)",
        space: "O(N * k)",
        timeExplanation:
          "At most `N * k` distinct `(idx, rem)` states exist (`1 <= rem <= k`), and each is computed at most once in `O(1)` time.",
        spaceExplanation:
          "Stores an `N x (k + 1)` memoization table plus `O(N)` recursion stack frames (can be reduced to `O(k)` via 1D bottom-up DP).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unpruned pick/skip recursion visiting all `2^N` leaves",
          optimized: "Pruned short-circuiting recursion + `(idx, rem)` memoization",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(2^N)`",
          optimized: "`O(N * k)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` recursion stack",
          optimized: "`O(N * k)` memo table + `O(N)` stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "`O(N)` space; no `dp` table when `k` is huge and `N` is tiny",
          optimized: "Avoids duplicate subproblems and exits on first match; scales to `N = 200+`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Exponentially slow (`2^N`) on `false` inputs even with `N = 30`",
          optimized: "Pseudo-polynomial in `k`; if `k = 10^9` and `N = 20`, recursion without table (or meet-in-the-middle) uses less memory",
        },
      ],
      preferableReason:
        "With `N <= 20` and `k <= 2000`, `O(N * k)` memoized recursion visits at most `40,000` states (vs `1,048,576` in brute force) and short-circuits immediately on the first match.",
      tradeoffNote:
        "If `k` were very large (e.g., `10^9`) while `N <= 20`, `dp[N][k + 1]` would not fit in RAM—in that regime, pruned backtracking without a table (or Meet-in-the-Middle in `O(2^(N/2))`) is preferred over 2D DP.",
    },
    takeaways: {
      keyConcept:
        "Decision problems ('does at least one exist?') should short-circuit as soon as `true` is found, and overlapping `(idx, rem)` subproblems collapse under memoization.",
      algorithmicPattern: "Pick / Don't-Pick Recursion + Top-Down Subset-Sum DP",
      commonMistakes: [
        "Evaluating `boolean left = ...; boolean right = ...; return left || right;` instead of inline `||`, which disables short-circuiting.",
        "Forgetting that `nums[i] >= 1` is required to prune `rem < 0`—if negative numbers were allowed, `rem < 0` could recover later!",
      ],
      edgeCases: [
        "Target exceeds total sum of `nums`: returns `false` cleanly after exhausting combinations (or via quick sum pre-check).",
        "Single element matching `k` (`nums = [5], k = 5`): returns `true` immediately when picked.",
      ],
      interviewTips: [
        "Highlight the subtle difference between decision (short-circuit `||`) and counting (`+` both branches, cannot short-circuit).",
        "Mention how easily top-down `dp[N][k+1]` converts to a 1D `bool dp[k+1]` array updated backwards from `k` down to `nums[i]`.",
      ],
      relatedProblemIds: [
        "count-all-subsequences-with-sum-k",
        "combination-sum",
        "power-set",
      ],
    },
  },

  {
    id: "count-all-subsequences-with-sum-k",
    sequenceNumber: 150,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--subsequence-pattern-problems",
    topicTitle: "Subsequence Pattern Problems",
    title: "Count all subsequences with sum K",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-all-subsequences-with-sum-k",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array of positive integers `nums` and a target integer `k`, return the total count of non-empty subsequences of `nums` whose elements add up to `k`.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 20`, `1 <= nums[i] <= 100`) and target integer `k` (`1 <= k <= 2000`).",
      outputFormat:
        "Return an integer equal to the number of subsequences of `nums` summing to `k`.",
      constraints: [
        "1 <= nums.length <= 20",
        "1 <= nums[i] <= 100",
        "1 <= k <= 2000",
      ],
      examples: [
        {
          input: "nums = [4, 9, 2, 5, 1], k = 10",
          output: "2",
          explanation: "Two subsequences sum to 10: [9, 1] and [4, 5, 1].",
        },
        {
          input: "nums = [4, 2, 10, 5, 1, 3], k = 5",
          output: "3",
          explanation: "Three subsequences sum to 5: [4, 1], [2, 3], and [5].",
        },
        {
          input: "nums = [1, 10, 4, 5], k = 16",
          output: "1",
          explanation: "Only [1, 10, 5] sums to 16.",
        },
      ],
      starterSignatureNote:
        "C++: `int countSubsequenceWithTargetSum(vector<int>& nums, int k)` | Java: `public int countSubsequenceWithTargetSum(int[] nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Exhaustive Pick / Don't-Pick Count Recursion",
      intuition: {
        thinking:
          "Unlike existence checking, counting ALL subsequences with sum `k` cannot stop after finding the first match. Every binary choice at index `idx` splits the count into `count(take) + count(skip)`.",
        coreIdea:
          "Define `dfs(idx, currSum)` returning `1` when `idx == n` and `currSum == k`, else `0`. At internal indices, return `dfs(idx + 1, currSum + nums[idx]) + dfs(idx + 1, currSum)`.",
        whyItWorks:
          "Every subsequence corresponds to a unique root-to-leaf path, so summing `1` over all leaves with `currSum == k` counts every valid subsequence exactly once.",
      },
      visual: {
        title: "Full Pick/Skip Count Tree on nums = [4, 9, 2, 5, 1], k = 10",
        caption: "Both branches are summed across all 2^5 = 32 leaf paths, returning 1 + 1 = 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 270,
          nodes: [
            { id: "r", x: 330, y: 26, label: "idx=0, sum=0", highlight: "accent" },
            { id: "t4", x: 175, y: 90, label: "+4 -> sum=4", highlight: "accent" },
            { id: "s4", x: 485, y: 90, label: "skip 4 -> sum=0", highlight: "accent" },
            { id: "t49", x: 90, y: 162, label: "+9 -> sum=13", sub: ">10 still explores", highlight: "warn" },
            { id: "s49", x: 255, y: 162, label: "skip 9,2 -> sum=4", highlight: "accent" },
            { id: "s4t9", x: 485, y: 162, label: "+9 -> sum=9", highlight: "accent" },
            { id: "hitA", x: 255, y: 236, label: "[4, 5, 1] -> +1", highlight: "success" },
            { id: "hitB", x: 485, y: 236, label: "[9, 1] -> +1", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "t4", label: "take 4", highlight: true },
            { from: "r", to: "s4", label: "skip 4", highlight: true },
            { from: "t4", to: "t49", label: "+9" },
            { from: "t4", to: "s49", label: "skip 9,2", highlight: true },
            { from: "s4", to: "s4t9", label: "take 9", highlight: true },
            { from: "s49", to: "hitA", label: "+5, +1", highlight: true },
            { from: "s4t9", to: "hitB", label: "skip 2,5, +1", highlight: true },
          ],
        },
        components: [
          { label: "Additive Merge", desc: "Combines counts from take and skip subtrees via +." },
          { label: "Leaf Equality Check", desc: "Evaluates currSum == k at idx == n without pruning sum > k." },
        ],
        walkthroughSteps: [
          "From root (0, 0), taking 4 leads through skip 9, skip 2, +5, +1 to leaf [4, 5, 1] (+1).",
          "Skipping 4 and taking 9 leads through skip 2, skip 5, +1 to leaf [9, 1] (+1).",
          "Dead subtrees like 4+9=13 also finish down to idx == 5, finally summing to 2.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(nums, idx, currSum, k)`.",
          "If `idx == nums.length`, return `1` if `currSum == k` else `0`.",
          "Return `dfs(nums, idx + 1, currSum + nums[idx], k) + dfs(nums, idx + 1, currSum, k)`.",
        ],
        pseudocode: `function countBrute(nums, idx, currSum, k):
    if idx == length(nums):
        return 1 if currSum == k else 0
    return countBrute(nums, idx + 1, currSum + nums[idx], k)
         + countBrute(nums, idx + 1, currSum, k)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static int dfs(const vector<int>& nums, int idx, int currSum, int k) {
        if (idx == static_cast<int>(nums.size())) {
            return (currSum == k) ? 1 : 0;
        }
        return dfs(nums, idx + 1, currSum + nums[idx], k) +
               dfs(nums, idx + 1, currSum, k);
    }

public:
    int countSubsequenceWithTargetSum(vector<int>& nums, int k) {
        return dfs(nums, 0, 0, k);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static int dfs(int[] nums, int idx, int currSum, int k) {
        if (idx == nums.length) {
            return (currSum == k) ? 1 : 0;
        }
        return dfs(nums, idx + 1, currSum + nums[idx], k) +
               dfs(nums, idx + 1, currSum, k);
    }

    public int countSubsequenceWithTargetSum(int[] nums, int k) {
        return dfs(nums, 0, 0, k);
    }
}`,
        lineByLineNotes: [
          "Explores every `2^N` path regardless of whether `currSum` already exceeds `k` or whether `(idx, currSum)` was already computed.",
          "Because `N <= 20` and `k <= 2000`, the return count fits comfortably in a 32-bit signed `int` (`<= 2^20`).",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical exhaustive binary summation across all `2^N` paths.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Visits all `2^(N + 1) - 1` recursion states without pruning or caching.",
        spaceExplanation: "Call stack depth equals `N`.",
      },
    },
    optimized: {
      label: "Pruned Counting Recursion + (idx, rem) Memoization",
      intuition: {
        thinking:
          "When all numbers are strictly positive (`nums[i] >= 1`), hitting `rem == 0` means no more elements may be added, and hitting `rem < 0` means that branch is dead. Caching `(idx, rem)` avoids recounting identical suffix problems!",
        bruteForceBottleneck:
          "Continues exploring after `currSum > k`, keeps recursing after `currSum == k`, and recomputes repeated `(idx, rem)` pairs exponentially.",
        coreIdea:
          "Recurse with remaining target `rem` starting at `k` and memoize into `dp[n][k + 1]`. Return `1` immediately when `rem == 0`, return `0` when `rem < 0 || idx == n`, and otherwise cache and return `solve(idx + 1, rem - nums[idx]) + solve(idx + 1, rem)`.",
        eliminatedWork:
          "Prunes overshoot and already-satisfied suffixes immediately and computes each `(idx, rem)` subproblem at most once.",
        techniqueUsed: "Top-Down Count Subset-Sum DP + Positivity Pruning",
        whyItWorks:
          "Because every `nums[i] >= 1` and `k >= 1`, once `rem == 0` any further non-empty selection increases sum beyond `k`, so skipping all remaining elements is the sole valid completion (`1` way). And the number of subsets of `nums[idx..n-1]` summing to `rem` depends solely on `(idx, rem)`.",
        comparisonWithBruteForce:
          "Slashes worst-case complexity from `O(2^N)` (`~2 * 10^6` nodes at `N = 20`) to `O(N * k)` (`<= 40,000` states).",
      },
      visual: {
        title: "Memoized Count Table Trace on nums = [4, 9, 2, 5, 1], k = 10",
        caption: "Pruning rem == 0 (-> 1) and rem < 0 (-> 0) plus caching (idx, rem) drops work to O(N * k).",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["idx=0 (4)", "idx=1 (9)", "idx=2 (2)", "idx=3 (5)", "idx=4 (1)"],
          colHeaders: ["rem=0", "rem=1", "rem=5", "rem=6", "rem=10"],
          cells: [
            [
              { value: "1", highlight: "success" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "2", highlight: "success" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "1", highlight: "accent" },
              { value: "1", highlight: "accent" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1", highlight: "accent" },
              { value: "0", highlight: "dim" },
              { value: "1", highlight: "accent" },
              { value: "0", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1", highlight: "accent" },
              { value: "0", highlight: "dim" },
              { value: "1", highlight: "accent" },
              { value: "0", highlight: "dim" },
            ],
            [
              { value: "1", highlight: "success" },
              { value: "1", highlight: "success" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
              { value: "0", highlight: "dim" },
            ],
          ],
          footnote: "dp[0][10] = take 4 (dp[1][6] = 1 via [5,1]) + skip 4 (dp[1][10] = 1 via [9,1]) = 2.",
        },
        components: [
          { label: "dp[idx][rem]", desc: "Caches exact number of ways nums[idx..n-1] can form rem." },
          { label: "rem == 0 Shortcut", desc: "Valid only because every nums[i] >= 1 (zero elements are disallowed by constraints)." },
        ],
        walkthroughSteps: [
          "From (0, 10), take 4 moves to (1, 6), which reaches [5, 1] -> rem=0 returns 1.",
          "Skip 4 moves to (1, 10), where take 9 moves to (2, 1) -> skip 2,5 -> take 1 -> rem=0 returns 1.",
          "Overshoots (e.g. rem = 10 - 4 - 9 = -3) return 0 immediately; total at (0, 10) = 1 + 1 = 2.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dp[n][k + 1]` with `-1`.",
          "In `solve(idx, rem)`: if `rem == 0`, return `1`; if `rem < 0 || idx == n`, return `0`.",
          "If `dp[idx][rem] != -1`, return `dp[idx][rem]`.",
          "Compute `dp[idx][rem] = solve(idx + 1, rem - nums[idx]) + solve(idx + 1, rem)` and return it.",
        ],
        pseudocode: `function countSubsequenceWithTargetSum(nums, k):
    dp = table[n][k + 1] filled with -1
    function solve(idx, rem):
        if rem == 0: return 1
        if rem < 0 or idx == length(nums): return 0
        if dp[idx][rem] != -1: return dp[idx][rem]
        dp[idx][rem] = solve(idx + 1, rem - nums[idx]) + solve(idx + 1, rem)
        return dp[idx][rem]
    return solve(0, k)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static int solve(const vector<int>& nums, int idx, int rem, vector<vector<int>>& dp) {
        // Valid early stop because constraints guarantee nums[i] >= 1 and k >= 1
        if (rem == 0) return 1;
        if (rem < 0 || idx == static_cast<int>(nums.size())) return 0;
        if (dp[idx][rem] != -1) return dp[idx][rem];

        int take = solve(nums, idx + 1, rem - nums[idx], dp);
        int skip = solve(nums, idx + 1, rem, dp);
        return dp[idx][rem] = take + skip;
    }

public:
    int countSubsequenceWithTargetSum(vector<int>& nums, int k) {
        int n = static_cast<int>(nums.size());
        vector<vector<int>> dp(n, vector<int>(k + 1, -1));
        return solve(nums, 0, k, dp);
    }
};`,
        java: `import java.util.*;

class Solution {
    private static int solve(int[] nums, int idx, int rem, int[][] dp) {
        // Valid early stop because constraints guarantee nums[i] >= 1 and k >= 1
        if (rem == 0) return 1;
        if (rem < 0 || idx == nums.length) return 0;
        if (dp[idx][rem] != -1) return dp[idx][rem];

        int take = solve(nums, idx + 1, rem - nums[idx], dp);
        int skip = solve(nums, idx + 1, rem, dp);
        return dp[idx][rem] = take + skip;
    }

    public int countSubsequenceWithTargetSum(int[] nums, int k) {
        int n = nums.length;
        int[][] dp = new int[n][k + 1];
        for (int[] row : dp) Arrays.fill(row, -1);
        return solve(nums, 0, k, dp);
    }
}`,
        lineByLineNotes: [
          "Warning for generalized inputs: if `0`s were allowed in `nums`, returning `1` at `rem == 0` early would undercount subsets that append trailing `0`s—then you must wait until `idx == n`!",
          "Here `1 <= nums[i] <= 100`, so `rem == 0` guarantees no suffix element can ever be picked.",
        ],
        equivalenceNote:
          "Both C++ and Java memoize identical `(idx, rem)` states and compute exact integer counts.",
      },
      complexity: {
        time: "O(N * k)",
        space: "O(N * k)",
        timeExplanation:
          "Each of the at most `N * k` reachable `(idx, rem)` states is evaluated once with `O(1)` transition work.",
        spaceExplanation:
          "Requires `N x (k + 1)` DP storage plus `O(N)` call-stack depth (compressible to `O(k)` via 1D bottom-up DP).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Exhaustive `2^N` pick/skip recursion",
          optimized: "Positivity-pruned recursion with `(idx, rem)` memoization",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(2^N)`",
          optimized: "`O(N * k)`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N)` call stack",
          optimized: "`O(N * k)` memo table + `O(N)` stack",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal memory (`O(N)`); handles arbitrary negative/zero elements without modifying base cases",
          optimized: "Eliminates overlapping subtrees and scales linearly with `N` for bounded `k`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out once `N >= 25`",
          optimized: "`rem == 0` shortcut requires strictly positive `nums[i]`; table size grows with `k`",
        },
      ],
      preferableReason:
        "Top-down `(idx, rem)` memoization reduces exponential `O(2^N)` subset enumeration to pseudo-polynomial `O(N * k)`.",
      tradeoffNote:
        "If `nums` could contain zeros or negatives, drop the `rem == 0` early return and shift sums or only check `rem == 0` at `idx == n`; for huge `N` and moderate `k`, a 1D bottom-up `dp[k+1]` array saves `N`x memory.",
    },
    takeaways: {
      keyConcept:
        "Counting subsequences with target sum replaces `take || skip` with `take + skip`, and memoizing `(idx, rem)` prevents exponential re-evaluation.",
      algorithmicPattern: "Count Subsets Recursion + Top-Down DP",
      commonMistakes: [
        "Returning `1` early at `rem == 0` when `nums` might contain `0`s—which misses extra combinations formed by including/excluding `0`s!",
        "Using `int` overflow if `N` were large (e.g., `N > 30`) without modulo `10^9 + 7`; safe here because `N <= 20` (`2^20 < 1.05 * 10^6`).",
      ],
      edgeCases: [
        "All elements larger than `k` (e.g. `[20, 30], k = 10`): immediately prunes every pick via `rem < 0` and returns `0`.",
        "Multiple valid combinations overlapping (e.g. `[1, 2, 3, 4, 5, 6, 7], k = 7`): correctly counts all `5` distinct subsets (`[7], [1,6], [2,5], [3,4], [1,2,4]`).",
      ],
      interviewTips: [
        "Proactively mention the `nums[i] == 0` caveat for `if (rem == 0) return 1`—interviewers frequently ask 'what if zeros are present?' as a follow-up.",
        "Point out how changing `+` to `||` links this problem directly to 'Check if there exists a subsequence with sum K'.",
      ],
      relatedProblemIds: [
        "check-if-there-exists-a-subsequence-with-sum-k",
        "combination-sum",
        "subsets-i",
      ],
    },
  },

  {
    id: "generate-binary-strings-without-consecutive-1s",
    sequenceNumber: 151,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--subsequence-pattern-problems",
    topicTitle: "Subsequence Pattern Problems",
    title: "Generate Binary Strings Without Consecutive 1s",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Strings"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/generate-binary-strings-without-consecutive-1s",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer `n`, generate all binary strings of length `n` that contain **no two adjacent `'1'` characters**, returned in strictly lexicographically increasing order.",
      inputFormat: "A positive integer `n` (`1 <= n <= 20`).",
      outputFormat:
        "Return a list of all valid binary strings of length `n` sorted lexicographically.",
      constraints: ["1 <= n <= 20"],
      examples: [
        {
          input: "n = 3",
          output: '["000", "001", "010", "100", "101"]',
          explanation:
            "Out of 8 binary strings of length 3, 011, 110, and 111 contain adjacent 1s, leaving 5 valid strings.",
        },
        {
          input: "n = 2",
          output: '["00", "01", "10"]',
          explanation: 'Only "11" has consecutive 1s.',
        },
        {
          input: "n = 1",
          output: '["0", "1"]',
          explanation: "Both 1-character binary strings are valid.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<string> generateBinaryStrings(int n)` | Java: `public List<String> generateBinaryStrings(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Generate All 2^n Binary Strings + Adjacent-1s Filter",
      intuition: {
        thinking:
          "How can we find every valid length-`n` binary string directly? Generate all `2^n` binary strings in lexicographical `'0' -> '1'` order and filter out any string containing `\"11\"`.",
        coreIdea:
          "Recurse from length `0` to `n`, branching `'0'` first and `'1'` second. At leaf length `n`, scan `curr` to check whether `curr[i] == '1' && curr[i + 1] == '1'` occurs anywhere; append `curr` to `ans` only if no adjacent `'1'`s exist.",
        whyItWorks:
          "Branching `'0'` before `'1'` explores all `2^n` strings in natural lexicographical order, and scanning each leaf catches every consecutive-`1` violation.",
      },
      visual: {
        title: "Generate-and-Filter Trace on n = 3",
        caption: "All 8 binary strings are built first; 3 containing \"11\" are discarded at the leaves.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: 'Leaves "000", "001", "010"',
              statusNote: 'none contain "11" -> all 3 kept',
              cells: [
                { label: '"000" keep', highlight: "success" },
                { label: '"001" keep', highlight: "success" },
                { label: '"010" keep', highlight: "success" },
              ],
            },
            {
              stepTitle: 'Leaf "011"',
              statusNote: 'adjacent 1s at indices 1,2 -> rejected',
              cells: [
                { label: '"011" -> drop', highlight: "error" },
              ],
            },
            {
              stepTitle: 'Leaves "100", "101", "110", "111"',
              statusNote: '"100" & "101" kept; "110" & "111" rejected -> 5 valid strings',
              cells: [
                { label: '"100" keep', highlight: "success" },
                { label: '"101" keep', highlight: "success" },
                { label: '"110" drop', highlight: "error" },
                { label: '"111" drop', highlight: "error" },
              ],
            },
          ],
        },
        components: [
          { label: "Full 2^n Generator", desc: "Builds every binary string regardless of prior characters." },
          { label: "Adjacency Validator", desc: "Scans O(n) pairs at every leaf for '11'." },
        ],
        walkthroughSteps: [
          'For n = 3, generate all 2^3 = 8 strings in lexicographical order "000".."111".',
          'Scan each completed string: "011", "110", and "111" fail the consecutive-1s check.',
          'Return the 5 surviving strings: ["000", "001", "010", "100", "101"].',
        ],
      },
      algorithm: {
        steps: [
          "Define `hasNoAdjacentOnes(s)` checking that no `i` has `s[i] == '1' && s[i + 1] == '1'`.",
          "Define `dfs(n, curr, ans)`: if `curr.length == n`, add `curr` iff `hasNoAdjacentOnes(curr)`.",
          "Branch `'0'` first (push, recurse, pop), then branch `'1'` (push, recurse, pop).",
          "Return `ans`.",
        ],
        pseudocode: `function valid(s):
    for i from 0 to length(s) - 2:
        if s[i] == '1' and s[i + 1] == '1': return false
    return true

function generateBrute(n, curr, ans):
    if length(curr) == n:
        if valid(curr): ans.push(copy(curr))
        return
    curr.push('0'); generateBrute(n, curr, ans); curr.pop()
    curr.push('1'); generateBrute(n, curr, ans); curr.pop()`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool valid(const string& s) {
        for (int i = 0; i + 1 < static_cast<int>(s.size()); ++i) {
            if (s[i] == '1' && s[i + 1] == '1') return false;
        }
        return true;
    }

    static void dfs(int n, string& curr, vector<string>& ans) {
        if (static_cast<int>(curr.size()) == n) {
            if (valid(curr)) ans.push_back(curr);
            return;
        }
        curr.push_back('0');
        dfs(n, curr, ans);
        curr.pop_back();

        curr.push_back('1');
        dfs(n, curr, ans);
        curr.pop_back();
    }

public:
    vector<string> generateBinaryStrings(int n) {
        vector<string> ans;
        string curr;
        curr.reserve(n);
        dfs(n, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static boolean valid(StringBuilder s) {
        for (int i = 0; i + 1 < s.length(); i++) {
            if (s.charAt(i) == '1' && s.charAt(i + 1) == '1') return false;
        }
        return true;
    }

    private static void dfs(int n, StringBuilder curr, List<String> ans) {
        if (curr.length() == n) {
            if (valid(curr)) ans.add(curr.toString());
            return;
        }
        curr.append('0');
        dfs(n, curr, ans);
        curr.deleteCharAt(curr.length() - 1);

        curr.append('1');
        dfs(n, curr, ans);
        curr.deleteCharAt(curr.length() - 1);
    }

    public List<String> generateBinaryStrings(int n) {
        List<String> ans = new ArrayList<>();
        dfs(n, new StringBuilder(n), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Builds all `2^n` strings (`1,048,576` leaves at `n = 20`) even though only `F_{22} = 17,711` are valid.",
          "Every leaf also pays an extra `O(n)` scan to reject invalid strings.",
        ],
        equivalenceNote:
          "Both C++ and Java explore `'0'` before `'1'` across all `2^n` strings and apply identical adjacency validation.",
      },
      complexity: {
        time: "O(n * 2^n)",
        space: "O(n)",
        timeExplanation:
          "Visits all `2^n` binary leaves and scans up to `n - 1` adjacent pairs per leaf.",
        spaceExplanation:
          "Auxiliary recursion depth and mutable buffer take `O(n)` space (excluding output list).",
      },
    },
    optimized: {
      label: "State-Constrained Fibonacci Backtracking (Zero Invalid Branches)",
      intuition: {
        thinking:
          "Why build strings starting with `\"11...\"` only to throw them away later? If the previous character was `'1'`, `'1'` is forbidden right now—only `'0'` is legal!",
        bruteForceBottleneck:
          "Generates `2^n` leaves including huge invalid subtrees like `\"11...\"` (which accounts for 25% of all strings immediately!) and runs an extra `O(n)` check per leaf.",
        coreIdea:
          "In `dfs(n, curr, ans)`, always try appending `'0'` first. Only try appending `'1'` when `curr.empty() || curr.back() != '1'`. Because `'0'` precedes `'1'` and no `'11'` transition is ever taken, every leaf reached at `curr.length == n` is guaranteed valid and already sorted lexicographically!",
        eliminatedWork:
          "Prunes all subtrees containing `\"11\"` at creation and deletes the `O(n)` leaf validation scan, dropping `2^20 = 1,048,576` leaves down to `F_{22} = 17,711` (~59x fewer!).",
        techniqueUsed: "Constrained Prefix Backtracking (Fibonacci Tree Pruning)",
        whyItWorks:
          "Let `a(n)` be the count of valid length-`n` strings: strings ending in `'0'` can extend any valid length-`n-1` string (`a(n-1)`), and strings ending in `'1'` must follow `'0'`, extending any valid length-`n-2` string (`a(n-2)`). Thus `a(n) = a(n-1) + a(n-2) = F_{n+2}`, and checking `curr.back() != '1'` explores exclusively those `F_{n+2}` valid branches.",
        comparisonWithBruteForce:
          "Reduces explored states exponentially from `O(2^n)` down to `O(phi^n)` (`phi ≈ 1.618`, `F_{n+2}` strings)—`59x` fewer leaves at `n = 20`.",
      },
      visual: {
        title: "Constrained Prefix DFS Tree on n = 3",
        caption: "Branch '1' is pruned whenever last char == '1', generating all 5 sorted strings directly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 280,
          nodes: [
            { id: "r", x: 330, y: 26, label: '""', highlight: "accent" },
            { id: "n0", x: 185, y: 84, label: '"0"', highlight: "accent" },
            { id: "n1", x: 485, y: 84, label: '"1"', highlight: "accent" },
            { id: "n00", x: 100, y: 152, label: '"00"', highlight: "accent" },
            { id: "n01", x: 265, y: 152, label: '"01"', highlight: "accent" },
            { id: "n10", x: 430, y: 152, label: '"10"', highlight: "accent" },
            { id: "n11", x: 575, y: 152, label: '"11"', sub: "pruned", highlight: "pruned" },
            { id: "l0", x: 55, y: 238, label: '"000"', highlight: "success" },
            { id: "l1", x: 145, y: 238, label: '"001"', highlight: "success" },
            { id: "l2", x: 245, y: 238, label: '"010"', highlight: "success" },
            { id: "l3", x: 385, y: 238, label: '"100"', highlight: "success" },
            { id: "l4", x: 485, y: 238, label: '"101"', highlight: "success" },
            { id: "p011", x: 315, y: 238, label: '"011"', sub: "pruned", highlight: "pruned" },
          ],
          edges: [
            { from: "r", to: "n0", label: "'0'", highlight: true },
            { from: "r", to: "n1", label: "'1'", highlight: true },
            { from: "n0", to: "n00", label: "'0'", highlight: true },
            { from: "n0", to: "n01", label: "'1'", highlight: true },
            { from: "n1", to: "n10", label: "'0'", highlight: true },
            { from: "n1", to: "n11", label: "'1'", dashed: true },
            { from: "n00", to: "l0", label: "'0'", highlight: true },
            { from: "n00", to: "l1", label: "'1'", highlight: true },
            { from: "n01", to: "l2", label: "'0'", highlight: true },
            { from: "n01", to: "p011", label: "'1'", dashed: true },
            { from: "n10", to: "l3", label: "'0'", highlight: true },
            { from: "n10", to: "l4", label: "'1'", highlight: true },
          ],
        },
        components: [
          { label: "Lexicographical Order", desc: "Always recursing '0' before '1' guarantees strictly sorted output without calling sort()." },
          { label: "last != '1' Guard", desc: "Inspects curr.back() (or lastChar) in O(1) before recursing on '1'." },
        ],
        walkthroughSteps: [
          'From "", branch "0" then "1" in lexicographical order.',
          'Under "0", explore "00" -> ("000", "001") and "01" -> only "010" ("011" is pruned).',
          'Under "1", skip "11" immediately and explore "10" -> ("100", "101"), returning all 5 strings.',
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(n, curr, ans)`: if `curr.length == n`, append a copy of `curr` to `ans` and return.",
          "Push `'0'`, recurse `dfs(n, curr, ans)`, and pop `'0'`.",
          "If `curr` is empty or `curr.back() != '1'`: push `'1'`, recurse `dfs(n, curr, ans)`, and pop `'1'`.",
          "Return `ans`.",
        ],
        pseudocode: `function generateBinaryStrings(n):
    ans = []
    function dfs(curr):
        if length(curr) == n:
            ans.push(copy(curr))
            return
        curr.push('0')
        dfs(curr)
        curr.pop()
        if curr is empty or curr[-1] != '1':
            curr.push('1')
            dfs(curr)
            curr.pop()
    dfs("")
    return ans`,
      },
      code: {
        cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int n, string& curr, vector<string>& ans) {
        if (static_cast<int>(curr.size()) == n) {
            ans.push_back(curr);
            return;
        }
        // Always try '0' first to preserve lexicographical order
        curr.push_back('0');
        dfs(n, curr, ans);
        curr.pop_back();

        // Only place '1' if the previous character is not '1'
        if (curr.empty() || curr.back() != '1') {
            curr.push_back('1');
            dfs(n, curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<string> generateBinaryStrings(int n) {
        vector<string> ans;
        string curr;
        curr.reserve(n);
        dfs(n, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int n, StringBuilder curr, List<String> ans) {
        if (curr.length() == n) {
            ans.add(curr.toString());
            return;
        }
        // Always try '0' first to preserve lexicographical order
        curr.append('0');
        dfs(n, curr, ans);
        curr.deleteCharAt(curr.length() - 1);

        // Only place '1' if the previous character is not '1'
        if (curr.length() == 0 || curr.charAt(curr.length() - 1) != '1') {
            curr.append('1');
            dfs(n, curr, ans);
            curr.deleteCharAt(curr.length() - 1);
        }
    }

    public List<String> generateBinaryStrings(int n) {
        List<String> ans = new ArrayList<>();
        dfs(n, new StringBuilder(n), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Checking `curr.empty() || curr.back() != '1'` prevents out-of-bounds access at index `0` and ensures zero adjacent `'1'`s.",
          "Notice the exact output count for length `n` is the Fibonacci number `F_{n + 2}` (`2, 3, 5, 8, 13, ...`).",
        ],
        equivalenceNote:
          "Both C++ (`string`) and Java (`StringBuilder`) explore `'0'` before `'1'` with identical previous-character pruning.",
      },
      complexity: {
        time: "O(n * F_{n+2})",
        space: "O(n)",
        timeExplanation:
          "Generates exactly `F_{n+2} ~ 1.618^(n+2) / sqrt(5)` valid strings and copies `n` characters per leaf, achieving the theoretical output lower bound `Omega(n * F_{n+2})` (~`59x` faster than `2^n` at `n = 20`).",
        spaceExplanation:
          "Recursion depth and mutable buffer `curr` stay bounded by `n` (`O(n)` auxiliary memory, excluding output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Generate all `2^n` strings, then check leaves for `\"11\"`",
          optimized: "Prefix-pruned backtracking allowing `'1'` only when `last != '1'`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(n * 2^n)` (`2^20 = 1,048,576` leaves at `n=20`)",
          optimized: "`O(n * F_{n+2})` (`17,711` leaves at `n=20`, optimal)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(n)` auxiliary stack + buffer",
          optimized: "`O(n)` auxiliary stack + buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple generate-and-test structure",
          optimized: "59x faster at `n = 20`, zero dead subtrees, naturally lexicographical",
        },
        {
          parameter: "Limitations",
          bruteForce: "Wastes >98% of work on invalid strings at `n = 20`",
          optimized: "Output count `F_{n+2}` still grows exponentially (`~1.618^n`), bounding practical `n <= 25`",
        },
      ],
      preferableReason:
        "Prefix pruning cuts explored nodes from `2^n` down to Fibonacci `F_{n+2}`—matching the exact output lower bound while preserving lexicographical order for free.",
      tradeoffNote:
        "If only the COUNT (not the strings themselves) were asked, 1D DP / matrix exponentiation computes `F_{n+2}` in `O(n)` or `O(log n)` time; when all strings must be returned, `O(n * F_{n+2})` is optimal.",
    },
    takeaways: {
      keyConcept:
        "Tracking just the previous character (`curr.back() != '1'`) prunes all forbidden `'11'` subtrees upfront and reduces the tree from `2^n` to Fibonacci `F_{n+2}`.",
      algorithmicPattern: "State-Constrained Prefix Backtracking",
      commonMistakes: [
        "Branching `'1'` before `'0'` and forgetting to sort afterwards, violating the lexicographically increasing requirement.",
        "Accessing `curr.back()` / `curr.charAt(curr.length() - 1)` without checking `curr.empty()` first.",
      ],
      edgeCases: [
        '`n = 1`: returns `["0", "1"]`.',
        '`n = 20`: generates `F_{22} = 17,711` strings cleanly within milliseconds.',
      ],
      interviewTips: [
        "Impress the interviewer by proving the exact leaf count is `F_{n+2}` (`a(n) = a(n-1) + a(n-2)`) and comparing `17,711` vs `1,048,576` at `n = 20`.",
        "Point out why `'0'` before `'1'` avoids an `O(k log k)` post-sort completely.",
      ],
      relatedProblemIds: [
        "generate-parentheses",
        "check-if-there-exists-a-subsequence-with-sum-k",
      ],
    },
  },

  {
    id: "combination-sum",
    sequenceNumber: 152,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-medium",
    topicTitle: "FAQs (Medium)",
    title: "Combination Sum",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/combination-sum",
      leetcodeUrl: "https://leetcode.com/problems/combination-sum/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/combination-sum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array of **distinct** positive integers `candidates` and an integer `target`, return all unique combinations of `candidates` whose chosen numbers sum to `target` (in any order). Each number in `candidates` may be chosen **unlimited** times, and two combinations are distinct iff their element frequencies differ.",
      inputFormat:
        "An array of distinct integers `candidates` (`1 <= candidates.length <= 30`, `2 <= candidates[i] <= 40`) and integer `target` (`1 <= target <= 40`).",
      outputFormat:
        "Return a 2D list containing all valid combinations summing to `target` (or empty list if none exist).",
      constraints: [
        "1 <= candidates.length <= 30",
        "2 <= candidates[i] <= 40",
        "All elements of candidates are distinct",
        "1 <= target <= 40",
      ],
      examples: [
        {
          input: "candidates = [2, 3, 5, 4], target = 7",
          output: "[[2, 2, 3], [2, 5], [3, 4]]",
          explanation: "2+2+3 = 7, 2+5 = 7, and 3+4 = 7 are all 3 valid multisets.",
        },
        {
          input: "candidates = [2], target = 1",
          output: "[]",
          explanation: "Smallest candidate 2 exceeds target 1, so no combination exists.",
        },
        {
          input: "candidates = [3, 4, 5, 6], target = 10",
          output: "[[3, 3, 4], [4, 6], [5, 5]]",
          explanation: "Three multisets from [3, 4, 5, 6] sum to 10.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> combinationSum(vector<int>& candidates, int target)` | Java: `public List<List<Integer>> combinationSum(int[] candidates, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Unsorted Pick-Again / Skip Recursion (Leaf-Only Check)",
      intuition: {
        thinking:
          "Because each element can be reused indefinitely, when considering `candidates[idx]` we either pick it again (staying at index `idx` with `rem - candidates[idx]`) or skip it permanently (moving to `idx + 1`).",
        coreIdea:
          "Without sorting `candidates`, recurse on `(idx, rem)`: if `candidates[idx] <= rem`, pick `candidates[idx]` and recurse `(idx, rem - candidates[idx])`; then unconditionally recurse `(idx + 1, rem)`. Only emit `curr` when `idx == candidates.length` and `rem == 0`.",
        whyItWorks:
          "Deciding multiplicity of `candidates[0]`, then `candidates[1]`, ..., then `candidates[n-1]` guarantees every multiset is generated at most once in canonical index order.",
      },
      visual: {
        title: "Unsorted Pick/Skip Trace on candidates = [2, 3, 5, 4], target = 7",
        caption: "Even after rem == 0 (e.g. [2, 5]), unsorted pick/skip keeps recursing through remaining indices to idx == 4.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pick 2 twice -> [2, 2], rem = 3",
              statusNote: "2 <= 3 so tries [2,2,2] (rem=1 -> dead), then skips to idx=1 (3)",
              cells: [
                { label: "curr = [2, 2, 3]", highlight: "accent" },
                { label: "rem = 0 (waits to idx=4)", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Skip 5, 4 -> idx == 4, rem == 0",
              statusNote: "must skip remaining items before emitting [2, 2, 3]",
              cells: [
                { label: "emit [2, 2, 3]", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pick [2, 5] & [3, 4]",
              statusNote: "larger candidates cannot prune sorted suffixes early",
              cells: [
                { label: "emit [2, 5]", highlight: "success" },
                { label: "emit [3, 4]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Stay-on-idx Branch", desc: "Passes idx (not idx + 1) when taking candidates[idx] to allow reuse." },
          { label: "No Suffix Pruning", desc: "Unsorted order forces scanning all remaining indices even when all exceed rem." },
        ],
        walkthroughSteps: [
          "From [2, 3, 5, 4] and rem=7, pick 2 repeatedly ([2,2,2] fails at rem=1) and skip to 3 -> [2,2,3] with rem=0.",
          "Even though rem == 0, recursion still advances idx=1->2->3->4 before emitting [2,2,3].",
          "Similarly explores [2,5] and [3,4], testing larger unsorted elements like 5 even when rem=3.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(cand, idx, rem, curr, ans)`: if `idx == cand.length`, add `curr` to `ans` iff `rem == 0` and return.",
          "If `cand[idx] <= rem`: push `cand[idx]`, recurse `dfs(cand, idx, rem - cand[idx], curr, ans)`, pop.",
          "Recurse `dfs(cand, idx + 1, rem, curr, ans)`.",
          "Return `ans`.",
        ],
        pseudocode: `function combBrute(cand, idx, rem, curr, ans):
    if idx == length(cand):
        if rem == 0: ans.push(copy(curr))
        return
    if cand[idx] <= rem:
        curr.push(cand[idx])
        combBrute(cand, idx, rem - cand[idx], curr, ans)
        curr.pop()
    combBrute(cand, idx + 1, rem, curr, ans)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& cand, int idx, int rem, vector<int>& curr, vector<vector<int>>& ans) {
        if (idx == static_cast<int>(cand.size())) {
            if (rem == 0) ans.push_back(curr);
            return;
        }
        // Stay at idx to allow picking cand[idx] multiple times
        if (cand[idx] <= rem) {
            curr.push_back(cand[idx]);
            dfs(cand, idx, rem - cand[idx], curr, ans);
            curr.pop_back();
        }
        // Skip cand[idx] permanently
        dfs(cand, idx + 1, rem, curr, ans);
    }

public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<vector<int>> ans;
        vector<int> curr;
        dfs(candidates, 0, target, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] cand, int idx, int rem, List<Integer> curr, List<List<Integer>> ans) {
        if (idx == cand.length) {
            if (rem == 0) ans.add(new ArrayList<>(curr));
            return;
        }
        // Stay at idx to allow picking cand[idx] multiple times
        if (cand[idx] <= rem) {
            curr.add(cand[idx]);
            dfs(cand, idx, rem - cand[idx], curr, ans);
            curr.remove(curr.size() - 1);
        }
        // Skip cand[idx] permanently
        dfs(cand, idx + 1, rem, curr, ans);
    }

    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> ans = new ArrayList<>();
        dfs(candidates, 0, target, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Always passes through all `n - idx` skip frames even after `rem == 0` or when all remaining elements exceed `rem`.",
          "Without sorting, encountering a large number early still checks every subsequent element individually.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical unbounded pick/skip recursion and emit identical valid combinations.",
      },
      complexity: {
        time: "O(N * 2^T)",
        space: "O(T + N)",
        timeExplanation:
          "In the worst case (when `target = T` and minimal candidate `m = 2`), recursion depth reaches `T / 2 + N`, generating up to `O(2^(T/2) * N)` states including extra trailing skip chains.",
        spaceExplanation:
          "Call stack depth and working combination `curr` take `O(T / min(cand) + N)` space (excluding output).",
      },
    },
    optimized: {
      label: "Sorted Backtracking with Immediate Emit & Suffix Break Pruning",
      intuition: {
        thinking:
          "If we sort `candidates` upfront and iterate `i = start .. n - 1` inside each DFS call, two instant wins appear: (1) as soon as `rem == 0`, emit and return immediately without trailing skips; (2) the moment `cand[i] > rem`, EVERY remaining element `cand[i..n-1]` also exceeds `rem`, so `break` prunes the entire suffix at once!",
        bruteForceBottleneck:
          "Walks dead skip chains past `rem == 0` and checks every oversized element one by one because `candidates` is unsorted.",
        coreIdea:
          "Sort `candidates` in ascending order (`O(N log N)`). In `dfs(start, rem)`: if `rem == 0`, push `curr` and return immediately. Loop `i` from `start` to `n - 1`: if `cand[i] > rem`, `break`; otherwise push `cand[i]`, recurse `dfs(i, rem - cand[i])`, and pop `cand[i]`.",
        eliminatedWork:
          "Cuts trailing skip frames completely and prunes entire oversized candidate suffixes in `O(1)` via `break`.",
        techniqueUsed: "Sorted Loop Backtracking + Early Suffix Break Pruning",
        whyItWorks:
          "Because `cand` is sorted ascending, `cand[i] > rem` implies `cand[j] >= cand[i] > rem` for all `j >= i`, so breaking cannot miss any solution. Recursing with `i` (instead of `i + 1`) permits unlimited reuse of `cand[i]` while monotonic `i >= start` ensures every multiset is generated in non-decreasing order exactly once.",
        comparisonWithBruteForce:
          "Dramatically trims recursion tree size on sparse/large candidates while keeping output sorted cleanly.",
      },
      visual: {
        title: "Sorted Backtracking & Suffix Pruning on [2, 3, 4, 5], target = 7",
        caption: "Sorting [2, 3, 5, 4] -> [2, 3, 4, 5] lets cand[i] > rem break immediately and rem == 0 emit early.",
        spec: {
          kind: "tree",
          viewBoxWidth: 680,
          viewBoxHeight: 280,
          nodes: [
            { id: "r", x: 340, y: 26, label: "[] rem=7", highlight: "accent" },
            { id: "c2", x: 155, y: 90, label: "[2] rem=5", highlight: "accent" },
            { id: "c3", x: 400, y: 90, label: "[3] rem=4", highlight: "accent" },
            { id: "c4", x: 560, y: 90, label: "[4] rem=3", highlight: "warn" },
            { id: "c22", x: 80, y: 162, label: "[2,2] rem=3", highlight: "accent" },
            { id: "c25", x: 215, y: 162, label: "[2,5] rem=0", highlight: "success" },
            { id: "c34", x: 400, y: 162, label: "[3,4] rem=0", highlight: "success" },
            { id: "c4p", x: 560, y: 162, label: "4>3 break", highlight: "pruned" },
            { id: "c223", x: 80, y: 238, label: "[2,2,3] rem=0", highlight: "success" },
            { id: "c22p", x: 205, y: 238, label: "4>3 break", highlight: "pruned" },
          ],
          edges: [
            { from: "r", to: "c2", label: "+2", highlight: true },
            { from: "r", to: "c3", label: "+3", highlight: true },
            { from: "r", to: "c4", label: "+4" },
            { from: "c2", to: "c22", label: "+2", highlight: true },
            { from: "c2", to: "c25", label: "+5", highlight: true },
            { from: "c3", to: "c34", label: "+4", highlight: true },
            { from: "c4", to: "c4p", label: "prune", dashed: true },
            { from: "c22", to: "c223", label: "+3", highlight: true },
            { from: "c22", to: "c22p", label: "prune", dashed: true },
          ],
        },
        components: [
          { label: "rem == 0 Base Case", desc: "Emits combination immediately without walking past remaining candidates." },
          { label: "cand[i] > rem Break", desc: "Prunes cand[i..n-1] simultaneously thanks to pre-sorting." },
        ],
        walkthroughSteps: [
          "Sort [2, 3, 5, 4] -> [2, 3, 4, 5] and start at rem = 7.",
          "Branch [2] -> [2, 2] (rem=3) -> [2, 2, 3] (rem=0 emit!), then break on 4 > 3; branch [2] -> [2, 5] (rem=0 emit!).",
          "Branch [3] -> [3, 4] (rem=0 emit!), then break on 5 > 4; branch [4] (rem=3) breaks immediately on 4 > 3.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `candidates` in ascending order.",
          "Define `dfs(start, rem, curr, ans)`: if `rem == 0`, add a copy of `curr` to `ans` and return.",
          "Loop `i` from `start` to `n - 1`: if `candidates[i] > rem`, `break`.",
          "Push `candidates[i]`, recurse `dfs(i, rem - candidates[i], curr, ans)`, and pop `candidates[i]`.",
        ],
        pseudocode: `function combinationSum(candidates, target):
    sort(candidates)
    ans = []
    function dfs(start, rem, curr):
        if rem == 0:
            ans.push(copy(curr))
            return
        for i from start to length(candidates) - 1:
            if candidates[i] > rem: break
            curr.push(candidates[i])
            dfs(i, rem - candidates[i], curr)
            curr.pop()
    dfs(0, target, [])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& cand, int start, int rem, vector<int>& curr, vector<vector<int>>& ans) {
        if (rem == 0) {
            ans.push_back(curr);
            return;
        }
        for (int i = start; i < static_cast<int>(cand.size()); ++i) {
            // Since candidates are sorted, no subsequent element can fit in rem
            if (cand[i] > rem) break;
            curr.push_back(cand[i]);
            dfs(cand, i, rem - cand[i], curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> ans;
        vector<int> curr;
        dfs(candidates, 0, target, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] cand, int start, int rem, List<Integer> curr, List<List<Integer>> ans) {
        if (rem == 0) {
            ans.add(new ArrayList<>(curr));
            return;
        }
        for (int i = start; i < cand.length; i++) {
            // Since candidates are sorted, no subsequent element can fit in rem
            if (cand[i] > rem) break;
            curr.add(cand[i]);
            dfs(cand, i, rem - cand[i], curr, ans);
            curr.remove(curr.size() - 1);
        }
    }

    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> ans = new ArrayList<>();
        dfs(candidates, 0, target, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Passing `i` (not `i + 1`) to the recursive call allows picking `cand[i]` again while blocking earlier elements `< i` so permutations like `[2, 3, 2]` are never generated.",
          "Breaking on `cand[i] > rem` avoids scanning oversized suffixes once `rem` shrinks.",
        ],
        equivalenceNote:
          "Both C++ (`std::sort`) and Java (`Arrays.sort`) run identical sorted loop backtracking and emit combinations in identical lexicographical order.",
      },
      complexity: {
        time: "O(N^(T/M + 1))",
        space: "O(T / M)",
        timeExplanation:
          "Let `M = min(candidates)` and `T = target`. Maximum recursion depth is `T / M`, bounding the search tree by `O(N^(T/M + 1))` (with constraints guaranteeing `< 150` valid combinations and aggressive suffix pruning).",
        spaceExplanation:
          "Recursion stack and `curr` buffer reach depth at most `T / M` (`<= 20` when `M >= 2, T <= 40`), excluding the returned list.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Unsorted pick/skip recursion emitting only at `idx == N`",
          optimized: "Sorted `for`-loop backtracking with early `rem == 0` emit & `cand[i] > rem` break",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 2^T)` worst case (trailing skips + unpruned checks)",
          optimized: "`O(N^(T/M + 1))` heavily pruned by `cand[i] > rem`",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(T / M + N)` call stack",
          optimized: "`O(T / M)` call stack (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not mutate/sort input array",
          optimized: "Zero trailing skip frames, instant suffix pruning, lexicographically sorted output",
        },
        {
          parameter: "Limitations",
          bruteForce: "Visits dead suffix indices even after hitting `rem == 0` or when all remaining items exceed `rem`",
          optimized: "Sorts input in-place (copy first if caller requires preserving original order)",
        },
      ],
      preferableReason:
        "Sorting upfront and looping `i = start..n-1` with `if (cand[i] > rem) break` eliminates dead suffix traversals and keeps the code clean and fast.",
      tradeoffNote:
        "All valid combinations must still be constructed, so worst-case complexity depends on output density; sorting `N <= 30` elements costs negligible `O(N log N)` time while paying off throughout every branch.",
    },
    takeaways: {
      keyConcept:
        "Reuse of `cand[i]` means recursing with `(i, rem - cand[i])` rather than `i + 1`, while sorting turns `cand[i] > rem` into an instant suffix `break`.",
      algorithmicPattern: "Unbounded Subset Backtracking with Sorted Pruning",
      commonMistakes: [
        "Recursing from `0` instead of `start` (`i`), which generates duplicate permutations like `[2, 2, 3]` and `[2, 3, 2]`.",
        "Using `continue` instead of `break` on `cand[i] > rem` after sorting—`break` skips the whole larger tail at once.",
      ],
      edgeCases: [
        "No valid combinations (`candidates = [2], target = 1`): returns `[]` cleanly.",
        "Single candidate divides target (`candidates = [3], target = 9`): returns `[[3, 3, 3]]`.",
      ],
      interviewTips: [
        "Contrast `combination-sum` (reuse allowed -> pass `i`) directly with `combination-sum-ii` (single use + duplicates -> pass `i + 1` and skip `i > start && cand[i] == cand[i - 1]`).",
        "Point out why `candidates[i] >= 2` and `< 150` combinations bound recursion depth safely to `<= 20`.",
      ],
      relatedProblemIds: [
        "combination-sum-ii",
        "combination-sum-iii",
        "check-if-there-exists-a-subsequence-with-sum-k",
      ],
    },
  },

  {
    id: "combination-sum-ii",
    sequenceNumber: 153,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-medium",
    topicTitle: "FAQs (Medium)",
    title: "Combination Sum II",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/combination-sum-ii",
      leetcodeUrl: "https://leetcode.com/problems/combination-sum-ii/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a collection of candidate integers `candidates` (which may contain **duplicates**) and an integer `target`, find all unique combinations in `candidates` that sum to `target`. Each element in `candidates` may be used **at most once**, and duplicate combinations (such as `[1, 2, 5]` generated twice using different copies of `1`) must not appear in the output.",
      inputFormat:
        "An integer array `candidates` (`1 <= candidates.length <= 100`, `1 <= candidates[i] <= 50`) and target integer `target` (`1 <= target <= 30`).",
      outputFormat:
        "Return a 2D list of all unique combinations summing to `target` in sorted order.",
      constraints: [
        "1 <= candidates.length <= 100",
        "1 <= candidates[i] <= 50",
        "1 <= target <= 30",
      ],
      examples: [
        {
          input: "candidates = [2, 1, 2, 7, 6, 1, 5], target = 8",
          output: "[[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]",
          explanation:
            "Each candidate index is used at most once, producing 4 distinct sorted combinations summing to 8.",
        },
        {
          input: "candidates = [2, 5, 2, 1, 2], target = 5",
          output: "[[1, 2, 2], [5]]",
          explanation: "1+2+2 = 5 and 5 = 5; duplicate [1, 2, 2] combinations are suppressed.",
        },
        {
          input: "candidates = [2, 1, 2], target = 5",
          output: "[[1, 2, 2]]",
          explanation: "Using all three elements 1 + 2 + 2 yields 5.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> combinationSum2(vector<int>& candidates, int target)` | Java: `public List<List<Integer>> combinationSum2(int[] candidates, int target)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort + Exhaustive Pick / Skip Recursion + Set Deduplication",
      intuition: {
        thinking:
          "If we sort `candidates` so every generated combination is already in canonical non-decreasing order, we can run standard 0/1 pick/skip recursion and drop identical combinations into a `set`.",
        coreIdea:
          "Sort `candidates` ascending. Run pick/skip recursion advancing `idx + 1` on both branches (`cand[idx] <= rem` for pick). Whenever `idx == n` and `rem == 0`, insert `curr` into a `set` / `LinkedHashSet` to remove duplicates before converting to the output list.",
        whyItWorks:
          "Sorting guarantees duplicate combinations like `[1, 2, 5]` (using the first `1` vs the second `1`) serialize identically, so set membership filters all duplicates accurately.",
      },
      visual: {
        title: "Pick/Skip + Set Deduplication Trace on [1, 1, 2, 2, 5, 6, 7], target = 8",
        caption: "Both copies of '1' and '2' independently build [1, 2, 5] and [1, 7], requiring set cleanup.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Sort input first",
              statusNote: "[2, 1, 2, 7, 6, 1, 5] -> [1, 1, 2, 2, 5, 6, 7]",
              cells: [
                { label: "sorted: [1,1,2,2,5,6,7]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Duplicate paths hit same sums",
              statusNote: "idx(0,2,4) & idx(1,2,4) & idx(0,3,4) & idx(1,3,4) all build [1, 2, 5]",
              cells: [
                { label: "4x [1, 2, 5]", highlight: "warn" },
                { label: "2x [1, 7]", highlight: "warn" },
                { label: "2x [2, 6]", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Set Deduplication",
              statusNote: "inserts into Set -> 4 unique combinations remain",
              cells: [
                { label: "[1,1,6], [1,2,5], [1,7], [2,6]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "0/1 Pick-Skip DFS", desc: "Explores every subset without skipping adjacent equal values." },
          { label: "Deduplication Set", desc: "Hashes or compares entire combination vectors at leaves to discard repeats." },
        ],
        walkthroughSteps: [
          "Sort candidates to [1, 1, 2, 2, 5, 6, 7] so combinations share canonical element order.",
          "Pick/skip generates multiple copies of [1, 2, 5] (4 ways), [1, 7] (2 ways), and [2, 6] (2 ways).",
          "Insert every leaf combination into a Set to retain only the 4 unique combinations.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `candidates` ascending.",
          "Define `dfs(cand, idx, rem, curr, seen)`: if `idx == cand.length`, insert `curr` into `seen` when `rem == 0` and return.",
          "If `cand[idx] <= rem`: push `cand[idx]`, recurse `(idx + 1, rem - cand[idx])`, pop.",
          "Recurse `(idx + 1, rem)`, then return all elements collected in `seen`.",
        ],
        pseudocode: `function comb2Brute(candidates, target):
    sort(candidates)
    seen = empty ordered set
    function dfs(idx, rem, curr):
        if idx == length(candidates):
            if rem == 0: seen.add(copy(curr))
            return
        if candidates[idx] <= rem:
            curr.push(candidates[idx])
            dfs(idx + 1, rem - candidates[idx], curr)
            curr.pop()
        dfs(idx + 1, rem, curr)
    dfs(0, target, [])
    return list(seen)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <set>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& cand, int idx, int rem, vector<int>& curr, set<vector<int>>& seen) {
        if (idx == static_cast<int>(cand.size())) {
            if (rem == 0) seen.insert(curr);
            return;
        }
        if (cand[idx] <= rem) {
            curr.push_back(cand[idx]);
            dfs(cand, idx + 1, rem - cand[idx], curr, seen);
            curr.pop_back();
        }
        dfs(cand, idx + 1, rem, curr, seen);
    }

public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        set<vector<int>> seen;
        vector<int> curr;
        dfs(candidates, 0, target, curr, seen);
        return vector<vector<int>>(seen.begin(), seen.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] cand, int idx, int rem, List<Integer> curr, Set<List<Integer>> seen) {
        if (idx == cand.length) {
            if (rem == 0) seen.add(new ArrayList<>(curr));
            return;
        }
        if (cand[idx] <= rem) {
            curr.add(cand[idx]);
            dfs(cand, idx + 1, rem - cand[idx], curr, seen);
            curr.remove(curr.size() - 1);
        }
        dfs(cand, idx + 1, rem, curr, seen);
    }

    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        Set<List<Integer>> seen = new LinkedHashSet<>();
        dfs(candidates, 0, target, new ArrayList<>(), seen);
        return new ArrayList<>(seen);
    }
}`,
        lineByLineNotes: [
          "When `candidates` contains many duplicates (e.g., thirty `1`s with `target = 30`), exploring every copy separately causes catastrophic `2^30` branching and TLE!",
          "Maintaining `set<vector<int>>` / `LinkedHashSet` also incurs extra comparison/hashing overhead on every leaf.",
        ],
        equivalenceNote:
          "Both C++ (`std::set`) and Java (`LinkedHashSet`) sort upfront and deduplicate identical pick/skip leaf combinations.",
      },
      complexity: {
        time: "O(2^N * k * log(2^N))",
        space: "O(2^N * k)",
        timeExplanation:
          "Explores redundant duplicate branches across up to `2^N` subsets and performs tree/hash insertion of length-`k` combinations (`O(N * 2^N)`+ overhead, timing out when `N = 100` with duplicates).",
        spaceExplanation:
          "Stores every unique combination in the deduplication set before copying to the output list.",
      },
    },
    optimized: {
      label: "Sorted Backtracking with Level-Wise Duplicate Skipping",
      intuition: {
        thinking:
          "Why let duplicate copies of `1` branch separately at the SAME recursion depth? Once the first `1` at level `start` explores all combinations starting with `1`, skipping any subsequent `1` at that SAME level (`i > start && cand[i] == cand[i - 1]`) prevents duplicate combinations while STILL allowing a second `1` at the NEXT depth (`[1, 1, 6]`)!",
        bruteForceBottleneck:
          "Generates exponentially many duplicate subtrees when equal values repeat and requires a `set` to clean up collisions afterward.",
        coreIdea:
          "Sort `candidates`. In `dfs(start, rem)`: if `rem == 0`, push `curr` and return immediately. Loop `i` from `start` to `n - 1`: skip duplicates at the same level via `if (i > start && cand[i] == cand[i - 1]) continue;`, break early via `if (cand[i] > rem) break;`, then pick `cand[i]` and recurse `dfs(i + 1, rem - cand[i])`.",
        eliminatedWork:
          "Prunes entire duplicate subtrees at the root of each level AND breaks oversized tails immediately, completely eliminating the `set` container.",
        techniqueUsed: "Level-Wise Duplicate-Skip Backtracking + Suffix Pruning",
        whyItWorks:
          "At depth `d` (choosing the `d`-th element of `curr`), `i == start` picks the first copy of a value `v` and explores all completions containing `1, 2, ..., count(v)` copies of `v` via deeper recursive levels `start' = i + 1`. Any later `i > start` with `cand[i] == v` can only form a strict subset of those completions, so skipping it loses zero unique combinations and guarantees uniqueness without a `set`.",
        comparisonWithBruteForce:
          "Eliminates duplicate-value blowup (e.g., thirty `1`s with `target = 10` runs in `O(target)` instead of `2^30`!) and drops deduplication set memory to `O(target)` auxiliary stack.",
      },
      visual: {
        title: "Level-Wise Duplicate Skipping on [1, 1, 2, 2, 5, 6, 7], target = 8",
        caption: "i > start && cand[i] == cand[i-1] prunes duplicate choices at the same level while permitting [1, 1, 6].",
        spec: {
          kind: "tree",
          viewBoxWidth: 680,
          viewBoxHeight: 280,
          nodes: [
            { id: "r", x: 340, y: 26, label: "start=0, rem=8", highlight: "accent" },
            { id: "a1", x: 165, y: 92, label: "i=0: [1] rem=7", highlight: "accent" },
            { id: "a1d", x: 340, y: 92, label: "i=1: 1 (dup)", sub: "i>0 skip", highlight: "pruned" },
            { id: "a2", x: 525, y: 92, label: "i=2: [2] rem=6", highlight: "accent" },
            { id: "b11", x: 65, y: 170, label: "i=1: [1,1] rem=6", highlight: "accent" },
            { id: "b12", x: 205, y: 170, label: "i=2: [1,2] rem=5", highlight: "accent" },
            { id: "b17", x: 335, y: 170, label: "[1,7] rem=0", highlight: "success" },
            { id: "b26", x: 525, y: 170, label: "[2,6] rem=0", highlight: "success" },
            { id: "c116", x: 65, y: 244, label: "[1,1,6] rem=0", highlight: "success" },
            { id: "c125", x: 205, y: 244, label: "[1,2,5] rem=0", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "a1", label: "i=0 (+1)", highlight: true },
            { from: "r", to: "a1d", label: "dup", dashed: true },
            { from: "r", to: "a2", label: "i=2 (+2)", highlight: true },
            { from: "a1", to: "b11", label: "i=1 (+1 allowed!)", highlight: true },
            { from: "a1", to: "b12", label: "i=2 (+2)", highlight: true },
            { from: "a1", to: "b17", label: "i=6 (+7)", highlight: true },
            { from: "a2", to: "b26", label: "i=5 (+6)", highlight: true },
            { from: "b11", to: "c116", label: "+6", highlight: true },
            { from: "b12", to: "c125", label: "+5", highlight: true },
          ],
        },
        components: [
          { label: "i > start Guard", desc: "Skips duplicate cand[i] == cand[i-1] only at the same recursion level, NOT across levels." },
          { label: "cand[i] > rem Break", desc: "Stops scanning larger candidates immediately once cand[i] exceeds rem." },
        ],
        walkthroughSteps: [
          "Sort input to [1, 1, 2, 2, 5, 6, 7]; at start=0, pick i=0 (1) and skip i=1 (1) because 1 > 0 && cand[1] == cand[0].",
          "Inside [1] (start=1), i=1 (second 1) IS allowed because i == start -> produces [1, 1, 6]!",
          "Continue to [1, 2, 5], [1, 7], and from start=0 i=2 -> [2, 6]; all 4 unique sorted answers are emitted directly.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `candidates` in ascending order.",
          "Define `dfs(start, rem, curr, ans)`: if `rem == 0`, add a copy of `curr` to `ans` and return.",
          "Loop `i` from `start` to `n - 1`: if `i > start && candidates[i] == candidates[i - 1]`, `continue`.",
          "If `candidates[i] > rem`, `break`; else push `candidates[i]`, recurse `dfs(i + 1, rem - candidates[i], curr, ans)`, and pop.",
        ],
        pseudocode: `function combinationSum2(candidates, target):
    sort(candidates)
    ans = []
    function dfs(start, rem, curr):
        if rem == 0:
            ans.push(copy(curr))
            return
        for i from start to length(candidates) - 1:
            if i > start and candidates[i] == candidates[i - 1]: continue
            if candidates[i] > rem: break
            curr.push(candidates[i])
            dfs(i + 1, rem - candidates[i], curr)
            curr.pop()
    dfs(0, target, [])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& cand, int start, int rem, vector<int>& curr, vector<vector<int>>& ans) {
        if (rem == 0) {
            ans.push_back(curr);
            return;
        }
        for (int i = start; i < static_cast<int>(cand.size()); ++i) {
            // Skip duplicate choices at the same recursion level to avoid repeated combinations
            if (i > start && cand[i] == cand[i - 1]) continue;
            // Sorted order guarantees all remaining elements also exceed rem
            if (cand[i] > rem) break;

            curr.push_back(cand[i]);
            dfs(cand, i + 1, rem - cand[i], curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> ans;
        vector<int> curr;
        dfs(candidates, 0, target, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] cand, int start, int rem, List<Integer> curr, List<List<Integer>> ans) {
        if (rem == 0) {
            ans.add(new ArrayList<>(curr));
            return;
        }
        for (int i = start; i < cand.length; i++) {
            // Skip duplicate choices at the same recursion level to avoid repeated combinations
            if (i > start && cand[i] == cand[i - 1]) continue;
            // Sorted order guarantees all remaining elements also exceed rem
            if (cand[i] > rem) break;

            curr.add(cand[i]);
            dfs(cand, i + 1, rem - cand[i], curr, ans);
            curr.remove(curr.size() - 1);
        }
    }

    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> ans = new ArrayList<>();
        dfs(candidates, 0, target, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "The condition `i > start` (NOT `i > 0`) is critical: `i == start` permits taking a duplicate copy at a deeper level (`[1, 1, 6]`), whereas `i > start` skips taking a duplicate at the same level.",
          "Advance to `i + 1` on recursion because each index in `candidates` can be used at most once.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical sorted level-wise duplicate skipping and emit identical sorted combinations.",
      },
      complexity: {
        time: "O(2^N * N)",
        space: "O(N)",
        timeExplanation:
          "In the worst case with all distinct small elements, at most `2^N` unique combinations of average length `<= N` exist; with duplicates and `target <= 30`, pruning keeps the explored tree exponentially smaller (`N = 100` with repeated values runs in milliseconds).",
        spaceExplanation:
          "Uses only `O(min(N, target))` recursion stack and working `curr` buffer (excluding the returned list).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Pick/skip all subsets + `set` deduplication",
          optimized: "Sort + `i > start && cand[i] == cand[i-1]` level-wise skip + `cand[i] > rem` break",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(2^N * k * log(2^N))` (TLE on duplicates)",
          optimized: "`O(2^N * N)` worst case (exponentially faster on duplicates)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(2^N * k)` deduplication set",
          optimized: "`O(min(N, target))` auxiliary stack + buffer",
        },
        {
          parameter: "Advantages",
          bruteForce: "Easy to understand deduplication via `Set`",
          optimized: "Passes `N = 100` with heavy duplicates effortlessly; zero `Set` memory; sorted output",
        },
        {
          parameter: "Limitations",
          bruteForce: "Fails completely when `candidates` has 30+ identical elements (`[1, 1, ..., 1]`)",
          optimized: "Sorts input in place and relies on `target <= 30` / positive candidates for `break`",
        },
      ],
      preferableReason:
        "Level-wise duplicate skipping generates each unique combination once without a `set`, avoiding catastrophic blowup on inputs like `[1, 1, ..., 1]`.",
      tradeoffNote:
        "Sorting takes `O(N log N)` negligible time and mutates `candidates`; if input preservation is required, sort a local copy first.",
    },
    takeaways: {
      keyConcept:
        "`if (i > start && cand[i] == cand[i - 1]) continue;` eliminates duplicate sibling branches while preserving duplicate values across nested depths.",
      algorithmicPattern: "Sorted Duplicate-Skipping Backtracking",
      commonMistakes: [
        "Writing `i > 0` instead of `i > start`, which wrongly skips `[1, 1, 6]`!",
        "Recursing with `i` instead of `i + 1`, which violates the single-use-per-element rule.",
      ],
      edgeCases: [
        "All elements identical (e.g. thirty `1`s, `target = 30`): optimized runs ~30 steps instead of `2^30`!",
        "No combination sums to `target` (e.g. `[3, 4], target = 2`): breaks on `i == 0` and returns `[]`.",
      ],
      interviewTips: [
        "Trace `[1, 1, 6]` carefully on a small tree to prove why `i > start` keeps `[1, 1]` while rejecting a duplicate `[1]` at the same level.",
        "Always test your mental trace against `[1, 1, 1, ..., 1]` (`N = 100`) to confirm why `Set`-based deduplication fails TLE.",
      ],
      relatedProblemIds: ["combination-sum", "subsets-ii", "combination-sum-iii"],
    },
  },

  {
    id: "subsets-i",
    sequenceNumber: 154,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-medium",
    topicTitle: "FAQs (Medium)",
    title: "Subsets I",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/subsets-i",
      leetcodeUrl: "https://leetcode.com/problems/subsets/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `nums` of `n` non-negative integers, return a list containing the **sum of every possible subset** of `nums` (including `0` for the empty subset), in any order.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 15`, `0 <= nums[i] <= 10^4`).",
      outputFormat:
        "Return a list of `2^n` integers representing the sums of all subsets of `nums`.",
      constraints: ["1 <= nums.length <= 15", "0 <= nums[i] <= 10^4"],
      examples: [
        {
          input: "nums = [2, 3]",
          output: "[0, 2, 3, 5]",
          explanation:
            "Subsets are [] -> 0, [2] -> 2, [3] -> 3, and [2, 3] -> 5.",
        },
        {
          input: "nums = [5, 2, 1]",
          output: "[0, 1, 2, 3, 5, 6, 7, 8]",
          explanation: "The 8 subset sums of [5, 2, 1] are 0, 1, 2, 3, 5, 6, 7, 8.",
        },
        {
          input: "nums = [1]",
          output: "[0, 1]",
          explanation: "Subsets [] and [1] have sums 0 and 1.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> subsetSums(vector<int>& nums)` | Java: `public List<Integer> subsetSums(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Bitmask Enumeration Scanning All N Bits Per Mask",
      intuition: {
        thinking:
          "Each subset corresponds to an `n`-bit mask from `0` to `2^n - 1`. For every mask, we can sum `nums[i]` across all set bits `i`.",
        coreIdea:
          "Iterate `mask` from `0` to `(1 << n) - 1`. Inside each mask iteration, loop `i` from `0` to `n - 1` and add `nums[i]` to `sum` whenever `(mask & (1 << i)) != 0`, then append `sum` to `ans`.",
        whyItWorks:
          "Every integer in `[0 .. 2^n - 1]` maps 1-to-1 to a subset of indices, so computing each mask's sum visits all `2^n` subset sums.",
      },
      visual: {
        title: "Bitmask Sum Scan on nums = [2, 3]",
        caption: "Each of the 4 masks executes a full 2-bit loop to recompute its subset sum from scratch.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Input Array nums",
          beforeHeaders: ["i = 0", "i = 1"],
          beforeRows: [["2", "3"]],
          afterTitle: "2^2 = 4 Masks Evaluated via O(N) Bit Loop",
          afterTables: [
            {
              name: "Bitmask -> Subset Sum",
              headers: ["mask", "Bits (b1 b0)", "Selected", "Sum"],
              rows: [
                ["0", "00", "none", "0"],
                ["1", "01", "nums[0]=2", "2"],
                ["2", "10", "nums[1]=3", "3"],
                ["3", "11", "nums[0]+nums[1]", "5"],
              ],
            },
          ],
        },
        components: [
          { label: "Outer Mask Loop", desc: "Runs 2^n iterations covering every subset." },
          { label: "Inner Bit Loop", desc: "Re-sums set bits in O(N) per mask instead of reusing parent sums." },
        ],
        walkthroughSteps: [
          "For nums = [2, 3], iterate mask = 0, 1, 2, 3.",
          "Each mask scans bits i = 0 and i = 1 from scratch to add selected elements.",
          "Collect sums [0, 2, 3, 5] in O(N * 2^N) total bit checks.",
        ],
      },
      algorithm: {
        steps: [
          "Set `n = nums.length` and `total = 1 << n`.",
          "For `mask` from `0` to `total - 1`: initialize `sum = 0`.",
          "For `i` from `0` to `n - 1`: if `(mask & (1 << i)) != 0`, add `nums[i]` to `sum`.",
          "Append `sum` to `ans` and return `ans`.",
        ],
        pseudocode: `function subsetSumsBrute(nums):
    n = length(nums)
    ans = []
    for mask from 0 to (1 << n) - 1:
        sum = 0
        for i from 0 to n - 1:
            if (mask & (1 << i)) != 0:
                sum += nums[i]
        ans.push(sum)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> subsetSums(vector<int>& nums) {
        int n = static_cast<int>(nums.size());
        int total = 1 << n;
        vector<int> ans;
        ans.reserve(total);

        for (int mask = 0; mask < total; ++mask) {
            int sum = 0;
            for (int i = 0; i < n; ++i) {
                if (mask & (1 << i)) {
                    sum += nums[i];
                }
            }
            ans.push_back(sum);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<Integer> subsetSums(int[] nums) {
        int n = nums.length;
        int total = 1 << n;
        List<Integer> ans = new ArrayList<>(total);

        for (int mask = 0; mask < total; mask++) {
            int sum = 0;
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) {
                    sum += nums[i];
                }
            }
            ans.add(sum);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Recomputes `sum` from zero across all `N` bits on every mask, doing `N * 2^N` iterations (`491,520` checks for `N = 15`).",
          "Because `nums[i] <= 10^4` and `n <= 15`, max sum is `150,000`, fitting safely in signed 32-bit `int`.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate `0 .. (1 << n) - 1` and accumulate bit-selected sums identically.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(1)",
        timeExplanation:
          "Evaluates `2^N` masks with an inner loop of length `N`, taking `N * 2^N` steps.",
        spaceExplanation:
          "Only scalar loop variables are used as auxiliary working memory (excluding the `2^N`-element output array).",
      },
    },
    optimized: {
      label: "Pick / Don't-Pick Recursion Passing Running Sum (O(2^N))",
      intuition: {
        thinking:
          "Why re-add elements from scratch for each subset when we only need the SCALAR sum? Passing `currSum` down the pick / don't-pick recursion tree shares prefix sums across branches and writes each leaf in `O(1)`!",
        bruteForceBottleneck:
          "Spends `O(N)` per subset scanning `N` bits to rebuild the sum, totaling `O(N * 2^N)` time instead of `O(2^N)`.",
        coreIdea:
          "Define `dfs(idx, currSum)`: when `idx == n`, append `currSum` directly to `ans` in `O(1)` and return. Otherwise call `dfs(idx + 1, currSum)` (exclude `nums[idx]`) and `dfs(idx + 1, currSum + nums[idx])` (include `nums[idx]`).",
        eliminatedWork:
          "Removes the `O(N)` inner summation loop per subset, reducing total time by a full factor of `N` (`O(N * 2^N) -> O(2^N)`).",
        techniqueUsed: "Incremental Running-Sum Pick / Don't-Pick Recursion",
        whyItWorks:
          "Each internal node adds `nums[idx]` once for its right child in `O(1)`, and the recursion tree has `2^(N + 1) - 1` total nodes. Since leaves emit an integer in `O(1)` (no vector copy!), total runtime is strictly `Theta(2^N)`—matching the `Omega(2^N)` output lower bound!",
        comparisonWithBruteForce:
          "Runs `N` times faster (`32,768` vs `491,520` ops at `N = 15`) and hits the theoretical `Omega(2^N)` optimality bound for returning `2^N` integers.",
      },
      visual: {
        title: "Running-Sum Recursion Tree on nums = [2, 3]",
        caption: "Prefix sum passes down in O(1); all 4 subset sums [0, 3, 2, 5] emit directly at leaves.",
        spec: {
          kind: "tree",
          viewBoxWidth: 560,
          viewBoxHeight: 245,
          nodes: [
            { id: "r", x: 280, y: 28, label: "idx=0, sum=0", highlight: "accent" },
            { id: "s2", x: 155, y: 108, label: "idx=1, sum=0", highlight: "accent" },
            { id: "t2", x: 405, y: 108, label: "idx=1, sum=2", highlight: "accent" },
            { id: "l0", x: 85, y: 198, label: "0", sub: "[]", highlight: "success" },
            { id: "l1", x: 215, y: 198, label: "3", sub: "[3]", highlight: "success" },
            { id: "l2", x: 345, y: 198, label: "2", sub: "[2]", highlight: "success" },
            { id: "l3", x: 475, y: 198, label: "5", sub: "[2,3]", highlight: "success" },
          ],
          edges: [
            { from: "r", to: "s2", label: "skip 2" },
            { from: "r", to: "t2", label: "+2", highlight: true },
            { from: "s2", to: "l0", label: "skip 3" },
            { from: "s2", to: "l1", label: "+3", highlight: true },
            { from: "t2", to: "l2", label: "skip 3" },
            { from: "t2", to: "l3", label: "+3", highlight: true },
          ],
        },
        components: [
          { label: "Running currSum", desc: "Passed by value down recursion frames so leaves need O(1) emit." },
          { label: "O(2^N) Tree Size", desc: "Exactly 2^(N+1) - 1 calls total—strictly faster than O(N * 2^N)." },
        ],
        walkthroughSteps: [
          "Start at (idx=0, sum=0) for nums = [2, 3].",
          "Left branch skips 2 -> splits into skip 3 (emit 0) and +3 (emit 3).",
          "Right branch adds +2 (sum=2) -> splits into skip 3 (emit 2) and +3 (emit 5), yielding [0, 3, 2, 5] in O(2^N).",
        ],
      },
      algorithm: {
        steps: [
          "Pre-allocate `ans` with capacity `2^n`.",
          "Define `dfs(nums, idx, currSum, ans)`: if `idx == nums.length`, append `currSum` to `ans` and return.",
          "Recurse `dfs(nums, idx + 1, currSum, ans)` (exclude) and `dfs(nums, idx + 1, currSum + nums[idx], ans)` (include).",
          "Return `ans`.",
        ],
        pseudocode: `function subsetSums(nums):
    ans = []
    function dfs(idx, currSum):
        if idx == length(nums):
            ans.push(currSum)
            return
        dfs(idx + 1, currSum)
        dfs(idx + 1, currSum + nums[idx])
    dfs(0, 0)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& nums, int idx, int currSum, vector<int>& ans) {
        if (idx == static_cast<int>(nums.size())) {
            ans.push_back(currSum);
            return;
        }
        // Exclude nums[idx]
        dfs(nums, idx + 1, currSum, ans);
        // Include nums[idx]
        dfs(nums, idx + 1, currSum + nums[idx], ans);
    }

public:
    vector<int> subsetSums(vector<int>& nums) {
        vector<int> ans;
        ans.reserve(1u << nums.size());
        dfs(nums, 0, 0, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] nums, int idx, int currSum, List<Integer> ans) {
        if (idx == nums.length) {
            ans.add(currSum);
            return;
        }
        // Exclude nums[idx]
        dfs(nums, idx + 1, currSum, ans);
        // Include nums[idx]
        dfs(nums, idx + 1, currSum + nums[idx], ans);
    }

    public List<Integer> subsetSums(int[] nums) {
        List<Integer> ans = new ArrayList<>(1 << nums.length);
        dfs(nums, 0, 0, ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Pre-reserving `2^n` capacity (`ans.reserve(1u << n)` / `new ArrayList<>(1 << n)`) avoids repeated array doublings while emitting `2^n` sums.",
          "Notice that if we also sorted `ans` at the end, sorting `2^n` elements would take `O(N * 2^N)` (`2^N log(2^N)`), sacrificing the pure `O(2^N)` speedup—so leave unsorted when any order is allowed.",
        ],
        equivalenceNote:
          "Both C++ and Java pass `currSum` by value in identical binary recursion and emit all `2^N` sums in `O(2^N)` time.",
      },
      complexity: {
        time: "O(2^N)",
        space: "O(N)",
        timeExplanation:
          "Total calls in the binary recursion tree equal `2^(N + 1) - 1`, with `O(1)` scalar addition and `O(1)` leaf append—strictly `O(2^N)`.",
        spaceExplanation:
          "Recursion call stack depth is `N` (`O(N)` auxiliary working space, excluding the `2^N`-integer output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Bitmask `0..2^N-1` scanning all `N` bits per mask",
          optimized: "Pick / don't-pick recursion passing running `currSum`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N * 2^N)`",
          optimized: "`O(2^N)` (strictly `N`x faster!)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` auxiliary (excluding `2^N` output)",
          optimized: "`O(N)` recursion call stack (excluding `2^N` output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No recursion call stack",
          optimized: "Reuses partial sums across tree branches; matches `Omega(2^N)` theoretical lower bound",
        },
        {
          parameter: "Limitations",
          bruteForce: "Recomputes sums from 0 in `O(N)` per mask",
          optimized: "Uses `O(N)` stack frames; output is unsorted unless an extra `O(N * 2^N)` sort is paid",
        },
      ],
      preferableReason:
        "Passing `currSum` down the recursion tree computes every subset sum in `O(1)` amortized work—improving time from `O(N * 2^N)` to optimal `O(2^N)`.",
      tradeoffNote:
        "An iterative cascading loop (`for (x : nums) append (sum + x) to ans`) also achieves `O(2^N)` time with `O(1)` stack overhead! And remember: sorting the output list of `2^N` integers costs `O(N * 2^N)`, so skip sorting whenever 'any order' is permitted.",
    },
    takeaways: {
      keyConcept:
        "When only scalar aggregates (like subset sums) are returned—not full subsets—incremental recursion drops time from `O(N * 2^N)` to `O(2^N)`.",
      algorithmicPattern: "Incremental-Aggregate Pick / Don't-Pick Recursion",
      commonMistakes: [
        "Sorting the `2^N` returned sums unconditionally when any order is allowed, inadvertently reverting time complexity back to `O(N * 2^N)`.",
        "Building an explicit `vector<int> curr` subset and summing it at every leaf (`O(N * 2^N)`) instead of passing `currSum` directly.",
      ],
      edgeCases: [
        "`nums = [0]` or duplicates `[2, 2]`: all `2^N` subset sums (including repeated sums like `[0, 2, 2, 4]`) must be returned.",
        "`nums = [1]` (`N = 1`): returns `[0, 1]`.",
      ],
      interviewTips: [
        "Explain clearly why `Subsets I` (sums -> `O(2^N)`) beats `Power Set` (subset lists -> `O(N * 2^N)`): leaf emit costs `O(1)` instead of `O(N)`.",
        "Be ready to show the iterative `O(2^N)` doubling loop as an alternative if asked to avoid recursion.",
      ],
      relatedProblemIds: ["power-set", "subsets-ii", "count-all-subsequences-with-sum-k"],
    },
  },

  {
    id: "subsets-ii",
    sequenceNumber: 155,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-medium",
    topicTitle: "FAQs (Medium)",
    title: "Subsets II",
    difficulty: "Core",
    topicTags: ["Recursion & Backtracking", "Arrays", "Bit Manipulation"],
    patternTags: ["Subsets"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/subsets-ii",
      leetcodeUrl: "https://leetcode.com/problems/subsets-ii/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` that **may contain duplicate elements**, return all unique subsets (the duplicate-free power set) in any order. No two returned subsets may contain the exact same multiset of values.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 10`, `-10 <= nums[i] <= 10`).",
      outputFormat:
        "Return a 2D list containing all unique subsets without duplicates.",
      constraints: ["1 <= nums.length <= 10", "-10 <= nums[i] <= 10"],
      examples: [
        {
          input: "nums = [1, 2, 2]",
          output: "[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]",
          explanation:
            "Out of 8 index subsets, two copies of [2] and [1, 2] collide, leaving 6 unique subsets.",
        },
        {
          input: "nums = [1, 2]",
          output: "[[], [1], [2], [1, 2]]",
          explanation: "With unique elements, all 4 subsets are unique.",
        },
        {
          input: "nums = [1, 3, 3]",
          output: "[[], [1], [1, 3], [1, 3, 3], [3], [3, 3]]",
          explanation: "Duplicate [3] and [1, 3] appear only once in the output.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> subsetsWithDup(vector<int>& nums)` | Java: `public List<List<Integer>> subsetsWithDup(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Sort + Generate All 2^N Subsets + Set Deduplication",
      intuition: {
        thinking:
          "How can we eliminate duplicate subsets with minimal extra thought? Sort `nums` so identical multisets look identical as lists, generate all `2^N` subsets, and insert each into a `set`.",
        coreIdea:
          "Sort `nums` ascending. Run standard pick/skip recursion from index `0` to `n - 1` and insert every leaf `curr` into a `set<vector<int>>` (C++) or `LinkedHashSet<List<Integer>>` (Java), then return its elements.",
        whyItWorks:
          "Sorting forces duplicate subsets like `{nums[0], nums[2]}` and `{nums[0], nums[1]}` on `[1, 2, 2]` to both produce `[1, 2]`, so the set collapses all duplicates automatically.",
      },
      visual: {
        title: "Exhaustive 2^3 Subsets + Set Deduplication on nums = [1, 2, 2]",
        caption: "Generates all 8 subsets first, then collapses duplicate [2] and [1, 2] in a set.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Generate skip-1 subsets",
              statusNote: "[], [2] (idx 2), [2] (idx 1), [2, 2]",
              cells: [
                { label: "[]", highlight: "success" },
                { label: "[2] x2 (dup)", highlight: "warn" },
                { label: "[2, 2]", highlight: "success" },
              ],
            },
            {
              stepTitle: "Generate take-1 subsets",
              statusNote: "[1], [1, 2] (idx 2), [1, 2] (idx 1), [1, 2, 2]",
              cells: [
                { label: "[1]", highlight: "success" },
                { label: "[1, 2] x2 (dup)", highlight: "warn" },
                { label: "[1, 2, 2]", highlight: "success" },
              ],
            },
            {
              stepTitle: "Set Deduplication",
              statusNote: "8 leaves reduced to 6 unique subsets",
              cells: [
                { label: "size: 8 -> 6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Pre-Sort", desc: "Canonicalizes equal multisets so [2, 1] cannot differ from [1, 2]." },
          { label: "Set Filter", desc: "Compares/hashes full vectors at all 2^N leaves to drop duplicates." },
        ],
        walkthroughSteps: [
          "Sort nums = [1, 2, 2] and run standard binary pick/skip recursion.",
          "All 8 index subsets are generated, producing two copies of [2] and two copies of [1, 2].",
          "Inserting into the Set removes the 2 duplicates and returns the 6 unique subsets.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` in non-decreasing order.",
          "Run pick/skip recursion `dfs(idx, curr)`: when `idx == n`, insert a copy of `curr` into `seen`.",
          "Return all unique subsets stored in `seen`.",
        ],
        pseudocode: `function subsetsWithDupBrute(nums):
    sort(nums)
    seen = empty set
    function dfs(idx, curr):
        if idx == length(nums):
            seen.add(copy(curr))
            return
        dfs(idx + 1, curr)
        curr.push(nums[idx])
        dfs(idx + 1, curr)
        curr.pop()
    dfs(0, [])
    return list(seen)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <set>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& nums, int idx, vector<int>& curr, set<vector<int>>& seen) {
        if (idx == static_cast<int>(nums.size())) {
            seen.insert(curr);
            return;
        }
        dfs(nums, idx + 1, curr, seen);
        curr.push_back(nums[idx]);
        dfs(nums, idx + 1, curr, seen);
        curr.pop_back();
    }

public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        set<vector<int>> seen;
        vector<int> curr;
        dfs(nums, 0, curr, seen);
        return vector<vector<int>>(seen.begin(), seen.end());
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] nums, int idx, List<Integer> curr, Set<List<Integer>> seen) {
        if (idx == nums.length) {
            seen.add(new ArrayList<>(curr));
            return;
        }
        dfs(nums, idx + 1, curr, seen);
        curr.add(nums[idx]);
        dfs(nums, idx + 1, curr, seen);
        curr.remove(curr.size() - 1);
    }

    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        Set<List<Integer>> seen = new LinkedHashSet<>();
        dfs(nums, 0, new ArrayList<>(), seen);
        return new ArrayList<>(seen);
    }
}`,
        lineByLineNotes: [
          "Even if `nums` is `[5, 5, 5, ..., 5]` (which has only `N + 1` unique subsets!), brute force visits all `2^N` leaves and hashes/compares vectors into `seen`.",
          "Sorting before running DFS is mandatory even with a set, otherwise `[2, 1]` and `[1, 2]` could not arise here only because indices maintain sorted order once `nums` is sorted.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `nums`, enumerate all `2^N` leaves, and deduplicate via `set` / `LinkedHashSet`.",
      },
      complexity: {
        time: "O(N^2 * 2^N)",
        space: "O(N * 2^N)",
        timeExplanation:
          "Visits all `2^N` subsets and performs `O(N * log(2^N)) = O(N^2)` comparison/hashing per subset inside `set` insertion.",
        spaceExplanation:
          "Holds up to `2^N` subset vectors inside `seen` before copying into `ans`.",
      },
    },
    optimized: {
      label: "Sorted Backtracking with Same-Depth Duplicate Skipping",
      intuition: {
        thinking:
          "Every node in a `for (i = start .. n - 1)` subset tree ALREADY represents one unique subset `curr`! And just like Combination Sum II, if `nums[i] == nums[i - 1]` at the same depth (`i > start`), picking `nums[i]` starts an identical subtree to `nums[i - 1]`—so skip it immediately!",
        bruteForceBottleneck:
          "Generates all `2^N` index combinations regardless of duplicates and pays extra `O(N * log(2^N))` set overhead at every leaf.",
        coreIdea:
          "Sort `nums` ascending. In `dfs(start, curr)`: immediately push a copy of `curr` to `ans`. Then loop `i` from `start` to `n - 1`: if `i > start && nums[i] == nums[i - 1]`, `continue`; otherwise push `nums[i]`, recurse `dfs(i + 1, curr)`, and pop `nums[i]`.",
        eliminatedWork:
          "Prunes duplicate subtrees at creation (so `[5, 5, ..., 5]` visits only `N + 1` nodes instead of `2^N`) and removes the deduplication `set` entirely.",
        techniqueUsed: "Pre-Order Subset Enumeration + Level-Wise Duplicate Skip",
        whyItWorks:
          "Each call `dfs(start, curr)` picks the next element strictly after the previous picked index, emitting subsets of size `0, 1, 2, ...` cleanly once per node. At a given depth, the first occurrence `i == start` of any value `v` explores all valid multiplicities `1..count(v)` through deeper recursive frames `i + 1`; later occurrences `i > start` of `v` would duplicate subsets already covered and are skipped.",
        comparisonWithBruteForce:
          "Eliminates the deduplication `set`, cuts complexity from `O(N^2 * 2^N)` to `O(N * U)` where `U <= 2^N` is the exact count of unique subsets, and emits Example 1's order directly.",
      },
      visual: {
        title: "Duplicate-Skipping Subset Tree on nums = [1, 2, 2]",
        caption: "Each non-pruned node emits its subset immediately; the second '2' at start=0 is pruned.",
        spec: {
          kind: "tree",
          viewBoxWidth: 640,
          viewBoxHeight: 265,
          nodes: [
            { id: "e", x: 320, y: 26, label: "[]", sub: "emit (1)", highlight: "success" },
            { id: "n1", x: 165, y: 98, label: "[1]", sub: "emit (2)", highlight: "success" },
            { id: "n2", x: 380, y: 98, label: "[2]", sub: "emit (5)", highlight: "success" },
            { id: "p2", x: 540, y: 98, label: "[2] dup", sub: "i=2>0 skip", highlight: "pruned" },
            { id: "n12", x: 100, y: 174, label: "[1, 2]", sub: "emit (3)", highlight: "success" },
            { id: "p12", x: 245, y: 174, label: "[1,2] dup", sub: "i=2>1 skip", highlight: "pruned" },
            { id: "n22", x: 380, y: 174, label: "[2, 2]", sub: "emit (6)", highlight: "success" },
            { id: "n122", x: 100, y: 242, label: "[1, 2, 2]", sub: "emit (4)", highlight: "success" },
          ],
          edges: [
            { from: "e", to: "n1", label: "i=0 (+1)", highlight: true },
            { from: "e", to: "n2", label: "i=1 (+2)", highlight: true },
            { from: "e", to: "p2", label: "i=2", dashed: true },
            { from: "n1", to: "n12", label: "i=1 (+2)", highlight: true },
            { from: "n1", to: "p12", label: "i=2", dashed: true },
            { from: "n2", to: "n22", label: "i=2 (+2 allowed)", highlight: true },
            { from: "n12", to: "n122", label: "i=2 (+2 allowed)", highlight: true },
          ],
        },
        components: [
          { label: "Emit on Entry", desc: "Every DFS call adds curr immediately, covering size-0, size-1, size-2, ... subsets." },
          { label: "i > start Skip", desc: "Skips equal neighbors at the same depth while allowing deeper duplicates like [2, 2]." },
        ],
        walkthroughSteps: [
          "Enter dfs(0, []): emit []. Branch i=0 (+1) -> emit [1].",
          "Inside [1] (start=1): branch i=1 (+2) -> emit [1, 2] -> i=2 (+2) -> emit [1, 2, 2]; then i=2 at start=1 is pruned.",
          "Back at start=0: branch i=1 (+2) -> emit [2] -> i=2 (+2) -> emit [2, 2]; then i=2 at start=0 is pruned, returning 6 subsets.",
        ],
      },
      algorithm: {
        steps: [
          "Sort `nums` ascending.",
          "Define `dfs(nums, start, curr, ans)`: append a copy of `curr` to `ans`.",
          "Loop `i` from `start` to `n - 1`: if `i > start && nums[i] == nums[i - 1]`, `continue`.",
          "Push `nums[i]`, recurse `dfs(nums, i + 1, curr, ans)`, and pop `nums[i]`.",
        ],
        pseudocode: `function subsetsWithDup(nums):
    sort(nums)
    ans = []
    function dfs(start, curr):
        ans.push(copy(curr))
        for i from start to length(nums) - 1:
            if i > start and nums[i] == nums[i - 1]: continue
            curr.push(nums[i])
            dfs(i + 1, curr)
            curr.pop()
    dfs(0, [])
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(const vector<int>& nums, int start, vector<int>& curr, vector<vector<int>>& ans) {
        // Every recursion node represents a unique subset
        ans.push_back(curr);
        for (int i = start; i < static_cast<int>(nums.size()); ++i) {
            // Skip duplicate element at the same recursion level
            if (i > start && nums[i] == nums[i - 1]) continue;
            curr.push_back(nums[i]);
            dfs(nums, i + 1, curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> ans;
        vector<int> curr;
        dfs(nums, 0, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int[] nums, int start, List<Integer> curr, List<List<Integer>> ans) {
        // Every recursion node represents a unique subset
        ans.add(new ArrayList<>(curr));
        for (int i = start; i < nums.length; i++) {
            // Skip duplicate element at the same recursion level
            if (i > start && nums[i] == nums[i - 1]) continue;
            curr.add(nums[i]);
            dfs(nums, i + 1, curr, ans);
            curr.remove(curr.size() - 1);
        }
    }

    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> ans = new ArrayList<>();
        dfs(nums, 0, new ArrayList<>(), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Emitting `curr` at the top of `dfs` means `N` unique subsets are generated across `N` nodes without waiting for `start == n`.",
          "Checking `i > start` guarantees `[1, 2, 2]` and `[2, 2]` are preserved while duplicate sibling branches are pruned immediately.",
        ],
        equivalenceNote:
          "Both C++ and Java sort `nums` and perform identical `i > start` duplicate-skipping DFS.",
      },
      complexity: {
        time: "O(N * 2^N)",
        space: "O(N)",
        timeExplanation:
          "Generates only unique subsets `U <= 2^N`, copying each of length `<= N` once (`O(N * U) <= O(N * 2^N)`), matching the output lower bound.",
        spaceExplanation:
          "Call stack depth and mutable `curr` buffer stay bounded by `N` (`O(N)` auxiliary working space, excluding output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort + generate all `2^N` leaves + `set` deduplication",
          optimized: "Sort + pre-order backtracking skipping `i > start && nums[i] == nums[i-1]`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(N^2 * 2^N)`",
          optimized: "`O(N * U)` (`<= O(N * 2^N)` optimal)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(N * 2^N)` deduplication set",
          optimized: "`O(N)` auxiliary stack + buffer (excluding output)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not require reasoning about `i > start` vs `i > 0`",
          optimized: "Zero `set` memory, visits only unique subsets (`N + 1` nodes for `[5, 5, ..., 5]`), sorted order",
        },
        {
          parameter: "Limitations",
          bruteForce: "Pays `O(log(2^N))` set overhead and explodes when duplicates dominate",
          optimized: "Sorts `nums` in place (copy first if original order must stay intact)",
        },
      ],
      preferableReason:
        "Level-wise duplicate skipping builds exclusively the `U` unique subsets with `O(N)` auxiliary working memory and zero `set` overhead.",
      tradeoffNote:
        "Because returning `U` subsets of average length `<= N` inherently takes `Omega(N * U)` time, sorted backtracking is asymptotically optimal; an iterative cascading loop that extends only the newly added slice from the previous step when `nums[i] == nums[i-1]` achieves the exact same bound iteratively.",
    },
    takeaways: {
      keyConcept:
        "Sorting + `if (i > start && nums[i] == nums[i - 1]) continue;` generates duplicate-free subsets in one clean pass.",
      algorithmicPattern: "Pre-Order Subset Backtracking with Duplicate Skipping",
      commonMistakes: [
        "Forgetting to sort `nums` first—`nums = [2, 1, 2]` without sorting fails to group the two `2`s adjacently and misses duplicates!",
        "Writing `if (i > 0 && ...)` instead of `if (i > start && ...)`, which prevents `[2, 2]` or `[1, 2, 2]` from ever being formed.",
      ],
      edgeCases: [
        "All elements equal (`[2, 2, 2]`): returns `[[], [2], [2, 2], [2, 2, 2]]` in just 4 calls.",
        "Negative and positive duplicates (`[-1, -1, 0]`): sorting places `-1, -1, 0` cleanly in order.",
      ],
      interviewTips: [
        "Notice how identical the `i > start && arr[i] == arr[i - 1]` trick is between `Subsets II` and `Combination Sum II`—master it once and apply it everywhere.",
        "Mention the iterative 'extend only previous round's new subsets on duplicates' variant if asked for a non-recursive solution.",
      ],
      relatedProblemIds: ["power-set", "subsets-i", "combination-sum-ii"],
    },
  },

  {
    id: "combination-sum-iii",
    sequenceNumber: 156,
    moduleOrder: 7,
    moduleSlug: "recursion",
    moduleTitle: "Recursion",
    topicId: "recursion--faqs-medium",
    topicTitle: "FAQs (Medium)",
    title: "Combination Sum III",
    difficulty: "Pro",
    topicTags: ["Recursion & Backtracking", "Arrays"],
    patternTags: ["Permutations & Combinations"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/combination-sum-iii",
      leetcodeUrl: "https://leetcode.com/problems/combination-sum-iii/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Find all valid combinations of exactly `k` distinct digits chosen from `1` through `9` (each digit used **at most once**) such that their sum equals `n`. Return the list of valid combinations in any order without duplicates.",
      inputFormat:
        "Two integers `k` (`2 <= k <= 9`) and `n` (`1 <= n <= 60`).",
      outputFormat:
        "Return a 2D list containing every distinct `k`-element subset of `{1..9}` summing to `n`.",
      constraints: ["2 <= k <= 9", "1 <= n <= 60"],
      examples: [
        {
          input: "k = 3, n = 7",
          output: "[[1, 2, 4]]",
          explanation: "1 + 2 + 4 = 7 is the sole 3-digit combination summing to 7.",
        },
        {
          input: "k = 3, n = 9",
          output: "[[1, 2, 6], [1, 3, 5], [2, 3, 4]]",
          explanation: "Three distinct 3-element subsets of {1..9} sum to 9.",
        },
        {
          input: "k = 3, n = 8",
          output: "[[1, 2, 5], [1, 3, 4]]",
          explanation: "1+2+5 = 8 and 1+3+4 = 8 are the only 2 valid combinations.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> combinationSum3(int k, int n)` | Java: `public List<List<Integer>> combinationSum3(int k, int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "9-Bit Mask Enumeration Over {1..9} (All 512 Subsets)",
      intuition: {
        thinking:
          "Because the candidate pool is fixed to only 9 digits (`1..9`), there are only `2^9 = 512` possible subsets in total. We can scan all 512 bitmasks and keep those with `k` set bits whose digits sum to `n`.",
        coreIdea:
          "Loop `mask` from `0` to `(1 << 9) - 1`. For each mask, iterate `d` from `0` to `8`: whenever bit `d` is `1`, add digit `d + 1` to `curr` and accumulate `sum`. If `curr.size() == k` and `sum == n`, append `curr` to `ans`.",
        whyItWorks:
          "Every subset of `{1..9}` appears once among the 512 bitmasks, guaranteeing no duplicate combinations and catching every valid `k`-subset summing to `n`.",
      },
      visual: {
        title: "9-Bit Mask Scan on k = 3, n = 7",
        caption: "Tests all 512 subsets of {1..9}; only mask 11 (binary 000001011) has size 3 and sum 7.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "mask = 7 (000000111)",
              statusNote: "digits [1, 2, 3] -> count=3, sum=6 != 7 -> skip",
              cells: [
                { label: "[1, 2, 3] sum=6", highlight: "error" },
              ],
            },
            {
              stepTitle: "mask = 11 (000001011)",
              statusNote: "digits [1, 2, 4] -> count=3, sum=7 == n -> KEEP!",
              cells: [
                { label: "[1, 2, 4] sum=7", highlight: "success" },
              ],
            },
            {
              stepTitle: "Masks 12..511",
              statusNote: "428 wrong-count masks + 82 wrong-sum masks skipped -> 1 result",
              cells: [
                { label: "checked: 512 masks", highlight: "dim" },
                { label: "ans: [[1, 2, 4]]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "mask in [0..511]", desc: "Enumerates every subset of {1..9} regardless of size k or target n." },
          { label: "Size & Sum Filter", desc: "Retains only subsets satisfying curr.size() == k and sum == n." },
        ],
        walkthroughSteps: [
          "Iterate all 2^9 = 512 bitmasks covering subsets of {1..9}.",
          "Mask 11 (bits 0, 1, 3) builds [1, 2, 4] with size 3 == k and sum 7 == n -> appended to ans.",
          "Remaining 511 masks fail size == 3 or sum == 7, returning [[1, 2, 4]].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize empty result list `ans`.",
          "Loop `mask` from `0` to `(1 << 9) - 1` (`511`): build `curr` and `sum` across `d = 0..8` where `(mask & (1 << d)) != 0` (`digit = d + 1`).",
          "If `curr.size() == k && sum == n`, add `curr` to `ans`.",
          "Return `ans`.",
        ],
        pseudocode: `function comb3Brute(k, n):
    ans = []
    for mask from 0 to (1 << 9) - 1:
        curr = [], sum = 0
        for d from 0 to 8:
            if (mask & (1 << d)) != 0:
                curr.push(d + 1)
                sum += (d + 1)
        if length(curr) == k and sum == n:
            ans.push(curr)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> combinationSum3(int k, int n) {
        vector<vector<int>> ans;
        for (int mask = 0; mask < (1 << 9); ++mask) {
            vector<int> curr;
            int sum = 0;
            for (int d = 0; d < 9; ++d) {
                if (mask & (1 << d)) {
                    curr.push_back(d + 1);
                    sum += (d + 1);
                }
            }
            if (static_cast<int>(curr.size()) == k && sum == n) {
                ans.push_back(move(curr));
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum3(int k, int n) {
        List<List<Integer>> ans = new ArrayList<>();
        for (int mask = 0; mask < (1 << 9); mask++) {
            List<Integer> curr = new ArrayList<>();
            int sum = 0;
            for (int d = 0; d < 9; d++) {
                if ((mask & (1 << d)) != 0) {
                    curr.add(d + 1);
                    sum += (d + 1);
                }
            }
            if (curr.size() == k && sum == n) {
                ans.add(curr);
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Evaluates all 512 masks and allocates a temporary `curr` list on all 512 iterations—even when `n = 60` (impossible since `1+..+9 = 45`) or `k = 2, n = 3`.",
          "Still fast because `2^9 = 512` is constant, though it scales poorly if the digit alphabet `{1..9}` were generalized to `{1..M}`.",
        ],
        equivalenceNote:
          "Both C++ and Java test identical 9-bit subsets `0..511` and filter by `curr.size() == k && sum == n`.",
      },
      complexity: {
        time: "O(9 * 2^9)",
        space: "O(1)",
        timeExplanation:
          "Always scans `9 * 512 = 4,608` bit checks regardless of `k` and `n` (generalizes to `O(M * 2^M)` for pool size `M`).",
        spaceExplanation:
          "Temporary `curr` buffer holds at most 9 integers (`O(1)` auxiliary relative to `k <= 9`, excluding output).",
      },
    },
    optimized: {
      label: "Bounded Backtracking with Count-Limit & Sum-Overshoot Pruning",
      intuition: {
        thinking:
          "Why explore subsets of wrong sizes or digits larger than `remSum`? At each step we know BOTH how many digits we still need (`remCount`) and how much sum remains (`remSum`), letting us bound the loop directly!",
        bruteForceBottleneck:
          "Checks all 512 subsets blindly without stopping when `d > remSum` or when fewer than `remCount` digits remain up to `9`.",
        coreIdea:
          "Recurse `dfs(startDigit, remCount, remSum, curr, ans)`: if `remCount == 0`, emit `curr` iff `remSum == 0` and return. Loop `d` from `startDigit` only up to `10 - remCount` (ensuring enough digits remain up to `9`), and `break` immediately if `d > remSum`.",
        eliminatedWork:
          "Skips wrong-cardinality combinations completely and prunes oversized digits (`d > remSum`) and impossible tails (`d > 10 - remCount`), visiting ~`10` states for `k = 3, n = 7` instead of `512` masks.",
        techniqueUsed: "Dual-Bound Pruned Backtracking (Cardinality + Remaining Sum)",
        whyItWorks:
          "To pick `remCount` strictly increasing digits from `[d .. 9]`, the largest valid start is `9 - remCount + 1 = 10 - remCount`; anything higher runs out of digits before reaching `remCount`. And since digits are positive and increasing, `d > remSum` guarantees no larger digit can sum to `remSum`.",
        comparisonWithBruteForce:
          "Shrinks search space from `2^9 = 512` masks down to pruned `C(9, k)` branches (`<= 126` worst case, and `0` steps on impossible targets like `n > 45` or `n = 1, k = 3`).",
      },
      visual: {
        title: "Dual-Pruned Backtracking Tree on k = 3, n = 7",
        caption: "Loop caps at d <= 10 - remCount and breaks when d > remSum, reaching [1, 2, 4] directly.",
        spec: {
          kind: "tree",
          viewBoxWidth: 660,
          viewBoxHeight: 275,
          nodes: [
            { id: "r", x: 330, y: 26, label: "start=1, k=3, n=7", highlight: "accent" },
            { id: "d1", x: 165, y: 92, label: "[1] remK=2, remS=6", highlight: "accent" },
            { id: "d2", x: 400, y: 92, label: "[2] remK=2, remS=5", highlight: "accent" },
            { id: "d3", x: 560, y: 92, label: "[3] remK=2, remS=4", sub: "next >=4, 4+5>4", highlight: "pruned" },
            { id: "d12", x: 95, y: 168, label: "[1,2] remK=1, remS=4", highlight: "accent" },
            { id: "d13", x: 245, y: 168, label: "[1,3] remK=1, remS=3", sub: "next>=4 > 3", highlight: "pruned" },
            { id: "d23", x: 400, y: 168, label: "[2,3] remK=1, remS=2", sub: "next>=4 > 2", highlight: "pruned" },
            { id: "d124", x: 95, y: 242, label: "[1, 2, 4] hit!", highlight: "success" },
            { id: "d125", x: 235, y: 242, label: "d=5 > remS=4", sub: "break", highlight: "pruned" },
          ],
          edges: [
            { from: "r", to: "d1", label: "+1", highlight: true },
            { from: "r", to: "d2", label: "+2" },
            { from: "r", to: "d3", label: "+3", dashed: true },
            { from: "d1", to: "d12", label: "+2", highlight: true },
            { from: "d1", to: "d13", label: "+3", dashed: true },
            { from: "d2", to: "d23", label: "+3", dashed: true },
            { from: "d12", to: "d124", label: "+4", highlight: true },
            { from: "d12", to: "d125", label: "d>4", dashed: true },
          ],
        },
        components: [
          { label: "d <= 10 - remCount", desc: "Prevents branching when fewer than remCount digits exist up to 9." },
          { label: "d > remSum Break", desc: "Halts the loop immediately once candidate digit d exceeds remaining sum." },
        ],
        walkthroughSteps: [
          "From start=1 (remK=3, remS=7), pick 1 -> [1] (remK=2, remS=6).",
          "Pick 2 -> [1, 2] (remK=1, remS=4); pick 4 -> [1, 2, 4] (remK=0, remS=0) -> emit!",
          "Trying d=5 breaks immediately (5 > 4); [1, 3] (next >= 4 > 3) and [2, 3] (next >= 4 > 2) prune instantly.",
        ],
      },
      algorithm: {
        steps: [
          "Define `dfs(startDigit, remCount, remSum, curr, ans)`.",
          "If `remCount == 0`: if `remSum == 0`, add a copy of `curr` to `ans`; return.",
          "Let `maxDigit = 10 - remCount`. Loop `d` from `startDigit` to `maxDigit`: if `d > remSum`, `break`.",
          "Push `d`, recurse `dfs(d + 1, remCount - 1, remSum - d, curr, ans)`, and pop `d`.",
        ],
        pseudocode: `function combinationSum3(k, n):
    ans = []
    function dfs(start, remK, remS, curr):
        if remK == 0:
            if remS == 0: ans.push(copy(curr))
            return
        for d from start to 10 - remK:
            if d > remS: break
            curr.push(d)
            dfs(d + 1, remK - 1, remS - d, curr)
            curr.pop()
    dfs(1, k, n, [])
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    static void dfs(int start, int remK, int remSum, vector<int>& curr, vector<vector<int>>& ans) {
        if (remK == 0) {
            if (remSum == 0) ans.push_back(curr);
            return;
        }
        // Need remK digits from [d..9], so d cannot exceed 10 - remK
        int maxDigit = 10 - remK;
        for (int d = start; d <= maxDigit; ++d) {
            if (d > remSum) break; // Remaining digits >= d also exceed remSum
            curr.push_back(d);
            dfs(d + 1, remK - 1, remSum - d, curr, ans);
            curr.pop_back();
        }
    }

public:
    vector<vector<int>> combinationSum3(int k, int n) {
        vector<vector<int>> ans;
        vector<int> curr;
        curr.reserve(k);
        dfs(1, k, n, curr, ans);
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static void dfs(int start, int remK, int remSum, List<Integer> curr, List<List<Integer>> ans) {
        if (remK == 0) {
            if (remSum == 0) ans.add(new ArrayList<>(curr));
            return;
        }
        // Need remK digits from [d..9], so d cannot exceed 10 - remK
        int maxDigit = 10 - remK;
        for (int d = start; d <= maxDigit; d++) {
            if (d > remSum) break; // Remaining digits >= d also exceed remSum
            curr.add(d);
            dfs(d + 1, remK - 1, remSum - d, curr, ans);
            curr.remove(curr.size() - 1);
        }
    }

    public List<List<Integer>> combinationSum3(int k, int n) {
        List<List<Integer>> ans = new ArrayList<>();
        dfs(1, k, n, new ArrayList<>(k), ans);
        return ans;
    }
}`,
        lineByLineNotes: [
          "Bounding `d <= 10 - remK` ensures we never waste calls on tails too short to supply `remK` distinct digits.",
          "Even tighter bounds (`minPossible = remK * d + remK * (remK - 1) / 2 > remSum`) can break even sooner when `n` is small.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical count and remaining-sum loop pruning over `{1..9}`.",
      },
      complexity: {
        time: "O(C(9, k) * k)",
        space: "O(k)",
        timeExplanation:
          "Explores at most `C(9, k)` (`<= 126`) `k`-combinations, pruned further by `d > remSum` (for a general pool `{1..M}`, `O(C(M, k) * k)`).",
        spaceExplanation:
          "Recursion depth and working list `curr` hold at most `k <= 9` digits (`O(k)` auxiliary memory, excluding output).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "9-bit mask scanning all `512` subsets of `{1..9}`",
          optimized: "Backtracking bounded by `d <= 10 - remK` and `d <= remSum`",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "`O(9 * 2^9)` (`4,608` bit checks always)",
          optimized: "`O(C(9, k) * k)` (`<= 126` branches, pruned tightly)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "`O(1)` (`curr` of size `<= 9`)",
          optimized: "`O(k)` call stack + `curr` (`k <= 9`)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial non-recursive loop over 512 masks",
          optimized: "Skips wrong-size subsets and dead sums immediately; scales cleanly to larger pools `{1..M}`",
        },
        {
          parameter: "Limitations",
          bruteForce: "Explores `2^M` subsets even when `k = 2` or `n = 60` (impossible)",
          optimized: "Uses `O(k)` recursion frames",
        },
      ],
      preferableReason:
        "Dual-bound backtracking (`d <= 10 - remK` and `d <= remSum`) prunes impossible cardinalities and sums immediately and scales asymptotically as `C(M, k)` rather than `2^M`.",
      tradeoffNote:
        "Because `M = 9` is tiny (`2^9 = 512`), both approaches finish in microseconds, yet dual-bound pruning matters hugely if the interviewer generalizes the pool from `{1..9}` to `{1..M}`.",
    },
    takeaways: {
      keyConcept:
        "Combining cardinality bounds (`d <= 10 - remK`) with sum monotonicity (`d > remSum -> break`) turns subset search into tight `C(9, k)` backtracking.",
      algorithmicPattern: "Fixed-Size Combination Backtracking with Dual Bounds",
      commonMistakes: [
        "Allowing `0` or `10`, or reusing the same digit twice (`dfs(d, ...)` instead of `dfs(d + 1, ...)`).",
        "Missing the impossible-target guard when `n > 45` (max possible sum `1+..+9 = 45`, e.g., `n = 60` in constraints!).",
      ],
      edgeCases: [
        "`k = 3, n = 60`: exceeds `1+..+9 = 45`, returning `[]` cleanly.",
        "`k = 9, n = 45`: returns `[[1, 2, 3, 4, 5, 6, 7, 8, 9]]`.",
        "`k = 2, n = 1`: `d = 1` leaves `remS = 0` with `remK = 1`, breaking immediately -> `[]`.",
      ],
      interviewTips: [
        "State `max sum = 45` (`1+2+...+9`) and `min sum = k*(k+1)/2` as optional instant `O(1)` early-exit guards.",
        "Highlight why `O(C(M, k) * k)` beats `O(M * 2^M)` when `M` increases beyond `9`.",
      ],
      relatedProblemIds: ["combination-sum", "combination-sum-ii", "subsets-ii"],
    },
  },
];
