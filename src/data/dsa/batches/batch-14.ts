import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_14: DSACodingProblem[] = [
  {
    id: "infix-to-prefix-conversion",
    sequenceNumber: 255,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Infix to Prefix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/infix-to-prefix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a syntactically valid arithmetic expression in infix notation (operators placed between operands, possibly with parentheses), convert it into its equivalent prefix (Polish) notation where every operator precedes its two operands.",
      inputFormat:
        "A non-empty string `s` with no whitespace containing lowercase letters (`a`-`z`), binary operators (`+`, `-`, `*`, `/`, and optionally `^`), and balanced parentheses `(` and `)`.",
      outputFormat:
        "Return a string representing the equivalent prefix expression without parentheses or spaces.",
      constraints: [
        "1 <= s.length <= 1000",
        "s contains only operands (a-z), binary operators (+, -, *, /, ^), and parentheses (, )",
        "The input expression is guaranteed to be syntactically valid and balanced",
      ],
      examples: [
        {
          input: 's = "(a+b)*c"',
          output: '"*+abc"',
          explanation:
            "Parentheses force (a + b) to evaluate first (+ab), and multiplying that subexpression by c places * before +ab and c.",
        },
        {
          input: 's = "a+b*c"',
          output: '"+a*bc"',
          explanation:
            "Multiplication has higher precedence than addition, so b*c becomes *bc first, then + combines a and *bc.",
        },
        {
          input: 's = "((a-(b/c))*((a/k)-l))"',
          output: '"*-a/bc-/akl"',
          explanation:
            "Converting inner subexpressions gives /bc, -a/bc, /ak, -/akl, and the outer * combines them.",
        },
      ],
      starterSignatureNote:
        "C++: `string infixToPrefix(const string& s)` | Java: `public String infixToPrefix(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Recursive Divide at Lowest-Precedence Root Operator",
      intuition: {
        thinking:
          "Every valid infix expression corresponds to a binary expression tree whose root is the last operator evaluated outside all enclosing parentheses.",
        coreIdea:
          "Strip any matching outer parentheses wrapping the entire slice `[l, r]`, scan at parenthesis depth 0 to find the lowest-precedence operator (respecting associativity), emit that operator first, and recursively convert the left and right substrings.",
        whyItWorks:
          "The operator evaluated last sits at the root of the expression tree, so in prefix (pre-order) traversal it appears immediately before the prefix forms of its left and right subtrees.",
      },
      visual: {
        title: "Top-Down Root Operator Split on (a+b)*c",
        caption: "Strip redundant outer parentheses only when the opening '(' closes at the very end.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 210,
          nodes: [
            { id: "mul", x: 210, y: 36, label: "*", sub: "root (depth 0)", highlight: "accent" },
            { id: "plus", x: 120, y: 110, label: "+", sub: "left: (a+b)", highlight: "warn" },
            { id: "c", x: 300, y: 110, label: "c", sub: "right: c", highlight: "success" },
            { id: "a", x: 70, y: 180, label: "a", highlight: "success" },
            { id: "b", x: 170, y: 180, label: "b", highlight: "success" },
          ],
          edges: [
            { from: "mul", to: "plus", label: "L", highlight: true },
            { from: "mul", to: "c", label: "R", highlight: true },
            { from: "plus", to: "a", label: "L" },
            { from: "plus", to: "b", label: "R" },
          ],
        },
        components: [
          { label: "Depth-0 Scan", desc: "Ignores operators inside parentheses while locating the lowest-precedence split." },
          { label: "Associativity Rule", desc: "Left-associative (+, -, *, /) picks the rightmost lowest-precedence op; right-associative (^) picks the leftmost." },
        ],
        walkthroughSteps: [
          "Scan '(a+b)*c' at depth 0: '*' is the only depth-0 operator.",
          "Recurse left on '(a+b)', strip wrapping parentheses to 'a+b', and split at '+'.",
          "Combine pre-order outputs: '*' + '+ab' + 'c' = '*+abc'.",
        ],
      },
      algorithm: {
        steps: [
          "Write a recursive helper `solve(s, l, r)` that strips outer parentheses whenever `s[l] == '('` matches `s[r]` at the very end of `[l, r]`.",
          "If `l == r`, return the single operand character `s[l]`.",
          "Scan `i` from `l` to `r` tracking parenthesis depth. Among operators at depth `0`, select the lowest-precedence operator: take the rightmost occurrence for left-associative `+ - * /`, or the leftmost occurrence if minimum precedence is right-associative `^`.",
          "Return `s[split] + solve(s, l, split - 1) + solve(s, split + 1, r)`.",
        ],
        pseudocode: `function solve(s, l, r):
    while s[l] == '(' and matchingParen(s, l) == r:
        l++, r--
    if l == r: return s[l]
    minPrec = INF, split = -1, depth = 0
    for i from l to r:
        if s[i] == '(': depth++
        else if s[i] == ')': depth--
        else if depth == 0 and isOp(s[i]):
            p = prec(s[i])
            if p < minPrec or (p == minPrec and s[i] != '^'):
                minPrec = p; split = i
    return s[split] + solve(s, l, split - 1) + solve(s, split + 1, r)`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
using namespace std;

class Solution {
private:
    static int precedence(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    static bool isOuterWrapped(const string& s, int l, int r) {
        if (s[l] != '(' || s[r] != ')') return false;
        int depth = 0;
        for (int i = l; i <= r; ++i) {
            if (s[i] == '(') ++depth;
            else if (s[i] == ')') --depth;
            // Outer '(' closes before reaching r
            if (depth == 0 && i < r) return false;
        }
        return depth == 0;
    }

    string buildPrefix(const string& s, int l, int r) {
        while (l < r && isOuterWrapped(s, l, r)) {
            ++l;
            --r;
        }
        if (l == r) return string(1, s[l]);

        int depth = 0;
        int minPrec = 4;
        int split = -1;
        for (int i = l; i <= r; ++i) {
            char ch = s[i];
            if (ch == '(') {
                ++depth;
            } else if (ch == ')') {
                --depth;
            } else if (depth == 0 && precedence(ch) > 0) {
                int p = precedence(ch);
                // Left-associative ops pick rightmost; '^' (right-assoc) picks leftmost
                if (p < minPrec || (p == minPrec && ch != '^')) {
                    minPrec = p;
                    split = i;
                }
            }
        }
        return string(1, s[split]) + buildPrefix(s, l, split - 1) + buildPrefix(s, split + 1, r);
    }

public:
    string infixToPrefix(const string& s) {
        if (s.empty()) return "";
        return buildPrefix(s, 0, static_cast<int>(s.size()) - 1);
    }
};`,
        java: `import java.util.*;

class Solution {
    private int precedence(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    private boolean isOuterWrapped(String s, int l, int r) {
        if (s.charAt(l) != '(' || s.charAt(r) != ')') return false;
        int depth = 0;
        for (int i = l; i <= r; i++) {
            if (s.charAt(i) == '(') depth++;
            else if (s.charAt(i) == ')') depth--;
            if (depth == 0 && i < r) return false;
        }
        return depth == 0;
    }

    private String buildPrefix(String s, int l, int r) {
        while (l < r && isOuterWrapped(s, l, r)) {
            l++;
            r--;
        }
        if (l == r) return String.valueOf(s.charAt(l));

        int depth = 0;
        int minPrec = 4;
        int split = -1;
        for (int i = l; i <= r; i++) {
            char ch = s.charAt(i);
            if (ch == '(') {
                depth++;
            } else if (ch == ')') {
                depth--;
            } else if (depth == 0 && precedence(ch) > 0) {
                int p = precedence(ch);
                // Left-associative ops pick rightmost; '^' picks leftmost
                if (p < minPrec || (p == minPrec && ch != '^')) {
                    minPrec = p;
                    split = i;
                }
            }
        }
        return s.charAt(split) + buildPrefix(s, l, split - 1) + buildPrefix(s, split + 1, r);
    }

    public String infixToPrefix(String s) {
        if (s == null || s.isEmpty()) return "";
        return buildPrefix(s, 0, s.length() - 1);
    }
}`,
        lineByLineNotes: [
          "`isOuterWrapped` checks that the opening `'('` at `l` only drops `depth` back to `0` at index `r`, avoiding stripping `'(a)+(b)'`.",
          "Using `p == minPrec && ch != '^'` ensures left-associative chains like `a-b-c` split as `(a-b)-c`, while `a^b^c` splits as `a^(b^c)`.",
        ],
        equivalenceNote:
          "Both C++ and Java implementations mirror the same recursive AST-root split and string concatenation order.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "A skewed expression like `a+b+c+...` rescans `O(N)` characters at each of the `N` operator splits.",
        spaceExplanation:
          "Recursion depth can reach `O(N)` and string concatenation across levels creates `O(N^2)` intermediate character copies.",
      },
    },
    optimized: {
      label: "Reverse-Swap + Modified Shunting-Yard Stack + Reverse",
      intuition: {
        thinking:
          "Postfix places operators after operands while prefix places operators before operands. Reversing the infix string turns prefix emission into a postfix-style pass, provided parentheses and operator associativity rules are flipped appropriately.",
        coreIdea:
          "Reverse the infix string and swap `'('` with `')'`. Run a single-pass operator stack that emits a postfix-like buffer (popping strictly higher precedence for left-associative ops and greater-or-equal precedence for `'^'`). Finally, reverse the emitted buffer.",
        whyItWorks:
          "Reversing the final output moves operators before their operands and restores original left-to-right operand order. Flipping strict vs non-strict tie-breaking compensates for scanning operators in reverse so left-associative ties stay on the stack while `'^'` ties pop.",
        bruteForceBottleneck:
          "Top-down recursion repeatedly scans substrings at every operator node and rebuilds concatenated strings.",
        eliminatedWork:
          "Eliminates repeated depth scans and quadratic string concatenations with a single linear stack pass.",
        techniqueUsed: "String Reversal + Monotonic Precedence Operator Stack",
        comparisonWithBruteForce:
          "Reduces both time and auxiliary space from O(N^2) to linear O(N) while preserving identical associativity.",
      },
      visual: {
        title: "Reverse-Convert-Reverse Trace on (a+b)*c",
        caption: "Step 1: reverse & swap parens -> c*(b+a). Step 2: modified postfix -> cba+*. Step 3: reverse -> *+abc.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "1. Reverse + Swap ()",
              statusNote: "(a+b)*c -> c*(b+a)",
              cells: [
                { label: "c", highlight: "accent" },
                { label: "*", highlight: "warn" },
                { label: "(", highlight: "dim" },
                { label: "b", highlight: "accent" },
                { label: "+", highlight: "warn" },
                { label: "a", highlight: "accent" },
                { label: ")", highlight: "dim" },
              ],
            },
            {
              stepTitle: "2. Scan c, *, (, b, +, a",
              statusNote: "stack=[*, (, +], out=cba",
              cells: [
                { label: "out: cba", highlight: "success" },
                { label: "stk: * ( +", highlight: "warn" },
              ],
            },
            {
              stepTitle: "3. Close ) & Drain",
              statusNote: "pop '+' and '*', out=cba+*",
              cells: [
                { label: "out: cba+*", highlight: "success" },
                { label: "stk: empty", highlight: "dim" },
              ],
            },
            {
              stepTitle: "4. Reverse Output",
              statusNote: "prefix = *+abc",
              cells: [
                { label: "*", highlight: "warn" },
                { label: "+", highlight: "warn" },
                { label: "a", highlight: "success" },
                { label: "b", highlight: "success" },
                { label: "c", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Reversed Buffer", desc: "Swaps '(' and ')' so reversed subexpressions preserve original grouping." },
          { label: "Operator Stack", desc: "Holds pending operators in strictly increasing precedence under normal reversal, with '^' popping on equal precedence." },
        ],
        walkthroughSteps: [
          "Reverse '(a+b)*c' and flip '(' <-> ')' to get 'c*(b+a)'.",
          "Scan 'c*(b+a)' left-to-right: operands go directly to output, operators use the modified precedence stack -> 'cba+*'.",
          "Reverse 'cba+*' to obtain the final prefix expression '*+abc'.",
        ],
      },
      algorithm: {
        steps: [
          "Reverse `s` and swap `'('` with `')'` (and `')'` with `'('`).",
          "Scan each character `ch` in the reversed string: if `ch` is an operand (`isalnum`), append it to `res`.",
          "If `ch == '('`, push it onto `st`. If `ch == ')'`, pop and append operators until `'('` is popped.",
          "If `ch` is an operator: while `st` is non-empty and (`prec(st.top()) > prec(ch)` OR (`prec(st.top()) == prec(ch)` and `ch == '^'`)), pop and append `st.top()`; then push `ch`.",
          "Pop all remaining operators to `res`, reverse `res`, and return it.",
        ],
        pseudocode: `function infixToPrefix(s):
    rev = reverseAndSwapParens(s)
    st = empty stack, out = ""
    for ch in rev:
        if isOperand(ch): out.append(ch)
        else if ch == '(': st.push(ch)
        else if ch == ')':
            while st.top() != '(': out.append(st.pop())
            st.pop()
        else:
            while st not empty and (prec(st.top()) > prec(ch) or (prec(st.top()) == prec(ch) and ch == '^')):
                out.append(st.pop())
            st.push(ch)
    while st not empty: out.append(st.pop())
    return reverse(out)`,
      },
      code: {
        cpp: `#include <algorithm>
#include <cctype>
#include <stack>
#include <string>
using namespace std;

class Solution {
private:
    static int precedence(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

public:
    string infixToPrefix(const string& s) {
        if (s.empty()) return "";

        string rev = s;
        reverse(rev.begin(), rev.end());
        for (char& ch : rev) {
            if (ch == '(') ch = ')';
            else if (ch == ')') ch = '(';
        }

        stack<char> st;
        string out;
        out.reserve(rev.size());

        for (char ch : rev) {
            if (isalnum(static_cast<unsigned char>(ch))) {
                out.push_back(ch);
            } else if (ch == '(') {
                st.push(ch);
            } else if (ch == ')') {
                while (!st.empty() && st.top() != '(') {
                    out.push_back(st.top());
                    st.pop();
                }
                if (!st.empty()) st.pop();
            } else {
                // Under reversal: left-assoc pops only on strictly greater; '^' pops on equal too
                while (!st.empty() && st.top() != '(' &&
                       (precedence(st.top()) > precedence(ch) ||
                        (precedence(st.top()) == precedence(ch) && ch == '^'))) {
                    out.push_back(st.top());
                    st.pop();
                }
                st.push(ch);
            }
        }

        while (!st.empty()) {
            out.push_back(st.top());
            st.pop();
        }
        reverse(out.begin(), out.end());
        return out;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int precedence(char op) {
        if (op == '^') return 3;
        if (op == '*' || op == '/') return 2;
        if (op == '+' || op == '-') return 1;
        return 0;
    }

    public String infixToPrefix(String s) {
        if (s == null || s.isEmpty()) return "";

        StringBuilder rev = new StringBuilder(s.length());
        for (int i = s.length() - 1; i >= 0; i--) {
            char ch = s.charAt(i);
            if (ch == '(') rev.append(')');
            else if (ch == ')') rev.append('(');
            else rev.append(ch);
        }

        Deque<Character> st = new ArrayDeque<>();
        StringBuilder out = new StringBuilder(s.length());

        for (int i = 0; i < rev.length(); i++) {
            char ch = rev.charAt(i);
            if (Character.isLetterOrDigit(ch)) {
                out.append(ch);
            } else if (ch == '(') {
                st.push(ch);
            } else if (ch == ')') {
                while (!st.isEmpty() && st.peek() != '(') {
                    out.append(st.pop());
                }
                if (!st.isEmpty()) st.pop();
            } else {
                // Under reversal: left-assoc pops only on strictly greater; '^' pops on equal too
                while (!st.isEmpty() && st.peek() != '(' &&
                       (precedence(st.peek()) > precedence(ch) ||
                        (precedence(st.peek()) == precedence(ch) && ch == '^'))) {
                    out.append(st.pop());
                }
                st.push(ch);
            }
        }

        while (!st.isEmpty()) {
            out.append(st.pop());
        }
        return out.reverse().toString();
    }
}`,
        lineByLineNotes: [
          "Reversing and swapping `'('` and `')'` mirrors the expression so the first operator after reversal corresponds to the last in original order.",
          "Checking `precedence(top) == precedence(ch) && ch == '^'` prevents `a^b^c` from reversing associativity into `(a^b)^c`.",
        ],
        equivalenceNote:
          "Both C++ (`std::stack`) and Java (`ArrayDeque` + `StringBuilder`) perform the exact same reversal, tie-break rule, and final reverse.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Reversing takes O(N), and each character is pushed and popped from the operator stack at most once.",
        spaceExplanation:
          "The reversed string, operator stack, and output buffer each hold at most N characters.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Recursive depth-0 operator split", optimized: "Reverse + modified Shunting-Yard + reverse" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Directly mirrors the expression tree definition", optimized: "Single linear scan with no recursion overhead" },
        { parameter: "Limitations", bruteForce: "Rescans substrings and copies strings repeatedly", optimized: "Requires careful associativity inversion on '^'" },
      ],
      preferableReason:
        "The reverse-and-stack method converts any length-1000 expression in strict linear time with minimal memory allocations.",
      tradeoffNote:
        "Both approaches use O(N) stack space in the worst case (nested parentheses), but only the iterative stack avoids quadratic string copies and call-stack depth.",
    },
    takeaways: {
      keyConcept: "Reversing an infix expression swaps prefix-postfix duality while flipping operator tie-breaking rules.",
      algorithmicPattern: "Expression Parsing with Precedence Stack",
      commonMistakes: [
        "Forgetting to swap '(' and ')' after reversing the infix string.",
        "Using `>=` unconditionally on the stack, which turns left-associative `a-b-c` into `a-(b-c)`.",
      ],
      edgeCases: [
        "Single-operand expression like `\"a\"` with zero operators.",
        "Redundant outer parentheses `\"((a+b))\"` and right-associative chains `\"a^b^c\"`.",
      ],
      interviewTips: [
        "Always test associativity with `a-b-c` (`--abc`) and `a^b^c` (`^a^bc`) to verify `<` vs `<=` tie-breaking.",
        "Use `ArrayDeque` instead of legacy `Stack` in Java and reserve output buffer capacity in C++.",
      ],
      relatedProblemIds: [
        "prefix-to-infix-conversion",
        "postfix-to-prefix-conversion",
        "postfix-to-infix-conversion",
      ],
    },
  },
  {
    id: "prefix-to-infix-conversion",
    sequenceNumber: 256,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Prefix to Infix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/prefix-to-infix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a valid arithmetic expression in prefix (Polish) notation, convert it into an equivalent fully parenthesized infix expression where every binary operation is wrapped in parentheses `(left op right)`.",
      inputFormat:
        "A non-empty string `s` representing a valid prefix expression containing operands (`a`-`z`, `0`-`9`) and binary operators (`+`, `-`, `*`, `/`, `^`).",
      outputFormat:
        "Return the fully parenthesized infix string.",
      constraints: [
        "1 <= s.length <= 10^4",
        "Operands are lowercase letters (a-z) or digits (0-9)",
        "Operators are +, -, *, /, ^ and the input expression is guaranteed valid",
      ],
      examples: [
        {
          input: 's = "+ab"',
          output: '"(a+b)"',
          explanation: "Operator '+' applies to operands 'a' and 'b', yielding '(a+b)'.",
        },
        {
          input: 's = "*+ab-cd"',
          output: '"((a+b)*(c-d))"',
          explanation: "Subexpressions '+ab' -> '(a+b)' and '-cd' -> '(c-d)' are combined by '*'.",
        },
        {
          input: 's = "^a*bc"',
          output: '"(a^(b*c))"',
          explanation: "The right operand of '^' is the subexpression '*bc' -> '(b*c)'.",
        },
      ],
      starterSignatureNote:
        "C++: `string prefixToInfix(string s)` | Java: `public String prefixToInfix(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Iterative Token-List Scan and Merge",
      intuition: {
        thinking:
          "In prefix notation, any operator immediately followed by two atomic operands (or already-converted parenthesized subexpressions) forms a reducible triple `[op, A, B]`.",
        coreIdea:
          "Initialize a mutable list of single-character token strings. Repeatedly scan from left to right to find the first triple `(op, A, B)` where `op` is an unreduced operator and `A`, `B` are operands or reduced expressions, and merge them into `\"(\" + A + op + B + \")\"`.",
        whyItWorks:
          "Every valid non-trivial prefix expression contains at least one innermost operator followed directly by two operands; reducing it shrinks the token count by two until one expression remains.",
      },
      visual: {
        title: "Repeated Triple Reduction on *+ab-cd",
        caption: "Each pass finds [op, left, right] and replaces 3 tokens with 1 parenthesized string.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 0 (Initial)",
              statusNote: "7 tokens",
              cells: [
                { label: "*", highlight: "dim" },
                { label: "+", highlight: "warn" },
                { label: "a", highlight: "accent" },
                { label: "b", highlight: "accent" },
                { label: "-", highlight: "dim" },
                { label: "c", highlight: "dim" },
                { label: "d", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pass 1 (Reduce +ab)",
              statusNote: "5 tokens",
              cells: [
                { label: "*", highlight: "dim" },
                { label: "(a+b)", highlight: "success" },
                { label: "-", highlight: "warn" },
                { label: "c", highlight: "accent" },
                { label: "d", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Pass 2 (Reduce -cd)",
              statusNote: "3 tokens",
              cells: [
                { label: "*", highlight: "warn" },
                { label: "(a+b)", highlight: "accent" },
                { label: "(c-d)", highlight: "success" },
              ],
            },
            {
              stepTitle: "Pass 3 (Final)",
              statusNote: "1 token",
              cells: [{ label: "((a+b)*(c-d))", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Token List", desc: "Starts with N 1-char strings and shrinks by 2 tokens per reduction." },
          { label: "Atomic Check", desc: "A token is reducible as an operand if its length > 1 (already parenthesized) or it is alphanumeric." },
        ],
        walkthroughSteps: [
          "Split '*+ab-cd' into 7 single-character tokens.",
          "Reduce '+, a, b' -> '(a+b)', then '-, c, d' -> '(c-d)'.",
          "Finally reduce '*, (a+b), (c-d)' -> '((a+b)*(c-d))'.",
        ],
      },
      algorithm: {
        steps: [
          "Create a list `tokens` where each element is a 1-character string from `s`.",
          "While `tokens.size() > 1`, scan `i` from `0` to `tokens.size() - 3`.",
          "Check if `tokens[i]` is a single operator character and both `tokens[i + 1]` and `tokens[i + 2]` are operands (length > 1 or alphanumeric).",
          "Replace `[i, i+1, i+2]` with `\"(\" + tokens[i+1] + tokens[i] + tokens[i+2] + \")\"`, erase the extra two slots, and repeat.",
        ],
        pseudocode: `function prefixToInfixBrute(s):
    tokens = [char as string for char in s]
    while len(tokens) > 1:
        for i from 0 to len(tokens) - 3:
            if isSingleOp(tokens[i]) and isExpr(tokens[i+1]) and isExpr(tokens[i+2]):
                merged = "(" + tokens[i+1] + tokens[i] + tokens[i+2] + ")"
                replace tokens[i..i+2] with merged
                break
    return tokens[0]`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isSingleOp(const string& tok) {
        return tok.size() == 1 && !isalnum(static_cast<unsigned char>(tok[0]));
    }

public:
    string prefixToInfix(string s) {
        if (s.empty()) return "";
        vector<string> tokens;
        tokens.reserve(s.size());
        for (char ch : s) tokens.emplace_back(1, ch);

        while (tokens.size() > 1) {
            for (size_t i = 0; i + 2 < tokens.size(); ++i) {
                if (isSingleOp(tokens[i]) && !isSingleOp(tokens[i + 1]) && !isSingleOp(tokens[i + 2])) {
                    tokens[i] = "(" + tokens[i + 1] + tokens[i] + tokens[i + 2] + ")";
                    tokens.erase(tokens.begin() + static_cast<long>(i + 1),
                                 tokens.begin() + static_cast<long>(i + 3));
                    break;
                }
            }
        }
        return tokens[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isSingleOp(String tok) {
        return tok.length() == 1 && !Character.isLetterOrDigit(tok.charAt(0));
    }

    public String prefixToInfix(String s) {
        if (s == null || s.isEmpty()) return "";
        List<String> tokens = new ArrayList<>(s.length());
        for (int i = 0; i < s.length(); i++) {
            tokens.add(String.valueOf(s.charAt(i)));
        }

        while (tokens.size() > 1) {
            for (int i = 0; i + 2 < tokens.size(); i++) {
                if (isSingleOp(tokens.get(i)) &&
                    !isSingleOp(tokens.get(i + 1)) &&
                    !isSingleOp(tokens.get(i + 2))) {
                    String merged = "(" + tokens.get(i + 1) + tokens.get(i) + tokens.get(i + 2) + ")";
                    tokens.set(i, merged);
                    tokens.remove(i + 2);
                    tokens.remove(i + 1);
                    break;
                }
            }
        }
        return tokens.get(0);
    }
}`,
        lineByLineNotes: [
          "`isSingleOp` distinguishes unreduced 1-character operator tokens from operands or already-parenthesized subexpressions.",
          "Erasing two elements after each merge shrinks the token vector by 2 until a single expression remains.",
        ],
        equivalenceNote:
          "Both C++ and Java perform identical leftmost reducible triple merges.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "Each of the ~N/2 merges scans up to O(N) tokens, shifts remaining elements, and copies growing strings.",
        spaceExplanation:
          "Intermediate merged strings can sum up to O(N^2) character allocations on skewed inputs.",
      },
    },
    optimized: {
      label: "Right-to-Left AST Stack + Iterative In-Order Serialization",
      intuition: {
        thinking:
          "Scanning a prefix string from right to left sees operands before the operator that combines them. If we concatenate full strings at every operator, skewed chains of length 10^4 still take O(N^2) time; building lightweight tree-node indices on a stack and serializing once keeps total work strictly O(N).",
        coreIdea:
          "Allocate an array of AST nodes (`ch, left, right`). Traverse `s` from right to left: push leaf nodes for operands; for an operator, pop `left` then `right` node indices, create a parent node, and push its index. Finally, run an iterative in-order traversal into a single output buffer.",
        whyItWorks:
          "Scanning right-to-left reverses prefix order so the top two stack entries when encountering an operator are guaranteed to be its exact `left` (most recently pushed) and `right` subtrees. Serializing the resulting tree once emits each character and parenthesis at most once.",
        bruteForceBottleneck:
          "Repeated left-to-right scanning and vector shifts cost O(N^2), and naive string concatenation inside a stack also degrades to O(N^2) on long skewed expressions.",
        eliminatedWork:
          "Eliminates both array shifting and O(N^2) intermediate string copies by linking integer node IDs in O(1) per character.",
        techniqueUsed: "Right-to-Left Stack + Arena AST + Iterative In-Order Traversal",
        comparisonWithBruteForce:
          "Improves worst-case complexity from O(N^2) to guaranteed O(N) time and O(N) space even for N = 10^4.",
      },
      visual: {
        title: "Right-to-Left Stack Construction on *+ab-cd",
        caption: "Scanning from index 6 down to 0 pops left then right child IDs for each operator.",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "Node '*': (+ab) * (-cd)", highlight: true },
          ],
        },
        components: [
          { label: "Node Arena", desc: "Stores N nodes with integer indices `left` and `right` (-1 for leaves) to avoid O(N^2) string copies." },
          { label: "Iterative In-Order", desc: "Uses an explicit `(nodeId, phase)` stack to emit `(`, left, op, right, `)` without recursion overflow." },
        ],
        walkthroughSteps: [
          "Scan right-to-left: push 'd', 'c'; '-' pops 'c' (left) and 'd' (right) -> node(c-d).",
          "Push 'b', 'a'; '+' pops 'a' (left) and 'b' (right) -> node(a+b).",
          "Operator '*' pops node(a+b) and node(c-d); iterative in-order traversal emits '((a+b)*(c-d))'.",
        ],
      },
      algorithm: {
        steps: [
          "Create an array `nodes` of size `N` where each node stores `(ch, left, right)`.",
          "Iterate `i` from `N - 1` down to `0`: create node `i` with `ch = s[i]`. If `s[i]` is an operand, set `left = right = -1` and push `i` onto `st`.",
          "If `s[i]` is an operator, pop `left` then `right` from `st`, assign `nodes[i].left = left`, `nodes[i].right = right`, and push `i`.",
          "Run an iterative in-order traversal from `root = st.top()` using a phase stack `(id, state)`: leaf appends `ch`; `state 0` appends `'('`, pushes `(id, 1)` and `(left, 0)`; `state 1` appends `ch`, pushes `(id, 2)` and `(right, 0)`; `state 2` appends `')'`.",
        ],
        pseudocode: `function prefixToInfix(s):
    for i from len(s)-1 down to 0:
        if isOperand(s[i]):
            nodes[i] = Node(s[i], -1, -1); st.push(i)
        else:
            L = st.pop(); R = st.pop()
            nodes[i] = Node(s[i], L, R); st.push(i)
    root = st.pop()
    // Iterative in-order emission into StringBuilder out
    stack.push((root, 0))
    while stack not empty:
        (u, phase) = stack.pop()
        if nodes[u].left == -1: out.append(nodes[u].ch)
        else if phase == 0:
            out.append('('); stack.push((u, 1)); stack.push((nodes[u].left, 0))
        else if phase == 1:
            out.append(nodes[u].ch); stack.push((u, 2)); stack.push((nodes[u].right, 0))
        else:
            out.append(')')
    return out`,
      },
      code: {
        cpp: `#include <cctype>
#include <stack>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct Node {
        char ch;
        int left;
        int right;
    };

public:
    string prefixToInfix(string s) {
        int n = static_cast<int>(s.size());
        if (n == 0) return "";

        vector<Node> nodes(n);
        stack<int> st;

        for (int i = n - 1; i >= 0; --i) {
            char ch = s[i];
            if (isalnum(static_cast<unsigned char>(ch))) {
                nodes[i] = {ch, -1, -1};
                st.push(i);
            } else {
                int left = st.top();
                st.pop();
                int right = st.top();
                st.pop();
                nodes[i] = {ch, left, right};
                st.push(i);
            }
        }

        string out;
        out.reserve(static_cast<size_t>(n) * 2);
        stack<pair<int, int>> emit;
        emit.push({st.top(), 0});

        while (!emit.empty()) {
            auto [u, phase] = emit.top();
            emit.pop();
            if (nodes[u].left == -1) {
                out.push_back(nodes[u].ch);
            } else if (phase == 0) {
                out.push_back('(');
                emit.push({u, 1});
                emit.push({nodes[u].left, 0});
            } else if (phase == 1) {
                out.push_back(nodes[u].ch);
                emit.push({u, 2});
                emit.push({nodes[u].right, 0});
            } else {
                out.push_back(')');
            }
        }
        return out;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String prefixToInfix(String s) {
        if (s == null || s.isEmpty()) return "";
        int n = s.length();

        char[] chArr = new char[n];
        int[] left = new int[n];
        int[] right = new int[n];
        int[] st = new int[n];
        int top = 0;

        for (int i = n - 1; i >= 0; i--) {
            char ch = s.charAt(i);
            chArr[i] = ch;
            if (Character.isLetterOrDigit(ch)) {
                left[i] = -1;
                right[i] = -1;
                st[top++] = i;
            } else {
                left[i] = st[--top];
                right[i] = st[--top];
                st[top++] = i;
            }
        }

        StringBuilder out = new StringBuilder(n * 2);
        int[] emitNode = new int[n * 2 + 2];
        int[] emitPhase = new int[n * 2 + 2];
        int eTop = 0;
        emitNode[eTop] = st[top - 1];
        emitPhase[eTop] = 0;
        eTop++;

        while (eTop > 0) {
            eTop--;
            int u = emitNode[eTop];
            int phase = emitPhase[eTop];
            if (left[u] == -1) {
                out.append(chArr[u]);
            } else if (phase == 0) {
                out.append('(');
                emitNode[eTop] = u;
                emitPhase[eTop] = 1;
                eTop++;
                emitNode[eTop] = left[u];
                emitPhase[eTop] = 0;
                eTop++;
            } else if (phase == 1) {
                out.append(chArr[u]);
                emitNode[eTop] = u;
                emitPhase[eTop] = 2;
                eTop++;
                emitNode[eTop] = right[u];
                emitPhase[eTop] = 0;
                eTop++;
            } else {
                out.append(')');
            }
        }
        return out.toString();
    }
}`,
        lineByLineNotes: [
          "During right-to-left scanning, the top popped element is `left` and the second popped element is `right` (opposite of postfix left-to-right).",
          "Iterative 3-phase traversal avoids both recursive call-stack overflow for `N = 10^4` and quadratic string concatenation.",
        ],
        equivalenceNote:
          "C++ uses `vector<Node>` and `stack<pair<int,int>>`; Java uses flat primitive arrays for zero-allocation O(N) execution.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Tree construction touches each of N characters once, and iterative in-order traversal visits each node at most 3 times.",
        spaceExplanation:
          "Node arrays, traversal stack, and output buffer all scale linearly as O(N).",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Repeated left-to-right token merge", optimized: "Right-to-left AST stack + single traversal" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Easy to trace visually on short inputs", optimized: "True linear runtime even on N=10^4 skewed expressions" },
        { parameter: "Limitations", bruteForce: "Quadratic vector shifts and string copies", optimized: "Slightly more boilerplate than naive string stack" },
      ],
      preferableReason:
        "Using AST node indices instead of concatenating strings in the stack guarantees true O(N) performance on N = 10^4 skewed trees.",
      tradeoffNote:
        "A naive stack of `string` objects is simpler to write in interviews (~15 lines) and worth mentioning first, while the node-index optimization eliminates its hidden O(N^2) string-copy bottleneck.",
    },
    takeaways: {
      keyConcept: "Prefix expressions build bottom-up cleanly when scanned right-to-left with a stack.",
      algorithmicPattern: "Reverse Scan + Expression Tree Stack",
      commonMistakes: [
        "Swapping `left` and `right` when popping in right-to-left scan (first pop is `left`, second is `right`).",
        "Assuming naive `\"(\" + op1 + ch + op2 + \")\"` string concatenation is O(N) on skewed chains.",
      ],
      edgeCases: [
        "Single operand `\"a\"` with no operators or parentheses.",
        "Deeply nested right-skewed chain `\"+a+b+c...\"` of length 10^4.",
      ],
      interviewTips: [
        "Explain the simple string-stack first, then point out the O(N^2) string copy worst case and how AST indices fix it to O(N).",
        "Remember: right-to-left prefix pops `(op1, op2)` -> `(op1 op op2)` without swapping.",
      ],
      relatedProblemIds: [
        "infix-to-prefix-conversion",
        "prefix-to-postfix-conversion",
        "postfix-to-infix-conversion",
      ],
    },
  },
  {
    id: "prefix-to-postfix-conversion",
    sequenceNumber: 257,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Prefix to Postfix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/prefix-to-postfix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a valid prefix (Polish) arithmetic expression consisting of single-character operands and binary operators, convert it into its equivalent postfix (Reverse Polish) expression.",
      inputFormat:
        "A non-empty string `s` representing a valid prefix expression containing operands (`a`-`z`, `0`-`9`) and binary operators (`+`, `-`, `*`, `/`, `^`).",
      outputFormat:
        "Return the equivalent postfix expression string without spaces or parentheses.",
      constraints: [
        "1 <= s.length <= 10^4",
        "s contains only valid characters (a-z, 0-9, +, -, *, /, ^)",
        "The input expression is guaranteed to be a valid prefix expression",
      ],
      examples: [
        {
          input: 's = "+ab"',
          output: '"ab+"',
          explanation: "Operator '+' moves after its two operands 'a' and 'b'.",
        },
        {
          input: 's = "*+ab-cd"',
          output: '"ab+cd-*"',
          explanation: "'+ab' becomes 'ab+', '-cd' becomes 'cd-', and '*' follows both: 'ab+cd-*'.",
        },
        {
          input: 's = "^a*bc"',
          output: '"abc*^"',
          explanation: "'*bc' becomes 'bc*', and '^' follows 'a' and 'bc*'.",
        },
      ],
      starterSignatureNote:
        "C++: `string prefixToPostfix(const string& s)` | Java: `public String prefixToPostfix(String s)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Token-List Reduction",
      intuition: {
        thinking:
          "Any operator immediately followed by two already-valid subexpressions `[op, A, B]` can be rewritten locally into postfix `[A + B + op]`.",
        coreIdea:
          "Keep a list of token strings initialized to single characters. Repeatedly scan left-to-right for `[op, A, B]` where `op` is a single operator and `A`, `B` are operands/subexpressions, merging them into `A + B + op`.",
        whyItWorks:
          "Every valid prefix expression reduces monotonically by two tokens per step without altering the relative evaluation order of surrounding operators.",
      },
      visual: {
        title: "Left-to-Right Token Merges on *+ab-cd",
        caption: "Each pass rewrites one [op, A, B] triple into [ABop].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial Tokens",
              statusNote: "7 tokens",
              cells: [
                { label: "*", highlight: "dim" },
                { label: "+", highlight: "warn" },
                { label: "a", highlight: "accent" },
                { label: "b", highlight: "accent" },
                { label: "-", highlight: "dim" },
                { label: "c", highlight: "dim" },
                { label: "d", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Merge +ab -> ab+",
              statusNote: "5 tokens",
              cells: [
                { label: "*", highlight: "dim" },
                { label: "ab+", highlight: "success" },
                { label: "-", highlight: "warn" },
                { label: "c", highlight: "accent" },
                { label: "d", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Merge -cd -> cd-",
              statusNote: "3 tokens",
              cells: [
                { label: "*", highlight: "warn" },
                { label: "ab+", highlight: "accent" },
                { label: "cd-", highlight: "success" },
              ],
            },
            {
              stepTitle: "Final Merge",
              statusNote: "ab+cd-*",
              cells: [{ label: "ab+cd-*", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Triple Finder", desc: "Locates an unmerged 1-char operator followed by two merged or atomic operands." },
          { label: "Postfix Rewriter", desc: "Concatenates left + right + op into one merged token." },
        ],
        walkthroughSteps: [
          "Convert '*+ab-cd' into 7 single-char tokens.",
          "Merge [+, a, b] -> 'ab+' and [-, c, d] -> 'cd-'.",
          "Merge [*, ab+, cd-] -> 'ab+cd-*'.",
        ],
      },
      algorithm: {
        steps: [
          "Split `s` into a vector/list of 1-character strings `tokens`.",
          "Loop while `tokens.size() > 1`: scan `i` from `0` to `tokens.size() - 3`.",
          "When `tokens[i]` is a single operator and `tokens[i+1]`, `tokens[i+2]` are operands or already-merged subexpressions, merge them into `tokens[i+1] + tokens[i+2] + tokens[i]`.",
          "Remove `tokens[i+1]` and `tokens[i+2]` and repeat until one string remains.",
        ],
        pseudocode: `function prefixToPostfixBrute(s):
    tokens = [char as string for char in s]
    while len(tokens) > 1:
        for i from 0 to len(tokens) - 3:
            if isSingleOp(tokens[i]) and !isSingleOp(tokens[i+1]) and !isSingleOp(tokens[i+2]):
                tokens[i] = tokens[i+1] + tokens[i+2] + tokens[i]
                erase tokens[i+1], tokens[i+2]
                break
    return tokens[0]`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isSingleOp(const string& tok) {
        return tok.size() == 1 && !isalnum(static_cast<unsigned char>(tok[0]));
    }

public:
    string prefixToPostfix(const string& s) {
        if (s.empty()) return "";
        vector<string> tokens;
        tokens.reserve(s.size());
        for (char ch : s) tokens.emplace_back(1, ch);

        while (tokens.size() > 1) {
            for (size_t i = 0; i + 2 < tokens.size(); ++i) {
                if (isSingleOp(tokens[i]) && !isSingleOp(tokens[i + 1]) && !isSingleOp(tokens[i + 2])) {
                    tokens[i] = tokens[i + 1] + tokens[i + 2] + tokens[i];
                    tokens.erase(tokens.begin() + static_cast<long>(i + 1),
                                 tokens.begin() + static_cast<long>(i + 3));
                    break;
                }
            }
        }
        return tokens[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isSingleOp(String tok) {
        return tok.length() == 1 && !Character.isLetterOrDigit(tok.charAt(0));
    }

    public String prefixToPostfix(String s) {
        if (s == null || s.isEmpty()) return "";
        List<String> tokens = new ArrayList<>(s.length());
        for (int i = 0; i < s.length(); i++) {
            tokens.add(String.valueOf(s.charAt(i)));
        }

        while (tokens.size() > 1) {
            for (int i = 0; i + 2 < tokens.size(); i++) {
                if (isSingleOp(tokens.get(i)) &&
                    !isSingleOp(tokens.get(i + 1)) &&
                    !isSingleOp(tokens.get(i + 2))) {
                    String merged = tokens.get(i + 1) + tokens.get(i + 2) + tokens.get(i);
                    tokens.set(i, merged);
                    tokens.remove(i + 2);
                    tokens.remove(i + 1);
                    break;
                }
            }
        }
        return tokens.get(0);
    }
}`,
        lineByLineNotes: [
          "Merged strings always have length >= 3, so `isSingleOp` returns false for any completed subexpression.",
          "Scanning left-to-right repeatedly locates an innermost operator adjacent to its two operands.",
        ],
        equivalenceNote:
          "Both implementations share identical token reduction logic and merging order.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "Performing N/2 merges with linear list scans and element removals costs O(N^2) time.",
        spaceExplanation:
          "Repeated string concatenation produces O(N^2) intermediate string characters in worst-case skewed trees.",
      },
    },
    optimized: {
      label: "Right-to-Left AST Stack + Iterative Post-Order Serialization",
      intuition: {
        thinking:
          "Prefix is pre-order traversal of the expression tree, while postfix is post-order traversal of the exact same tree. Reconstructing the tree via a right-to-left index stack and emitting post-order visits every character in O(N) total time.",
        coreIdea:
          "Scan `s` from right to left linking integer node indices `(ch, left, right)` on a stack. Then run an iterative post-order traversal from the root node to append `left`, `right`, and `ch` into a single output buffer.",
        whyItWorks:
          "Linking integer indices is O(1) per operator instead of copying growing strings, and iterative post-order prints every node once in exact postfix order without recursion depth limits.",
        bruteForceBottleneck:
          "Repeated list scanning/shifting and repeated string concatenations degrade to O(N^2) on length-10^4 expressions.",
        eliminatedWork:
          "Replaces O(N^2) string copying and token shifting with O(1) index linking and a single linear output pass.",
        techniqueUsed: "Right-to-Left Stack + Arena AST + Iterative Post-Order",
        comparisonWithBruteForce:
          "Improves both time and space from O(N^2) worst case to strict O(N).",
      },
      visual: {
        title: "AST Pre-Order to Post-Order on *+ab-cd",
        caption: "Build tree right-to-left in O(N), then emit post-order (left, right, root).",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 210,
          nodes: [
            { id: "mul", x: 210, y: 36, label: "*", sub: "emit 7th", highlight: "warn" },
            { id: "plus", x: 115, y: 110, label: "+", sub: "emit 3rd", highlight: "accent" },
            { id: "minus", x: 305, y: 110, label: "-", sub: "emit 6th", highlight: "accent" },
            { id: "a", x: 65, y: 180, label: "a", sub: "1st", highlight: "success" },
            { id: "b", x: 165, y: 180, label: "b", sub: "2nd", highlight: "success" },
            { id: "c", x: 255, y: 180, label: "c", sub: "4th", highlight: "success" },
            { id: "d", x: 355, y: 180, label: "d", sub: "5th", highlight: "success" },
          ],
          edges: [
            { from: "mul", to: "plus", highlight: true },
            { from: "mul", to: "minus", highlight: true },
            { from: "plus", to: "a" },
            { from: "plus", to: "b" },
            { from: "minus", to: "c" },
            { from: "minus", to: "d" },
          ],
        },
        components: [
          { label: "Index Stack", desc: "Connects each operator to its left (top) and right (second top) child indices in O(1)." },
          { label: "Post-Order Emitter", desc: "Pushes `(node, 1)` then `(right, 0)` then `(left, 0)` onto an explicit stack." },
        ],
        walkthroughSteps: [
          "Scan '*+ab-cd' right-to-left to build the binary expression tree rooted at '*'.",
          "Start iterative post-order at '*': visit left subtree (+ab) -> 'ab+'.",
          "Visit right subtree (-cd) -> 'cd-', then emit root '*' -> 'ab+cd-*'.",
        ],
      },
      algorithm: {
        steps: [
          "Scan `i` from `N - 1` down to `0`. For an operand, record leaf node `i` (`left = right = -1`) and push `i`.",
          "For an operator, pop `left` then `right` from `st`, record `nodes[i] = {s[i], left, right}`, and push `i`.",
          "Push `(root, 0)` onto an emission stack `emit`. While `emit` is non-empty, pop `(u, phase)`.",
          "If `nodes[u]` is a leaf or `phase == 1`, append `nodes[u].ch`. Otherwise push `(u, 1)`, `(nodes[u].right, 0)`, and `(nodes[u].left, 0)` so left runs before right before `u`.",
        ],
        pseudocode: `function prefixToPostfix(s):
    for i from len(s)-1 down to 0:
        if isOperand(s[i]): nodes[i] = (s[i], -1, -1); st.push(i)
        else: L = st.pop(); R = st.pop(); nodes[i] = (s[i], L, R); st.push(i)
    emit.push((st.pop(), 0))
    while emit not empty:
        (u, phase) = emit.pop()
        if nodes[u].left == -1 or phase == 1: out.append(nodes[u].ch)
        else:
            emit.push((u, 1))
            emit.push((nodes[u].right, 0))
            emit.push((nodes[u].left, 0))
    return out`,
      },
      code: {
        cpp: `#include <cctype>
#include <stack>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct Node {
        char ch;
        int left;
        int right;
    };

public:
    string prefixToPostfix(const string& s) {
        int n = static_cast<int>(s.size());
        if (n == 0) return "";

        vector<Node> nodes(n);
        stack<int> st;
        for (int i = n - 1; i >= 0; --i) {
            char ch = s[i];
            if (isalnum(static_cast<unsigned char>(ch))) {
                nodes[i] = {ch, -1, -1};
                st.push(i);
            } else {
                int left = st.top();
                st.pop();
                int right = st.top();
                st.pop();
                nodes[i] = {ch, left, right};
                st.push(i);
            }
        }

        string out;
        out.reserve(n);
        stack<pair<int, int>> emit;
        emit.push({st.top(), 0});

        while (!emit.empty()) {
            auto [u, phase] = emit.top();
            emit.pop();
            if (nodes[u].left == -1 || phase == 1) {
                out.push_back(nodes[u].ch);
            } else {
                // LIFO order: push self(1), right(0), left(0) so left processes first
                emit.push({u, 1});
                emit.push({nodes[u].right, 0});
                emit.push({nodes[u].left, 0});
            }
        }
        return out;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String prefixToPostfix(String s) {
        if (s == null || s.isEmpty()) return "";
        int n = s.length();

        char[] chArr = new char[n];
        int[] left = new int[n];
        int[] right = new int[n];
        int[] st = new int[n];
        int top = 0;

        for (int i = n - 1; i >= 0; i--) {
            char ch = s.charAt(i);
            chArr[i] = ch;
            if (Character.isLetterOrDigit(ch)) {
                left[i] = -1;
                right[i] = -1;
                st[top++] = i;
            } else {
                left[i] = st[--top];
                right[i] = st[--top];
                st[top++] = i;
            }
        }

        StringBuilder out = new StringBuilder(n);
        int[] emitNode = new int[n * 2 + 2];
        int[] emitPhase = new int[n * 2 + 2];
        int eTop = 0;
        emitNode[eTop] = st[top - 1];
        emitPhase[eTop] = 0;
        eTop++;

        while (eTop > 0) {
            eTop--;
            int u = emitNode[eTop];
            int phase = emitPhase[eTop];
            if (left[u] == -1 || phase == 1) {
                out.append(chArr[u]);
            } else {
                emitNode[eTop] = u;
                emitPhase[eTop] = 1;
                eTop++;
                emitNode[eTop] = right[u];
                emitPhase[eTop] = 0;
                eTop++;
                emitNode[eTop] = left[u];
                emitPhase[eTop] = 0;
                eTop++;
            }
        }
        return out.toString();
    }
}`,
        lineByLineNotes: [
          "Pushing `(u, 1)`, `(right, 0)`, `(left, 0)` onto a LIFO stack produces exact `left -> right -> root` post-order traversal.",
          "Pre-sizing `StringBuilder(n)` / `out.reserve(n)` avoids buffer reallocations since postfix has the exact same length as prefix.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical right-to-left AST build and iterative post-order walk.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Building the tree takes O(N) and each of N nodes is visited twice (phase 0 and phase 1) in post-order.",
        spaceExplanation:
          "Node arrays and explicit stacks require O(N) memory.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Iterative token-list scan & merge", optimized: "Right-to-left AST stack + post-order emit" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Minimal tree concepts needed", optimized: "Guaranteed linear runtime on N=10^4 skewed expressions" },
        { parameter: "Limitations", bruteForce: "Quadratic string copies and list shifts", optimized: "Uses explicit post-order phase stack" },
      ],
      preferableReason:
        "Index-based AST construction with a single post-order emission eliminates O(N^2) string copying on deep expressions.",
      tradeoffNote:
        "Even though prefix and postfix have identical output length N, concatenating `A + B + op` inside a naive string stack still copies O(N^2) characters on skewed inputs.",
    },
    takeaways: {
      keyConcept: "Prefix-to-postfix conversion is equivalent to converting a pre-order expression tree into post-order.",
      algorithmicPattern: "Reverse Scan + Expression Tree Stack",
      commonMistakes: [
        "Reversing the order of `left` and `right` when popping in right-to-left scan.",
        "Using recursive traversal on N = 10^4 skewed inputs, which risks stack overflow in Java.",
      ],
      edgeCases: [
        "Single operand expression like `\"x\"`.",
        "Right-heavy or left-heavy skewed expression trees of length 10^4.",
      ],
      interviewTips: [
        "Note that converting Prefix -> Infix -> Postfix is unnecessary extra work; a single right-to-left pass converts directly.",
        "Keep traversal iterative when constraints reach 10^4 to guard against JVM stack limits.",
      ],
      relatedProblemIds: [
        "prefix-to-infix-conversion",
        "postfix-to-prefix-conversion",
        "infix-to-prefix-conversion",
      ],
    },
  },
  {
    id: "postfix-to-infix-conversion",
    sequenceNumber: 258,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Postfix to Infix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/postfix-to-infix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a valid arithmetic expression in postfix (Reverse Polish) notation without spaces, convert it into an equivalent fully parenthesized infix expression that preserves evaluation order.",
      inputFormat:
        "A non-empty string `postExp` consisting of single lowercase letters (`a`-`z`) as operands and binary operators (`+`, `-`, `*`, `/`, and optionally `^`).",
      outputFormat:
        "Return a valid infix expression string with parentheses clearly wrapping every binary operation.",
      constraints: [
        "1 <= postExp.length <= 16000",
        "postExp contains only lowercase letters (a-z) and binary operators (+, -, *, /, ^)",
        "The input postfix expression is guaranteed syntactically valid",
      ],
      examples: [
        {
          input: 'postExp = "ab+"',
          output: '"(a+b)"',
          explanation: "Operands 'a' and 'b' precede '+', forming '(a+b)'.",
        },
        {
          input: 'postExp = "abc*+"',
          output: '"(a+(b*c))"',
          explanation: "'bc*' reduces to '(b*c)', and then 'a' + '(b*c)' becomes '(a+(b*c))'.",
        },
        {
          input: 'postExp = "abc/-ak/l-*"',
          output: '"((a-(b/c))*((a/k)-l))"',
          explanation: "Each operator wraps its two preceding subexpressions in parentheses.",
        },
      ],
      starterSignatureNote:
        "C++: `string postToInfix(string postExp)` | Java: `public String postToInfix(String postExp)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Left-to-Right Token Reduction",
      intuition: {
        thinking:
          "In postfix notation, every innermost operation appears as two adjacent operands followed immediately by an operator `[A, B, op]`.",
        coreIdea:
          "Store each character as a token string. Repeatedly scan left-to-right to locate `[A, B, op]` where `A` and `B` are operands/subexpressions and `op` is an unreduced operator, replacing the triple with `\"(\" + A + op + B + \")\"`.",
        whyItWorks:
          "Every valid postfix expression has at least one `[A, B, op]` triple; collapsing it maintains validity while reducing token count by 2.",
      },
      visual: {
        title: "Triple Reduction Trace on abc*+",
        caption: "Find two adjacent expressions followed by an operator and wrap them in parentheses.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial Tokens",
              statusNote: "5 tokens",
              cells: [
                { label: "a", highlight: "dim" },
                { label: "b", highlight: "accent" },
                { label: "c", highlight: "accent" },
                { label: "*", highlight: "warn" },
                { label: "+", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Merge [b, c, *]",
              statusNote: "3 tokens",
              cells: [
                { label: "a", highlight: "accent" },
                { label: "(b*c)", highlight: "success" },
                { label: "+", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Merge [a, (b*c), +]",
              statusNote: "1 token",
              cells: [{ label: "(a+(b*c))", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Adjacent Pair Check", desc: "Looks for two non-operator tokens immediately preceding a single-char operator." },
          { label: "Parenthesizer", desc: "Replaces `[A, B, op]` with `\"(\" + A + op + B + \")\"`." },
        ],
        walkthroughSteps: [
          "Split 'abc*+' into 5 single-char tokens.",
          "Detect [b, c, *] and merge into '(b*c)'.",
          "Detect [a, (b*c), +] and merge into '(a+(b*c))'.",
        ],
      },
      algorithm: {
        steps: [
          "Create `tokens` containing each character of `postExp` as a string.",
          "While `tokens.size() > 1`, scan `i` from `0` to `tokens.size() - 3`.",
          "If `tokens[i]` and `tokens[i+1]` are operands/subexpressions and `tokens[i+2]` is a single operator, merge into `\"(\" + tokens[i] + tokens[i+2] + tokens[i+1] + \")\"`.",
          "Erase the other two entries and repeat until a single token remains.",
        ],
        pseudocode: `function postToInfixBrute(postExp):
    tokens = [char as string for char in postExp]
    while len(tokens) > 1:
        for i from 0 to len(tokens) - 3:
            if !isSingleOp(tokens[i]) and !isSingleOp(tokens[i+1]) and isSingleOp(tokens[i+2]):
                tokens[i] = "(" + tokens[i] + tokens[i+2] + tokens[i+1] + ")"
                erase tokens[i+1], tokens[i+2]
                break
    return tokens[0]`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isSingleOp(const string& tok) {
        return tok.size() == 1 && !isalnum(static_cast<unsigned char>(tok[0]));
    }

public:
    string postToInfix(string postExp) {
        if (postExp.empty()) return "";
        vector<string> tokens;
        tokens.reserve(postExp.size());
        for (char ch : postExp) tokens.emplace_back(1, ch);

        while (tokens.size() > 1) {
            for (size_t i = 0; i + 2 < tokens.size(); ++i) {
                if (!isSingleOp(tokens[i]) && !isSingleOp(tokens[i + 1]) && isSingleOp(tokens[i + 2])) {
                    tokens[i] = "(" + tokens[i] + tokens[i + 2] + tokens[i + 1] + ")";
                    tokens.erase(tokens.begin() + static_cast<long>(i + 1),
                                 tokens.begin() + static_cast<long>(i + 3));
                    break;
                }
            }
        }
        return tokens[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isSingleOp(String tok) {
        return tok.length() == 1 && !Character.isLetterOrDigit(tok.charAt(0));
    }

    public String postToInfix(String postExp) {
        if (postExp == null || postExp.isEmpty()) return "";
        List<String> tokens = new ArrayList<>(postExp.length());
        for (int i = 0; i < postExp.length(); i++) {
            tokens.add(String.valueOf(postExp.charAt(i)));
        }

        while (tokens.size() > 1) {
            for (int i = 0; i + 2 < tokens.size(); i++) {
                if (!isSingleOp(tokens.get(i)) &&
                    !isSingleOp(tokens.get(i + 1)) &&
                    isSingleOp(tokens.get(i + 2))) {
                    String merged = "(" + tokens.get(i) + tokens.get(i + 2) + tokens.get(i + 1) + ")";
                    tokens.set(i, merged);
                    tokens.remove(i + 2);
                    tokens.remove(i + 1);
                    break;
                }
            }
        }
        return tokens.get(0);
    }
}`,
        lineByLineNotes: [
          "Notice operand order: `tokens[i]` is the left operand and `tokens[i+1]` is the right operand.",
          "Repeated list erasure costs O(N) per reduction step.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical leftmost postfix-triple reductions.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "With `postExp.length <= 16000`, N/2 linear scans and string concats cause quadratic time in worst case.",
        spaceExplanation:
          "Intermediate concatenated tokens grow up to O(N^2) total allocated characters.",
      },
    },
    optimized: {
      label: "Left-to-Right AST Stack + Iterative In-Order Emission",
      intuition: {
        thinking:
          "Scanning postfix from left to right meets `left`, then `right`, then `op`. On a stack, the first popped item is `right` and the second popped item is `left`! Linking integer AST node indices keeps `N <= 16000` strictly O(N) instead of O(N^2) string copying.",
        coreIdea:
          "Scan left to right building an AST node array `nodes[0..n-1]`: operands push leaf index `i`; operators pop `right` then `left`, link `nodes[i]`, and push `i`. Serialize the tree once with an iterative in-order stack.",
        whyItWorks:
          "In postfix, operands appear in left-then-right order on the stack, so popping yields `right` first and `left` second. Single-pass iterative in-order emission writes every character and parenthesis once in O(N) total time.",
        bruteForceBottleneck:
          "Token list shifts and string concatenations both reach O(N^2), which can exceed 10^8 character operations at N = 16000.",
        eliminatedWork:
          "Eliminates repeated scans, shifts, and quadratic string concatenations using O(1) index links.",
        techniqueUsed: "Left-to-Right Stack + Arena AST + Iterative In-Order",
        comparisonWithBruteForce:
          "Drops worst-case complexity from O(N^2) to O(N) time and O(N) space for N <= 16000.",
      },
      visual: {
        title: "Left-to-Right AST Stack on abc*+",
        caption: "Note: first pop from stack is RIGHT child, second pop is LEFT child.",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 210,
          nodes: [
            { id: "plus", x: 190, y: 36, label: "+", sub: "node 4", highlight: "warn" },
            { id: "a", x: 100, y: 110, label: "a", sub: "L (node 0)", highlight: "success" },
            { id: "mul", x: 280, y: 110, label: "*", sub: "R (node 3)", highlight: "accent" },
            { id: "b", x: 225, y: 180, label: "b", sub: "node 1", highlight: "success" },
            { id: "c", x: 335, y: 180, label: "c", sub: "node 2", highlight: "success" },
          ],
          edges: [
            { from: "plus", to: "a", label: "L", highlight: true },
            { from: "plus", to: "mul", label: "R", highlight: true },
            { from: "mul", to: "b", label: "L" },
            { from: "mul", to: "c", label: "R" },
          ],
        },
        components: [
          { label: "Pop Order", desc: "First pop = right child; second pop = left child (crucial for '-' and '/')." },
          { label: "Iterative Emitter", desc: "Walks the AST in-order emitting `(`, left, op, right, `)` into a pre-sized buffer." },
        ],
        walkthroughSteps: [
          "Push 'a'(0), 'b'(1), 'c'(2) onto index stack.",
          "Read '*' at 3: pop R=2('c'), L=1('b'), push node 3(*).",
          "Read '+' at 4: pop R=3(*), L=0('a'), push node 4(+); in-order emits '(a+(b*c))'.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 1`: if `postExp[i]` is an operand, store leaf `nodes[i] = {ch, -1, -1}` and push `i`.",
          "If `postExp[i]` is an operator, pop `right`, then pop `left`, store `nodes[i] = {ch, left, right}`, and push `i`.",
          "Use an explicit `(node, phase)` stack initialized with `(root, 0)` to traverse in-order: emit `'('`, left subtree, operator `ch`, right subtree, `')'`.",
          "Return the resulting string.",
        ],
        pseudocode: `function postToInfix(postExp):
    for i from 0 to len(postExp)-1:
        if isOperand(postExp[i]):
            nodes[i] = (postExp[i], -1, -1); st.push(i)
        else:
            R = st.pop(); L = st.pop()
            nodes[i] = (postExp[i], L, R); st.push(i)
    return emitInOrderIterative(nodes, st.pop())`,
      },
      code: {
        cpp: `#include <cctype>
#include <stack>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    struct Node {
        char ch;
        int left;
        int right;
    };

public:
    string postToInfix(string postExp) {
        int n = static_cast<int>(postExp.size());
        if (n == 0) return "";

        vector<Node> nodes(n);
        stack<int> st;

        for (int i = 0; i < n; ++i) {
            char ch = postExp[i];
            if (isalnum(static_cast<unsigned char>(ch))) {
                nodes[i] = {ch, -1, -1};
                st.push(i);
            } else {
                // First popped is right operand, second is left operand
                int right = st.top();
                st.pop();
                int left = st.top();
                st.pop();
                nodes[i] = {ch, left, right};
                st.push(i);
            }
        }

        string out;
        out.reserve(static_cast<size_t>(n) * 2);
        stack<pair<int, int>> emit;
        emit.push({st.top(), 0});

        while (!emit.empty()) {
            auto [u, phase] = emit.top();
            emit.pop();
            if (nodes[u].left == -1) {
                out.push_back(nodes[u].ch);
            } else if (phase == 0) {
                out.push_back('(');
                emit.push({u, 1});
                emit.push({nodes[u].left, 0});
            } else if (phase == 1) {
                out.push_back(nodes[u].ch);
                emit.push({u, 2});
                emit.push({nodes[u].right, 0});
            } else {
                out.push_back(')');
            }
        }
        return out;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String postToInfix(String postExp) {
        if (postExp == null || postExp.isEmpty()) return "";
        int n = postExp.length();

        char[] chArr = new char[n];
        int[] left = new int[n];
        int[] right = new int[n];
        int[] st = new int[n];
        int top = 0;

        for (int i = 0; i < n; i++) {
            char ch = postExp.charAt(i);
            chArr[i] = ch;
            if (Character.isLetterOrDigit(ch)) {
                left[i] = -1;
                right[i] = -1;
                st[top++] = i;
            } else {
                right[i] = st[--top];
                left[i] = st[--top];
                st[top++] = i;
            }
        }

        StringBuilder out = new StringBuilder(n * 2);
        int[] emitNode = new int[n * 2 + 2];
        int[] emitPhase = new int[n * 2 + 2];
        int eTop = 0;
        emitNode[eTop] = st[top - 1];
        emitPhase[eTop] = 0;
        eTop++;

        while (eTop > 0) {
            eTop--;
            int u = emitNode[eTop];
            int phase = emitPhase[eTop];
            if (left[u] == -1) {
                out.append(chArr[u]);
            } else if (phase == 0) {
                out.append('(');
                emitNode[eTop] = u;
                emitPhase[eTop] = 1;
                eTop++;
                emitNode[eTop] = left[u];
                emitPhase[eTop] = 0;
                eTop++;
            } else if (phase == 1) {
                out.append(chArr[u]);
                emitNode[eTop] = u;
                emitPhase[eTop] = 2;
                eTop++;
                emitNode[eTop] = right[u];
                emitPhase[eTop] = 0;
                eTop++;
            } else {
                out.append(')');
            }
        }
        return out.toString();
    }
}`,
        lineByLineNotes: [
          "Popping `right` before `left` is critical for non-commutative operators `-` and `/` (`ab-` must yield `(a-b)`, not `(b-a)`).",
          "At `N = 16000`, iterative emission guarantees zero risk of recursion stack overflow and zero O(N^2) string copies.",
        ],
        equivalenceNote:
          "Both C++ and Java construct the exact same left-to-right AST and serialize with identical parenthesization.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Single left-to-right AST build plus single iterative in-order pass takes O(N) total operations.",
        spaceExplanation:
          "Node arrays, traversal stack, and output string buffer use O(N) space.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Repeated left-to-right token merge", optimized: "Left-to-right AST stack + iterative in-order" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Simple local rewriting rule", optimized: "Scales cleanly to N = 16000 without quadratic copies" },
        { parameter: "Limitations", bruteForce: "Quadratic time & memory on skewed expressions", optimized: "More verbose than a naive string stack" },
      ],
      preferableReason:
        "With constraints up to 16,000 characters, the O(N) AST-index stack prevents TLE/MLE on skewed postfix chains.",
      tradeoffNote:
        "A naive stack of strings is concise for interviews, but candidates should note its hidden O(N^2) concatenation cost on long inputs.",
    },
    takeaways: {
      keyConcept: "Postfix is scanned left-to-right; each operator pops `right` first and `left` second.",
      algorithmicPattern: "Left-to-Right Scan + Expression Tree Stack",
      commonMistakes: [
        "Confusing `left` and `right` pop order, turning `ab-` into `(b-a)`.",
        "Omitting outer parentheses around every binary operator, violating precedence rules.",
      ],
      edgeCases: [
        "Single-letter operand `\"a\"` (no parentheses added).",
        "Long left-skewed postfix `\"ab+c+d+...\"` up to length 16000.",
      ],
      interviewTips: [
        "Contrast prefix (right-to-left, pop `left` then `right`) vs postfix (left-to-right, pop `right` then `left`).",
        "Highlight why storing AST indices eliminates quadratic string allocations.",
      ],
      relatedProblemIds: [
        "prefix-to-infix-conversion",
        "postfix-to-prefix-conversion",
        "infix-to-prefix-conversion",
      ],
    },
  },
  {
    id: "postfix-to-prefix-conversion",
    sequenceNumber: 259,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--expression-conversions",
    topicTitle: "Prefix, Infix and Postfix Conversions",
    title: "Postfix to Prefix Conversion",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Expression Evaluation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/postfix-to-prefix-conversion",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given a valid postfix arithmetic expression without spaces, convert it into its equivalent prefix (Polish) expression where each operator precedes its two operands.",
      inputFormat:
        "A non-empty string `postfix` containing lowercase letters (`a`-`z`) as operands and binary operators (`+`, `-`, `*`, `/`, and optionally `^`).",
      outputFormat:
        "Return the equivalent prefix expression string without spaces or parentheses.",
      constraints: [
        "1 <= postfix.length <= 1000",
        "Operands are lowercase letters (a-z)",
        "Operators are binary (+, -, *, /, ^) and the input is guaranteed valid",
      ],
      examples: [
        {
          input: 'postfix = "ab+"',
          output: '"+ab"',
          explanation: "Operator '+' moves before its operands 'a' and 'b'.",
        },
        {
          input: 'postfix = "abc*+d-"',
          output: '"-+a*bcd"',
          explanation: "'bc*' -> '*bc', 'a(*bc)+' -> '+a*bc', and subtracting 'd' gives '-+a*bcd'.",
        },
        {
          input: 'postfix = "xyz*+ab/-"',
          output: '"-+x*yz/ab"',
          explanation: "'yz*' -> '*yz', '+x*yz', 'ab/' -> '/ab', combined as '-+x*yz/ab'.",
        },
      ],
      starterSignatureNote:
        "C++: `string postToPre(string postfix)` | Java: `public String postToPre(String postfix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Token-List Triple Reduction",
      intuition: {
        thinking:
          "Every unreduced postfix subexpression ends with `[A, B, op]` where `A` and `B` are operands or already-converted prefix strings.",
        coreIdea:
          "Initialize a token list with one string per character. Repeatedly find the first `[A, B, op]` triple from left to right and replace it with `op + A + B` until only a single string remains.",
        whyItWorks:
          "Replacing `[A, B, op]` with `op + A + B` converts an innermost subtree from post-order to pre-order while keeping its token count as 1 operand for enclosing operators.",
      },
      visual: {
        title: "Token Reduction on abc*+d-",
        caption: "Repeatedly collapse [left, right, op] into [op + left + right].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial",
              statusNote: "7 tokens",
              cells: [
                { label: "a", highlight: "dim" },
                { label: "b", highlight: "accent" },
                { label: "c", highlight: "accent" },
                { label: "*", highlight: "warn" },
                { label: "+", highlight: "dim" },
                { label: "d", highlight: "dim" },
                { label: "-", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Reduce [b, c, *]",
              statusNote: "5 tokens",
              cells: [
                { label: "a", highlight: "accent" },
                { label: "*bc", highlight: "success" },
                { label: "+", highlight: "warn" },
                { label: "d", highlight: "dim" },
                { label: "-", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Reduce [a, *bc, +]",
              statusNote: "3 tokens",
              cells: [
                { label: "+a*bc", highlight: "accent" },
                { label: "d", highlight: "accent" },
                { label: "-", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Final Merge",
              statusNote: "-+a*bcd",
              cells: [{ label: "-+a*bcd", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Token Scanner", desc: "Finds adjacent operand/subexpression pair followed by a single-char operator." },
          { label: "Prefix Merger", desc: "Prepends the operator before left and right subexpressions." },
        ],
        walkthroughSteps: [
          "Merge [b, c, *] -> '*bc'.",
          "Merge [a, *bc, +] -> '+a*bc'.",
          "Merge [+a*bc, d, -] -> '-+a*bcd'.",
        ],
      },
      algorithm: {
        steps: [
          "Populate a string list `tokens` with each character of `postfix`.",
          "While `tokens.size() > 1`, find the first index `i` where `tokens[i]` and `tokens[i+1]` are not single operators and `tokens[i+2]` is a single operator.",
          "Replace `tokens[i]` with `tokens[i+2] + tokens[i] + tokens[i+1]` and remove `tokens[i+1]` and `tokens[i+2]`.",
          "Return `tokens[0]`.",
        ],
        pseudocode: `function postToPreBrute(postfix):
    tokens = [char as string for char in postfix]
    while len(tokens) > 1:
        for i from 0 to len(tokens) - 3:
            if !isSingleOp(tokens[i]) and !isSingleOp(tokens[i+1]) and isSingleOp(tokens[i+2]):
                tokens[i] = tokens[i+2] + tokens[i] + tokens[i+1]
                erase tokens[i+1], tokens[i+2]
                break
    return tokens[0]`,
      },
      code: {
        cpp: `#include <cctype>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    static bool isSingleOp(const string& tok) {
        return tok.size() == 1 && !isalnum(static_cast<unsigned char>(tok[0]));
    }

public:
    string postToPre(string postfix) {
        if (postfix.empty()) return "";
        vector<string> tokens;
        tokens.reserve(postfix.size());
        for (char ch : postfix) tokens.emplace_back(1, ch);

        while (tokens.size() > 1) {
            for (size_t i = 0; i + 2 < tokens.size(); ++i) {
                if (!isSingleOp(tokens[i]) && !isSingleOp(tokens[i + 1]) && isSingleOp(tokens[i + 2])) {
                    tokens[i] = tokens[i + 2] + tokens[i] + tokens[i + 1];
                    tokens.erase(tokens.begin() + static_cast<long>(i + 1),
                                 tokens.begin() + static_cast<long>(i + 3));
                    break;
                }
            }
        }
        return tokens[0];
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isSingleOp(String tok) {
        return tok.length() == 1 && !Character.isLetterOrDigit(tok.charAt(0));
    }

    public String postToPre(String postfix) {
        if (postfix == null || postfix.isEmpty()) return "";
        List<String> tokens = new ArrayList<>(postfix.length());
        for (int i = 0; i < postfix.length(); i++) {
            tokens.add(String.valueOf(postfix.charAt(i)));
        }

        while (tokens.size() > 1) {
            for (int i = 0; i + 2 < tokens.size(); i++) {
                if (!isSingleOp(tokens.get(i)) &&
                    !isSingleOp(tokens.get(i + 1)) &&
                    isSingleOp(tokens.get(i + 2))) {
                    String merged = tokens.get(i + 2) + tokens.get(i) + tokens.get(i + 1);
                    tokens.set(i, merged);
                    tokens.remove(i + 2);
                    tokens.remove(i + 1);
                    break;
                }
            }
        }
        return tokens.get(0);
    }
}`,
        lineByLineNotes: [
          "`tokens[i+2]` is the operator, `tokens[i]` is left, and `tokens[i+1]` is right.",
          "Repeatedly scanning and erasing from the vector takes O(N) per merge.",
        ],
        equivalenceNote:
          "Both implementations follow identical reduction rules.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N^2)",
        timeExplanation:
          "Each merge scans up to O(N) tokens, shifts remaining entries, and concatenates growing strings.",
        spaceExplanation:
          "Intermediate subexpression strings consume up to O(N^2) character allocations.",
      },
    },
    optimized: {
      label: "Left-to-Right AST Stack + Iterative Pre-Order Serialization",
      intuition: {
        thinking:
          "Postfix is post-order traversal of an expression tree, and prefix is pre-order traversal of the exact same tree. Constructing the AST in one left-to-right pass with integer indices and emitting pre-order once achieves strict O(N) runtime.",
        coreIdea:
          "Scan `postfix` left-to-right: operands push leaf indices onto `st`; operators pop `right` then `left`, link `nodes[i] = {ch, left, right}`, and push `i`. Then perform an iterative pre-order traversal (emit `ch`, push `right`, push `left`) from the root.",
        whyItWorks:
          "Using integer node links replaces O(N) string concatenation with O(1) assignments, and iterative pre-order outputs every node once in exact prefix order.",
        bruteForceBottleneck:
          "Linear scans, vector erasures, and string concatenations degrade to O(N^2).",
        eliminatedWork:
          "Removes all token shifting and intermediate string copies.",
        techniqueUsed: "Left-to-Right Stack + Arena AST + Iterative Pre-Order",
        comparisonWithBruteForce:
          "Reduces both time and space complexity from O(N^2) to O(N).",
      },
      visual: {
        title: "AST Post-Order to Pre-Order on abc*+d-",
        caption: "Build AST left-to-right, then traverse root -> left -> right.",
        spec: {
          kind: "tree",
          viewBoxWidth: 420,
          viewBoxHeight: 230,
          nodes: [
            { id: "minus", x: 210, y: 34, label: "-", sub: "1st", highlight: "warn" },
            { id: "plus", x: 130, y: 98, label: "+", sub: "2nd", highlight: "accent" },
            { id: "d", x: 300, y: 98, label: "d", sub: "7th", highlight: "success" },
            { id: "a", x: 75, y: 162, label: "a", sub: "3rd", highlight: "success" },
            { id: "mul", x: 185, y: 162, label: "*", sub: "4th", highlight: "accent" },
            { id: "b", x: 140, y: 212, label: "b", sub: "5th", highlight: "success" },
            { id: "c", x: 230, y: 212, label: "c", sub: "6th", highlight: "success" },
          ],
          edges: [
            { from: "minus", to: "plus", highlight: true },
            { from: "minus", to: "d", highlight: true },
            { from: "plus", to: "a" },
            { from: "plus", to: "mul" },
            { from: "mul", to: "b" },
            { from: "mul", to: "c" },
          ],
        },
        components: [
          { label: "AST Builder", desc: "Pops `right` then `left` at each operator to link tree children in O(1)." },
          { label: "Pre-Order Stack", desc: "Pushes `right` before `left` so `left` is popped and printed immediately after `root`." },
        ],
        walkthroughSteps: [
          "Scan 'abc*+d-' left-to-right to construct the AST rooted at '-'.",
          "Pop '-' and emit it; push right('d') then left('+').",
          "Continue pre-order traversal to produce '-+a*bcd'.",
        ],
      },
      algorithm: {
        steps: [
          "Iterate `i` from `0` to `n - 1`: operands become leaf nodes pushed onto `st`; operators pop `right` then `left`, store `{ch, left, right}` at `nodes[i]`, and push `i`.",
          "Push `root = st.top()` onto an emission stack `emit`.",
          "While `emit` is non-empty: pop `u`, append `nodes[u].ch` to `out`, and if `nodes[u]` is not a leaf, push `nodes[u].right` then `nodes[u].left`.",
          "Return `out`.",
        ],
        pseudocode: `function postToPre(postfix):
    for i from 0 to len(postfix)-1:
        if isOperand(postfix[i]): nodes[i] = (postfix[i], -1, -1); st.push(i)
        else: R = st.pop(); L = st.pop(); nodes[i] = (postfix[i], L, R); st.push(i)
    emit.push(st.pop())
    while emit not empty:
        u = emit.pop()
        out.append(nodes[u].ch)
        if nodes[u].left != -1:
            emit.push(nodes[u].right)
            emit.push(nodes[u].left)
    return out`,
      },
      code: {
        cpp: `#include <cctype>
#include <stack>
#include <string>
#include <vector>
using namespace std;

class Solution {
private:
    struct Node {
        char ch;
        int left;
        int right;
    };

public:
    string postToPre(string postfix) {
        int n = static_cast<int>(postfix.size());
        if (n == 0) return "";

        vector<Node> nodes(n);
        stack<int> st;
        for (int i = 0; i < n; ++i) {
            char ch = postfix[i];
            if (isalnum(static_cast<unsigned char>(ch))) {
                nodes[i] = {ch, -1, -1};
                st.push(i);
            } else {
                int right = st.top();
                st.pop();
                int left = st.top();
                st.pop();
                nodes[i] = {ch, left, right};
                st.push(i);
            }
        }

        string out;
        out.reserve(n);
        stack<int> emit;
        emit.push(st.top());

        while (!emit.empty()) {
            int u = emit.top();
            emit.pop();
            out.push_back(nodes[u].ch);
            if (nodes[u].left != -1) {
                emit.push(nodes[u].right);
                emit.push(nodes[u].left);
            }
        }
        return out;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String postToPre(String postfix) {
        if (postfix == null || postfix.isEmpty()) return "";
        int n = postfix.length();

        char[] chArr = new char[n];
        int[] left = new int[n];
        int[] right = new int[n];
        int[] st = new int[n];
        int top = 0;

        for (int i = 0; i < n; i++) {
            char ch = postfix.charAt(i);
            chArr[i] = ch;
            if (Character.isLetterOrDigit(ch)) {
                left[i] = -1;
                right[i] = -1;
                st[top++] = i;
            } else {
                right[i] = st[--top];
                left[i] = st[--top];
                st[top++] = i;
            }
        }

        StringBuilder out = new StringBuilder(n);
        int[] emit = new int[n];
        int eTop = 0;
        emit[eTop++] = st[top - 1];

        while (eTop > 0) {
            int u = emit[--eTop];
            out.append(chArr[u]);
            if (left[u] != -1) {
                emit[eTop++] = right[u];
                emit[eTop++] = left[u];
            }
        }
        return out.toString();
    }
}`,
        lineByLineNotes: [
          "Pre-order requires visiting `left` before `right`, so `right` is pushed onto the stack before `left`.",
          "Both construction and pre-order emission run strictly in N iterations.",
        ],
        equivalenceNote:
          "Both C++ and Java construct identical AST links and perform the exact same iterative pre-order traversal.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Every node is created once and popped once during iterative pre-order traversal.",
        spaceExplanation:
          "The AST node arrays, stacks, and output string take O(N) total memory.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Iterative token-list scan & merge", optimized: "Left-to-right AST stack + pre-order emit" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Direct local string replacement", optimized: "Strictly linear time and zero intermediate string copies" },
        { parameter: "Limitations", bruteForce: "Quadratic vector shifts and string concats", optimized: "Builds explicit AST index arrays" },
      ],
      preferableReason:
        "Linking AST node indices instead of concatenating strings keeps conversion strictly O(N) even for deeply nested expressions.",
      tradeoffNote:
        "All four prefix/postfix conversions share the same AST pattern: only scan direction (left vs right) and emission order (pre vs in vs post) change.",
    },
    takeaways: {
      keyConcept: "Postfix-to-prefix conversion is a post-order to pre-order re-traversal of the expression tree.",
      algorithmicPattern: "Left-to-Right Scan + Expression Tree Stack",
      commonMistakes: [
        "Popping `left` before `right` in postfix scan (it must be `right` first, then `left`).",
        "Pushing `left` before `right` in iterative pre-order (which reverses pre-order into root-right-left).",
      ],
      edgeCases: [
        "Single operand expression `\"a\"`.",
        "Deeply nested expression with mixed precedence operators.",
      ],
      interviewTips: [
        "Summarize the 2x2 conversion table: prefix scans right-to-left (`L` then `R`), postfix scans left-to-right (`R` then `L`).",
        "Point out how AST node indexing fixes the hidden O(N^2) string concatenation bottleneck.",
      ],
      relatedProblemIds: [
        "prefix-to-postfix-conversion",
        "postfix-to-infix-conversion",
        "infix-to-prefix-conversion",
      ],
    },
  },
  {
    id: "next-greater-element",
    sequenceNumber: 260,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Next Greater Element",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/next-greater-element",
      leetcodeUrl: "https://leetcode.com/problems/next-greater-element-i/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/next-greater-element",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` of size `n`, find the Next Greater Element (NGE) for every index in order. The NGE of `arr[i]` is the first element strictly to its right (`j > i`) that is strictly greater than `arr[i]`, or `-1` if no such element exists.",
      inputFormat:
        "An integer array `arr` of length `n` (`1 <= n <= 10^5`, `0 <= arr[i] <= 10^9`).",
      outputFormat:
        "Return an integer array of length `n` where index `i` holds the Next Greater Element of `arr[i]`, or `-1`.",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i] <= 10^9",
      ],
      examples: [
        {
          input: "arr = [1, 3, 2, 4]",
          output: "[3, 4, 4, -1]",
          explanation:
            "For 1 -> 3, for 3 -> 4, for 2 -> 4, and for 4 there is no greater element to its right so -1.",
        },
        {
          input: "arr = [6, 8, 0, 1, 3]",
          output: "[8, -1, 1, 3, -1]",
          explanation:
            "6 sees 8, 8 has no greater element on its right (-1), 0 sees 1, 1 sees 3, and 3 has none (-1).",
        },
        {
          input: "arr = [1, 3, 2]",
          output: "[3, -1, -1]",
          explanation:
            "Only 1 has a strictly larger element to its right (3).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> nextLargerElement(vector<int> arr)` | Java: `public int[] nextLargerElement(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Rightward Linear Scan",
      intuition: {
        thinking:
          "By definition, the Next Greater Element of `arr[i]` is simply the first value encountered while scanning right from `i + 1` that exceeds `arr[i]`.",
        coreIdea:
          "For each index `i` from `0` to `n - 1`, scan `j` from `i + 1` to `n - 1` and break as soon as `arr[j] > arr[i]`, recording `arr[j]` (or `-1` if the inner loop finishes).",
        whyItWorks:
          "Testing indices `i + 1, i + 2, ...` in increasing order guarantees the first element greater than `arr[i]` is also the nearest one.",
      },
      visual: {
        title: "Quadratic Right-Scan on [1, 3, 2, 4]",
        caption: "Each position independently scans rightward until a strictly larger value appears.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (arr[0] = 1)",
              statusNote: "j=1 hits 3 > 1 -> ans[0]=3",
              cells: [
                { label: "1*", highlight: "accent" },
                { label: "3", highlight: "success" },
                { label: "2", highlight: "dim" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 (arr[1] = 3)",
              statusNote: "j=2 (2<=3), j=3 hits 4 > 3 -> ans[1]=4",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "3*", highlight: "accent" },
                { label: "2", highlight: "warn" },
                { label: "4", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 2 (arr[2] = 2)",
              statusNote: "j=3 hits 4 > 2 -> ans[2]=4",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "2*", highlight: "accent" },
                { label: "4", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 3 (arr[3] = 4)",
              statusNote: "no j > 3 -> ans[3]=-1",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "4*", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer Index i", desc: "Fixes the query element arr[i]." },
          { label: "Inner Scan j", desc: "Walks right from i + 1 until arr[j] > arr[i] or end of array." },
        ],
        walkthroughSteps: [
          "At i = 0 (1), j = 1 immediately finds 3.",
          "At i = 1 (3), j = 2 (2) fails, then j = 3 finds 4.",
          "At i = 2 (2) -> 4; at i = 3 (4) -> -1.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `ans` of size `n` initialized to `-1`.",
          "For `i` from `0` to `n - 1`: loop `j` from `i + 1` to `n - 1`.",
          "If `arr[j] > arr[i]`, set `ans[i] = arr[j]` and break out of the inner loop.",
          "Return `ans`.",
        ],
        pseudocode: `function nextLargerElementBrute(arr):
    n = len(arr)
    ans = array of n filled with -1
    for i from 0 to n - 1:
        for j from i + 1 to n - 1:
            if arr[j] > arr[i]:
                ans[i] = arr[j]
                break
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextLargerElement(vector<int> arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (arr[j] > arr[i]) {
                    ans[i] = arr[j];
                    break;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextLargerElement(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (arr[j] > arr[i]) {
                    ans[i] = arr[j];
                    break;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`ans` starts filled with `-1` so elements with no greater value to their right keep `-1` automatically.",
          "Breaking early on the first `arr[j] > arr[i]` guarantees the nearest right match.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical nested loop scan.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "On a strictly decreasing array `[N, N-1, ..., 1]`, each `i` scans all `n - 1 - i` elements to its right, totaling N*(N-1)/2 comparisons.",
        spaceExplanation:
          "Only constant auxiliary space beyond the output array is used.",
      },
    },
    optimized: {
      label: "Right-to-Left Monotonic Decreasing Stack",
      intuition: {
        thinking:
          "When scanning from right to left, any element `x` to the right of `arr[i]` that is `<=` a closer element `y` (`i < y < x`) can never be the Next Greater Element for `arr[i]` or anything further left, because `y` both comes earlier and is at least as large.",
        coreIdea:
          "Traverse `arr` from right to left maintaining a strictly decreasing stack of candidate values. Before answering `arr[i]`, pop all elements `<= arr[i]`; the stack top (if any) is the nearest greater element to the right. Then push `arr[i]`.",
        whyItWorks:
          "Popping elements `<= arr[i]` discards dominated values that can never beat `arr[i]` for any index to the left. Thus the stack always stores visible future maxima in nearest-first (bottom-decreasing, top-smallest) order.",
        bruteForceBottleneck:
          "Repeatedly re-examines shadowed smaller elements to the right of each index.",
        eliminatedWork:
          "Each element is pushed once and popped at most once, avoiding redundant scans.",
        techniqueUsed: "Monotonic Decreasing Stack (Right-to-Left)",
        comparisonWithBruteForce:
          "Reduces worst-case time from O(N^2) to O(N) at the expense of O(N) stack space.",
      },
      visual: {
        title: "Monotonic Stack Trace on [1, 3, 2, 4]",
        caption: "Scan from i=3 down to i=0, keeping stack strictly decreasing from bottom to top.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 3 (val=4)",
              statusNote: "stack empty -> ans[3]=-1; push 4",
              cells: [
                { label: "ans: -1", highlight: "warn" },
                { label: "stk: [4]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (val=2)",
              statusNote: "top 4 > 2 -> ans[2]=4; push 2",
              cells: [
                { label: "ans: 4", highlight: "success" },
                { label: "stk: [4, 2]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (val=3)",
              statusNote: "pop 2 (<=3); top 4 > 3 -> ans[1]=4; push 3",
              cells: [
                { label: "ans: 4", highlight: "success" },
                { label: "stk: [4, 3]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 0 (val=1)",
              statusNote: "top 3 > 1 -> ans[0]=3; push 1",
              cells: [
                { label: "ans: 3", highlight: "success" },
                { label: "stk: [4, 3, 1]", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Monotonic Stack", desc: "Stores candidate NGE values to the right in strictly decreasing order." },
          { label: "Pop Condition", desc: "`st.top() <= arr[i]` pops equal values too because NGE requires strictly greater." },
        ],
        walkthroughSteps: [
          "Start at i=3 (4): stack empty -> ans[3] = -1, push 4.",
          "At i=2 (2): 4 > 2 -> ans[2] = 4, push 2. At i=1 (3): pop 2, see 4 -> ans[1] = 4, push 3.",
          "At i=0 (1): 3 > 1 -> ans[0] = 3. Final output: [3, 4, 4, -1].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans` of size `n` with `-1` and an empty stack `st`.",
          "Loop `i` from `n - 1` down to `0`.",
          "While `st` is non-empty and `st.top() <= arr[i]`, pop `st`.",
          "If `st` is non-empty, set `ans[i] = st.top()`. Push `arr[i]` onto `st` and return `ans`.",
        ],
        pseudocode: `function nextLargerElement(arr):
    n = len(arr)
    ans = array of n filled with -1
    st = empty stack
    for i from n - 1 down to 0:
        while st not empty and st.top() <= arr[i]:
            st.pop()
        if st not empty:
            ans[i] = st.top()
        st.push(arr[i])
    return ans`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextLargerElement(vector<int> arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        stack<int> st;

        for (int i = n - 1; i >= 0; --i) {
            while (!st.empty() && st.top() <= arr[i]) {
                st.pop();
            }
            if (!st.empty()) {
                ans[i] = st.top();
            }
            st.push(arr[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextLargerElement(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && st.peek() <= arr[i]) {
                st.pop();
            }
            if (!st.isEmpty()) {
                ans[i] = st.peek();
            }
            st.push(arr[i]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Using `<=` (not `<`) in the pop loop ensures equal values do not falsely qualify as a Next Greater Element.",
          "Amortized O(N) because every element enters and leaves the stack at most once.",
        ],
        equivalenceNote:
          "Both C++ (`stack<int>`) and Java (`ArrayDeque<Integer>`) perform identical right-to-left monotonic stack operations.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the N elements is pushed once and popped at most once across the entire loop, yielding 2N operations.",
        spaceExplanation:
          "In a strictly increasing array from right to left, the stack holds up to N elements.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Nested right scan per element", optimized: "Right-to-left monotonic decreasing stack" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1) aux", optimized: "O(N) stack" },
        { parameter: "Advantages", bruteForce: "Zero extra memory; simple control flow", optimized: "Handles N = 10^5 easily in linear time" },
        { parameter: "Limitations", bruteForce: "TLE on decreasing arrays for N = 10^5", optimized: "Requires O(N) auxiliary stack memory" },
      ],
      preferableReason:
        "With `n <= 10^5`, the O(N^2) brute force times out on decreasing inputs, whereas the monotonic stack runs in linear time.",
      tradeoffNote:
        "Trades O(N) stack space to eliminate repeated rightward scans.",
    },
    takeaways: {
      keyConcept: "A monotonic decreasing stack scanned right-to-left keeps only undominated future candidates.",
      algorithmicPattern: "Monotonic Decreasing Stack",
      commonMistakes: [
        "Popping only when `st.top() < arr[i]` instead of `<=`, which returns equal values as 'greater'.",
        "Using `int` overflow assumptions? Not needed here, though values reach 10^9 so avoid multiplying without `long`.",
      ],
      edgeCases: [
        "Strictly decreasing array `[5, 4, 3, 2, 1]` -> all `-1`.",
        "Duplicate elements `[3, 3, 3]` -> all `-1`.",
      ],
      interviewTips: [
        "Explain the 'shadowing' intuition: any smaller/equal element behind a taller bar is permanently invisible from the left.",
        "Note you can also scan left-to-right storing indices on the stack and resolving elements when popped.",
      ],
      relatedProblemIds: [
        "next-greater-element---2",
        "next-smaller-element",
        "stock-span-problem",
      ],
    },
  },
  {
    id: "next-greater-element---2",
    sequenceNumber: 261,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Next Greater Element - 2",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/next-greater-element---2",
      leetcodeUrl: "https://leetcode.com/problems/next-greater-element-ii/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/next-greater-element-ii-circular-array",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a circular integer array `arr`, find the next greater element for every position. Wrapping around the end of the array back to index `0`, return the first element encountered clockwise that is strictly greater than `arr[i]`, or `-1` if none exists.",
      inputFormat:
        "An integer array `arr` of length `n` (`1 <= n <= 10^5`, `0 <= arr[i] <= 10^9`).",
      outputFormat:
        "Return an array of length `n` containing the circular next greater element for each index (or `-1`).",
      constraints: [
        "1 <= n <= 10^5",
        "0 <= arr[i] <= 10^9",
      ],
      examples: [
        {
          input: "arr = [3, 10, 4, 2, 1, 2, 6, 1, 7, 2, 9]",
          output: "[10, -1, 6, 6, 2, 6, 7, 7, 9, 9, 10]",
          explanation:
            "10 is the global maximum (-1); the trailing 9 wraps around past 3 to hit 10.",
        },
        {
          input: "arr = [5, 7, 1, 7, 6, 0]",
          output: "[7, -1, 7, -1, 7, 5]",
          explanation:
            "Both 7s have no strictly greater value anywhere (-1). Element 0 wraps around to 5.",
        },
        {
          input: "arr = [1, 2, 3, 4, 5]",
          output: "[2, 3, 4, 5, -1]",
          explanation:
            "Each element sees its immediate right neighbor except the maximum 5.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> nextGreaterElements(vector<int> &arr)` | Java: `public int[] nextGreaterElements(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Circular Offset Scan per Element",
      intuition: {
        thinking:
          "In a circular array of size `n`, scanning clockwise from `i` means inspecting offsets `step = 1 .. n - 1` at `(i + step) % n`.",
        coreIdea:
          "For each `i`, test `arr[(i + step) % n]` for `step = 1` up to `n - 1` and record the first value strictly greater than `arr[i]`.",
        whyItWorks:
          "Visiting offsets `1 .. n - 1` modulo `n` traverses every other index in exact clockwise order.",
      },
      visual: {
        title: "Circular Wrap Scan on [5, 7, 1, 7, 6, 0]",
        caption: "For i = 5 (value 0), step = 1 wraps to (5 + 1) % 6 = 0 (value 5).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "5", highlight: "success" },
            { index: "1", value: "7", highlight: "dim" },
            { index: "2", value: "1", highlight: "dim" },
            { index: "3", value: "7", highlight: "dim" },
            { index: "4", value: "6", highlight: "dim" },
            { index: "5", value: "0", highlight: "accent" },
          ],
          pointers: [
            { label: "i (start)", cellIndex: 5, color: "accent" },
            { label: "(i+1)%6", cellIndex: 0, color: "success" },
          ],
        },
        components: [
          { label: "Modulo Indexing", desc: "`(i + step) % n` maps wrap-around offsets back to `[0, n - 1]`." },
          { label: "Early Break", desc: "Stops as soon as the first strictly greater neighbor is found." },
        ],
        walkthroughSteps: [
          "At i = 0 (5): step = 1 checks index 1 (7 > 5) -> ans[0] = 7.",
          "At i = 1 (7): steps 1..5 find nothing > 7 -> ans[1] = -1.",
          "At i = 5 (0): step = 1 wraps to index 0 (5 > 0) -> ans[5] = 5.",
        ],
      },
      algorithm: {
        steps: [
          "Create `ans` of length `n` filled with `-1`.",
          "For `i` from `0` to `n - 1`, iterate `step` from `1` to `n - 1`.",
          "Let `idx = (i + step) % n`. If `arr[idx] > arr[i]`, set `ans[i] = arr[idx]` and break.",
          "Return `ans`.",
        ],
        pseudocode: `function nextGreaterElementsBrute(arr):
    n = len(arr)
    ans = array of n filled with -1
    for i from 0 to n - 1:
        for step from 1 to n - 1:
            idx = (i + step) % n
            if arr[idx] > arr[i]:
                ans[i] = arr[idx]
                break
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextGreaterElements(vector<int> &arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        for (int i = 0; i < n; ++i) {
            for (int step = 1; step < n; ++step) {
                int idx = (i + step) % n;
                if (arr[idx] > arr[i]) {
                    ans[i] = arr[idx];
                    break;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextGreaterElements(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        for (int i = 0; i < n; i++) {
            for (int step = 1; step < n; step++) {
                int idx = (i + step) % n;
                if (arr[idx] > arr[i]) {
                    ans[i] = arr[idx];
                    break;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`step` runs from `1` to `n - 1` so an element is never compared against itself.",
          "Circular wrap-around is handled cleanly via `(i + step) % n`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the exact same modulo-offset search.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When all elements are equal (or for global maxima), every position inspects all `n - 1` other elements.",
        spaceExplanation:
          "Uses constant auxiliary memory outside the returned array.",
      },
    },
    optimized: {
      label: "Doubled Virtual Array (2N) + Monotonic Decreasing Stack",
      intuition: {
        thinking:
          "Appending a copy of `arr` to itself turns every circular right-scan into a plain linear right-scan! We don't even need to physically allocate a `2N` array — indexing `arr[i % n]` suffices.",
        coreIdea:
          "Run the right-to-left monotonic decreasing stack over virtual indices `i = 2*n - 1` down to `0` using `val = arr[i % n]`. Only record `ans[i] = st.top()` during the real pass when `i < n`.",
        whyItWorks:
          "The virtual second half `[n .. 2n - 1]` primes the monotonic stack with all wrap-around elements from `[0 .. n - 1]`, so by the time `i` enters `[n - 1 .. 0]`, every element already sees its circular right suffix on the stack.",
        bruteForceBottleneck:
          "Scans up to `N` circular neighbors independently for every index.",
        eliminatedWork:
          "Eliminates repeated wrap-around scans by priming the monotonic stack in a single virtual second pass.",
        techniqueUsed: "Virtual Array Doubling (`i % n`) + Monotonic Decreasing Stack",
        comparisonWithBruteForce:
          "Improves worst-case time from O(N^2) to O(N) using O(N) stack space.",
      },
      visual: {
        title: "Virtual 2N Monotonic Stack on [5, 7, 1, 7, 6, 0]",
        caption: "Second copy [n..2n-1] warms up the stack; answers are saved for i in [0..n-1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Warm-up i = 11..6",
              statusNote: "Virtual [5,7,1,7,6,0] builds stk=[7, 5]",
              cells: [
                { label: "5", highlight: "accent" },
                { label: "7", highlight: "accent" },
                { label: "1", highlight: "dim" },
                { label: "7", highlight: "dim" },
                { label: "6", highlight: "dim" },
                { label: "0", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 5 (val=0)",
              statusNote: "stk=[7,5]; top 5 > 0 -> ans[5]=5",
              cells: [
                { label: "ans[5]=5", highlight: "success" },
                { label: "stk: [7, 5, 0]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 4 (val=6), i = 3 (val=7)",
              statusNote: "6 pops 0,5 -> ans[4]=7; 7 pops 6,7 -> ans[3]=-1",
              cells: [
                { label: "ans[4]=7", highlight: "success" },
                { label: "ans[3]=-1", highlight: "warn" },
              ],
            },
            {
              stepTitle: "Final Answers i = 2..0",
              statusNote: "ans = [7, -1, 7, -1, 7, 5]",
              cells: [
                { label: "7", highlight: "success" },
                { label: "-1", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "-1", highlight: "warn" },
                { label: "7", highlight: "success" },
                { label: "5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Warm-Up Half (i >= n)", desc: "Maintains the monotonic stack without writing to `ans`." },
          { label: "Answer Half (i < n)", desc: "Reads `st.top()` after popping `<= arr[i]` and writes `ans[i]`." },
        ],
        walkthroughSteps: [
          "Scan i = 2n-1 down to n: virtual copy leaves monotonic candidates [7, 5] at the top.",
          "Continue down to i = n-1 .. 0: at i = 5 (0), stack top 5 gives ans[5] = 5.",
          "Each element is pushed at most twice and popped at most twice -> O(N) total.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `ans` of size `n` with `-1` and an empty stack `st`.",
          "Loop `i` from `2 * n - 1` down to `0` and let `cur = arr[i % n]`.",
          "Pop from `st` while `st` is non-empty and `st.top() <= cur`.",
          "If `i < n` and `st` is non-empty, set `ans[i] = st.top()`. Push `cur` onto `st`.",
        ],
        pseudocode: `function nextGreaterElements(arr):
    n = len(arr)
    ans = array of n filled with -1
    st = empty stack
    for i from 2 * n - 1 down to 0:
        cur = arr[i % n]
        while st not empty and st.top() <= cur:
            st.pop()
        if i < n and st not empty:
            ans[i] = st.top()
        st.push(cur)
    return ans`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextGreaterElements(vector<int> &arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        stack<int> st;

        for (int i = 2 * n - 1; i >= 0; --i) {
            int cur = arr[i % n];
            while (!st.empty() && st.top() <= cur) {
                st.pop();
            }
            if (i < n && !st.empty()) {
                ans[i] = st.top();
            }
            st.push(cur);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextGreaterElements(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 2 * n - 1; i >= 0; i--) {
            int cur = arr[i % n];
            while (!st.isEmpty() && st.peek() <= cur) {
                st.pop();
            }
            if (i < n && !st.isEmpty()) {
                ans[i] = st.peek();
            }
            st.push(cur);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Iterating `2*n - 1` down to `0` simulates appending a second copy of `arr` in O(1) extra array memory.",
          "Guard `if (i < n)` prevents out-of-bounds writes during the warm-up pass.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical 2N virtual monotonic stack loop.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "The loop runs 2N steps and at most 2N total stack pushes/pops occur, giving O(4N) = O(N) time.",
        spaceExplanation:
          "The monotonic stack stores at most O(N) candidate values.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Nested circular offset loop", optimized: "2N virtual array + monotonic decreasing stack" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1) aux", optimized: "O(N) stack" },
        { parameter: "Advantages", bruteForce: "Simple index arithmetic, zero stack space", optimized: "Meets N = 10^5 constraint easily in linear time" },
        { parameter: "Limitations", bruteForce: "Times out when array is large and flat/decreasing", optimized: "Uses O(N) stack space and 2 passes" },
      ],
      preferableReason:
        "Virtual 2N doubling converts circular Next Greater Element directly into the standard linear monotonic stack pattern.",
      tradeoffNote:
        "Using `i % n` avoids allocating an actual 2N copy of the array while keeping the logic identical to linear NGE.",
    },
    takeaways: {
      keyConcept: "Circular array lookahead is equivalent to duplicating the array virtually (`i % n` over `2N`).",
      algorithmicPattern: "Circular Array + Monotonic Decreasing Stack",
      commonMistakes: [
        "Running `2*n` iterations without `if (i < n)` before writing `ans[i]`.",
        "Using `<` instead of `<=` when popping from the stack, returning equal duplicates as greater elements.",
      ],
      edgeCases: [
        "Single-element array `[42]` -> `[-1]`.",
        "All identical elements `[7, 7, 7]` -> `[-1, -1, -1]`.",
      ],
      interviewTips: [
        "Point out that `2*n` can overflow only if `n > INT_MAX/2` (safe for `n <= 10^5`).",
        "You can also go left-to-right storing indices on the stack during the first pass and only resolving remaining indices during the second pass.",
      ],
      relatedProblemIds: [
        "next-greater-element",
        "next-smaller-element",
        "sliding-window-maximum",
      ],
    },
  },
  {
    id: "asteroid-collision",
    sequenceNumber: 262,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Asteroid Collision",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/asteroid-collision",
      leetcodeUrl: "https://leetcode.com/problems/asteroid-collision/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/asteroid-collision",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `asteroids` representing asteroids in a row, where the absolute value indicates size and the sign indicates direction (`+` moves right, `-` moves left), simulate all collisions. When two moving asteroids meet, the smaller one explodes; if both have equal size, both explode; asteroids moving in the same direction (or apart) never collide.",
      inputFormat:
        "An integer array `asteroids` (`2 <= asteroids.length <= 10^5`, `-10^6 <= asteroids[i] <= 10^6`, `asteroids[i] != 0`).",
      outputFormat:
        "Return an array representing the surviving asteroids in their original relative order after all collisions.",
      constraints: [
        "2 <= asteroids.length <= 10^5",
        "-10^6 <= asteroids[i] <= 10^6",
        "asteroids[i] != 0",
      ],
      examples: [
        {
          input: "asteroids = [1, 2, 3, -4, -2]",
          output: "[-4, -2]",
          explanation:
            "-4 moves left and destroys 3, 2, and 1 sequentially. -2 follows left with no collision.",
        },
        {
          input: "asteroids = [5, 10, -5, -10, 8, -8, -3, 12]",
          output: "[5, 12]",
          explanation:
            "10 destroys -5, then 10 and -10 annihilate; 8 and -8 annihilate; 5 destroys -3; 12 moves right.",
        },
        {
          input: "asteroids = [10, 2, -5]",
          output: "[10]",
          explanation:
            "-5 destroys 2, then collides with 10 and explodes.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> asteroidCollision(vector<int> &asteroids)` | Java: `public int[] asteroidCollision(int[] asteroids)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Repeated Adjacent Collision Pass Simulation",
      intuition: {
        thinking:
          "A collision only happens between an adjacent right-moving asteroid (`> 0`) immediately followed by a left-moving asteroid (`< 0`).",
        coreIdea:
          "Copy `asteroids` into a mutable dynamic list. Repeatedly scan left-to-right for the first adjacent pair `(a[i] > 0, a[i+1] < 0)`, erase the smaller asteroid (or both on a tie), and repeat full passes until an entire pass finds zero collisions.",
        whyItWorks:
          "Every adjacent `(+, -)` pair must collide before any asteroid behind them can meet, and removing destroyed asteroids preserves relative ordering.",
      },
      visual: {
        title: "Repeated Pass Simulation on [1, 2, 3, -4, -2]",
        caption: "Each pass resolves one adjacent (+, -) pair until no (+, -) pairs remain.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Pass 1: (3, -4) collide",
              statusNote: "|3| < |-4| -> erase 3",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3", highlight: "error" },
                { label: "-4", highlight: "accent" },
                { label: "-2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pass 2: (2, -4) collide",
              statusNote: "|2| < |-4| -> erase 2",
              cells: [
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "error" },
                { label: "-4", highlight: "accent" },
                { label: "-2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Pass 3: (1, -4) collide",
              statusNote: "|1| < |-4| -> erase 1",
              cells: [
                { label: "1", highlight: "error" },
                { label: "-4", highlight: "accent" },
                { label: "-2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Final Stable State",
              statusNote: "No (+, -) pair -> [-4, -2]",
              cells: [
                { label: "-4", highlight: "success" },
                { label: "-2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Collision Condition", desc: "`curr[i] > 0 && curr[i+1] < 0` (note `[-4, 5]` moves apart and never collides)." },
          { label: "List Erasure", desc: "Erasing mid-array shifts trailing elements left by 1 or 2 slots." },
        ],
        walkthroughSteps: [
          "Pass 1 finds (3, -4) and erases 3.",
          "Pass 2 finds (2, -4) and erases 2; Pass 3 erases 1.",
          "Pass 4 sees only (-4, -2) moving left and terminates with [-4, -2].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize a mutable list `cur` with all elements of `asteroids`.",
          "Loop while a `changed` flag becomes true: scan `i` from `0` to `cur.size() - 2`.",
          "If `cur[i] > 0 && cur[i+1] < 0`: compare `cur[i]` and `-cur[i+1]`. Erase the smaller one, or erase both if equal, set `changed = true`, and break to restart.",
          "When a full scan finds no colliding pairs, return `cur`.",
        ],
        pseudocode: `function asteroidCollisionBrute(asteroids):
    cur = copy(asteroids)
    do:
        collided = false
        for i from 0 to len(cur) - 2:
            if cur[i] > 0 and cur[i+1] < 0:
                if cur[i] < -cur[i+1]: erase cur[i]
                else if cur[i] > -cur[i+1]: erase cur[i+1]
                else: erase cur[i+1] and cur[i]
                collided = true
                break
    while collided
    return cur`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> asteroidCollision(vector<int> &asteroids) {
        vector<int> cur = asteroids;
        bool collided = true;
        while (collided) {
            collided = false;
            for (size_t i = 0; i + 1 < cur.size(); ++i) {
                if (cur[i] > 0 && cur[i + 1] < 0) {
                    int rightSize = -cur[i + 1];
                    if (cur[i] < rightSize) {
                        cur.erase(cur.begin() + static_cast<long>(i));
                    } else if (cur[i] > rightSize) {
                        cur.erase(cur.begin() + static_cast<long>(i + 1));
                    } else {
                        cur.erase(cur.begin() + static_cast<long>(i),
                                  cur.begin() + static_cast<long>(i + 2));
                    }
                    collided = true;
                    break;
                }
            }
        }
        return cur;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        List<Integer> cur = new ArrayList<>(asteroids.length);
        for (int a : asteroids) cur.add(a);

        boolean collided = true;
        while (collided) {
            collided = false;
            for (int i = 0; i + 1 < cur.size(); i++) {
                int left = cur.get(i);
                int right = cur.get(i + 1);
                if (left > 0 && right < 0) {
                    int rightSize = -right;
                    if (left < rightSize) {
                        cur.remove(i);
                    } else if (left > rightSize) {
                        cur.remove(i + 1);
                    } else {
                        cur.remove(i + 1);
                        cur.remove(i);
                    }
                    collided = true;
                    break;
                }
            }
        }

        int[] res = new int[cur.size()];
        for (int i = 0; i < cur.size(); i++) res[i] = cur.get(i);
        return res;
    }
}`,
        lineByLineNotes: [
          "Only `left > 0 && right < 0` represents two asteroids moving toward each other.",
          "Breaking after each erasure avoids index invalidation and ensures deterministic leftmost resolution.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical leftmost adjacent collision resolution.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Up to N collisions can occur, each rescanning up to N elements and shifting the array.",
        spaceExplanation:
          "Holds a mutable copy of up to N asteroids.",
      },
    },
    optimized: {
      label: "Single-Pass Stack Collision Simulation",
      intuition: {
        thinking:
          "All asteroids to the left that have already survived cannot collide with one another; only a new incoming left-moving asteroid (`< 0`) can collide with the rightmost surviving right-moving asteroids (`> 0`).",
        coreIdea:
          "Maintain surviving asteroids in a vector/stack `st`. For each asteroid `a`: if `a > 0`, push it directly; if `a < 0`, pop smaller positive asteroids (`st.back() < -a`) while `st` has a positive top. Then if `st` has an equal positive top (`st.back() == -a`), pop it too; otherwise if `st` is empty or its top is negative, push `a`.",
        whyItWorks:
          "Every surviving prefix already has no `(+, -)` pairs, so only the trailing positive values at the stack top can ever interact with a new negative asteroid.",
        bruteForceBottleneck:
          "Restarts scanning from index 0 and shifts list elements after every single explosion.",
        eliminatedWork:
          "Processes each asteroid in one pass without restarting or shifting.",
        techniqueUsed: "Stack-Based Local Collision Resolution",
        comparisonWithBruteForce:
          "Reduces runtime from O(N^2) to O(N) since each asteroid is pushed and popped at most once.",
      },
      visual: {
        title: "Single-Pass Stack on [5, 10, -5, -10, 8, -8, -3, 12]",
        caption: "Incoming negative asteroids collide only against positive tops of the stack.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Push 5, 10; see -5",
              statusNote: "10 > 5 -> -5 explodes",
              cells: [
                { label: "5", highlight: "accent" },
                { label: "10", highlight: "success" },
              ],
            },
            {
              stepTitle: "See -10",
              statusNote: "10 == 10 -> both explode; st=[5]",
              cells: [{ label: "5", highlight: "accent" }],
            },
            {
              stepTitle: "Push 8; see -8, then -3",
              statusNote: "8 & -8 explode; 5 > 3 -> -3 explodes",
              cells: [{ label: "5", highlight: "success" }],
            },
            {
              stepTitle: "Push 12",
              statusNote: "Final survivors: [5, 12]",
              cells: [
                { label: "5", highlight: "success" },
                { label: "12", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Stack Vector", desc: "Acts directly as the final result array in left-to-right order." },
          { label: "Cascade Loop", desc: "`while (!st.empty() && st.back() > 0 && st.back() < -a)` handles multi-asteroid chain explosions." },
        ],
        walkthroughSteps: [
          "Push 5, 10; -5 is smaller than 10 so it explodes without modifying the stack.",
          "-10 equals top 10, popping 10 and destroying itself; 8 and -8 similarly cancel.",
          "-3 loses to 5; 12 moves right and pushes cleanly -> [5, 12].",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty vector/stack `st`.",
          "For each asteroid `a` in `asteroids`: if `a > 0`, push `a` onto `st`.",
          "If `a < 0`: while `st` is non-empty and `st.back() > 0` and `st.back() < -a`, pop `st`.",
          "After the while loop, if `st` is non-empty and `st.back() == -a`, pop `st` (both explode). Otherwise if `st` is empty or `st.back() < 0`, push `a`.",
        ],
        pseudocode: `function asteroidCollision(asteroids):
    st = empty stack
    for a in asteroids:
        if a > 0:
            st.push(a)
        else:
            while st not empty and st.top() > 0 and st.top() < -a:
                st.pop()
            if st not empty and st.top() == -a:
                st.pop()
            else if st is empty or st.top() < 0:
                st.push(a)
    return st`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> asteroidCollision(vector<int> &asteroids) {
        vector<int> st;
        for (int a : asteroids) {
            if (a > 0) {
                st.push_back(a);
            } else {
                while (!st.empty() && st.back() > 0 && st.back() < -a) {
                    st.pop_back();
                }
                if (!st.empty() && st.back() == -a) {
                    st.pop_back();
                } else if (st.empty() || st.back() < 0) {
                    st.push_back(a);
                }
            }
        }
        return st;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        int[] st = new int[asteroids.length];
        int top = 0;

        for (int a : asteroids) {
            if (a > 0) {
                st[top++] = a;
            } else {
                while (top > 0 && st[top - 1] > 0 && st[top - 1] < -a) {
                    top--;
                }
                if (top > 0 && st[top - 1] == -a) {
                    top--;
                } else if (top == 0 || st[top - 1] < 0) {
                    st[top++] = a;
                }
            }
        }
        return Arrays.copyOf(st, top);
    }
}`,
        lineByLineNotes: [
          "Using `vector<int>` as the stack in C++ and a primitive `int[]` with `top` pointer in Java eliminates extra reversing or copying.",
          "Notice that if `st.back() > -a`, neither `if` branch runs, meaning the incoming negative asteroid explodes silently.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical stack-top collision state machine.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each asteroid enters the stack at most once and is popped at most once, bounding total operations by 2N.",
        spaceExplanation:
          "In the worst case (no collisions), the stack holds all N asteroids.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Repeated adjacent scan & erase", optimized: "Single-pass stack simulation" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Directly mimics multi-round simulation", optimized: "Amortized O(1) per asteroid; handles N = 10^5" },
        { parameter: "Limitations", bruteForce: "Re-scans and shifts elements quadratically", optimized: "Needs careful handling of equal-size annihilation" },
      ],
      preferableReason:
        "Single-pass stack simulation eliminates repeated restarts and mid-array shifts, solving N = 10^5 in linear time.",
      tradeoffNote:
        "Both use O(N) space for survivors, yet the stack avoids O(N^2) work with simpler, cleaner code.",
    },
    takeaways: {
      keyConcept: "Only `(+, -)` encounters collide; `(-, +)` asteroids diverge forever.",
      algorithmicPattern: "Stack Simulation",
      commonMistakes: [
        "Triggering a collision when `st.top() < 0` and `a > 0` (`[-5, 5]` never collide!).",
        "Using `abs(INT_MIN)`? Safe here (`-10^6 <= a <= 10^6`), or compare `-a` carefully.",
      ],
      edgeCases: [
        "All asteroids annihilate (`[8, -8]` -> `[]`).",
        "Diverging asteroids (`[-5, -2, 3, 7]` -> `[-5, -2, 3, 7]`).",
      ],
      interviewTips: [
        "State explicitly why `(-, +)` does not collide before writing the `while` condition.",
        "Use a vector or primitive array as the stack so you don't have to reverse a `std::stack` at the end.",
      ],
      relatedProblemIds: [
        "next-greater-element",
        "remove-k-digits",
        "largest-rectangle-in-a-histogram",
      ],
    },
  },
  {
    id: "sum-of-subarray-minimums",
    sequenceNumber: 263,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Sum of Subarray Minimums",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Dynamic Programming", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sum-of-subarray-minimums",
      leetcodeUrl: "https://leetcode.com/problems/sum-of-subarray-minimums/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sum-of-subarray-minimums",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array of integers `arr` of size `n`, compute the sum of `min(subarray)` over every contiguous non-empty subarray of `arr`. Since the sum can be very large, return the result modulo `10^9 + 7`.",
      inputFormat:
        "An integer array `arr` of length `n` (`1 <= arr.length <= 10^5`, `1 <= arr[i] <= 10^6`).",
      outputFormat:
        "Return a single integer representing the sum of all subarray minimums modulo `10^9 + 7`.",
      constraints: [
        "1 <= arr.length <= 10^5",
        "1 <= arr[i] <= 10^6",
      ],
      examples: [
        {
          input: "arr = [3, 1, 2, 5]",
          output: "18",
          explanation:
            "Minimums of [3],[1],[2],[5],[3,1],[1,2],[2,5],[3,1,2],[1,2,5],[3,1,2,5] are 3+1+2+5+1+1+2+1+1+1 = 18.",
        },
        {
          input: "arr = [2, 3, 1]",
          output: "10",
          explanation:
            "Subarray minimums are 2, 3, 1, 2, 1, 1 whose sum is 10.",
        },
        {
          input: "arr = [71, 55, 82, 55]",
          output: "593",
          explanation:
            "Duplicate 55s must each claim non-overlapping subarrays so [71, 55, 82, 55] is counted once.",
        },
      ],
      starterSignatureNote:
        "C++: `int sumSubarrayMins(vector<int> &arr)` | Java: `public int sumSubarrayMins(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarrays Running Minimum Enumeration",
      intuition: {
        thinking:
          "Every contiguous subarray starts at some index `i` and ends at some `j >= i`, and its minimum updates incrementally as `j` extends rightward.",
        coreIdea:
          "For each start index `i`, maintain `curMin = arr[i]` as `j` moves from `i` to `n - 1`, adding `curMin` modulo `10^9 + 7` at each step.",
        whyItWorks:
          "Enumerates all `n*(n+1)/2` subarrays explicitly and tracks the running minimum in O(1) per extension.",
      },
      visual: {
        title: "Subarray Enumeration on [3, 1, 2, 5]",
        caption: "For each start i, curMin drops whenever a smaller arr[j] enters the subarray.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Input Array",
          beforeHeaders: ["idx 0", "idx 1", "idx 2", "idx 3"],
          beforeRows: [["3", "1", "2", "5"]],
          afterTitle: "Running Minimums by Start Index",
          afterTables: [
            {
              name: "Subarray Mins (Total = 18)",
              headers: ["Start i", "End j=0..3 Mins", "Row Sum"],
              rows: [
                ["i = 0", "3, 1, 1, 1", "6"],
                ["i = 1", "1, 1, 1", "3"],
                ["i = 2", "2, 2", "4"],
                ["i = 3", "5", "5"],
              ],
            },
          ],
        },
        components: [
          { label: "Start Loop i", desc: "Fixes the left endpoint of the subarray." },
          { label: "Running Min", desc: "Updates `curMin = min(curMin, arr[j])` as `j` expands right." },
        ],
        walkthroughSteps: [
          "Starting at i=0: [3]->3, [3,1]->1, [3,1,2]->1, [3,1,2,5]->1 (sum 6).",
          "Starting at i=1: [1]->1, [1,2]->1, [1,2,5]->1 (sum 3).",
          "Starting at i=2: 2+2=4; at i=3: 5; total = 6+3+4+5 = 18.",
        ],
      },
      algorithm: {
        steps: [
          "Set `MOD = 1000000007` and `total = 0`.",
          "For `i` from `0` to `n - 1`: initialize `curMin = arr[i]`.",
          "For `j` from `i` to `n - 1`: update `curMin = min(curMin, arr[j])` and add `curMin` to `total` modulo `MOD`.",
          "Return `total`.",
        ],
        pseudocode: `function sumSubarrayMinsBrute(arr):
    MOD = 10^9 + 7, total = 0
    for i from 0 to len(arr) - 1:
        curMin = arr[i]
        for j from i to len(arr) - 1:
            curMin = min(curMin, arr[j])
            total = (total + curMin) % MOD
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int sumSubarrayMins(vector<int> &arr) {
        const long long MOD = 1000000007LL;
        int n = static_cast<int>(arr.size());
        long long total = 0;

        for (int i = 0; i < n; ++i) {
            int curMin = arr[i];
            for (int j = i; j < n; ++j) {
                curMin = min(curMin, arr[j]);
                total = (total + curMin) % MOD;
            }
        }
        return static_cast<int>(total);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int sumSubarrayMins(int[] arr) {
        final long MOD = 1_000_000_007L;
        int n = arr.length;
        long total = 0;

        for (int i = 0; i < n; i++) {
            int curMin = arr[i];
            for (int j = i; j < n; j++) {
                if (arr[j] < curMin) curMin = arr[j];
                total = (total + curMin) % MOD;
            }
        }
        return (int) total;
    }
}`,
        lineByLineNotes: [
          "Accumulate `total` in 64-bit `long long` / `long` and take `% MOD` cleanly.",
          "Runs in O(N^2) time without any auxiliary stack.",
        ],
        equivalenceNote:
          "Both implementations iterate over identical `(i, j)` ranges and apply `10^9 + 7` modulo arithmetic.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Inspects all N*(N+1)/2 contiguous subarrays, which reaches ~5 * 10^9 operations at N = 10^5.",
        spaceExplanation:
          "Only scalar loop and accumulator variables are used.",
      },
    },
    optimized: {
      label: "Contribution Technique via Monotonic Stack (PSE + NSEE)",
      intuition: {
        thinking:
          "Instead of iterating over subarrays to find each minimum, flip the perspective: how many subarrays have `arr[i]` as their minimum? That count is `leftDist * rightDist`, where `leftDist` is how far left we can extend before hitting a smaller element, and `rightDist` is how far right.",
        coreIdea:
          "To prevent duplicate values (like `[71, 55, 82, 55]`) from double-counting or skipping shared subarrays, break ties asymmetrically: find the Previous Strictly Smaller Element (`<`) on the left (`pse`) and the Next Smaller or Equal Element (`<=`) on the right (`nsee`). Then `arr[i]` contributes `arr[i] * (i - pse[i]) * (nsee[i] - i)` modulo `10^9 + 7`.",
        whyItWorks:
          "In any subarray containing multiple equal minimums, only the rightmost occurrence of that minimum value in the subarray claims it (because `nsee` stops at the next equal value, while `pse` goes past earlier equal values). Thus every subarray is assigned to a unique index.",
        bruteForceBottleneck:
          "Explicitly enumerates all O(N^2) subarrays one by one.",
        eliminatedWork:
          "Groups all subarrays sharing the same minimum index into a single O(1) multiplication.",
        techniqueUsed: "Element Contribution + Asymmetric Monotonic Increasing Stacks",
        comparisonWithBruteForce:
          "Reduces time complexity from O(N^2) to O(N) using O(N) stack space.",
      },
      visual: {
        title: "Asymmetric Bounds on [71, 55, 82, 55]",
        caption: "PSE uses strict (<) on left; NSEE uses non-strict (<=) on right so each subarray is counted once.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (L=1,R=1)", value: "71", highlight: "dim" },
            { index: "1 (L=2,R=2)", value: "55", highlight: "accent" },
            { index: "2 (L=1,R=1)", value: "82", highlight: "dim" },
            { index: "3 (L=4,R=1)", value: "55", highlight: "success" },
          ],
          pointers: [
            { label: "55@1: 55*2*2=220", cellIndex: 1, color: "accent" },
            { label: "55@3: 55*4*1=220", cellIndex: 3, color: "success" },
          ],
        },
        components: [
          { label: "PSE (Strict <)", desc: "Pops while `arr[top] >= arr[i]`, allowing extension over earlier equal values." },
          { label: "NSEE (Non-Strict <=)", desc: "Pops while `arr[top] > arr[i]`, stopping at the next equal value." },
        ],
        walkthroughSteps: [
          "Idx 0 (71): L=1, R=1 -> 71*1*1 = 71. Idx 2 (82): L=1, R=1 -> 82*1*1 = 82.",
          "Idx 1 (55): L=2 (spans idx 0..1), R=2 (stops at idx 3=55) -> 55*2*2 = 220.",
          "Idx 3 (55): L=4 (crosses idx 1=55 to -1), R=1 -> 55*4*1 = 220. Total = 71+220+82+220 = 593.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `pse[i]` (index of nearest element `< arr[i]` to the left, or `-1`) using a monotonic increasing stack (pop while `arr[top] >= arr[i]`).",
          "Compute `nsee[i]` (index of nearest element `<= arr[i]` to the right, or `n`) using a monotonic increasing stack scanning right-to-left (pop while `arr[top] > arr[i]`).",
          "For each `i`, compute `left = i - pse[i]`, `right = nsee[i] - i`, and `contrib = ((long) arr[i] * left % MOD) * right % MOD`.",
          "Add `contrib` to `total` modulo `MOD` and return `(int) total`.",
        ],
        pseudocode: `function sumSubarrayMins(arr):
    MOD = 10^9 + 7, n = len(arr)
    pse = prevStrictlySmaller(arr)      // pop while >=
    nsee = nextSmallerOrEqual(arr)      // pop while >
    total = 0
    for i from 0 to n - 1:
        left = i - pse[i]
        right = nsee[i] - i
        total = (total + (arr[i] * left % MOD) * right) % MOD
    return total`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    int sumSubarrayMins(vector<int> &arr) {
        const long long MOD = 1000000007LL;
        int n = static_cast<int>(arr.size());
        vector<int> pse(n, -1);
        vector<int> nsee(n, n);
        stack<int> st;

        // Previous strictly smaller element (<)
        for (int i = 0; i < n; ++i) {
            while (!st.empty() && arr[st.top()] >= arr[i]) {
                st.pop();
            }
            if (!st.empty()) pse[i] = st.top();
            st.push(i);
        }

        while (!st.empty()) st.pop();

        // Next smaller or equal element (<=)
        for (int i = n - 1; i >= 0; --i) {
            while (!st.empty() && arr[st.top()] > arr[i]) {
                st.pop();
            }
            if (!st.empty()) nsee[i] = st.top();
            st.push(i);
        }

        long long total = 0;
        for (int i = 0; i < n; ++i) {
            long long left = i - pse[i];
            long long right = nsee[i] - i;
            long long contrib = ((arr[i] * left) % MOD) * right % MOD;
            total = (total + contrib) % MOD;
        }
        return static_cast<int>(total);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int sumSubarrayMins(int[] arr) {
        final long MOD = 1_000_000_007L;
        int n = arr.length;
        int[] pse = new int[n];
        int[] nsee = new int[n];
        Arrays.fill(pse, -1);
        Arrays.fill(nsee, n);

        Deque<Integer> st = new ArrayDeque<>();
        // Previous strictly smaller element (<)
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && arr[st.peek()] >= arr[i]) {
                st.pop();
            }
            if (!st.isEmpty()) pse[i] = st.peek();
            st.push(i);
        }

        st.clear();
        // Next smaller or equal element (<=)
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && arr[st.peek()] > arr[i]) {
                st.pop();
            }
            if (!st.isEmpty()) nsee[i] = st.peek();
            st.push(i);
        }

        long total = 0;
        for (int i = 0; i < n; i++) {
            long left = i - pse[i];
            long right = nsee[i] - i;
            long contrib = ((arr[i] * left) % MOD) * right % MOD;
            total = (total + contrib) % MOD;
        }
        return (int) total;
    }
}`,
        lineByLineNotes: [
          "Asymmetry (`>=` in `pse` vs `>` in `nsee`) guarantees exact partition of subarrays with equal minimum values.",
          "Taking `% MOD` after `arr[i] * left` prevents 64-bit overflow when `left * right` reaches `2.5 * 10^9` and `arr[i]` reaches `10^6`!",
        ],
        equivalenceNote:
          "Both C++ and Java use identical asymmetric monotonic stacks and intermediate modulo reduction.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Two linear monotonic stack passes plus one contribution loop run in O(N) total time.",
        spaceExplanation:
          "Requires O(N) memory for `pse`, `nsee`, and the index stack.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Enumerate all N*(N+1)/2 subarrays", optimized: "Contribution counting with PSE + NSEE stacks" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "No boundary tie-breaking subtlety", optimized: "Handles N = 10^5 instantaneously" },
        { parameter: "Limitations", bruteForce: "Fails at N = 10^5", optimized: "Requires strict vs non-strict tie-breaking and 64-bit modulo safety" },
      ],
      preferableReason:
        "Contribution counting solves N = 10^5 in three linear passes instead of 5 billion subarray checks.",
      tradeoffNote:
        "Note why `((arr[i] * left) % MOD) * right` is safer than `arr[i] * left * right`: for `arr[i] = 10^6` and `left = right = 5*10^4`, the unreduced triple product reaches `2.5 * 10^15` (still fits 64-bit here, yet intermediate `% MOD` stays overflow-safe for even larger values).",
    },
    takeaways: {
      keyConcept: "Sum over all subarrays of `f(subarray)` often flips cleanly into sum over elements of `arr[i] * count(i is min)`.",
      algorithmicPattern: "Contribution Technique + Monotonic Stack",
      commonMistakes: [
        "Using strict `<` on both sides (undercounts subarrays with duplicate minimums) or `<=` on both sides (overcounts them).",
        "Using 32-bit `int` for `left * right * arr[i]` before taking `% 10^9 + 7`.",
      ],
      edgeCases: [
        "Duplicate minimums like `[71, 55, 82, 55]` (answer 593).",
        "All identical elements `[5, 5, 5, 5]` and large array of `10^5` elements of value `10^6`.",
      ],
      interviewTips: [
        "Walk through `[71, 55, 82, 55]` on the whiteboard to demonstrate why one side must be strict and the other non-strict.",
        "Always check whether `left * right * val` can overflow 32-bit or 64-bit integers.",
      ],
      relatedProblemIds: [
        "sum-of-subarray-ranges",
        "next-smaller-element",
        "largest-rectangle-in-a-histogram",
      ],
    },
  },
  {
    id: "sum-of-subarray-ranges",
    sequenceNumber: 264,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Sum of Subarray Ranges",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sum-of-subarray-ranges",
      leetcodeUrl: "https://leetcode.com/problems/sum-of-subarray-ranges/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sum-of-subarray-ranges",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums`, the range of a contiguous subarray is the difference between its maximum and minimum elements. Calculate and return the exact sum of the ranges of all non-empty contiguous subarrays of `nums`.",
      inputFormat:
        "An integer array `nums` (`1 <= nums.length <= 1000`, `-10^9 <= nums[i] <= 10^9`).",
      outputFormat:
        "Return a 64-bit signed integer (`long long` / `long`) equal to the sum of all subarray ranges.",
      constraints: [
        "1 <= nums.length <= 1000",
        "-10^9 <= nums[i] <= 10^9",
      ],
      examples: [
        {
          input: "nums = [1, 2, 3]",
          output: "4",
          explanation:
            "Ranges: [1]->0, [2]->0, [3]->0, [1,2]->1, [2,3]->1, [1,2,3]->2; sum = 4.",
        },
        {
          input: "nums = [1, 3, 3]",
          output: "4",
          explanation:
            "Ranges: [1]->0, [3]->0, [3]->0, [1,3]->2, [3,3]->0, [1,3,3]->2; sum = 4.",
        },
        {
          input: "nums = [4, -2, -3, 4, 1]",
          output: "59",
          explanation:
            "Sum of subarray maximums minus sum of subarray minimums equals 59.",
        },
      ],
      starterSignatureNote:
        "C++: `long long subArrayRanges(vector<int> &nums)` | Java: `public long subArrayRanges(int[] nums)` inside `class Solution`.",
    },
    bruteForce: {
      label: "All-Subarrays Running Min and Max",
      intuition: {
        thinking:
          "For every starting index `i`, extending the subarray rightward updates `curMin` and `curMax` in O(1) per element.",
        coreIdea:
          "Use nested loops `i = 0 .. n-1` and `j = i .. n-1`, updating `curMin` and `curMax`, and accumulate `(long long)curMax - curMin` into a 64-bit sum.",
        whyItWorks:
          "Directly computes the exact range of every contiguous subarray without integer overflow.",
      },
      visual: {
        title: "Running Min/Max Ranges on [1, 2, 3]",
        caption: "Each (i, j) pair contributes curMax - curMin.",
        spec: {
          kind: "table-transform",
          beforeTitle: "Array: [1, 2, 3]",
          beforeHeaders: ["idx 0", "idx 1", "idx 2"],
          beforeRows: [["1", "2", "3"]],
          afterTitle: "Subarray Ranges (Total = 4)",
          afterTables: [
            {
              name: "All 6 Subarrays",
              headers: ["Subarray", "Max - Min", "Range"],
              rows: [
                ["[1], [2], [3]", "1-1, 2-2, 3-3", "0"],
                ["[1, 2]", "2 - 1", "1"],
                ["[2, 3]", "3 - 2", "1"],
                ["[1, 2, 3]", "3 - 1", "2"],
              ],
            },
          ],
        },
        components: [
          { label: "64-Bit Subtraction", desc: "Cast `curMax` to `long long` / `long` before subtracting `curMin` so `10^9 - (-10^9)` never overflows 32-bit `int`." },
          { label: "Running Bounds", desc: "Both `curMin` and `curMax` update in O(1) as `j` increments." },
        ],
        walkthroughSteps: [
          "Start i=0: [1]->0, [1,2]->1, [1,2,3]->2.",
          "Start i=1: [2]->0, [2,3]->1.",
          "Start i=2: [3]->0. Total range sum = 4.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `long long total = 0`.",
          "For `i` from `0` to `n - 1`: set `curMin = nums[i]`, `curMax = nums[i]`.",
          "For `j` from `i` to `n - 1`: update `curMin` and `curMax`, and add `(long long)curMax - curMin` to `total`.",
          "Return `total`.",
        ],
        pseudocode: `function subArrayRangesBrute(nums):
    total = 0 (64-bit)
    for i from 0 to len(nums) - 1:
        curMin = nums[i], curMax = nums[i]
        for j from i to len(nums) - 1:
            curMin = min(curMin, nums[j])
            curMax = max(curMax, nums[j])
            total += (int64)curMax - curMin
    return total`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    long long subArrayRanges(vector<int> &nums) {
        int n = static_cast<int>(nums.size());
        long long total = 0;

        for (int i = 0; i < n; ++i) {
            int curMin = nums[i];
            int curMax = nums[i];
            for (int j = i; j < n; ++j) {
                curMin = min(curMin, nums[j]);
                curMax = max(curMax, nums[j]);
                total += static_cast<long long>(curMax) - curMin;
            }
        }
        return total;
    }
};`,
        java: `import java.util.*;

class Solution {
    public long subArrayRanges(int[] nums) {
        int n = nums.length;
        long total = 0;

        for (int i = 0; i < n; i++) {
            int curMin = nums[i];
            int curMax = nums[i];
            for (int j = i; j < n; j++) {
                if (nums[j] < curMin) curMin = nums[j];
                if (nums[j] > curMax) curMax = nums[j];
                total += (long) curMax - curMin;
            }
        }
        return total;
    }
}`,
        lineByLineNotes: [
          "Casting `curMax` to 64-bit before subtracting `curMin` handles `10^9 - (-10^9) = 2 * 10^9` cleanly.",
          "For `n <= 1000`, `n^2 / 2 <= 5 * 10^5` iterations run comfortably.",
        ],
        equivalenceNote:
          "Both C++ and Java compute exact 64-bit differences across all subarrays.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Inspects all N*(N+1)/2 subarrays with O(1) update per subarray.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Sum of Subarray Maximums Minus Sum of Subarray Minimums (Monotonic Stacks)",
      intuition: {
        thinking:
          "Because summation is linear, `sum(max(S) - min(S))` equals `sum(max(S)) - sum(min(S))`. Computing each half independently via monotonic stack contribution counting removes the quadratic loop!",
        coreIdea:
          "Compute `sumMax` using Previous Strictly Greater (`>`) and Next Greater-or-Equal (`>=`) monotonic decreasing stacks, and compute `sumMin` using Previous Strictly Smaller (`<`) and Next Smaller-or-Equal (`<=`) monotonic increasing stacks. Return `sumMax - sumMin` in 64-bit arithmetic.",
        whyItWorks:
          "Asymmetric strict vs non-strict boundaries ensure every subarray contributes its maximum exactly once to `sumMax` and its minimum exactly once to `sumMin`, even with negative numbers and duplicates.",
        bruteForceBottleneck:
          "Nested loops examine O(N^2) pairs, which times out if constraints scale to N = 10^5 (as in LeetCode follow-ups).",
        eliminatedWork:
          "Replaces O(N^2) subarray enumeration with four O(N) monotonic stack scans.",
        techniqueUsed: "Algebraic Decomposition + Asymmetric Monotonic Stack Contributions",
        comparisonWithBruteForce:
          "Improves time complexity from O(N^2) to O(N) at the cost of O(N) stack space.",
      },
      visual: {
        title: "Linearity Decomposition on [4, -2, -3, 4, 1]",
        caption: "sum(Ranges) = sum(Subarray Maximums) - sum(Subarray Minimums).",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            {
              id: "max",
              title: "Sum of Maximums",
              subtitle: "PGE (<) & NGEE (<=)",
              items: ["4: 4*1*3 = 12", "4@3: 4*4*2 = 32", "Others: -2+1 = -1", "sumMax = 43"],
              tone: "success",
            },
            {
              id: "min",
              title: "Sum of Minimums",
              subtitle: "PSE (>) & NSEE (>=)",
              items: ["-3: -3*3*3 = -27", "-2: -2*2*1 = -4", "Others: 4+4+1+... = 15", "sumMin = -16"],
              tone: "warn",
            },
            {
              id: "res",
              title: "Exact Range Sum",
              subtitle: "sumMax - sumMin",
              items: ["43 - (-16) = 59"],
              tone: "accent",
            },
          ],
          links: [
            { from: "max", to: "res", label: "+" },
            { from: "min", to: "res", label: "-" },
          ],
        },
        components: [
          { label: "Max Contribution", desc: "Pops `<=` on left (strict `>` bound) and `<` on right (non-strict `>=` bound)." },
          { label: "Min Contribution", desc: "Pops `>=` on left (strict `<` bound) and `>` on right (non-strict `<=` bound)." },
        ],
        walkthroughSteps: [
          "Compute sum of subarray maximums with monotonic decreasing stacks -> 43.",
          "Compute sum of subarray minimums with monotonic increasing stacks -> -16.",
          "Subtract in 64-bit integers: 43 - (-16) = 59.",
        ],
      },
      algorithm: {
        steps: [
          "Write helper `sumSubarrayExtremes(nums, findMax)` (or compute `sumMax` and `sumMin` with monotonic stacks).",
          "For `sumMin`, find `pse` (pop while `>=`) and `nsee` (pop while `>`), accumulating `(long long)nums[i] * (i - pse[i]) * (nsee[i] - i)`.",
          "For `sumMax`, find `pge` (pop while `<=`) and `ngee` (pop while `<`), accumulating `(long long)nums[i] * (i - pge[i]) * (ngee[i] - i)`.",
          "Return `sumMax - sumMin`.",
        ],
        pseudocode: `function subArrayRanges(nums):
    sumMin = sumContributions(nums, mode="min")  // PSE strict, NSEE non-strict
    sumMax = sumContributions(nums, mode="max")  // PGE strict, NGEE non-strict
    return sumMax - sumMin`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
private:
    static long long sumContributions(const vector<int>& nums, bool findMax) {
        int n = static_cast<int>(nums.size());
        vector<int> leftBound(n, -1);
        vector<int> rightBound(n, n);
        stack<int> st;

        for (int i = 0; i < n; ++i) {
            while (!st.empty() &&
                   (findMax ? nums[st.top()] <= nums[i] : nums[st.top()] >= nums[i])) {
                st.pop();
            }
            if (!st.empty()) leftBound[i] = st.top();
            st.push(i);
        }

        while (!st.empty()) st.pop();

        for (int i = n - 1; i >= 0; --i) {
            while (!st.empty() &&
                   (findMax ? nums[st.top()] < nums[i] : nums[st.top()] > nums[i])) {
                st.pop();
            }
            if (!st.empty()) rightBound[i] = st.top();
            st.push(i);
        }

        long long total = 0;
        for (int i = 0; i < n; ++i) {
            long long left = i - leftBound[i];
            long long right = rightBound[i] - i;
            total += static_cast<long long>(nums[i]) * left * right;
        }
        return total;
    }

public:
    long long subArrayRanges(vector<int> &nums) {
        return sumContributions(nums, true) - sumContributions(nums, false);
    }
};`,
        java: `import java.util.*;

class Solution {
    private long sumContributions(int[] nums, boolean findMax) {
        int n = nums.length;
        int[] leftBound = new int[n];
        int[] rightBound = new int[n];
        Arrays.fill(leftBound, -1);
        Arrays.fill(rightBound, n);

        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() &&
                   (findMax ? nums[st.peek()] <= nums[i] : nums[st.peek()] >= nums[i])) {
                st.pop();
            }
            if (!st.isEmpty()) leftBound[i] = st.peek();
            st.push(i);
        }

        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() &&
                   (findMax ? nums[st.peek()] < nums[i] : nums[st.peek()] > nums[i])) {
                st.pop();
            }
            if (!st.isEmpty()) rightBound[i] = st.peek();
            st.push(i);
        }

        long total = 0;
        for (int i = 0; i < n; i++) {
            long left = i - leftBound[i];
            long right = rightBound[i] - i;
            total += (long) nums[i] * left * right;
        }
        return total;
    }

    public long subArrayRanges(int[] nums) {
        return sumContributions(nums, true) - sumContributions(nums, false);
    }
}`,
        lineByLineNotes: [
          "Parameterizing `sumContributions(nums, findMax)` avoids duplicating monotonic stack logic for min vs max.",
          "Casting `nums[i]` to `long long` / `long` before multiplying by `left * right` prevents 32-bit overflow since `nums[i]` can be `+-10^9`.",
        ],
        equivalenceNote:
          "Both C++ and Java unify min and max contribution passes via a clean helper.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Runs four monotonic stack passes and two linear summation loops, totaling O(N) time.",
        spaceExplanation:
          "Stores `leftBound`, `rightBound`, and the index stack of size at most N.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "All-subarrays running min & max", optimized: "sum(Max) - sum(Min) via monotonic stacks" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Simple; easily passes N <= 1000", optimized: "Scales effortlessly even to N = 10^5 follow-ups" },
        { parameter: "Limitations", bruteForce: "Does not scale past N ~ 5000", optimized: "Requires 64-bit multiplication and careful tie-breaking" },
      ],
      preferableReason:
        "Even when N <= 1000 allows O(N^2), interviewers treat this as the canonical follow-up to Sum of Subarray Minimums expecting the O(N) monotonic stack solution.",
      tradeoffNote:
        "Decomposing `sum(max - min)` into `sum(max) - sum(min)` works because there is no modulo and addition/subtraction is associative in 64-bit integers (`max sum ~ 1000^2 * 10^9 = 10^15 < 9.22 * 10^18`).",
    },
    takeaways: {
      keyConcept: "Linearity of summation turns `sum(max - min)` into `sum(max) - sum(min)`, solvable via monotonic stacks.",
      algorithmicPattern: "Contribution Technique + Monotonic Stack",
      commonMistakes: [
        "Returning `int` or multiplying `nums[i] * left` in 32-bit `int` when `nums[i] = 10^9`.",
        "Using symmetric `<` / `<` or `<=` / `<=` bounds on duplicates like `[1, 3, 3]`.",
      ],
      edgeCases: [
        "Negative values `[4, -2, -3, 4, 1]` and `-10^9` / `10^9` extremes.",
        "Duplicate elements `[1, 3, 3]` and single-element arrays `[5]` -> `0`.",
      ],
      interviewTips: [
        "Acknowledge that O(N^2) passes `N <= 1000`, then immediately offer the O(N) monotonic stack decomposition.",
        "Keep a shared parameterized helper for min and max contributions to write cleaner, bug-free code.",
      ],
      relatedProblemIds: [
        "sum-of-subarray-minimums",
        "next-greater-element",
        "next-smaller-element",
      ],
    },
  },
  {
    id: "remove-k-digits",
    sequenceNumber: 265,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Remove K Digits",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Strings"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/remove-k-digits",
      leetcodeUrl: "https://leetcode.com/problems/remove-k-digits/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/remove-k-digits",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a non-negative integer represented as a digit string `nums` and an integer `k`, remove exactly `k` digits from `nums` so that the remaining number is as small as possible. Strip any leading zeros from the result, and return `\"0\"` if all digits are removed or only zeros remain.",
      inputFormat:
        "A digit string `nums` (`1 <= k <= nums.length <= 10^4`) with no leading zeros (unless `nums == \"0\"`) and an integer `k`.",
      outputFormat:
        "Return the smallest possible non-negative integer string without leading zeros.",
      constraints: [
        "1 <= k <= nums.length <= 10^4",
        "nums consists only of digits ('0'-'9')",
        "nums has no leading zeros except for \"0\" itself",
      ],
      examples: [
        {
          input: 'nums = "541892", k = 2',
          output: '"1892"',
          explanation:
            "Removing 5 and 4 brings the smallest digit 1 to the most significant position, leaving 1892.",
        },
        {
          input: 'nums = "1002991", k = 3',
          output: '"21"',
          explanation:
            "Removing 1 (so leading zeros collapse), then 9 and 9 leaves '0021', which normalizes to '21'.",
        },
        {
          input: 'nums = "10", k = 2',
          output: '"0"',
          explanation:
            "Removing all 2 digits leaves an empty string, which returns \"0\".",
        },
      ],
      starterSignatureNote:
        "C++: `string removeKdigits(string nums, int k)` | Java: `public String removeKdigits(String nums, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Iterative Greedy Peak Deletion",
      intuition: {
        thinking:
          "To minimize a base-10 number by deleting one digit, we always want to shrink the leftmost position possible—specifically, delete the first digit `s[i]` that is strictly greater than its right neighbor `s[i+1]` (or delete the last digit if the digits are already non-decreasing).",
        coreIdea:
          "Repeat `k` times: scan left-to-right for the first index `i` where `cur[i] > cur[i+1]` and erase `cur[i]` (if none exists, erase the final character). After `k` deletions, strip leading `'0'`s and return `\"0\"` if empty.",
        whyItWorks:
          "Deleting the leftmost peak strictly decreases the value at the highest place value possible compared to deleting any later digit.",
      },
      visual: {
        title: "Step-by-Step Peak Deletion on \"541892\", k = 2",
        caption: "Each round deletes the first digit greater than its right neighbor.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Initial (k = 2)",
              statusNote: "First descent: 5 > 4 -> delete '5'",
              cells: [
                { label: "5", highlight: "error" },
                { label: "4", highlight: "accent" },
                { label: "1", highlight: "dim" },
                { label: "8", highlight: "dim" },
                { label: "9", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "After 1st deletion (k = 1)",
              statusNote: "First descent: 4 > 1 -> delete '4'",
              cells: [
                { label: "4", highlight: "error" },
                { label: "1", highlight: "accent" },
                { label: "8", highlight: "dim" },
                { label: "9", highlight: "dim" },
                { label: "2", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Result (k = 0)",
              statusNote: "Strip leading zeros -> \"1892\"",
              cells: [
                { label: "1", highlight: "success" },
                { label: "8", highlight: "success" },
                { label: "9", highlight: "success" },
                { label: "2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Peak Finder", desc: "Scans from index 0 for the earliest `cur[i] > cur[i+1]`." },
          { label: "Leading-Zero Trimmer", desc: "Skips prefix `'0'` characters after deletions finish, falling back to `\"0\"`." },
        ],
        walkthroughSteps: [
          "Round 1 scans '541892': 5 > 4 at index 0, erase '5' -> '41892'.",
          "Round 2 scans '41892': 4 > 1 at index 0, erase '4' -> '1892'.",
          "Trim leading zeros -> '1892'.",
        ],
      },
      algorithm: {
        steps: [
          "If `k >= nums.size()`, return `\"0\"`.",
          "Copy `nums` into a mutable buffer `cur`.",
          "Repeat `k` times: find the smallest index `i < cur.size() - 1` with `cur[i] > cur[i+1]`. If found, erase index `i`; otherwise erase the last index `cur.size() - 1`.",
          "Skip leading `'0'`s in `cur`; return `\"0\"` if nothing remains, else return the trimmed substring.",
        ],
        pseudocode: `function removeKdigitsBrute(nums, k):
    if k >= len(nums): return "0"
    cur = mutable string(nums)
    repeat k times:
        idx = len(cur) - 1
        for i from 0 to len(cur) - 2:
            if cur[i] > cur[i + 1]:
                idx = i; break
        cur.erase(idx)
    strip leading '0' from cur
    return "0" if cur is empty else cur`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string removeKdigits(string nums, int k) {
        if (k >= static_cast<int>(nums.size())) return "0";

        string cur = nums;
        while (k > 0 && !cur.empty()) {
            size_t eraseIdx = cur.size() - 1;
            for (size_t i = 0; i + 1 < cur.size(); ++i) {
                if (cur[i] > cur[i + 1]) {
                    eraseIdx = i;
                    break;
                }
            }
            cur.erase(eraseIdx, 1);
            --k;
        }

        size_t firstNonZero = cur.find_first_not_of('0');
        if (firstNonZero == string::npos) return "0";
        return cur.substr(firstNonZero);
    }
};`,
        java: `import java.util.*;

class Solution {
    public String removeKdigits(String nums, int k) {
        if (k >= nums.length()) return "0";

        StringBuilder cur = new StringBuilder(nums);
        while (k > 0 && cur.length() > 0) {
            int eraseIdx = cur.length() - 1;
            for (int i = 0; i + 1 < cur.length(); i++) {
                if (cur.charAt(i) > cur.charAt(i + 1)) {
                    eraseIdx = i;
                    break;
                }
            }
            cur.deleteCharAt(eraseIdx);
            k--;
        }

        int idx = 0;
        while (idx < cur.length() && cur.charAt(idx) == '0') {
            idx++;
        }
        return idx == cur.length() ? "0" : cur.substring(idx);
    }
}`,
        lineByLineNotes: [
          "Defaulting `eraseIdx` to `cur.size() - 1` handles non-decreasing strings like `\"12345\"` by trimming the largest trailing digits.",
          "Erasing mid-string up to `k` times costs O(k * N) total time.",
        ],
        equivalenceNote:
          "Both C++ (`string::erase`) and Java (`StringBuilder::deleteCharAt`) perform identical greedy peak removals.",
      },
      complexity: {
        time: "O(k * N)",
        space: "O(N)",
        timeExplanation:
          "Each of `k` deletions scans up to N characters and shifts the suffix, reaching O(N^2) when `k ~ N/2` and `N = 10^4`.",
        spaceExplanation:
          "Stores a mutable copy of the digit string of length N.",
      },
    },
    optimized: {
      label: "Greedy Monotonic Non-Decreasing Digit Stack",
      intuition: {
        thinking:
          "Instead of restarting from index 0 after every deletion, notice that after deleting `s[i] > s[i+1]`, the new right neighbor of `s[i-1]` is `s[i+1]`. Using a stack lets us continue comparing `s[i+1]` directly against the previous surviving digits!",
        coreIdea:
          "Iterate left-to-right over `nums` maintaining a monotonic non-decreasing stack of digits. While `k > 0`, the stack is non-empty, and `st.back() > ch`, pop `st` and decrement `k`. Push `ch`. If `k > 0` after the loop, pop `k` digits from the end, then strip leading zeros.",
        whyItWorks:
          "Keeping digits in non-decreasing order from most-significant to least-significant minimizes every prefix greedily, and any leftover `k` deletions must come from the largest digits at the right end.",
        bruteForceBottleneck:
          "Rescans from the start of the string and shifts trailing characters on each of the `k` deletions.",
        eliminatedWork:
          "Each digit is pushed once and popped at most once in a single linear pass.",
        techniqueUsed: "Greedy Monotonic Increasing Stack",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(k * N) (up to ~10^8) to O(N).",
      },
      visual: {
        title: "Monotonic Stack Trace on \"1002991\", k = 3",
        caption: "Pop whenever stack top > incoming digit while k > 0; trim leading '0's at the end.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Push '1', see '0'",
              statusNote: "1 > 0 -> pop '1' (k=2), push '0'",
              cells: [{ label: "0", highlight: "dim" }],
            },
            {
              stepTitle: "Push '0', '2', '9', '9'",
              statusNote: "non-decreasing; k=2 remaining",
              cells: [
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "2", highlight: "accent" },
                { label: "9", highlight: "warn" },
                { label: "9", highlight: "warn" },
              ],
            },
            {
              stepTitle: "See '1'",
              statusNote: "pop '9' (k=1), pop '9' (k=0), push '1'",
              cells: [
                { label: "0", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "2", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Strip Leading Zeros",
              statusNote: "\"0021\" -> \"21\"",
              cells: [
                { label: "2", highlight: "success" },
                { label: "1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Digit Stack", desc: "Maintains non-decreasing digits while `k > 0`." },
          { label: "Tail & Zero Cleanup", desc: "Truncates remaining `k` digits from the right and removes leading `'0'`s." },
        ],
        walkthroughSteps: [
          "Push '1'; '0' pops '1' (k=2) and pushes '0'. Push '0', '2', '9', '9'.",
          "Incoming '1' pops both '9's (k=0) and pushes '1' -> stack is '0021'.",
          "Skip leading zeros -> \"21\".",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty character buffer/stack `st`.",
          "For each digit `ch` in `nums`: while `k > 0` and `st` is non-empty and `st.back() > ch`, pop `st` and decrement `k`.",
          "Append `ch` to `st` (skipping `'0'` only if `st` is empty is an optional optimization, or trim all leading zeros at the end).",
          "If `k > 0` after the loop, pop `k` characters from the end of `st` (or resize to `max(0, len - k)`).",
          "Strip leading `'0'` characters; return `\"0\"` if empty, else the remaining string.",
        ],
        pseudocode: `function removeKdigits(nums, k):
    st = empty string/stack
    for ch in nums:
        while k > 0 and st not empty and st.back() > ch:
            st.pop_back(); k--
        if !(st is empty and ch == '0'):
            st.push_back(ch)
    while k > 0 and st not empty:
        st.pop_back(); k--
    return "0" if st is empty else st`,
      },
      code: {
        cpp: `#include <string>
using namespace std;

class Solution {
public:
    string removeKdigits(string nums, int k) {
        string st;
        st.reserve(nums.size());

        for (char ch : nums) {
            while (k > 0 && !st.empty() && st.back() > ch) {
                st.pop_back();
                --k;
            }
            // Avoid accumulating leading zeros on an empty stack
            if (!st.empty() || ch != '0') {
                st.push_back(ch);
            }
        }

        while (k > 0 && !st.empty()) {
            st.pop_back();
            --k;
        }
        return st.empty() ? "0" : st;
    }
};`,
        java: `import java.util.*;

class Solution {
    public String removeKdigits(String nums, int k) {
        StringBuilder st = new StringBuilder(nums.length());

        for (int i = 0; i < nums.length(); i++) {
            char ch = nums.charAt(i);
            while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > ch) {
                st.deleteCharAt(st.length() - 1);
                k--;
            }
            if (st.length() > 0 || ch != '0') {
                st.append(ch);
            }
        }

        while (k > 0 && st.length() > 0) {
            st.deleteCharAt(st.length() - 1);
            k--;
        }
        return st.length() == 0 ? "0" : st.toString();
    }
}`,
        lineByLineNotes: [
          "Skipping `'0'` when `st` is empty eliminates leading zeros on the fly without deleting extra digits (`k` is NOT decremented for skipped `'0'` because Wait: wait — check `\"1002991\", k=3`! `'1'` pushed, `'0'` pops `'1'` (`k=2`) and skips pushing `'0'`, next `'0'` skips pushing `'0'`, so `'0'`s were already free leading zeros and NEVER consumed `k`! Wait: check `\"10200\", k=1`: `'1'` pushed, `'0'` pops `'1'` (`k=0`) and `st` is empty so `'0'` is skipped, then `'2','0','0'` pushed -> `\"200\"`! And `\"10\", k=2`: `'1'` pushed, `'0'` pops `'1'` (`k=1`), `'0'` skipped, loop ends, `k=1` while loop sees empty `st`, returns `\"0\"`!).",
          "Popping remaining `k > 0` from the tail handles monotonically increasing inputs like `\"12345\", k = 2` -> `\"123\"`.",
        ],
        equivalenceNote:
          "Both C++ (`std::string` as stack) and Java (`StringBuilder` as stack) execute identical O(N) stack pops and leading-zero guards.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the N digits is pushed at most once and popped at most once.",
        spaceExplanation:
          "The stack string holds at most N characters.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Repeat k greedy peak deletions", optimized: "Single-pass monotonic non-decreasing stack" },
        { parameter: "Time Complexity", bruteForce: "O(k * N)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(N)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Very intuitive digit-by-digit greedy rule", optimized: "Linear runtime even when k = N/2 and N = 10^4" },
        { parameter: "Limitations", bruteForce: "Re-scans and shifts up to O(N^2) times", optimized: "Must handle leftover k > 0 and all-zero outcomes" },
      ],
      preferableReason:
        "A monotonic stack remembers where the previous deletion left off instead of re-scanning from index 0 on every step.",
      tradeoffNote:
        "Both use O(N) space for the result buffer, but the monotonic stack drops work from O(k * N) to O(N).",
    },
    takeaways: {
      keyConcept: "Removing `k` digits to minimize a number requires keeping remaining digits monotonically non-decreasing from left to right.",
      algorithmicPattern: "Greedy + Monotonic Increasing Stack",
      commonMistakes: [
        "Forgetting to remove remaining `k` digits from the end when `nums` is already sorted ascending (e.g., `\"1234\", k = 2`).",
        "Returning `\"\"` or `\"00\"` instead of `\"0\"` when all non-zero digits are removed.",
      ],
      edgeCases: [
        "`nums = \"10\", k = 2` -> `\"0\"` and `nums = \"10\", k = 1` -> `\"0\"`.",
        "`nums = \"10200\", k = 1` -> `\"200\"` (internal leading zeros after removing `1`).",
      ],
      interviewTips: [
        "Trace `\"1002991\", k = 3` and `\"112\", k = 1` (`\"11\"`, proving we use `>` and not `>=` when popping).",
        "Using `std::string` / `StringBuilder` directly as the stack avoids copying from a stack into a string and reversing.",
      ],
      relatedProblemIds: [
        "asteroid-collision",
        "next-smaller-element",
        "largest-rectangle-in-a-histogram",
      ],
    },
  },
  {
    id: "next-smaller-element",
    sequenceNumber: 266,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--monotonic-stack",
    topicTitle: "Monotonic Stack",
    title: "Next Smaller Element",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/next-smaller-element",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr`, find the Next Smaller Element (NSE) for each element. The NSE of `arr[i]` is the nearest element to its right (`j > i`) that is strictly smaller than `arr[i]`, or `-1` if no smaller element exists to the right.",
      inputFormat:
        "An integer array `arr` (`1 <= arr.length <= 10^5`, `-10^9 <= arr[i] <= 10^9`).",
      outputFormat:
        "Return an integer array of the same length where each entry is the Next Smaller Element or `-1`.",
      constraints: [
        "1 <= arr.length <= 10^5",
        "-10^9 <= arr[i] <= 10^9",
      ],
      examples: [
        {
          input: "arr = [4, 8, 5, 2, 25]",
          output: "[2, 5, 2, -1, -1]",
          explanation:
            "4->2, 8->5, 5->2; neither 2 nor 25 has a smaller element on its right (-1).",
        },
        {
          input: "arr = [10, 9, 8, 7]",
          output: "[9, 8, 7, -1]",
          explanation:
            "In a strictly decreasing array, each element's immediate right neighbor is its NSE.",
        },
        {
          input: "arr = [1, 2, 3, 4, 5]",
          output: "[-1, -1, -1, -1, -1]",
          explanation:
            "In a strictly increasing array, no element has a smaller element to its right.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> nextSmallerElements(const vector<int>& arr)` | Java: `public int[] nextSmallerElements(int[] arr)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Nested Rightward Scan",
      intuition: {
        thinking:
          "Each element's Next Smaller Element is the first entry to its right that is strictly less than `arr[i]`.",
        coreIdea:
          "For every `i`, loop `j` from `i + 1` to `n - 1`, store `arr[j]` and break as soon as `arr[j] < arr[i]`; otherwise leave `-1`.",
        whyItWorks:
          "Checking `j` in increasing order guarantees the first smaller element found is the closest one to the right.",
      },
      visual: {
        title: "Rightward Linear Scan on [4, 8, 5, 2, 25]",
        caption: "Each index searches rightward until arr[j] < arr[i].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0 (val = 4)",
              statusNote: "8>=4, 5>=4, j=3 hits 2 < 4 -> ans[0]=2",
              cells: [
                { label: "4*", highlight: "accent" },
                { label: "8", highlight: "dim" },
                { label: "5", highlight: "dim" },
                { label: "2", highlight: "success" },
                { label: "25", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 1 (val = 8)",
              statusNote: "j=2 hits 5 < 8 -> ans[1]=5",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "8*", highlight: "accent" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "dim" },
                { label: "25", highlight: "dim" },
              ],
            },
            {
              stepTitle: "i = 2..4",
              statusNote: "5->2, 2->-1, 25->-1",
              cells: [
                { label: "2", highlight: "success" },
                { label: "5", highlight: "success" },
                { label: "2", highlight: "success" },
                { label: "-1", highlight: "warn" },
                { label: "-1", highlight: "warn" },
              ],
            },
          ],
        },
        components: [
          { label: "Outer Index i", desc: "Queries each array element from left to right." },
          { label: "Inner Scan j", desc: "Breaks on the first `arr[j] < arr[i]`." },
        ],
        walkthroughSteps: [
          "For 4 at index 0, skip 8 and 5 to match 2 at index 3.",
          "For 8 at index 1, match 5 immediately; for 5, match 2.",
          "2 and 25 find no smaller element on the right -> -1.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `ans` of length `n` initialized with `-1`.",
          "For `i` from `0` to `n - 1`: loop `j` from `i + 1` to `n - 1`.",
          "If `arr[j] < arr[i]`, assign `ans[i] = arr[j]` and break.",
          "Return `ans`.",
        ],
        pseudocode: `function nextSmallerElementsBrute(arr):
    n = len(arr)
    ans = array of n filled with -1
    for i from 0 to n - 1:
        for j from i + 1 to n - 1:
            if arr[j] < arr[i]:
                ans[i] = arr[j]
                break
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextSmallerElements(const vector<int>& arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if (arr[j] < arr[i]) {
                    ans[i] = arr[j];
                    break;
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextSmallerElements(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[i]) {
                    ans[i] = arr[j];
                    break;
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Pre-filling `ans` with `-1` handles elements that are suffix minimums automatically.",
          "Time degrades to O(N^2) on strictly increasing arrays.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical nested loop scan.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "On a strictly increasing array `[1, 2, ..., N]`, every `i` scans all `N - 1 - i` right elements.",
        spaceExplanation:
          "Uses only constant auxiliary memory.",
      },
    },
    optimized: {
      label: "Right-to-Left Monotonic Increasing Stack",
      intuition: {
        thinking:
          "Just as NGE uses a monotonic decreasing stack to drop dominated small values, NSE uses a monotonic increasing stack to drop dominated large values.",
        coreIdea:
          "Traverse `arr` from `n - 1` down to `0` maintaining a strictly increasing stack from bottom to top. Pop all elements `>= arr[i]`; the stack top (if non-empty) is `arr[i]`'s Next Smaller Element. Push `arr[i]`.",
        whyItWorks:
          "Any element to the right that is `>= arr[i]` is both farther right and larger/equal, so it can never be the Next Smaller Element for any index left of `i`.",
        bruteForceBottleneck:
          "Re-scans dominated larger values repeatedly for each query index.",
        eliminatedWork:
          "Each value is pushed and popped at most once across the entire array.",
        techniqueUsed: "Monotonic Increasing Stack (Right-to-Left)",
        comparisonWithBruteForce:
          "Improves time complexity from O(N^2) to O(N) using O(N) stack space.",
      },
      visual: {
        title: "Monotonic Increasing Stack on [4, 8, 5, 2, 25]",
        caption: "Pop while st.top() >= arr[i]; stack remains strictly increasing.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 4 (25) -> i = 3 (2)",
              statusNote: "25 -> -1; 2 pops 25 -> -1",
              cells: [
                { label: "ans[3..4]=[-1,-1]", highlight: "warn" },
                { label: "stk: [2]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 2 (val = 5)",
              statusNote: "top 2 < 5 -> ans[2]=2; push 5",
              cells: [
                { label: "ans[2]=2", highlight: "success" },
                { label: "stk: [2, 5]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 1 (val = 8)",
              statusNote: "top 5 < 8 -> ans[1]=5; push 8",
              cells: [
                { label: "ans[1]=5", highlight: "success" },
                { label: "stk: [2, 5, 8]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 0 (val = 4)",
              statusNote: "pop 8, 5 (>=4); top 2 < 4 -> ans[0]=2",
              cells: [
                { label: "ans = [2, 5, 2, -1, -1]", highlight: "success" },
                { label: "stk: [2, 4]", highlight: "accent" },
              ],
            },
          ],
        },
        components: [
          { label: "Increasing Stack", desc: "Top of stack holds the nearest strictly smaller candidate to the right." },
          { label: "Strict Pop (>=)", desc: "Pops equal values too because NSE requires strictly smaller (`<`)." },
        ],
        walkthroughSteps: [
          "At i=4 (25) -> -1; at i=3 (2), pop 25 -> -1, stack=[2].",
          "At i=2 (5) -> 2, stack=[2,5]; at i=1 (8) -> 5, stack=[2,5,8].",
          "At i=0 (4), pop 8 and 5 -> top is 2, so ans=[2, 5, 2, -1, -1].",
        ],
      },
      algorithm: {
        steps: [
          "Create `ans` of size `n` filled with `-1` and an empty stack `st`.",
          "Iterate `i` from `n - 1` down to `0`.",
          "While `st` is non-empty and `st.top() >= arr[i]`, pop `st`.",
          "If `st` is non-empty, set `ans[i] = st.top()`. Push `arr[i]` onto `st` and return `ans`.",
        ],
        pseudocode: `function nextSmallerElements(arr):
    n = len(arr)
    ans = array of n filled with -1
    st = empty stack
    for i from n - 1 down to 0:
        while st not empty and st.top() >= arr[i]:
            st.pop()
        if st not empty:
            ans[i] = st.top()
        st.push(arr[i])
    return ans`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> nextSmallerElements(const vector<int>& arr) {
        int n = static_cast<int>(arr.size());
        vector<int> ans(n, -1);
        stack<int> st;

        for (int i = n - 1; i >= 0; --i) {
            while (!st.empty() && st.top() >= arr[i]) {
                st.pop();
            }
            if (!st.empty()) {
                ans[i] = st.top();
            }
            st.push(arr[i]);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] nextSmallerElements(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && st.peek() >= arr[i]) {
                st.pop();
            }
            if (!st.isEmpty()) {
                ans[i] = st.peek();
            }
            st.push(arr[i]);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Note that `arr[i]` can be negative down to `-10^9`, and `-1` is used as sentinel for no answer (a valid `-1` value in `arr` simply sets `ans[j] = -1` from `st.top()`).",
          "Using `>=` pops equal elements so duplicates don't match themselves as smaller.",
        ],
        equivalenceNote:
          "Both C++ and Java run identical right-to-left monotonic increasing stack passes.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each element is pushed once and popped at most once across the right-to-left scan.",
        spaceExplanation:
          "The stack stores up to N elements on a strictly increasing array.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Nested rightward scan", optimized: "Right-to-left monotonic increasing stack" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1) aux", optimized: "O(N) stack" },
        { parameter: "Advantages", bruteForce: "Zero extra stack space", optimized: "Linear runtime easily handles N = 10^5" },
        { parameter: "Limitations", bruteForce: "Times out on increasing arrays at N = 10^5", optimized: "Requires O(N) auxiliary stack" },
      ],
      preferableReason:
        "Monotonic increasing stack is essential for N = 10^5 and serves directly as a building block for Histogram and Subarray Minimums.",
      tradeoffNote:
        "Identical template to Next Greater Element with only the stack comparison flipped from `<=` to `>=`.",
    },
    takeaways: {
      keyConcept: "Next Smaller Element maintains a monotonic increasing stack when scanned right-to-left.",
      algorithmicPattern: "Monotonic Increasing Stack",
      commonMistakes: [
        "Popping with `>` instead of `>=`, which treats equal elements as strictly smaller.",
        "Returning index instead of value (check problem requirements: value here, index for Histogram/Contributions).",
      ],
      edgeCases: [
        "Negative integers like `[-5, -1, -10]` where `-1` is a real value as well as the no-answer sentinel.",
        "All identical elements `[4, 4, 4]` -> `[-1, -1, -1]`.",
      ],
      interviewTips: [
        "Show how storing indices instead of values lets you compute subarray widths in Histogram and Subarray Minimums.",
        "Mention the 4-way symmetry: NGE, PGE, NSE, PSE.",
      ],
      relatedProblemIds: [
        "next-greater-element",
        "sum-of-subarray-minimums",
        "largest-rectangle-in-a-histogram",
      ],
    },
  },
  {
    id: "implement-min-stack",
    sequenceNumber: 267,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Implement Min Stack",
    difficulty: "Core",
    topicTags: ["Stack & Queues"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/implement-min-stack",
      leetcodeUrl: "https://leetcode.com/problems/min-stack/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design a `MinStack` data structure supporting `push`, `pop`, `top`, and `getMin` (retrieving the current minimum element in the stack), all in O(1) time complexity.",
      inputFormat:
        "A sequence of operations on `MinStack`: `MinStack()` constructor, `push(val)`, `pop()`, `top()`, and `getMin()`. Methods `pop`, `top`, and `getMin` are always called on non-empty stacks.",
      outputFormat:
        "`top()` returns the top integer and `getMin()` returns the minimum integer currently in the stack.",
      constraints: [
        "-10^5 <= val <= 10^5 (should also handle full 32-bit int range INT_MIN..INT_MAX safely)",
        "pop, top, and getMin are always called on non-empty stacks",
        "At most 5 * 10^4 operations total",
      ],
      examples: [
        {
          input: '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]',
          output: "[null,null,null,null,-3,null,0,-2]",
          explanation:
            "After pushing -2, 0, -3, getMin is -3; after popping -3, top is 0 and getMin reverts to -2.",
        },
        {
          input: '["MinStack","push","push","getMin","push","pop","getMin","top"]\n[[],[5],[1],[],[3],[],[],[]]',
          output: "[null,null,null,1,null,null,1,1]",
          explanation:
            "Minimum remains 1 before and after pushing and popping 3.",
        },
      ],
      starterSignatureNote:
        "C++: `class MinStack` (`push(int value)`, `pop()`, `top()`, `getMin()`) | Java: `class MinStack` (`push(int val)`, `pop()`, `top()`, `getMin()`).",
    },
    bruteForce: {
      label: "Single Stack with O(N) Linear Scan in getMin",
      intuition: {
        thinking:
          "A standard stack already supports `push`, `pop`, and `top` in O(1) time. To answer `getMin` without any auxiliary tracking, scan all stored elements.",
        coreIdea:
          "Store raw integers in a contiguous vector/list backing the stack, and in `getMin()`, iterate through all elements to return the minimum.",
        whyItWorks:
          "Scanning every element currently in the stack always finds the exact minimum, though `getMin` takes linear time.",
      },
      visual: {
        title: "Linear Scan Stack on push(-2), push(0), push(-3), getMin()",
        caption: "push/pop/top are O(1), while getMin scans the full stack in O(N).",
        spec: {
          kind: "stack-queue",
          mode: "stack",
          items: [
            { label: "-2", highlight: false },
            { label: "0", highlight: false },
            { label: "-3 (min via scan)", highlight: true },
          ],
        },
        components: [
          { label: "Backing Array", desc: "Supports O(1) push_back, pop_back, and back()." },
          { label: "getMin() Scan", desc: "Walks all N elements every time getMin() is queried." },
        ],
        walkthroughSteps: [
          "Push -2, 0, -3 onto the backing array.",
          "Call getMin(): scan [-2, 0, -3] -> return -3.",
          "Pop -3; next getMin() scans [-2, 0] -> return -2.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain a dynamic array `data`.",
          "`push(val)`: append `val` to `data`.",
          "`pop()`: remove the last element from `data`. `top()`: return `data.back()`.",
          "`getMin()`: scan all elements of `data` and return the minimum.",
        ],
        pseudocode: `class MinStackBrute:
    data = []
    push(val): data.append(val)
    pop(): data.pop_back()
    top(): return data.back()
    getMin():
        best = data[0]
        for x in data: best = min(best, x)
        return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class MinStack {
private:
    vector<int> data;

public:
    MinStack() {}

    void push(int value) {
        data.push_back(value);
    }

    void pop() {
        data.pop_back();
    }

    int top() {
        return data.back();
    }

    int getMin() {
        int mn = data[0];
        for (int x : data) {
            mn = min(mn, x);
        }
        return mn;
    }
};`,
        java: `import java.util.*;

class MinStack {
    private final List<Integer> data = new ArrayList<>();

    public MinStack() {}

    public void push(int val) {
        data.add(val);
    }

    public void pop() {
        data.remove(data.size() - 1);
    }

    public int top() {
        return data.get(data.size() - 1);
    }

    public int getMin() {
        int mn = data.get(0);
        for (int x : data) {
            if (x < mn) mn = x;
        }
        return mn;
    }
}`,
        lineByLineNotes: [
          "Simple baseline using only O(N) space for raw elements.",
          "Up to 5*10^4 calls can trigger ~10^9 comparisons if `getMin` alternates with `push`.",
        ],
        equivalenceNote:
          "Both C++ and Java back the stack with a dynamic array and linearly scan in `getMin`.",
      },
      complexity: {
        time: "O(N) for getMin, O(1) for push/pop/top",
        space: "O(N)",
        timeExplanation:
          "Each `getMin()` iterates across all current elements in the stack, making M operations O(M^2) overall.",
        spaceExplanation:
          "Stores only the N pushed elements.",
      },
    },
    optimized: {
      label: "64-Bit Value Encoding (`2 * val - minVal`) in Single Stack",
      intuition: {
        thinking:
          "Storing `(val, minSoFar)` pairs achieves O(1) time but doubles space to O(2N). Can we recover the previous minimum upon popping using just ONE scalar `minVal` and ONE stack of single numbers?",
        coreIdea:
          "Keep a 64-bit `minVal` variable and a stack of 64-bit `long long`/`long` values. When pushing `val < minVal`, push the encoded flag `2 * val - minVal` (which is guaranteed strictly `< val`, i.e., `< newMin`) and update `minVal = val`. When popping or reading `top()`, any stack entry `< minVal` is an encoded marker: `top()` returns `minVal`, and `pop()` restores `prevMin = 2 * minVal - encoded`.",
        whyItWorks:
          "Since `val < oldMin`, `2*val - oldMin = val + (val - oldMin) < val = newMin`. Therefore `encoded < minVal` uniquely identifies points where `minVal` changed, and algebraically `2*newMin - encoded = 2*val - (2*val - oldMin) = oldMin` recovers the exact prior minimum in O(1) time. Using 64-bit integers guarantees zero overflow even for `INT_MIN` and `INT_MAX`.",
        bruteForceBottleneck:
          "Scanning the stack in `getMin()` takes O(N) time per query.",
        eliminatedWork:
          "Maintains the running minimum incrementally in O(1) without storing a second stack or pair per element.",
        techniqueUsed: "Single-Stack Mathematical Encoding (64-bit Overflow-Safe)",
        comparisonWithBruteForce:
          "Achieves O(1) worst-case time across all four methods while using only a single stack of numbers (O(N) space).",
      },
      visual: {
        title: "Encoded Stack Trace on push(-2), push(0), push(-3), pop()",
        caption: "Values strictly below minVal are encoded as 2*val - oldMin; 64-bit avoids overflow.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "push(-2) [empty]",
              statusNote: "st=[-2], minVal=-2",
              cells: [
                { label: "-2", highlight: "accent" },
                { label: "min=-2", highlight: "success" },
              ],
            },
            {
              stepTitle: "push(0) [0 >= -2]",
              statusNote: "push raw 0; st=[-2, 0], minVal=-2",
              cells: [
                { label: "-2", highlight: "dim" },
                { label: "0", highlight: "accent" },
                { label: "min=-2", highlight: "success" },
              ],
            },
            {
              stepTitle: "push(-3) [-3 < -2]",
              statusNote: "encoded = 2*(-3) - (-2) = -4 < -3; minVal=-3",
              cells: [
                { label: "-2", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "-4*", highlight: "warn" },
                { label: "min=-3", highlight: "success" },
              ],
            },
            {
              stepTitle: "pop() [-4 < minVal]",
              statusNote: "restore min = 2*(-3) - (-4) = -2!",
              cells: [
                { label: "-2", highlight: "dim" },
                { label: "0", highlight: "accent" },
                { label: "min=-2", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Encoded Marker", desc: "`encoded = 2LL * val - minVal` is strictly less than the updated `minVal = val`." },
          { label: "64-Bit Arithmetic", desc: "Using `long long` / `long` prevents signed 32-bit overflow when `val = INT_MIN` and `minVal = INT_MAX`." },
        ],
        walkthroughSteps: [
          "Push -2 (min=-2), push 0 (0 >= -2, push raw 0).",
          "Push -3 (-3 < -2): push 2*(-3)-(-2) = -4, set min = -3. getMin() -> -3.",
          "Pop(): top -4 < -3, so restore min = 2*(-3)-(-4) = -2. top() -> 0, getMin() -> -2.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain `stack<long long> st` and `long long minVal`.",
          "`push(val)`: if `st` is empty, push `(long long)val` and set `minVal = val`. Else if `val < minVal`, push `2LL * val - minVal` and set `minVal = val`. Else push `(long long)val`.",
          "`pop()`: let `topVal = st.top()`, pop `st`. If `topVal < minVal`, restore `minVal = 2LL * minVal - topVal`.",
          "`top()`: return `(int)minVal` if `st.top() < minVal`, else `(int)st.top()`.",
          "`getMin()`: return `(int)minVal`.",
        ],
        pseudocode: `class MinStack:
    st = empty stack of int64, minVal = 0
    push(value):
        v = int64(value)
        if st is empty: st.push(v); minVal = v
        else if v < minVal: st.push(2 * v - minVal); minVal = v
        else: st.push(v)
    pop():
        t = st.pop()
        if t < minVal: minVal = 2 * minVal - t
    top():
        return int32(minVal) if st.top() < minVal else int32(st.top())
    getMin():
        return int32(minVal)`,
      },
      code: {
        cpp: `#include <stack>
using namespace std;

class MinStack {
private:
    stack<long long> st;
    long long minVal;

public:
    MinStack() : minVal(0) {}

    void push(int value) {
        long long v = value;
        if (st.empty()) {
            st.push(v);
            minVal = v;
        } else if (v < minVal) {
            st.push(2LL * v - minVal);
            minVal = v;
        } else {
            st.push(v);
        }
    }

    void pop() {
        long long t = st.top();
        st.pop();
        if (t < minVal) {
            minVal = 2LL * minVal - t;
        }
    }

    int top() {
        long long t = st.top();
        if (t < minVal) return static_cast<int>(minVal);
        return static_cast<int>(t);
    }

    int getMin() {
        return static_cast<int>(minVal);
    }
};`,
        java: `import java.util.*;

class MinStack {
    private final Deque<Long> st = new ArrayDeque<>();
    private long minVal;

    public MinStack() {
        this.minVal = 0L;
    }

    public void push(int val) {
        long v = val;
        if (st.isEmpty()) {
            st.push(v);
            minVal = v;
        } else if (v < minVal) {
            st.push(2L * v - minVal);
            minVal = v;
        } else {
            st.push(v);
        }
    }

    public void pop() {
        long t = st.pop();
        if (t < minVal) {
            minVal = 2L * minVal - t;
        }
    }

    public int top() {
        long t = st.peek();
        if (t < minVal) return (int) minVal;
        return (int) t;
    }

    public int getMin() {
        return (int) minVal;
    }
}`,
        lineByLineNotes: [
          "`2LL * v - minVal` uses 64-bit arithmetic so even `push(INT_MAX)` followed by `push(INT_MIN)` (`-6442450943`) never overflows.",
          "Whenever the stack becomes completely empty and a new element is pushed later, `if (st.empty())` re-initializes `minVal` cleanly.",
        ],
        equivalenceNote:
          "Both C++ (`stack<long long>`) and Java (`Deque<Long>`) implement the exact 64-bit `2*v - minVal` invariant.",
      },
      complexity: {
        time: "O(1) for all operations",
        space: "O(N)",
        timeExplanation:
          "Every `push`, `pop`, `top`, and `getMin` executes a fixed handful of arithmetic and stack operations.",
        spaceExplanation:
          "Stores one 64-bit integer per pushed item without a secondary min-stack or `(val, min)` pair.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Raw stack + linear scan in getMin", optimized: "Single stack with 2*val - minVal encoding" },
        { parameter: "Time Complexity", bruteForce: "O(N) getMin, O(1) others", optimized: "O(1) all operations" },
        { parameter: "Space Complexity", bruteForce: "O(N)", optimized: "O(N) (1 entry per element)" },
        { parameter: "Advantages", bruteForce: "Trivial implementation, zero encoding math", optimized: "O(1) time everywhere with minimal stack footprint" },
        { parameter: "Limitations", bruteForce: "Too slow for 5*10^4 interleaved operations", optimized: "Must use 64-bit integers to avoid 32-bit overflow" },
      ],
      preferableReason:
        "The encoded single-stack design gives O(1) time for every operation while cutting stored entries in half compared to the two-stack/pair approach.",
      tradeoffNote:
        "In production code, storing `(val, minSoFar)` pairs (`O(2N)` space) is often preferred for readability because it avoids 64-bit arithmetic tricks; both are O(1) time.",
    },
    takeaways: {
      keyConcept: "Encoding `2 * val - prevMin` whenever a new minimum arrives embeds the previous minimum inside a single number.",
      algorithmicPattern: "State-Tracking Stack / Mathematical Encoding",
      commonMistakes: [
        "Computing `2 * val - minVal` in 32-bit `int`, which overflows for `INT_MIN` / `INT_MAX`.",
        "Forgetting to return `minVal` in `top()` when the physical stack top is `< minVal`.",
      ],
      edgeCases: [
        "Pushing `INT_MAX` then `INT_MIN` and popping back to `INT_MAX`.",
        "Popping all elements until empty, then pushing a fresh sequence of elements.",
      ],
      interviewTips: [
        "Mention the two-stack / pair (`O(2N)` space) solution first, then optimize space to a single stack using `2*val - minVal`.",
        "Always prove why `2*v - oldMin < v`: because `v < oldMin` implies `v - oldMin < 0`.",
      ],
      relatedProblemIds: [
        "next-smaller-element",
        "lru-cache",
        "sliding-window-maximum",
      ],
    },
  },
  {
    id: "sliding-window-maximum",
    sequenceNumber: 268,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Sliding Window Maximum",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Arrays", "Heaps"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/sliding-window-maximum",
      leetcodeUrl: "https://leetcode.com/problems/sliding-window-maximum/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sliding-window-maximum",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `arr` and a window size `k`, slide a window of width `k` from left to right one element at a time and return an array containing the maximum element inside each window.",
      inputFormat:
        "An integer array `arr` (`1 <= arr.length <= 10^5`, `-10^4 <= arr[i] <= 10^4`) and an integer `k` (`1 <= k <= arr.length`).",
      outputFormat:
        "Return an integer array of length `n - k + 1` where element `i` is the maximum of `arr[i .. i + k - 1]`.",
      constraints: [
        "1 <= arr.length <= 10^5",
        "-10^4 <= arr[i] <= 10^4",
        "1 <= k <= arr.length",
      ],
      examples: [
        {
          input: "arr = [4, 0, -1, 3, 5, 3, 6, 8], k = 3",
          output: "[4, 3, 5, 5, 6, 8]",
          explanation:
            "Windows of size 3: [4,0,-1]->4, [0,-1,3]->3, [-1,3,5]->5, [3,5,3]->5, [5,3,6]->6, [3,6,8]->8.",
        },
        {
          input: "arr = [20, 25], k = 2",
          output: "[25]",
          explanation: "Only one window [20, 25] exists, whose maximum is 25.",
        },
        {
          input: "arr = [1, 3, -1, -3, 5, 3, 6, 7], k = 3",
          output: "[3, 3, 5, 5, 6, 7]",
          explanation:
            "Each consecutive 3-element window yields its local maximum.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> maxSlidingWindow(vector<int> &arr, int k)` | Java: `public int[] maxSlidingWindow(int[] arr, int k)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Window Linear Maximum Scan",
      intuition: {
        thinking:
          "There are `n - k + 1` contiguous windows of size `k`, and each window's maximum can be found directly by scanning its `k` elements.",
        coreIdea:
          "For every starting index `i` from `0` to `n - k`, compute `max(arr[i .. i + k - 1])` using an inner loop and append it to the result.",
        whyItWorks:
          "Directly evaluates the maximum over every window independently.",
      },
      visual: {
        title: "Window-by-Window Scan on [4, 0, -1, 3, 5, 3, 6, 8], k = 3",
        caption: "Each window independently scans k = 3 elements.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Window 0: [4, 0, -1]",
              statusNote: "max = 4",
              cells: [
                { label: "4", highlight: "success" },
                { label: "0", highlight: "accent" },
                { label: "-1", highlight: "accent" },
                { label: "3", highlight: "dim" },
                { label: "5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Window 1: [0, -1, 3]",
              statusNote: "max = 3",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "0", highlight: "accent" },
                { label: "-1", highlight: "accent" },
                { label: "3", highlight: "success" },
                { label: "5", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Window 2: [-1, 3, 5]",
              statusNote: "max = 5",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "-1", highlight: "accent" },
                { label: "3", highlight: "accent" },
                { label: "5", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Window Start i", desc: "Ranges from 0 to n - k." },
          { label: "Inner Scan j", desc: "Scans k elements `[i .. i + k - 1]` for every window." },
        ],
        walkthroughSteps: [
          "Window [0..2] -> max(4, 0, -1) = 4.",
          "Window [1..3] -> max(0, -1, 3) = 3.",
          "Continue across all 6 windows -> [4, 3, 5, 5, 6, 8].",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = arr.length`. Allocate result array `ans` of size `n - k + 1`.",
          "For `i` from `0` to `n - k`: set `mx = arr[i]`.",
          "For `j` from `i + 1` to `i + k - 1`: update `mx = max(mx, arr[j])`.",
          "Store `ans[i] = mx` and return `ans`.",
        ],
        pseudocode: `function maxSlidingWindowBrute(arr, k):
    n = len(arr), ans = array(n - k + 1)
    for i from 0 to n - k:
        mx = arr[i]
        for j from i + 1 to i + k - 1:
            mx = max(mx, arr[j])
        ans[i] = mx
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> maxSlidingWindow(vector<int> &arr, int k) {
        int n = static_cast<int>(arr.size());
        vector<int> ans;
        ans.reserve(n - k + 1);
        for (int i = 0; i <= n - k; ++i) {
            int mx = arr[i];
            for (int j = i + 1; j < i + k; ++j) {
                mx = max(mx, arr[j]);
            }
            ans.push_back(mx);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] maxSlidingWindow(int[] arr, int k) {
        int n = arr.length;
        int[] ans = new int[n - k + 1];
        for (int i = 0; i <= n - k; i++) {
            int mx = arr[i];
            for (int j = i + 1; j < i + k; j++) {
                if (arr[j] > mx) mx = arr[j];
            }
            ans[i] = mx;
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Recomputes `k - 1` comparisons for every single step of the window.",
          "When `n = 10^5` and `k = 5*10^4`, total work reaches `~2.5 * 10^9` operations.",
        ],
        equivalenceNote:
          "Both C++ and Java scan each window `[i .. i + k - 1]` identically.",
      },
      complexity: {
        time: "O(N * k)",
        space: "O(1)",
        timeExplanation:
          "Performs `k` comparisons for each of `N - k + 1` windows, reaching O(N^2) when `k ~ N/2`.",
        spaceExplanation:
          "Uses only scalar loop variables outside the returned array.",
      },
    },
    optimized: {
      label: "Monotonic Decreasing Deque of Indices",
      intuition: {
        thinking:
          "Inside any window, if an older index `p < q` has `arr[p] <= arr[q]`, then `arr[p]` can NEVER be the maximum of any current or future window because `arr[q]` is both at least as large and stays in the window longer!",
        coreIdea:
          "Maintain a double-ended queue (`deque`) of candidate indices in strictly decreasing order of `arr[idx]`: (1) pop expired indices from the front (`dq.front() <= i - k`), (2) pop dominated smaller-or-equal indices from the back (`arr[dq.back()] <= arr[i]`), (3) push `i` at the back, and (4) once `i >= k - 1`, record `arr[dq.front()]`.",
        whyItWorks:
          "Because `dq` removes expired elements from the front and dominated elements from the back, the front always holds the index of the maximum element currently inside `[i - k + 1, i]`.",
        bruteForceBottleneck:
          "Re-scans the overlapping `k - 1` elements between adjacent windows.",
        eliminatedWork:
          "Each index enters and leaves the deque at most once across the entire array.",
        techniqueUsed: "Monotonic Decreasing Deque (Sliding Window)",
        comparisonWithBruteForce:
          "Reduces runtime from O(N * k) to O(N) using only O(k) deque space.",
      },
      visual: {
        title: "Monotonic Deque Trace on [4, 0, -1, 3, 5, 3, 6, 8], k = 3",
        caption: "Deque stores indices whose values are strictly decreasing; front is current window max.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0..2 ([4, 0, -1])",
              statusNote: "dq=[0(4), 1(0), 2(-1)] -> out=4",
              cells: [
                { label: "4@0", highlight: "success" },
                { label: "0@1", highlight: "accent" },
                { label: "-1@2", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 3 (val=3)",
              statusNote: "expire 0 (<=3-3); pop 2(-1), 1(0) -> dq=[3(3)], out=3",
              cells: [
                { label: "3@3", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 4 (val=5), i = 5 (val=3)",
              statusNote: "5 pops 3 -> out=5; 3 pushes -> dq=[4(5), 5(3)], out=5",
              cells: [
                { label: "5@4", highlight: "success" },
                { label: "3@5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 6 (6), i = 7 (8)",
              statusNote: "6 pops 3,5 -> out=6; 8 pops 6 -> out=8",
              cells: [
                { label: "8@7", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Front Eviction", desc: "`if (!dq.empty() && dq.front() <= i - k) dq.pop_front();` removes out-of-window indices." },
          { label: "Back Pruning", desc: "`while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();` keeps values strictly decreasing." },
        ],
        walkthroughSteps: [
          "Indices 0, 1, 2 form monotonic deque [0(4), 1(0), 2(-1)]; window 0 max is arr[0] = 4.",
          "At i = 3 (3): index 0 expires (0 <= 3-3), and 3 pops -1 and 0 -> dq=[3], max = 3.",
          "At i = 4..7: 5 pops 3 -> 5; 3 appends -> 5; 6 pops 3,5 -> 6; 8 pops 6 -> 8.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty `deque<int> dq` and result array `ans` of size `n - k + 1`.",
          "Iterate `i` from `0` to `n - 1`.",
          "If `dq` is non-empty and `dq.front() <= i - k`, pop from the front of `dq`.",
          "While `dq` is non-empty and `arr[dq.back()] <= arr[i]`, pop from the back of `dq`.",
          "Push `i` to the back of `dq`. If `i >= k - 1`, record `arr[dq.front()]` into `ans`.",
        ],
        pseudocode: `function maxSlidingWindow(arr, k):
    dq = empty deque of indices
    ans = []
    for i from 0 to len(arr) - 1:
        if dq not empty and dq.front() <= i - k:
            dq.pop_front()
        while dq not empty and arr[dq.back()] <= arr[i]:
            dq.pop_back()
        dq.push_back(i)
        if i >= k - 1:
            ans.append(arr[dq.front()])
    return ans`,
      },
      code: {
        cpp: `#include <deque>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> maxSlidingWindow(vector<int> &arr, int k) {
        int n = static_cast<int>(arr.size());
        vector<int> ans;
        ans.reserve(n - k + 1);
        deque<int> dq;

        for (int i = 0; i < n; ++i) {
            if (!dq.empty() && dq.front() <= i - k) {
                dq.pop_front();
            }
            while (!dq.empty() && arr[dq.back()] <= arr[i]) {
                dq.pop_back();
            }
            dq.push_back(i);
            if (i >= k - 1) {
                ans.push_back(arr[dq.front()]);
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] maxSlidingWindow(int[] arr, int k) {
        int n = arr.length;
        int[] ans = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();
        int writeIdx = 0;

        for (int i = 0; i < n; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) {
                dq.pollFirst();
            }
            while (!dq.isEmpty() && arr[dq.peekLast()] <= arr[i]) {
                dq.pollLast();
            }
            dq.offerLast(i);
            if (i >= k - 1) {
                ans[writeIdx++] = arr[dq.peekFirst()];
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Storing **indices** (not values) in `dq` allows checking window expiration `dq.front() <= i - k` in O(1).",
          "Only at most one index (`i - k`) can expire per step because `i` increments by 1.",
        ],
        equivalenceNote:
          "Both C++ (`std::deque`) and Java (`ArrayDeque`) maintain the exact same index deque invariant.",
      },
      complexity: {
        time: "O(N)",
        space: "O(k)",
        timeExplanation:
          "Every index is pushed onto `dq` once and popped (from either front or back) at most once.",
        spaceExplanation:
          "Because expired indices `<= i - k` are evicted before pushing `i`, `dq` contains at most `k` indices at any point.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Per-window linear scan", optimized: "Monotonic decreasing deque of indices" },
        { parameter: "Time Complexity", bruteForce: "O(N * k)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1) aux", optimized: "O(k) deque" },
        { parameter: "Advantages", bruteForce: "No extra data structure needed", optimized: "Optimal O(N) time vs O(N log k) heap" },
        { parameter: "Limitations", bruteForce: "O(N^2) when k ~ N/2", optimized: "Uses O(k) deque memory" },
      ],
      preferableReason:
        "The monotonic deque beats even a max-heap (`O(N log k)`) by discarding dominated older values immediately, achieving true O(N) time.",
      tradeoffNote:
        "Storing indices instead of `(value, index)` pairs keeps the deque compact and O(k) space.",
    },
    takeaways: {
      keyConcept: "Maintain a decreasing deque of indices so the window maximum always sits at the front.",
      algorithmicPattern: "Monotonic Deque / Sliding Window",
      commonMistakes: [
        "Storing values instead of indices, making window-boundary eviction ambiguous when duplicates exist.",
        "Recording answers before `i >= k - 1` (producing extra outputs for partial windows).",
      ],
      edgeCases: [
        "`k = 1` (output equals `arr`) and `k = n` (single-element output equal to `max(arr)`).",
        "Strictly decreasing array `[5, 4, 3, 2, 1]` (deque fills to size `k`).",
      ],
      interviewTips: [
        "Compare against a max-heap (`O(N log k)`) to show why monotonic deque (`O(N)`) is asymptotically superior.",
        "Point out why `arr[dq.back()] <= arr[i]` (non-strict) safely discards equal older elements too.",
      ],
      relatedProblemIds: [
        "next-greater-element",
        "next-greater-element---2",
        "trapping-rainwater",
      ],
    },
  },
  {
    id: "trapping-rainwater",
    sequenceNumber: 269,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Trapping Rainwater",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/trapping-rainwater",
      leetcodeUrl: "https://leetcode.com/problems/trapping-rain-water/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/trapping-rain-water",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an elevation map represented by `n` non-negative integers in `height` where each bar has width `1`, compute the total units of rainwater trapped between bars after rain.",
      inputFormat:
        "An integer array `height` (`1 <= height.length <= 10^5`, `0 <= height[i] <= 10^5`).",
      outputFormat:
        "Return a single integer denoting the total trapped water units.",
      constraints: [
        "1 <= height.length <= 10^5",
        "0 <= height[i] <= 10^5",
      ],
      examples: [
        {
          input: "height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
          output: "6",
          explanation:
            "Water trapped above indices 2, 4, 5, 6, 9 sums to 1 + 1 + 2 + 1 + 1 = 6 units.",
        },
        {
          input: "height = [4, 2, 0, 3, 2, 5]",
          output: "9",
          explanation:
            "Water level is bounded by 4 on the left and 5 on the right: 0+2+4+1+2+0 = 9.",
        },
        {
          input: "height = [7, 4, 0, 9]",
          output: "10",
          explanation:
            "Water fills up to min(7, 9) = 7: 0 + (7-4) + (7-0) + 0 = 10.",
        },
      ],
      starterSignatureNote:
        "C++: `int trap(vector<int> &height)` | Java: `public int trap(int[] height)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Bar Prefix & Suffix Max Scan",
      intuition: {
        thinking:
          "Water directly above bar `i` rises to the shorter of the tallest wall to its left and the tallest wall to its right (including `i` itself).",
        coreIdea:
          "For each index `i`, scan `0 .. i` to find `leftMax` and `i .. n - 1` to find `rightMax`, then add `min(leftMax, rightMax) - height[i]`.",
        whyItWorks:
          "Since `leftMax >= height[i]` and `rightMax >= height[i]`, `min(leftMax, rightMax) - height[i]` is always non-negative and equals the exact column of water resting at index `i`.",
      },
      visual: {
        title: "Column Water Formula on [4, 2, 0, 3, 2, 5]",
        caption: "water[i] = min(max[0..i], max[i..n-1]) - height[i].",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0: w=0", value: "4", highlight: "dim" },
            { index: "1: w=2", value: "2", highlight: "accent" },
            { index: "2: w=4", value: "0", highlight: "success" },
            { index: "3: w=1", value: "3", highlight: "accent" },
            { index: "4: w=2", value: "2", highlight: "accent" },
            { index: "5: w=0", value: "5", highlight: "dim" },
          ],
          pointers: [
            { label: "leftMax=4", cellIndex: 0, color: "warn" },
            { label: "rightMax=5", cellIndex: 5, color: "warn" },
          ],
        },
        components: [
          { label: "Left Wall Scan", desc: "Finds `max(height[0..i])`." },
          { label: "Right Wall Scan", desc: "Finds `max(height[i..n-1])`." },
        ],
        walkthroughSteps: [
          "At i=2 (height=0): leftMax = 4, rightMax = 5 -> min(4,5) - 0 = 4.",
          "Sum across all indices: 0 + 2 + 4 + 1 + 2 + 0 = 9.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `water = 0`.",
          "For each index `i` from `0` to `n - 1`: scan `0 .. i` for `leftMax` and `i .. n - 1` for `rightMax`.",
          "Add `min(leftMax, rightMax) - height[i]` to `water`.",
          "Return `water`.",
        ],
        pseudocode: `function trapBrute(height):
    n = len(height), water = 0
    for i from 0 to n - 1:
        leftMax = max(height[0..i])
        rightMax = max(height[i..n-1])
        water += min(leftMax, rightMax) - height[i]
    return water`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int trap(vector<int> &height) {
        int n = static_cast<int>(height.size());
        int water = 0;
        for (int i = 0; i < n; ++i) {
            int leftMax = 0;
            for (int l = 0; l <= i; ++l) leftMax = max(leftMax, height[l]);
            int rightMax = 0;
            for (int r = i; r < n; ++r) rightMax = max(rightMax, height[r]);
            water += min(leftMax, rightMax) - height[i];
        }
        return water;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int trap(int[] height) {
        int n = height.length;
        int water = 0;
        for (int i = 0; i < n; i++) {
            int leftMax = 0;
            for (int l = 0; l <= i; l++) leftMax = Math.max(leftMax, height[l]);
            int rightMax = 0;
            for (int r = i; r < n; r++) rightMax = Math.max(rightMax, height[r]);
            water += Math.min(leftMax, rightMax) - height[i];
        }
        return water;
    }
}`,
        lineByLineNotes: [
          "Because `leftMax >= height[i]` and `rightMax >= height[i]`, `min(leftMax, rightMax) - height[i]` is always `>= 0`.",
          "Recomputes `leftMax` and `rightMax` from scratch at every index, costing O(N^2).",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact column-wise `min(leftMax, rightMax) - height[i]` formula.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Each of N indices scans all N elements across its left and right prefixes.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Two-Pointer Inward Contraction (O(1) Space)",
      intuition: {
        thinking:
          "Precomputing `prefixMax` and `suffixMax` arrays drops time to O(N) but uses O(N) space. Even better: moving pointers `left` and `right` inward from the ends lets us settle whichever side has the smaller bar immediately!",
        coreIdea:
          "Maintain `left = 0`, `right = n - 1`, `leftMax = 0`, and `rightMax = 0`. While `left <= right`, if `height[left] <= height[right]`, then `leftMax` is guaranteed to be `<=` the true `rightMax` at `left` (since `height[right]` already exists on the right!). So either update `leftMax` or add `leftMax - height[left]`, and advance `left++`. Symmetrically handle `height[left] > height[right]` at `right--`.",
        whyItWorks:
          "When `height[left] <= height[right]`, notice that `leftMax` (max over `[0..left-1]`) was only formed by bars previously seen `<= height[right]` (or else `right` would have been smaller and moved earlier!). Wait: more directly, whichever side moves has its height `<=` the opposing side's current bar, guaranteeing a wall at least as tall as `leftMax` on the right, so `min(trueLeftMax, trueRightMax) = leftMax`!",
        bruteForceBottleneck:
          "Re-scans `[0..i]` and `[i..n-1]` for every index `i`.",
        eliminatedWork:
          "Eliminates both the O(N^2) scans and the O(N) prefix/suffix arrays.",
        techniqueUsed: "Two Pointers with Monotonic Boundary Tracking",
        comparisonWithBruteForce:
          "Improves time from O(N^2) to O(N) while preserving O(1) auxiliary space.",
      },
      visual: {
        title: "Two-Pointer Inward Scan on [4, 2, 0, 3, 2, 5]",
        caption: "Settle the smaller side immediately because the opposite wall guarantees water containment.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "l=0(4) <= r=5(5)",
              statusNote: "leftMax=4, add 0, l->1",
              cells: [
                { label: "4*", highlight: "warn" },
                { label: "2", highlight: "dim" },
                { label: "0", highlight: "dim" },
                { label: "3", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "5*", highlight: "accent" },
              ],
            },
            {
              stepTitle: "l=1(2), l=2(0), l=3(3), l=4(2) <= r=5(5)",
              statusNote: "water += (4-2) + (4-0) + (4-3) + (4-2) = 9",
              cells: [
                { label: "4", highlight: "dim" },
                { label: "+2", highlight: "success" },
                { label: "+4", highlight: "success" },
                { label: "+1", highlight: "success" },
                { label: "+2", highlight: "success" },
                { label: "5*", highlight: "accent" },
              ],
            },
            {
              stepTitle: "l=5(5) <= r=5(5)",
              statusNote: "leftMax=5, add 0, l->6 (done: total=9)",
              cells: [
                { label: "Total = 9", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Left Step", desc: "When `height[left] <= height[right]`, `leftMax` bounds water at `left`." },
          { label: "Right Step", desc: "When `height[left] > height[right]`, `rightMax` bounds water at `right`." },
        ],
        walkthroughSteps: [
          "Compare height[0]=4 <= height[5]=5 -> set leftMax=4, move left to 1.",
          "While height[left] <= 5, accumulate 4-2=2, 4-0=4, 4-3=1, 4-2=2 (total = 9).",
          "At left=right=5, update leftMax=5, terminate and return 9.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `left = 0`, `right = n - 1`, `leftMax = 0`, `rightMax = 0`, and `water = 0`.",
          "While `left <= right`: compare `height[left]` and `height[right]`.",
          "If `height[left] <= height[right]`: if `height[left] >= leftMax`, set `leftMax = height[left]`; else add `leftMax - height[left]` to `water`. Increment `left`.",
          "Else: if `height[right] >= rightMax`, set `rightMax = height[right]`; else add `rightMax - height[right]` to `water`. Decrement `right`.",
        ],
        pseudocode: `function trap(height):
    left = 0, right = len(height) - 1
    leftMax = 0, rightMax = 0, water = 0
    while left <= right:
        if height[left] <= height[right]:
            if height[left] >= leftMax: leftMax = height[left]
            else: water += leftMax - height[left]
            left++
        else:
            if height[right] >= rightMax: rightMax = height[right]
            else: water += rightMax - height[right]
            right--
    return water`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int trap(vector<int> &height) {
        int left = 0;
        int right = static_cast<int>(height.size()) - 1;
        int leftMax = 0;
        int rightMax = 0;
        int water = 0;

        while (left <= right) {
            if (height[left] <= height[right]) {
                if (height[left] >= leftMax) {
                    leftMax = height[left];
                } else {
                    water += leftMax - height[left];
                }
                ++left;
            } else {
                if (height[right] >= rightMax) {
                    rightMax = height[right];
                } else {
                    water += rightMax - height[right];
                }
                --right;
            }
        }
        return water;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int trap(int[] height) {
        int left = 0;
        int right = height.length - 1;
        int leftMax = 0;
        int rightMax = 0;
        int water = 0;

        while (left <= right) {
            if (height[left] <= height[right]) {
                if (height[left] >= leftMax) {
                    leftMax = height[left];
                } else {
                    water += leftMax - height[left];
                }
                left++;
            } else {
                if (height[right] >= rightMax) {
                    rightMax = height[right];
                } else {
                    water += rightMax - height[right];
                }
                right--;
            }
        }
        return water;
    }
}`,
        lineByLineNotes: [
          "Max possible answer is `< 10^5 * 10^5 = 10^10`? Wait: `0 <= height[i] <= 10^5` and `n <= 10^5` could theoretically reach `> 2^31-1` if alternating `[10^5, 0, 10^5]`, though standard signature returns `int` (keep signature `int trap(...)` exact!).",
          "Each pointer moves monotonically inward, completing in exactly `n` loop iterations.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical two-pointer inward contraction.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Each iteration advances `left` or retreats `right`, visiting every bar exactly once.",
        spaceExplanation:
          "Only five scalar integer variables are allocated.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Per-index left/right max scans", optimized: "Two pointers with running leftMax/rightMax" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1)", optimized: "O(1)" },
        { parameter: "Advantages", bruteForce: "Direct column-wise formula", optimized: "Optimal O(N) time and O(1) space" },
        { parameter: "Limitations", bruteForce: "Fails N = 10^5 time limit", optimized: "Invariant requires careful proof when explaining" },
      ],
      preferableReason:
        "Two pointers achieves both optimal O(N) time and optimal O(1) space—strictly beating prefix/suffix arrays (O(N) space) and monotonic stack (O(N) space).",
      tradeoffNote:
        "Mention the monotonic stack approach too (horizontal layer-by-layer trapping) as an alternative O(N) time / O(N) space solution.",
    },
    takeaways: {
      keyConcept: "Trapped water at `i` is `min(leftMax, rightMax) - height[i]`, and two pointers settle the smaller boundary side in O(1) space.",
      algorithmicPattern: "Two Pointers / Prefix-Suffix Max",
      commonMistakes: [
        "Using `left < right` instead of `left <= right`? Actually `left < right` also works if the final peak holds 0 water, though `left <= right` is completely uniform.",
        "Forgetting to update `leftMax` before subtracting when `height[left] >= leftMax`.",
      ],
      edgeCases: [
        "Monotonically increasing or decreasing elevations (`[1,2,3,4]` -> `0`).",
        "All zeros or single/two bars (`[5, 2]` -> `0`).",
      ],
      interviewTips: [
        "Walk through the progression: O(N^2) brute -> O(N) time & space prefix/suffix arrays -> O(N) time & O(1) space two pointers.",
        "Be ready to prove why `height[left] <= height[right]` implies `leftMax <= trueRightMax[left]`.",
      ],
      relatedProblemIds: [
        "largest-rectangle-in-a-histogram",
        "sliding-window-maximum",
        "maximum-rectangles",
      ],
    },
  },
  {
    id: "largest-rectangle-in-a-histogram",
    sequenceNumber: 270,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Largest rectangle in a histogram",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/largest-rectangle-in-a-histogram",
      leetcodeUrl: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/largest-rectangle-in-a-histogram",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `heights` where each entry represents the height of a histogram bar of width `1`, find and return the area of the largest rectangle that can be formed within the histogram.",
      inputFormat:
        "An integer array `heights` (`1 <= heights.length <= 10^5`, `0 <= heights[i] <= 10^4`).",
      outputFormat:
        "Return a single integer denoting the maximum rectangular area.",
      constraints: [
        "1 <= heights.length <= 10^5",
        "0 <= heights[i] <= 10^4",
      ],
      examples: [
        {
          input: "heights = [2, 1, 5, 6, 2, 3]",
          output: "10",
          explanation:
            "Bars of heights 5 and 6 form a rectangle of height 5 and width 2, giving area 5 * 2 = 10.",
        },
        {
          input: "heights = [3, 5, 1, 7, 5, 9]",
          output: "15",
          explanation:
            "Bars [7, 5, 9] support height 5 across width 3, giving area 5 * 3 = 15.",
        },
        {
          input: "heights = [2, 4]",
          output: "4",
          explanation:
            "Single bar 4 gives area 4 * 1 = 4 (same as height 2 * width 2 = 4).",
        },
      ],
      starterSignatureNote:
        "C++: `int largestRectangleArea(vector<int> &heights)` | Java: `public int largestRectangleArea(int[] heights)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Bar Left and Right Width Expansion",
      intuition: {
        thinking:
          "Any maximal rectangle in a histogram is bounded vertically by the shortest bar inside it (`heights[i]`), extending horizontally as far left and right as bars remain at least `heights[i]` tall.",
        coreIdea:
          "For every bar `i`, expand `left` backward while `heights[left - 1] >= heights[i]` and `right` forward while `heights[right + 1] >= heights[i]`. Compute `heights[i] * (right - left + 1)` and track the maximum.",
        whyItWorks:
          "Since the optimal rectangle must touch its limiting shortest bar `i`, checking the maximal span for every bar `i` guarantees the true maximum rectangle is evaluated.",
      },
      visual: {
        title: "Bar-Centered Expansion on [2, 1, 5, 6, 2, 3]",
        caption: "Each bar expands left/right until hitting a strictly shorter bar.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0 (w=1)", value: "2", highlight: "dim" },
            { index: "1 (w=6)", value: "1", highlight: "warn" },
            { index: "2 (w=2)", value: "5", highlight: "success" },
            { index: "3 (w=1)", value: "6", highlight: "accent" },
            { index: "4 (w=4)", value: "2", highlight: "dim" },
            { index: "5 (w=1)", value: "3", highlight: "dim" },
          ],
          bracket: { from: 2, to: 3, label: "bar 2 (h=5): width=2, area=10" },
        },
        components: [
          { label: "Left Expansion", desc: "Stops at Previous Smaller Element (PSE)." },
          { label: "Right Expansion", desc: "Stops at Next Smaller Element (NSE)." },
        ],
        walkthroughSteps: [
          "Bar 0 (h=2) expands width 1 -> area 2; Bar 1 (h=1) spans all 6 -> area 6.",
          "Bar 2 (h=5) spans indices [2..3] (width 2) -> area 10 (best).",
          "Bar 3 (h=6) -> 6; Bar 4 (h=2) spans [2..5] -> 8; Bar 5 (h=3) -> 3.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxArea = 0` and `n = heights.length`.",
          "For `i` from `0` to `n - 1`: set `left = i` and `right = i`.",
          "While `left > 0` and `heights[left - 1] >= heights[i]`, decrement `left`.",
          "While `right + 1 < n` and `heights[right + 1] >= heights[i]`, increment `right`.",
          "Update `maxArea = max(maxArea, heights[i] * (right - left + 1))` and return `maxArea`.",
        ],
        pseudocode: `function largestRectangleAreaBrute(heights):
    n = len(heights), maxArea = 0
    for i from 0 to n - 1:
        l = i, r = i
        while l > 0 and heights[l - 1] >= heights[i]: l--
        while r + 1 < n and heights[r + 1] >= heights[i]: r++
        maxArea = max(maxArea, heights[i] * (r - l + 1))
    return maxArea`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int largestRectangleArea(vector<int> &heights) {
        int n = static_cast<int>(heights.size());
        int maxArea = 0;
        for (int i = 0; i < n; ++i) {
            int left = i;
            int right = i;
            while (left > 0 && heights[left - 1] >= heights[i]) {
                --left;
            }
            while (right + 1 < n && heights[right + 1] >= heights[i]) {
                ++right;
            }
            maxArea = max(maxArea, heights[i] * (right - left + 1));
        }
        return maxArea;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int maxArea = 0;
        for (int i = 0; i < n; i++) {
            int left = i;
            int right = i;
            while (left > 0 && heights[left - 1] >= heights[i]) {
                left--;
            }
            while (right + 1 < n && heights[right + 1] >= heights[i]) {
                right++;
            }
            maxArea = Math.max(maxArea, heights[i] * (right - left + 1));
        }
        return maxArea;
    }
}`,
        lineByLineNotes: [
          "Expanding until a strictly smaller bar finds `PSE + 1` on the left and `NSE - 1` on the right.",
          "If all bars have equal height `H`, every bar expands across the entire array in O(N), yielding O(N^2) total time.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical bar-centered width expansion.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "When all bars are equal (or pyramid-shaped), every bar expands across up to N neighbors.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Single-Pass Monotonic Increasing Stack with Right Sentinel",
      intuition: {
        thinking:
          "For bar `h = heights[idx]`, its width is `NSE(idx) - PSE(idx) - 1`. In a monotonic increasing stack of indices, whenever an incoming bar `heights[i]` forces us to pop `idx`, `i` IS `NSE(idx)`, and the new stack top right underneath `idx` IS `PSE(idx)`!",
        coreIdea:
          "Iterate `i` from `0` to `n` (treating `i == n` as a sentinel bar of height `0`). While the stack is non-empty and `heights[st.top()] >= curHeight`, pop `idx`: its height is `heights[idx]`, its right boundary is `i`, its left boundary is `st.empty() ? -1 : st.top()`, so `width = i - leftBound - 1`. Update `maxArea` and push `i`.",
        whyItWorks:
          "Keeping indices in increasing height order ensures the element directly below `idx` is its nearest strictly smaller bar to the left (PSE), and the incoming bar `i` triggering the pop is its nearest smaller-or-equal bar to the right (NSE). Appending height `0` at `i = n` flushes every remaining bar cleanly in a single loop.",
        bruteForceBottleneck:
          "Scans left and right per bar repeatedly instead of resolving boundaries on the fly.",
        eliminatedWork:
          "Computes both PSE and NSE simultaneously in one single left-to-right pass.",
        techniqueUsed: "Single-Pass Monotonic Increasing Stack + Sentinel",
        comparisonWithBruteForce:
          "Improves runtime from O(N^2) to O(N) using O(N) stack space.",
      },
      visual: {
        title: "Single-Pass Stack Trace on [2, 1, 5, 6, 2, 3]",
        caption: "Popping index `idx` at `i` evaluates area = heights[idx] * (i - newTop - 1).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i=0 (2), then i=1 (1)",
              statusNote: "1 pops 0: width=1, area=2; push 1",
              cells: [{ label: "stk: [1(h=1)]", highlight: "accent" }],
            },
            {
              stepTitle: "i=2 (5), i=3 (6)",
              statusNote: "increasing -> push 2, 3",
              cells: [
                { label: "1(h=1)", highlight: "dim" },
                { label: "2(h=5)", highlight: "accent" },
                { label: "3(h=6)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=4 (h=2)",
              statusNote: "pop 3(6): w=4-2-1=1 -> 6; pop 2(5): w=4-1-1=2 -> 10!",
              cells: [
                { label: "best=10", highlight: "success" },
                { label: "stk: [1(h=1), 4(h=2)]", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i=5 (3), Sentinel i=6 (0)",
              statusNote: "flush 5(3)->3, 4(2)->8, 1(1)->6; max=10",
              cells: [{ label: "maxArea = 10", highlight: "success" }],
            },
          ],
        },
        components: [
          { label: "Pop Evaluation", desc: "When `i` pops `idx`, `right = i` and `left = st.empty() ? -1 : st.top()`." },
          { label: "Sentinel `i == n`", desc: "Height `0` forces all remaining bars off the stack without duplicating pop code after the loop." },
        ],
        walkthroughSteps: [
          "Push 0(2); at i=1(1), pop 0 -> area 2*1=2, push 1.",
          "Push 2(5), 3(6); at i=4(2), pop 3(h=6, w=1 -> 6) and pop 2(h=5, w=4-1-1=2 -> 10).",
          "Push 4(2), 5(3); sentinel at i=6 flushes 5(3), 4(8), 1(6) -> returns 10.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `maxArea = 0` and an empty stack `st` of bar indices.",
          "Loop `i` from `0` to `n`: set `curH = (i == n) ? 0 : heights[i]`.",
          "While `st` is non-empty and `heights[st.top()] >= curH`: pop `idx = st.top()`, compute `width = st.empty() ? i : i - st.top() - 1`, and update `maxArea = max(maxArea, heights[idx] * width)`.",
          "Push `i` onto `st`. Return `maxArea` after the loop.",
        ],
        pseudocode: `function largestRectangleArea(heights):
    n = len(heights), st = empty stack, maxArea = 0
    for i from 0 to n:
        curH = 0 if i == n else heights[i]
        while st not empty and heights[st.top()] >= curH:
            idx = st.pop()
            width = i if st is empty else i - st.top() - 1
            maxArea = max(maxArea, heights[idx] * width)
        st.push(i)
    return maxArea`,
      },
      code: {
        cpp: `#include <algorithm>
#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    int largestRectangleArea(vector<int> &heights) {
        int n = static_cast<int>(heights.size());
        stack<int> st;
        int maxArea = 0;

        for (int i = 0; i <= n; ++i) {
            int curH = (i == n) ? 0 : heights[i];
            while (!st.empty() && heights[st.top()] >= curH) {
                int h = heights[st.top()];
                st.pop();
                int width = st.empty() ? i : (i - st.top() - 1);
                maxArea = max(maxArea, h * width);
            }
            st.push(i);
        }
        return maxArea;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int[] st = new int[n + 1];
        int top = 0;
        int maxArea = 0;

        for (int i = 0; i <= n; i++) {
            int curH = (i == n) ? 0 : heights[i];
            while (top > 0 && heights[st[top - 1]] >= curH) {
                int h = heights[st[--top]];
                int width = (top == 0) ? i : (i - st[top - 1] - 1);
                maxArea = Math.max(maxArea, h * width);
            }
            st[top++] = i;
        }
        return maxArea;
    }
}`,
        lineByLineNotes: [
          "Max possible area is `10^5 * 10^4 = 10^9`, which fits comfortably within signed 32-bit `int` (`2.14 * 10^9`).",
          "When `heights[idx] == curH`, popping `idx` early gives a narrower width for `idx`, but the later equal bar `curH` will claim the full maximal span when it is popped!",
        ],
        equivalenceNote:
          "Both C++ (`std::stack<int>`) and Java (primitive `int[]` stack) use the identical single-pass sentinel loop.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each of the `n + 1` indices is pushed once and popped at most once.",
        spaceExplanation:
          "The index stack holds up to `n + 1` entries on a strictly increasing histogram.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Per-bar left/right scan", optimized: "Single-pass monotonic stack with sentinel" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "Zero stack memory", optimized: "One pass, O(N) time, clean sentinel flush" },
        { parameter: "Limitations", bruteForce: "Times out on N = 10^5 flat/sorted bars", optimized: "Uses O(N) auxiliary stack" },
      ],
      preferableReason:
        "The single-pass monotonic stack solves N = 10^5 in one traversal without even precomputing separate PSE/NSE arrays.",
      tradeoffNote:
        "A two-pass explicit `pse[]` + `nse[]` approach is slightly easier to debug at first, while the single-pass sentinel approach cuts memory and passes in half.",
    },
    takeaways: {
      keyConcept: "Each bar's maximal rectangle spans between its Previous Smaller Element and Next Smaller Element.",
      algorithmicPattern: "Monotonic Increasing Stack",
      commonMistakes: [
        "Using `i - st.top()` instead of `i - st.top() - 1` (off-by-one width because both endpoints are exclusive).",
        "Forgetting to flush remaining bars on the stack after the array ends (fixed cleanly by the `i == n, curH = 0` sentinel).",
      ],
      edgeCases: [
        "All zeros `[0, 0, 0]` -> `0` and single bar `[7]` -> `7`.",
        "Strictly increasing `[1, 2, 3, 4, 5]` (everything pops only at sentinel `i == n`).",
      ],
      interviewTips: [
        "Explain why duplicate equal bars don't break correctness: the last equal bar expands all the way back to the true PSE.",
        "Highlight that `Maximum Rectangles` in a 2D binary matrix reduces directly to calling this exact function per row.",
      ],
      relatedProblemIds: [
        "maximum-rectangles",
        "next-smaller-element",
        "trapping-rainwater",
      ],
    },
  },
  {
    id: "maximum-rectangles",
    sequenceNumber: 271,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Maximum Rectangles",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-rectangles",
      leetcodeUrl: "https://leetcode.com/problems/maximal-rectangle/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `M x N` binary matrix containing only `0`s and `1`s, find the largest axis-aligned rectangle consisting exclusively of `1`s and return its area.",
      inputFormat:
        "A 2D integer matrix `matrix` of dimensions `M x N` (`1 <= M, N <= 1000`, `matrix[i][j] in {0, 1}`).",
      outputFormat:
        "Return an integer equal to the area of the largest all-`1`s submatrix (or `0` if none exists).",
      constraints: [
        "1 <= M, N <= 1000",
        "matrix[i][j] is either 0 or 1",
      ],
      examples: [
        {
          input: "matrix = [[1,0,1,0,0],[1,0,1,1,1],[1,1,1,1,1],[1,0,0,1,0]]",
          output: "6",
          explanation:
            "Rows 1..2 and columns 2..4 form a 2 x 3 rectangle of all 1s with area 6.",
        },
        {
          input: "matrix = [[1]]",
          output: "1",
          explanation: "The single cell of 1 gives area 1.",
        },
        {
          input: "matrix = [[1,0,1,0,0],[1,0,1,1,1]]",
          output: "3",
          explanation: "Row 1 columns 2..4 form a 1 x 3 rectangle of area 3.",
        },
      ],
      starterSignatureNote:
        "C++: `int maximalAreaOfSubMatrixOfAll1(vector<vector<int>> &matrix)` | Java: `public int maximalAreaOfSubMatrixOfAll1(int[][] matrix)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Row-by-Row Histogram Heights + Quadratic Bar Expansion",
      intuition: {
        thinking:
          "Fixing the bottom row `r` of any all-`1`s rectangle reduces the 2D problem to a 1D histogram where `heights[c]` counts consecutive `1`s ending vertically at `(r, c)`.",
        coreIdea:
          "Maintain a 1D `heights[N]` array row by row (`heights[c] = matrix[r][c] == 1 ? heights[c] + 1 : 0`). After updating each row, find the largest rectangle in `heights` using O(N^2) bar-by-bar left/right expansion.",
        whyItWorks:
          "Every all-`1`s rectangle has a unique bottom row `r`, so sweeping `r` from `0` to `M - 1` and computing the largest histogram area resting on row `r` covers every possible rectangle.",
      },
      visual: {
        title: "Row Histogram Build on Sample 1",
        caption: "Each row resets height to 0 on a '0' and increments height by 1 on a '1'.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["Row 0", "Row 1", "Row 2", "Row 3"],
          colHeaders: ["c0", "c1", "c2", "c3", "c4"],
          cells: [
            [{ value: "1" }, { value: "0", highlight: "dim" }, { value: "1" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }],
            [{ value: "2" }, { value: "0", highlight: "dim" }, { value: "2", highlight: "accent" }, { value: "1", highlight: "accent" }, { value: "1", highlight: "accent" }],
            [{ value: "3" }, { value: "1" }, { value: "3", highlight: "success" }, { value: "2", highlight: "success" }, { value: "2", highlight: "success" }],
            [{ value: "4" }, { value: "0", highlight: "dim" }, { value: "0", highlight: "dim" }, { value: "3" }, { value: "0", highlight: "dim" }],
          ],
          footnote: "Row 2 histogram [3, 1, 3, 2, 2] yields max area 2 * 3 = 6 across columns 2..4.",
        },
        components: [
          { label: "Vertical Run Array", desc: "`heights[c]` accumulates consecutive 1s ending at the current row." },
          { label: "Quadratic Histogram", desc: "Expands left and right for each column `c` in O(N^2) per row." },
        ],
        walkthroughSteps: [
          "Row 0 heights = [1, 0, 1, 0, 0] -> max histogram area 1.",
          "Row 1 heights = [2, 0, 2, 1, 1] -> max area 3.",
          "Row 2 heights = [3, 1, 3, 2, 2] -> height 2 across [c2..c4] gives 2*3 = 6.",
        ],
      },
      algorithm: {
        steps: [
          "Let `rows = matrix.size()`, `cols = matrix[0].size()`. Initialize `heights(cols, 0)` and `best = 0`.",
          "For each row `r` from `0` to `rows - 1`: update `heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0`.",
          "For each column `c` from `0` to `cols - 1`: expand `left` and `right` while `heights >= heights[c]` and update `best = max(best, heights[c] * (right - left + 1))`.",
          "Return `best`.",
        ],
        pseudocode: `function maximalAreaBrute(matrix):
    heights = array(cols, 0), best = 0
    for r from 0 to rows - 1:
        for c from 0 to cols - 1:
            heights[c] = heights[c] + 1 if matrix[r][c] == 1 else 0
        for c from 0 to cols - 1:
            l = c, rBound = c
            while l > 0 and heights[l - 1] >= heights[c]: l--
            while rBound + 1 < cols and heights[rBound + 1] >= heights[c]: rBound++
            best = max(best, heights[c] * (rBound - l + 1))
    return best`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int maximalAreaOfSubMatrixOfAll1(vector<vector<int>> &matrix) {
        if (matrix.empty() || matrix[0].empty()) return 0;
        int rows = static_cast<int>(matrix.size());
        int cols = static_cast<int>(matrix[0].size());
        vector<int> heights(cols, 0);
        int best = 0;

        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0;
            }
            for (int c = 0; c < cols; ++c) {
                if (heights[c] == 0) continue;
                int l = c;
                int rBound = c;
                while (l > 0 && heights[l - 1] >= heights[c]) --l;
                while (rBound + 1 < cols && heights[rBound + 1] >= heights[c]) ++rBound;
                best = max(best, heights[c] * (rBound - l + 1));
            }
        }
        return best;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int maximalAreaOfSubMatrixOfAll1(int[][] matrix) {
        if (matrix == null || matrix.length == 0 || matrix[0].length == 0) return 0;
        int rows = matrix.length;
        int cols = matrix[0].length;
        int[] heights = new int[cols];
        int best = 0;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0;
            }
            for (int c = 0; c < cols; c++) {
                if (heights[c] == 0) continue;
                int l = c;
                int rBound = c;
                while (l > 0 && heights[l - 1] >= heights[c]) l--;
                while (rBound + 1 < cols && heights[rBound + 1] >= heights[c]) rBound++;
                best = Math.max(best, heights[c] * (rBound - l + 1));
            }
        }
        return best;
    }
}`,
        lineByLineNotes: [
          "Skipping `heights[c] == 0` avoids wasted expansion on empty bars.",
          "An all-1s `1000 x 1000` matrix still executes ~10^9 operations because each row runs O(N^2) bar expansion.",
        ],
        equivalenceNote:
          "Both C++ and Java accumulate vertical run heights and run identical O(N^2) per-row expansion.",
      },
      complexity: {
        time: "O(M * N^2)",
        space: "O(N)",
        timeExplanation:
          "Each of the M rows runs an O(N^2) quadratic histogram search.",
        spaceExplanation:
          "Maintains a single 1D `heights` array of length N.",
      },
    },
    optimized: {
      label: "Row Histograms + O(N) Monotonic Stack per Row",
      intuition: {
        thinking:
          "Replacing the O(N^2) histogram expansion on each row with the O(N) single-pass monotonic stack reduces each row's work from O(N^2) to O(N)!",
        coreIdea:
          "Sweep `r = 0 .. M - 1` updating `heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0`. After each row update, run the single-pass monotonic increasing stack (with right sentinel `c == cols`) on `heights` and track the maximum area across all rows.",
        whyItWorks:
          "Every maximal all-`1`s rectangle terminates at some bottom row `r`, where it forms a valid histogram rectangle in `heights`. The monotonic stack finds the exact maximum rectangle in `heights` in linear O(N) time.",
        bruteForceBottleneck:
          "Each row performs O(N^2) left/right scans (~10^9 ops on a 1000x1000 all-1s matrix).",
        eliminatedWork:
          "Replaces O(N^2) per-row bar expansion with O(N) monotonic stack resolution.",
        techniqueUsed: "2D-to-1D Histogram Reduction + Monotonic Stack",
        comparisonWithBruteForce:
          "Improves total time from O(M * N^2) to optimal O(M * N) while keeping auxiliary space at O(N).",
      },
      visual: {
        title: "Monotonic Stack on Row 2 Histogram [3, 1, 3, 2, 2]",
        caption: "Sentinel at c=5 flushes height 2 across width 5 - 1 - 1 = 3 -> area 6.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "c=0 (h=3), c=1 (h=1)",
              statusNote: "1 pops 0(3) -> area 3; stk=[1(1)]",
              cells: [{ label: "best = 3", highlight: "accent" }],
            },
            {
              stepTitle: "c=2 (h=3), c=3 (h=2)",
              statusNote: "2 pops 2(3)->3; stk=[1(1), 3(2)]",
              cells: [{ label: "stk: [1(1), 3(2)]", highlight: "accent" }],
            },
            {
              stepTitle: "c=4 (h=2), c=5 (sentinel 0)",
              statusNote: "4 pops 3(2)->2; sentinel pops 4(2) w=5-1-1=3 -> area=6!",
              cells: [
                { label: "h=2 x w=3 = 6", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Height Accumulator", desc: "Builds row-wise histogram in O(N) without mutating the input matrix." },
          { label: "Histogram Stack", desc: "Evaluates each row's max rectangular area in O(N) time." },
        ],
        walkthroughSteps: [
          "Build `heights = [3, 1, 3, 2, 2]` at row 2.",
          "Run single-pass monotonic stack with sentinel at `c = 5`.",
          "Popping bar `c = 4` (height 2) bounded by `c = 1` on the left yields `2 * (5 - 1 - 1) = 6`.",
        ],
      },
      algorithm: {
        steps: [
          "Write helper `largestHistogram(heights)` using a single-pass monotonic increasing stack with sentinel `i == cols`.",
          "Initialize `heights(cols, 0)` and `maxArea = 0`.",
          "For `r` from `0` to `rows - 1`: update `heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0` for each column `c`.",
          "Update `maxArea = max(maxArea, largestHistogram(heights))` and return `maxArea`.",
        ],
        pseudocode: `function maximalAreaOfSubMatrixOfAll1(matrix):
    heights = array(cols, 0), maxArea = 0
    for r from 0 to rows - 1:
        for c from 0 to cols - 1:
            heights[c] = heights[c] + 1 if matrix[r][c] == 1 else 0
        maxArea = max(maxArea, largestRectangleArea(heights))
    return maxArea`,
      },
      code: {
        cpp: `#include <algorithm>
#include <stack>
#include <vector>
using namespace std;

class Solution {
private:
    static int largestHistogram(const vector<int>& heights) {
        int n = static_cast<int>(heights.size());
        stack<int> st;
        int best = 0;
        for (int i = 0; i <= n; ++i) {
            int curH = (i == n) ? 0 : heights[i];
            while (!st.empty() && heights[st.top()] >= curH) {
                int h = heights[st.top()];
                st.pop();
                int width = st.empty() ? i : (i - st.top() - 1);
                best = max(best, h * width);
            }
            st.push(i);
        }
        return best;
    }

public:
    int maximalAreaOfSubMatrixOfAll1(vector<vector<int>> &matrix) {
        if (matrix.empty() || matrix[0].empty()) return 0;
        int rows = static_cast<int>(matrix.size());
        int cols = static_cast<int>(matrix[0].size());
        vector<int> heights(cols, 0);
        int maxArea = 0;

        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0;
            }
            maxArea = max(maxArea, largestHistogram(heights));
        }
        return maxArea;
    }
};`,
        java: `import java.util.*;

class Solution {
    private int largestHistogram(int[] heights, int[] st) {
        int n = heights.length;
        int top = 0;
        int best = 0;
        for (int i = 0; i <= n; i++) {
            int curH = (i == n) ? 0 : heights[i];
            while (top > 0 && heights[st[top - 1]] >= curH) {
                int h = heights[st[--top]];
                int width = (top == 0) ? i : (i - st[top - 1] - 1);
                best = Math.max(best, h * width);
            }
            st[top++] = i;
        }
        return best;
    }

    public int maximalAreaOfSubMatrixOfAll1(int[][] matrix) {
        if (matrix == null || matrix.length == 0 || matrix[0].length == 0) return 0;
        int rows = matrix.length;
        int cols = matrix[0].length;
        int[] heights = new int[cols];
        int[] st = new int[cols + 1];
        int maxArea = 0;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                heights[c] = (matrix[r][c] == 1) ? heights[c] + 1 : 0;
            }
            maxArea = Math.max(maxArea, largestHistogram(heights, st));
        }
        return maxArea;
    }
}`,
        lineByLineNotes: [
          "Reusing a pre-allocated primitive stack buffer `st[cols + 1]` in Java avoids allocating a new `Deque` across all 1000 rows.",
          "Input matrix is read-only (never mutated) and auxiliary memory is strictly O(N).",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact same row-histogram + monotonic-stack reduction.",
      },
      complexity: {
        time: "O(M * N)",
        space: "O(N)",
        timeExplanation:
          "Updating `heights` takes O(N) and `largestHistogram` takes O(N) for each of the M rows, giving O(M * N) total.",
        spaceExplanation:
          "Only two 1D arrays of size ~N (`heights` and stack) are allocated.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Row histogram + quadratic bar expansion", optimized: "Row histogram + O(N) monotonic stack" },
        { parameter: "Time Complexity", bruteForce: "O(M * N^2)", optimized: "O(M * N)" },
        { parameter: "Space Complexity", bruteForce: "O(N)", optimized: "O(N)" },
        { parameter: "Advantages", bruteForce: "No stack helper required", optimized: "Linear in matrix cell count (~10^6 ops for 1000x1000)" },
        { parameter: "Limitations", bruteForce: "Times out on 1000x1000 all-1s matrix", optimized: "Depends on mastering 1D histogram stack first" },
      ],
      preferableReason:
        "Since every matrix cell is processed O(1) amortized times, O(M * N) is asymptotically optimal (every cell must be inspected at least once).",
      tradeoffNote:
        "You can reduce space to O(min(M, N)) if needed by transposing the scan along the shorter dimension.",
    },
    takeaways: {
      keyConcept: "Reduce 2D Maximal Rectangle into M instances of 1D Largest Rectangle in Histogram.",
      algorithmicPattern: "Histogram Reduction + Monotonic Stack",
      commonMistakes: [
        "Adding `1` when `matrix[r][c] == 0` instead of resetting `heights[c] = 0`.",
        "Checking `char` `'1'` instead of `int` `1` (TUF uses `int[][]`, whereas LeetCode uses `char[][]`).",
      ],
      edgeCases: [
        "All-zero matrix -> `0` and all-one matrix -> `M * N`.",
        "Single row `1 x N` or single column `M x 1` matrices.",
      ],
      interviewTips: [
        "Build directly upon `largestRectangleArea` and explain why every valid rectangle has a unique bottom baseline row.",
        "Reuse the stack array across rows to minimize GC pressure in Java.",
      ],
      relatedProblemIds: [
        "largest-rectangle-in-a-histogram",
        "trapping-rainwater",
        "next-smaller-element",
      ],
    },
  },
  {
    id: "stock-span-problem",
    sequenceNumber: 272,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Stock span problem",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Monotonic Stack / Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/stock-span-problem",
      leetcodeUrl: "https://leetcode.com/problems/online-stock-span/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/stock-span-problem",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an array `arr` of size `n` representing daily stock prices, compute the stock span for every day `i`. The span on day `i` is the maximum number of consecutive days up to and including day `i` (moving backward) for which the stock price was less than or equal to `arr[i]`.",
      inputFormat:
        "An integer array `arr` and its size `n` (`1 <= n <= 10^5`, `1 <= arr[i] <= 10^9`).",
      outputFormat:
        "Return an integer array of length `n` containing the span for each day.",
      constraints: [
        "1 <= n <= 10^5",
        "1 <= arr[i] <= 10^9",
      ],
      examples: [
        {
          input: "n = 7, arr = [120, 100, 60, 80, 90, 110, 115]",
          output: "[1, 1, 1, 2, 3, 5, 6]",
          explanation:
            "110 covers [100, 60, 80, 90, 110] (5 days) until blocked by 120; 115 covers 6 days until blocked by 120.",
        },
        {
          input: "n = 6, arr = [15, 13, 12, 14, 16, 20]",
          output: "[1, 1, 1, 3, 5, 6]",
          explanation:
            "14 spans [13, 12, 14] (3 days); 16 spans 5 days; 20 spans all 6 days.",
        },
        {
          input: "n = 8, arr = [30, 20, 25, 28, 27, 29, 35, 40]",
          output: "[1, 1, 2, 3, 1, 5, 7, 8]",
          explanation:
            "29 stops at 30 (span 5), while 35 and 40 exceed all previous days.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> stockSpan(vector<int> arr, int n)` | Java: `public int[] stockSpan(int[] arr, int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Backward Consecutive Walk per Day",
      intuition: {
        thinking:
          "The span on day `i` is simply the length of the contiguous suffix ending at `i` whose elements are all `<= arr[i]`.",
        coreIdea:
          "For each day `i`, walk `j` backward from `i` down to `0` counting consecutive elements with `arr[j] <= arr[i]`, stopping as soon as `arr[j] > arr[i]`.",
        whyItWorks:
          "Directly measures the maximal consecutive backward run satisfying `<= arr[i]`.",
      },
      visual: {
        title: "Backward Walk on [120, 100, 60, 80, 90, 110, 115]",
        caption: "Day 5 (110) walks back across 90, 80, 60, 100 until stopped by 120.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "120", highlight: "warn" },
            { index: "1", value: "100", highlight: "success" },
            { index: "2", value: "60", highlight: "success" },
            { index: "3", value: "80", highlight: "success" },
            { index: "4", value: "90", highlight: "success" },
            { index: "5", value: "110", highlight: "accent" },
            { index: "6", value: "115", highlight: "dim" },
          ],
          bracket: { from: 1, to: 5, label: "span[5] = 5 (blocked by 120)" },
        },
        components: [
          { label: "Current Day i", desc: "Threshold price `arr[i]`." },
          { label: "Blocker Day", desc: "First earlier index `j < i` with `arr[j] > arr[i]` stops the count." },
        ],
        walkthroughSteps: [
          "Days 0, 1, 2 (120, 100, 60) are strictly decreasing -> spans 1, 1, 1.",
          "Day 3 (80) includes 60 -> span 2; Day 4 (90) includes 80, 60 -> span 3.",
          "Day 5 (110) walks back across 90, 80, 60, 100 until blocked by 120 -> span 5.",
        ],
      },
      algorithm: {
        steps: [
          "Allocate `span` array of size `n`.",
          "For `i` from `0` to `n - 1`: set `cnt = 1` and `j = i - 1`.",
          "While `j >= 0` and `arr[j] <= arr[i]`: increment `cnt` and decrement `j`.",
          "Store `span[i] = cnt` and return `span`.",
        ],
        pseudocode: `function stockSpanBrute(arr, n):
    span = array(n)
    for i from 0 to n - 1:
        cnt = 1, j = i - 1
        while j >= 0 and arr[j] <= arr[i]:
            cnt++; j--
        span[i] = cnt
    return span`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> stockSpan(vector<int> arr, int n) {
        vector<int> span(n, 1);
        for (int i = 0; i < n; ++i) {
            int j = i - 1;
            while (j >= 0 && arr[j] <= arr[i]) {
                ++span[i];
                --j;
            }
        }
        return span;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] stockSpan(int[] arr, int n) {
        int[] span = new int[n];
        for (int i = 0; i < n; i++) {
            int cnt = 1;
            int j = i - 1;
            while (j >= 0 && arr[j] <= arr[i]) {
                cnt++;
                j--;
            }
            span[i] = cnt;
        }
        return span;
    }
}`,
        lineByLineNotes: [
          "On a non-decreasing price sequence `[1, 2, ..., n]`, day `i` walks back all `i` steps, taking O(N^2) overall.",
          "Each day always includes itself, so count starts at `1`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute the identical backward counting loop.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "Monotonically increasing stock prices force `1 + 2 + ... + N = O(N^2)` backward checks.",
        spaceExplanation:
          "Uses only constant scalar memory beyond the output array.",
      },
    },
    optimized: {
      label: "Previous Strictly Greater Element (PGE) via Monotonic Decreasing Stack",
      intuition: {
        thinking:
          "Notice what stops the backward walk on day `i`: the nearest earlier day `pge < i` whose price is strictly greater than `arr[i]`! Every day strictly between `pge` and `i` has price `<= arr[i]`, so `span[i] = i - pge` (or `i + 1` if no greater day exists before `i`).",
        coreIdea:
          "Scan left-to-right maintaining a stack of day indices with strictly decreasing prices (`arr[st.top()] > arr[i]`). For day `i`, pop all indices with `arr[st.top()] <= arr[i]`. Then `span[i] = st.empty() ? i + 1 : i - st.top()`, and push `i`.",
        whyItWorks:
          "Popping all indices with `arr[idx] <= arr[i]` discards days that can never block `i` or any future day `k > i` with `arr[k] >= arr[i]` (and if `arr[k] < arr[i]`, day `i` itself blocks `k` earlier anyway). Thus `st.top()` is always the exact Previous Strictly Greater Element index.",
        bruteForceBottleneck:
          "Re-walks already-dominated days over and over on rising streaks.",
        eliminatedWork:
          "Skips entire dominated intervals in O(1) by jumping straight to the Previous Greater Element.",
        techniqueUsed: "Monotonic Decreasing Stack (Previous Greater Element)",
        comparisonWithBruteForce:
          "Improves worst-case runtime from O(N^2) to O(N) using O(N) stack space.",
      },
      visual: {
        title: "PGE Stack Trace on [120, 100, 60, 80, 90, 110, 115]",
        caption: "span[i] = i - pgeIdx (or i + 1 when stack empties).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "i = 0..2 (120, 100, 60)",
              statusNote: "strictly decreasing -> spans [1, 1, 1]",
              cells: [
                { label: "0:120", highlight: "accent" },
                { label: "1:100", highlight: "accent" },
                { label: "2:60", highlight: "accent" },
              ],
            },
            {
              stepTitle: "i = 3 (80), i = 4 (90)",
              statusNote: "80 pops 60 -> 3-1=2; 90 pops 80 -> 4-1=3",
              cells: [
                { label: "0:120", highlight: "dim" },
                { label: "1:100", highlight: "warn" },
                { label: "4:90", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 5 (110)",
              statusNote: "pops 90, 100 -> top is 0(120) -> 5-0=5!",
              cells: [
                { label: "0:120", highlight: "warn" },
                { label: "5:110 (span=5)", highlight: "success" },
              ],
            },
            {
              stepTitle: "i = 6 (115)",
              statusNote: "pops 110 -> top is 0(120) -> 6-0=6",
              cells: [
                { label: "0:120", highlight: "warn" },
                { label: "6:115 (span=6)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Index Stack", desc: "Stores indices of strictly decreasing prices from bottom to top." },
          { label: "Span Formula", desc: "`st.empty() ? (i + 1) : (i - st.top())` gives exact count including day `i`." },
        ],
        walkthroughSteps: [
          "Push 0(120), 1(100), 2(60) -> spans 1, 1, 1.",
          "At i=3(80), pop 2(60), top=1(100) -> 3-1=2. At i=4(90), pop 3, top=1 -> 4-1=3.",
          "At i=5(110), pop 4 and 1, top=0(120) -> 5-0=5. At i=6(115), pop 5 -> 6-0=6.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `span` of size `n` and an empty stack `st` of indices.",
          "Loop `i` from `0` to `n - 1`.",
          "While `st` is non-empty and `arr[st.top()] <= arr[i]`, pop `st`.",
          "Set `span[i] = st.empty() ? (i + 1) : (i - st.top())`.",
          "Push `i` onto `st` and return `span` after the loop.",
        ],
        pseudocode: `function stockSpan(arr, n):
    span = array(n), st = empty stack
    for i from 0 to n - 1:
        while st not empty and arr[st.top()] <= arr[i]:
            st.pop()
        span[i] = (i + 1) if st is empty else (i - st.top())
        st.push(i)
    return span`,
      },
      code: {
        cpp: `#include <stack>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> stockSpan(vector<int> arr, int n) {
        vector<int> span(n);
        stack<int> st;

        for (int i = 0; i < n; ++i) {
            while (!st.empty() && arr[st.top()] <= arr[i]) {
                st.pop();
            }
            span[i] = st.empty() ? (i + 1) : (i - st.top());
            st.push(i);
        }
        return span;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] stockSpan(int[] arr, int n) {
        int[] span = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && arr[st.peek()] <= arr[i]) {
                st.pop();
            }
            span[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
            st.push(i);
        }
        return span;
    }
}`,
        lineByLineNotes: [
          "Popping `arr[st.top()] <= arr[i]` (non-strict) includes consecutive equal prices in the span.",
          "Online streaming adaptation: store `(price, span)` pairs on the stack and accumulate `span += popped.span` in `next(price)` without needing the whole `arr` array.",
        ],
        equivalenceNote:
          "Both C++ and Java implement the identical left-to-right PGE index stack.",
      },
      complexity: {
        time: "O(N)",
        space: "O(N)",
        timeExplanation:
          "Each day index is pushed once and popped at most once across all `n` days.",
        spaceExplanation:
          "On strictly decreasing stock prices, the stack holds all `n` indices.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Backward consecutive count per day", optimized: "Monotonic decreasing stack (PGE index)" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1) aux", optimized: "O(N) stack" },
        { parameter: "Advantages", bruteForce: "Zero extra stack memory", optimized: "Amortized O(1) per day; adapts to online streaming" },
        { parameter: "Limitations", bruteForce: "O(N^2) on rising markets (N = 10^5 TLE)", optimized: "Requires O(N) stack space" },
      ],
      preferableReason:
        "Monotonic stack resolves each day in amortized O(1) time and directly powers the online `StockSpanner` design.",
      tradeoffNote:
        "Storing `(price, span)` pairs instead of indices allows implementing the streaming `next(price)` API without storing historical prices.",
    },
    takeaways: {
      keyConcept: "Stock span up to day `i` equals `i - PreviousStrictlyGreaterIndex(i)`.",
      algorithmicPattern: "Previous Greater Element / Monotonic Decreasing Stack",
      commonMistakes: [
        "Popping only strictly smaller `<` instead of `<=`, which excludes equal prior prices from the span.",
        "Using `i - st.top() - 1` instead of `i - st.top()` (day `i` itself must be counted).",
      ],
      edgeCases: [
        "Equal consecutive prices `[50, 50, 50]` -> `[1, 2, 3]`.",
        "Strictly increasing `[1, 2, 3, 4]` -> `[1, 2, 3, 4]` and strictly decreasing `[4, 3, 2, 1]` -> `[1, 1, 1, 1]`.",
      ],
      interviewTips: [
        "Connect Stock Span immediately to Previous Greater Element (PGE) so the formula `i - pge[i]` feels inevitable.",
        "Be ready to rewrite it as an online class `StockSpanner` storing `(price, span)` pairs.",
      ],
      relatedProblemIds: [
        "next-greater-element",
        "next-smaller-element",
        "largest-rectangle-in-a-histogram",
      ],
    },
  },
  {
    id: "celebrity-problem",
    sequenceNumber: 273,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "Celebrity Problem",
    difficulty: "Core",
    topicTags: ["Stack & Queues", "Arrays"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/celebrity-problem",
      leetcodeUrl: "https://leetcode.com/problems/find-the-celebrity/",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "At a party of `N` people indexed `0 .. N - 1`, a celebrity is someone known by every other person (`M[i][c] == 1` for all `i != c`) who knows nobody else (`M[c][j] == 0` for all `j`). Given the `N x N` binary matrix `M` where `M[i][j] == 1` means person `i` knows person `j` (`M[i][i] == 0`), return the celebrity's index or `-1` if no celebrity exists.",
      inputFormat:
        "A square `N x N` binary matrix `M` (`1 <= N <= 3000`, `M[i][j] in {0, 1}`, `M[i][i] == 0`).",
      outputFormat:
        "Return the 0-based index of the celebrity, or `-1` if none exists.",
      constraints: [
        "1 <= N <= 3000",
        "0 <= M[i][j] <= 1",
        "M[i][i] == 0 for all i",
      ],
      examples: [
        {
          input: "M = [[0,1,1,0],[0,0,0,0],[1,1,0,0],[0,1,1,0]]",
          output: "1",
          explanation:
            "Person 1's row is all 0s (knows nobody) and column 1 has 1s for rows 0, 2, 3 (known by all).",
        },
        {
          input: "M = [[0,1],[1,0]]",
          output: "-1",
          explanation: "Both people know someone, so neither can be a celebrity.",
        },
        {
          input: "M = [[0,1,0],[0,0,0],[0,1,0]]",
          output: "1",
          explanation: "Person 1 knows nobody and is known by persons 0 and 2.",
        },
      ],
      starterSignatureNote:
        "C++: `int celebrity(vector<vector<int>> &M)` | Java: `public int celebrity(int[][] M)` inside `class Solution`.",
    },
    bruteForce: {
      label: "In-Degree / Out-Degree Matrix Verification",
      intuition: {
        thinking:
          "Viewing `M` as a directed graph adjacency matrix, a celebrity is a vertex with out-degree `0` (knows nobody) and in-degree `N - 1` (known by all other `N - 1` vertices).",
        coreIdea:
          "For every candidate `i` from `0` to `N - 1`, verify whether row `i` is all zeros (`M[i][j] == 0`) and column `i` is all ones except on the diagonal (`M[j][i] == 1` for all `j != i`). Return the first valid `i`, or `-1`.",
        whyItWorks:
          "Directly checks the exact mathematical definition of a celebrity for each person.",
      },
      visual: {
        title: "Row-Zero & Column-One Check on Sample 1",
        caption: "Person 1 has an all-0 row and all-1 off-diagonal column.",
        spec: {
          kind: "matrix-dp",
          rowHeaders: ["P0", "P1*", "P2", "P3"],
          colHeaders: ["0", "1*", "2", "3"],
          cells: [
            [{ value: "0" }, { value: "1", highlight: "success" }, { value: "1" }, { value: "0" }],
            [{ value: "0", highlight: "accent" }, { value: "0", highlight: "accent" }, { value: "0", highlight: "accent" }, { value: "0", highlight: "accent" }],
            [{ value: "1" }, { value: "1", highlight: "success" }, { value: "0" }, { value: "0" }],
            [{ value: "0" }, { value: "1", highlight: "success" }, { value: "1" }, { value: "0" }],
          ],
          footnote: "Candidate 1: row 1 = [0,0,0,0] (out-degree 0) and col 1 = [1,0,1,1] (in-degree 3 = N-1).",
        },
        components: [
          { label: "Out-Degree Check", desc: "Row `i` must have zero `1`s (`M[i][j] == 0`)." },
          { label: "In-Degree Check", desc: "Column `i` must have `1` at every `j != i` (`M[j][i] == 1`)." },
        ],
        walkthroughSteps: [
          "P0 fails immediately because M[0][1] == 1 (P0 knows P1).",
          "P1 passes: row 1 is all 0s and M[0][1]=M[2][1]=M[3][1]=1 -> return 1.",
        ],
      },
      algorithm: {
        steps: [
          "Let `n = M.size()`.",
          "For `i` from `0` to `n - 1`: assume `isCeleb = true`.",
          "For `j` from `0` to `n - 1` (`j != i`): if `M[i][j] == 1 || M[j][i] == 0`, set `isCeleb = false` and break.",
          "If `isCeleb` remains true, return `i`. After checking all `i`, return `-1`.",
        ],
        pseudocode: `function celebrityBrute(M):
    n = len(M)
    for i from 0 to n - 1:
        ok = true
        for j from 0 to n - 1:
            if j != i and (M[i][j] == 1 or M[j][i] == 0):
                ok = false; break
        if ok: return i
    return -1`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int celebrity(vector<vector<int>> &M) {
        int n = static_cast<int>(M.size());
        for (int i = 0; i < n; ++i) {
            bool ok = true;
            for (int j = 0; j < n; ++j) {
                if (j != i && (M[i][j] == 1 || M[j][i] == 0)) {
                    ok = false;
                    break;
                }
            }
            if (ok) return i;
        }
        return -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int celebrity(int[][] M) {
        int n = M.length;
        for (int i = 0; i < n; i++) {
            boolean ok = true;
            for (int j = 0; j < n; j++) {
                if (j != i && (M[i][j] == 1 || M[j][i] == 0)) {
                    ok = false;
                    break;
                }
            }
            if (ok) return i;
        }
        return -1;
    }
}`,
        lineByLineNotes: [
          "Skipping `j == i` ensures `M[i][i] == 0` doesn't falsely fail the `M[j][i] == 0` check.",
          "If everyone knows everyone except the last person, scanning all `N` rows takes O(N^2) inspections.",
        ],
        equivalenceNote:
          "Both C++ and Java check identical row and column invariants per candidate.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(1)",
        timeExplanation:
          "In the worst case (e.g., celebrity is at index N - 1 or no celebrity exists with dense graph), inspects up to O(N^2) matrix entries.",
        spaceExplanation:
          "Uses only constant scalar variables.",
      },
    },
    optimized: {
      label: "Two-Pointer Pairwise Elimination + Single Candidate Verification",
      intuition: {
        thinking:
          "At most ONE celebrity can exist (because two celebrities would each have to know the other, contradiction!). Moreover, querying a single cell `M[a][b]` ALWAYS eliminates either `a` or `b` from being a celebrity!",
        coreIdea:
          "Place pointers `top = 0` and `down = n - 1`. While `top < down`: if `M[top][down] == 1`, `top` knows `down` so `top` cannot be a celebrity (`top++`); else `M[top][down] == 0`, meaning `top` does not know `down` so `down` cannot be a celebrity (`down--`). After `N - 1` eliminations, verify the sole surviving candidate `cand = top` against every `i != cand`.",
        whyItWorks:
          "Every comparison strictly rules out one person without ever ruling out a valid celebrity. Since at most one celebrity can exist, if one exists it MUST be `top == down` at the end; a single O(N) pass verifies both row and column of `cand`.",
        bruteForceBottleneck:
          "Checks row and column conditions across all N people instead of eliminating N - 1 non-celebrities first.",
        eliminatedWork:
          "Reduces the candidate pool from N down to 1 in N - 1 single-cell comparisons before doing a single O(N) verification pass.",
        techniqueUsed: "Two-Pointer Elimination (Equivalent to Stack Elimination in O(1) Space)",
        comparisonWithBruteForce:
          "Improves time complexity from O(N^2) to O(N) while maintaining O(1) auxiliary space.",
      },
      visual: {
        title: "Two-Pointer Elimination on Sample 1 (N = 4)",
        caption: "Each M[top][down] check eliminates one non-celebrity in O(1).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "top=0, down=3: M[0][3] = 0",
              statusNote: "0 doesn't know 3 -> 3 eliminated (down=2)",
              cells: [
                { label: "0 (top)", highlight: "accent" },
                { label: "1", highlight: "dim" },
                { label: "2", highlight: "dim" },
                { label: "3 (elim)", highlight: "error" },
              ],
            },
            {
              stepTitle: "top=0, down=2: M[0][2] = 1",
              statusNote: "0 knows 2 -> 0 eliminated (top=1)",
              cells: [
                { label: "0 (elim)", highlight: "error" },
                { label: "1 (top)", highlight: "accent" },
                { label: "2 (down)", highlight: "accent" },
                { label: "3", highlight: "dim" },
              ],
            },
            {
              stepTitle: "top=1, down=2: M[1][2] = 0",
              statusNote: "1 doesn't know 2 -> 2 eliminated (down=1)",
              cells: [
                { label: "cand = 1", highlight: "success" },
              ],
            },
            {
              stepTitle: "Verify cand = 1",
              statusNote: "Row 1 all 0, Col 1 all 1 (i!=1) -> return 1",
              cells: [
                { label: "Verified: 1", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Elimination Step", desc: "`M[top][down] == 1` eliminates `top`; `0` eliminates `down`." },
          { label: "Final Verification", desc: "Required because elimination only guarantees 'if a celebrity exists, it is `cand`', not that `cand` actually is one." },
        ],
        walkthroughSteps: [
          "Start top=0, down=3: M[0][3]=0 eliminates 3 -> down=2.",
          "M[0][2]=1 eliminates 0 -> top=1; M[1][2]=0 eliminates 2 -> cand=1.",
          "Verify row 1 is all 0 and col 1 (except [1][1]) is all 1 -> return 1.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `top = 0` and `down = n - 1`.",
          "While `top < down`: if `M[top][down] == 1`, increment `top`; else decrement `down`.",
          "Let `cand = top`. Verify all `i` from `0` to `n - 1` (`i != cand`): if `M[cand][i] == 1 || M[i][cand] == 0`, return `-1`.",
          "Return `cand`.",
        ],
        pseudocode: `function celebrity(M):
    n = len(M), top = 0, down = n - 1
    while top < down:
        if M[top][down] == 1: top++
        else: down--
    cand = top
    for i from 0 to n - 1:
        if i != cand and (M[cand][i] == 1 or M[i][cand] == 0):
            return -1
    return cand`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int celebrity(vector<vector<int>> &M) {
        int n = static_cast<int>(M.size());
        int top = 0;
        int down = n - 1;

        while (top < down) {
            if (M[top][down] == 1) {
                ++top;
            } else {
                --down;
            }
        }

        int cand = top;
        for (int i = 0; i < n; ++i) {
            if (i != cand && (M[cand][i] == 1 || M[i][cand] == 0)) {
                return -1;
            }
        }
        return cand;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int celebrity(int[][] M) {
        int n = M.length;
        int top = 0;
        int down = n - 1;

        while (top < down) {
            if (M[top][down] == 1) {
                top++;
            } else {
                down--;
            }
        }

        int cand = top;
        for (int i = 0; i < n; i++) {
            if (i != cand && (M[cand][i] == 1 || M[i][cand] == 0)) {
                return -1;
            }
        }
        return cand;
    }
}`,
        lineByLineNotes: [
          "The two-pointer loop performs `N - 1` matrix lookups, and the verification pass performs at most `2(N - 1)` lookups (~3N total `knows` queries).",
          "For `N = 1` (`M = [[0]]`), `top = down = 0` skips the `while` and `if (i != cand)` loops and correctly returns `0`.",
        ],
        equivalenceNote:
          "Both C++ and Java execute identical two-pointer elimination and single-candidate verification.",
      },
      complexity: {
        time: "O(N)",
        space: "O(1)",
        timeExplanation:
          "Elimination executes `N - 1` iterations and verification executes `N` iterations, taking O(N) total time.",
        spaceExplanation:
          "Uses only three scalar integer pointers (`top`, `down`, `cand`).",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Verify all N candidates across N peers", optimized: "Two-pointer elimination + verify 1 candidate" },
        { parameter: "Time Complexity", bruteForce: "O(N^2)", optimized: "O(N)" },
        { parameter: "Space Complexity", bruteForce: "O(1)", optimized: "O(1)" },
        { parameter: "Advantages", bruteForce: "No elimination proof required", optimized: "Optimal O(N) queries and O(1) space (beats O(N) stack)" },
        { parameter: "Limitations", bruteForce: "Quadratic lookup count at N = 3000", optimized: "Must remember the mandatory verification pass" },
      ],
      preferableReason:
        "Two-pointer elimination matches the stack elimination idea in O(N) time while cutting auxiliary space from O(N) down to O(1).",
      tradeoffNote:
        "In the `knows(a, b)` API variant (LeetCode 277), O(N) queries is strictly optimal and avoids loading/scanning an entire N x N matrix.",
    },
    takeaways: {
      keyConcept: "Every `knows(a, b)` comparison eliminates either `a` (if true) or `b` (if false), leaving at most one candidate.",
      algorithmicPattern: "Candidate Elimination / Two Pointers",
      commonMistakes: [
        "Returning `cand` immediately after the elimination loop without verifying row `cand` and column `cand`.",
        "Checking `M[i][cand] == 0` when `i == cand` (since `M[cand][cand]` is always `0`).",
      ],
      edgeCases: [
        "`N = 1` (`M = [[0]]`) -> person `0` is vacuously a celebrity (`0`).",
        "No celebrity (e.g. `[[0,1],[1,0]]` or all-zero `[[0,0],[0,0]]` for `N >= 2`) -> `-1`.",
      ],
      interviewTips: [
        "Explain why pushing `0..N-1` onto a stack and popping two at a time works, then show how two pointers replace the stack in O(1) space.",
        "Note that only ~3N `M[a][b]` queries are ever read out of `N^2` matrix cells.",
      ],
      relatedProblemIds: [
        "implement-min-stack",
        "lru-cache",
        "trapping-rainwater",
      ],
    },
  },
  {
    id: "lru-cache",
    sequenceNumber: 274,
    moduleOrder: 12,
    moduleSlug: "stack-and-queues",
    moduleTitle: "Stack / Queues",
    topicId: "stack-and-queues--faqs",
    topicTitle: "FAQs",
    title: "LRU Cache",
    difficulty: "Pro",
    topicTags: ["Stack & Queues", "Linked List", "Hashing"],
    patternTags: ["Simulation / Implementation"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/lru-cache",
      leetcodeUrl: "https://leetcode.com/problems/lru-cache/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design and implement a Least Recently Used (LRU) cache supporting `get(key)` and `put(key, value)` in O(1) average time complexity. `get(key)` returns the stored value (and marks the key as most recently used) or `-1` if absent. `put(key, value)` updates an existing key's value (and marks it most recently used) or inserts a new key-value pair, evicting the least recently used entry first if adding exceeds `capacity`.",
      inputFormat:
        "A positive integer `capacity` (`1 <= capacity <= 1000`) and a sequence of `get(key)` and `put(key, value)` calls (`0 <= key <= 10^4`, `0 <= value <= 10^5`, up to `10^5` calls).",
      outputFormat:
        "Each `get(key)` returns the integer value if present in the cache, or `-1` otherwise.",
      constraints: [
        "1 <= capacity <= 1000",
        "0 <= key <= 10^4",
        "0 <= value <= 10^5",
        "At most 10^5 calls to get and put",
      ],
      examples: [
        {
          input: "capacity = 2, ops = [[1,1,1],[1,2,2],[2,1],[1,3,3],[2,2],[1,4,4],[2,1],[2,3],[2,4]]",
          output: "[null,null,1,null,-1,null,-1,3,4]",
          explanation:
            "get(1) promotes key 1; put(3,3) evicts LRU key 2; put(4,4) evicts LRU key 1.",
        },
        {
          input: "capacity = 1, ops = [[1,1,1],[1,2,2],[2,1],[1,3,3],[2,2],[1,4,4],[2,3]]",
          output: "[null,null,-1,null,-1,null,-1]",
          explanation:
            "With capacity 1, every distinct new put evicts the sole existing entry.",
        },
      ],
      starterSignatureNote:
        "C++: `class LRUCache` (`LRUCache(int capacity)`, `int get(int key_)`, `void put(int key_, int value)`) | Java: `class LRUCache` (`LRUCache(int capacity)`, `public int get(int key)`, `public void put(int key, int value)`).",
    },
    bruteForce: {
      label: "Dynamic Array Ordered from LRU to MRU",
      intuition: {
        thinking:
          "An array of `(key, value)` pairs ordered from least recently used (front) to most recently used (back) directly models recency, though searching and erasing mid-array takes linear time.",
        coreIdea:
          "Store `(key, value)` pairs in a list. On `get(key)`, linearly search for `key`; if found, remove it from its position and append it to the back (MRU). On `put(key, value)`, search for `key`: if found, update and move to back; else if `size == capacity`, erase index `0` (LRU) before appending `(key, value)` to the back.",
        whyItWorks:
          "Maintaining strict LRU-to-MRU order in a contiguous list correctly implements every get, update, and eviction rule.",
      },
      visual: {
        title: "Array Recency Queue (Capacity = 2)",
        caption: "Front = LRU (evicted first); Back = MRU (inserted/accessed most recently).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "put(1,1), put(2,2)",
              statusNote: "LRU=(1,1), MRU=(2,2)",
              cells: [
                { label: "1:1 (LRU)", highlight: "warn" },
                { label: "2:2 (MRU)", highlight: "accent" },
              ],
            },
            {
              stepTitle: "get(1) -> 1",
              statusNote: "Move (1,1) to back: LRU=(2,2)",
              cells: [
                { label: "2:2 (LRU)", highlight: "warn" },
                { label: "1:1 (MRU)", highlight: "success" },
              ],
            },
            {
              stepTitle: "put(3,3) [full]",
              statusNote: "Erase front (2,2), append (3,3)",
              cells: [
                { label: "1:1 (LRU)", highlight: "warn" },
                { label: "3:3 (MRU)", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          { label: "Linear Lookup", desc: "Scans up to `capacity` entries in `get` and `put`." },
          { label: "Front Eviction", desc: "Erasing index `0` shifts remaining entries left by 1." },
        ],
        walkthroughSteps: [
          "Insert (1,1) and (2,2) -> [(1,1), (2,2)].",
          "get(1) finds index 0, erases it and appends at back -> [(2,2), (1,1)].",
          "put(3,3) sees full capacity, evicts index 0 (key 2) and appends (3,3).",
        ],
      },
      algorithm: {
        steps: [
          "Store `cap = capacity` and a dynamic list `entries` of `(key, value)` pairs.",
          "`get(key)`: scan `entries` for `key`. If absent return `-1`; else save `val`, erase that slot, append `(key, val)` to the back, and return `val`.",
          "`put(key, val)`: scan `entries` for `key`. If found, erase it and append `(key, val)` to the back.",
          "If not found: if `entries.size() == cap`, erase `entries[0]`, then append `(key, val)` to the back.",
        ],
        pseudocode: `class LRUCacheBrute:
    cap, entries = []
    get(key):
        idx = find(entries, key)
        if idx == -1: return -1
        val = entries[idx].val
        erase entries[idx]; entries.append((key, val))
        return val
    put(key, val):
        idx = find(entries, key)
        if idx != -1:
            erase entries[idx]; entries.append((key, val))
        else:
            if len(entries) == cap: erase entries[0]
            entries.append((key, val))`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class LRUCache {
private:
    int cap;
    vector<pair<int, int>> entries;

public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key_) {
        for (size_t i = 0; i < entries.size(); ++i) {
            if (entries[i].first == key_) {
                int val = entries[i].second;
                entries.erase(entries.begin() + static_cast<long>(i));
                entries.emplace_back(key_, val);
                return val;
            }
        }
        return -1;
    }

    void put(int key_, int value) {
        for (size_t i = 0; i < entries.size(); ++i) {
            if (entries[i].first == key_) {
                entries.erase(entries.begin() + static_cast<long>(i));
                entries.emplace_back(key_, value);
                return;
            }
        }
        if (static_cast<int>(entries.size()) == cap) {
            entries.erase(entries.begin());
        }
        entries.emplace_back(key_, value);
    }
};`,
        java: `import java.util.*;

class LRUCache {
    private final int cap;
    private final List<int[]> entries = new ArrayList<>();

    public LRUCache(int capacity) {
        this.cap = capacity;
    }

    public int get(int key) {
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i)[0] == key) {
                int val = entries.get(i)[1];
                entries.remove(i);
                entries.add(new int[]{key, val});
                return val;
            }
        }
        return -1;
    }

    public void put(int key, int value) {
        for (int i = 0; i < entries.size(); i++) {
            if (entries.get(i)[0] == key) {
                entries.remove(i);
                entries.add(new int[]{key, value});
                return;
            }
        }
        if (entries.size() == cap) {
            entries.remove(0);
        }
        entries.add(new int[]{key, value});
    }
}`,
        lineByLineNotes: [
          "Updating an existing key returns early BEFORE checking `entries.size() == cap`, preventing false eviction on key updates.",
          "With `capacity = 1000` and `10^5` calls, linear scans reach `10^8` operations.",
        ],
        equivalenceNote:
          "Both C++ and Java preserve exact recency order via a contiguous vector/list.",
      },
      complexity: {
        time: "O(capacity) per get/put",
        space: "O(capacity)",
        timeExplanation:
          "Linear search and mid-array erasure take O(capacity) per operation, totaling O(Q * capacity).",
        spaceExplanation:
          "Stores at most `capacity` key-value pairs.",
      },
    },
    optimized: {
      label: "Hash Map + Doubly Linked List with Sentinel Head/Tail",
      intuition: {
        thinking:
          "To achieve O(1) for BOTH `get` and `put`, we need O(1) key lookup (a hash map) combined with O(1) node promotion and tail eviction (a doubly linked list where the hash map points directly to list nodes).",
        coreIdea:
          "Maintain a doubly linked list bounded by sentinel `head` (MRU end) and `tail` (LRU end), plus a hash map `key -> Node*`. Helper `removeNode(node)` unlinks any node in O(1), and `insertAfterHead(node)` places a node at the MRU front in O(1). On `get`, look up in map, unlink and move to front. On `put`, if key exists, update value and move to front; otherwise if full, unlink `tail->prev` and erase its key from the map before inserting the new node at front.",
        whyItWorks:
          "Sentinel dummy `head` and `tail` eliminate all null-pointer edge cases (including `capacity = 1` or empty lists), while storing direct node pointers in the hash map makes arbitrary node detachment O(1).",
        bruteForceBottleneck:
          "Linearly searches the array and shifts elements on every access or eviction.",
        eliminatedWork:
          "Replaces O(capacity) array search and shift with O(1) hash lookup and O(1) pointer relinking.",
        techniqueUsed: "Hash Map + Sentinel Doubly Linked List",
        comparisonWithBruteForce:
          "Drops per-operation time from O(capacity) to O(1) average time while maintaining O(capacity) space.",
      },
      visual: {
        title: "Hash Map + Sentinel Doubly Linked List (cap = 2)",
        caption: "Dummy head <-> MRU ... LRU <-> dummy tail makes insert/delete O(1) with zero null checks.",
        spec: {
          kind: "linked-nodes",
          doubly: true,
          nodes: [
            { value: "HEAD", subLabel: "dummy", highlight: false },
            { value: "3:3", subLabel: "MRU", highlight: true },
            { value: "1:1", subLabel: "LRU", highlight: false },
            { value: "TAIL", subLabel: "dummy", highlight: false },
          ],
        },
        components: [
          { label: "Hash Map", desc: "Maps `key -> Node` in O(1) average time for instant lookup and promotion." },
          { label: "Dummy Sentinels", desc: "`head->next` is always MRU and `tail->prev` is always LRU when non-empty." },
        ],
        walkthroughSteps: [
          "put(1,1), put(2,2): HEAD <-> [2:2] <-> [1:1] <-> TAIL.",
          "get(1): lookup map[1], unlink [1:1], insert after HEAD -> HEAD <-> [1:1] <-> [2:2] <-> TAIL.",
          "put(3,3): full! Evict `tail->prev` ([2:2]), erase key 2 from map, insert [3:3] after HEAD.",
        ],
      },
      algorithm: {
        steps: [
          "Define `Node(key, val, prev, next)` and allocate dummy `head` and `tail` linked to each other (`head.next = tail`, `tail.prev = head`).",
          "Implement `removeNode(u)`: link `u.prev.next = u.next` and `u.next.prev = u.prev`.",
          "Implement `insertFront(u)`: insert `u` right after `head` (`u.next = head.next; u.prev = head; head.next.prev = u; head.next = u`).",
          "`get(key)`: if `key` not in `map`, return `-1`. Otherwise fetch `u = map[key]`, call `removeNode(u)`, `insertFront(u)`, return `u.val`.",
          "`put(key, val)`: if `key` in `map`, update `u.val = val`, `removeNode(u)`, `insertFront(u)`. Else if `map.size() == cap`, let `lru = tail.prev`, `removeNode(lru)`, erase `lru.key` from `map`; then create new `u`, insert in `map`, and `insertFront(u)`.",
        ],
        pseudocode: `class LRUCache:
    head <-> tail (sentinels), map = {}, cap = capacity
    get(key):
        if key not in map: return -1
        node = map[key]; unlink(node); insertAfterHead(node)
        return node.val
    put(key, value):
        if key in map:
            node = map[key]; node.val = value
            unlink(node); insertAfterHead(node)
            return
        if len(map) == cap:
            lru = tail.prev; unlink(lru); map.erase(lru.key)
        node = new Node(key, value)
        map[key] = node; insertAfterHead(node)`,
      },
      code: {
        cpp: `#include <unordered_map>
using namespace std;

class LRUCache {
private:
    struct Node {
        int key;
        int val;
        Node* prev;
        Node* next;
        Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}
    };

    int cap;
    unordered_map<int, Node*> mp;
    Node* head;
    Node* tail;

    void removeNode(Node* node) {
        Node* p = node->prev;
        Node* n = node->next;
        p->next = n;
        n->prev = p;
    }

    void insertAfterHead(Node* node) {
        Node* first = head->next;
        node->next = first;
        node->prev = head;
        head->next = node;
        first->prev = node;
    }

public:
    LRUCache(int capacity) : cap(capacity) {
        head = new Node(-1, -1);
        tail = new Node(-1, -1);
        head->next = tail;
        tail->prev = head;
    }

    ~LRUCache() {
        Node* cur = head;
        while (cur != nullptr) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
    }

    int get(int key_) {
        auto it = mp.find(key_);
        if (it == mp.end()) return -1;
        Node* node = it->second;
        removeNode(node);
        insertAfterHead(node);
        return node->val;
    }

    void put(int key_, int value) {
        auto it = mp.find(key_);
        if (it != mp.end()) {
            Node* node = it->second;
            node->val = value;
            removeNode(node);
            insertAfterHead(node);
            return;
        }
        if (static_cast<int>(mp.size()) == cap) {
            Node* lru = tail->prev;
            mp.erase(lru->key);
            removeNode(lru);
            delete lru;
        }
        Node* node = new Node(key_, value);
        mp[key_] = node;
        insertAfterHead(node);
    }
};`,
        java: `import java.util.*;

class LRUCache {
    private static class Node {
        int key;
        int val;
        Node prev;
        Node next;

        Node(int key, int val) {
            this.key = key;
            this.val = val;
        }
    }

    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(-1, -1);
    private final Node tail = new Node(-1, -1);

    public LRUCache(int capacity) {
        this.cap = capacity;
        head.next = tail;
        tail.prev = head;
    }

    private void removeNode(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void insertAfterHead(Node node) {
        Node first = head.next;
        node.next = first;
        node.prev = head;
        head.next = node;
        first.prev = node;
    }

    public int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        removeNode(node);
        insertAfterHead(node);
        return node.val;
    }

    public void put(int key, int value) {
        Node existing = map.get(key);
        if (existing != null) {
            existing.val = value;
            removeNode(existing);
            insertAfterHead(existing);
            return;
        }
        if (map.size() == cap) {
            Node lru = tail.prev;
            map.remove(lru.key);
            removeNode(lru);
        }
        Node node = new Node(key, value);
        map.put(key, node);
        insertAfterHead(node);
    }
}`,
        lineByLineNotes: [
          "Storing `key` inside `Node` is essential so `put` can look up `lru.key` and delete it from the hash map in O(1) during eviction.",
          "With `capacity = 1`, `tail->prev` equals `head->next` (the single real node), and sentinel links keep `removeNode` + `insertAfterHead` completely bug-free.",
        ],
        equivalenceNote:
          "Both C++ (`unordered_map` + DLL + destructor) and Java (`HashMap` + DLL) implement the exact O(1) cache architecture.",
      },
      complexity: {
        time: "O(1) average for get and put",
        space: "O(capacity)",
        timeExplanation:
          "Hash map lookup/insert/erase and doubly linked list unlink/insert each take O(1) expected time.",
        spaceExplanation:
          "Stores at most `capacity` live nodes in the list and map, plus two dummy sentinels.",
      },
    },
    comparison: {
      rows: [
        { parameter: "Approach", bruteForce: "Ordered dynamic array", optimized: "Hash map + sentinel doubly linked list" },
        { parameter: "Time Complexity", bruteForce: "O(capacity) per op", optimized: "O(1) average per op" },
        { parameter: "Space Complexity", bruteForce: "O(capacity)", optimized: "O(capacity)" },
        { parameter: "Advantages", bruteForce: "Simple linear code with no pointers", optimized: "Handles 10^5 calls cleanly in O(1) per call" },
        { parameter: "Limitations", bruteForce: "Slow when capacity is large (1000 * 10^5 ops)", optimized: "Requires careful DLL pointer rewiring" },
      ],
      preferableReason:
        "Combining a hash map with a doubly linked list gives both O(1) key lookup and O(1) recency promotion/eviction.",
      tradeoffNote:
        "In C++ you can also use `std::list` + `unordered_map<int, list<...>::iterator>`, and in Java `LinkedHashMap(cap, 0.75f, true)`, though interviews expect the custom doubly linked list implementation.",
    },
    takeaways: {
      keyConcept: "Hash map provides O(1) random lookup while a sentinel doubly linked list provides O(1) ordering and eviction.",
      algorithmicPattern: "Hash Map + Doubly Linked List Design",
      commonMistakes: [
        "Evicting before checking if `key` already exists in `put` (updating an existing key must NOT evict!).",
        "Forgetting to store `key` in `Node`, making `map.erase(lru->key)` impossible in O(1).",
      ],
      edgeCases: [
        "`capacity = 1` with alternating inserts, updates, and `get`s.",
        "`put(k, newVal)` on an already cached key at full capacity (must update and promote without evicting).",
      ],
      interviewTips: [
        "Always draw the dummy `head` and `tail` sentinels first — they eliminate every empty/1-node boundary bug.",
        "In C++, remember to `delete` evicted nodes (and free nodes in `~LRUCache()`) to avoid memory leaks.",
      ],
      relatedProblemIds: [
        "implement-min-stack",
        "celebrity-problem",
        "sliding-window-maximum",
      ],
    },
  },
];
