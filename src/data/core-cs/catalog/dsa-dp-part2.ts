import type { CoreCSConcept } from "@/types/core-cs";

export const DSA_DP_PART2_CONCEPTS: CoreCSConcept[] = [
  {
    id: "dsa-dp-lcs",
    title: "Longest Common Subsequence (LCS) & Longest Common Substring",
    difficulty: "Intermediate",
    estimatedReadMins: 10,
    subtopic: "String & Sequence DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Classic 2D string DP recurrence & table trace" },
      { exam: "GATE", priority: "High", note: "LCS recurrence, number of LCS, space optimization, and substring contrast" },
      { exam: "RBI", priority: "Moderate", note: "Diff utilities, bioinformatics, and sequence alignment" },
      { exam: "TRE", priority: "High", note: "Standard DP time/space complexity and recurrence MCQs" },
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "Given two sequences $X[0..m-1]$ and $Y[0..n-1]$, the **Longest Common Subsequence (LCS)** is the longest sequence of characters that appears in both $X$ and $Y$ in the same relative order (not necessarily contiguous), whereas the **Longest Common Substring** requires the matched characters to be strictly contiguous.",
    whyItExists:
      "Naive enumeration of all $2^m$ subsequences of $X$ and checking each against $Y$ takes $O(n \\cdot 2^m)$ exponential time. LCS exhibits **optimal substructure** and **overlapping subproblems** across prefix pairs $(i, j)$, collapsing the computation to $O(m \\cdot n)$ via a 2D DP table (and $O(\\min(m, n))$ space).",
    howItWorks:
      "1. **Define State**: Let `dp[i][j]` be the length of the LCS of prefixes `X[0..i-1]` and `Y[0..j-1]`.\n2. **Base Cases**: `dp[i][0] = 0` and `dp[0][j] = 0` (empty prefix shares length 0 with any string).\n3. **LCS Transition**:\n   - If `X[i-1] == Y[j-1]`: `dp[i][j] = 1 + dp[i-1][j-1]`.\n   - Else: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`.\n4. **Longest Common Substring Transition**:\n   - If `X[i-1] == Y[j-1]`: `dp[i][j] = 1 + dp[i-1][j-1]`, and update `ans = max(ans, dp[i][j])`.\n   - Else: `dp[i][j] = 0` (contiguity breaks on mismatch!).\n5. **Reconstruct LCS**: Backtrack from `dp[m][n]`—when characters match, prepend the character and move diagonally `(i-1, j-1)`; otherwise step toward the larger of `dp[i-1][j]` and `dp[i][j-1]`.",
    keyDetails: [
      "**Contiguity Reset**: In Longest Common Substring, a mismatch forces `dp[i][j] = 0`, so the final answer is `max_{i,j} dp[i][j]` rather than `dp[m][n]`.",
      "**Space Optimization**: Both LCS and Longest Common Substring only read the previous row `dp[i-1][*]` and current row `dp[i][*]`, reducing space from $O(mn)$ to $O(\\min(m, n))$ using two 1D rows (or 1 row + a saved `prevDiag` variable).",
      "**Shortest Common Supersequence (SCS)**: $\\text{len}(\\text{SCS}(X, Y)) = m + n - \\text{len}(\\text{LCS}(X, Y))$."
    ],
    formulas: [
      {
        id: "f-dp-lcs",
        name: "LCS & Longest Common Substring Recurrences",
        formula: "LCS: dp[i][j] = (X[i-1] == Y[j-1]) ? 1 + dp[i-1][j-1] : max(dp[i-1][j], dp[i][j-1])",
        variables: "m = |X|, n = |Y|; dp[i][j] = optimal length for prefixes X[0..i-1] and Y[0..j-1]",
        conditions: "0 <= i <= m, 0 <= j <= n with dp[i][0] = dp[0][j] = 0; for Substring, replace max(...) with 0 and take max over all (i, j)",
        derivation: "Any common subsequence either uses the matching last characters (extending dp[i-1][j-1] by 1) or drops at least one trailing character (best of dp[i-1][j] and dp[i][j-1]).",
        example: "X = \"ABCDGH\", Y = \"AEDFHR\" -> LCS = \"ADH\" (length 3); Longest Common Substring = \"A\" or \"D\" or \"H\" (length 1).",
        examApplication: "Used directly to compute LCS length, reconstruct diff patches, find SCS length (m + n - LCS), and count minimum insertions/deletions to convert X to Y."
      }
    ],
    workedExample: {
      title: "Tracing LCS vs Longest Common Substring on X = ABABC and Y = BABCA",
      scenario: "Compare LCS(ABABC, BABCA) and LCSubstring(ABABC, BABCA) using 2D prefix states.",
      expectedOutcome:
        "LCS = \"BABC\" (length 4, `dp[5][5] = 4`). Longest Common Substring = \"BABC\" (length 4, max cell at `(5, 4)`), whereas on `X = \"ABCDE\", Y = \"ABFCE\"`, LCS is `\"ABCE\"` (4) while LCSubstring is `\"AB\"` or `\"CE\"` (2)."
    },
    visual: {
      title: "LCS vs Longest Common Substring State Transition Flow",
      caption: "Matching characters advance diagonally in both; mismatches propagate max in LCS but reset to 0 in Substring.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "cmp",
            title: "Compare X[i-1], Y[j-1]",
            subtitle: "State (i, j)",
            items: ["Prefix X[0..i-1]", "Prefix Y[0..j-1]"],
            tone: "accent"
          },
          {
            id: "match",
            title: "Match: X[i-1] == Y[j-1]",
            subtitle: "Diagonal Step",
            items: ["dp[i][j] = 1 + dp[i-1][j-1]", "Both LCS & Substring"],
            tone: "success"
          },
          {
            id: "lcs-miss",
            title: "Mismatch (LCS)",
            subtitle: "Preserve Best Prefix",
            items: ["max(dp[i-1][j], dp[i][j-1])", "Answer at dp[m][n]"],
            tone: "warn"
          },
          {
            id: "sub-miss",
            title: "Mismatch (Substring)",
            subtitle: "Contiguity Broken",
            items: ["dp[i][j] = 0", "Answer = global max"],
            tone: "error"
          }
        ],
        links: [
          { from: "cmp", to: "match", label: "Equal" },
          { from: "cmp", to: "lcs-miss", label: "Not Equal (LCS)" },
          { from: "cmp", to: "sub-miss", label: "Not Equal (Substr)" }
        ]
      },
      components: [
        { label: "Diagonal Transition", desc: "Consumes both `X[i-1]` and `Y[j-1]` simultaneously." },
        { label: "Mismatch Divergence", desc: "LCS carries forward earlier matches; Substring resets suffix streak to 0." }
      ],
      walkthroughSteps: [
        "Initialize row 0 and column 0 to 0.",
        "For each `(i, j)`, check if `X[i-1] == Y[j-1]`.",
        "On match, add `1` to `dp[i-1][j-1]`.",
        "On mismatch, take `max(dp[i-1][j], dp[i][j-1])` for LCS, or `0` for Longest Common Substring."
      ]
    },
    comparisonTable: {
      title: "LCS vs Longest Common Substring",
      headers: ["Dimension", "Longest Common Subsequence (LCS)", "Longest Common Substring"],
      rows: [
        ["Contiguity", "Non-contiguous (relative order only)", "Strictly contiguous"],
        ["State Meaning", "LCS of prefixes X[0..i-1], Y[0..j-1]", "Longest common suffix ending at X[i-1], Y[j-1]"],
        ["Mismatch Rule", "dp[i][j] = max(dp[i-1][j], dp[i][j-1])", "dp[i][j] = 0"],
        ["Final Answer Location", "dp[m][n]", "max over all (i, j) of dp[i][j]"],
        ["DP Time / Space", "O(mn) time / O(min(m, n)) space", "O(mn) time / O(min(m, n)) space (O(m+n) via Suffix Automaton)"]
      ]
    },
    examples: [
      {
        title: "Space-Optimized LCS and Longest Common Substring in C++",
        description: "Computes both LCS length and Longest Common Substring length in O(min(m, n)) space.",
        language: "cpp",
        code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int lcsLength(const std::string& a, const std::string& b) {
    int m = a.size(), n = b.size();
    std::vector<int> prev(n + 1, 0), curr(n + 1, 0);
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            curr[j] = (a[i - 1] == b[j - 1])
                ? 1 + prev[j - 1]
                : std::max(prev[j], curr[j - 1]);
        }
        std::swap(prev, curr);
    }
    return prev[n];
}

int lcSubstringLength(const std::string& a, const std::string& b) {
    int m = a.size(), n = b.size(), best = 0;
    std::vector<int> prev(n + 1, 0), curr(n + 1, 0);
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            curr[j] = (a[i - 1] == b[j - 1]) ? 1 + prev[j - 1] : 0;
            best = std::max(best, curr[j]);
        }
        std::swap(prev, curr);
    }
    return best;
}

int main() {
    std::cout << lcsLength("AGGTAB", "GXTXAYB") << " "
              << lcSubstringLength("ABABC", "BABCA") << "\\n";
    return 0;
}`,
        output: `4 4`
      }
    ],
    complexity: {
      timeBest: "O(m * n)",
      timeAverage: "O(m * n)",
      timeWorst: "O(m * n)",
      space: "O(min(m, n)) with rolling 1D array; O(m * n) to reconstruct full sequence"
    },
    prosCons: {
      advantages: [
        "Clean O(mn) polynomial solution replacing O(n * 2^m) brute force",
        "Easily space-optimized to O(min(m, n)) when only length is needed"
      ],
      disadvantages: [
        "Quadratic O(mn) time is too slow for multi-megabyte inputs without suffix structures or Myers bit-parallelism",
        "Reconstructing the actual LCS string still needs O(mn) table or Hirschberg divide-and-conquer"
      ],
      useCases: [
        "Git diff and file comparison utilities",
        "DNA / protein sequence alignment in bioinformatics",
        "Plagiarism and fuzzy substring matching"
      ]
    },
    examPoints: [
      "Number of distinct subsequences of a string of length $n$ with all distinct characters is $2^n$.",
      "Minimum insertions + deletions to transform $X$ into $Y$ is $m + n - 2 \\cdot \\text{LCS}(X, Y)$.",
      "Longest Palindromic Subsequence (LPS) of $S$ equals $\\text{LCS}(S, \\text{reverse}(S))$."
    ],
    relatedConceptIds: [
      "dsa-dp-memo-vs-tab",
      "dsa-dp-edit-distance",
      "dsa-dp-lis",
      "dsa-dp-knapsack-01"
    ],
    quickRevision: [
      {
        id: "qr-dp-lcs-1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In the DP table for **Longest Common Substring**, what happens to `dp[i][j]` when `X[i-1] != Y[j-1]`?",
        options: [
          "`dp[i][j] = max(dp[i-1][j], dp[i][j-1])`",
          "`dp[i][j] = 0`",
          "`dp[i][j] = dp[i-1][j-1]`",
          "`dp[i][j] = 1`"
        ],
        correctOptionIndex: 1,
        answer: "`dp[i][j] = 0`",
        explanation: "Because a substring must be contiguous, a character mismatch terminates any common suffix ending at (i-1, j-1), resetting dp[i][j] to 0."
      },
      {
        id: "qr-dp-lcs-2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the length of the LCS of `X = \"AGGTAB\"` and `Y = \"GXTXAYB\"`?",
        options: ["3", "4", "5", "6"],
        correctOptionIndex: 1,
        answer: "4",
        explanation: "The longest common subsequence is \"GTAB\", which has length 4."
      },
      {
        id: "qr-dp-lcs-3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "If `|X| = m`, `|Y| = n`, and `LCS(X, Y) = L`, what is the length of the **Shortest Common Supersequence (SCS)**?",
        options: ["`m + n - L`", "`m + n + L`", "`max(m, n) + L`", "`m * n - L`"],
        correctOptionIndex: 0,
        answer: "`m + n - L`",
        explanation: "The L characters of the LCS only need to appear once in the supersequence, so the minimum length is m + n - L."
      },
      {
        id: "qr-dp-lcs-4",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Where is the final answer located in the DP table for LCS vs Longest Common Substring?",
        options: [
          "Both store the final answer at `dp[m][n]`",
          "LCS stores it at `dp[m][n]`; Substring takes `max` over all `dp[i][j]`",
          "Substring stores it at `dp[m][n]`; LCS takes `max` over all `dp[i][j]`",
          "Both require summing the last row"
        ],
        correctOptionIndex: 1,
        answer: "LCS stores it at `dp[m][n]`; Substring takes `max` over all `dp[i][j]`",
        explanation: "LCS is monotonic along rows/columns so dp[m][n] is the global maximum; Substring resets to 0 on mismatch so the longest substring can end anywhere."
      },
      {
        id: "qr-dp-lcs-5",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the minimum auxiliary space required to compute ONLY the **length** of the LCS of two strings of lengths `m` and `n`?",
        options: ["`O(m * n)`", "`O(m + n)`", "`O(min(m, n))`", "`O(1)`"],
        correctOptionIndex: 2,
        answer: "`O(min(m, n))`",
        explanation: "Each row depends only on the previous row; orienting the shorter string along columns yields O(min(m, n)) space."
      },
      {
        id: "qr-dp-lcs-6",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the minimum total number of single-character **insertions and deletions** needed to convert string `X` (length `m`) into `Y` (length `n`)?",
        options: [
          "`m + n - LCS(X, Y)`",
          "`m + n - 2 * LCS(X, Y)`",
          "`|m - n| + LCS(X, Y)`",
          "`max(m, n) - LCS(X, Y)`"
        ],
        correctOptionIndex: 1,
        answer: "`m + n - 2 * LCS(X, Y)`",
        explanation: "Delete (m - LCS) characters from X and insert (n - LCS) characters from Y, totaling m + n - 2 * LCS operations."
      }
    ]
  },
  {
    id: "dsa-dp-edit-distance",
    title: "Edit Distance (Levenshtein) & Palindromic Subsequence DP",
    difficulty: "Intermediate",
    estimatedReadMins: 10,
    subtopic: "String & Sequence DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Levenshtein 3-operation recurrence and palindrome DP" },
      { exam: "GATE", priority: "High", note: "Edit Distance base cases, recurrence, and LPS = LCS(S, rev(S))" },
      { exam: "RBI", priority: "Moderate", note: "Spell checkers, fuzzy matching, and DNA mutations" },
      { exam: "TRE", priority: "High", note: "Standard 2D string DP table evaluation" },
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**Edit Distance (Levenshtein Distance)** is the minimum number of single-character **Insert**, **Delete**, or **Replace** operations required to transform string $A[0..m-1]$ into string $B[0..n-1]$. **Longest Palindromic Subsequence (LPS)** is the longest subsequence of a single string $S$ that reads the same forward and backward.",
    whyItExists:
      "Spell-checkers, DNA mutation analysis, and OCR post-processing require quantifying how similar two strings are when characters can be substituted, inserted, or deleted. Likewise, palindrome DP problems (LPS, minimum insertions to make a palindrome) share the same 2D prefix/interval structure.",
    howItWorks:
      "1. **Edit Distance State**: `dp[i][j]` = minimum edits to convert `A[0..i-1]` into `B[0..j-1]`.\n2. **Base Cases**: `dp[i][0] = i` (delete `i` chars) and `dp[0][j] = j` (insert `j` chars).\n3. **Edit Distance Transition**:\n   - If `A[i-1] == B[j-1]`: `dp[i][j] = dp[i-1][j-1]` (0 cost).\n   - Else: `dp[i][j] = 1 + min(dp[i][j-1] /*Insert*/, dp[i-1][j] /*Delete*/, dp[i-1][j-1] /*Replace*/)`.\n4. **LPS via LCS**: `LPS(S) = LCS(S, reverse(S))`.\n5. **LPS via Interval DP**: `dp[l][r] = (S[l] == S[r]) ? 2 + dp[l+1][r-1] : max(dp[l+1][r], dp[l][r-1])`, with `dp[i][i] = 1`.",
    keyDetails: [
      "**Three Neighbor Mapping**: `dp[i][j-1]` corresponds to **Insert** `B[j-1]` into `A`; `dp[i-1][j]` corresponds to **Delete** `A[i-1]`; `dp[i-1][j-1]` corresponds to **Replace** `A[i-1]` with `B[j-1]`.",
      "**Minimum Insertions for Palindrome**: Equal to `n - LPS(S)` (same as minimum deletions to make `S` a palindrome).",
      "**Space Optimization**: Edit Distance needs only `O(min(m, n))` space using a 1D row and a `prevDiag` scalar."
    ],
    formulas: [
      {
        id: "f-dp-edit-distance",
        name: "Levenshtein Edit Distance & LPS Recurrences",
        formula: "dp[i][j] = (A[i-1] == B[j-1]) ? dp[i-1][j-1] : 1 + min(dp[i][j-1], dp[i-1][j], dp[i-1][j-1])",
        variables: "dp[i][j] = min edits for A[0..i-1] -> B[0..j-1]; Insert = dp[i][j-1], Delete = dp[i-1][j], Replace = dp[i-1][j-1]",
        conditions: "Base cases: dp[i][0] = i, dp[0][j] = j for 0 <= i <= m, 0 <= j <= n",
        derivation: "To align the last characters, either they already match (free) or we pay 1 edit and reduce the problem to (i, j-1), (i-1, j), or (i-1, j-1).",
        example: "EditDistance(\"horse\", \"ros\") = 3 (replace h->r, delete r, delete e). LPS(\"bbbab\") = 4 (\"bbbb\").",
        examApplication: "Directly tested in GATE/SEBI for recurrence identification, base-case values, and minimum palindrome insertions (n - LPS)."
      }
    ],
    workedExample: {
      title: "Edit Distance from INTENTION to EXECUTION (or CAT to CUT)",
      scenario: "Convert A = \"CAT\" (m=3) to B = \"CUT\" (n=3), and A = \"SUNDAY\" to B = \"SATURDAY\".",
      expectedOutcome:
        "For `CAT -> CUT`: `C==C` (0), `A!=U` -> replace `A->U` (1), `T==T` (1). Total = 1. For `SUNDAY -> SATURDAY`: insert `A`, insert `T`, replace `N->R` -> minimum edit distance = **3**."
    },
    visual: {
      title: "Edit Distance Decision Tree at State (i, j)",
      caption: "Each non-matching cell branches into Insert, Delete, or Replace and picks the minimum cost.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "state",
            title: "State dp[i][j]",
            subtitle: "A[0..i-1] -> B[0..j-1]",
            items: ["Base: dp[i][0] = i", "Base: dp[0][j] = j"],
            tone: "accent"
          },
          {
            id: "same",
            title: "A[i-1] == B[j-1]",
            subtitle: "Zero Cost",
            items: ["dp[i][j] = dp[i-1][j-1]"],
            tone: "success"
          },
          {
            id: "ops",
            title: "Mismatch: 1 + min(...)",
            subtitle: "Three Operations",
            items: ["Insert: dp[i][j-1]", "Delete: dp[i-1][j]", "Replace: dp[i-1][j-1]"],
            tone: "warn"
          }
        ],
        links: [
          { from: "state", to: "same", label: "Match" },
          { from: "state", to: "ops", label: "Mismatch" }
        ]
      },
      components: [
        { label: "Insert (Left Cell)", desc: "Matches `B[j-1]` by inserting it, leaving `A[0..i-1]` vs `B[0..j-2]`." },
        { label: "Delete (Top Cell)", desc: "Deletes `A[i-1]`, leaving `A[0..i-2]` vs `B[0..j-1]`." },
        { label: "Replace (Diagonal Cell)", desc: "Substitutes `A[i-1]` with `B[j-1]`." }
      ],
      walkthroughSteps: [
        "Fill row 0 with `0, 1, ..., n` and column 0 with `0, 1, ..., m`.",
        "Iterate `i = 1..m` and `j = 1..n`.",
        "Copy diagonal `dp[i-1][j-1]` on match; otherwise take `1 + min(left, top, diagonal)`."
      ]
    },
    examples: [
      {
        title: "Edit Distance and Longest Palindromic Subsequence in Java",
        description: "Standard O(mn) Edit Distance and O(n^2) interval DP for LPS.",
        language: "java",
        code: `public class StringDP {
    public static int editDistance(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],
                                   Math.min(dp[i - 1][j], dp[i][j - 1]));
                }
            }
        }
        return dp[m][n];
    }

    public static int lps(String s) {
        int n = s.length();
        int[][] dp = new int[n][n];
        for (int i = n - 1; i >= 0; i--) {
            dp[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                dp[i][j] = (s.charAt(i) == s.charAt(j))
                    ? 2 + dp[i + 1][j - 1]
                    : Math.max(dp[i + 1][j], dp[i][j - 1]);
            }
        }
        return n == 0 ? 0 : dp[0][n - 1];
    }
}`,
        output: `editDistance("sunday", "saturday") = 3, lps("bbbab") = 4`
      }
    ],
    complexity: {
      timeBest: "O(m * n) for Edit Distance; O(n^2) for LPS",
      timeAverage: "O(m * n)",
      timeWorst: "O(m * n)",
      space: "O(min(m, n)) space-optimized; O(m * n) for full table"
    },
    prosCons: {
      advantages: [
        "Models insertions, deletions, and substitutions uniformly in one recurrence",
        "LPS reduces cleanly to LCS(S, reverse(S))"
      ],
      disadvantages: [
        "Quadratic runtime can bottleneck very long strings (e.g., genome-scale sequences)",
        "Standard Levenshtein assigns equal unit weight to all 3 operations unless customized"
      ],
      useCases: [
        "Autocorrect and fuzzy search engines",
        "DNA sequence alignment and mutation distance",
        "Palindrome partitioning and minimum palindrome insertion problems"
      ]
    },
    examPoints: [
      "Without Replace (only Insert and Delete allowed), Edit Distance equals $m + n - 2 \\cdot \\text{LCS}(A, B)$.",
      "Minimum insertions (or deletions) to make a string $S$ of length $n$ a palindrome is always $n - \\text{LPS}(S)$.",
      "Base cases for Edit Distance are `dp[i][0] = i` and `dp[0][j] = j`, NOT `0` (unlike LCS!)."
    ],
    relatedConceptIds: [
      "dsa-dp-lcs",
      "dsa-dp-memo-vs-tab",
      "dsa-dp-mcm",
      "dsa-dp-1d"
    ],
    quickRevision: [
      {
        id: "qr-dp-edit-1",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the Levenshtein Edit Distance between `\"sunday\"` and `\"saturday\"`?",
        options: ["2", "3", "4", "5"],
        correctOptionIndex: 1,
        answer: "3",
        explanation: "Insert 'a', insert 't', and replace 'n' with 'r' — minimum 3 edits."
      },
      {
        id: "qr-dp-edit-2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In the Edit Distance DP table, what are the correct base cases `dp[i][0]` and `dp[0][j]`?",
        options: [
          "`dp[i][0] = 0` and `dp[0][j] = 0`",
          "`dp[i][0] = i` and `dp[0][j] = j`",
          "`dp[i][0] = 1` and `dp[0][j] = 1`",
          "`dp[i][0] = INF` and `dp[0][j] = INF`"
        ],
        correctOptionIndex: 1,
        answer: "`dp[i][0] = i` and `dp[0][j] = j`",
        explanation: "Converting a length-i string to an empty string takes i deletions, and converting an empty string to length-j takes j insertions."
      },
      {
        id: "qr-dp-edit-3",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which operation corresponds to transitioning from `dp[i-1][j]` to `dp[i][j]` when `A[i-1] != B[j-1]`?",
        options: ["Insert", "Delete", "Replace", "Match"],
        correctOptionIndex: 1,
        answer: "Delete",
        explanation: "Moving from (i-1, j) to (i, j) drops A[i-1], which corresponds to deleting A[i-1]."
      },
      {
        id: "qr-dp-edit-4",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How can the **Longest Palindromic Subsequence (LPS)** of a string `S` be computed using LCS?",
        options: [
          "`LCS(S, S)`",
          "`LCS(S, reverse(S))`",
          "`n - LCS(S, reverse(S))`",
          "`2 * LCS(S, reverse(S))`"
        ],
        correctOptionIndex: 1,
        answer: "`LCS(S, reverse(S))`",
        explanation: "Any subsequence common to S and reverse(S) reads the same forward and backward, so the longest such subsequence is the LPS."
      },
      {
        id: "qr-dp-edit-5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the minimum number of character insertions needed to make `\"abca\"` a palindrome?",
        options: ["0", "1", "2", "3"],
        correctOptionIndex: 1,
        answer: "1",
        explanation: "LPS(\"abca\") is 3 (\"aba\" or \"aca\"), so minimum insertions = n - LPS = 4 - 3 = 1 (e.g., \"abcba\")."
      },
      {
        id: "qr-dp-edit-6",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "If only **Insert** and **Delete** (no Replace) are allowed, Edit Distance between `A` (len `m`) and `B` (len `n`) equals:",
        options: [
          "`max(m, n) - LCS(A, B)`",
          "`m + n - LCS(A, B)`",
          "`m + n - 2 * LCS(A, B)`",
          "`|m - n|`"
        ],
        correctOptionIndex: 2,
        answer: "`m + n - 2 * LCS(A, B)`",
        explanation: "Without Replace, we keep the LCS intact, delete (m - LCS) characters from A, and insert (n - LCS) characters from B."
      }
    ]
  },
  {
    id: "dsa-dp-lis",
    title: "Longest Increasing Subsequence (O(n²) DP vs O(n log n) Binary Search)",
    difficulty: "Intermediate",
    estimatedReadMins: 10,
    subtopic: "String & Sequence DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "LIS recurrence and O(n log n) binary search optimization" },
      { exam: "GATE", priority: "High", note: "Patience sorting tails array vs actual LIS elements trap" },
      { exam: "RBI", priority: "Moderate", note: "Sequence optimization and scheduling variants" },
      { exam: "TRE", priority: "High", note: "Time complexity comparison O(n^2) vs O(n log n)" },
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "Given an array $A[0..n-1]$, the **Longest Increasing Subsequence (LIS)** is the longest subsequence $A[i_1] < A[i_2] < \\dots < A[i_k]$ with $i_1 < i_2 < \\dots < i_k$. It can be solved in $O(n^2)$ via 1D DP or in $O(n \\log n)$ using **Patience Sorting** with binary search.",
    whyItExists:
      "LIS models dependency chains, box/envelope nesting, and scheduling conflicts. While the $O(n^2)$ DP is simple and easy to extend (e.g., counting LIS or Bitonic Subsequence), large constraints ($n \\le 10^5$) require the $O(n \\log n)$ binary search formulation.",
    howItWorks:
      "1. **O(n²) DP**: Define `dp[i]` = length of the LIS **ending at** index `i`. Initialize `dp[i] = 1`. For each `j < i` with `A[j] < A[i]`, update `dp[i] = max(dp[i], dp[j] + 1)`. Answer = `max_i dp[i]`.\n2. **O(n log n) Patience Sorting**: Maintain `tails[]` where `tails[k]` stores the **minimum possible tail value** of an increasing subsequence of length `k + 1`.\n3. **Binary Search Step**: For each `x` in `A`, find the first index `pos` in `tails` with `tails[pos] >= x` (`lower_bound` for strictly increasing; `upper_bound` for non-decreasing).\n4. **Update**: If `pos == tails.size()`, append `x`; else overwrite `tails[pos] = x`. Final LIS length = `tails.size()`.",
    keyDetails: [
      "**Critical Trap**: `tails[]` gives the exact **length** of the LIS, NOT necessarily the actual LIS elements! Overwriting `tails[pos]` can place a later smaller element ahead of an earlier element.",
      "**Strictly vs Non-Decreasing**: Use `lower_bound` (`>= x`) for strictly increasing (`<`), and `upper_bound` (`> x`) for non-decreasing (`<=`).",
      "**LIS via LCS**: `LIS(A)` also equals `LCS(A, sorted_unique(A))`, though that takes $O(n^2)$ time and space."
    ],
    formulas: [
      {
        id: "f-dp-lis",
        name: "LIS O(n^2) Recurrence & O(n log n) Invariant",
        formula: "dp[i] = 1 + max({ dp[j] | 0 <= j < i and A[j] < A[i] }, 0)",
        variables: "dp[i] = length of LIS ending at index i; tails[k] = smallest ending value of any LIS of length k + 1",
        conditions: "Strictly increasing requires A[j] < A[i] (and lower_bound on tails); non-decreasing uses <= (and upper_bound)",
        derivation: "Every increasing subsequence ending at i extends some shorter increasing subsequence ending at j < i with A[j] < A[i]. In Patience Sorting, smaller tails are strictly better because they allow more future extensions.",
        example: "A = [10, 9, 2, 5, 3, 7, 101, 18] -> LIS = [2, 3, 7, 101] (length 4).",
        examApplication: "Frequently tested for O(n^2) vs O(n log n) complexity, lower_bound vs upper_bound, and the tails[] content trap."
      }
    ],
    workedExample: {
      title: "Tracing Patience Sorting tails[] on [10, 9, 2, 5, 3, 7, 101, 18]",
      scenario: "Maintain tails[] using lower_bound for each incoming element.",
      expectedOutcome:
        "`10 -> [10]`, `9 -> [9]`, `2 -> [2]`, `5 -> [2, 5]`, `3 -> [2, 3]`, `7 -> [2, 3, 7]`, `101 -> [2, 3, 7, 101]`, `18 -> [2, 3, 7, 18]`. Final length = `tails.size() = 4`."
    },
    visual: {
      title: "Patience Sorting Binary Search Steps on [10, 9, 2, 5, 3, 7, 101, 18]",
      caption: "Each step either extends tails[] or replaces the smallest element >= x via lower_bound.",
      spec: {
        kind: "state-steps",
        steps: [
          { stepTitle: "x = 10, 9, 2 (replace tails[0])", cells: [{ label: "2", highlight: "accent" }] },
          { stepTitle: "x = 5 (append)", cells: [{ label: "2", highlight: "dim" }, { label: "5", highlight: "accent" }] },
          { stepTitle: "x = 3 (replace 5)", cells: [{ label: "2", highlight: "dim" }, { label: "3", highlight: "warn" }] },
          { stepTitle: "x = 7, 101 (append)", cells: [{ label: "2", highlight: "dim" }, { label: "3", highlight: "dim" }, { label: "7", highlight: "accent" }, { label: "101", highlight: "accent" }] },
          { stepTitle: "x = 18 (replace 101 -> len=4)", cells: [{ label: "2", highlight: "success" }, { label: "3", highlight: "success" }, { label: "7", highlight: "success" }, { label: "18", highlight: "success" }] }
        ]
      },
      components: [
        { label: "Sorted Invariant", desc: "`tails[]` is always strictly increasing, enabling $O(\\log n)$ binary search." },
        { label: "Length vs Sequence", desc: "`tails.size()` is exact LIS length; actual sequence needs parent pointers." }
      ],
      walkthroughSteps: [
        "Start with empty `tails`.",
        "For each `x`, binary search `lower_bound(tails, x)`.",
        "Append if `x` exceeds all tails; otherwise replace `tails[pos] = x`."
      ]
    },
    comparisonTable: {
      title: "LIS: O(n^2) DP vs O(n log n) Patience Sorting",
      headers: ["Aspect", "O(n^2) Standard DP", "O(n log n) Binary Search (Patience Sorting)"],
      rows: [
        ["Time Complexity", "O(n^2)", "O(n log n)"],
        ["Space Complexity", "O(n) for dp[]", "O(n) for tails[] (O(n) extra for parent pointers if reconstructing)"],
        ["Ease of Reconstruction", "Direct via parent[] or backward scan", "Requires parent[] and index tracking"],
        ["Counting # of LIS", "Simple (maintain count[i] alongside dp[i])", "Requires Fenwick/Segment Tree or DAG"],
        ["Max Practical n", "n <= 5,000", "n <= 200,000+"]
      ]
    },
    examples: [
      {
        title: "LIS in O(n log n) using lower_bound in C++",
        description: "Computes strictly increasing LIS length in O(n log n) time and O(n) space.",
        language: "cpp",
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int lengthOfLIS(const std::vector<int>& nums) {
    std::vector<int> tails;
    for (int x : nums) {
        auto it = std::lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return static_cast<int>(tails.size());
}

int main() {
    std::cout << lengthOfLIS({10, 9, 2, 5, 3, 7, 101, 18}) << "\\n";
    return 0;
}`,
        output: `4`
      }
    ],
    complexity: {
      timeBest: "O(n log n) with binary search (O(n^2) for standard DP)",
      timeAverage: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(n)"
    },
    prosCons: {
      advantages: [
        "O(n log n) scales effortlessly to n = 10^5+",
        "O(n^2) DP easily generalizes to Longest Bitonic Subsequence and Max Sum Increasing Subsequence"
      ],
      disadvantages: [
        "tails[] alone does not hold the valid LIS sequence without parent pointers",
        "Weighted LIS (Maximum Sum Increasing Subsequence) cannot directly use plain tails[] without a Fenwick/Segment Tree"
      ],
      useCases: [
        "Russian Doll Envelopes (2D LIS after sorting)",
        "Longest Bitonic Subsequence (LIS from left + LIS from right - 1)",
        "Minimum deletions to sort an array (n - LIS)"
      ]
    },
    examPoints: [
      "Minimum number of deletions to make an array strictly increasing is $n - \\text{LIS}(A)$.",
      "Patience sorting's `tails[]` is ALWAYS sorted, which is why binary search works, even though `tails[]` may not be a valid subsequence of `A`.",
      "For **Longest Bitonic Subsequence**, compute `lis[i]` (left-to-right) and `lds[i]` (right-to-left) and maximize `lis[i] + lds[i] - 1`."
    ],
    relatedConceptIds: [
      "dsa-dp-1d",
      "dsa-dp-lcs",
      "dsa-dp-memo-vs-tab",
      "dsa-dp-mcm"
    ],
    quickRevision: [
      {
        id: "qr-dp-lis-1",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the optimal time complexity to find the **length** of the Longest Increasing Subsequence of an array of `n` integers?",
        options: ["`O(n)`", "`O(n log n)`", "`O(n^2)`", "`O(2^n)`"],
        correctOptionIndex: 1,
        answer: "`O(n log n)`",
        explanation: "Using Patience Sorting with binary search (lower_bound) on the tails array reduces the inner O(n) scan to O(log n), giving O(n log n) total."
      },
      {
        id: "qr-dp-lis-2",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "After processing `[3, 10, 2, 1, 20]` with the `tails[]` Patience Sorting algorithm, what are the contents of `tails[]`?",
        options: ["`[3, 10, 20]`", "`[1, 10, 20]`", "`[1, 2, 20]`", "`[2, 10, 20]`"],
        correctOptionIndex: 1,
        answer: "`[1, 10, 20]`",
        explanation: "3->[3]; 10->[3,10]; 2 replaces 3->[2,10]; 1 replaces 2->[1,10]; 20 appends->[1,10,20]. Notice [1,10,20] is NOT a valid subsequence, yet its length 3 is exact!"
      },
      {
        id: "qr-dp-lis-3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which statement about the `tails[]` array in `O(n log n)` LIS is **TRUE**?",
        options: [
          "`tails[]` always equals the actual LIS elements",
          "`tails[]` is always sorted and `tails.size()` equals the LIS length",
          "`tails[]` requires `O(n^2)` space",
          "`tails[]` cannot handle negative numbers"
        ],
        correctOptionIndex: 1,
        answer: "`tails[]` is always sorted and `tails.size()` equals the LIS length",
        explanation: "tails[k] stores the smallest tail of an increasing subsequence of length k+1, which is strictly increasing with k, though elements may come from out-of-order indices."
      },
      {
        id: "qr-dp-lis-4",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "To adapt `O(n log n)` LIS to find the **Longest Non-Decreasing Subsequence** (`<=`), which binary search function should be used?",
        options: [
          "`lower_bound` (first element `>= x`)",
          "`upper_bound` (first element `> x`)",
          "Linear scan from right",
          "`binary_search` returning boolean"
        ],
        correctOptionIndex: 1,
        answer: "`upper_bound` (first element `> x`)",
        explanation: "For non-decreasing subsequences, equal elements are allowed to extend the sequence, so we only replace elements strictly greater than x."
      },
      {
        id: "qr-dp-lis-5",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the length of the LIS of `[50, 3, 10, 7, 40, 80]`?",
        options: ["3", "4", "5", "6"],
        correctOptionIndex: 1,
        answer: "4",
        explanation: "The LIS is [3, 7, 40, 80] (or [3, 10, 40, 80]), which has length 4."
      },
      {
        id: "qr-dp-lis-6",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the minimum number of elements to delete from an array of size `n` so that the remaining elements are strictly increasing?",
        options: ["`LIS(A)`", "`n - LIS(A)`", "`n / 2`", "`n - LCS(A, A)`"],
        correctOptionIndex: 1,
        answer: "`n - LIS(A)`",
        explanation: "Keeping the longest strictly increasing subsequence of length LIS(A) minimizes the number of deleted elements to n - LIS(A)."
      }
    ]
  },
  {
    id: "dsa-dp-grid",
    title: "2D Grid & Path DP (Unique Paths, Obstacles, Min Path Sum & Triangle)",
    difficulty: "Intermediate",
    estimatedReadMins: 9,
    subtopic: "Grid & Interval DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "Grid path counting, obstacle zeroing, and min-cost path DP" },
      { exam: "GATE", priority: "High", note: "Combinatorial C(m+n-2, m-1) vs DP with obstacles" },
      { exam: "RBI", priority: "Moderate", note: "Matrix traversal and routing cost minimization" },
      { exam: "TRE", priority: "High", note: "2D DP state transitions and space optimization" },
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**2D Grid & Path DP** solves counting and optimization problems on an $m \\times n$ matrix (or triangular array) where movement is restricted to acyclic directions—typically **Right** $(i, j+1)$ and **Down** $(i+1, j)$—so every cell $(i, j)$ depends only on its top $(i-1, j)$ and left $(i, j-1)$ neighbors.",
    whyItExists:
      "Because moves only go Right or Down, the grid forms a **DAG (Directed Acyclic Graph)**. While an obstacle-free grid has a closed-form binomial formula $\\binom{m+n-2}{m-1}$, adding **blocked cells**, **cell weights (Min Path Sum)**, or **triangular shapes** breaks combinatorics and requires DP.",
    howItWorks:
      "1. **Unique Paths**: `dp[i][j] = dp[i-1][j] + dp[i][j-1]`, with `dp[0][*] = 1` and `dp[*][0] = 1`.\n2. **Unique Paths with Obstacles**: If `grid[i][j] == 1` (blocked), set `dp[i][j] = 0`; else `dp[i][j] = dp[i-1][j] + dp[i][j-1]`.\n3. **Minimum Path Sum**: `dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])` (first row/col accumulate prefix sums).\n4. **Triangle Minimum Path Sum**: Start from the bottom row `dp[n-1][j] = tri[n-1][j]` and move upward: `dp[i][j] = tri[i][j] + min(dp[i+1][j], dp[i+1][j+1])`.\n5. **Space Optimization**: Replace the 2D table with a single 1D array `dp[0..n-1]` updated left-to-right.",
    keyDetails: [
      "**Obstacle First-Row/Col Trap**: In Unique Paths with Obstacles, once an obstacle appears in row 0 or column 0, ALL subsequent cells in that row/column are unreachable (`0`), not `1`!",
      "**Combinatorial Shortcut**: Without obstacles or weights, Unique Paths from `(0,0)` to `(m-1,n-1)` is $\\binom{m+n-2}{m-1}$ in $O(\\min(m, n))$ time and $O(1)$ space.",
      "**Bottom-Up Triangle**: Solving Triangle bottom-up avoids boundary checks on the jagged right edge and returns `dp[0][0]` cleanly."
    ],
    formulas: [
      {
        id: "f-dp-grid",
        name: "2D Grid Path Counting & Min Path Sum",
        formula: "UniquePaths: dp[i][j] = dp[i-1][j] + dp[i][j-1];  MinPathSum: dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])",
        variables: "m = rows, n = cols; grid[i][j] = cell cost (or obstacle flag in {0, 1})",
        conditions: "Moves restricted to Right (j+1) and Down (i+1); for obstacles, grid[i][j] == 1 forces dp[i][j] = 0",
        derivation: "Every path reaching (i, j) must enter either from above (i-1, j) or from the left (i, j-1), and those two sets of paths are disjoint.",
        example: "3x3 obstacle-free grid: C(3+3-2, 3-1) = C(4, 2) = 6 unique paths.",
        examApplication: "Classic GATE/SEBI question combining binomial counting C(m+n-2, m-1) with DP obstacle handling."
      }
    ],
    workedExample: {
      title: "3x3 Grid with Center Obstacle at (1, 1)",
      scenario: "Count paths from (0, 0) to (2, 2) moving only Right or Down when cell (1, 1) is blocked.",
      expectedOutcome:
        "Row 0 = `[1, 1, 1]`. Row 1 = `[1, 0, 1]` (`dp[1][1] = 0`). Row 2 = `[1, 1, 2]`. Total unique paths = **2** (around the top-right or bottom-left)."
    },
    visual: {
      title: "2D Grid DP Dependency and 1D Rolling Array Update",
      caption: "Cell (i, j) reads only top (dp[j] before overwrite) and left (dp[j-1] after overwrite).",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "top",
            title: "Top Cell (i-1, j)",
            subtitle: "dp[j] (old value)",
            items: ["From previous row"],
            tone: "accent"
          },
          {
            id: "left",
            title: "Left Cell (i, j-1)",
            subtitle: "dp[j-1] (new value)",
            items: ["From current row"],
            tone: "accent"
          },
          {
            id: "curr",
            title: "Current Cell (i, j)",
            subtitle: "If not blocked",
            items: ["Count: top + left", "MinSum: cost + min(top, left)"],
            tone: "success"
          }
        ],
        links: [
          { from: "top", to: "curr", label: "Down" },
          { from: "left", to: "curr", label: "Right" }
        ]
      },
      components: [
        { label: "DAG Property", desc: "Top-left to bottom-right ordering guarantees dependencies are already finalized." },
        { label: "1D Compression", desc: "Updating `j` from `0` to `n-1` lets a single 1D array hold both top and left values." }
      ],
      walkthroughSteps: [
        "Initialize 1D `dp[n]` with `dp[0] = 1` (or `grid[0][0]` for Min Path Sum).",
        "Loop `i = 0..m-1` and `j = 0..n-1`.",
        "If `grid[i][j]` is blocked, set `dp[j] = 0`; else add `dp[j-1]` (when `j > 0`)."
      ]
    },
    examples: [
      {
        title: "Unique Paths with Obstacles & Min Path Sum in C++",
        description: "Space-optimized O(n) implementations for both grid DP problems.",
        language: "cpp",
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int uniquePathsWithObstacles(const std::vector<std::vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    std::vector<int> dp(n, 0);
    dp[0] = (grid[0][0] == 0) ? 1 : 0;
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (grid[i][j] == 1) dp[j] = 0;
            else if (j > 0) dp[j] += dp[j - 1];
        }
    }
    return dp[n - 1];
}

int minPathSum(const std::vector<std::vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    std::vector<int> dp(n, 0);
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (i == 0 && j == 0) dp[j] = grid[0][0];
            else if (i == 0) dp[j] = grid[i][j] + dp[j - 1];
            else if (j == 0) dp[j] = grid[i][j] + dp[j];
            else dp[j] = grid[i][j] + std::min(dp[j], dp[j - 1]);
        }
    }
    return dp[n - 1];
}

int main() {
    std::cout << uniquePathsWithObstacles({{0,0,0},{0,1,0},{0,0,0}}) << " "
              << minPathSum({{1,3,1},{1,5,1},{4,2,1}}) << "\\n";
    return 0;
}`,
        output: `2 7`
      }
    ],
    complexity: {
      timeBest: "O(m * n) for DP; O(min(m, n)) for obstacle-free binomial formula",
      timeAverage: "O(m * n)",
      timeWorst: "O(m * n)",
      space: "O(n) with 1D rolling array (O(min(m, n)) if transposed)"
    },
    prosCons: {
      advantages: [
        "Trivial O(n) space optimization using a single 1D array",
        "Handles arbitrary obstacles and non-negative/negative cell weights"
      ],
      disadvantages: [
        "If 4-directional movement (Up/Left/Right/Down) is allowed, DP fails due to cycles—Dijkstra or BFS is required instead"
      ],
      useCases: [
        "Robot grid navigation with blocked cells",
        "Minimum-cost routing on DAG grids and image seam carving",
        "Triangle maximum/minimum path sum"
      ]
    },
    examPoints: [
      "If movement is allowed in all 4 directions (Up, Down, Left, Right), the grid has **cycles** and standard DP does NOT work—use Dijkstra (weighted) or BFS (unweighted).",
      "For an $m \\times n$ grid with no obstacles, total paths = $\\binom{m+n-2}{m-1} = \\frac{(m+n-2)!}{(m-1)!(n-1)!}$.",
      "In **Triangle DP**, bottom-up iteration (`i` from `n-2` down to `0`) eliminates edge-bound checks and gives `O(n)` space."
    ],
    relatedConceptIds: [
      "dsa-dp-intro",
      "dsa-dp-memo-vs-tab",
      "dsa-dp-1d",
      "dsa-dp-mcm"
    ],
    quickRevision: [
      {
        id: "qr-dp-grid-1",
        type: "Numerical",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many unique paths exist from top-left `(0, 0)` to bottom-right `(3, 3)` in a `4 x 4` grid moving only **Right** or **Down**?",
        options: ["12", "16", "20", "24"],
        correctOptionIndex: 2,
        answer: "20",
        explanation: "Total steps = (4-1) + (4-1) = 6, of which 3 are Down: C(6, 3) = 20."
      },
      {
        id: "qr-dp-grid-2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why does standard 2D Grid DP fail if the robot can move **Up, Down, Left, and Right**?",
        options: [
          "The grid becomes too large for memory",
          "Cycles are introduced, violating the DAG/topological ordering requirement of DP",
          "Time complexity becomes `O(n log n)`",
          "Base cases cannot be initialized"
        ],
        correctOptionIndex: 1,
        answer: "Cycles are introduced, violating the DAG/topological ordering requirement of DP",
        explanation: "DP requires an acyclic dependency graph; 4-directional movement creates cycles, requiring shortest-path graph algorithms like Dijkstra."
      },
      {
        id: "qr-dp-grid-3",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In Unique Paths with Obstacles, if `grid[0][2] == 1` (blocked) in a `3 x 5` grid, what should `dp[0][3]` and `dp[0][4]` be?",
        options: ["Both `1`", "Both `0`", "`0` and `1`", "`1` and `0`"],
        correctOptionIndex: 1,
        answer: "Both `0`",
        explanation: "Moving only Right/Down, any cell in row 0 to the right of an obstacle in row 0 is completely unreachable, so its path count is 0."
      },
      {
        id: "qr-dp-grid-4",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the minimum auxiliary space needed to compute **Minimum Path Sum** on an `m x n` grid?",
        options: ["`O(m * n)`", "`O(min(m, n))`", "`O(m + n)`", "`O(1)` if read-only"],
        correctOptionIndex: 1,
        answer: "`O(min(m, n))`",
        explanation: "Each cell only depends on its top and left neighbor, so a single 1D rolling array of size min(m, n) suffices."
      },
      {
        id: "qr-dp-grid-5",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "For the triangle `[[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]`, what is the minimum path sum from top to bottom?",
        options: ["10", "11", "12", "14"],
        correctOptionIndex: 1,
        answer: "11",
        explanation: "The minimum path is 2 -> 3 -> 5 -> 1, which sums to 11."
      },
      {
        id: "qr-dp-grid-6",
        type: "Assertion-Reasoning",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "When computing Unique Paths on a `4 x 4` grid with an obstacle at `(1, 1)`, how many paths remain?",
        options: ["6", "8", "10", "12"],
        correctOptionIndex: 1,
        answer: "8",
        explanation: "Total paths = C(6,3) = 20. Paths passing through (1,1) = C(2,1) * C(4,2) = 2 * 6 = 12. Remaining = 20 - 12 = 8."
      }
    ]
  },
  {
    id: "dsa-dp-mcm",
    title: "Interval DP & Matrix Chain Multiplication (MCM)",
    difficulty: "Advanced",
    estimatedReadMins: 12,
    subtopic: "Grid & Interval DP",
    phaseAlignment: "Both",
    examRelevance: [
      { exam: "SEBI", priority: "High", note: "MCM recurrence, scalar multiplications, and O(n^3) complexity" },
      { exam: "GATE", priority: "High", note: "Repeated PYQ: minimum scalar multiplications & Catalan parenthesizations" },
      { exam: "RBI", priority: "Low", note: "Query optimization and expression evaluation order" },
      { exam: "TRE", priority: "High", note: "MCM time/space complexity and optimal parenthesization" },
    ],
    syllabusTags: ["Algorithms for Problem Solving (10%)", "Data Structures & Algorithms"],
    definition:
      "**Interval DP** solves optimization problems over contiguous subarrays `[i..j]` by splitting at every intermediate pivot `k` (`i <= k < j`). **Matrix Chain Multiplication (MCM)** is its flagship problem: given $n$ matrices $A_1, A_2, \\dots, A_n$ with dimensions $p_0 \\times p_1, p_1 \\times p_2, \\dots, p_{n-1} \\times p_n$, find the parenthesization that minimizes total scalar multiplications.",
    whyItExists:
      "Matrix multiplication is **associative** ($(A_1 A_2) A_3 = A_1 (A_2 A_3)$), yet the cost varies dramatically by parenthesization. Checking all parenthesizations is exponential—equal to the Catalan number $C_{n-1} = \\Omega(4^n / n^{3/2})$—whereas Interval DP solves it in $O(n^3)$ time and $O(n^2)$ space.",
    howItWorks:
      "1. **Cost of Multiplying Two Matrices**: Multiplying an $a \\times b$ matrix by a $b \\times c$ matrix costs $a \\cdot b \\cdot c$ scalar multiplications and produces an $a \\times c$ matrix.\n2. **Define State**: `dp[i][j]` = minimum scalar multiplications to compute $A_i \\cdots A_j$ ($1 \\le i \\le j \\le n$).\n3. **Base Case**: `dp[i][i] = 0` (a single matrix needs 0 multiplications).\n4. **Interval Length Loop**: Iterate chain length `L = 2..n` so smaller intervals are ready before larger ones.\n5. **Split Pivot `k`**: For `i = 1..n-L+1`, `j = i + L - 1`, try every `k` from `i` to `j - 1`:\n   `dp[i][j] = min(dp[i][j], dp[i][k] + dp[k+1][j] + p[i-1] * p[k] * p[j])`.",
    keyDetails: [
      "**Dimension Array Size**: For $n$ matrices, `p` has length $n + 1$, where matrix $A_i$ ($1$-indexed) has dimensions `p[i-1] x p[i]`.",
      "**Catalan Brute Force**: Number of ways to parenthesize $n$ matrices is the $(n-1)$-th Catalan number $C_{n-1} = \\frac{1}{n}\\binom{2n-2}{n-1}$.",
      "**Sibling Interval DP Problems**: Burst Balloons, Minimum Cost to Cut a Stick, Optimal Binary Search Tree (OBST), and Boolean Parenthesization all use the exact same `L = 2..n` outer loop and `k` split."
    ],
    formulas: [
      {
        id: "f-dp-mcm",
        name: "Matrix Chain Multiplication Recurrence",
        formula: "dp[i][j] = min_{i <= k < j} ( dp[i][k] + dp[k+1][j] + p[i-1] * p[k] * p[j] )",
        variables: "A_i has dimensions p[i-1] x p[i]; dp[i][j] = min scalar multiplications for A_i..A_j; split point i <= k < j",
        conditions: "1 <= i <= j <= n; base case dp[i][i] = 0; p has length n + 1",
        derivation: "Any parenthesization of A_i..A_j performs a final outer multiplication between (A_i..A_k) of size p[i-1] x p[k] and (A_{k+1}..A_j) of size p[k] x p[j], costing p[i-1]*p[k]*p[j].",
        example: "p = [10, 30, 5, 60] (3 matrices): (A1*A2)*A3 = 10*30*5 + 10*5*60 = 4500; A1*(A2*A3) = 30*5*60 + 10*30*60 = 27000. Optimal = 4500.",
        examApplication: "High-frequency GATE/SEBI numerical: compute dp[1][n] for 3–5 matrices, or identify the O(n^3) time and Catalan brute-force count."
      }
    ],
    workedExample: {
      title: "MCM on 4 Matrices with p = [40, 20, 30, 10, 30]",
      scenario: "Matrices A1(40x20), A2(20x30), A3(30x10), A4(10x30).",
      expectedOutcome:
        "Length 2: `dp[1][2]=24000`, `dp[2][3]=6000`, `dp[3][4]=9000`. Length 3: `dp[1][3]=14000` (`k=1`: `0+6000+40*20*10`), `dp[2][4]=12000` (`k=3`: `6000+0+20*10*30`). Length 4: `dp[1][4] = 26000` via `(A1(A2 A3))A4`."
    },
    visual: {
      title: "Interval DP Bottom-Up Chain Length Progression",
      caption: "Shorter intervals (L=1, L=2) must be computed before longer intervals (L=3, ..., n) can split at k.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "l1",
            title: "L = 1 (Base Case)",
            subtitle: "Single Matrix",
            items: ["dp[i][i] = 0"],
            tone: "dim"
          },
          {
            id: "l2",
            title: "L = 2 (Pairs)",
            subtitle: "No Split Choice",
            items: ["dp[i][i+1] = p[i-1]*p[i]*p[i+1]"],
            tone: "accent"
          },
          {
            id: "lk",
            title: "L = 3..n (Split at k)",
            subtitle: "i <= k < j",
            items: ["dp[i][k] + dp[k+1][j]", "+ p[i-1]*p[k]*p[j]"],
            tone: "warn"
          },
          {
            id: "ans",
            title: "Final Answer",
            subtitle: "Full Chain",
            items: ["dp[1][n]", "Time O(n^3), Space O(n^2)"],
            tone: "success"
          }
        ],
        links: [
          { from: "l1", to: "l2", label: "L=2" },
          { from: "l2", to: "lk", label: "L=3..n" },
          { from: "lk", to: "ans", label: "L=n" }
        ]
      },
      components: [
        { label: "Length-First Ordering", desc: "Looping over `L` guarantees `dp[i][k]` and `dp[k+1][j]` are finalized before `dp[i][j]`." },
        { label: "Parenthesization Table", desc: "Store `split[i][j] = k` to reconstruct the exact optimal parentheses." }
      ],
      walkthroughSteps: [
        "Set `dp[i][i] = 0` for all `1 <= i <= n`.",
        "For `L = 2` to `n`, slide `[i, j]` with `j = i + L - 1`.",
        "Minimize over all splits `i <= k < j` and return `dp[1][n]`."
      ]
    },
    examples: [
      {
        title: "Matrix Chain Multiplication Tabulation in Java",
        description: "Bottom-up O(n^3) MCM returning minimum scalar multiplications.",
        language: "java",
        code: `public class MCM {
    public static int matrixChainOrder(int[] p) {
        int n = p.length - 1; // number of matrices
        int[][] dp = new int[n + 1][n + 1];
        for (int len = 2; len <= n; len++) {
            for (int i = 1; i <= n - len + 1; i++) {
                int j = i + len - 1;
                dp[i][j] = Integer.MAX_VALUE;
                for (int k = i; k < j; k++) {
                    int cost = dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j];
                    dp[i][j] = Math.min(dp[i][j], cost);
                }
            }
        }
        return dp[1][n];
    }

    public static void main(String[] args) {
        int[] p = {40, 20, 30, 10, 30};
        System.out.println(matrixChainOrder(p));
    }
}`,
        output: `26000`
      }
    ],
    complexity: {
      timeBest: "O(n^3) (O(n log n) exists via Hu-Shing polygon triangulation, rarely needed)",
      timeAverage: "O(n^3)",
      timeWorst: "O(n^3)",
      space: "O(n^2)"
    },
    prosCons: {
      advantages: [
        "Reduces exponential Catalan brute force to O(n^3) polynomial time",
        "Generalizes directly to Burst Balloons, OBST, and Rod/Stick Cutting"
      ],
      disadvantages: [
        "O(n^3) time and O(n^2) space limit n to roughly ~500 in competitive constraints",
        "Cannot be easily space-optimized to O(n) because dp[i][j] reads arbitrary splits k"
      ],
      useCases: [
        "SQL query join-order optimization and tensor contraction in ML compilers",
        "Optimal Binary Search Tree (OBST) construction",
        "Polygon triangulation and Burst Balloons"
      ]
    },
    examPoints: [
      "Three nested loops (`len`, `i`, `k`) give **Time = $O(n^3)$** and **Space = $O(n^2)$**.",
      "Number of distinct ways to parenthesize $n$ matrices is the $(n-1)$-th Catalan number $C_{n-1}$ (for $n=4$ matrices, $C_3 = 5$ ways).",
      "In **Burst Balloons**, `k` represents the **last** balloon burst in `[i..j]` so left and right subproblems remain independent."
    ],
    relatedConceptIds: [
      "dsa-dp-intro",
      "dsa-dp-memo-vs-tab",
      "dsa-dp-edit-distance",
      "dsa-dp-grid"
    ],
    quickRevision: [
      {
        id: "qr-dp-mcm-1",
        type: "Technical",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What are the **time** and **space** complexities of standard DP Matrix Chain Multiplication for `n` matrices?",
        options: [
          "Time `O(n^2)`, Space `O(n)`",
          "Time `O(n^3)`, Space `O(n^2)`",
          "Time `O(2^n)`, Space `O(n^2)`",
          "Time `O(n^2 log n)`, Space `O(n^2)`"
        ],
        correctOptionIndex: 1,
        answer: "Time `O(n^3)`, Space `O(n^2)`",
        explanation: "There are O(n^2) subproblems (i, j), and each subproblem loops over O(n) split points k, yielding O(n^3) time and O(n^2) space."
      },
      {
        id: "qr-dp-mcm-2",
        type: "Numerical",
        difficulty: "Intermediate",
        sourceLabel: "Previous Year (Verified)",
        question: "Given matrices `A1 (10x30)`, `A2 (30x5)`, and `A3 (5x60)`, what is the **minimum** number of scalar multiplications needed to compute `A1 * A2 * A3`?",
        options: ["4500", "9000", "18000", "27000"],
        correctOptionIndex: 0,
        answer: "4500",
        explanation: "(A1 * A2) * A3 costs 10*30*5 + 10*5*60 = 1500 + 3000 = 4500, whereas A1 * (A2 * A3) costs 27000."
      },
      {
        id: "qr-dp-mcm-3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "How many distinct parenthesizations exist for multiplying `n = 4` matrices?",
        options: ["3", "4", "5", "14"],
        correctOptionIndex: 2,
        answer: "5",
        explanation: "The number of parenthesizations for n matrices is the (n-1)-th Catalan number: C_3 = (1/4) * C(6, 3) = 5."
      },
      {
        id: "qr-dp-mcm-4",
        type: "Technical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In bottom-up MCM tabulation, why must the outer loop iterate over **chain length `len = 2..n`** instead of `i = 1..n`?",
        options: [
          "To reduce space complexity to `O(n)`",
          "So that smaller sub-intervals `[i..k]` and `[k+1..j]` are already computed before `[i..j]`",
          "To avoid integer overflow",
          "Because `dp[i][i]` is initialized to infinity"
        ],
        correctOptionIndex: 1,
        answer: "So that smaller sub-intervals `[i..k]` and `[k+1..j]` are already computed before `[i..j]`",
        explanation: "dp[i][j] depends on strictly shorter intervals [i..k] and [k+1..j], so evaluating by increasing interval length satisfies topological order."
      },
      {
        id: "qr-dp-mcm-5",
        type: "Numerical",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "For `p = [40, 20, 30, 10, 30]` (4 matrices), what is the minimum number of scalar multiplications?",
        options: ["20000", "24000", "26000", "30000"],
        correctOptionIndex: 2,
        answer: "26000",
        explanation: "Optimal parenthesization is (A1 * (A2 * A3)) * A4: 20*30*10 + 40*20*10 + 40*10*30 = 6000 + 8000 + 12000 = 26000."
      },
      {
        id: "qr-dp-mcm-6",
        type: "Multi-Concept",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which of the following problems is solved using the same **Interval DP** paradigm as Matrix Chain Multiplication?",
        options: [
          "0/1 Knapsack",
          "Optimal Binary Search Tree (OBST)",
          "Dijkstra Shortest Path",
          "Counting Sort"
        ],
        correctOptionIndex: 1,
        answer: "Optimal Binary Search Tree (OBST)",
        explanation: "OBST chooses a root k in [i..j] and combines optimal left [i..k-1] and right [k+1..j] subtrees in O(n^3) time, mirroring MCM."
      }
    ]
  }
];
