import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_24: DSACodingProblem[] = [
  {
    id: "print-all-primes-till-n",
    sequenceNumber: 451,
    moduleOrder: 20,
    moduleSlug: "maths",
    moduleTitle: "Maths",
    topicId: "maths--sieve-of-eratosthenes",
    topicTitle: "Sieve of Eratosthenes",
    title: "Print all primes till N",
    difficulty: "Core",
    topicTags: ["Mathematics", "Arrays"],
    patternTags: ["Number Theory"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/print-all-primes-till-n",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/print-all-primes-till-n-sieve-of-eratosthenes",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer `n`, return all prime numbers less than or equal to `n` in ascending order. A prime number is an integer greater than 1 whose only positive divisors are 1 and itself.",
      inputFormat: "A single integer `n`.",
      outputFormat:
        "Return a list of all prime integers in the inclusive range `[2, n]` in increasing order.",
      constraints: ["2 <= n <= 5 * 10^5"],
      examples: [
        {
          input: "n = 7",
          output: "[2, 3, 5, 7]",
          explanation:
            "Among integers from 2 to 7, 2, 3, 5, and 7 each have exactly two divisors (1 and themselves), whereas 4 = 2 * 2 and 6 = 2 * 3 are composite.",
        },
        {
          input: "n = 2",
          output: "[2]",
          explanation: "2 is the smallest prime number and the only prime up to 2.",
        },
        {
          input: "n = 10",
          output: "[2, 3, 5, 7]",
          explanation:
            "8, 9, and 10 are composite (divisible by 2 or 3), leaving [2, 3, 5, 7].",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> primeTillN(int n)` | Java: `public ArrayList<Integer> primeTillN(int n)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Trial Division up to sqrt(x) for Each Integer",
      intuition: {
        thinking:
          "To gather every prime up to `n`, the most direct strategy is to test each candidate `x` in `[2, n]` independently for primality. If `x` is composite, at least one of its nontrivial factors cannot exceed `sqrt(x)`.",
        coreIdea:
          "Loop `x` from `2` to `n`. For each `x`, test divisors `d` from `2` while `d * d <= x`; if any `d` divides `x` evenly, discard `x`, otherwise append `x` to the result list.",
        whyItWorks:
          "Every composite number `x = a * b` has `min(a, b) <= sqrt(x)`, because if both `a > sqrt(x)` and `b > sqrt(x)`, then `a * b > x`. Thus checking divisors up to `floor(sqrt(x))` is both necessary and sufficient to decide primality.",
      },
      visual: {
        title: "Independent Trial Division for n = 7",
        caption: "Each candidate x checks divisors d with d^2 <= x; green cells pass all divisor checks.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "2", value: "Prime (no d<=1)", highlight: "success" },
            { index: "3", value: "Prime (no d<=1)", highlight: "success" },
            { index: "4", value: "Comp (d=2)", highlight: "warn" },
            { index: "5", value: "Prime (d=2 X)", highlight: "success" },
            { index: "6", value: "Comp (d=2)", highlight: "warn" },
            { index: "7", value: "Prime (d=2 X)", highlight: "success" },
          ],
          pointers: [
            { label: "x = 5 (check d=2)", cellIndex: 3, color: "success" },
            { label: "x = 6 (div by 2)", cellIndex: 4, color: "warn" },
          ],
          bracket: { from: 0, to: 5, label: "Candidates tested individually from 2 to n" },
        },
        components: [
          {
            label: "Outer Candidate Loop",
            desc: "Tests every integer `x` from `2` to `n` one by one in increasing order.",
          },
          {
            label: "Sqrt Divisor Guard",
            desc: "Tests `d` with `d <= x / d` so `x = 4` stops immediately at `d = 2`, while `x = 7` clears `d = 2` and is confirmed prime.",
          },
        ],
        walkthroughSteps: [
          "Test `x = 2` and `x = 3`: no `d >= 2` satisfies `d * d <= x`, so both are added to primes.",
          "Test `x = 4`: `d = 2` divides 4 (`4 % 2 == 0`), so 4 is rejected immediately.",
          "Test `x = 5`: `d = 2` does not divide 5 and `3 * 3 > 5`, so 5 is prime.",
          "Test `x = 6` (rejected at `d = 2`) and `x = 7` (passes `d = 2`), yielding `[2, 3, 5, 7]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty list `primes`.",
          "If `n < 2`, return `primes` immediately.",
          "For each integer `x` from `2` to `n`, assume `isPrime = true`.",
          "Loop `d` from `2` while `d <= x / d`: if `x % d == 0`, set `isPrime = false` and break.",
          "If `isPrime` remains `true`, append `x` to `primes`; return `primes` after the loop.",
        ],
        pseudocode: `function primeTillN(n):
    primes = []
    for x from 2 to n:
        isPrime = true
        d = 2
        while d * d <= x:
            if x % d == 0:
                isPrime = false
                break
            d += 1
        if isPrime:
            primes.append(x)
    return primes`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> primeTillN(int n) {
        vector<int> primes;
        for (int x = 2; x <= n; ++x) {
            bool isPrime = true;
            // Use d <= x / d to avoid integer multiplication overflow
            for (int d = 2; d <= x / d; ++d) {
                if (x % d == 0) {
                    isPrime = false;
                    break;
                }
            }
            if (isPrime) {
                primes.push_back(x);
            }
        }
        return primes;
    }
};`,
        java: `import java.util.*;

class Solution {
    public ArrayList<Integer> primeTillN(int n) {
        ArrayList<Integer> primes = new ArrayList<>();
        for (int x = 2; x <= n; x++) {
            boolean isPrime = true;
            // Use d <= x / d to avoid potential overflow on large inputs
            for (int d = 2; d <= x / d; d++) {
                if (x % d == 0) {
                    isPrime = false;
                    break;
                }
            }
            if (isPrime) {
                primes.add(x);
            }
        }
        return primes;
    }
}`,
        lineByLineNotes: [
          "Using `d <= x / d` checks the exact condition `d^2 <= x` safely without risking 32-bit overflow.",
          "Breaking as soon as `x % d == 0` avoids testing larger factors once a number is known to be composite.",
        ],
        equivalenceNote:
          "Both C++ and Java iterate over `[2, n]`, test divisors up to `floor(sqrt(x))` identically, and collect primes in ascending order.",
      },
      complexity: {
        time: "O(N * sqrt(N))",
        space: "O(1)",
        timeExplanation:
          "Each of the `N - 1` candidates performs up to `sqrt(x)` trial divisions in the worst case (when `x` is prime), summing to `O(N * sqrt(N))` operations (about `3.5 * 10^8` checks at `N = 5 * 10^5`).",
        spaceExplanation:
          "Uses only constant scalar loop variables aside from the returned prime list.",
      },
    },
    optimized: {
      label: "Sieve of Eratosthenes",
      intuition: {
        thinking:
          "Trial division tests divisors repeatedly for every number, even though multiples of 2, 3, 5, etc. can be crossed out in bulk before we ever test them.",
        coreIdea:
          "Create a boolean array `isPrime[0..n]` initialized to `true` for indices `>= 2`. Iterate `p` from `2` up to `sqrt(n)`: whenever `isPrime[p]` is still `true`, mark every multiple `p^2, p^2 + p, p^2 + 2p, ... <= n` as `false`.",
        whyItWorks:
          "Any composite `m <= n` has a prime factor `p <= sqrt(n)`. Every multiple `k * p` with `k < p` already has a smaller prime factor dividing `k` and was therefore marked earlier, so starting at `p^2` still crosses out every composite in `[2, n]`.",
        bruteForceBottleneck:
          "Testing divisibility for every number up to `n` independently repeats the same divisor checks across hundreds of thousands of candidates.",
        eliminatedWork:
          "Replaces per-number divisor trial loops with direct multi-step array marking from `p^2`, skipping already-marked composites.",
        techniqueUsed: "Sieve of Eratosthenes",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N * sqrt(N))` to `O(N log log N)` at the cost of an `O(N)` boolean sieve array.",
      },
      visual: {
        title: "Sieve of Eratosthenes Marking for n = 7",
        caption: "Starting from p = 2, multiples from p^2 upward are marked composite; unmarked indices >= 2 are prime.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "F" },
            { index: "1", value: "F" },
            { index: "2", value: "T (p=2)", highlight: "success" },
            { index: "3", value: "T (p=3)", highlight: "success" },
            { index: "4", value: "F (2*2)", highlight: "warn" },
            { index: "5", value: "T", highlight: "success" },
            { index: "6", value: "F (2*3)", highlight: "warn" },
            { index: "7", value: "T", highlight: "success" },
          ],
          pointers: [
            { label: "p = 2", cellIndex: 2, color: "accent" },
            { label: "start p^2 = 4", cellIndex: 4, color: "warn" },
          ],
          bracket: { from: 2, to: 7, label: "Remaining true cells: [2, 3, 5, 7]" },
        },
        components: [
          {
            label: "Boolean Sieve Array",
            desc: "Tracks primality status `isPrime[0..n]`, initialized to `true` from index 2 onward.",
          },
          {
            label: "p^2 Multiple Sweeper",
            desc: "When `p = 2`, marks indices `4, 6` false; since `3 * 3 = 9 > 7`, outer sieving terminates immediately.",
          },
        ],
        walkthroughSteps: [
          "Initialize `isPrime[0..7]` to `true`, then set `isPrime[0] = isPrime[1] = false`.",
          "At `p = 2` (`2 * 2 <= 7`), `isPrime[2]` is `true`, so mark `4` and `6` as `false`.",
          "At `p = 3`, `3 * 3 = 9 > 7`, so the sieving loop ends early.",
          "Collect all indices `i` from `2` to `7` where `isPrime[i]` is `true`: `[2, 3, 5, 7]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `n < 2`, return an empty list.",
          "Allocate boolean array `isPrime` of size `n + 1` filled with `true`, and set `isPrime[0] = isPrime[1] = false`.",
          "For `p` from `2` while `p * p <= n`: if `isPrime[p]` is `true`, mark `isPrime[m] = false` for `m = p * p, p * p + p, ... <= n`.",
          "Iterate `i` from `2` to `n` and append `i` to `primes` whenever `isPrime[i]` is `true`.",
          "Return `primes`.",
        ],
        pseudocode: `function primeTillN(n):
    if n < 2: return []
    isPrime = array(n + 1, true)
    isPrime[0] = false
    isPrime[1] = false
    p = 2
    while p * p <= n:
        if isPrime[p]:
            for m from p * p to n step p:
                isPrime[m] = false
        p += 1
    primes = []
    for i from 2 to n:
        if isPrime[i]:
            primes.append(i)
    return primes`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> primeTillN(int n) {
        vector<int> primes;
        if (n < 2) return primes;

        vector<char> isPrime(n + 1, 1);
        isPrime[0] = 0;
        isPrime[1] = 0;

        for (int p = 2; p <= n / p; ++p) {
            if (isPrime[p]) {
                // Multiples smaller than p * p were already cleared by smaller prime factors
                for (int m = p * p; m <= n; m += p) {
                    isPrime[m] = 0;
                }
            }
        }

        for (int i = 2; i <= n; ++i) {
            if (isPrime[i]) {
                primes.push_back(i);
            }
        }
        return primes;
    }
};`,
        java: `import java.util.*;

class Solution {
    public ArrayList<Integer> primeTillN(int n) {
        ArrayList<Integer> primes = new ArrayList<>();
        if (n < 2) return primes;

        boolean[] isPrime = new boolean[n + 1];
        Arrays.fill(isPrime, true);
        isPrime[0] = false;
        isPrime[1] = false;

        for (int p = 2; p <= n / p; p++) {
            if (isPrime[p]) {
                // Multiples below p * p already have a prime factor < p
                for (int m = p * p; m <= n; m += p) {
                    isPrime[m] = false;
                }
            }
        }

        for (int i = 2; i <= n; i++) {
            if (isPrime[i]) {
                primes.add(i);
            }
        }
        return primes;
    }
}`,
        lineByLineNotes: [
          "C++ uses `vector<char>` instead of bit-packed `vector<bool>` for fast byte-level indexing without bit-mask overhead.",
          "Looping `p <= n / p` guarantees `p * p <= n` never overflows signed 32-bit integers.",
        ],
        equivalenceNote:
          "Both C++ and Java run the identical `p^2` Sieve of Eratosthenes over `[0..n]` and collect surviving primes in ascending order.",
      },
      complexity: {
        time: "O(N log log N)",
        space: "O(N)",
        timeExplanation:
          "Crossing out multiples for each prime `p <= sqrt(N)` executes `sum_{p <= sqrt(N)} (N / p) = O(N log log N)` operations, plus an `O(N)` final collection scan.",
        spaceExplanation:
          "The sieve array `isPrime` requires `n + 1` bytes/booleans, which is `~0.5 MB` at `n = 5 * 10^5`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Independent Trial Division up to sqrt(x)",
          optimized: "Sieve of Eratosthenes",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * sqrt(N))",
          optimized: "O(N log log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero extra memory needed beyond the output list.",
          optimized: "Near-linear runtime; easily scales to n = 5 * 10^5 in a few milliseconds.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Too slow (~3.5 * 10^8 checks) near n = 5 * 10^5; repeats divisor work.",
          optimized: "Requires O(N) boolean array in memory.",
        },
      ],
      preferableReason:
        "The Sieve of Eratosthenes reduces runtime from `O(N * sqrt(N))` to near-linear `O(N log log N)` while needing only ~0.5 MB for `n = 5 * 10^5`.",
      tradeoffNote:
        "When `n` is huge (e.g. `10^9`) or only a subrange `[L, R]` is requested, a segmented sieve preserves `O(sqrt(R) + (R - L))` memory instead of `O(R)`.",
    },
    takeaways: {
      keyConcept:
        "Marking multiples of each prime `p` starting at `p^2` eliminates all composites up to `n` in `O(N log log N)` time.",
      algorithmicPattern: "Sieve of Eratosthenes",
      commonMistakes: [
        "Starting the inner marking loop at `2 * p` instead of `p * p`, which redundantly re-marks numbers already eliminated by smaller primes.",
        "Computing `p * p` in 32-bit `int` without guarding `p <= n / p` (or casting to 64-bit), which overflows if `n` approaches `10^5`+ in general sieve templates.",
      ],
      edgeCases: [
        "`n = 2`: smallest valid constraint; outer loop `p <= 2 / p` does not execute and returns `[2]`.",
        "`n` itself is prime (e.g., `n = 7`): inclusive loop `i <= n` must include `n`.",
      ],
      interviewTips: [
        "Explain why `sum_{p <= n} 1/p = O(log log n)` gives the sieve its near-linear bound and why `p <= sqrt(n)` suffices for the outer loop.",
        "Mention the segmented sieve follow-up if the interviewer raises `n` beyond RAM capacity.",
      ],
      relatedProblemIds: [
        "prime-factorisation-of-a-number",
        "count-primes-in-range-l-to-r",
      ],
    },
  },
  {
    id: "prime-factorisation-of-a-number",
    sequenceNumber: 452,
    moduleOrder: 20,
    moduleSlug: "maths",
    moduleTitle: "Maths",
    topicId: "maths--sieve-of-eratosthenes",
    topicTitle: "Sieve of Eratosthenes",
    title: "Prime factorisation of a Number",
    difficulty: "Core",
    topicTags: ["Mathematics", "Bit Manipulation"],
    patternTags: ["Number Theory"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/prime-factorisation-of-a-number",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/prime-factorisation-of-a-number",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `queries` of length `n`, compute the prime factorization of each `queries[i]` and return each factorization in sorted non-decreasing order (including repeated prime factors according to their multiplicity).",
      inputFormat: "An integer array `queries` where each element `queries[i] >= 2`.",
      outputFormat:
        "Return a 2D list where the `i`-th inner list contains the prime factors of `queries[i]` in ascending order.",
      constraints: ["1 <= queries.length <= 10^5", "2 <= queries[i] <= 2 * 10^5"],
      examples: [
        {
          input: "queries = [2, 3, 4, 5, 6]",
          output: "[[2], [3], [2, 2], [5], [2, 3]]",
          explanation:
            "2, 3, and 5 are prime; 4 = 2 * 2 so its sorted factors are [2, 2], and 6 = 2 * 3 gives [2, 3].",
        },
        {
          input: "queries = [7, 12, 18]",
          output: "[[7], [2, 2, 3], [2, 3, 3]]",
          explanation:
            "7 is prime; 12 = 2 * 2 * 3; 18 = 2 * 3 * 3.",
        },
        {
          input: "queries = [15, 20]",
          output: "[[3, 5], [2, 2, 5]]",
          explanation: "15 = 3 * 5 and 20 = 2 * 2 * 5.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> primeFactors(vector<int>& queries)` | Java: `public List<List<Integer>> primeFactors(int[] queries)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Query Trial Division up to sqrt(x)",
      intuition: {
        thinking:
          "Every integer greater than 1 can be factored by repeatedly dividing out its smallest remaining divisor starting from 2. Once all divisors up to `sqrt(x)` are divided out, any leftover value `x > 1` must itself be prime.",
        coreIdea:
          "For each query value `x`, iterate candidate divisor `d` from `2` while `d * d <= x`. Whenever `x % d == 0`, repeatedly divide `x` by `d` and append `d`. After the loop, if `x > 1`, append `x`.",
        whyItWorks:
          "Because divisors are tested in strictly increasing order and divided out completely, any composite `d` has already had its prime factors removed earlier; thus every `d` that divides the remaining `x` is guaranteed to be prime, and factors appear in non-decreasing order.",
      },
      visual: {
        title: "Trial Division Factorization on [7, 12, 18]",
        caption: "Dividing out smaller factors first guarantees non-decreasing order; any remainder > 1 is prime.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Query 1: x = 7",
              statusNote: "d = 2 fails and 3*3 > 7 -> remainder 7 > 1",
              cells: [
                { label: "rem = 7", highlight: "accent" },
                { label: "factors = [7]", highlight: "success" },
              ],
            },
            {
              stepTitle: "Query 2: x = 12",
              statusNote: "Divide by d = 2 twice (12 -> 6 -> 3), then 2*2 > 3 -> append 3",
              cells: [
                { label: "12 / 2 = 6", highlight: "warn" },
                { label: "6 / 2 = 3", highlight: "warn" },
                { label: "rem = 3 -> [2, 2, 3]", highlight: "success" },
              ],
            },
            {
              stepTitle: "Query 3: x = 18",
              statusNote: "Divide by d = 2 once (18 -> 9), then d = 3 twice (9 -> 3 -> 1)",
              cells: [
                { label: "18 / 2 = 9", highlight: "warn" },
                { label: "9 / 3 = 3", highlight: "warn" },
                { label: "factors = [2, 3, 3]", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Exhaustive Division Loop",
            desc: "The `while (x % d == 0)` loop strips all powers of `d` before incrementing `d`.",
          },
          {
            label: "Prime Tail Check",
            desc: "If `x > 1` after `d * d > x`, the remaining `x` has no divisors <= `sqrt(x)` and is the largest prime factor.",
          },
        ],
        walkthroughSteps: [
          "For `x = 7`: `d = 2` does not divide 7 and `3 * 3 > 7`, so append remaining `7` -> `[7]`.",
          "For `x = 12`: `d = 2` divides 12 twice (`12 -> 6 -> 3`), then `2 * 2 > 3` exits and appends `3` -> `[2, 2, 3]`.",
          "For `x = 18`: `d = 2` gives `9`, `d = 3` divides `9 -> 3 -> 1` (appending `3, 3`) -> `[2, 3, 3]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty 2D result list `result`.",
          "For each `q` in `queries`, set `x = q` and create an empty list `factors`.",
          "Loop `d` from `2` while `d <= x / d`: while `x % d == 0`, append `d` to `factors` and set `x /= d`.",
          "If `x > 1` after the loop, append `x` to `factors`.",
          "Append `factors` to `result`; return `result` after processing all queries.",
        ],
        pseudocode: `function primeFactors(queries):
    result = []
    for q in queries:
        x = q
        factors = []
        d = 2
        while d * d <= x:
            while x % d == 0:
                factors.append(d)
                x /= d
            d += 1
        if x > 1:
            factors.append(x)
        result.append(factors)
    return result`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> primeFactors(vector<int>& queries) {
        vector<vector<int>> result;
        result.reserve(queries.size());

        for (int q : queries) {
            vector<int> factors;
            int x = q;
            for (int d = 2; d <= x / d; ++d) {
                while (x % d == 0) {
                    factors.push_back(d);
                    x /= d;
                }
            }
            if (x > 1) {
                factors.push_back(x);
            }
            result.push_back(std::move(factors));
        }
        return result;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> primeFactors(int[] queries) {
        List<List<Integer>> result = new ArrayList<>(queries.length);
        for (int q : queries) {
            List<Integer> factors = new ArrayList<>();
            int x = q;
            for (int d = 2; d <= x / d; d++) {
                while (x % d == 0) {
                    factors.add(d);
                    x /= d;
                }
            }
            if (x > 1) {
                factors.add(x);
            }
            result.add(factors);
        }
        return result;
    }
}`,
        lineByLineNotes: [
          "Testing `d <= x / d` dynamically shrinks the upper bound as `x` is divided down by smaller prime factors.",
          "Checking `if (x > 1)` after the loop captures any single prime factor larger than `sqrt(q)`.",
        ],
        equivalenceNote:
          "Both C++ and Java apply identical trial division per query, stripping prime powers in ascending order.",
      },
      complexity: {
        time: "O(Q * sqrt(M))",
        space: "O(1)",
        timeExplanation:
          "With `Q` queries up to `M = max(queries[i])`, a prime query takes `sqrt(M)` checks, leading to `O(Q * sqrt(M))` total time (~`4.5 * 10^7` steps worst-case).",
        spaceExplanation:
          "No auxiliary tables are allocated beyond the returned output structure.",
      },
    },
    optimized: {
      label: "Smallest Prime Factor (SPF) Sieve",
      intuition: {
        thinking:
          "When `queries` has up to `10^5` numbers all bounded by `2 * 10^5`, testing trial divisors up to `sqrt(x)` on every query wastes effort—especially on large prime numbers. If we precompute the smallest prime factor `spf[x]` for every integer up to `max(queries)`, we can jump straight to the next prime factor in `O(1)` per division.",
        coreIdea:
          "Build an array `spf[0..maxVal]` initialized with `spf[i] = i`. Using a Sieve of Eratosthenes loop for `i = 2 .. sqrt(maxVal)`, whenever `spf[i] == i` (meaning `i` is prime), update `spf[j] = i` for all multiples `j = i^2, i^2 + i, ...` that still have `spf[j] == j`. Then factorize each `x` by repeating `append(spf[x]); x /= spf[x]` until `x == 1`.",
        whyItWorks:
          "Because primes `i` are processed in increasing order and only overwrite entries where `spf[j] == j`, every composite `j` receives its true smallest prime factor. Consequently, `spf[x]` is always the minimum prime dividing `x`, so dividing `x` by `spf[x]` yields prime factors in non-decreasing order in at most `log2(x)` steps.",
        bruteForceBottleneck:
          "Per-query trial division spends `O(sqrt(M))` iterations per prime query across `Q = 10^5` queries.",
        eliminatedWork:
          "Eliminates trial divisor searching completely at query time—every step directly reads `spf[x]` in `O(1)` and halves `x` or more.",
        techniqueUsed: "Smallest Prime Factor (SPF) Precomputation via Sieve",
        comparisonWithBruteForce:
          "Speeds up each query from `O(sqrt(M))` to `O(log M)` (at most 17 divisions for `M <= 2 * 10^5`) after a single `O(M log log M)` sieve build.",
      },
      visual: {
        title: "SPF Table & Lookup Trace for [7, 12, 18]",
        caption: "Precomputed spf[x] jumps directly from 18 -> 9 -> 3 -> 1 in 3 steps.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "2", value: "spf=2", highlight: "success" },
            { index: "3", value: "spf=3", highlight: "success" },
            { index: "4", value: "spf=2", highlight: "accent" },
            { index: "6", value: "spf=2", highlight: "accent" },
            { index: "7", value: "spf=7", highlight: "success" },
            { index: "9", value: "spf=3", highlight: "warn" },
            { index: "12", value: "spf=2", highlight: "accent" },
            { index: "18", value: "spf=2", highlight: "warn" },
          ],
          pointers: [
            { label: "18 -> spf=2 (next 9)", cellIndex: 7, color: "warn" },
            { label: "9 -> spf=3 (next 3)", cellIndex: 5, color: "accent" },
            { label: "3 -> spf=3 (done)", cellIndex: 1, color: "success" },
          ],
          bracket: { from: 0, to: 7, label: "Each step divides x by spf[x] until x == 1" },
        },
        components: [
          {
            label: "SPF Sieve Array",
            desc: "Stores `spf[x] = smallest prime dividing x` up to `max(queries)`.",
          },
          {
            label: "O(log x) Factorization Chain",
            desc: "For `x = 12`: `spf[12]=2 -> 6`, `spf[6]=2 -> 3`, `spf[3]=3 -> 1`, yielding `[2, 2, 3]`.",
          },
        ],
        walkthroughSteps: [
          "Compute `maxVal = max(queries)` (here `18`) and initialize `spf[i] = i` for `0..18`.",
          "Sieve `i = 2`: set `spf[4]=2, spf[6]=2, ..., spf[12]=2, ..., spf[18]=2`; sieve `i = 3`: set `spf[9]=3` (skipping `12, 18` where `spf != j`).",
          "Answer `7`: `spf[7] = 7`, `7 / 7 = 1` -> `[7]`.",
          "Answer `12`: `12 -> 6 -> 3 -> 1` gives `[2, 2, 3]`; answer `18`: `18 -> 9 -> 3 -> 1` gives `[2, 3, 3]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `queries` is empty, return an empty list; otherwise find `maxVal = max(queries)`.",
          "Create integer array `spf` of size `maxVal + 1` and initialize `spf[i] = i`.",
          "For `i` from `2` while `i <= maxVal / i`: if `spf[i] == i`, iterate `j = i * i` up to `maxVal` in steps of `i` and set `spf[j] = i` whenever `spf[j] == j`.",
          "For each `q` in `queries`, initialize `x = q` and an empty list `factors`; while `x > 1`, append `spf[x]` and set `x /= spf[x]`.",
          "Collect all factor lists into `result` and return `result`.",
        ],
        pseudocode: `function primeFactors(queries):
    if queries is empty: return []
    maxVal = max(queries)
    spf = [0, 1, ..., maxVal]
    i = 2
    while i * i <= maxVal:
        if spf[i] == i:
            for j from i * i to maxVal step i:
                if spf[j] == j:
                    spf[j] = i
        i += 1
    result = []
    for q in queries:
        factors = []
        x = q
        while x > 1:
            factors.append(spf[x])
            x /= spf[x]
        result.append(factors)
    return result`,
      },
      code: {
        cpp: `#include <algorithm>
#include <numeric>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> primeFactors(vector<int>& queries) {
        vector<vector<int>> result;
        if (queries.empty()) return result;

        int maxVal = *max_element(queries.begin(), queries.end());
        vector<int> spf(maxVal + 1);
        iota(spf.begin(), spf.end(), 0);

        for (int i = 2; i <= maxVal / i; ++i) {
            if (spf[i] == i) {
                for (int j = i * i; j <= maxVal; j += i) {
                    if (spf[j] == j) {
                        spf[j] = i;
                    }
                }
            }
        }

        result.reserve(queries.size());
        for (int q : queries) {
            vector<int> factors;
            int x = q;
            while (x > 1) {
                factors.push_back(spf[x]);
                x /= spf[x];
            }
            result.push_back(std::move(factors));
        }
        return result;
    }
};`,
        java: `import java.util.*;

class Solution {
    public List<List<Integer>> primeFactors(int[] queries) {
        List<List<Integer>> result = new ArrayList<>(queries.length);
        if (queries.length == 0) return result;

        int maxVal = 0;
        for (int q : queries) {
            if (q > maxVal) maxVal = q;
        }

        int[] spf = new int[maxVal + 1];
        for (int i = 0; i <= maxVal; i++) {
            spf[i] = i;
        }

        for (int i = 2; i <= maxVal / i; i++) {
            if (spf[i] == i) {
                for (int j = i * i; j <= maxVal; j += i) {
                    if (spf[j] == j) {
                        spf[j] = i;
                    }
                }
            }
        }

        for (int q : queries) {
            List<Integer> factors = new ArrayList<>();
            int x = q;
            while (x > 1) {
                factors.add(spf[x]);
                x /= spf[x];
            }
            result.add(factors);
        }
        return result;
    }
}`,
        lineByLineNotes: [
          "Guard `if (spf[j] == j)` ensures `spf[j]` keeps the smallest prime factor rather than being overwritten by a larger prime factor later.",
          "Sizing `spf` dynamically to `max(queries)` avoids allocating all `2 * 10^5` entries when inputs are small.",
        ],
        equivalenceNote:
          "Both C++ and Java precompute the identical `spf` table up to `max(queries)` and divide `x` by `spf[x]` until `x == 1`.",
      },
      complexity: {
        time: "O(M log log M + Q log M)",
        space: "O(M)",
        timeExplanation:
          "Precomputing `spf` up to `M = max(queries)` takes `O(M log log M)`, and each of the `Q` queries performs at most `floor(log2(M))` divisions (`<= 17` for `M <= 2 * 10^5`).",
        spaceExplanation:
          "Stores the integer `spf` array of length `M + 1` (~800 KB at `M = 2 * 10^5`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Independent Trial Division per Query",
          optimized: "Smallest Prime Factor (SPF) Sieve",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(Q * sqrt(M))",
          optimized: "O(M log log M + Q log M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Minimal memory; handles huge isolated values up to 10^12 without a sieve.",
          optimized: "Blazing-fast O(log M) query factorization; naturally outputs sorted factors.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeats divisor work across up to 10^5 queries.",
          optimized: "Requires O(M) memory, unsuitable if queries[i] can reach 10^9.",
        },
      ],
      preferableReason:
        "With up to `10^5` queries bounded by `2 * 10^5`, the SPF sieve amortizes sieving once and factors every query in at most 17 divisions.",
      tradeoffNote:
        "If `queries` had only a handful of very large numbers (`>= 10^8`), trial division (or Pollard's rho) would beat SPF in both memory and total time.",
    },
    takeaways: {
      keyConcept:
        "Precomputing `spf[x]` lets you peel off the smallest prime factor in `O(1)` per step, guaranteeing sorted prime factors in `O(log x)` time.",
      algorithmicPattern: "Smallest Prime Factor (SPF) Sieve",
      commonMistakes: [
        "Overwriting `spf[j] = i` unconditionally without `if (spf[j] == j)`, which stores the largest prime factor <= `sqrt(M)` instead of the smallest and breaks sorted output order.",
        "Forgetting `if (x > 1)` in the trial-division fallback when `x` has a prime factor greater than `sqrt(q)`.",
      ],
      edgeCases: [
        "Prime query values (e.g., `2`, `7`, `199999`): `spf[p] == p`, so the while loop runs once and returns `[p]`.",
        "Powers of 2 (e.g., `16 = 2 * 2 * 2 * 2`): repeated `spf[x]` lookups yield `[2, 2, 2, 2]` in exact multiplicity.",
      ],
      interviewTips: [
        "Highlight why `spf[x]` naturally guarantees ascending factor order without calling `sort()` after factorization.",
        "Explain the constraint threshold: `M <= 2 * 10^5` fits cleanly in L2/L3 cache (`~800 KB`), making SPF ideal.",
      ],
      relatedProblemIds: [
        "print-all-primes-till-n",
        "count-primes-in-range-l-to-r",
      ],
    },
  },
  {
    id: "count-primes-in-range-l-to-r",
    sequenceNumber: 453,
    moduleOrder: 20,
    moduleSlug: "maths",
    moduleTitle: "Maths",
    topicId: "maths--sieve-of-eratosthenes",
    topicTitle: "Sieve of Eratosthenes",
    title: "Count primes in range L to R",
    difficulty: "Pro",
    topicTags: ["Mathematics", "Bit Manipulation"],
    patternTags: ["Number Theory"],
    source: {
      platform: "takeUforward",
      practiceUrl:
        "https://takeuforward.org/practice/dsa/count-primes-in-range-l-to-r",
      leetcodeUrl: "https://leetcode.com/problems/count-primes/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/count-primes-in-range-l-to-r",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a 2D array `queries` of dimensions `n * 2`, where each entry `[L, R]` specifies an inclusive range `[queries[i][0], queries[i][1]]`, return an array containing the count of prime numbers in `[L, R]` for each query.",
      inputFormat:
        "A list/array `queries` of `n` pairs `[L, R]` representing inclusive integer intervals.",
      outputFormat:
        "Return an integer list of length `n` where the `i`-th element is the number of primes `p` satisfying `L <= p <= R`.",
      constraints: [
        "1 <= queries.length <= 10^5",
        "1 <= queries[i][0] <= queries[i][1] <= 10^5",
      ],
      examples: [
        {
          input: "queries = [[2, 5], [4, 7]]",
          output: "[3, 2]",
          explanation:
            "Primes in [2, 5] are {2, 3, 5} (count = 3). Primes in [4, 7] are {5, 7} (count = 2).",
        },
        {
          input: "queries = [[1, 7], [3, 7]]",
          output: "[4, 3]",
          explanation:
            "Primes in [1, 7] are {2, 3, 5, 7} (count = 4, since 1 is not prime). Primes in [3, 7] are {3, 5, 7} (count = 3).",
        },
        {
          input: "queries = [[1, 10], [10, 20]]",
          output: "[4, 4]",
          explanation:
            "Primes in [1, 10] are {2, 3, 5, 7} (4) and primes in [10, 20] are {11, 13, 17, 19} (4).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> primesInRange(vector<vector<int>>& queries)` | Java: `public ArrayList<Integer> primesInRange(ArrayList<int[]> queries)` inside `class Solution`.",
    },
    bruteForce: {
      label: "Per-Range Scan with Trial Division",
      intuition: {
        thinking:
          "Without preprocessing, each query `[L, R]` can simply walk every integer `x` between `L` and `R` and check whether `x` is prime using trial division.",
        coreIdea:
          "For each query `[L, R]`, iterate `x` from `max(2, L)` to `R`. Test if `x` has any divisor `d` in `[2, floor(sqrt(x))]`; increment a counter whenever `x` has no such divisor.",
        whyItWorks:
          "Starting at `max(2, L)` skips `1` (which is non-prime) and directly counts every integer in `[L, R]` passing the exact `sqrt(x)` primality criterion.",
      },
      visual: {
        title: "Per-Query Primality Scan on [[2, 5], [4, 7]]",
        caption: "Each range re-tests overlapping numbers like 4 and 5 from scratch via trial division.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Query 0: [2, 5]",
              statusNote: "Test 2 (P), 3 (P), 4 (C), 5 (P) -> count = 3",
              cells: [
                { label: "2: Prime", highlight: "success" },
                { label: "3: Prime", highlight: "success" },
                { label: "4: Comp", highlight: "warn" },
                { label: "5: Prime", highlight: "success" },
              ],
            },
            {
              stepTitle: "Query 1: [4, 7] (re-checks 4 and 5)",
              statusNote: "Test 4 (C), 5 (P), 6 (C), 7 (P) -> count = 2",
              cells: [
                { label: "4: Comp", highlight: "warn" },
                { label: "5: Prime", highlight: "success" },
                { label: "6: Comp", highlight: "warn" },
                { label: "7: Prime", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Range Iteration [max(2, L), R]",
            desc: "Walks every integer in the query interval independently without sharing work across queries.",
          },
          {
            label: "Repeated Overlapping Work",
            desc: "Values `4` and `5` lie in both `[2, 5]` and `[4, 7]` and get factor-tested twice.",
          },
        ],
        walkthroughSteps: [
          "For query `[2, 5]`, check `2, 3, 4, 5`: primes `{2, 3, 5}` yield count `3`.",
          "For query `[4, 7]`, re-check `4, 5` and check `6, 7`: primes `{5, 7}` yield count `2`.",
          "Return `[3, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty result list `ans`.",
          "For each `[L, R]` in `queries`, set `count = 0`.",
          "Iterate `x` from `max(2, L)` to `R`.",
          "Test divisors `d` from `2` while `d <= x / d`; if no divisor divides `x`, increment `count`.",
          "Append `count` to `ans`; return `ans` after all queries finish.",
        ],
        pseudocode: `function primesInRange(queries):
    ans = []
    for [L, R] in queries:
        count = 0
        for x from max(2, L) to R:
            if isPrime(x):
                count += 1
        ans.append(count)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
    bool isPrime(int x) {
        if (x < 2) return false;
        for (int d = 2; d <= x / d; ++d) {
            if (x % d == 0) return false;
        }
        return true;
    }

public:
    vector<int> primesInRange(vector<vector<int>>& queries) {
        vector<int> ans;
        ans.reserve(queries.size());
        for (const auto& q : queries) {
            int l = max(2, q[0]);
            int r = q[1];
            int count = 0;
            for (int x = l; x <= r; ++x) {
                if (isPrime(x)) ++count;
            }
            ans.push_back(count);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean isPrime(int x) {
        if (x < 2) return false;
        for (int d = 2; d <= x / d; d++) {
            if (x % d == 0) return false;
        }
        return true;
    }

    public ArrayList<Integer> primesInRange(ArrayList<int[]> queries) {
        ArrayList<Integer> ans = new ArrayList<>(queries.size());
        for (int[] q : queries) {
            int l = Math.max(2, q[0]);
            int r = q[1];
            int count = 0;
            for (int x = l; x <= r; x++) {
                if (isPrime(x)) count++;
            }
            ans.add(count);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "`max(2, q[0])` handles queries starting at `1` (or `0`) cleanly since `1` is not prime.",
          "Helper `isPrime` avoids code duplication and returns `false` on the first divisor found.",
        ],
        equivalenceNote:
          "Both C++ and Java apply the exact same `sqrt(x)` primality helper across `[max(2, L), R]` for each query.",
      },
      complexity: {
        time: "O(Q * M * sqrt(M))",
        space: "O(1)",
        timeExplanation:
          "In the worst case where every query spans `[1, M]` (`M = 10^5`), each of the `Q = 10^5` queries tests `M` numbers up to `sqrt(M)` (~`10^{12}` operations, far exceeding 1s).",
        spaceExplanation:
          "Uses only constant scalar variables aside from the output list.",
      },
    },
    optimized: {
      label: "Sieve of Eratosthenes + Prefix Sum Array",
      intuition: {
        thinking:
          "All queries ask for the count of primes over static intervals `[L, R]` within `[1, 10^5]`. Once we know which numbers up to `maxR` are prime, counting primes in any `[L, R]` is just a static range sum over an indicator array `isPrime[i] in {0, 1}`.",
        coreIdea:
          "Find `maxR = max(queries[i][1])`. Run the Sieve of Eratosthenes up to `maxR`, then convert `isPrime` in-place (or into `pref`) so `pref[i]` stores the count of primes in `[0..i]`. Answer each query `[L, R]` in `O(1)` as `pref[R] - pref[L - 1]`.",
        whyItWorks:
          "`pref[R]` counts primes in `[0..R]` and `pref[L - 1]` counts primes in `[0..L - 1]`. Subtracting them leaves the exact count of primes in `[L..R]` (and since `pref[0] = 0`, `L = 1` correctly subtracts `pref[0] = 0`).",
        bruteForceBottleneck:
          "Re-scanning overlapping `[L, R]` intervals and running `sqrt(x)` trial divisions up to `10^5` times causes catastrophic `O(Q * M * sqrt(M))` runtime.",
        eliminatedWork:
          "Eliminates both repeated primality testing (via Sieve) and per-query linear range scanning (via prefix sums), reducing each query to two array lookups.",
        techniqueUsed: "Sieve of Eratosthenes + 1D Prefix Sums",
        comparisonWithBruteForce:
          "Drops total time from `O(Q * M * sqrt(M))` to `O(M log log M + Q)` while keeping memory to a single `O(M)` integer array.",
      },
      visual: {
        title: "Sieve + Prefix Sum Array for queries = [[2, 5], [4, 7]]",
        caption: "Prefix counts pref[0..7] answer [2, 5] as pref[5]-pref[1]=3 and [4, 7] as pref[7]-pref[3]=2 in O(1).",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "0" },
            { index: "1", value: "0 (L-1)" },
            { index: "2", value: "1 (P)", highlight: "success" },
            { index: "3", value: "2 (P)", highlight: "success" },
            { index: "4", value: "2" },
            { index: "5", value: "3 (P)", highlight: "accent" },
            { index: "6", value: "3" },
            { index: "7", value: "4 (P)", highlight: "warn" },
          ],
          pointers: [
            { label: "pref[1]=0", cellIndex: 1, color: "accent" },
            { label: "pref[5]=3", cellIndex: 5, color: "accent" },
            { label: "pref[7]=4", cellIndex: 7, color: "warn" },
          ],
          bracket: { from: 2, to: 5, label: "[2, 5] -> pref[5] - pref[1] = 3 - 0 = 3" },
        },
        components: [
          {
            label: "Prime Prefix Sum Table",
            desc: "`pref[i]` holds the cumulative number of primes `<= i`: `[0, 0, 1, 2, 2, 3, 3, 4]`.",
          },
          {
            label: "O(1) Range Subtraction",
            desc: "Query `[4, 7]` computes `pref[7] - pref[3] = 4 - 2 = 2` without looping.",
          },
        ],
        walkthroughSteps: [
          "Find `maxR = 7` across all queries and run Sieve of Eratosthenes on `[0..7]` -> `isPrime = [0, 0, 1, 1, 0, 1, 0, 1]`.",
          "Compute running prefix sum: `pref = [0, 0, 1, 2, 2, 3, 3, 4]`.",
          "Query `[2, 5]`: `pref[5] - pref[1] = 3 - 0 = 3`.",
          "Query `[4, 7]`: `pref[7] - pref[3] = 4 - 2 = 2`; return `[3, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "If `queries` is empty, return an empty list; otherwise compute `maxR = max(q[1])` across all queries.",
          "Initialize integer array `pref` of size `maxR + 1` with `1` for indices `>= 2` and `0` for indices `0, 1`.",
          "Run the Sieve of Eratosthenes up to `maxR`: for `p` from `2` while `p * p <= maxR`, if `pref[p] == 1`, set `pref[m] = 0` for `m = p * p, p * p + p, ... <= maxR`.",
          "Build prefix sums in-place: for `i` from `1` to `maxR`, set `pref[i] += pref[i - 1]`.",
          "For each `[L, R]` in `queries`, append `pref[R] - (L > 0 ? pref[L - 1] : 0)` to `ans`, and return `ans`.",
        ],
        pseudocode: `function primesInRange(queries):
    if queries is empty: return []
    maxR = max(q[1] for q in queries)
    pref = array(maxR + 1, 1)
    pref[0] = 0
    if maxR >= 1: pref[1] = 0
    p = 2
    while p * p <= maxR:
        if pref[p] == 1:
            for m from p * p to maxR step p:
                pref[m] = 0
        p += 1
    for i from 1 to maxR:
        pref[i] += pref[i - 1]
    ans = []
    for [L, R] in queries:
        left = L > 0 ? pref[L - 1] : 0
        ans.append(pref[R] - left)
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> primesInRange(vector<vector<int>>& queries) {
        vector<int> ans;
        if (queries.empty()) return ans;

        int maxR = 0;
        for (const auto& q : queries) {
            maxR = max(maxR, q[1]);
        }

        // Reuse pref[] first as isPrime (0/1), then convert in-place to prefix counts
        vector<int> pref(maxR + 1, 1);
        pref[0] = 0;
        if (maxR >= 1) pref[1] = 0;

        for (int p = 2; p <= maxR / p; ++p) {
            if (pref[p] == 1) {
                for (int m = p * p; m <= maxR; m += p) {
                    pref[m] = 0;
                }
            }
        }

        for (int i = 1; i <= maxR; ++i) {
            pref[i] += pref[i - 1];
        }

        ans.reserve(queries.size());
        for (const auto& q : queries) {
            int l = q[0];
            int r = q[1];
            int leftCount = (l > 0) ? pref[l - 1] : 0;
            ans.push_back(pref[r] - leftCount);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public ArrayList<Integer> primesInRange(ArrayList<int[]> queries) {
        ArrayList<Integer> ans = new ArrayList<>(queries.size());
        if (queries.isEmpty()) return ans;

        int maxR = 0;
        for (int[] q : queries) {
            if (q[1] > maxR) maxR = q[1];
        }

        // First mark primality (0/1), then accumulate prefix sums in-place
        int[] pref = new int[maxR + 1];
        Arrays.fill(pref, 1);
        pref[0] = 0;
        if (maxR >= 1) pref[1] = 0;

        for (int p = 2; p <= maxR / p; p++) {
            if (pref[p] == 1) {
                for (int m = p * p; m <= maxR; m += p) {
                    pref[m] = 0;
                }
            }
        }

        for (int i = 1; i <= maxR; i++) {
            pref[i] += pref[i - 1];
        }

        for (int[] q : queries) {
            int l = q[0];
            int r = q[1];
            int leftCount = (l > 0) ? pref[l - 1] : 0;
            ans.add(pref[r] - leftCount);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Reusing `pref[]` first for `0/1` primality flags and then accumulating `pref[i] += pref[i - 1]` in-place halves memory allocations.",
          "Using `leftCount = (l > 0) ? pref[l - 1] : 0` keeps the lookup safe even if an input ever passes `L = 0`.",
        ],
        equivalenceNote:
          "Both C++ and Java sieve primes up to `maxR`, build the identical in-place prefix sum array, and evaluate `pref[R] - pref[L - 1]`.",
      },
      complexity: {
        time: "O(M log log M + Q)",
        space: "O(M)",
        timeExplanation:
          "Sieving up to `M = max(queries[i][1])` takes `O(M log log M)`, building prefix sums takes `O(M)`, and each of the `Q` queries answers in `O(1)`.",
        spaceExplanation:
          "Maintains one `int` prefix array of length `M + 1` (~400 KB at `M = 10^5`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Query Range Loop + Trial Division",
          optimized: "Sieve of Eratosthenes + Prefix Sums",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(Q * M * sqrt(M))",
          optimized: "O(M log log M + Q)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(1) auxiliary",
          optimized: "O(M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero preprocessing memory; works if only 1 narrow range `[L, R]` with huge values is queried.",
          optimized: "Answers 10^5 arbitrary ranges in O(1) each after one fast sieve pass.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Unusable when Q and R - L are large (up to 10^12 operations).",
          optimized: "Needs O(M) space, so unbounded R (e.g. 10^12) would require a segmented sieve or Miller-Rabin.",
        },
      ],
      preferableReason:
        "Combining the Sieve of Eratosthenes with a prefix sum array turns every overlapping range query into an `O(1)` subtraction, scaling effortlessly to `10^5` queries.",
      tradeoffNote:
        "If `R` could be up to `10^9` with small `R - L`, a segmented sieve per query or offline Mo/segmented block would replace the global `pref[0..maxR]` array.",
    },
    takeaways: {
      keyConcept:
        "Static range prime counts reduce to `pref[R] - pref[L - 1]` over a Sieve-generated prime indicator array.",
      algorithmicPattern: "Sieve of Eratosthenes + 1D Prefix Sum",
      commonMistakes: [
        "Subtracting `pref[L]` instead of `pref[L - 1]`, which accidentally excludes `L` when `L` itself is prime.",
        "Treating `1` as prime (forgetting `pref[1] = 0`), which overcounts ranges starting at `L = 1` by 1.",
      ],
      edgeCases: [
        "`L = 1` (e.g., `[1, 7]`): `pref[1] = 0` ensures 1 is not counted as prime.",
        "`L == R` on a prime or composite (e.g., `[7, 7]` -> `1`, `[4, 4]` -> `0`): `pref[r] - pref[l - 1]` handles single-element ranges seamlessly.",
      ],
      interviewTips: [
        "Call out the pattern composition explicitly: Sieve handles primality precomputation (`O(M log log M)`), and Prefix Sums handle static inclusive range queries (`O(1)` per query).",
        "Mention reusing the sieve array in-place as `pref` to save an extra `O(M)` allocation.",
      ],
      relatedProblemIds: [
        "print-all-primes-till-n",
        "prime-factorisation-of-a-number",
      ],
    },
  },
];
