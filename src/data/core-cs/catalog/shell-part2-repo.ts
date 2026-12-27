import { CoreCSTopic } from "@/types/core-cs";

export const SHELL_PART2_TOPICS: CoreCSTopic[] = [
  // =========================================================================
  // MODULE 3: Arithmetic, Files, Exit Codes, Pipes & Command Substitution
  // =========================================================================
  {
    id: "shp-arithmetic",
    title: "11. Arithmetic Operations",
    moduleId: "shp-mod-ops",
    moduleTitle: "3. Arithmetic, Files, Exit Codes, Pipes & Command Substitution",
    summary:
      "Integer arithmetic inside Bash ($(( )), (( )), let, and legacy expr), the notorious (( )) exit-code trap when the result evaluates to zero, operator precedence, base conversion, and floating-point arithmetic via bc -l and awk.",
    concepts: [
      {
        id: "shp-arith-integer",
        title: "Integer Arithmetic ($(( )), (( )), let, expr) & the Zero Exit-Status Trap",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Bash Integer Math & Evaluation",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Bash Arithmetic", "SEBI Phase I"],
        definition:
          "Bash evaluates arithmetic strictly on signed 64-bit integers (no decimals). Modern scripts perform integer math with arithmetic expansion $(( expr )) when a value is needed, or arithmetic evaluation (( expr )) when testing conditions or mutating variables—avoiding slow external forks like expr.",
        whyItExists:
          "Shell variables are untyped character strings by default: writing x=5+3 stores the literal text \"5+3\", not 8. Arithmetic constructs force numeric parsing, apply C-like operator precedence, and let scripts count iterations, compute offsets, manipulate bitmasks, and compare numbers cleanly without spawning external processes.",
        howItWorks:
          "1. Arithmetic Expansion $(( expression )): Evaluates expression in integer context and substitutes the numeric result onto the command line. Inside $(( )), variable names do NOT require a leading $ (e.g., $((a + b)) handles empty/unset variables as 0, whereas $(($a + $b)) causes a syntax error if a is empty!).\n2. Arithmetic Evaluation (( expression )): Runs as a compound command that returns an exit status instead of text output. Crucial rule (C-style boolean): if the expression evaluates to NON-ZERO, (( )) exits with status 0 (success/true); if it evaluates to ZERO, (( )) exits with status 1 (failure/false)! Under set -e, statements like count=0; (( count++ )) evaluate to 0 (post-increment returns old value 0!), exit with status 1, and IMMEDIATELY kill the script!\n3. let builtin: Evaluates one or more arithmetic expressions as arguments (let \"sum = a + b\" or let x+=1). Like (( )), it returns exit status 1 when the LAST expression evaluates to 0. Requires quoting around spaces and shell metacharacters (<, >, *).\n4. Legacy expr command: External binary (/usr/bin/expr), POSIX-portable for old /bin/sh scripts. Every token MUST be separated by spaces (expr 2 + 3, never expr 2+3), multiplication * must be escaped (expr 4 \\* 5) to block filename globbing, and parentheses/comparisons (<, >, |, &) also need escaping. Exits 1 when the result is 0 or null.\n5. Division, Modulo & Bases: Integer division truncates toward zero (7 / 2 = 3; -7 / 2 = -3). Exponentiation uses ** (2 ** 10 = 1024). Literal bases follow base#value syntax (16#ff = 255, 2#1010 = 10, 8#10 = 8). Leading zero without # triggers octal parsing: 08 or 09 throws \"value too great for base\"! Fix with 10#$var.",
        keyDetails: [
          "$(( )) substitutes a numeric result; (( )) produces NO stdout and instead sets exit status $? (0 if expression != 0, 1 if expression == 0).",
          "Post-increment trap under set -e: count=0; (( count++ )) yields 0 -> exit code 1 -> script aborts! Use (( ++count )) or count=$(( count + 1 )) instead.",
          "Inside $(( )) and (( )), omit $ before variable names so unset variables safely evaluate to 0 instead of causing syntax errors.",
          "Leading zero literals are treated as octal (base 8): $(( 08 + 1 )) fails with invalid octal error; force decimal with $(( 10#$month + 1 )).",
          "expr is an external command: tokens require spaces (expr 3 + 4), * must be escaped (\\*), and it is far slower than builtin $(( )).",
          "Bash arithmetic overflows silently at signed 64-bit integer limits (-2^63 to 2^63 - 1) and truncates division toward zero (5 / 2 is 2, never 2.5).",
          "Pre-increment (++x) updates then evaluates; post-increment (x++) evaluates original value then updates—critical when checking (( x++ ))."
        ],
        workedExample: {
          title: "Tracing (( x = 0 )) and (( count++ )) Under set -e",
          scenario:
            "A script enables set -e and runs: count=0; (( count++ )); echo \"after=$count\". Compare that with (( ++count )) and count=$(( count + 1 )).",
          expectedOutcome:
            "In (( count++ )), post-increment returns the OLD value (0) as the expression's value, then increments count to 1. Because the expression evaluated to 0, (( )) exits with status 1! With set -e active, Bash aborts BEFORE reaching echo. Changing it to (( ++count )) evaluates to 1 (exit status 0), so echo prints \"after=1\"."
        },
        visual: {
          title: "Arithmetic Evaluation & Exit Status Flow",
          caption: "Comparing $(( expr )) text substitution vs (( expr )) boolean exit status (especially the zero trap).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. count=0; val=$(( count + 5 ))",
                statusNote: "Stdout/Value = \"5\" | Exit $? = 0",
                cells: [
                  { label: "count = 0", highlight: "dim" },
                  { label: "val = 5", highlight: "success" },
                  { label: "$? = 0", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. (( x = 0 ))  [ZERO TRAP!]",
                statusNote: "Expression value is 0 -> Falsy -> Exit $? = 1",
                cells: [
                  { label: "x = 0", highlight: "warn" },
                  { label: "eval = 0 (false)", highlight: "error" },
                  { label: "$? = 1 (ABORTS set -e!)", highlight: "error" }
                ]
              },
              {
                stepTitle: "3. count=0; (( count++ ))",
                statusNote: "Post-increment returns OLD value 0, then sets count=1",
                cells: [
                  { label: "old = 0 -> falsy", highlight: "error" },
                  { label: "count becomes 1", highlight: "accent" },
                  { label: "$? = 1 (TRAP!)", highlight: "error" }
                ]
              },
              {
                stepTitle: "4. count=0; (( ++count ))",
                statusNote: "Pre-increment sets count=1, returns 1 -> Truthy -> Exit $? = 0",
                cells: [
                  { label: "count becomes 1", highlight: "accent" },
                  { label: "new = 1 -> truthy", highlight: "success" },
                  { label: "$? = 0 (SAFE)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "$(( ))", desc: "Arithmetic expansion: replaces itself with the computed integer text; assignment itself succeeds with $? = 0." },
            { label: "(( ))", desc: "Arithmetic evaluation: prints nothing; converts numeric 0 to exit status 1 and non-zero to exit status 0." },
            { label: "count++ vs ++count", desc: "Post-increment evaluates before adding 1 (returns 0 when count starts at 0); pre-increment adds 1 first." }
          ],
          walkthroughSteps: [
            "Variable assignment using $(( )) returns exit code 0 even if the computed numeric value is 0 (e.g., x=$(( 5 - 5 )) gives $? = 0).",
            "Bare (( x = 0 )) evaluates the assignment expression to 0, which Bash treats as false -> $? = 1.",
            "With count=0, (( count++ )) evaluates to 0 before updating count to 1, silently tripping set -e.",
            "Use (( ++count )), (( count += 1 )) (safe when result != 0), or count=$(( count + 1 )) in strict scripts."
          ]
        },
        comparisonTable: {
          title: "Bash Integer Arithmetic Constructs Compared",
          headers: ["Construct", "Produces Output?", "Exit Status When Result = 0", "Portability", "Escaping Needed"],
          rows: [
            ["$(( a + b ))", "Yes (substitutes string)", "0 (if assignment/command succeeds)", "POSIX sh & Bash", "None; omit $ on vars"],
            ["(( a + b ))", "No", "1 (falsy!)", "Bash/ksh/zsh (not /bin/sh)", "None; supports C ops"],
            ["let \"a = b + 1\"", "No", "1 (falsy!)", "Bash builtin", "Quote spaces & * < >"],
            ["expr 2 \\* 3", "Yes (stdout)", "1 (falsy!)", "POSIX external binary", "Spaces required; escape * ( ) < >"]
          ]
        },
        examples: [
          {
            title: "Arithmetic Expansion, Bases, Octal Fix & (( )) Exit-Status Demo",
            description: "Demonstrates $(( )), base conversions, the 10# octal fix, and the exact exit codes of (( x = 0 )) and (( count++ )).",
            language: "bash",
            code: "#!/usr/bin/env bash\na=7; b=2\necho \"div=$(( a / b )) mod=$(( a % b )) pow=$(( b ** 10 ))\"\necho \"hex=$(( 16#ff )) bin=$(( 2#1010 ))\"\n\nmonth=\"08\"\necho \"safe_month=$(( 10#$month + 1 ))\"\n\n(( x = 0 ))\necho \"after (( x = 0 )): x=$x status=$?\"\n\ncount=0\n(( count++ ))\necho \"after (( count++ )): count=$count status=$?\"\n\ncount=0\n(( ++count ))\necho \"after (( ++count )): count=$count status=$?\"\n\nexpr 4 \\* 5\necho \"expr zero result:\"; expr 5 - 5; echo \"expr status=$?\"",
            output: "div=3 mod=1 pow=1024\nhex=255 bin=10\nsafe_month=9\nafter (( x = 0 )): x=0 status=1\nafter (( count++ )): count=1 status=1\nafter (( ++count )): count=1 status=0\n20\nexpr zero result:\n0\nexpr status=1"
          }
        ],
        prosCons: {
          advantages: [
            "$(( )) and (( )) execute in-process (zero fork overhead) and handle C-style precedence cleanly.",
            "Omitting $ inside $(( )) treats unset variables as 0 safely.",
            "Supports bitwise (&, |, ^, ~, <<, >>), ternary (cond ? a : b), and base#num literals."
          ],
          disadvantages: [
            "Integer-only: silently truncates decimals (5/2 -> 2).",
            "(( )) and let return exit code 1 when evaluating to 0, causing unexpected aborts under set -e.",
            "Leading zeros parse as octal (08/09 error) unless guarded with 10#."
          ],
          useCases: [
            "Loop counters, pagination offsets, and array index arithmetic.",
            "Bitmask permission calculations and hex/binary conversions.",
            "Fast integer comparisons inside if (( total >= limit )); then ..."
          ]
        },
        examPoints: [
          "(( x = 0 )) sets x=0 AND returns exit status $? = 1; x=$(( 0 )) sets x=0 AND returns $? = 0.",
          "Under set -e, count=0; (( count++ )) aborts the script because post-increment returns 0 before incrementing.",
          "expr 2+3 prints the literal string \"2+3\"; expr 2 * 3 fails with syntax error due to unescaped glob expansion.",
          "5 / 2 in Bash is 2, and -7 / 2 is -3 (truncation toward zero, NOT floor division).",
          "$(( 08 + 1 )) throws \"value too great for base\" because 0-prefixed literals are octal; use $(( 10#08 + 1 ))."
        ],
        quickRevision: [
          {
            id: "shp-arith-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following Bash snippet print?",
            codeSnippet: {
              language: "bash",
              code: "x=0\n(( x = 5 - 5 ))\necho \"x=$x rc=$?\""
            },
            options: ["x=0 rc=0", "x=0 rc=1", "x=5 rc=0", "Syntax error"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: unlike x=$(( 5 - 5 )), the compound command (( ... )) sets $? to 1 whenever the evaluated expression equals 0.",
              "Correct: the assignment evaluates to 0, stores 0 in x, and (( )) returns exit code 1 (falsy) for a zero result.",
              "Incorrect: 5 - 5 evaluates to 0, not 5.",
              "Incorrect: assignment inside (( )) is valid Bash syntax."
            ],
            answer: "x=0 rc=1",
            explanation: "In Bash, (( expr )) maps numeric 0 to exit status 1 (failure/false) and any non-zero integer to exit status 0 (success/true)."
          },
          {
            id: "shp-arith-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A production script starts with `set -e` and runs the snippet below. Why does it terminate before printing `Done: 1`?",
            codeSnippet: {
              language: "bash",
              code: "set -e\ncount=0\n(( count++ ))\necho \"Done: $count\""
            },
            options: [
              "count++ is invalid syntax in Bash",
              "(( count++ )) evaluates to the old value 0, returning exit status 1, which triggers set -e",
              "set -e forbids mutating integer variables inside (( ))",
              "count must be declared with declare -i before incrementing"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: post-increment ++ is valid inside Bash (( )).",
              "Correct: post-increment yields 0 before updating count to 1, so (( )) exits with status 1 and set -e aborts the script.",
              "Incorrect: set -e only exits on commands returning non-zero status; (( ++count )) would succeed.",
              "Incorrect: declare -i is optional for arithmetic evaluation."
            ],
            answer: "(( count++ )) evaluates to the old value 0, returning exit status 1, which triggers set -e",
            explanation: "Use `(( ++count ))`, `count=$(( count + 1 ))`, or `(( count++ )) || true` when incrementing from 0 under `set -e`."
          },
          {
            id: "shp-arith-q3",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when a directory contains `a.txt` and `b.txt`, and you run `expr 4 * 5` followed by `expr 2+3`?",
            options: [
              "Prints 20 then 5",
              "Prints syntax error on the first command (due to globbing *) and literal `2+3` on the second",
              "Prints 20 then syntax error",
              "Prints syntax error on both commands"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: unescaped * expands to filenames `a.txt b.txt`, and expr needs spaces around +.",
              "Correct: Bash expands `*` to `a.txt b.txt` before expr runs (`expr 4 a.txt b.txt 5`), causing a syntax error; `2+3` is a single string token so expr echoes `2+3`.",
              "Incorrect: `*` is unescaped so the first command fails, and `2+3` prints literally without error.",
              "Incorrect: `expr 2+3` succeeds and prints the literal string `2+3`."
            ],
            answer: "Prints syntax error on the first command (due to globbing *) and literal `2+3` on the second",
            explanation: "Legacy `expr` sees already-expanded shell arguments; operators require whitespace separation and metacharacters like `*` must be escaped as `\\*`."
          },
          {
            id: "shp-arith-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `month=\"08\"; echo $(( month + 1 ))` fail in Bash, and how do you fix it?",
            options: [
              "Quotes force string mode; remove quotes around 08",
              "Leading zero triggers octal parsing (8 is invalid in base 8); use `$(( 10#$month + 1 ))`",
              "Bash forbids adding 1 to two-digit numbers; use expr",
              "Month must be exported before arithmetic expansion"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Bash variables store strings regardless of quotes; `08` still parses as octal.",
              "Correct: numbers starting with `0` are interpreted as base-8 octal constants, where digits 8 and 9 are illegal. Prefixing `10#` forces base 10.",
              "Incorrect: two-digit decimal numbers like `12` work fine because there is no leading zero.",
              "Incorrect: export only affects child process environments, not arithmetic base rules."
            ],
            answer: "Leading zero triggers octal parsing (8 is invalid in base 8); use `$(( 10#$month + 1 ))`",
            explanation: "Always guard zero-padded dates, hours, or IDs (08, 09) with `10#$var` inside Bash arithmetic."
          },
          {
            id: "shp-arith-q5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately evaluates `a=7; b=2` inside Bash?",
            options: [
              "$(( a / b )) outputs 3.5",
              "$(( a / b )) outputs 3 and $(( -7 / 2 )) outputs -4",
              "$(( a / b )) outputs 3 and $(( -7 / 2 )) outputs -3",
              "$(( 2 ** 3 )) outputs 6"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Bash integer arithmetic never produces decimal fractions.",
              "Incorrect: Bash truncates toward zero, not negative infinity, so `-7 / 2` is `-3`, not `-4`.",
              "Correct: Bash uses signed integer division truncated toward zero (`7/2=3`, `-7/2=-3`).",
              "Incorrect: `**` is exponentiation, so `2 ** 3` is `8`."
            ],
            answer: "$(( a / b )) outputs 3 and $(( -7 / 2 )) outputs -3",
            explanation: "C-style integer division in Bash discards the fractional part toward zero. Use `bc -l` or `awk` for floating-point results."
          }
        ]
      },
      {
        id: "shp-arith-float",
        title: "Floating-Point Arithmetic with bc -l and awk",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Decimal Precision & External Calculators",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "bc", "awk", "SEBI Phase I"],
        definition:
          "Because Bash has no native floating-point type, scripts delegate decimal division, percentages, currency, and scientific math to arbitrary-precision `bc` (basic calculator) or `awk` (IEEE 754 double-precision floating-point with printf formatting).",
        whyItExists:
          "System scripts frequently compute disk usage percentages, SLA uptime (99.95%), average API latency, or financial totals. Relying on $(( )) silently drops every digit after the decimal point—turning 99/100 into 0!",
        howItWorks:
          "1. bc Basics & the scale Gotcha: By default, `bc` has `scale=0` for division (so `echo \"5 / 2\" | bc` prints `2`!). Setting `scale=2` sets 2 decimal places for division, sqrt, and modulo. Passing `-l` (`bc -l`) loads the standard math library (s, c, a, l, e, j functions) AND sets `scale=20` automatically.\n2. bc Leading Zero & Rounding Trap: `bc` prints `.5` instead of `0.5` and TRUNCATES rather than rounding! Pipe `bc` output through `printf \"%.2f\\n\"` for leading zero + rounding (note: watch float formatting locale commas).\n3. awk Arithmetic: `awk 'BEGIN { printf \"%.2f\\n\", 5 / 2 }'` executes in IEEE 754 double precision, supports `-v` to inject Bash variables safely without quote-escaping hazards (`awk -v a=\"$x\" -v b=\"$y\" 'BEGIN { printf \"%.4f\\n\", a/b }'`), automatically rounds in `printf`, and handles scientific notation (`1.5e-4`) that `bc` rejects!\n4. Floating-Point Comparisons in Shell: `[ 3.5 -gt 2.1 ]` fails with \"integer expression expected\". Instead use `bc -l` (returns `1` for true, `0` for false — NOTE the opposite of Bash exit status!) or `awk` exit code: `if awk -v u=\"$cpu\" 'BEGIN { exit !(u > 85.5) }'; then ...` (remember `!` flips awk's 1=true to exit 0=success!).",
        keyDetails: [
          "`echo \"5 / 2\" | bc` outputs `2` because default `scale` is 0; set `scale=2;` explicitly or pass `-l` (sets `scale=20`).",
          "`bc` truncates division results and omits leading zero on values in (-1, 1) (prints `.50`); `printf \"%.2f\"` adds the zero and rounds.",
          "`bc` does NOT understand scientific notation like `1.2e-5` (raises syntax error); `awk` handles it natively.",
          "`bc` comparison `3.5 > 2.1` outputs `1` to stdout (true) or `0` (false), NOT a Bash exit code.",
          "With `awk -v`, pass shell variables safely without interpolating untrusted strings directly into code.",
          "In `awk 'BEGIN { exit !(a > b) }'`, the negation `!` converts awk boolean `1` (true) to exit status `0` (shell success)."
        ],
        workedExample: {
          title: "Computing Exact Alert Latency & Comparing Against SLA Threshold",
          scenario:
            "Given total_ms=13450 and reqs=400, compute the average latency to 2 decimal places and check whether it exceeds 33.5 ms.",
          expectedOutcome:
            "In Bash, $(( 13450 / 400 )) wrongly yields 33. Using `bc`: `scale=2; 13450 / 400` outputs `33.62` (truncated from 33.625). Using `awk -v t=13450 -v r=400 'BEGIN { printf \"%.2f\\n\", t/r }'` prints `33.62` or `33.63` (IEEE 754 round-half-to-even). Checking `awk -v v=33.625 'BEGIN { exit !(v > 33.5) }'` exits with status 0 (alert triggered!)."
        },
        visual: {
          title: "Delegating Float Math from Bash to bc / awk",
          caption: "Bash orchestrates strings/integers and delegates decimals to bc (arbitrary precision) or awk (IEEE 754 + printf).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "bash",
                title: "Bash Shell",
                subtitle: "Integer-only",
                items: ["$(( 5 / 2 )) => 2", "No float type", "Holds string vars"],
                tone: "warn"
              },
              {
                id: "bc",
                title: "bc -l",
                subtitle: "Arbitrary Precision",
                items: ["scale=20 default w/ -l", "Truncates; prints .5", "No 1e-5 notation"],
                tone: "accent"
              },
              {
                id: "awk",
                title: "awk BEGIN",
                subtitle: "IEEE 754 Double",
                items: ["Handles -v vars safely", "printf %.2f rounds", "exit !(cond) for if"],
                tone: "success"
              }
            ],
            links: [
              { from: "bash", to: "bc", label: "pipe expr | bc -l" },
              { from: "bash", to: "awk", label: "awk -v x=\"$x\" ..." }
            ]
          },
          components: [
            { label: "Bash Shell", desc: "Fast integer arithmetic; delegates decimal/scientific calculations via command substitution." },
            { label: "bc -l", desc: "Exact arbitrary-precision decimal arithmetic (great for financial/regulatory sums requiring >15 digits)." },
            { label: "awk BEGIN", desc: "Single-process IEEE 754 float math, clean printf formatting, and safe boolean exit codes." }
          ],
          walkthroughSteps: [
            "Keep shell variables as text strings (e.g., total=13450, reqs=400).",
            "Choose `bc -l` when you need arbitrary precision (e.g., 20+ decimal digits or financial exactness).",
            "Choose `awk -v ... 'BEGIN { ... }'` when you want fast rounded formatting, scientific notation, or clean `if` comparisons.",
            "Remember `bc` prints 1/0 to stdout while `awk` returns exit codes via `exit !(cond)`."
          ]
        },
        comparisonTable: {
          title: "Bash vs bc vs awk for Arithmetic",
          headers: ["Feature", "Bash $(( ))", "bc -l", "awk BEGIN"],
          rows: [
            ["Precision", "64-bit signed int", "Arbitrary (set scale=N)", "IEEE 754 double (~15–17 digits)"],
            ["5 / 2 result", "2", "2.50000000000000000000", "2.5"],
            ["Scientific notation (1e-5)", "No (syntax error)", "No (syntax error)", "Yes"],
            ["Formatting / Rounding", "printf %d only", "Truncates; omits leading 0", "Built-in printf %.2f"],
            ["Process overhead", "None (builtin)", "1 fork", "1 fork (often replaces bc+printf)"]
          ]
        },
        examples: [
          {
            title: "Precision, scale, Leading Zero & Float Comparison Patterns",
            description: "Practical examples contrasting bc default scale=0, scale=2, bc -l, and awk -v with float conditionals.",
            language: "bash",
            code: "#!/usr/bin/env bash\necho \"bc default: $(echo '5 / 2' | bc)\"\necho \"bc scale=2: $(echo 'scale=2; 5 / 2' | bc)\"\necho \"bc leading: $(echo 'scale=2; 1 / 4' | bc)\"\necho \"bc formatted: $(printf '%.2f\\n' \"$(echo 'scale=4; 1 / 4' | bc)\")\"\n\ncpu=88.45\n# Safe float comparison with awk\nif awk -v c=\"$cpu\" 'BEGIN { exit !(c > 85.0) }'; then\n  echo \"ALERT: CPU ${cpu}% > 85.0%\"\nfi\n\n# Safe bc comparison (prints 1 or 0 to stdout)\nif [ \"$(echo \"$cpu > 85.0\" | bc -l)\" -eq 1 ]; then\n  echo \"bc confirms breach\"\nfi\n\n# awk division with scientific notation input\nawk -v a=\"1.5e-2\" -v b=\"4\" 'BEGIN { printf \"avg=%.5f\\n\", a / b }'",
            output: "bc default: 2\nbc scale=2: 2.50\nbc leading: .25\nbc formatted: 0.25\nALERT: CPU 88.45% > 85.0%\nbc confirms breach\navg=0.00375"
          }
        ],
        prosCons: {
          advantages: [
            "bc avoids binary floating-point rounding drift (0.1 + 0.2 = 0.3 exactly in base 10).",
            "awk merges variable binding, calculation, rounding, and exit status into one fast call.",
            "Both are widely available across Linux/Unix servers."
          ],
          disadvantages: [
            "Each call spawns a subprocess—avoid calling bc inside a 100,000-line Bash loop; move the loop into awk.",
            "bc might not be installed on ultra-minimal container images (Alpine/busybox).",
            "bc's scale=0 default and missing leading zero trip up beginners constantly."
          ],
          useCases: [
            "Computing percentages, SLA metrics, and latency averages inside monitoring scripts.",
            "Financial/margin precision checks where binary float drift is unacceptable (use bc).",
            "Threshold checks in Cron watchdogs (e.g., load average > 2.5)."
          ]
        },
        examPoints: [
          "`echo \"5 / 2\" | bc` prints `2` (NOT `2.5`) because default `scale` is 0; `-l` sets `scale=20`.",
          "`echo \"scale=2; 1 / 4\" | bc` prints `.25` without a leading zero.",
          "`[ 3.5 -gt 2.1 ]` fails with `integer expression expected`; use `bc` or `awk`.",
          "`bc` evaluates `0.1 + 0.2 == 0.3` to `1` (exact decimal math), whereas awk prints `0` unless rounded (binary float).",
          "Passing `awk -v` prevents code injection compared to `'BEGIN { print '\"$var\"' }'`."
        ],
        quickRevision: [
          {
            id: "shp-arith-f-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of `echo \"5 / 2\" | bc`?",
            options: ["2.5", "2", "2.50", "Syntax error"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: bc defaults to scale=0 for division unless scale=N or -l is given.",
              "Correct: with default scale=0, bc performs integer division and outputs 2.",
              "Incorrect: 2.50 requires explicitly specifying scale=2.",
              "Incorrect: 5 / 2 is valid bc syntax."
            ],
            answer: "2",
            explanation: "Always pass `scale=2;` or the `-l` flag (which sets `scale=20`) when dividing with `bc`."
          },
          {
            id: "shp-arith-f-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo \"scale=2; 1 / 4\" | bc` print?",
            options: ["0.25", ".25", "0", "0.2"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: bc famously omits the leading zero for numbers between -1 and 1.",
              "Correct: bc outputs `.25` directly with no leading zero.",
              "Incorrect: scale=2 retains two fractional digits.",
              "Incorrect: scale=2 preserves both decimal places."
            ],
            answer: ".25",
            explanation: "Wrap `bc` output in `printf \"%.2f\\n\"` when a leading zero or rounding is required."
          },
          {
            id: "shp-arith-f-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `if awk -v x=92.5 'BEGIN { exit (x > 80) }'; then echo HIGH; fi` fail to print `HIGH`?",
            options: [
              "awk cannot compare floats with integers",
              "x > 80 is true (1), so awk exits with status 1, which Bash if treats as false; use exit !(x > 80)",
              "-v requires quotes around 92.5",
              "BEGIN blocks cannot contain exit statements"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: awk converts 80 to float and compares 92.5 > 80 cleanly.",
              "Correct: in awk, boolean true is 1 and shell success is 0. Negating with `!` returns exit 0 on true.",
              "Incorrect: quoting 92.5 is optional when there is no whitespace.",
              "Incorrect: exit inside BEGIN is standard awk idiom for shell tests."
            ],
            answer: "x > 80 is true (1), so awk exits with status 1, which Bash if treats as false; use exit !(x > 80)",
            explanation: "Boolean polarity is inverted between awk expressions (1=true) and POSIX exit codes (0=true)."
          },
          {
            id: "shp-arith-f-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which tool fails to parse scientific notation input like `1.5e-4 + 2.0e-4`?",
            options: ["awk", "python3", "bc", "printf"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: awk parses IEEE 754 scientific notation natively.",
              "Incorrect: Python floats support scientific notation natively.",
              "Correct: bc treats `e` as an identifier/syntax error in literals; use `1.5*10^-4` or awk instead.",
              "Incorrect: printf accepts scientific notation with %e/%f formats."
            ],
            answer: "bc",
            explanation: "Standard `bc` does not support `e`/`E` exponent notation in numeric input, making `awk` safer for logs containing scientific floats."
          },
          {
            id: "shp-arith-f-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You must sum 500,000 floating-point transaction prices from a CSV file in under 1 second. What is the best approach?",
            options: [
              "Loop with `while read` in Bash calling `bc` on every line",
              "Accumulate the sum inside a single `awk` program reading the file once",
              "Convert each line with `expr` inside a for loop",
              "Use Bash $(( )) directly on decimal strings"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: spawning 500,000 `bc` subprocesses takes minutes due to fork/exec overhead.",
              "Correct: a single `awk` invocation processes 500,000 lines in milliseconds without spawning child processes.",
              "Incorrect: expr is integer-only AND spawns 500,000 subprocesses.",
              "Incorrect: $(( )) fails with syntax error on decimals."
            ],
            answer: "Accumulate the sum inside a single `awk` program reading the file once",
            explanation: "For high-volume arithmetic over text files, push the entire loop into `awk` (one process) instead of calling `bc` per line."
          }
        ]
      }
    ]
  },
  {
    id: "shp-file-handling",
    title: "12. File Handling",
    moduleId: "shp-mod-ops",
    moduleTitle: "3. Arithmetic, Files, Exit Codes, Pipes & Command Substitution",
    summary:
      "Defensive file-existence and type checks, whitespace-preserving line iteration (IFS= read -r), safe globbing with nullglob, temp-file lifecycle with mktemp and trap EXIT, whitespace-safe find -print0 | xargs -0, and atomic write-then-mv updates.",
    concepts: [
      {
        id: "shp-file-checks-read",
        title: "File Tests, Safe Line-by-Line Reading & nullglob",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "File Inspection, Reading & Globbing",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "File Handling", "SEBI Phase I"],
        definition:
          "Safe Bash file handling requires quoting every path, choosing the right file-test operator (`-e`, `-f`, `-d`, `-L`, `-r`, `-w`, `-s`), iterating lines with `IFS= read -r line`, and enabling `shopt -s nullglob` so unmatched wildcard globs do not turn into literal strings like `\"*.log\"`.",
        whyItExists:
          "Real filenames contain spaces, leading dashes, newlines, and missing globs. Naive loops like `for line in $(cat file)` split on every space and expand `*`, silently corrupting records; unguarded `for f in *.log` executes once with `f=\"*.log\"` when no logs exist, deleting or failing on a phantom filename.",
        howItWorks:
          "1. File Test Operators: Always double-quote inside `[[ ... ]]` or `[ ... ]`. `-e` exists (follows symlinks; returns false for broken symlink!), `-f` regular file, `-d` directory, `-L` / `-h` symbolic link itself (even if broken!), `-s` exists and size > 0 bytes, `-r`/`-w`/`-x` readable/writable/executable by current user, `f1 -nt f2` newer than, `f1 -ot f2` older than.\n2. Safe Line-by-Line Reading: `while IFS= read -r line || [[ -n \"$line\" ]]; do ... done < \"$file\"`. Three critical pieces: (a) `IFS=` clears field splitting so leading/trailing spaces & tabs stay intact (scoped only to read!); (b) `-r` disables backslash escape interpretation (so `C:\\temp\\a` isn't mangled into `C:tempa`); (c) `|| [[ -n \"$line\" ]]` processes a final line even if the file lacks a trailing newline `\\n`!\n3. Never `for x in $(cat file)`: That splits on all IFS chars (spaces, tabs, newlines) AND performs glob expansion on `*` and `?`.\n4. Safe Globbing (`shopt -s nullglob`): By default, if `*.csv` matches zero files, Bash leaves the pattern literally as `*.csv`. `shopt -s nullglob` makes unmatched globs expand to empty (0 iterations in `for f in *.csv`). Pair with `shopt -s dotglob` if hidden dotfiles should match, and avoid parsing `ls` output.\n5. Leading-Dash Filename Safety: Prefix paths starting with `-` using `./` or pass `--` before positional filenames (e.g., `rm -- \"$file\"` or `for f in ./*.log`).",
        keyDetails: [
          "`-e` returns false for a dangling (broken) symlink, whereas `-L` returns true because the symlink entry itself exists.",
          "In `while IFS= read -r line`, `IFS=` applies only to the `read` command, preserving leading/trailing whitespace without mutating global `IFS`.",
          "Without `-r`, `read` eats backslashes (`foo\\nbar` becomes `foonbar`) and joins lines ending in `\\`.",
          "Without `|| [[ -n \"$line\" ]]`, a final line lacking a trailing newline is silently skipped because `read` returns exit status 1 at EOF.",
          "`shopt -s nullglob` prevents `for f in *.log` from iterating once with literal `f=\"*.log\"` when zero files match.",
          "Never run `for f in $(ls)` or `for line in $(cat f)`: both break on spaces, tabs, and wildcard characters."
        ],
        workedExample: {
          title: "Reading a Config File Containing Spaces, Backslashes & No Final Newline",
          scenario:
            "File `cfg.txt` has line 1: `  path=C:\\logs\\app  ` and line 2 (no trailing newline): `mode=strict`.",
          expectedOutcome:
            "Plain `while read line` strips spaces around line 1, collapses `\\l` and `\\a` to `l` and `a` (`path=C:logsapp`), and DROPS line 2! Safe `while IFS= read -r line || [[ -n \"$line\" ]]` preserves every space, keeps `C:\\logs\\app` intact, and processes `mode=strict`."
        },
        visual: {
          title: "Unsafe `read` vs Safe `IFS= read -r ... || [[ -n $line ]]`",
          caption: "Step-by-step data preservation across tricky whitespace, backslashes, and missing EOF newlines.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Input Line 1: \"  C:\\temp\\a  \"",
                statusNote: "Raw bytes on disk (2 leading/trailing spaces + backslashes)",
                cells: [
                  { label: "␠␠C:\\temp\\a␠␠", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Unsafe: while read line",
                statusNote: "IFS trims spaces; missing -r strips backslashes!",
                cells: [
                  { label: "C:tempa", highlight: "error" },
                  { label: "Line 2 (no \\n): DROPPED", highlight: "error" }
                ]
              },
              {
                stepTitle: "Safe: while IFS= read -r line || [[ -n $line ]]",
                statusNote: "IFS= preserves spaces; -r keeps backslashes; || handles EOF",
                cells: [
                  { label: "␠␠C:\\temp\\a␠␠", highlight: "success" },
                  { label: "Line 2: processed!", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "IFS=", desc: "Temporarily disables word trimming for just the read builtin call." },
            { label: "-r", desc: "Raw mode: prevents backslash from escaping the next character or continuing onto the next line." },
            { label: "|| [[ -n \"$line\" ]]", desc: "Catches the partial buffer read when EOF arrives before a newline character." }
          ],
          walkthroughSteps: [
            "Input bytes flow from stdin (redirected with `< \"$file\"`) into `read`.",
            "With plain `read`, leading/trailing IFS spaces vanish and `\\` characters are stripped.",
            "Adding `IFS=` and `-r` preserves exact line bytes (minus the line terminator).",
            "At EOF without a trailing newline, `read` populates `line` and returns 1; `|| [[ -n \"$line\" ]]` enters the loop body once more."
          ]
        },
        comparisonTable: {
          title: "Essential Bash File-Test Operators",
          headers: ["Operator", "Meaning", "Follows Symlinks?", "Broken Symlink Result"],
          rows: [
            ["-e path", "Entry exists (any type)", "Yes", "False"],
            ["-f path", "Regular file (not dir/device)", "Yes", "False"],
            ["-d path", "Directory", "Yes", "False"],
            ["-L path (or -h)", "Symbolic link itself", "No", "True"],
            ["-s path", "Exists AND non-empty (> 0 bytes)", "Yes", "False"],
            ["-r / -w / -x", "Readable / writable / executable by user", "Yes", "False"]
          ]
        },
        examples: [
          {
            title: "Safe File Check, Whitespace-Preserving Read & nullglob Loop",
            description: "Checks file readability, reads every line verbatim including a final line with no newline, and globs safely.",
            language: "bash",
            code: "#!/usr/bin/env bash\nfile=\"/tmp/demo_cfg.txt\"\nprintf '  path=C:\\\\logs\\\\app  \\nmode=strict' > \"$file\"\n\nif [[ -f \"$file\" && -r \"$file\" && -s \"$file\" ]]; then\n  while IFS= read -r line || [[ -n \"$line\" ]]; do\n    printf '[%s]\\n' \"$line\"\n  done < \"$file\"\nfi\n\n# Safe globbing when zero files match\nshopt -s nullglob\nmatches=(/tmp/nonexistent_*.xyz)\necho \"matched_count=${#matches[@]}\"\nrm -f -- \"$file\"",
            output: "[  path=C:\\logs\\app  ]\n[mode=strict]\nmatched_count=0"
          }
        ],
        prosCons: {
          advantages: [
            "IFS= read -r handles arbitrary spaces, tabs, quotes, and backslashes safely.",
            "nullglob avoids destructive phantom-glob iterations when directories are empty.",
            "`[[ ... ]]` prevents word splitting inside tests and supports `&&`/`||` cleanly."
          ],
          disadvantages: [
            "Bash `while read` loops are slow for multi-million-line files (prefer awk/sed/grep).",
            "Forgetting to restore `shopt -u nullglob` can affect later commands expecting default glob behavior.",
            "Check `[[ -e \"$p\" || -L \"$p\" ]]` when you need to detect broken symlinks."
          ],
          useCases: [
            "Reading config files, host lists, or allow-lists line by line.",
            "Validating CLI file arguments before processing (`-f`, `-r`, `-s`).",
            "Iterating over log batches in a directory that might legitimately be empty."
          ]
        },
        examPoints: [
          "Always use `while IFS= read -r line || [[ -n \"$line\" ]]` for exact line-by-line reading in Bash.",
          "`[ -e link ]` is FALSE for a broken symlink; `[ -L link ]` is TRUE.",
          "Without `shopt -s nullglob`, `for f in *.log` in an empty directory runs ONCE with `f=\"*.log\"`.",
          "Use `--` (`rm -- \"$file\"`, `grep -- \"$pat\"`) so filenames starting with `-` aren't parsed as flags.",
          "`read` stores `foo\\nbar` as `foonbar` unless `-r` is specified."
        ],
        quickRevision: [
          {
            id: "shp-file-c-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In an empty directory, with default Bash options, how many times does `for f in *.log; do echo \"$f\"; done` execute, and what does it print?",
            options: [
              "0 times (prints nothing)",
              "1 time, printing `*.log`",
              "1 time, printing an empty line",
              "Fails with No such file or directory"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: 0 iterations only happens when `shopt -s nullglob` is enabled.",
              "Correct: by default Bash passes unmatched globs literally, so the loop runs once with `f=\"*.log\"`.",
              "Incorrect: it prints the literal pattern `*.log`, not an empty line.",
              "Incorrect: `echo` prints the string directly without touching the filesystem."
            ],
            answer: "1 time, printing `*.log`",
            explanation: "Enable `shopt -s nullglob` so unmatched globs expand to nothing instead of the literal pattern string."
          },
          {
            id: "shp-file-c-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is `|| [[ -n \"$line\" ]]` appended to `while IFS= read -r line`?",
            options: [
              "To skip blank lines in the file",
              "To handle a final line that does not end with a newline character",
              "To close the file descriptor on EOF",
              "To prevent glob expansion inside line"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `[[ -n \"$line\" ]]` does not skip blank lines inside the body (read succeeds on empty lines ending in `\\n`).",
              "Correct: when EOF occurs mid-line without `\\n`, `read` still fills `$line` but returns status 1; `|| [[ -n \"$line\" ]]` enters the loop once more.",
              "Incorrect: file descriptor closure happens automatically when the redirected command finishes.",
              "Incorrect: double-quoting `$line` prevents glob expansion, not `|| [[ -n ]]`."
            ],
            answer: "To handle a final line that does not end with a newline character",
            explanation: "POSIX defines text lines as ending in `\\n`; many real files omit the final `\\n`, so `read` exits 1 even though `$line` contains the last line's data."
          },
          {
            id: "shp-file-c-q3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "`badlink` is a symbolic link pointing to a deleted file `/tmp/gone`. Which test evaluates to TRUE?",
            options: ["[[ -e badlink ]]", "[[ -f badlink ]]", "[[ -s badlink ]]", "[[ -L badlink ]]"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: `-e` follows the symlink target; because `/tmp/gone` does not exist, `-e` returns false.",
              "Incorrect: `-f` follows symlinks to check for a regular file, so it returns false.",
              "Incorrect: `-s` follows symlinks and checks size > 0, so it returns false.",
              "Correct: `-L` inspects the symlink entry itself without dereferencing the target, so it returns true."
            ],
            answer: "[[ -L badlink ]]",
            explanation: "Use `[[ -e \"$p\" || -L \"$p\" ]]` whenever you want to detect whether a directory entry exists including broken symlinks."
          },
          {
            id: "shp-file-c-q4",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf '  a\\tb\\n' | { read -r x; printf '[%s]\\n' \"$x\"; }` vs `IFS= read -r x` print? (Input starts with 2 spaces, `a`, tab, `b`.)",
            options: [
              "Both print `[  a\tb]`",
              "Plain `read -r` trims leading spaces (`[a\tb]`); `IFS= read -r` preserves them (`[  a\tb]`)",
              "Plain `read -r` removes the tab too",
              "IFS= causes a syntax error because no value is assigned"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: default `IFS` trims leading and trailing spaces/tabs when reading into a single variable.",
              "Correct: clearing `IFS=` for the read call preserves leading/trailing whitespace verbatim.",
              "Incorrect: the tab is between `a` and `b` (internal), so the single target variable retains it.",
              "Incorrect: `IFS=` sets `IFS` to the empty string, which is valid POSIX syntax."
            ],
            answer: "Plain `read -r` trims leading spaces (`[a\tb]`); `IFS= read -r` preserves them (`[  a\tb]`)",
            explanation: "Always clear `IFS=` inline with `read -r` when exact whitespace preservation matters."
          },
          {
            id: "shp-file-c-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script must delete a file literally named `-rf` passed in variable `target`. Which command safely deletes it?",
            options: [
              "rm $target",
              "rm \"$target\"",
              "rm -- \"$target\"",
              "rm \\\"$target\\\""
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `rm -rf` interprets `-rf` as flags, not a filename!",
              "Incorrect: quotes prevent word splitting, NOT option parsing by `rm`; `rm \"-rf\"` still sees flag `-rf`.",
              "Correct: `--` terminates option parsing, so `\"-rf\"` is strictly treated as a filename operand.",
              "Incorrect: escaped quotes pass literal quote characters as part of the filename."
            ],
            answer: "rm -- \"$target\"",
            explanation: "Separate options from untrusted filenames using `--` (or prefix relative names with `./`)."
          }
        ]
      },
      {
        id: "shp-file-safe-ops",
        title: "Temp Files (mktemp + trap), find -print0 | xargs -0 & Atomic Writes",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Race-Free Temp Files & Atomic Updates",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "mktemp", "xargs", "Atomic Write"],
        definition:
          "Production file mutation avoids predictable `/tmp/foo.$$` files, prevents orphaned temp junk via `mktemp` + `trap EXIT`, handles arbitrary filenames (spaces/newlines) with NUL-delimited `find -print0 | xargs -0`, and updates live config/data files atomically via write-to-temp-then-`mv` in the same directory.",
        whyItExists:
          "Predictable `/tmp/work.txt` filenames invite symlink attacks (TOCTOU race conditions) and clobbering across parallel runs. Writing directly to `config.json > config.json` truncates the file immediately before reading it, wiping data on disk or leaving half-written JSON if the script crashes.",
        howItWorks:
          "1. Safe Temp Files with mktemp: `tmp=$(mktemp)` creates a unique file with mode `0600` (owner read/write only) atomically via `O_CREAT|O_EXCL`. Use `mktemp -d` for temp directories and `mktemp \"${target}.XXXXXX\"` when placing the temp file on the same filesystem for atomic rename!\n2. Guaranteed Cleanup with trap: `trap 'rm -f -- \"$tmp\"' EXIT` registers a cleanup handler that runs on normal exit, `set -e` error, `SIGINT`, or `SIGTERM` (in Bash, `EXIT` fires after signal termination). Note the single quotes so `$tmp` expands at exit time (not before it's assigned if defined earlier)—or double-quote safely only after confirming value.\n3. Arbitrary Filename Traversal: Unix allows ANY byte except `/` and NUL (`\\0`) in a filename—including spaces, tabs, quotes, and newlines! `find . -type f -name '*.log' | xargs rm` splits on spaces and crashes on `my log.log`. Pairing `find ... -print0 | xargs -0 -r rm --` uses NUL byte delimiters, immune to every legal filename character (note: `-r` / `--no-run-if-empty` skips running on zero inputs in GNU xargs; POSIX alternative is `find ... -exec rm -- {} +`).\n4. Atomic Write-Then-mv: Never do `jq ... app.json > app.json`! Redirection truncates `app.json` to 0 bytes BEFORE `jq` even opens it. Instead: create `tmp=$(mktemp \"$(dirname \"$target\")/.tmp.XXXXXX\")`, write new content into `$tmp`, verify success (and optionally `chmod --reference=\"$target\"` / `fsync`), then `mv -f -- \"$tmp\" \"$target\"`. Because both live on the SAME filesystem/directory, POSIX `rename(2)` swaps the directory entry atomically—readers see either the complete old file OR the complete new file, never a partial write!",
        keyDetails: [
          "Never use predictable `/tmp/app.$$`: vulnerable to symlink hijacking and parallel PID reuse. Use `mktemp` (`0600` permissions).",
          "`command file > file` truncates `file` to 0 bytes BEFORE `command` reads a single byte—destroying the original data!",
          "Atomic `mv` requires source temp file and destination target to reside on the SAME filesystem (create temp in `dirname \"$target\"`, not `/tmp`).",
          "`find -print0 | xargs -0` separates filenames with NUL (`\\0`), the only byte forbidden in Unix filenames alongside `/`.",
          "`find ... -exec cmd {} +` is POSIX-standard, batches arguments like `xargs`, and avoids empty-input invocation cleanly.",
          "`trap 'rm -f -- \"$tmp\"' EXIT` ensures cleanup runs even if the script errors out early under `set -e`."
        ],
        workedExample: {
          title: "Atomic Replacement of a Live Config File",
          scenario:
            "A deployment script updates `/etc/app/settings.conf` with a new port number. If power drops or `sed` fails mid-way, the app must NOT see a truncated config.",
          expectedOutcome:
            "Creating `tmp=$(mktemp /etc/app/.settings.XXXXXX)` (same directory = same filesystem), running `sed 's/port=8080/port=9090/' /etc/app/settings.conf > \"$tmp\"`, checking exit code, and calling `mv -f -- \"$tmp\" /etc/app/settings.conf` executes an atomic `rename(2)` swap. If `sed` fails, `trap EXIT` removes `$tmp` and `settings.conf` remains untouched."
        },
        visual: {
          title: "Atomic Write-Then-Rename with mktemp & trap Cleanup",
          caption: "Readers always observe either the complete old inode or complete new inode—never a truncated file.",
          spec: {
            kind: "sequence",
            actors: ["Script", "Temp File", "Target File", "Live Reader"],
            messages: [
              { step: 1, from: 0, to: 1, label: "tmp=$(mktemp dir/.tmp.XXXXXX)", note: "mode 0600, same FS", tone: "accent" },
              { step: 2, from: 0, to: 1, label: "Write transformed data > $tmp", tone: "neutral" },
              { step: 3, from: 3, to: 2, label: "Reads old complete file", note: "uninterrupted!", tone: "success" },
              { step: 4, from: 0, to: 2, label: "mv -f -- $tmp $target", note: "atomic rename(2)", tone: "success" },
              { step: 5, from: 0, to: 1, label: "trap EXIT: rm -f -- $tmp", note: "cleans up on failure", tone: "dim" }
            ]
          },
          components: [
            { label: "Temp File (same FS)", desc: "Unique 0600 file created in the target's parent directory so mv uses atomic rename(2) instead of copy+delete." },
            { label: "Target File", desc: "Remains intact and readable throughout generation; inode pointer swaps instantaneously on mv." },
            { label: "trap EXIT", desc: "Guarantees temp file removal if validation or writing fails before mv runs." }
          ],
          walkthroughSteps: [
            "Allocate unique temp file in the SAME directory as target using `mktemp`.",
            "Register `trap 'rm -f -- \"$tmp\"' EXIT` right after creating `$tmp`.",
            "Write full new content into `$tmp` and verify it succeeded.",
            "Run `mv -f -- \"$tmp\" \"$target\"`; POSIX `rename()` atomically replaces the directory entry."
          ]
        },
        comparisonTable: {
          title: "Filename Batching Methods Compared",
          headers: ["Pattern", "Handles Spaces?", "Handles Newlines?", "Empty Input Safe?", "POSIX Portable?"],
          rows: [
            ["find ... | xargs cmd", "No (breaks!)", "No (breaks!)", "No (runs cmd once in GNU w/o -r)", "No (unsafe)"],
            ["find -print0 | xargs -0 -r cmd", "Yes", "Yes", "Yes (GNU -r)", "Widely available (not strict POSIX)"],
            ["find ... -exec cmd {} +", "Yes", "Yes", "Yes (guaranteed)", "Yes (POSIX standard)"],
            ["for f in $(find ...)", "No (breaks!)", "No (breaks!)", "Yes", "No (unsafe + globbing)"]
          ]
        },
        examples: [
          {
            title: "Production Atomic Update + NUL-Safe find/xargs Pipeline",
            description: "Creates a temp file, transforms a file with spaces in its name atomically, and cleans up safely via trap.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\n\nworkdir=$(mktemp -d)\ntrap 'rm -rf -- \"$workdir\"' EXIT\n\ntarget=\"$workdir/app config.txt\"\nprintf 'env=staging\\nport=8080\\n' > \"$target\"\n\n# Atomic update in SAME directory as target\ntmp=$(mktemp \"$(dirname \"$target\")/.cfg.XXXXXX\")\nsed 's/^port=8080$/port=9090/' \"$target\" > \"$tmp\"\nchmod 644 \"$tmp\"\nmv -f -- \"$tmp\" \"$target\"\ncat \"$target\"\n\n# Safe batch count across filenames with spaces\ntouch \"$workdir/file one.log\" \"$workdir/file two.log\"\nfind \"$workdir\" -maxdepth 1 -type f -name '*.log' -print0 | xargs -0 ls -1 | wc -l",
            output: "env=staging\nport=9090\n2"
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates race conditions, symlink attacks, and partial/corrupted target files.",
            "Handles spaces, tabs, quotes, and newlines inside filenames cleanly.",
            "Automatic cleanup on failure leaves zero orphaned temp files."
          ],
          disadvantages: [
            "Atomic `mv` fails to be atomic (falls back to copy+delete) if temp file is in `/tmp` on a different mount from target.",
            "Temp files inherit strict `0600` permissions, so remember to preserve mode/owner if readers are non-root."
          ],
          useCases: [
            "Updating `/etc` configs, cron files, JSON state files, or lock-protected manifests.",
            "Bulk log cleanup or compression across arbitrary user-uploaded filenames.",
            "Staging intermediate outputs in CI/CD and ETL shell scripts."
          ]
        },
        examPoints: [
          "`sort file > file` destroys `file` because Bash opens and truncates `> file` BEFORE running `sort`!",
          "`mktemp` creates files with mode `0600` atomically to defeat TOCTOU/symlink attacks on `/tmp/foo.$$`.",
          "Atomic `rename(2)` via `mv` works ONLY within the same filesystem; put temp file beside target.",
          "NUL (`\\0`) is the only byte besides `/` disallowed in Unix filenames—hence `find -print0 | xargs -0`.",
          "Prefer `find ... -exec cmd {} +` when writing strict POSIX scripts (avoids both `xargs` quirks and empty-input bugs)."
        ],
        quickRevision: [
          {
            id: "shp-file-s-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when you run `grep ERROR app.log > app.log` on a 10 MB log file containing 500 ERROR lines?",
            options: [
              "app.log is overwritten with just the 500 ERROR lines",
              "app.log becomes empty (0 bytes)!",
              "grep refuses to run with input-output conflict error",
              "The 500 ERROR lines are appended to app.log"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: redirection truncates `app.log` before `grep` starts reading.",
              "Correct: the shell sets up `> app.log` first (O_TRUNC -> 0 bytes), so `grep` reads an empty file and outputs nothing.",
              "Incorrect: GNU grep sometimes warns on identical input/output only after truncation or depending on version; standard shell redirection already zeroed the file!",
              "Incorrect: `>` truncates; `>>` appends."
            ],
            answer: "app.log becomes empty (0 bytes)!",
            explanation: "Never redirect output to the same file being read in the same pipeline. Write to `mktemp` and `mv` atomically."
          },
          {
            id: "shp-file-s-q2",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Your script runs `tmp=$(mktemp /tmp/cfg.XXXXXX)`, writes `/var/app/conf.yaml` content to it, then runs `mv \"$tmp\" /var/app/conf.yaml`. `/tmp` is tmpfs (RAM) and `/var` is ext4. What risk exists?",
            options: [
              "mktemp cannot write to tmpfs",
              "Cross-filesystem mv falls back to copy+delete, breaking atomicity!",
              "mv deletes /var/app first",
              "tmpfs automatically corrupts YAML newlines"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: tmpfs is designed for fast temp files and supports mktemp.",
              "Correct: POSIX `rename(2)` returns EXDEV across mount points, so `mv` performs a non-atomic copy and unlink.",
              "Incorrect: mv copies before unlinking source, though destination is non-atomically overwritten during copy.",
              "Incorrect: tmpfs stores bytes identically without altering newlines."
            ],
            answer: "Cross-filesystem mv falls back to copy+delete, breaking atomicity!",
            explanation: "Create the temp file inside `$(dirname \"$target\")` so `mv` executes an atomic single-syscall `rename(2)`."
          },
          {
            id: "shp-file-s-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `find . -name '*.tmp' -print0 | xargs -0 rm --` handle filenames containing spaces and newlines safely?",
            options: [
              "xargs wraps every line in double quotes automatically",
              "The NUL byte (\\0) cannot legally appear in any Unix filename, making it an unambiguous delimiter",
              "find replaces spaces with underscores when -print0 is set",
              "-0 disables wildcard expansion in rm"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: without -0, xargs treats quotes specially and still breaks on unmatched quotes.",
              "Correct: POSIX forbids `/` and `\\0` inside filename components, so NUL separation can never collide with filename characters.",
              "Incorrect: -print0 emits exact unchanged filename bytes followed by `\\0`.",
              "Incorrect: rm never performs glob expansion; the shell does before executing a command."
            ],
            answer: "The NUL byte (\\0) cannot legally appear in any Unix filename, making it an unambiguous delimiter",
            explanation: "Combining `-print0` and `-0` eliminates every whitespace, quote, and newline parsing bug in filename pipelines."
          },
          {
            id: "shp-file-s-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is `mktemp` preferred over writing temp data to `/tmp/report.$$`?",
            options: [
              "$$ is not supported in Bash",
              "/tmp/report.$$ is predictable, risking symlink hijacking and collisions, while mktemp atomically creates a random 0600 file",
              "mktemp compresses temp files automatically",
              "/tmp/report.$$ cannot be removed by rm"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `$$` expands to the shell PID in POSIX sh and Bash.",
              "Correct: an attacker can pre-create a symlink at a predictable PID path to overwrite victim files; `mktemp` uses `O_CREAT|O_EXCL` with random names and mode `0600`.",
              "Incorrect: mktemp creates an empty plain file or directory; it does not compress anything.",
              "Incorrect: regular files created by the user can be deleted normally."
            ],
            answer: "/tmp/report.$$ is predictable, risking symlink hijacking and collisions, while mktemp atomically creates a random 0600 file",
            explanation: "Always allocate temporary files via `mktemp` and pair with `trap 'rm -f -- \"$tmp\"' EXIT`."
          },
          {
            id: "shp-file-s-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You ran `tmp=$(mktemp); trap \"rm -f $tmp\" EXIT` BEFORE checking if `$tmp` contains spaces. Better, what happens if you set `trap 'rm -f -- \"$tmp\"' EXIT` before assigning `tmp`?",
            options: [
              "Syntax error because $tmp is unset when trap runs",
              "Single quotes defer expansion until EXIT fires, so `$tmp` resolves to the assigned path at cleanup time",
              "Single quotes permanently prevent $tmp from ever expanding",
              "EXIT trap never fires on set -e errors"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: deferring expansion inside single quotes is completely valid.",
              "Correct: `trap` stores the literal string `rm -f -- \"$tmp\"` and evaluates it when EXIT executes (after `tmp` holds the path).",
              "Incorrect: Bash evaluates the trap command string when the trapped signal/EXIT occurs.",
              "Incorrect: EXIT trap specifically fires on `set -e` exits as well as normal completion."
            ],
            answer: "Single quotes defer expansion until EXIT fires, so `$tmp` resolves to the assigned path at cleanup time",
            explanation: "Initialize `tmp=\"\"` before the `trap` (especially under `set -u`) so even an early error before `mktemp` cleans up without an unbound-variable error."
          }
        ]
      }
    ]
  },
  {
    id: "shp-exit-codes",
    title: "13. Exit Status & Return Codes",
    moduleId: "shp-mod-ops",
    moduleTitle: "3. Arithmetic, Files, Exit Codes, Pipes & Command Substitution",
    summary:
      "How Unix/Bash communicates success and failure via 8-bit exit statuses ($?), standard reserved codes (0, 1, 2, 126, 127, 128+N signal codes like 130/137/143), && / || short-circuiting vs if-else pitfalls, set -e gotchas, set -o pipefail, and PIPESTATUS.",
    concepts: [
      {
        id: "shp-exit-codes-core",
        title: "Exit Status ($?), Signal Codes (126, 127, 128+N) & && / || Precedence",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Status Codes & Control-Flow Chaining",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Exit Codes", "Signals", "SEBI Phase I"],
        definition:
          "Every Unix command, function, or script terminates with an unsigned 8-bit exit status (0–255) stored in `$?`. Zero (`0`) means success; `1–255` means failure. Signals kill processes with exit status `128 + signal_number` (e.g., `130 = 128 + SIGINT(2)`, `137 = 128 + SIGKILL(9)`, `143 = 128 + SIGTERM(15)`).",
        whyItExists:
          "Automation pipelines, Cron, Kubernetes liveness probes, CI/CD jobs, and `if`/`while` loops never read English error messages—they branch exclusively on numeric exit codes. Memorizing standard codes immediately tells an SRE whether a failure was a missing binary (`127`), permission error (`126`), Ctrl+C (`130`), or OOM Killer (`137`).",
        howItWorks:
          "1. Standard Exit Status Spectrum: `0` = success; `1` = general failure; `2` = misuse of shell builtin/syntax; `126` = command found but NOT executable (missing +x or wrong arch/CRLF shebang issues vary); `127` = command NOT found (`$PATH` lookup failed); `128 + N` = terminated by signal `N` (`129`=SIGHUP/1, `130`=SIGINT/2, `137`=SIGKILL/9 often OOM killer, `141`=SIGPIPE/13, `143`=SIGTERM/15); `exit 256` wraps modulo 256 to `0` (silent false-success bug!).\n2. `$?` Volatility: `$?` is overwritten by EVERY simple command—even `echo \"error occurred\"` resets `$?` to `0`! Save it immediately (`rc=$?`) before logging.\n3. `&&` and `||` Equal Precedence (Left-to-Right!): Unlike C/Java where `&&` binds tighter than `||`, in Bash `&&` and `||` have EQUAL precedence and evaluate strictly left-to-right! Therefore `cmd1 && cmd2 || cmd3` is NOT identical to `if cmd1; then cmd2; else cmd3; fi`: if `cmd1` succeeds AND `cmd2` fails, `cmd3` ALSO runs!\n4. Function `return` vs `exit`: `return N` exits only the current function (or sourced script) with code `0–255`; `exit N` terminates the ENTIRE shell process.",
        keyDetails: [
          "Exit status is an 8-bit unsigned integer (0–255); `exit 256` wraps modulo 256 to `0` (false success!), `exit -1` wraps to `255`.",
          "`126` = found but cannot execute (permission denied); `127` = command not found; `128+N` = fatal signal `N`.",
          "Classic OOM/kill code: `137 = 128 + 9 (SIGKILL)`; Ctrl+C = `130 = 128 + 2 (SIGINT)`; graceful stop = `143 = 128 + 15 (SIGTERM)`; broken pipe = `141 = 128 + 13 (SIGPIPE)`.",
          "`echo \"failed\"; exit $?` exits with `0` because `echo` succeeded and overwrote `$?`! Capture `rc=$?` first.",
          "`&&` and `||` have EQUAL precedence in Bash (left-to-right): `true && false || echo oops` DOES print `oops`!",
          "Use `return N` inside functions; calling `exit N` inside a sourced script kills the caller's interactive shell!"
        ],
        workedExample: {
          title: "Diagnosing Container Crash Exit Code 137 & Tracing `&& ||`",
          scenario:
            "A batch job crashes with exit code `137`, and a recovery script runs `check_ok && restart_svc || alert_oncall` where `check_ok` returns `0` and `restart_svc` returns `1`.",
          expectedOutcome:
            "1) `137 - 128 = 9` (`SIGKILL`), strongly indicating the Linux OOM Killer or forced `kill -9` terminated the process. 2) `check_ok` succeeds (0) -> `restart_svc` runs and fails (1) -> because `&&` and `||` associate left-to-right, the entire `(check_ok && restart_svc)` yields status 1, so `alert_oncall` ALSO executes!"
        },
        visual: {
          title: "Unix / Bash Exit Status Spectrum (0–255)",
          caption: "Standard exit codes stored in 8-bit unsigned $? — memorize 126, 127, 130, 137, 141, 143.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "OK", highlight: "success" },
              { index: "1", value: "Err", highlight: "warn" },
              { index: "2", value: "Usage", highlight: "warn" },
              { index: "126", value: "NoExec", highlight: "warn" },
              { index: "127", value: "NotFnd", highlight: "warn" },
              { index: "130", value: "INT(2)", highlight: "accent" },
              { index: "137", value: "KILL(9)", highlight: "accent" },
              { index: "143", value: "TERM(15)", highlight: "accent" },
              { index: "256→0", value: "Wrap!", highlight: "dim" }
            ],
            pointers: [
              { label: "OOM / kill -9", cellIndex: 6, color: "warn" },
              { label: "Ctrl+C", cellIndex: 5, color: "accent" }
            ]
          },
          components: [
            { label: "0", desc: "Success (only zero means true/OK in shell exit status)." },
            { label: "126 / 127", desc: "126: binary exists but isn't executable (missing +x). 127: command not found in PATH." },
            { label: "128 + N", desc: "Process killed by POSIX signal N (2=SIGINT->130, 9=SIGKILL->137, 13=SIGPIPE->141, 15=SIGTERM->143)." }
          ],
          walkthroughSteps: [
            "Every terminating command writes an 8-bit code (value mod 256) into `$?`.",
            "Shell checks `$? == 0` for `if`, `while`, `&&` continuation; non-zero triggers `else`/`||`.",
            "Signals add 128 to the signal number so scripts can distinguish voluntary `exit 9` from forced `SIGKILL` (`137`).",
            "Values outside 0–255 wrap silently modulo 256 (`exit 256` looks like `0` = success!)."
          ]
        },
        comparisonTable: {
          title: "`cmd1 && cmd2 || cmd3` vs `if cmd1; then cmd2; else cmd3; fi`",
          headers: ["cmd1 Status", "cmd2 Status", "Runs in `cmd1 && cmd2 || cmd3`", "Runs in `if/else`"],
          rows: [
            ["0 (success)", "0 (success)", "cmd1, cmd2", "cmd1, cmd2"],
            ["0 (success)", "1 (fail)", "cmd1, cmd2, AND cmd3!", "cmd1, cmd2 ONLY"],
            ["1 (fail)", "N/A", "cmd1, cmd3", "cmd1, cmd3"]
          ]
        },
        examples: [
          {
            title: "Inspecting 126, 127, Modulo-256 Wrap & &&/|| Trap",
            description: "Demonstrates real exit codes in Bash including signal death (137), missing command (127), and &&/|| evaluation.",
            language: "bash",
            code: "#!/usr/bin/env bash\nno_such_cmd 2>/dev/null; echo \"missing_cmd=$?\"\n\n(exit 256); echo \"exit_256_wraps_to=$?\"\n(exit -1);  echo \"exit_-1_wraps_to=$?\"\n\n# Capture $? before logging!\nfalse\nrc=$?\necho \"wrong_after_echo=$? saved_rc=$rc\"\n\n# && and || equal precedence trap\ntrue && false || echo \"cmd3 RAN because cmd2 failed!\"\n\n# Signal exit code (128 + 9 = 137)\nbash -c 'kill -9 $$' 2>/dev/null; echo \"sigkill_code=$?\"",
            output: "missing_cmd=127\nexit_256_wraps_to=0\nexit_-1_wraps_to=255\nwrong_after_echo=0 saved_rc=1\ncmd3 RAN because cmd2 failed!\nsigkill_code=137"
          }
        ],
        prosCons: {
          advantages: [
            "Standardized numeric contract lets shell scripts compose seamlessly with C, Python, Docker, and Kubernetes.",
            "128+N signal codes instantly pinpoint crashes like OOM (137), Ctrl+C (130), and SIGPIPE (141)."
          ],
          disadvantages: [
            "8-bit truncation (`exit 256` -> `0`) silently masks overflowed error counters if you return raw counts.",
            "Opposite polarity from C booleans (0 = true, non-zero = false) causes frequent confusion.",
            "`cmd1 && cmd2 || cmd3` is frequently misused as a ternary if-else."
          ],
          useCases: [
            "Triage of Kubernetes pod restarts (Exit 137 OOMKilled vs Exit 1 app error).",
            "Short-circuit guards (`cd \"$dir\" && ls`).",
            "Writing well-behaved CLI scripts with meaningful return codes (0, 1, 2)."
          ]
        },
        examPoints: [
          "130 = 128 + 2 (SIGINT/Ctrl+C); 137 = 128 + 9 (SIGKILL/OOM); 141 = 128 + 13 (SIGPIPE); 143 = 128 + 15 (SIGTERM).",
          "126 = command found, permission denied / not executable; 127 = command not found in PATH.",
          "`exit 256` wraps modulo 256 to exit status `0` (false success!).",
          "`&&` and `||` have equal precedence and evaluate left-to-right; `a && b || c` runs `c` if `b` fails.",
          "Always save `rc=$?` immediately before running `echo` or any cleanup command."
        ],
        quickRevision: [
          {
            id: "shp-exit-c-q1",
            type: "Numerical",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Linux batch process is killed by `SIGKILL` (signal 9) from the OOM Killer. What exit code does the parent shell report in `$?`?",
            options: ["9", "127", "137", "143"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: raw signal numbers are offset by +128 in POSIX shell exit statuses.",
              "Incorrect: 127 means command not found.",
              "Correct: 128 + 9 (SIGKILL) = 137.",
              "Incorrect: 143 is 128 + 15 (SIGTERM), not SIGKILL."
            ],
            answer: "137",
            explanation: "Signal termination sets `$? = 128 + signal_number`: SIGINT(2)->130, SIGKILL(9)->137, SIGPIPE(13)->141, SIGTERM(15)->143."
          },
          {
            id: "shp-exit-c-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `bash -c 'exit 256'; echo $?` output?",
            options: ["256", "255", "1", "0"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: exit statuses are 8-bit unsigned integers (0–255).",
              "Incorrect: exit wraps modulo 256, it does not clamp to 255.",
              "Incorrect: 256 % 256 is 0, not 1.",
              "Correct: 256 mod 256 = 0, which falsely signals SUCCESS to the caller!"
            ],
            answer: "0",
            explanation: "Never do `exit $error_count` directly—256 errors silently report exit code 0 (success)!"
          },
          {
            id: "shp-exit-c-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `true && false || echo FALLBACK` print?",
            options: ["Nothing", "FALLBACK", "true", "Syntax error"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: unlike an if/else statement, `||` sees the failure of `false` and runs `echo FALLBACK`.",
              "Correct: `&&` and `||` have equal left-to-right precedence: `(true && false)` evaluates to status 1, so `|| echo FALLBACK` executes.",
              "Incorrect: `true` prints nothing.",
              "Incorrect: the command list is valid Bash syntax."
            ],
            answer: "FALLBACK",
            explanation: "Use explicit `if cmd1; then cmd2; else cmd3; fi` whenever `cmd2` might fail and you do NOT want `cmd3` to run."
          },
          {
            id: "shp-exit-c-q4",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script `./deploy.sh` exists in the current directory but lacks execute (`+x`) permission. What exit code does `./deploy.sh` produce?",
            options: ["1", "2", "126", "127"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: 1 is a generic error returned by a command that actually ran.",
              "Incorrect: 2 indicates shell syntax or builtin usage misuse.",
              "Correct: 126 means the command/file was located but could not be executed (permission denied / invalid binary).",
              "Incorrect: 127 means the command was not found at all."
            ],
            answer: "126",
            explanation: "Exit 126 = found but not executable (`chmod +x` needed); Exit 127 = not found in PATH or bad path."
          },
          {
            id: "shp-exit-c-q5",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `cp missing.txt dest/ || { echo \"Copy failed!\"; exit $?; }` exit with status `0`?",
            options: [
              "cp returns 0 for missing files",
              "echo succeeds and overwrites $? with 0 before exit $? runs",
              "exit inside { ...; } always returns 0",
              "|| resets $? to 0 automatically"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: cp returns non-zero (1) on missing source files.",
              "Correct: every command overwrites `$?`; `echo` prints fine and sets `$? = 0`, so `exit $?` exits with `0`!",
              "Incorrect: `exit` inside a command group exits with the supplied value.",
              "Incorrect: `$?` entering the `{ ...; }` block still holds cp's status (1) until `echo` overwrites it."
            ],
            answer: "echo succeeds and overwrites $? with 0 before exit $? runs",
            explanation: "Fix with `rc=$?; echo \"Copy failed! (rc=$rc)\"; exit \"$rc\"`."
          }
        ]
      },
      {
        id: "shp-exit-pipefail",
        title: "set -e Pitfalls, set -o pipefail & PIPESTATUS",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Strict Error Propagation in Pipelines",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "pipefail", "PIPESTATUS", "set -e"],
        definition:
          "By default, a pipeline `cmd1 | cmd2 | cmd3` returns ONLY the exit status of the LAST command (`cmd3`), silently hiding crashes upstream. Enabling `set -o pipefail` returns the status of the rightmost failing command, while Bash's `PIPESTATUS` array records EVERY individual stage's exit code.",
        whyItExists:
          "Imagine `mysqldump prod | gzip > backup.sql.gz`: if `mysqldump` crashes (wrong password or network timeout) while `gzip` happily compresses 0 bytes and exits `0`, the default shell reports backup SUCCESS! Meanwhile, blindly relying on `set -e` creates a false sense of security because `set -e` is disabled in surprising contexts (inside `if`, `&&`, command substitutions inside `local`, etc.).",
        howItWorks:
          "1. Default Pipeline Status vs `set -o pipefail`: Without `pipefail`, `false | true` exits `0`. With `set -o pipefail`, `false | true` exits `1` (the rightmost non-zero status in the pipeline). Note the SIGPIPE interaction: `yes | head -n 1` with `pipefail` exits `141` (`128 + SIGPIPE(13)`) because `head` closes the pipe early and kills `yes`!\n2. `PIPESTATUS` Array (Bash-only): After `cmd1 | cmd2 | cmd3`, `${PIPESTATUS[0]}`, `${PIPESTATUS[1]}`, `${PIPESTATUS[2]}` hold each command's exit code—even without `pipefail`! `${PIPESTATUS[@]}` prints all codes. CAUTION: like `$?`, `PIPESTATUS` is wiped by the very next command, so snapshot immediately: `statuses=(\"${PIPESTATUS[@]}\")`.\n3. Major `set -e` (errexit) Pitfalls: Bash intentionally suppresses `set -e` when a command is: (a) part of an `if`/`while`/`until` condition, (b) on the left of `&&` or `||`, (c) inside a function called from an `if` condition or `&&` list (ALL errors inside that function are ignored!), (d) negated with `!`, or (e) inside `local x=$(failing_cmd)` because `local` itself succeeds and returns `0`! Declare `local x` first, then `x=$(failing_cmd)` on the next line!",
        keyDetails: [
          "Without `set -o pipefail`, `false | true` has exit code `0` — hiding upstream failures in backup/ETL pipelines.",
          "`set -o pipefail` returns the rightmost non-zero exit code in the pipeline (or 0 if all succeed).",
          "`yes | head -n 1` under `pipefail` returns `141` (`SIGPIPE = 128 + 13`) because `head` closes the read end early!",
          "Snapshot `rc=(\"${PIPESTATUS[@]}\")` immediately after a pipeline before ANY other command overwrites it.",
          "`local x=$(false)` masks the failure under `set -e` because `local` itself returns `0`! Split onto two lines.",
          "`if my_func; then ... fi` disables `set -e` for the ENTIRE body of `my_func`, even deep nested calls!"
        ],
        workedExample: {
          title: "Catching a Silent mysqldump Crash & the `local x=$(...)` Trap",
          scenario:
            "A backup script runs `set -e` (WITHOUT `pipefail`) and executes `mysqldump bad_db | gzip > dump.gz`, plus a helper `f() { local out=$(false); echo \"still ran\"; }`.",
          expectedOutcome:
            "1) `mysqldump` exits `2`, `gzip` compresses 0 bytes and exits `0` -> `$?` is `0`! Adding `set -o pipefail` fixes this (`$? = 2`). 2) `local out=$(false)` returns `local`'s exit code `0`, so `f()` prints `still ran` even under `set -euo pipefail`! Fix by separating `local out` and `out=$(false)`."
        },
        visual: {
          title: "Pipeline Exit Codes: Default vs `set -o pipefail` vs `PIPESTATUS`",
          caption: "Tracking per-stage exit codes across `cmd1 (exit 2) | cmd2 (exit 5) | cmd3 (exit 0)`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "c1",
                title: "cmd1 (dump)",
                subtitle: "Exit: 2",
                items: ["PIPESTATUS[0] = 2"],
                tone: "error"
              },
              {
                id: "c2",
                title: "cmd2 (filter)",
                subtitle: "Exit: 5",
                items: ["PIPESTATUS[1] = 5"],
                tone: "error"
              },
              {
                id: "c3",
                title: "cmd3 (gzip)",
                subtitle: "Exit: 0",
                items: ["PIPESTATUS[2] = 0"],
                tone: "success"
              },
              {
                id: "res",
                title: "Pipeline $?",
                subtitle: "Depends on mode",
                items: ["default: 0 (HIDDEN!)", "pipefail: 5 (rightmost fail)"],
                tone: "warn"
              }
            ],
            links: [
              { from: "c1", to: "c2", label: "pipe stdout→stdin" },
              { from: "c2", to: "c3", label: "pipe stdout→stdin" },
              { from: "c3", to: "res", label: "final status" }
            ]
          },
          components: [
            { label: "PIPESTATUS[i]", desc: "Zero-indexed Bash array capturing every single stage's exit code simultaneously." },
            { label: "Default $?", desc: "Equals only the rightmost stage's exit code (`PIPESTATUS[last]`), masking upstream crashes." },
            { label: "pipefail $?", desc: "Equals the rightmost non-zero exit code (5 here, NOT 2 and NOT 0)." }
          ],
          walkthroughSteps: [
            "All three pipeline stages run concurrently, connected by kernel pipe buffers.",
            "As each terminates, Bash populates `PIPESTATUS[0]=2`, `PIPESTATUS[1]=5`, `PIPESTATUS[2]=0`.",
            "Without `pipefail`, `$?` reports `0` (cmd3 only).",
            "With `set -o pipefail`, `$?` reports `5` (rightmost failing stage), triggering `set -e` if enabled."
          ]
        },
        comparisonTable: {
          title: "`set -e` Behavior Across Bash Contexts",
          headers: ["Statement (under `set -euo pipefail`)", "Aborts Script?", "Why?"],
          rows: [
            ["false", "Yes", "Top-level simple command returns 1"],
            ["local x=$(false)", "No! (Trap)", "`local` builtin itself returns 0, masking `$(false)`"],
            ["local x; x=$(false)", "Yes", "Bare assignment preserves command substitution exit status"],
            ["if my_fn; then ...; fi", "No! (Trap)", "`set -e` is disabled inside the entire condition & called function"],
            ["false || true", "No", "Left side of `||` is exempt from `set -e`"],
            ["grep -q pat file (no match)", "Yes", "grep exits 1 when 0 lines match—guard with `|| true` if optional"]
          ]
        },
        examples: [
          {
            title: "PIPESTATUS, pipefail, SIGPIPE (141) & local Trap",
            description: "Inspects per-stage pipeline statuses, shows SIGPIPE=141 under pipefail, and exposes the local masking trap.",
            language: "bash",
            code: "#!/usr/bin/env bash\n# Default mode masks upstream failure (capture PIPESTATUS FIRST — even x=$? overwrites it!)\nbash -c 'exit 2' | bash -c 'exit 5' | true\nrc=(\"${PIPESTATUS[@]}\")\necho \"default_status=${rc[2]} stages=${rc[*]}\"\n\n# pipefail exposes rightmost non-zero (5)\nset -o pipefail\nbash -c 'exit 2' | bash -c 'exit 5' | true\necho \"pipefail_status=$?\"\n\n# SIGPIPE trap with head under pipefail\nyes | head -n 1 >/dev/null\necho \"yes_head_pipefail=$?\"\n\n# local masks exit status under set -e!\nset -e\ntest_local() {\n  local val=$(false)\n  echo \"survived local trap! val='$val'\"\n}\ntest_local",
            output: "default_status=0 stages=2 5 0\npipefail_status=5\nyes_head_pipefail=141\nsurvived local trap! val=''"
          }
        ],
        prosCons: {
          advantages: [
            "`set -o pipefail` catches silent upstream crashes in backup, ETL, and deployment pipelines.",
            "`PIPESTATUS` gives exact per-stage failure diagnostics without rerunning commands."
          ],
          disadvantages: [
            "`pipefail` breaks benign early-exit pipes like `cmd | grep -q foo` or `yes | head -n 1` (exit `141`).",
            "`set -e` has notoriously inconsistent rules across functions, `local`, and `&&` lists (even flagged by ShellCheck SC2155)."
          ],
          useCases: [
            "Database dumps piped to compression/upload (`pg_dump | gzip | aws s3 cp -`).",
            "CI/CD scripts verifying every stage of a build/test pipeline.",
            "Logging exact failing pipeline stages using `statuses=(\"${PIPESTATUS[@]}\")`."
          ]
        },
        examPoints: [
          "Without `pipefail`, `false | true` exits `0`; with `set -o pipefail`, it returns the rightmost non-zero exit code.",
          "In `(exit 2) | (exit 5) | true` with `pipefail`, `$?` is `5` (rightmost failing stage, NOT `2`!).",
          "`yes | head -n 1` under `set -o pipefail` exits with `141` (`128 + SIGPIPE(13)`).",
          "`local x=$(failing_cmd)` hides failure under `set -e` (ShellCheck SC2155); separate `local x` and `x=$(...)`.",
          "Snapshot `PIPESTATUS` immediately (`rc=(\"${PIPESTATUS[@]}\")`) because the next command overwrites it."
        ],
        quickRevision: [
          {
            id: "shp-exit-p-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `set -o pipefail; bash -c 'exit 2' | bash -c 'exit 7' | bash -c 'exit 0'; echo $?` print?",
            options: ["0", "2", "7", "9"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: 0 is printed only when pipefail is OFF.",
              "Incorrect: pipefail returns the RIGHTMOST non-zero exit status, not the leftmost.",
              "Correct: among stages returning [2, 7, 0], the rightmost non-zero status is 7.",
              "Incorrect: Bash never sums exit statuses."
            ],
            answer: "7",
            explanation: "`set -o pipefail` defines the pipeline's return code as the last (rightmost) command returning non-zero, or 0 if all succeed."
          },
          {
            id: "shp-exit-p-q2",
            type: "Output-Based",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Under `set -o pipefail`, why does `cat huge.log | head -n 5 | wc -l` sometimes fail with exit code `141`?",
            options: [
              "wc -l returns 141 when count is 5",
              "head closes the pipe after 5 lines, sending SIGPIPE (13) to cat; 128 + 13 = 141",
              "pipefail adds 140 to any error",
              "huge.log exceeded 141 MB"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: wc -l exits 0 when reading 5 lines.",
              "Correct: once `head` reads 5 lines and exits, `cat` writes into a closed pipe, receives SIGPIPE (signal 13), and exits with `128 + 13 = 141`.",
              "Incorrect: 141 is specifically `128 + SIGPIPE(13)`.",
              "Incorrect: pipe buffers do not have a 141 MB limit."
            ],
            answer: "head closes the pipe after 5 lines, sending SIGPIPE (13) to cat; 128 + 13 = 141",
            explanation: "This classic `pipefail` + `head`/`grep -q` interaction produces false failures under `set -euo pipefail`. Reading directly (`head -n 5 huge.log | wc -l`) avoids `cat`."
          },
          {
            id: "shp-exit-p-q3",
            type: "Debugging",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "With `set -euo pipefail` enabled, which line does NOT abort the script when `boom` exits with `1`?",
            options: [
              "out=$(boom)",
              "local out=$(boom)",
              "local out; out=$(boom)",
              "boom"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: a plain variable assignment propagates the command substitution's exit code (1), aborting under `set -e`.",
              "Correct: `local` is a builtin command that succeeds (exit 0), completely masking `$(boom)`'s failure status!",
              "Incorrect: separating declaration from assignment allows `out=$(boom)` to exit 1 and trigger `set -e`.",
              "Incorrect: calling `boom` directly exits 1 and aborts."
            ],
            answer: "local out=$(boom)",
            explanation: "Same applies to `export x=$(boom)` and `readonly x=$(boom)` — always declare on one line and assign on the next (ShellCheck SC2155)."
          },
          {
            id: "shp-exit-p-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `false | true; echo \"A=${PIPESTATUS[0]} B=${PIPESTATUS[1]}\"; echo \"C=${PIPESTATUS[0]}\"` print?",
            options: ["A=1 B=0 then C=1", "A=1 B=0 then C=0", "A=0 B=0 then C=0", "A=1 B=1 then C=0"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: the first `echo` overwrites `PIPESTATUS` with `[0]`, so `C` becomes `0`.",
              "Correct: right after the pipe, `PIPESTATUS` is `(1 0)`; running `echo` resets `PIPESTATUS` to `(0)`.",
              "Incorrect: `false` returned 1, so `PIPESTATUS[0]` is 1 initially.",
              "Incorrect: `true` returned 0, so `PIPESTATUS[1]` is 0."
            ],
            answer: "A=1 B=0 then C=0",
            explanation: "Save `local rc=(\"${PIPESTATUS[@]}\")` immediately after the pipeline if you need to inspect multiple stages."
          },
          {
            id: "shp-exit-p-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script enables `set -e` and executes `if deploy; then echo OK; fi` where `deploy` contains `rm /nonexistent` followed by `echo continued`. What happens?",
            options: [
              "deploy aborts immediately at rm /nonexistent",
              "set -e is ignored throughout the entire deploy function, so `echo continued` runs!",
              "Bash throws a syntax error",
              "set -e skips the if block and exits the script"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `set -e` is completely suppressed inside any function invoked in an `if` condition.",
              "Correct: per POSIX/Bash rules, using a command or function in `if`, `while`, `until`, `&&`, or `||` disables errexit inside its entire call tree.",
              "Incorrect: this is valid syntax and a notorious Bash pitfall.",
              "Incorrect: `if` executes normally and treats the function's final exit status as the condition."
            ],
            answer: "set -e is ignored throughout the entire deploy function, so `echo continued` runs!",
            explanation: "Never rely on `set -e` inside helper functions that callers might invoke via `if helper; then` or `helper || fallback`; write explicit `|| return 1` checks."
          }
        ]
      }
    ]
  },

  {
    id: "shp-pipes-redir",
    title: "14. Pipes & Redirection",
    moduleId: "shp-mod-ops",
    moduleTitle: "3. Arithmetic, Files, Exit Codes, Pipes & Command Substitution",
    summary:
      "Standard file descriptors (0 stdin, 1 stdout, 2 stderr), the critical left-to-right 2>&1 redirection ordering rule, tee splitting, the classic cmd | while read subshell variable-loss trap, and Bash process substitution (<(cmd), >(cmd)).",
    concepts: [
      {
        id: "shp-redir-fds",
        title: "File Descriptors (0/1/2), 2>&1 Ordering Rule & tee",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Stream Routing & Redirection Mechanics",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Redirection", "File Descriptors", "SEBI Phase I"],
        definition:
          "Every Linux process opens three standard file descriptors: `0` (stdin), `1` (stdout), and `2` (stderr). Shell redirection operators (`>`, `>>`, `<`, `2>`, `2>&1`, `&>`, `|&`) duplicate or replace those descriptor pointers strictly from LEFT TO RIGHT before the command executes.",
        whyItExists:
          "Separating normal data (`stdout`) from diagnostics (`stderr`) lets commands chain cleanly in pipelines without error messages corrupting CSV or JSON output. Understanding exact descriptor evaluation order explains why `cmd > out.log 2>&1` captures everything while `cmd 2>&1 > out.log` leaks errors straight to the screen!",
        howItWorks:
          "1. Core Operators: `< file` connects FD 0 (stdin) to `file`; `> file` truncates/creates and connects FD 1 (stdout); `>> file` appends FD 1; `2> err` redirects FD 2 (stderr); `2>&1` copies FD 1's CURRENT destination pointer into FD 2.\n2. Left-to-Right Pointer Rule (Exam Classic!): In `cmd > out.log 2>&1`: step 1 points FD 1 -> `out.log`; step 2 copies FD 1's pointer (`out.log`) into FD 2, so BOTH stdout and stderr go to `out.log`. In `cmd 2>&1 > out.log`: step 1 copies FD 1's CURRENT pointer (`tty` / terminal!) into FD 2; step 2 then moves FD 1 -> `out.log`—leaving FD 2 STILL pointing at the terminal!\n3. Bash Shortcuts: `&> file` (or `>& file`) equals `> file 2>&1`; `&>> file` equals `>> file 2>&1`; `cmd1 |& cmd2` equals `cmd1 2>&1 | cmd2`. For POSIX `/bin/sh` portability, always write `> file 2>&1` and `2>&1 |`.\n4. Discarding & Duplicating: `> /dev/null 2>&1` silences both streams completely. `cmd | tee out.log` reads stdin, writes to `out.log` AND passes a copy to stdout (`tee -a` appends; `cmd 2>&1 | tee out.log` logs both streams while displaying live progress!).\n5. Here-Docs & Here-Strings: `<<'EOF'` (quoted delimiter!) disables variable/command expansion inside multi-line input; `<<EOF` (unquoted) expands `$var` and `$(cmd)`. `<<< \"$str\"` (Bash here-string) feeds a single string + trailing newline on FD 0 without spawning `echo`!",
        keyDetails: [
          "FD 0 = stdin, FD 1 = stdout, FD 2 = stderr; custom descriptors 3–9 can be opened via `exec 3>file`.",
          "Redirections are evaluated strictly LEFT TO RIGHT: `> file 2>&1` redirects both to `file`; `2>&1 > file` sends stdout to `file` and stderr to the TERMINAL!",
          "Pipe `|` connects ONLY FD 1 (stdout) to FD 0 (stdin) by default—stderr bypasses the pipe unless `2>&1 |` or `|&` is used.",
          "`cmd 2>&1 | grep err` puts stderr into `grep`; `cmd | grep err 2>&1` leaves cmd's stderr on the terminal!",
          "`tee` duplicates stdin to stdout AND file(s); remember `tee -a` to append instead of truncating.",
          "Bash `&> file` is convenient shorthand for `> file 2>&1`, but fails in POSIX `/bin/sh`."
        ],
        workedExample: {
          title: "Tracing `ls /etc /nope 2>&1 > out.txt` vs `> out.txt 2>&1`",
          scenario:
            "Suppose FD 1 and FD 2 initially point to `/dev/pts/0` (your terminal). Run `ls /etc /nope 2>&1 > out.txt`.",
          expectedOutcome:
            "Step 1 (`2>&1`): FD 2 is pointed to wherever FD 1 currently points (`/dev/pts/0`). Step 2 (`> out.txt`): FD 1 is redirected to `out.txt`, leaving FD 2 untouched! Result: normal `/etc` listing enters `out.txt`, while `ls: cannot access '/nope'` prints on the terminal screen. Swapping to `> out.txt 2>&1` puts BOTH inside `out.txt`."
        },
        visual: {
          title: "Why Order Matters: `> out 2>&1` vs `2>&1 > out`",
          caption: "2>&1 duplicates FD 1's CURRENT target pointer—it does NOT create a live symbolic link to FD 1.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "init",
                title: "Initial State",
                subtitle: "Before redirections",
                items: ["FD 1 → Terminal", "FD 2 → Terminal"],
                tone: "neutral"
              },
              {
                id: "ok",
                title: "> out 2>&1 (RIGHT)",
                subtitle: "1st redirect, 2nd dup",
                items: ["Step 1: FD 1 → out", "Step 2: FD 2 → out (both!)"],
                tone: "success"
              },
              {
                id: "bad",
                title: "2>&1 > out (WRONG)",
                subtitle: "1st dup, 2nd redirect",
                items: ["Step 1: FD 2 → Terminal", "Step 2: FD 1 → out (split!)"],
                tone: "error"
              }
            ],
            links: [
              { from: "init", to: "ok", label: "stdout first" },
              { from: "init", to: "bad", label: "2>&1 first" }
            ]
          },
          components: [
            { label: "FD Table", desc: "Per-process array mapping integer FDs (0,1,2,...) to open kernel file descriptions." },
            { label: "2>&1 (dup2)", desc: "Copies the pointer currently stored at index 1 into index 2; later changes to index 1 do NOT affect index 2." },
            { label: "tee", desc: "User-space splitter reading stdin and writing identical bytes to stdout and one or more files." }
          ],
          walkthroughSteps: [
            "Every forked command inherits FD 0, 1, and 2 pointing to the terminal.",
            "The shell processes redirection tokens left to right using open(2) and dup2(2).",
            "In `> out 2>&1`, FD 1 becomes `out` first, so `dup2(1, 2)` points FD 2 to `out` too.",
            "In `2>&1 > out`, `dup2(1, 2)` copies the terminal pointer into FD 2 BEFORE FD 1 switches to `out`."
          ]
        },
        comparisonTable: {
          title: "Common Stream Redirection Patterns",
          headers: ["Command", "stdout (FD 1)", "stderr (FD 2)", "Notes"],
          rows: [
            ["cmd > out 2>&1", "out", "out", "POSIX-safe combined redirect"],
            ["cmd 2>&1 > out", "out", "terminal", "Classic bug: errors still leak to screen!"],
            ["cmd &> out", "out", "out", "Bash shorthand only (avoid in /bin/sh)"],
            ["cmd 2>&1 | tee log", "tee (screen + log)", "tee (screen + log)", "Capture + watch live output"],
            ["cmd > /dev/null 2>&1", "discarded", "discarded", "Silence everything (common in cron)"],
            ["cmd 2>&1 >/dev/null | grep err", "discarded", "pipe → grep!", "Tricky idiom: filter ONLY stderr!"]
          ]
        },
        examples: [
          {
            title: "Proving Redirection Order, Filtering Only stderr & tee",
            description: "Uses bash -c to emit separate stdout and stderr lines and proves every redirection rule concretely.",
            language: "bash",
            code: "#!/usr/bin/env bash\nemit() { echo \"OUT_LINE\"; echo \"ERR_LINE\" >&2; }\n\ntmp=$(mktemp); trap 'rm -f -- \"$tmp\"' EXIT\n\necho \"--- Correct: > file 2>&1 ---\"\nemit > \"$tmp\" 2>&1\ncat \"$tmp\"\n\necho \"--- Wrong: 2>&1 > file (ERR stays on screen) ---\"\nemit 2>&1 > \"$tmp\"\necho \"(inside file: $(cat \"$tmp\"))\"\n\necho \"--- Filter ONLY stderr through grep ---\"\nemit 2>&1 >/dev/null | grep ERR\n\necho \"--- Quoted vs Unquoted Here-Doc ---\"\nname=\"SEBI\"\ncat <<'EOF'\nquoted: $name\nEOF\ncat <<EOF\nunquoted: $name\nEOF",
            output: "--- Correct: > file 2>&1 ---\nOUT_LINE\nERR_LINE\n--- Wrong: 2>&1 > file (ERR stays on screen) ---\nERR_LINE\n(inside file: OUT_LINE)\n--- Filter ONLY stderr through grep ---\nERR_LINE\n--- Quoted vs Unquoted Here-Doc ---\nquoted: $name\nunquoted: SEBI"
          }
        ],
        prosCons: {
          advantages: [
            "Clean separation of stdout/stderr enables composable Unix pipelines.",
            "`2>&1 >/dev/null | cmd` isolates stderr cleanly without creating temp files.",
            "`tee` supports simultaneous audit logging and interactive terminal visibility."
          ],
          disadvantages: [
            "Non-intuitive left-to-right pointer semantics trip even experienced engineers.",
            "Using Bash-only `&>` or `|&` breaks scripts executed under `/bin/sh` (`dash` on Ubuntu/Debian)."
          ],
          useCases: [
            "Cron job logging (`job.sh >> /var/log/job.log 2>&1`).",
            "Filtering only compiler/runtime stderr warnings in CI pipelines.",
            "Live deployment logs archived with `2>&1 | tee -a deploy.log`."
          ]
        },
        examPoints: [
          "Always remember: `cmd > f 2>&1` sends BOTH streams to `f`; `cmd 2>&1 > f` sends stdout to `f` and stderr to terminal!",
          "Pipe `|` connects FD 1 to FD 0 only; stderr skips the pipe unless `2>&1 |` precedes it.",
          "`cmd 2>&1 >/dev/null | grep x` deliberately sends ONLY `cmd`'s stderr into `grep`.",
          "Quote the here-doc delimiter (`<<'EOF'`) to prevent `$var`, `` `cmd` ``, and `$(cmd)` expansion.",
          "`tee -a` appends; plain `tee` truncates the destination file on every run."
        ],
        quickRevision: [
          {
            id: "shp-redir-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given a function `f() { echo A; echo B >&2; }`, what appears in `out.txt` and on the terminal after running `f 2>&1 > out.txt`?",
            options: [
              "out.txt: A and B; terminal: empty",
              "out.txt: A; terminal: B",
              "out.txt: B; terminal: A",
              "out.txt: empty; terminal: A and B"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: both go to out.txt only when written `> out.txt 2>&1`.",
              "Correct: `2>&1` first points FD 2 to the terminal (FD 1's initial target), then `> out.txt` redirects FD 1 to `out.txt`.",
              "Incorrect: FD 1 is redirected to out.txt, so A (stdout) goes to out.txt.",
              "Incorrect: FD 1 is explicitly redirected to out.txt."
            ],
            answer: "out.txt: A; terminal: B",
            explanation: "Redirections execute left to right and `2>&1` copies FD 1's current target pointer."
          },
          {
            id: "shp-redir-q2",
            type: "Output-Based",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `f 2>&1 >/dev/null | wc -l` count when `f` writes 3 lines to stdout and 2 lines to stderr?",
            options: ["5", "3", "2", "0"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: stdout is explicitly discarded to `/dev/null`.",
              "Incorrect: those 3 stdout lines went to `/dev/null`.",
              "Correct: the pipe sets FD 1 to the pipe FIRST; then `2>&1` points FD 2 to the pipe; then `>/dev/null` discards FD 1—so ONLY the 2 stderr lines enter `wc -l`!",
              "Incorrect: FD 2 was already duped to the pipe before FD 1 moved to `/dev/null`."
            ],
            answer: "2",
            explanation: "Shell creates the pipe (FD 1 -> pipe) BEFORE evaluating the command's own redirections (`2>&1 >/dev/null`)."
          },
          {
            id: "shp-redir-q3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which redirection works identically in BOTH strict POSIX `/bin/sh` (`dash`) and Bash to combine stdout and stderr into `app.log`?",
            options: [
              "cmd &> app.log",
              "cmd >& app.log",
              "cmd > app.log 2>&1",
              "cmd |& cat > app.log"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `&>` is a Bash/zsh extension; in `/bin/sh` it backgrounds `cmd`!",
              "Incorrect: `>& file` is a non-POSIX Bash extension.",
              "Correct: `> app.log 2>&1` is 100% POSIX compliant across sh, dash, ash, ksh, bash, and zsh.",
              "Incorrect: `|&` is a Bash 4+ shorthand, invalid in POSIX `/bin/sh`."
            ],
            answer: "cmd > app.log 2>&1",
            explanation: "Fun disaster fact: `cmd &> app.log` in `/bin/sh` runs `cmd` in the background (`&`) and creates an empty `app.log`!"
          },
          {
            id: "shp-redir-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the effect of quoting the delimiter in a here-document (`cat <<'EOF' ... EOF`)?",
            options: [
              "Outputs single quotes around every line",
              "Prevents parameter expansion ($var), command substitution ($(cmd)), and backslash escapes inside the body",
              "Requires EOF to be indented with spaces",
              "Redirects stderr into the here-document"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: the quotes are consumed by the shell and never printed.",
              "Correct: quoting any character of the delimiter (`'EOF'`, `\"EOF\"`, or `\\EOF`) treats the entire body literally.",
              "Incorrect: stripping leading tabs requires `<<-EOF`, not quoting.",
              "Incorrect: here-docs always feed stdin (FD 0)."
            ],
            answer: "Prevents parameter expansion ($var), command substitution ($(cmd)), and backslash escapes inside the body",
            explanation: "Always quote `<<'EOF'` when generating config templates or remote scripts where `$var` should expand later, not locally."
          },
          {
            id: "shp-redir-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You want to see both stdout and stderr live on screen while APPENDING them to `build.log`. Which command is right?",
            options: [
              "make | tee build.log",
              "make 2>&1 | tee build.log",
              "make 2>&1 | tee -a build.log",
              "make | tee -a build.log 2>&1"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: misses stderr AND overwrites (truncates) build.log.",
              "Incorrect: captures stderr, but overwrites build.log instead of appending.",
              "Correct: `2>&1` merges stderr into the pipe for `tee`, and `-a` appends rather than truncating.",
              "Incorrect: `2>&1` on `tee` only redirects tee's own errors; `make`'s stderr still bypasses the pipe."
            ],
            answer: "make 2>&1 | tee -a build.log",
            explanation: "Attach `2>&1` to the producer (`make`) before `|`, and pass `-a` to `tee` to preserve prior log contents."
          }
        ]
      },
      {
        id: "shp-pipes-subshell",
        title: "Pipeline Subshell Trap & Process Substitution (<(cmd), >(cmd))",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Subshell Scoping & Named-Pipe Descriptors",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Subshell Trap", "Process Substitution", "SEBI Phase I"],
        definition:
          "In Bash, every stage of a pipeline runs in its own forked **subshell** by default—so variables modified inside `cmd | while read x; do ((count++)); done` vanish the instant the loop ends! Process substitution `<(cmd)` and `>(cmd)` expose a command's stdout/stdin as a pseudo-file path (`/dev/fd/63` or FIFO), eliminating temp files AND keeping `while` loops in the parent shell.",
        whyItExists:
          "The `count=0; cmd | while read line; do count=$((count+1)); done; echo $count` bug printing `0` is arguably the #1 Bash interview & exam trap. Meanwhile, commands like `diff` and `comm` require two *filenames*—process substitution `diff <(sort a) <(sort b)` feeds sorted streams directly in memory without creating cleanup files.",
        howItWorks:
          "1. Why Variables Vanish in Pipelines: When Bash executes `cmd | while ...; do count=$((count+1)); done`, the kernel forks a child subshell for `while`. Inside that child, `count` becomes 1, 2, 3...; when `cmd` hits EOF, the child exits and discards its memory copy. The parent shell's `count` is still `0`! (Exceptions: `ksh`/`zsh` run the LAST stage in the current shell; Bash 4.2+ offers `shopt -s lastpipe` ONLY when job control `set +m` is disabled, i.e., non-interactive scripts.)\n2. Clean Fixes for the Subshell Trap: (a) Redirect via process substitution: `while IFS= read -r line; do ((++count)); done < <(cmd)` — NOTE the space between `<` and `<(`! (Otherwise `<<` is parsed as a here-document!). (b) Use a here-string `<<< \"$output\"`. (c) Group downstream consumers inside `{ while ...; done; echo \"$count\"; }` so printing happens in the same subshell.\n3. Process Substitution Mechanics: `<(cmd)` runs `cmd` asynchronously and substitutes a readable path like `/dev/fd/63` (Linux procfs) or `/tmp/sh-np.XXXX` FIFO. `>(cmd)` substitutes a writable path feeding `cmd`'s stdin (e.g., `tee >(grep ERR > err.log) >(grep WARN > warn.log)`!). NOTE: Bash/zsh/ksh feature—NOT valid in POSIX `/bin/sh`!\n4. Important Caveat: `/dev/fd/N` paths are non-seekable streams (cannot rewind/seek twice), and Bash does NOT automatically propagate the exit status of `<(cmd)` (Wait/trap caveats apply; Bash 4.4+ allows `wait $!` for the last one).",
        keyDetails: [
          "Every pipeline stage in Bash runs in a child subshell—modifications to variables, arrays, or `cd` inside `cmd | while ...` are LOST in the parent!",
          "Fix with `while ...; do ...; done < <(cmd)`: MUST include a space between `<` and `<(` so Bash doesn't parse `<<` (here-doc)!",
          "`diff <(sort file1) <(sort file2)` compares two sorted streams without creating temporary files.",
          "`shopt -s lastpipe` makes Bash run the last pipeline stage in the current shell ONLY when job control is off (`set +m`, non-interactive).",
          "Process substitution `<(cmd)` / `>(cmd)` is NOT POSIX—never use it with `#!/bin/sh`.",
          "With `cmd > >(logger)`, stdout may finish flushing slightly after `cmd` returns because `logger` runs asynchronously."
        ],
        workedExample: {
          title: "Tracing `count=0` Lost in Pipe vs Preserved with `< <(printf ...)`",
          scenario:
            "Compare: (A) `count=0; printf 'a\\nb\\nc\\n' | while read -r x; do ((++count)); done; echo $count` vs (B) `count=0; while read -r x; do ((++count)); done < <(printf 'a\\nb\\nc\\n'); echo $count`.",
          expectedOutcome:
            "(A) prints `0` because the `while` loop executes inside a forked subshell whose `count=3` dies on exit, leaving the parent's `count=0`. (B) prints `3` because `< <(printf ...)` feeds a `/dev/fd/63` descriptor directly into the parent shell's `while` loop!"
        },
        visual: {
          title: "Parent Shell vs Subshell Memory Isolation in Pipelines",
          caption: "Comparing `cmd | while read` (lost variable!) against `while read ... < <(cmd)` (preserved!).",
          spec: {
            kind: "sequence",
            actors: ["Parent Shell (count=0)", "Forked Subshell", "Producer (printf)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Pipe forks subshell (copies count=0)", tone: "warn" },
              { step: 2, from: 2, to: 1, label: "Streams a, b, c via pipe", tone: "neutral" },
              { step: 3, from: 1, to: 1, label: "Child sets count=1→2→3", tone: "accent" },
              { step: 4, from: 1, to: 0, label: "Child exits — count=3 DISCARDED!", tone: "error" },
              { step: 5, from: 2, to: 0, label: "FIX: < <(printf ...) feeds parent /dev/fd/63", note: "Parent sets count=3!", tone: "success" }
            ]
          },
          components: [
            { label: "Parent Shell", desc: "Holds the original `count=0`; never receives variable mutations from child processes." },
            { label: "Forked Subshell", desc: "Right-hand side of `|`; gets a copy-on-write snapshot of parent memory that vanishes on exit." },
            { label: "< <(cmd)", desc: "Runs `cmd` asynchronously and exposes its stdout as `/dev/fd/N`, so `while` stays in the Parent Shell." }
          ],
          walkthroughSteps: [
            "In `cmd | while read`, Bash forks a subshell for `while` with a copy of `count=0`.",
            "Each loop iteration increments the CHILD's `count` (1, 2, 3).",
            "When `cmd` closes stdout, the child exits; Unix destroys child address space -> parent still reads `count=0`!",
            "Replacing the pipe with `< <(cmd)` redirects stdin of the parent's `while` loop from `/dev/fd/63`, so `count` becomes `3`!"
          ]
        },
        comparisonTable: {
          title: "Ways to Avoid Losing Loop Variables in Bash",
          headers: ["Pattern", "Prints `count=3`?", "POSIX `/bin/sh`?", "Best Use Case"],
          rows: [
            ["cmd | while read r; do ...; done", "NO (prints 0!)", "Yes (same bug in dash)", "Anti-pattern when mutating vars"],
            ["while read r; do ...; done < <(cmd)", "YES (prints 3)", "No (Bash/ksh/zsh)", "Streaming large command output cleanly"],
            ["while read r; do ...; done <<< \"$out\"", "YES (prints 3)", "No (Bash/ksh/zsh)", "Small in-memory variable (adds trailing \\n)"],
            ["set +m; shopt -s lastpipe; cmd | while ...", "YES (prints 3)", "No (Bash 4.2+)", "When keeping natural left-to-right pipe style"],
            ["cmd > tmp; while read r; do ...; done < tmp", "YES (prints 3)", "Yes (strict POSIX)", "Portable scripts needing `/bin/sh`"]
          ]
        },
        examples: [
          {
            title: "Subshell Trap Demo, `< <(cmd)` Fix & Multi-Stream `>(cmd)` Fan-Out",
            description: "Proves variable loss in pipelines, fixes it with process substitution, and fans logs to two grep targets with diff/tee.",
            language: "bash",
            code: "#!/usr/bin/env bash\n# 1. Classic subshell trap\ncount=0\nprintf 'alpha\\nbeta\\ngamma\\n' | while IFS= read -r line; do\n  (( ++count ))\ndone\necho \"pipe_count=$count  (LOST!)\"\n\n# 2. Process substitution fix (note space in '< <('!)\ncount=0\nwhile IFS= read -r line; do\n  (( ++count ))\ndone < <(printf 'alpha\\nbeta\\ngamma\\n')\necho \"procsub_count=$count (PRESERVED!)\"\n\n# 3. diff two command outputs without temp files\ndiff <(printf 'b\\na\\n' | sort) <(printf 'a\\nc\\n' | sort) || true\n\n# 4. Inspect what <(cmd) actually expands to\necho \"expands_to=$(echo <(true))\"",
            output: "pipe_count=0  (LOST!)\nprocsub_count=3 (PRESERVED!)\n2c2\n< b\n---\n> c\nexpands_to=/dev/fd/63"
          }
        ],
        prosCons: {
          advantages: [
            "Eliminates messy intermediate temp files for `diff`, `comm`, `paste`, and `join`.",
            "Fixes the pipeline subshell variable-loss bug without loading huge files into RAM.",
            "`>(cmd)` fans a single stream out to multiple parallel consumers via `tee`."
          ],
          disadvantages: [
            "Not portable to strict POSIX `/bin/sh`.",
            "`< <(cmd)` silently drops the exit status of `cmd` in older Bash (no `pipefail` catch!).",
            "Output streams `/dev/fd/N` are sequential pipes—programs calling `lseek()` fail on them."
          ],
          useCases: [
            "Populating Bash arrays or counters inside `while read` loops from `find`/`jq`/`curl`.",
            "Running `diff <(ssh host1 cat cfg) <(ssh host2 cat cfg)` across remote servers.",
            "Splitting a single log stream to simultaneous error & archive handlers with `tee >(cmd1) >(cmd2)`."
          ]
        },
        examPoints: [
          "`count=0; seq 5 | while read n; do count=$((count+n)); done; echo $count` prints `0` in Bash (subshell isolation!).",
          "Always put a space in `< <(cmd)` — `<<(cmd)` is parsed as a here-document (`<<`) syntax error!",
          "In `zsh` and `ksh`, the last pipeline stage runs in the current shell (so `count` prints `15`); in Bash, `shopt -s lastpipe` requires `set +m`.",
          "Process substitution `<(cmd)` evaluates to `/dev/fd/63` (or similar FD path) on Linux/macOS.",
          "Errors inside `<(cmd)` are NOT caught by `set -eo pipefail`."
        ],
        quickRevision: [
          {
            id: "shp-pipe-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following Bash script output?",
            codeSnippet: {
              language: "bash",
              code: "sum=0\nprintf '10\\n20\\n30\\n' | while read -r n; do\n  sum=$(( sum + n ))\ndone\necho \"$sum\""
            },
            options: ["60", "30", "0", "Syntax error"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `sum=60` exists only inside the forked child subshell handling the right-hand side of `|`.",
              "Incorrect: it is not overwritten with the last item; the parent's `sum` is never touched.",
              "Correct: Bash executes pipeline stages in subshells, so the parent prints its unchanged `sum=0`.",
              "Incorrect: the syntax is completely legal Bash."
            ],
            answer: "0",
            explanation: "Fix by writing `while read -r n; do sum=$((sum+n)); done < <(printf '10\\n20\\n30\\n')`."
          },
          {
            id: "shp-pipe-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `while read -r f; do echo \"$f\"; done <<(find . -type f)` fail with a syntax error?",
            options: [
              "find cannot be used inside process substitution",
              "Missing space between `<` and `<(` causes Bash to parse `<<` as a here-document operator!",
              "Missing `shopt -s lastpipe`",
              "Process substitution only accepts quoted strings"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: any command (including `find`) works inside `<(...)`.",
              "Correct: the tokenizer greedily reads `<<` as a here-doc instead of redirection `<` followed by process substitution `<(...)`.",
              "Incorrect: lastpipe is unrelated to `< <(cmd)` syntax.",
              "Incorrect: process substitution runs commands directly, not quoted strings."
            ],
            answer: "Missing space between `<` and `<(` causes Bash to parse `<<` as a here-document operator!",
            explanation: "Always write `< <(cmd)` with a mandatory space between the redirection `<` and process substitution `<(`."
          },
          {
            id: "shp-pipe-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Under Linux, what string does Bash typically pass as arguments to `diff` when running `diff <(cmd1) <(cmd2)`?",
            options: [
              "The literal stdout text of cmd1 and cmd2",
              "Two pseudo-file paths like `/dev/fd/63` and `/dev/fd/62`",
              "PID numbers of cmd1 and cmd2",
              "Nothing; diff reads both streams from stdin"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: that describes command substitution `$(cmd)`, not process substitution `<(cmd)`.",
              "Correct: Bash opens anonymous pipes and replaces `<(cmd1)`/`<(cmd2)` with `/dev/fd/N` file descriptor paths.",
              "Incorrect: diff requires filenames, not PIDs.",
              "Incorrect: stdin is a single stream; diff takes two file path arguments."
            ],
            answer: "Two pseudo-file paths like `/dev/fd/63` and `/dev/fd/62`",
            explanation: "Process substitution bridges command streams to programs expecting filename arguments."
          },
          {
            id: "shp-pipe-q4",
            type: "Comparison",
            difficulty: "Advanced",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is TRUE about `shopt -s lastpipe` in Bash?",
            options: [
              "It works automatically in interactive terminals with default settings",
              "It runs the last pipeline command in the current shell ONLY when job control is disabled (`set +m`)",
              "It disables subshells for ALL stages of a pipeline",
              "It is part of the POSIX `/bin/sh` standard"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: interactive shells enable job control (`-m`) by default, which disables `lastpipe`.",
              "Correct: in non-interactive scripts (or after `set +m`), `shopt -s lastpipe` runs the final stage in the current shell so variable updates persist.",
              "Incorrect: earlier stages in the pipeline still run in subshells.",
              "Incorrect: `lastpipe` is a Bash 4.2+ extension."
            ],
            answer: "It runs the last pipeline command in the current shell ONLY when job control is disabled (`set +m`)",
            explanation: "Non-interactive scripts disable job control by default, so `shopt -s lastpipe` works in scripts but surprises users typing it at an interactive prompt!"
          },
          {
            id: "shp-pipe-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command lets you compare the sorted output of two remote config files without leaving temp files on disk?",
            options: [
              "diff $(ssh a sort /etc/cfg) $(ssh b sort /etc/cfg)",
              "diff <(ssh a sort /etc/cfg) <(ssh b sort /etc/cfg)",
              "ssh a sort /etc/cfg | diff | ssh b sort /etc/cfg",
              "diff >(ssh a sort /etc/cfg) >(ssh b sort /etc/cfg)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `$(...)` substitutes file CONTENTS as CLI filename arguments, crashing diff!",
              "Correct: `<(...)` gives `diff` two readable `/dev/fd/N` paths connected to each SSH command's stdout.",
              "Incorrect: diff takes two file inputs; it cannot sit between two pipes like that.",
              "Incorrect: `>(...)` is for writable consumer stdin, not readable inputs."
            ],
            answer: "diff <(ssh a sort /etc/cfg) <(ssh b sort /etc/cfg)",
            explanation: "Use `<(cmd)` whenever a tool wants to READ from a file path; use `>(cmd)` whenever a tool wants to WRITE to a file path."
          }
        ]
      }
    ]
  },
  {
    id: "shp-cmd-subst",
    title: "15. Command Substitution",
    moduleId: "shp-mod-ops",
    moduleTitle: "3. Arithmetic, Files, Exit Codes, Pipes & Command Substitution",
    summary:
      "Modern $(cmd) vs legacy backticks (`cmd`), clean nesting without backslash pyramids, automatic trailing newline stripping (and why binary/exact-newline data breaks!), and word splitting + globbing when command substitutions are left unquoted.",
    concepts: [
      {
        id: "shp-cmd-subst-core",
        title: "$(cmd) vs Backticks, Nesting, Trailing Newline Stripping & Quoting",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Capturing Command Output Safely",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Command Substitution", "Quoting", "SEBI Phase I"],
        definition:
          "Command substitution runs a command inside a subshell, captures its stdout (FD 1), strips ALL trailing newline characters (`\\n`), and substitutes the resulting text onto the command line. Modern POSIX & Bash scripts ALWAYS use `$(cmd)` instead of legacy backticks `` `cmd` ``.",
        whyItExists:
          "Scripts routinely capture dynamic values—timestamps (`today=$(date +%F)`), hostnames, line counts, JSON fields from `jq`, or directory paths (`dir=$(dirname \"$0\")`). Legacy backticks turn nested substitutions and escaped quotes into unreadable backslash nightmares, while unquoted `$(cmd)` triggers destructive word splitting and pathname globbing.",
        howItWorks:
          "1. `$(cmd)` vs Legacy Backticks (`` `cmd` ``): Backticks perform an extra backslash-stripping pass before parsing (`\\$`, `` \\` ``, `\\\\` shrink!) and require exponential escaping when nested: `` `echo \\`echo hi\\`` ``. By contrast, `$(cmd)` is 100% POSIX, requires NO backslash gymnastics for nesting (`$(echo $(echo hi))`), and gives quotes inside `$(...)` their own fresh context (`\"$(echo \"hello world\")\"` works cleanly!).\n2. Trailing Newline Stripping: Bash deletes ALL trailing `\\n` bytes (not just one!). `x=$(printf 'a\\n\\n\\n')` sets `x=\"a\"`! Interior newlines stay intact. Preserving exact trailing newlines requires a sentinel trick: `x=$(printf 'a\\n\\n'; printf x); x=${x%x}`! Note: NUL bytes (`\\0`) cannot live in Bash strings—Bash warns and strips them!\n3. Unquoted Word Splitting & Globbing (Huge Bug!): Leaving `$(cmd)` unquoted runs IFS word splitting AND glob expansion (`*`, `?`, `[...]`) on the captured output. If a command outputs `file *.txt`, `echo $(cmd)` expands `*.txt` to every `.txt` file in the current directory! Always write `\"$(cmd)\"` unless splitting is explicitly desired (and even then prefer `mapfile`/`readarray`).\n4. Exit Status Propagation: Plain assignment `out=$(failing_cmd)` sets `$?` to `failing_cmd`'s exit status (so `set -e` catches it). Passing it as an argument (`echo \"$(failing_cmd)\"`) or inside `local out=$(failing_cmd)` hides the exit code behind `echo`/`local`'s `0`!",
        keyDetails: [
          "Always prefer `$(cmd)` over legacy backticks `` `cmd` `` — `$(cmd)` is POSIX-standard, nests cleanly, and avoids extra backslash stripping.",
          "Command substitution strips ALL trailing `\\n` characters, NOT just the last one (`$(printf 'hi\\n\\n\\n')` becomes `hi`).",
          "Always double-quote `\"$(cmd)\"` to preserve internal newlines/spaces and stop accidental wildcard (`*`) expansion.",
          "`x=\"$(echo \"hi\")\"` is valid and clean—double quotes inside `$(...)` do NOT close the outer double quotes!",
          "Bash variables cannot store NUL (`\\0`) bytes; command substitution strips them (and emits a warning in Bash 4.4+).",
          "In `x=$(cmd)`, `$?` equals `cmd`'s exit status; in `local x=$(cmd)` or `echo $(cmd)`, `$?` is `0` (`local`/`echo` status)!"
        ],
        workedExample: {
          title: "Nesting, Trailing Newline Stripping & Unquoted Glob Disaster",
          scenario:
            "A directory contains `secret.txt`. Command `out=$(printf 'a\\n\\n\\n')`, and a script runs unquoted `echo $(printf 'val *')` vs quoted `echo \"$(printf 'val *')\"`.",
          expectedOutcome:
            "`out` holds just `a` (all three trailing newlines stripped!). Unquoted `echo $(printf 'val *')` splits on space and expands `*` to `secret.txt`, printing `val secret.txt`! Quoted `echo \"$(printf 'val *')\"` prints literal `val *` safely."
        },
        visual: {
          title: "Command Substitution Pipeline Inside Bash",
          caption: "From subshell stdout capture through newline stripping and optional IFS splitting + globbing.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Subshell executes cmd",
                statusNote: "stdout captured via internal pipe",
                cells: [
                  { label: "val *\\n\\n", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Strip ALL trailing \\n",
                statusNote: "Interior newlines kept; trailing \\n dropped",
                cells: [
                  { label: "val *", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3a. Unquoted: echo $(cmd)",
                statusNote: "Word-split + GLOBBED! (BUG)",
                cells: [
                  { label: "val", highlight: "error" },
                  { label: "secret.txt", highlight: "error" }
                ]
              },
              {
                stepTitle: "3b. Quoted: echo \"$(cmd)\"",
                statusNote: "Exact literal string preserved (SAFE)",
                cells: [
                  { label: "val *", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Subshell Pipe", desc: "Forked child executes `cmd`; its FD 1 flows back into the parent shell's parser buffer." },
            { label: "Newline Trimmer", desc: "Strips every trailing `0x0A` (`\\n`) byte unconditionally—even if there are 10 blank lines." },
            { label: "Double Quotes", desc: "Suppresses both IFS word splitting and pathname expansion (`*`, `?`, `[]`) on the returned text." }
          ],
          walkthroughSteps: [
            "Bash forks a subshell to run `cmd` and captures stdout (stderr still prints directly unless redirected).",
            "All trailing `\\n` bytes are stripped from the captured stdout.",
            "If unquoted, Bash runs IFS word splitting and expands globs (`*`) against the filesystem.",
            "When wrapped in double quotes `\"$(cmd)\"`, the exact string (minus trailing `\\n`) becomes one safe word."
          ]
        },
        comparisonTable: {
          title: "`$(cmd)` vs Legacy Backticks `` `cmd` ``",
          headers: ["Aspect", "$(cmd)", "`cmd` (Backticks)"],
          rows: [
            ["POSIX Standard", "Yes", "Yes (deprecated style)"],
            ["Nesting", "`$(a $(b $(c)))` (clean)", "`` `a \\`b \\\\\\`c\\\\\\`\\`` `` (nightmare!)"],
            ["Backslash handling", "Literal inside `$(...)`", "Extra pass strips `\\` before `$`, `` ` ``, `\\`"],
            ["Quotes inside", "`\"$(echo \"a b\")\"` (independent)", "Confusing escaping needed with `\"`"],
            ["Readability / ShellCheck", "Preferred (passes)", "Flagged by ShellCheck SC2006"]
          ]
        },
        examples: [
          {
            title: "Nesting, Sentinel Newline Preservation & Quoting Trap",
            description: "Demonstrates clean nesting, stripping of multiple trailing newlines, sentinel preservation, and unquoted globbing.",
            language: "bash",
            code: "#!/usr/bin/env bash\nworkdir=$(mktemp -d); trap 'rm -rf -- \"$workdir\"' EXIT\ntouch \"$workdir/report.csv\"\ncd \"$workdir\"\n\n# 1. Clean nesting\necho \"nested=$(echo \"inner=$(echo 42)\")\"\n\n# 2. Trailing newline stripping vs sentinel trick\nraw=$(printf 'line1\\n\\n\\n')\nprintf 'stripped=[%s] len=%d\\n' \"$raw\" \"${#raw}\"\n\nkeep=$(printf 'line1\\n\\n'; printf 'X')\nkeep=${keep%X}\nprintf 'preserved_len=%d\\n' \"${#keep}\"\n\n# 3. Unquoted globbing danger vs quoted safety\necho \"unquoted:\" $(printf 'item *')\necho \"quoted:  \" \"$(printf 'item *')\"",
            output: "nested=inner=42\nstripped=[line1] len=5\npreserved_len=7\nunquoted: item report.csv\nquoted:   item *"
          }
        ],
        prosCons: {
          advantages: [
            "`$(cmd)` nests arbitrarily deep with zero extra escaping.",
            "Quotes inside `$(...)` start a fresh quoting context, avoiding confusing quote escapes.",
            "Captures stdout cleanly for variables, tests, and strings."
          ],
          disadvantages: [
            "Strips ALL trailing newlines (breaks exact file-byte capture unless using a sentinel).",
            "Cannot store binary data or NUL (`\\0`) bytes in Bash variables.",
            "Spawns a subshell; avoid putting `$(cmd)` inside tight loops."
          ],
          useCases: [
            "Capturing `today=$(date +%Y-%m-%d)` or `host=$(hostname -s)`.",
            "Reading API fields with `token=$(jq -r .token <<< \"$resp\")`.",
            "Checking output length or embedding dynamic labels in log messages."
          ]
        },
        examPoints: [
          "`$(cmd)` strips ALL trailing newlines (not just one!): `x=$(printf 'a\\n\\n\\n')` has length 1 (`a`).",
          "Backticks require escaping nested backticks (`\\`...\\``) and trigger SC2006 in ShellCheck; always use `$(cmd)`.",
          "Unquoted `$(cmd)` triggers BOTH IFS word splitting AND glob expansion (`*` becomes filenames!).",
          "Inside `\"$(cmd \"arg with spaces\")\"`, inner quotes do NOT prematurely terminate outer double quotes.",
          "Use the sentinel trick `x=$(cat f; printf x); x=${x%x}` if trailing newlines MUST be preserved."
        ],
        quickRevision: [
          {
            id: "shp-cmd-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is `${#x}` (string length) after running `x=$(printf 'hi\\n\\n\\n')` in Bash?",
            options: ["5", "4", "3", "2"],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: command substitution does not retain all 3 trailing newlines.",
              "Incorrect: it strips ALL trailing newlines, not just one.",
              "Incorrect: even two newlines would be stripped.",
              "Correct: all three trailing `\\n` characters are removed, leaving just `hi` (length 2)."
            ],
            answer: "2",
            explanation: "POSIX command substitution removes every trailing newline byte from captured stdout."
          },
          {
            id: "shp-cmd-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a directory containing `a.log` and `b.log`, what does `echo $(printf 'prefix *.log')` print?",
            options: [
              "prefix *.log",
              "prefix a.log b.log",
              "*.log",
              "Syntax error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: literal `prefix *.log` only prints when quoted as `\"$(...)\"`.",
              "Correct: unquoted command substitution undergoes word splitting and pathname expansion, turning `*.log` into `a.log b.log`.",
              "Incorrect: `prefix` is still printed.",
              "Incorrect: unquoted substitution is valid syntax (just dangerous)."
            ],
            answer: "prefix a.log b.log",
            explanation: "Double-quote `\"$(cmd)\"` to suppress both word splitting and globbing."
          },
          {
            id: "shp-cmd-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Does `x=\"$(echo \"hello world\")\"` cause a quoting syntax error in Bash?",
            options: [
              "Yes — the inner quote closes the outer quote prematurely",
              "No — `$(...)` creates an independent quoting context, so `x` gets `hello world`",
              "Only in Bash 5+, fails in Bash 4",
              "No, but `x` stores literal quotes `\"hello world\"`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: unlike old backticks or naive macro substitution, `$(...)` parses its interior recursively.",
              "Correct: POSIX specifies that double quotes inside `$(...)` nest cleanly inside outer double quotes.",
              "Incorrect: this has been required by POSIX since Bash 2/3.",
              "Incorrect: the inner double quotes are removed by quote removal inside the subshell."
            ],
            answer: "No — `$(...)` creates an independent quoting context, so `x` gets `hello world`",
            explanation: "Independent quoting and clean nesting are the top reasons `$(cmd)` replaced backticks."
          },
          {
            id: "shp-cmd-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `echo \"$(false)\"; echo $?` print `0`, whereas `x=$(false); echo $?` prints `1`?",
            options: [
              "Quotes force exit status to 0",
              "`echo` succeeds and sets `$?` to 0, overwriting `$(false)`'s status; bare assignment preserves the substitution's exit code",
              "false returns 0 inside echo",
              "x=$(false) ignores subshell errors"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: quotes only suppress splitting/globbing.",
              "Correct: in `echo \"$(false)\"`, the outer command is `echo` (returns 0). In `x=$(false)`, there is no command name, so `$?` inherits `$(false)`'s exit status (1).",
              "Incorrect: `false` always exits with 1.",
              "Incorrect: bare assignment propagates the command substitution's exit code."
            ],
            answer: "`echo` succeeds and sets `$?` to 0, overwriting `$(false)`'s status; bare assignment preserves the substitution's exit code",
            explanation: "That is why `local x=$(false)` also masks errors—because `local` acts as the outer command!"
          },
          {
            id: "shp-cmd-q5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How do you write a nested command substitution replacing `` `echo \\`date +%Y\\`` `` in modern Bash?",
            options: [
              "$(echo \\$(date +%Y))",
              "$(echo $(date +%Y))",
              "$((echo $(date +%Y)))",
              "${echo ${date +%Y}}"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: escaping `$` prints literal `$(date +%Y)` instead of executing it.",
              "Correct: `$(...)` nests directly with zero backslash escaping.",
              "Incorrect: `$(( ))` is integer arithmetic expansion, not command substitution.",
              "Incorrect: `${ }` is parameter expansion, not command substitution."
            ],
            answer: "$(echo $(date +%Y))",
            explanation: "Never escape nested `$(...)`—and retire legacy backticks (ShellCheck SC2006)."
          }
        ]
      }
    ]
  },
  {
    id: "shp-regex",
    title: "16. Regular Expressions in Shell",
    moduleId: "shp-mod-text-scripts",
    moduleTitle: "4. Regex, grep/sed/awk, Processes, Debugging & Real Scripts",
    summary:
      "BRE vs ERE (-E) vs PCRE (-P) escaping differences across grep/sed/awk, anchors (^, $), character classes and locale-safe POSIX classes ([[:digit:]]), quantifiers (* + ? {m,n}), greedy vs lazy matching, capture groups, and backreferences (\\1).",
    concepts: [
      {
        id: "shp-regex-flavors",
        title: "BRE vs ERE (-E) vs PCRE (-P), Anchors, POSIX Classes & Quantifiers",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Regex Dialects & Metacharacter Rules",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Regex", "BRE", "ERE", "PCRE"],
        definition:
          "Shell tools do NOT share one regex syntax! Classic `grep` and `sed` default to **BRE** (Basic Regular Expressions), `grep -E` / `sed -E` (or `-r` GNU) / `awk` / Bash `[[ =~ ]]` use **ERE** (Extended Regular Expressions), and GNU `grep -P` enables **PCRE** (Perl-Compatible Regex) adding non-greedy `*?`, lookarounds, and `\\d`.",
        whyItExists:
          "More than half of shell regex bugs stem from escaping the wrong metacharacter—writing `grep 'a+b'` (matches literal `+` in BRE!) or `sed 's/(foo)/\\1/'` (matches literal parens in BRE!). Mixing up shell globs (`*.txt`) with regex (`.*\\.txt`) is another classic exam trap.",
        howItWorks:
          "1. Core BRE vs ERE Rule: In **BRE** (`grep`, `sed`), `?`, `+`, `{`, `}`, `(`, `)`, and `|` match LITERALLY unless backslash-escaped (`\\+`, `\\?`, `\\{m,n\\}`, `\\(...\\)`, `\\|`). In **ERE** (`grep -E`, `sed -E`, `awk`, Bash `[[ s =~ re ]]`), they are SPECIAL metacharacters unescaped (`+`, `?`, `{m,n}`, `(...)`, `|`)—escaping them matches literals!\n2. PCRE (`grep -P`, GNU grep only, NOT macOS BSD grep!): Adds `\\d` (digit), `\\w` (word), `\\s` (whitespace), non-greedy quantifiers (`+?`, `*?`), non-capturing groups `(?:...)`, and lookahead/lookbehind (`(?=...)`, `(?<=...)`). Note: `grep -E` does NOT support `\\d` (it matches literal `d`!).\n3. Anchors & Boundaries: `^` matches start of line (inside `[^abc]` it negates the character class!); `$` matches end of line; `\\<` / `\\>` or `\\b` match word boundaries (GNU `grep`/`sed`).\n4. POSIX Character Classes (Locale-Safe!): Always double-bracketed: `[[:digit:]]` (0–9), `[[:alpha:]]` (letters), `[[:alnum:]]`, `[[:space:]]` (space/tab/etc.), `[[:upper:]]`, `[[:lower:]]`, `[[:xdigit:]]`. Why not `[a-z]`? In locales like `en_US.UTF-8`, collation interleaves `aAbBcC...z`, so `[a-z]` can accidentally match uppercase letters unless `LC_ALL=C` is set!\n5. Regex vs Glob: In shell globbing, `*` = zero or more of ANY char and `?` = exactly one char. In regex, `.` = one char, `*` = zero or more of the PRECEDING atom (`.*` matches any string!). Always single-quote regex patterns to shield `$`, `*`, `[`, `(`, `\\` from shell expansion!",
        keyDetails: [
          "BRE (`grep`, `sed`): `+ ? ( ) { } |` are LITERAL unless escaped (`\\+ \\? \\( \\) \\{ \\} \\|`).",
          "ERE (`grep -E`, `sed -E`, `awk`, `[[ =~ ]]`): `+ ? ( ) { } |` are SPECIAL unescaped!",
          "TRAP: `grep -E '\\d+'` matches literal letter `d`! `\\d`, `\\s`, `*?`, and lookarounds require `grep -P` (PCRE, GNU only).",
          "POSIX classes MUST sit inside outer brackets: `[[:digit:]]`, NEVER `[:digit:]`.",
          "With `en_US.UTF-8`, `[a-z]` can match uppercase letters due to collation order; use `LC_ALL=C` or `[[:lower:]]`.",
          "In Bash `[[ $str =~ $re ]]`, do NOT quote `$re` on the right side (quoting forces literal string match in Bash 3.2+!)."
        ],
        workedExample: {
          title: "Matching an ISO Date `2026-12-26` Across BRE, ERE, and PCRE",
          scenario:
            "Extract lines starting with a 4-digit year, hyphen, 2-digit month, hyphen, 2-digit day.",
          expectedOutcome:
            "BRE (`grep`): `grep '^[0-9]\\{4\\}-[0-9]\\{2\\}-[0-9]\\{2\\}' log`. ERE (`grep -E`): `grep -E '^[[:digit:]]{4}-[[:digit:]]{2}-[[:digit:]]{2}' log`. PCRE (`grep -P`, GNU): `grep -P '^\\d{4}-\\d{2}-\\d{2}' log`. Notice `grep '\\d{4}'` fails completely!"
        },
        visual: {
          title: "Regex Flavor Escaping Matrix: BRE vs ERE vs PCRE",
          caption: "Exact syntax required to invoke special regex meaning (NOT literal char) in each shell dialect.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["1 or more", "0 or 1", "Range m..n", "Group", "Alternation", "Digit class", "Lazy 0+"],
            colHeaders: ["BRE (grep/sed)", "ERE (grep -E/awk)", "PCRE (grep -P)"],
            cells: [
              [{ value: "\\+", highlight: "warn" }, { value: "+", highlight: "success" }, { value: "+", highlight: "success" }],
              [{ value: "\\?", highlight: "warn" }, { value: "?", highlight: "success" }, { value: "?", highlight: "success" }],
              [{ value: "\\{m,n\\}", highlight: "warn" }, { value: "{m,n}", highlight: "success" }, { value: "{m,n}", highlight: "success" }],
              [{ value: "\\( ... \\)", highlight: "warn" }, { value: "( ... )", highlight: "success" }, { value: "( ... )", highlight: "success" }],
              [{ value: "\\|", highlight: "warn" }, { value: "|", highlight: "success" }, { value: "|", highlight: "success" }],
              [{ value: "[[:digit:]]", highlight: "accent" }, { value: "[[:digit:]]", highlight: "accent" }, { value: "\\d", highlight: "success" }],
              [{ value: "N/A", highlight: "dim" }, { value: "N/A", highlight: "dim" }, { value: "*?", highlight: "success" }]
            ],
            footnote: "Note: BSD/macOS grep lacks -P (PCRE); use grep -E or perl/python3 for portable PCRE."
          },
          components: [
            { label: "BRE", desc: "Default in grep and sed; older standard where grouping/quantifiers require backslashes." },
            { label: "ERE", desc: "Enabled by -E in grep/sed, default in awk and Bash `[[ =~ ]]`; cleaner unescaped metacharacters." },
            { label: "PCRE", desc: "GNU grep -P only; supports `\\d`, `\\s`, lazy `*?`, and lookarounds `(?<=...)`." }
          ],
          walkthroughSteps: [
            "Identify which tool and flag you're running (plain grep = BRE; grep -E / awk = ERE; grep -P = PCRE).",
            "Check whether `+`, `?`, `()`, `{}`, `|` need backslashes (BRE = yes; ERE/PCRE = no).",
            "Use POSIX classes `[[:digit:]]` instead of `\\d` whenever running under BRE or ERE.",
            "Single-quote the entire regex so Bash passes backslashes and `$` untouched."
          ]
        },
        comparisonTable: {
          title: "Shell Globbing vs Regular Expressions",
          headers: ["Pattern", "Shell Glob Meaning", "Regex Meaning"],
          rows: [
            ["*", "0 or more of ANY character", "0 or more of the PRECEDING atom (`a*` matches `\"\"`, `a`, `aaa`)"],
            ["?", "Exactly 1 of ANY character", "0 or 1 of the PRECEDING atom (ERE / `\\?` in BRE)"],
            [".", "Literal dot `.`", "Exactly 1 of ANY char (except `\\n`)"],
            ["^foo", "Literal caret + `foo`", "`foo` anchored at start of line"],
            ["[!0-9] vs [^0-9]", "`[!0-9]` negates class in POSIX glob", "`[^0-9]` negates class in regex"]
          ]
        },
        examples: [
          {
            title: "BRE vs ERE, POSIX Classes & Bash [[ =~ ]] Matching",
            description: "Shows identical ISO date matching in BRE and ERE, why \\d fails in ERE, and unquoted Bash regex capture.",
            language: "bash",
            code: "#!/usr/bin/env bash\nsample=$(printf '2026-12-26 OK\\n2026-1-5 BAD\\nddd-dd-dd TRICK\\n')\n\necho \"--- BRE (plain grep) ---\"\nprintf '%s\\n' \"$sample\" | grep '^[0-9]\\{4\\}-[0-9]\\{2\\}-[0-9]\\{2\\}'\n\necho \"--- ERE (grep -E) with POSIX class ---\"\nprintf '%s\\n' \"$sample\" | grep -E '^[[:digit:]]{4}-[[:digit:]]{2}-[[:digit:]]{2}'\n\necho \"--- TRAP: grep -E treats \\\\d as literal d! ---\"\nprintf '%s\\n' \"$sample\" | grep -E '\\d{3}'\n\necho \"--- Bash [[ =~ ]] (DO NOT quote regex!) ---\"\nline=\"ERR code=503 path=/api/orders\"\nre='code=([0-9]+)'\nif [[ $line =~ $re ]]; then\n  echo \"matched=${BASH_REMATCH[0]} code=${BASH_REMATCH[1]}\"\nfi",
            output: "--- BRE (plain grep) ---\n2026-12-26 OK\n--- ERE (grep -E) with POSIX class ---\n2026-12-26 OK\n--- TRAP: grep -E treats \\d as literal d! ---\nddd-dd-dd TRICK\n--- Bash [[ =~ ]] (DO NOT quote regex!) ---\nmatched=code=503 code=503"
          }
        ],
        prosCons: {
          advantages: [
            "POSIX classes (`[[:digit:]]`, `[[:alpha:]]`) stay accurate across UTF-8 locales.",
            "Bash `[[ =~ ]]` extracts matches in-process via `BASH_REMATCH` with zero external fork."
          ],
          disadvantages: [
            "Dialect fragmentation (BRE vs ERE vs PCRE) causes subtle portability bugs between GNU Linux and macOS BSD.",
            "`grep -P` is unavailable on BusyBox/Alpine and macOS default grep."
          ],
          useCases: [
            "Validating IPv4 addresses, dates, ticket IDs, and semantic versions.",
            "Filtering application logs with exact anchored patterns (`^ERROR:`).",
            "Extracting substrings inside pure Bash scripts using `BASH_REMATCH`."
          ]
        },
        examPoints: [
          "In ERE (`grep -E`, `sed -E`, `awk`), `\\d` matches the literal letter `d`! Use `[0-9]` or `[[:digit:]]` (or GNU `grep -P`).",
          "In BRE (`grep`, `sed`), `grep 'a+b'` looks for a literal `+`; use `grep 'a\\+b'` or `grep -E 'a+b'`.",
          "POSIX character classes require double brackets: `[[:digit:]]`, `[[:space:]]`, `[[:alpha:]]`.",
          "In `[[ $s =~ $re ]]`, quoting `\"$re\"` disables regex evaluation in Bash 3.2+ and forces literal matching!",
          "In regex, `^` at start anchors beginning of line; `^` right after `[` negates the character class (`[^0-9]`)."
        ],
        quickRevision: [
          {
            id: "shp-rx-f-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf '123\\nddd\\n' | grep -E '\\d+'` output?",
            options: ["123", "ddd", "Both lines", "Nothing"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `\\d` is a PCRE shorthand, NOT supported in POSIX ERE (`grep -E`).",
              "Correct: in ERE, `\\d` collapses to literal character `d`, so `\\d+` matches `ddd`!",
              "Incorrect: digits `123` do not match literal `d`.",
              "Incorrect: `ddd` matches literal `d+`."
            ],
            answer: "ddd",
            explanation: "Use `[[:digit:]]+` (or `[0-9]+`) with `grep -E`, or use GNU `grep -P '\\d+'`."
          },
          {
            id: "shp-rx-f-q2",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command matches lines containing 1 or more `a` characters followed by `b` in plain `grep` (BRE, no `-E`)?",
            options: ["grep 'a+b' file", "grep 'a\\+b' file", "grep 'a*b' file", "grep 'a?b' file"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: in BRE, unescaped `+` matches a literal plus sign (`a+b`).",
              "Correct: in GNU BRE, `\\+` denotes one-or-more occurrences (POSIX portable equivalent is `aa*b` or `grep -E 'a+b'`).",
              "Incorrect: `a*b` matches 0 or more `a`s, so it also matches `b` alone.",
              "Incorrect: in BRE, `?` is literal."
            ],
            answer: "grep 'a\\+b' file",
            explanation: "In BRE, quantifiers `+`, `?`, `{m,n}` must be backslash-escaped; in ERE (`-E`), they must NOT be escaped."
          },
          {
            id: "shp-rx-f-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `grep '[:digit:]' file` fail to match numeric lines?",
            options: [
              "digit must be uppercase DIGIT",
              "POSIX classes must be nested inside a bracket expression: `[[:digit:]]`",
              "grep does not support POSIX classes",
              "You must use -P for POSIX classes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: POSIX class names are strictly lowercase.",
              "Correct: `[:digit:]` alone is interpreted as a character set matching `:`, `d`, `i`, `g`, or `t`!",
              "Incorrect: POSIX grep supports `[[:digit:]]` in both BRE and ERE.",
              "Incorrect: POSIX classes work in standard BRE and ERE without `-P`."
            ],
            answer: "POSIX classes must be nested inside a bracket expression: `[[:digit:]]`",
            explanation: "Outer `[...]` defines the character class; inner `[:digit:]` names the POSIX element inside it."
          },
          {
            id: "shp-rx-f-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `re='^[0-9]+$'; [[ \"42\" =~ \"$re\" ]]` evaluate to FALSE in Bash?",
            options: [
              "42 does not match ^[0-9]+$",
              "Double-quoting `$re` on the RHS of `=~` treats it as a literal string instead of a regex!",
              "Bash =~ uses BRE where + must be escaped",
              "Variables cannot be used on the right side of =~"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `42` clearly matches `^[0-9]+$`.",
              "Correct: in Bash 3.2+, any quoted portion of the RHS of `=~` is matched literally (looking for literal `^[0-9]+$`). Leave `$re` unquoted!",
              "Incorrect: Bash `=~` uses ERE, not BRE.",
              "Incorrect: storing the regex in an unquoted variable (`[[ $s =~ $re ]]`) is the recommended portable idiom!"
            ],
            answer: "Double-quoting `$re` on the RHS of `=~` treats it as a literal string instead of a regex!",
            explanation: "Write `[[ \"42\" =~ $re ]]` (no quotes around `$re`)—one of the rare places in Bash where you must NOT quote a variable!"
          },
          {
            id: "shp-rx-f-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the pattern `^[^#]` match in `grep`?",
            options: [
              "Lines starting with `#`",
              "Lines starting with any character EXCEPT `#` (and excludes empty lines!)",
              "Empty lines only",
              "Lines containing `#` anywhere except the start"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: that would be `^#`.",
              "Correct: the first `^` anchors to start-of-line; the second `^` inside `[...]` negates the class—requiring at least 1 char that isn't `#`.",
              "Incorrect: empty lines have 0 characters so they fail to match `[^#]`.",
              "Incorrect: `^[^#]` only inspects the very first character of each line."
            ],
            answer: "Lines starting with any character EXCEPT `#` (and excludes empty lines!)",
            explanation: "`grep '^[^#]'` is a classic config-file filter that strips both `#` comments AND blank lines in one shot."
          }
        ]
      },
      {
        id: "shp-regex-groups",
        title: "Greedy vs Non-Greedy Matching, Capture Groups & Backreferences (\\1)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Backtracking, Negated Classes & Reuse",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Backreferences", "Greedy Matching"],
        definition:
          "Regex quantifiers (`*`, `+`, `{m,n}`) are **greedy** by default—they consume the LONGEST possible match and backtrack only if needed. Capture groups `\\(...\\)` (BRE) / `(...)` (ERE) record matched text for reuse as **backreferences** (`\\1`, `\\2`, ...) inside both regex matching and `sed` replacements.",
        whyItExists:
          "Trying to extract a single HTML tag `<.*>` from `<b>hi</b> <i>bye</i>` swallows the ENTIRE line `<b>hi</b> <i>bye</i>`! Knowing how to replace greedy `.*` with negated classes (`<[^>]*>`) or PCRE lazy `.*?`, and how to reorder columns or find repeated words with `\\1`, unlocks surgical log and text refactoring.",
        howItWorks:
          "1. Greedy Matching (`.*`): Given `<b>one</b><b>two</b>`, `<.*>` jumps `.*` all the way to end-of-line, then backtracks ONLY as far as the LAST `>`, matching the entire string `<b>one</b><b>two</b>`!\n2. Two Fixes for Over-Matching: (a) POSIX-universal negated class `<[^>]*>` (works in BRE, ERE, `sed`, `awk`, AND runs in linear time without catastrophic backtracking!). (b) PCRE lazy quantifier `<.*?>` (`grep -oP`, NOT supported in `grep -E`, `sed`, or `awk`!).\n3. Capture Groups & Backreferences: Group 1 is numbered by its opening parenthesis left-to-right. Inside **BRE** (`sed`, `grep`), write `\\(pat\\)` and reference `\\1` (note: POSIX ERE in `awk` doesn't support `\\1` in regex, though `sed -E` supports `(...)` + `\\1` in GNU/BSD!).\n4. Classic Backreference Uses: (a) Detecting duplicate consecutive words: `grep -E '\\b([[:alpha:]]+)\\s+\\1\\b'` (e.g., matches `the the`). (b) Swapping fields in `sed -E`: `sed -E 's/^([^,]+),([^,]+)$/\\2,\\1/'` converts `last,first` -> `first,last`. (c) `&` in `sed` replacement inserts the ENTIRE matched substring (like group 0!).\n5. Maximum Backreferences & `\\10` Note: `sed` supports `\\1` through `\\9` cleanly; beyond 9 groups, switch to `awk` or Python/Perl.",
        keyDetails: [
          "Standard POSIX regex (`grep`, `grep -E`, `sed`, `awk`) has NO non-greedy `*?` or `+?` quantifier!",
          "To match up to a delimiter portably, replace `.*` with a negated class: `\"[^\"]*\"` or `<[^>]*>` (faster AND safer!).",
          "`&` inside a `sed` replacement string expands to the ENTIRE matched text (group 0); escape as `\\&` for a literal ampersand.",
          "Backreferences `\\1`..`\\9` match the EXACT text captured by group `i`, NOT merely another match of the pattern (so `([0-9])\\1` matches `77`, NOT `78`!).",
          "Classic duplicate-word finder: `grep -E '\\b([a-zA-Z]+)[[:space:]]+\\1\\b' file`.",
          "In `sed`, `\\(foo\\)` needs backslashes in BRE; with `sed -E`, write `(foo)` and still use `\\1` in the replacement."
        ],
        workedExample: {
          title: "Matching Quoted Strings & Reformatting Logs with Backreferences",
          scenario:
            "Line: `user=\"alice\" role=\"admin\"`. Task 1: extract only `\"alice\"`. Task 2: convert `2026-12-26` to `26/12/2026`.",
          expectedOutcome:
            "Task 1: Greedy `grep -o '\".*\"'` wrongly captures `\"alice\" role=\"admin\"`! Negated class `grep -Eo '\"[^\"]*\"'` returns `\"alice\"` and `\"admin\"` separately (and `grep -oP '\".*?\"'` does the same in GNU grep). Task 2: `sed -E 's/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/\\3\\/\\2\\/\\1/'` (or use `|` delimiter to avoid escaping `/`: `s|...|\\3/\\2/\\1|`) outputs `26/12/2026`!"
        },
        visual: {
          title: "Greedy `.*` vs Negated Class `[^>]*` on `<b>hi</b><i>ok</i>`",
          caption: "Why `.*` swallows across tags and how `[^>]*` stops precisely at the first closing bracket.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Input Text",
                statusNote: "Two HTML tags on one line",
                cells: [
                  { label: "<b>", highlight: "accent" },
                  { label: "hi", highlight: "dim" },
                  { label: "</b>", highlight: "accent" },
                  { label: "<i>", highlight: "accent" },
                  { label: "ok", highlight: "dim" },
                  { label: "</i>", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Greedy: <.*>",
                statusNote: ".* consumes to EOL, backtracks only to final >",
                cells: [
                  { label: "<b>hi</b><i>ok</i> (ENTIRE LINE!)", highlight: "error" }
                ]
              },
              {
                stepTitle: "Portable Fix: <[^>]*>",
                statusNote: "Stops at very first > — works in BRE, ERE, sed, awk!",
                cells: [
                  { label: "<b>", highlight: "success" },
                  { label: "</b>", highlight: "success" },
                  { label: "<i>", highlight: "success" },
                  { label: "</i>", highlight: "success" }
                ]
              },
              {
                stepTitle: "PCRE Lazy: <.*?>  (grep -oP only)",
                statusNote: "Consumes minimally until first > (NOT in sed/awk)",
                cells: [
                  { label: "<b>", highlight: "success" },
                  { label: "</b>", highlight: "success" },
                  { label: "<i>", highlight: "success" },
                  { label: "</i>", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Greedy .*", desc: "Always maximizes length first, then backtracks character by character to satisfy the rest of the regex." },
            { label: "Negated [^>]*", desc: "Explicitly forbids crossing the closing delimiter—portable and immune to backtracking stalls." },
            { label: "Lazy .*?", desc: "PCRE-only quantifier minimizing match length; unavailable in POSIX grep/sed/awk." }
          ],
          walkthroughSteps: [
            "Start scanning at the opening `<`.",
            "Greedy `<.*>` eats every char to end-of-line, then backs up only to the final `>`.",
            "Negated `<[^>]*>` halts immediately upon hitting the first `>`, yielding exact separate tags.",
            "PCRE `<.*?>` yields the same tokens, though only GNU `grep -P` / `perl` support it."
          ]
        },
        comparisonTable: {
          title: "Capture Groups & Backreference Syntax Across Shell Tools",
          headers: ["Tool", "Capture Syntax", "Backref in Regex", "Backref in Replace", "Lazy `*?`?"],
          rows: [
            ["sed (BRE)", "\\(pat\\)", "\\1", "\\1 (& = whole)", "No"],
            ["sed -E (ERE)", "(pat)", "\\1", "\\1 (& = whole)", "No"],
            ["grep (BRE)", "\\(pat\\)", "\\1", "N/A", "No"],
            ["grep -E (ERE)", "(pat)", "\\1 (GNU extension)", "N/A", "No"],
            ["grep -P (PCRE)", "(pat)", "\\1", "N/A", "Yes"],
            ["awk (ERE)", "(pat)", "Not supported", "gensub() in gawk", "No"]
          ]
        },
        examples: [
          {
            title: "Greedy Trap, Negated-Class Fix & sed Backreference Reformatting",
            description: "Shows greedy over-matching vs negated class, duplicate-word detection, and clean date reformatting with alternate delimiter |.",
            language: "bash",
            code: "#!/usr/bin/env bash\nhtml='<b>hi</b> <i>ok</i>'\necho \"greedy:  $(printf '%s\\n' \"$html\" | grep -o '<.*>')\"\necho \"negated: $(printf '%s\\n' \"$html\" | grep -o '<[^>]*>' | tr '\\n' ' ')\"\n\necho \"\"\n# Duplicate consecutive word detection via \\1\nprintf 'the the bug\\nno dup here\\ngo go now\\n' | grep -E '([[:alpha:]]+)[[:space:]]+\\1'\n\n# Date rewrite YYYY-MM-DD -> DD/MM/YYYY using | delimiter\necho \"2026-12-26\" | sed -E 's|^([0-9]{4})-([0-9]{2})-([0-9]{2})$|\\3/\\2/\\1|'\n\n# & expands to full match in sed replacement\necho \"order 42\" | sed -E 's/[0-9]+/[#&]/'",
            output: "greedy:  <b>hi</b> <i>ok</i>\nnegated: <b> </b> <i> </i> \n\nthe the bug\ngo go now\n26/12/2026\norder [#42]"
          }
        ],
        prosCons: {
          advantages: [
            "Backreferences catch exact structural repetitions (double words, matching quotes `(['\"]).*\\1`).",
            "Negated character classes outperform lazy quantifiers in speed and portability."
          ],
          disadvantages: [
            "Standard `sed`/`awk` lack lazy quantifiers (`*?`, `+?`), surprising users coming from Python/JS.",
            "Nested quantifiers like `(a+)+b` trigger exponential catastrophic backtracking on non-matching input."
          ],
          useCases: [
            "Extracting attribute values or HTML/XML tags from simple logs (use real parsers for arbitrary HTML/JSON!).",
            "Reformatting timestamps, CSV columns, and log lines in `sed -E`.",
            "Linting prose/configs for accidental duplicate words."
          ]
        },
        examPoints: [
          "`sed 's/<.*>//'` on `<a>x</a><b>y</b>` deletes the ENTIRE line (greedy!), leaving empty output!",
          "Fix greedy deletion in `sed` with `s/<[^>]*>//g` — NOT `s/<.*?>//g` (lazy `.*?` does NOT work in `sed`!).",
          "`([0-9])\\1` matches `22`, `99`, `00` (identical repeated digit), NOT `29`!",
          "In `sed` replacement, `&` inserts the entire matched text (`sed 's/[0-9]+/[&]/'` wraps numbers in brackets).",
          "Change `sed` delimiter from `/` to `|` or `#` (`s|old|new|`) to eliminate leaning-toothpick `\\/` escaping."
        ],
        quickRevision: [
          {
            id: "shp-rx-g-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo '<b>one</b><b>two</b>' | sed 's/<.*>//g'` output?",
            options: ["onetwo", "one two", "(empty line)", "<b>one</b><b>two</b>"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `onetwo` is produced by `sed 's/<[^>]*>//g'`, NOT `<.*>`.",
              "Incorrect: greedy `<.*>` removes the text between tags as well.",
              "Correct: greedy `.*` stretches from the very first `<` all the way to the very last `>`, erasing the entire line!",
              "Incorrect: `<.*>` matches the whole line and replaces it with empty string."
            ],
            answer: "(empty line)",
            explanation: "Because `.*` is greedy, use `<[^>]*>` in `sed`/`awk` to stop at the closing `>` of each tag."
          },
          {
            id: "shp-rx-g-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which lines from `12`, `33`, `45`, `00` match `grep -E '^([0-9])\\1$'`?",
            options: ["All four lines", "Only `33` and `00`", "Only `12` and `45`", "None"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `\\1` forces an EXACT match of the captured character, not merely another digit.",
              "Correct: group 1 captures the first digit, and `\\1` requires the second digit to be identical (`33`, `00`).",
              "Incorrect: `1 != 2` and `4 != 5`.",
              "Incorrect: `33` and `00` both match."
            ],
            answer: "Only `33` and `00`",
            explanation: "A backreference matches the exact text captured previously—not the regex sub-expression itself."
          },
          {
            id: "shp-rx-g-q3",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo 'port=8080' | sed -E 's/[0-9]+/(&)/'` print?",
            options: ["port=(&)", "port=(8080)", "port=8080", "Syntax error"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: unescaped `&` is a special token in `sed` replacement (literal `&` requires `\\&`).",
              "Correct: `&` expands to the entire matched substring (`8080`), wrapping it in parentheses.",
              "Incorrect: parentheses are inserted around the match.",
              "Incorrect: valid `sed -E` substitution syntax."
            ],
            answer: "port=(8080)",
            explanation: "In `sed` replacements, `&` represents the full match (group 0); use `\\1`, `\\2`, ... for numbered capture groups."
          },
          {
            id: "shp-rx-g-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A developer writes `sed -E 's/\".*?\"/REDACTED/g'` to mask quoted tokens on `a=\"x\" b=\"y\"`, yet the output is `a=REDACTED`. Why?",
            options: [
              "Missing -i flag",
              "sed ERE does NOT support non-greedy `*?`; it parses `*?` greedily, swallowing from the first quote to the last!",
              "g flag only works with BRE",
              "Double quotes must be escaped inside sed"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-i` only controls in-place file editing.",
              "Correct: POSIX ERE in `sed` has no lazy quantifiers; `.*?` eats across both quoted tokens. Use `\"[^\"]*\"` instead!",
              "Incorrect: `/g` works identically in BRE and ERE.",
              "Incorrect: double quotes have no special meaning inside single-quoted `sed` scripts."
            ],
            answer: "sed ERE does NOT support non-greedy `*?`; it parses `*?` greedily, swallowing from the first quote to the last!",
            explanation: "Replace lazy `.*?` with negated class `\"[^\"]*\"` for portable, linear-time matching in `sed`."
          },
          {
            id: "shp-rx-g-q5",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo 'doe,john' | sed -E 's/^([^,]+),([^,]+)$/\\2 \\1/'` output?",
            options: ["doe john", "john doe", "john,doe", "doe,john"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `\\2` comes before `\\1`, so the fields are swapped.",
              "Correct: group 1 captures `doe`, group 2 captures `john`; replacement `\\2 \\1` emits `john doe`.",
              "Incorrect: the replacement uses a space, not a comma.",
              "Incorrect: both groups match cleanly and get swapped."
            ],
            answer: "john doe",
            explanation: "Using `[^,]+` avoids greedy over-matching across commas, and `\\2 \\1` swaps the two captured groups."
          }
        ]
      }
    ]
  },

  {
    id: "shp-text-tools",
    title: "17. Text Processing: grep, sed & awk",
    moduleId: "shp-mod-text-scripts",
    moduleTitle: "4. Regex, grep/sed/awk, Processes, Debugging & Real Scripts",
    summary:
      "Deep mastery of the Unix text-processing triad: grep flags (-i/-v/-r/-n/-c/-E/-o/-l/-A/-B/-C/-F/-q), sed stream editing (-n, addressing, s///g, -i GNU vs macOS trap, d/p/a/i), and awk reporting (BEGIN/pattern/END, -F, $0/$1/NF/NR, associative arrays, sums, averages, and Apache/Nginx log analysis).",
    concepts: [
      {
        id: "shp-tool-grep",
        title: "Deep grep: Essential Flags (-i/-v/-r/-n/-c/-E/-o/-l/-A/-B) & Exit Codes",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Pattern Filtering & Log Triage",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "grep", "Log Analysis", "SEBI Phase I"],
        definition:
          "`grep` (Global Regular Expression Print) filters lines matching a pattern across files or stdin. Knowing its exact flag combinations, context switches (`-A`/`-B`/`-C`), exact-match extraction (`-o`), fixed-string mode (`-F`), and exit codes (`0`=found, `1`=no match, `2`=error) makes log triage effortless.",
        whyItExists:
          "Production servers generate gigabytes of logs per hour. Opening them in an editor stalls memory, whereas streaming `grep` scans millions of lines per second in constant RAM, extracts matching tokens (`-o`), prints surrounding stack-trace lines (`-A`/`-B`), and feeds clean counts into monitoring alerts (`-c`, `-q`).",
        howItWorks:
          "1. Core Flags: `-i` case-insensitive; `-v` invert match (keep NON-matching lines—great for stripping comments/healthchecks!); `-r` recursive (`-R` also follows symlinks); `-n` prefix 1-based line numbers; `-c` count matching LINES (NOT total occurrences if 2 matches appear on 1 line!); `-E` Extended Regex; `-F` Fixed literal string (disables regex so `.` `[` `*` match literally—and runs much faster!); `-o` print ONLY the matched substring (one per line—combine `grep -o ... | wc -l` to count total occurrences!); `-l` filenames WITH match (`-L` filenames WITHOUT match); `-w` whole-word match; `-q` quiet (zero stdout, exits immediately on first match—best for `if grep -q ...`!).\n2. Context Lines (Stack Traces!): `-A N` prints N lines After match, `-B N` Before match, `-C N` both Before and After match (`grep -A 5 -n 'Exception' app.log`).\n3. Exit Codes (Huge `set -e` Trap!): `0` = at least 1 match found; `1` = ZERO lines matched (NOT an error, just absent—yet kills scripts under `set -e`!); `2` = real error (missing file, bad regex). Note: with `grep -v` or `-c`, `0` lines matched STILL exits `1`!\n4. Multiple Patterns & Safety: Use `-e pat1 -e pat2` (or `-f patterns.txt`), and always place `--` before dynamic patterns starting with `-` (e.g., `grep -F -- \"$term\" file`).",
        keyDetails: [
          "`grep -c 'err' file` counts matching LINES, NOT total occurrences! For total occurrences use `grep -o 'err' file | wc -l`.",
          "Exit codes: `0` = matched, `1` = no match, `2` = error (missing file/invalid regex). Guard optional searches with `|| true` under `set -e`!",
          "`-q` stops scanning on the very first match and suppresses output (much faster than `>/dev/null` in `if` checks).",
          "`-F` (fixed string) avoids regex escaping bugs on IPs/URLs (`10.0.0.1` won't match `10X0Y0Z1`!) and executes faster.",
          "`-l` lists matching filenames only; `-L` lists filenames with zero matches; `-h` suppresses filename prefixes.",
          "`-A N` = After, `-B N` = Before, `-C N` = Context (both sides)—essential for Java/Python stack traces."
        ],
        workedExample: {
          title: "Counting Total vs Per-Line Error Occurrences & Context Extraction",
          scenario:
            "Line 1 of `app.log` is `INFO ok`. Line 2 is `ERR timeout ERR retry`. Line 3 is `WARN disk=85%`.",
          expectedOutcome:
            "`grep -c ERR app.log` outputs `1` (only 1 matching line!). `grep -o ERR app.log | wc -l` outputs `2` (2 occurrences!). `grep -B 1 -A 1 -n ERR app.log` displays lines 1, 2 (matched with `:`), and 3 (context with `-`)."
        },
        visual: {
          title: "How grep Flags Transform Raw Log Lines",
          caption: "Comparing -vn (invert + line numbers), -c (matching lines), and -o (exact matched tokens).",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input: app.log (3 lines)",
            beforeHeaders: ["Line#", "Content"],
            beforeRows: [
              ["1", "INFO health ok"],
              ["2", "ERR db=down ERR retry"],
              ["3", "WARN latency=900ms"]
            ],
            afterTitle: "Output by grep Flag",
            afterTables: [
              {
                name: "grep -c 'ERR'",
                headers: ["Output"],
                rows: [["1 (line count!)"]]
              },
              {
                name: "grep -o 'ERR'",
                headers: ["Match Token"],
                rows: [["ERR"], ["ERR"]]
              },
              {
                name: "grep -vn 'INFO'",
                headers: ["Line:Text"],
                rows: [["2:ERR db=down ERR retry"], ["3:WARN latency=900ms"]]
              }
            ]
          },
          components: [
            { label: "-c", desc: "Prints number of lines containing at least one match (1 here, even though ERR appears twice)." },
            { label: "-o", desc: "Emits each matching substring on its own line—ideal for extracting IPs, status codes, or counting occurrences." },
            { label: "-v -n", desc: "Inverts filter (drops INFO lines) and prefixes original 1-based line numbers." }
          ],
          walkthroughSteps: [
            "grep scans one line at a time into a buffer without loading the whole file into RAM.",
            "Line 2 contains two `ERR` matches, yet `-c` increments once per line (`1`).",
            "`-o` loops over every match on line 2 and emits two separate lines (`ERR`, `ERR`).",
            "`-vn` skips matching lines and formats non-matching lines with `line_number:content`."
          ]
        },
        comparisonTable: {
          title: "High-Yield grep Flag Reference",
          headers: ["Flag", "Meaning", "Common Pitfall / Pro Tip"],
          rows: [
            ["-i", "Ignore case", "Slows very large scans slightly in UTF-8 locales (`LC_ALL=C` speeds it up)"],
            ["-v", "Invert match", "Exits 1 if EVERY line matched (so 0 lines kept)"],
            ["-r / -R", "Recursive dir search", "`-r` skips symlinks to dirs; `-R` follows them"],
            ["-c", "Count matching lines", "Does NOT count multiple matches on one line (use `-o | wc -l`)"],
            ["-l / -L", "Files with / without match", "Stops reading each file on first match (fast!)"],
            ["-E / -F", "ERE regex / Fixed literal", "Use `-F` when searching IPs (`10.0.0.1`) so `.` stays literal"],
            ["-A / -B / -C", "After / Before / Context", "Separates non-adjacent matches with `--` lines"],
            ["-q", "Quiet (exit code only)", "Under `set -e`, guard with `if grep -q ...; then`"]
          ]
        },
        examples: [
          {
            title: "Production Log Triage with grep Flags",
            description: "Demonstrates -c vs -o|wc -l, -F for literal IP matching, -A/-B stack-trace context, and exit-code check.",
            language: "bash",
            code: "#!/usr/bin/env bash\nlog=$(mktemp); trap 'rm -f -- \"$log\"' EXIT\ncat > \"$log\" <<'EOF'\n2026-12-26 INFO  src=10X0Y0Z1 ok\n2026-12-26 INFO  src=10.0.0.1 health\n2026-12-26 ERROR src=10.0.0.1 timeout ERROR retry\n2026-12-26 TRACE java.net.SocketTimeoutException\nEOF\n\necho \"lines_with_ERROR=$(grep -c 'ERROR' \"$log\")\"\necho \"total_ERROR_tokens=$(grep -o 'ERROR' \"$log\" | wc -l)\"\necho \"--- Regex trap vs -F literal IP ---\"\ngrep '10.0.0.1' \"$log\" | wc -l\ngrep -F '10.0.0.1' \"$log\" | wc -l\necho \"--- Context around ERROR (-A 1 -n) ---\"\ngrep -n -A 1 'ERROR' \"$log\"",
            output: "lines_with_ERROR=1\ntotal_ERROR_tokens=2\n--- Regex trap vs -F literal IP ---\n3\n2\n--- Context around ERROR (-A 1 -n) ---\n3:2026-12-26 ERROR src=10.0.0.1 timeout ERROR retry\n4-2026-12-26 TRACE java.net.SocketTimeoutException"
          }
        ],
        prosCons: {
          advantages: [
            "Blazingly fast Boyer-Moore / regex engine with tiny constant memory footprint.",
            "Rich context (`-A`/`-B`/`-C`) and quiet (`-q`) flags tailor it to both SRE debugging and scripts."
          ],
          disadvantages: [
            "Line-oriented by default (matching across multi-line JSON/stack traces requires awkward tricks or `awk`/`pcregrep`).",
            "Exit code `1` for zero matches breaks `set -euo pipefail` pipelines unexpectedly."
          ],
          useCases: [
            "Checking whether a config entry exists (`grep -q '^PermitRootLogin no' /etc/ssh/sshd_config`).",
            "Extracting all IPv4 addresses or HTTP status tokens (`grep -Eo`).",
            "Searching source repositories recursively (`grep -rn --include='*.py' 'TODO' .`)."
          ]
        },
        examPoints: [
          "`grep -c 'foo' file` counts matching LINES, NOT occurrences (`foo foo` counts as 1!).",
          "`grep '10.0.0.1'` matches `10X0Y0Z1` because `.` is a wildcard! Use `-F` (`fgrep`) for literal dots.",
          "grep exit status: `0` = found, `1` = not found, `2` = error (file missing / bad pattern).",
          "`-l` lists filenames containing a match; `-L` lists filenames NOT containing a match.",
          "Search dynamic strings starting with `-` using `grep -F -e \"$pat\"` or `grep -F -- \"$pat\"`."
        ],
        quickRevision: [
          {
            id: "shp-grep-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "File `f.txt` contains a single line: `err err err`. What do `grep -c err f.txt` and `grep -o err f.txt | wc -l` output respectively?",
            options: ["3 and 3", "1 and 3", "3 and 1", "1 and 1"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-c` counts matching lines, not occurrences within a line.",
              "Correct: there is 1 line matching `err` (`-c` = 1), and 3 individual occurrences emitted by `-o` (`wc -l` = 3).",
              "Incorrect: reversed.",
              "Incorrect: `-o` emits each match on its own line (3 lines)."
            ],
            answer: "1 and 3",
            explanation: "Classic exam trap: `-c` is ALWAYS line count; combine `-o` with `wc -l` to count total matches."
          },
          {
            id: "shp-grep-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why did `grep '10.0.0.1' access.log` unexpectedly return lines containing `10a0b0c1`?",
            options: [
              "grep ignores digits by default",
              "`.` is a regex metacharacter matching any single character; use `-F` (or escape `\\.`) for literal dots",
              "Single quotes expand `.` into wildcards",
              "grep uses glob syntax instead of regex"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: digits match literally.",
              "Correct: unescaped `.` matches any character (`a`, `b`, `c`); `grep -F '10.0.0.1'` matches the literal IPv4 string.",
              "Incorrect: single quotes prevent shell expansion; the regex engine itself treats `.` specially.",
              "Incorrect: grep uses regex, not glob syntax."
            ],
            answer: "`.` is a regex metacharacter matching any single character; use `-F` (or escape `\\.`) for literal dots",
            explanation: "Always use `-F` (`grep -F`) when searching fixed strings like IPs, hostnames, or package versions (`1.2.3`)."
          },
          {
            id: "shp-grep-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What are the exit statuses returned by `grep` for (1) match found, (2) no match found, and (3) nonexistent input file?",
            options: ["0, 1, 2", "1, 0, 2", "0, 2, 1", "0, 1, 127"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: POSIX specifies 0 = selected lines found, 1 = no lines selected, >1 (usually 2) = operational error.",
              "Incorrect: 0 always means match found (success).",
              "Incorrect: 1 is no match; 2 is error.",
              "Incorrect: 127 is shell 'command not found', not missing file."
            ],
            answer: "0, 1, 2",
            explanation: "Distinguishing `1` (absent) from `2` (error) matters in strict CI/automation scripts."
          },
          {
            id: "shp-grep-q4",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command lists ONLY the filenames under `/etc` that do NOT contain the word `TLS1.3`?",
            options: [
              "grep -rl 'TLS1.3' /etc",
              "grep -rL 'TLS1.3' /etc",
              "grep -rv 'TLS1.3' /etc",
              "grep -rc 'TLS1.3' /etc"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-l` prints files WITH at least one match.",
              "Correct: `-L` (`--files-without-match`) prints only filenames that have zero matches.",
              "Incorrect: `-v` prints every individual non-matching line across every file.",
              "Incorrect: `-c` prints `filename:count` for every file including matching ones."
            ],
            answer: "grep -rL 'TLS1.3' /etc",
            explanation: "Remember: `-l` = files matching; `-L` = files WITHOUT match (opposite of `-l`, not `-v`!)."
          },
          {
            id: "shp-grep-q5",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command displays a matched `FATAL` line along with the 2 lines BEFORE and 3 lines AFTER it?",
            options: [
              "grep -B 2 -A 3 'FATAL' app.log",
              "grep -A 2 -B 3 'FATAL' app.log",
              "grep -C 2 -o 'FATAL' app.log",
              "grep -n 2,3 'FATAL' app.log"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `-B 2` = 2 lines Before; `-A 3` = 3 lines After.",
              "Incorrect: swaps before and after counts.",
              "Incorrect: `-C 2` prints 2 lines both before and after, and `-o` suppresses surrounding context!",
              "Incorrect: `-n` takes no range argument."
            ],
            answer: "grep -B 2 -A 3 'FATAL' app.log",
            explanation: "Use `-A` (after), `-B` (before), or `-C` (symmetric context) when triaging multi-line exceptions."
          }
        ]
      },
      {
        id: "shp-tool-sed",
        title: "Deep sed: Addressing, s///g, -n/p/d/a/i & In-Place (-i) Portability",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Stream Editing & Pattern-Space Pipeline",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "sed", "Stream Editor", "SEBI Phase I"],
        definition:
          "`sed` (Stream Editor) reads input line by line into a buffer called the **pattern space**, executes matching address-command instructions (`s`, `d`, `p`, `a`, `i`, `q`), and prints the pattern space unless `-n` suppresses default output.",
        whyItExists:
          "Unlike interactive editors (`vim`, `nano`), `sed` automates surgical line-level edits across thousands of config files or multi-gigabyte pipes in a single pass—stripping comments, rewriting ports, extracting line ranges (`sed -n '10,20p'`), and masking secrets before logs reach storage.",
        howItWorks:
          "1. The `sed` Execution Cycle: Read 1 line (strip `\\n`) -> place in **pattern space** -> apply each command whose address matches -> if `-n` is NOT set, print pattern space + `\\n` -> repeat! (`hold space` is a secondary scratch buffer for multi-line scripts.)\n2. Addressing Forms: Single line (`3d`), last line (`$d`), range (`2,5p`), regex range (`/START/,/END/p`), step (`1~2p` odd lines, GNU), negated address (`/DEBUG/!p`).\n3. Substitution `s/pat/rep/flags`: Replaces FIRST match per line by default; `g` replaces ALL matches on each line; `2` replaces ONLY the 2nd match; `i` (or `I`, GNU) case-insensitive; `p` prints ONLY lines where substitution occurred (pair with `-n`!). Any delimiter works (`s|old|new|g`, `s#old#new#g`). `&` inserts full match; `\\1..\\9` insert capture groups.\n4. Core Commands: `d` delete pattern space and immediately start next cycle (skips remaining commands!); `p` print pattern space now (`sed -n '/err/p'` mimics `grep err`!); `a\\` append line after match; `i\\` insert line before match; `c\\` replace whole line; `q` quit immediately (fast exit on huge logs!).\n5. `-i` In-Place Portability Trap (GNU vs macOS BSD!): GNU `sed` uses `sed -i 's/a/b/g' file` or `sed -i.bak ...` (NO space before `.bak`!). macOS/BSD `sed` REQUIRES an extension argument: `sed -i '' 's/a/b/g' file`! Writing `sed -i 's/a/b/' file` on macOS consumes the script as the backup extension and fails! Also note: `sed -i` works by writing a temp file and renaming it (breaks hard links unless `-c` / `--follow-symlinks` specified, and skips atomic checks if you don't back up).",
        keyDetails: [
          "Without `/g`, `sed 's/foo/bar/'` replaces ONLY the FIRST match on each line!",
          "Always pair `p` with `-n` (`sed -n '5,10p'`); without `-n`, matched lines print TWICE!",
          "Use alternate delimiters (`s|/old/path|/new/path|g`) instead of escaping slashes (`\\/old\\/path`).",
          "GNU Linux `sed -i 's/a/b/g' f` vs macOS BSD `sed -i '' 's/a/b/g' f`; `sed -i.bak` creates a backup file on both.",
          "`d` immediately ends the current cycle for that line (subsequent commands in the script do NOT run on deleted lines).",
          "Beware injecting arbitrary shell variables into `sed`: special chars (`/`, `&`, `\\`) inside `$val` corrupt the replacement!"
        ],
        workedExample: {
          title: "Extracting a Range & Replacing Only the 2nd Occurrence Per Line",
          scenario:
            "Given a 4-line file: `1: a a a`, `2: # comment`, `3: b b b`, `4: c c c`, remove comments, replace the 2nd `a` with `A`, and print lines matching `/b/` without duplicating output.",
          expectedOutcome:
            "`sed '/^#/d; s/a/A/2' file` prints `a A a`, `b b b`, `c c c` (line 2 skipped immediately by `d`, only 2nd `a` replaced!). `sed -n '/b/p' file` prints `b b b` ONCE (whereas forgetting `-n` prints every line AND `b b b` twice!)."
        },
        visual: {
          title: "The sed Line-by-Line Execution Cycle (Pattern Space)",
          caption: "Every input line enters the pattern space, passes through address checks, and auto-prints unless -n is passed.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "in",
                title: "Input Stream",
                subtitle: "1 line at a time",
                items: ["Strip trailing \\n", "Increment line #"],
                tone: "neutral"
              },
              {
                id: "ps",
                title: "Pattern Space",
                subtitle: "Working buffer",
                items: ["Address match?", "Run s/d/p/a/i cmds"],
                tone: "accent"
              },
              {
                id: "dcmd",
                title: "If `d` runs",
                subtitle: "Skip remaining cmds",
                items: ["Discard buffer", "Jump to next line"],
                tone: "error"
              },
              {
                id: "out",
                title: "Output",
                subtitle: "Default vs -n",
                items: ["Default: print buffer", "-n: suppress auto-print"],
                tone: "success"
              }
            ],
            links: [
              { from: "in", to: "ps", label: "load line" },
              { from: "ps", to: "dcmd", label: "d matched" },
              { from: "ps", to: "out", label: "end of script" }
            ]
          },
          components: [
            { label: "Pattern Space", desc: "Single-line buffer holding the current line being edited." },
            { label: "d (delete)", desc: "Clears pattern space and aborts the current cycle immediately—skipping later rules." },
            { label: "-n + p", desc: "Suppresses automatic end-of-cycle printing so only explicitly `p`-printed lines appear." }
          ],
          walkthroughSteps: [
            "Read next line from input and store it in pattern space (without `\\n`).",
            "Test each command's address (line number, range, or regex); skip command if unmatched.",
            "Execute matching edits (`s///`, `a`, `i`, `p`). If `d` executes, drop line and restart cycle immediately.",
            "At script end, print pattern space if `-n` was NOT given, then loop for the next line."
          ]
        },
        comparisonTable: {
          title: "Essential sed One-Liners & Flags",
          headers: ["Command", "Effect", "Watch Out For"],
          rows: [
            ["sed -n '10,20p' f", "Print lines 10–20 only", "Without `-n`, prints whole file with 10–20 doubled!"],
            ["sed 's/a/b/' f", "Replace 1st `a` per line", "Add `g` (`s/a/b/g`) to replace ALL occurrences"],
            ["sed '/^#/d; /^$/d' f", "Drop comments & blank lines", "Lines starting with spaces+`#` need `/^[[:space:]]*#/d`"],
            ["sed -n 's/err=/ERR=/p' f", "Print ONLY changed lines", "Pairs `-n` with `p` flag on `s///`"],
            ["sed -i.bak 's|x|y|g' f", "In-place edit + `.bak` backup", "Portable on GNU Linux AND macOS BSD!"],
            ["sed '2a\\NEW' f", "Append `NEW` after line 2", "BSD/macOS sed needs literal newline after `a\\`"]
          ]
        },
        examples: [
          {
            title: "Addressing, Substitution Flags, Alternate Delimiter & d/p/a",
            description: "Practical stream editing: deleting comments, replacing the 2nd match, rewriting paths with | delimiter, and -n/p.",
            language: "bash",
            code: "#!/usr/bin/env bash\ninput=$(printf '# config\\nurl=/old/api\\nitem x x x\\n')\n\necho \"--- Drop # comments & rewrite path with | delimiter ---\"\nprintf '%s\\n' \"$input\" | sed -E '/^#/d; s|/old/|/v2/|g'\n\necho \"--- Replace ONLY 2nd 'x' and print ONLY modified lines (-n ... /p) ---\"\nprintf '%s\\n' \"$input\" | sed -n 's/x/X/2p'\n\necho \"--- Print line 2 only, then notice double-print bug without -n ---\"\nprintf 'L1\\nL2\\nL3\\n' | sed -n '2p'\necho \"without -n:\"\nprintf 'L1\\nL2\\nL3\\n' | sed '2p'",
            output: "url=/v2/api\nitem x x x\n--- Replace ONLY 2nd 'x' and print ONLY modified lines (-n ... /p) ---\nitem x X x\n--- Print line 2 only, then notice double-print bug without -n ---\nL2\nwithout -n:\nL1\nL2\nL2\nL3"
          }
        ],
        prosCons: {
          advantages: [
            "Fast, streaming O(1)-memory edits across huge files and pipes.",
            "Cleanly handles line ranges, regex ranges (`/BEGIN/,/END/d`), and backreference swaps."
          ],
          disadvantages: [
            "`-i` flag syntax differs between GNU Linux and macOS/BSD.",
            "Complex branching/hold-space scripts become unreadable quickly—switch to `awk` or Python."
          ],
          useCases: [
            "Sanitizing configs and stripping comments/blank lines.",
            "Extracting a slice of a giant log (`sed -n '1000,1050p; 1051q' huge.log`).",
            "Masking passwords/tokens in CI streams (`sed -E 's/(token=)[^ ]+/\\1***/g'`)."
          ]
        },
        examPoints: [
          "`sed '2p'` (without `-n`) prints ALL lines AND prints line 2 TWICE!",
          "`sed 's/a/b/'` replaces ONLY the FIRST `a` on each line; add `g` for global per-line replacement.",
          "Performance trick: `sed -n '1,100p; 101q' 50gb.log` stops reading at line 101 instead of scanning 50 GB!",
          "Use `sed -i.bak` for portable in-place editing (GNU `sed -i` breaks on macOS BSD without `''`).",
          "Inside `sed` replacement, `&` expands to the entire match; `\\&` prints a literal ampersand."
        ],
        quickRevision: [
          {
            id: "shp-sed-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf 'A\\nB\\nC\\n' | sed '2p'` print?",
            options: ["B", "A, B, C", "A, B, B, C (four lines)", "A, C"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: printing ONLY `B` requires `-n` (`sed -n '2p'`).",
              "Incorrect: the `p` command explicitly prints line 2 once, then default output prints it again.",
              "Correct: `sed` auto-prints every line by default; `2p` prints line 2 an extra time -> A, B, B, C.",
              "Incorrect: `2d` deletes line 2, not `2p`."
            ],
            answer: "A, B, B, C (four lines)",
            explanation: "Always pass `-n` with `p` (`sed -n '2p'`) to suppress default pattern-space printing."
          },
          {
            id: "shp-sed-q2",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo 'one one one' | sed 's/one/TWO/'` output?",
            options: ["TWO TWO TWO", "TWO one one", "one TWO one", "one one TWO"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: replacing all occurrences requires the `g` flag (`s/one/TWO/g`).",
              "Correct: without flags, `s///` substitutes only the FIRST match per line.",
              "Incorrect: replacing only the second match requires `/2` (`s/one/TWO/2`).",
              "Incorrect: sed always scans left to right from the start of the line."
            ],
            answer: "TWO one one",
            explanation: "Remember: `s/old/new/` touches only the first match per line; `g` makes it global within the line."
          },
          {
            id: "shp-sed-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command runs `sed` in-place on a 50 GB log safely to extract lines 10–20 WITHOUT reading the rest of the file?",
            options: [
              "sed -n '10,20p' huge.log",
              "sed -n '10,20p;21q' huge.log",
              "sed -i '10,20p' huge.log",
              "sed '10,20d' huge.log"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `10,20p` still reads all 50 GB until EOF after printing line 20!",
              "Correct: `21q` quits `sed` immediately after line 20, making runtime proportional to line 20 instead of 50 GB (and doesn't mutate the log!).",
              "Incorrect: `-i` modifies the file in place (dangerous and slow!).",
              "Incorrect: `d` deletes lines 10–20 and prints everything else."
            ],
            answer: "sed -n '10,20p;21q' huge.log",
            explanation: "Adding `;21q` short-circuits file scanning—a classic SRE/interview performance trick for multi-gigabyte logs."
          },
          {
            id: "shp-sed-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `sed -i 's/http/https/g' urls.txt` fail on macOS when it works on Ubuntu Linux?",
            options: [
              "macOS lacks the g flag",
              "BSD sed on macOS requires an explicit backup-extension argument after `-i` (e.g., `sed -i '' ...`)",
              "macOS sed forbids single quotes",
              "macOS sed uses -E for substitution"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `/g` is POSIX standard on both GNU and BSD sed.",
              "Correct: BSD `sed -i` expects a mandatory extension parameter immediately following `-i`; use `sed -i ''` on macOS or portable `sed -i.bak`.",
              "Incorrect: quotes are handled by the shell, not sed.",
              "Incorrect: `-E` toggles Extended Regular Expressions, unrelated to `-i`."
            ],
            answer: "BSD sed on macOS requires an explicit backup-extension argument after `-i` (e.g., `sed -i '' ...`)",
            explanation: "Always watch GNU vs BSD differences in portable scripts (`sed -i` vs `sed -i ''` and `date -d` vs `date -v`)."
          },
          {
            id: "shp-sed-q5",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf 'foo\\nbar\\n' | sed 's/foo/baz/; /baz/d'` output?",
            options: ["baz then bar", "bar", "foo then bar", "(nothing)"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: the second command sees the UPDATED pattern space (`baz`) and deletes it!",
              "Correct: line 1 becomes `baz` in pattern space, then `/baz/d` matches and deletes it; line 2 (`bar`) passes untouched.",
              "Incorrect: line 1 was rewritten then deleted.",
              "Incorrect: line 2 (`bar`) does not match `/baz/`."
            ],
            answer: "bar",
            explanation: "Multiple commands execute sequentially against the same evolving pattern space."
          }
        ]
      },
      {
        id: "shp-tool-awk",
        title: "Deep awk: BEGIN/END, -F, Built-ins (NF/NR/FS/OFS), Arrays & Log Analysis",
        difficulty: "Intermediate",
        estimatedReadMins: 10,
        subtopic: "Field Processing, Aggregation & Log Analytics",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "awk", "Associative Arrays", "Log Analysis"],
        definition:
          "`awk` is a full pattern-action data-processing language built for structured records (logs, CSVs, tabular output). It splits every input line into fields (`$1`, `$2`, ..., `$NF`), runs matching `pattern { action }` blocks, supports hash-map associative arrays, and computes sums, averages, and histograms inside a single fast pass.",
        whyItExists:
          "`grep` finds lines and `sed` edits text, but neither natively computes sums, averages, group-by counts, or conditional column filters (`$9 >= 500 && $10 > 1024`). `awk` replaces brittle multi-stage `cut | sort | uniq -c` pipelines AND slow Bash loops with one concise, readable program.",
        howItWorks:
          "1. Program Structure: `awk 'BEGIN { setup } pattern { action } END { summary }' file`. `BEGIN` executes ONCE before reading any input (initialize `FS`, `OFS`, headers); `pattern { action }` executes per input line where `pattern` is true (default action is `{ print $0 }`, default pattern is always true!); `END` executes ONCE after EOF (print totals/averages).\n2. Field & Record Built-ins: `$0` = entire line; `$1..$NF` = fields 1..N; `NF` = number of fields on CURRENT line (`$NF` = last field, `$(NF-1)` = second-to-last!); `NR` = cumulative record (line) number across ALL files; `FNR` = record number reset to 1 for EACH new file (enables classic two-file joins: `NR==FNR { map[$1]=$2; next } $1 in map { print $0, map[$1] }`!); `FS` / `-F` = input field separator (regex! Default whitespace collapses runs); `OFS` = output field separator (default single space—note `print $1,$2` uses `OFS`, `print $1$2` concatenates directly!).\n3. Condition-Only Shorthand & Deduplication: `awk 'NR > 1'` skips header row; `awk '!seen[$0]++'` deduplicates lines preserving original order (unlike `sort -u`!).\n4. Associative Arrays & Real Log Aggregation: Every array in `awk` is a hash map indexed by strings! Counting requests by IP or HTTP status: `awk '{ hits[$1]++; bytes+=$10 } END { for (ip in hits) print hits[ip], ip; print \"total_bytes=\" bytes }' access.log`. CAUTION: check membership with `if (k in arr)`, NOT `if (arr[k])` (reading `arr[k]` silently inserts an empty element!).\n5. Safely Passing Shell Variables: Use `-v thresh=500`, NEVER interpolate `'\"$thresh\"'` directly into the program string.",
        keyDetails: [
          "Default `pattern` matches every line; default `action` is `{ print $0 }` — so `awk '$3 > 100'` prints full lines where column 3 > 100.",
          "`NR` increments continuously across multiple files; `FNR` resets to 1 at each new file (`NR==FNR` is the classic 2-file lookup idiom!).",
          "`OFS` separates comma-listed args in `print $1, $2`; `print $1 $2` (no comma) concatenates with NO separator!",
          "`awk '!seen[$0]++'` removes duplicate lines WITHOUT sorting (preserves original order!).",
          "Always test key presence with `(k in arr)` rather than `arr[k] != \"\"` — accessing `arr[k]` auto-creates the key!",
          "In Apache/Nginx Combined Log Format: `$1`=client IP, `$6`=method (`\"GET`), `$7`=URL path, `$9`=HTTP status, `$10`=bytes sent."
        ],
        workedExample: {
          title: "Real Nginx Log Aggregation: Hits & Average Bytes per Status Class",
          scenario:
            "Given 4 Nginx-style log lines (`IP - - [time] \"METHOD PATH HTTP/1.1\" STATUS BYTES`), count hits per IP and compute average response size for HTTP 5xx errors.",
          expectedOutcome:
            "`awk '$9 ~ /^5/ { err_ip[$1]++; sum+=$10; n++ } END { for (ip in err_ip) print ip, err_ip[ip]; if (n) printf \"avg_5xx_bytes=%.1f\\n\", sum/n }' access.log` counts offending IPs and computes the exact average bytes in ONE single pass—avoiding division by zero with `if (n)`!"
        },
        visual: {
          title: "awk Single-Pass Log Aggregation (Associative Arrays)",
          caption: "Streaming Apache/Nginx log lines into `hits[$1]++` and `status[$9]++` during one pass, printing totals in END.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Input: nginx access.log ($1=IP, $9=Status, $10=Bytes)",
            beforeHeaders: ["$1 (IP)", "$7 (Path)", "$9 (Status)", "$10 (Bytes)"],
            beforeRows: [
              ["10.0.0.5", "/login", "200", "512"],
              ["10.0.0.9", "/pay", "502", "1024"],
              ["10.0.0.9", "/pay", "500", "2048"],
              ["10.0.0.5", "/api", "200", "256"]
            ],
            afterTitle: "END Block Output (One Pass!)",
            afterTables: [
              {
                name: "hits[$1]++ (per IP)",
                headers: ["IP", "Hits"],
                rows: [["10.0.0.5", "2"], ["10.0.0.9", "2"]]
              },
              {
                name: "5xx Error Summary ($9>=500)",
                headers: ["Count", "Total Bytes", "Avg Bytes"],
                rows: [["2", "3072", "1536.0"]]
              }
            ]
          },
          components: [
            { label: "BEGIN", desc: "Runs once before input—initializes FS, OFS, or counters." },
            { label: "pattern { action }", desc: "Splits each line into $1..$NF, updates associative arrays like `hits[$1]++`." },
            { label: "END", desc: "Runs once after EOF—iterates `for (k in hits)` and computes safe `sum/n` averages." }
          ],
          walkthroughSteps: [
            "awk reads line 1, splits on whitespace into `$1=10.0.0.5`, ..., `$9=200`, `$10=512`.",
            "Increments `hits[\"10.0.0.5\"]` to 1; `$9 >= 500` is false so 5xx counters skip it.",
            "Lines 2 and 3 match `$9 >= 500`, accumulating `err_cnt=2` and `err_bytes=3072`.",
            "At EOF, `END` iterates associative keys and safely computes `3072 / 2 = 1536.0`."
          ]
        },
        comparisonTable: {
          title: "Essential awk Built-in Variables & Idioms",
          headers: ["Variable / Idiom", "Meaning", "Example"],
          rows: [
            ["$0 / $1 / $NF", "Full line / 1st field / Last field", "`awk '{ print $1, $NF }'`"],
            ["NR / FNR", "Total line# / Per-file line#", "`awk 'NR==FNR { a[$1]=$2; next } ...'`"],
            ["FS / -F / OFS", "Input separator / Output separator", "`awk -F: 'BEGIN{OFS=\",\"} {print $1,$3}'`"],
            ["!seen[$0]++", "Order-preserving deduplication", "`awk '!seen[$0]++' file`"],
            ["sum+=$3; END{...}", "Column sum & average", "`awk -F, 'NR>1{s+=$3;n++} END{if(n) print s/n}'`"],
            ["-v var=val", "Safe shell-to-awk variable bind", "`awk -v min=500 '$9 >= min' log`"]
          ]
        },
        examples: [
          {
            title: "Apache/Nginx Access Log Analyzer + Order-Preserving Dedup",
            description: "Counts hits per IP, computes 5xx average bytes, extracts status distribution, and demonstrates OFS comma vs concatenation.",
            language: "bash",
            code: "#!/usr/bin/env bash\nlog=$(mktemp); trap 'rm -f -- \"$log\"' EXIT\ncat > \"$log\" <<'EOF'\n10.0.0.5 - - [26/Dec/2026:10:00:01 +0530] \"GET /login HTTP/1.1\" 200 512\n10.0.0.9 - - [26/Dec/2026:10:00:02 +0530] \"POST /pay HTTP/1.1\" 502 1024\n10.0.0.9 - - [26/Dec/2026:10:00:03 +0530] \"POST /pay HTTP/1.1\" 500 2048\n10.0.0.5 - - [26/Dec/2026:10:00:04 +0530] \"GET /api HTTP/1.1\" 200 256\nEOF\n\nawk '\n  { total++; by_status[$9]++ }\n  $9 >= 500 { err_n++; err_bytes += $10; err_ip[$1]++ }\n  END {\n    printf \"total_reqs=%d\\n\", total\n    for (s in by_status) printf \"status_%s=%d\\n\", s, by_status[s]\n    for (ip in err_ip) printf \"5xx_ip=%s count=%d\\n\", ip, err_ip[ip]\n    if (err_n > 0) printf \"avg_5xx_bytes=%.1f\\n\", err_bytes / err_n\n  }\n' \"$log\" | sort\n\necho \"--- Order-preserving dedup ---\"\nprintf 'z\\na\\nz\\nb\\na\\n' | awk '!seen[$0]++'\n\necho \"--- OFS pitfall: comma vs no comma ---\"\necho \"hello world\" | awk 'BEGIN{OFS=\"|\"} {print $1, $2; print $1 $2}'",
            output: "5xx_ip=10.0.0.9 count=2\navg_5xx_bytes=1536.0\nstatus_200=2\nstatus_500=1\nstatus_502=1\ntotal_reqs=4\n--- Order-preserving dedup ---\nz\na\nb\n--- OFS pitfall: comma vs no comma ---\nhello|world\nhelloworld"
          }
        ],
        prosCons: {
          advantages: [
            "Replaces complex `grep | cut | sort | uniq -c` pipelines with a single linear-time pass.",
            "Built-in associative arrays, floating-point `printf`, and `BEGIN`/`END` make it ideal for analytics & log aggregation.",
            "Portable across Linux, macOS, and Unix servers."
          ],
          disadvantages: [
            "Naive `-F,` breaks on RFC-4180 quoted CSV fields containing embedded commas (e.g., `\"Mumbai, IN\"`).",
            "Associative array iteration order (`for (k in arr)`) is hash-order (unspecified)—pipe through `sort` when deterministic order matters."
          ],
          useCases: [
            "Apache/Nginx/app log analytics (top IPs, 5xx spikes, average payload size).",
            "CSV/TSV column sums, averages, and threshold filtering.",
            "Joining two whitespace/colon-delimited lookup files via `NR==FNR`."
          ]
        },
        examPoints: [
          "In `awk`: `$0` = whole line, `NF` = field count on current line (`$NF` = last field), `NR` = global line#, `FNR` = per-file line#.",
          "`awk '!seen[$0]++'` deduplicates while preserving original order (`sort -u` reorders!).",
          "`print $1, $2` separates with `OFS`; `print $1 $2` concatenates directly with NO separator!",
          "Default `awk` action is `{ print $0 }` — so `awk 'NR==5'` prints line 5.",
          "`BEGIN` runs even if the input file is empty; `END` also runs (so always guard `if (n > 0) print sum/n` against divide-by-zero!).",
          "Classic Nginx access log fields: `$1`=IP, `$9`=HTTP status code, `$10`=response bytes."
        ],
        quickRevision: [
          {
            id: "shp-awk-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf 'a b c\\nd e\\n' | awk '{ print NF, $NF }'` print?",
            options: ["3 a then 2 d", "3 c then 2 e", "2 c then 1 e", "6 c"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `$NF` accesses the LAST field, not `$1`.",
              "Correct: line 1 has 3 fields ending in `c` (`3 c`); line 2 has 2 fields ending in `e` (`2 e`).",
              "Incorrect: awk fields are 1-indexed, and `NF` is the total field count on the current line.",
              "Incorrect: `NF` resets for every record (line)."
            ],
            answer: "3 c then 2 e",
            explanation: "`NF` is the number of fields on the current record, and `$NF` dereferences the last field."
          },
          {
            id: "shp-awk-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the key difference between `NR` and `FNR` when running `awk '{ ... }' file1 file2`?",
            options: [
              "NR counts fields; FNR counts lines",
              "NR counts continuously across all files; FNR resets to 1 at the start of each new file",
              "FNR includes blank lines; NR skips them",
              "NR is only valid in END; FNR is only valid in BEGIN"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `NF` counts fields, not `NR`.",
              "Correct: `NR == FNR` is true ONLY while reading the very first file—powering the classic two-file lookup/join idiom.",
              "Incorrect: both increment on every record regardless of content.",
              "Incorrect: both track records live inside pattern/action blocks."
            ],
            answer: "NR counts continuously across all files; FNR resets to 1 at the start of each new file",
            explanation: "Idiomatic awk join: `awk 'NR==FNR { map[$1]=$2; next } { print $0, map[$1] }' lookup.txt data.txt`."
          },
          {
            id: "shp-awk-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `echo 'one two' | awk 'BEGIN{OFS=\"-\"} {print $1 $2}'` output?",
            options: ["one-two", "one two", "onetwo", "Syntax error"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `OFS` is inserted ONLY between comma-separated arguments (`print $1, $2`).",
              "Incorrect: without a comma, there is NO space inserted either.",
              "Correct: adjacent expressions `$1 $2` concatenate strings directly in awk, ignoring `OFS`!",
              "Incorrect: string concatenation by juxtaposition is valid awk syntax."
            ],
            answer: "onetwo",
            explanation: "Always write `print $1, $2` (with a comma!) when you want `OFS` inserted between fields."
          },
          {
            id: "shp-awk-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does `awk '!seen[$0]++'` deduplicate lines while preserving their original order?",
            options: [
              "It sorts the file in memory first",
              "First time a line appears, `seen[$0]` is 0 (falsy), so `!0` is true (prints line) and post-increment sets it to 1; repeats see `!1` (false)",
              "It compares each line only against the previous line (like uniq)",
              "It deletes lines longer than seen[$0]"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: awk does not sort; it uses an O(1) hash table.",
              "Correct: uninitialized associative entries evaluate to 0/\"\", so `!seen[$0]++` is true on the 1st occurrence and false on every subsequent duplicate.",
              "Incorrect: unlike `uniq` (adjacent-only), `seen[$0]` tracks ALL lines seen anywhere earlier.",
              "Incorrect: `seen` is a boolean/count hash keyed by the entire line `$0`."
            ],
            answer: "First time a line appears, `seen[$0]` is 0 (falsy), so `!0` is true (prints line) and post-increment sets it to 1; repeats see `!1` (false)",
            explanation: "Default action for a truthy pattern is `{ print $0 }`, making `!seen[$0]++` one of the most famous one-liners in Unix."
          },
          {
            id: "shp-awk-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In `awk '{ if (arr[\"foo\"] == \"\") ... }'`, what subtle side effect occurs if key `\"foo\"` does NOT exist in `arr`?",
            options: [
              "awk crashes with KeyError",
              "awk automatically inserts key `\"foo\"` with an empty string/0 value into `arr`!",
              "Nothing changes",
              "arr is cleared"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: awk never raises KeyError for missing hash keys.",
              "Correct: referencing `arr[k]` in awk creates `k` inside `arr` as a side effect, skewing later `for (k in arr)` loops! Use `if (\"foo\" in arr)` instead.",
              "Incorrect: membership lookup via equality creates the key silently.",
              "Incorrect: existing entries remain intact."
            ],
            answer: "awk automatically inserts key `\"foo\"` with an empty string/0 value into `arr`!",
            explanation: "Always check existence with the `in` operator: `if (k in arr)`."
          }
        ]
      }
    ]
  },
  {
    id: "shp-processes",
    title: "18. Process Management in Shell",
    moduleId: "shp-mod-text-scripts",
    moduleTitle: "4. Regex, grep/sed/awk, Processes, Debugging & Real Scripts",
    summary:
      "Running background tasks (&), job control (jobs, fg, bg), surviving logout with nohup, synchronizing parallel jobs with wait and capturing exit codes, special PID variables ($$, $!), subshell (...) vs command group { ...; }, and robust signal handling via trap (INT, TERM, EXIT).",
    concepts: [
      {
        id: "shp-proc-bg-jobs",
        title: "Background Jobs (&, jobs, fg/bg), nohup, wait, $$ & $!",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Concurrency, Job Control & PID Tracking",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Processes", "nohup", "wait", "SEBI Phase I"],
        definition:
          "Appending `&` launches a command asynchronously in the background while storing its PID in `$!` (versus `$$`, the current shell's PID). Interactive terminals manage background/stopped tasks with `jobs`, `fg`, and `bg`; scripts synchronize parallel workers via `wait`; `nohup` shields detached processes from `SIGHUP` when an SSH session closes.",
        whyItExists:
          "Running 4 independent database exports or server health checks sequentially wastes 4× wall-clock time. Launching them concurrently with `&`, recording their `$!` PIDs, and awaiting every PID individually with `wait \"$pid\"` slashes runtime while still catching any individual worker failure.",
        howItWorks:
          "1. `$$` vs `$!` vs `$BASHPID`: `$$` is the PID of the MAIN shell script—even INSIDE a subshell `(...)`! (`$BASHPID` in Bash 4+ gives the true subshell PID!). `$!` is the PID of the MOST RECENT background command (`cmd &`).\n2. Job Control: `cmd &` runs in background; `Ctrl+Z` sends `SIGTSTP` (20) to pause the foreground job; `jobs -l` lists jobs with `[job#]` and PIDs; `bg %1` resumes job 1 in background; `fg %1` brings job 1 to foreground.\n3. `wait` Synchronization: Bare `wait` blocks until ALL background children finish and ALWAYS returns exit status `0` (hiding child failures!). To collect a worker's real exit code, pass its specific PID: `wait \"$pid\" || failed=1`! (Note: Bash 4.3+ adds `wait -n` to wait for the NEXT finishing job; `wait -n` in Bash 5.1+ can pair with `-p var` to return the finished PID!)\n4. Surviving Logout (`nohup`): Closing an SSH session sends `SIGHUP` (1) to child jobs, killing them. `nohup cmd > app.log 2>&1 &` ignores `SIGHUP`, redirects stdin from `/dev/null` (and defaults stdout/stderr to `nohup.out` if unredirected), and returns control immediately. (Alternative in Bash: `disown -h %1` removes SIGHUP delivery on an already-started job!)",
        keyDetails: [
          "`$$` = PID of the main shell (stays IDENTICAL inside `( echo $$ )`!); use `$BASHPID` for a subshell's real PID.",
          "`$!` = PID of the most recently launched background process (`cmd &`).",
          "Bare `wait` waits for all children and ALWAYS returns `0` — use `wait \"$pid\"` to capture a child's actual exit status!",
          "`Ctrl+C` sends `SIGINT` (2); `Ctrl+Z` sends `SIGTSTP` (20, suspends — resume with `bg %1` or `fg %1`).",
          "`nohup cmd > out.log 2>&1 &` ignores `SIGHUP` so the job survives terminal/SSH disconnect (without `>`, writes to `nohup.out`).",
          "Remember `disown` only detaches from shell job table / SIGHUP; it does NOT redirect stdout/stderr if the terminal closes!"
        ],
        workedExample: {
          title: "Launching 2 Parallel Workers & Catching a Failing Worker via `wait \"$pid\"`",
          scenario:
            "Worker 1 succeeds after 1s (`exit 0`); Worker 2 fails after 2s (`exit 42`). Compare bare `wait` vs `wait \"$p1\"; wait \"$p2\"`.",
          expectedOutcome:
            "Total wall-clock time is ~2s (not 3s!). Bare `wait` exits with `0` (SILENTLY hiding Worker 2's exit 42!). Explicitly calling `wait \"$p2\"` returns `42`, allowing the orchestrator to fail cleanly."
        },
        visual: {
          title: "Parallel Background Workers with `$!` and `wait \"$pid\"` Barrier",
          caption: "Total wall time equals max(worker1, worker2) instead of worker1 + worker2.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Elapsed Wall Time (seconds)",
            rows: [
              {
                lane: "Parent Shell",
                segments: [
                  { label: "fork p1/p2", startPct: 0, widthPct: 10, tone: "accent" },
                  { label: "local work", startPct: 10, widthPct: 30, tone: "neutral" },
                  { label: "wait $p1 $p2 (blocked)", startPct: 40, widthPct: 45, tone: "warn" },
                  { label: "rc2=42", startPct: 85, widthPct: 15, tone: "error" }
                ]
              },
              {
                lane: "Worker 1 (&)",
                segments: [
                  { label: "sleep 1; exit 0", startPct: 10, widthPct: 35, tone: "success" }
                ]
              },
              {
                lane: "Worker 2 (&)",
                segments: [
                  { label: "sleep 2; exit 42", startPct: 10, widthPct: 75, tone: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "p1=$! / p2=$!", desc: "Immediately capture each background worker's PID before launching the next job." },
            { label: "wait $p1 / wait $p2", desc: "Blocks until each PID finishes and returns its exact exit code (0 vs 42)." },
            { label: "Bare wait", desc: "Would wait for both but swallow exit 42 and return 0—never rely on bare wait for error checks." }
          ],
          walkthroughSteps: [
            "Parent launches Worker 1 with `&` and immediately stores `p1=$!`.",
            "Parent launches Worker 2 with `&` and immediately stores `p2=$!`.",
            "While both workers execute in parallel, parent performs foreground prep work.",
            "Parent calls `wait \"$p1\"` (0) and `wait \"$p2\"` (42), surfacing Worker 2's failure."
          ]
        },
        comparisonTable: {
          title: "Essential Process & Job Control Commands",
          headers: ["Command / Var", "Action / Meaning", "Key Subtlety"],
          rows: [
            ["$$", "PID of current shell", "Unchanged inside subshell `( ... )`!"],
            ["$BASHPID", "True PID of current subshell", "Bash 4+ only; differs from `$$` inside `(...)`"],
            ["$!", "PID of last background command", "Overwritten as soon as next `&` job starts"],
            ["jobs -l", "List stopped/running jobs + PIDs", "Works in the owning interactive shell only"],
            ["fg %1 / bg %1", "Resume job 1 fore/background", "Use after `Ctrl+Z` (`SIGTSTP`)"],
            ["nohup cmd &", "Ignore SIGHUP on logout", "Redirects to `nohup.out` if stdout is a tty"],
            ["wait \"$pid\"", "Block & get specific exit code", "Bare `wait` always returns `0`!"]
          ]
        },
        examples: [
          {
            title: "Parallel Workers, `wait \"$pid\"` Exit Capture & `$$` vs `$BASHPID`",
            description: "Demonstrates real parallel execution, catching a non-zero child status, and proving $$ stays constant inside subshells.",
            language: "bash",
            code: "#!/usr/bin/env bash\n# 1. $$ vs $BASHPID inside subshell\necho \"parent:   $$  BASHPID=$BASHPID\"\n( echo \"subshell: $$  BASHPID=$BASHPID\" )\n\n# 2. Parallel background workers + exact exit status capture\n( sleep 1; echo \"worker1 done\"; exit 0 ) &\np1=$!\n( sleep 1; echo \"worker2 failed\"; exit 42 ) &\np2=$!\n\necho \"launched p1=$p1 p2=$p2\"\nwait \"$p1\"; rc1=$?\nwait \"$p2\"; rc2=$?\necho \"results: rc1=$rc1 rc2=$rc2\"",
            output: "parent:   4120  BASHPID=4120\nsubshell: 4120  BASHPID=4121\nlaunched p1=4122 p2=4123\nworker1 done\nworker2 failed\nresults: rc1=0 rc2=42"
          }
        ],
        prosCons: {
          advantages: [
            "Zero-dependency concurrency in pure Bash via `&` + `wait \"$pid\"`.",
            "`nohup` keeps long-running migrations/backups alive over flaky SSH connections."
          ],
          disadvantages: [
            "Unbounded `&` spawning can fork-bomb/OOM a server (limit concurrency with `xargs -P N` or GNU `parallel`).",
            "Bare `wait` masks worker failures; background jobs sharing stdout can interleave lines."
          ],
          useCases: [
            "Checking health of 20 endpoints concurrently inside a CI gate.",
            "Running nightly index rebuilds over SSH with `nohup ... > rebuild.log 2>&1 &`.",
            "Suspending a running editor with `Ctrl+Z` to inspect a file, then resuming with `fg`."
          ]
        },
        examPoints: [
          "Bare `wait` always exits `0` even when a child exited `1` or `42`; call `wait \"$pid\"` to capture child status.",
          "`$$` inside a subshell `(...)` prints the PARENT shell's PID; `$BASHPID` prints the subshell's real PID.",
          "`$!` holds the PID of the most recent background command (`&`).",
          "`Ctrl+Z` sends `SIGTSTP` (suspends job, NOT kills it); `Ctrl+C` sends `SIGINT`.",
          "`nohup` makes a process ignore `SIGHUP` so closing the terminal won't terminate it."
        ],
        quickRevision: [
          {
            id: "shp-proc-b-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `bash -c 'false & wait; echo $?'` print?",
            options: ["1", "0", "127", "2"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: returning `1` requires capturing `pid=$!` and calling `wait \"$pid\"`.",
              "Correct: bare `wait` without PID arguments waits for all children and ALWAYS returns exit status `0`!",
              "Incorrect: `wait` only returns 127 if given an unknown PID.",
              "Incorrect: no syntax error occurs."
            ],
            answer: "0",
            explanation: "Never use bare `wait` when you need to detect whether a background worker failed—track PIDs in an array and loop `wait \"$pid\"`."
          },
          {
            id: "shp-proc-b-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If a parent Bash script has PID `5000`, what does `( echo \"$$:$BASHPID\" )` print inside a subshell?",
            options: ["5001:5001", "5000:5000", "5000:5001", "5001:5000"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `$$` always expands to the PID of the original top-level shell, never the subshell.",
              "Incorrect: `$BASHPID` updates to the forked subshell's PID (e.g., 5001).",
              "Correct: `$$` remains `5000` inside subshells, while `$BASHPID` reveals the actual child subshell PID (`5001`).",
              "Incorrect: values are reversed."
            ],
            answer: "5000:5001",
            explanation: "That is why `/tmp/file.$$` collisions happen inside subshells/background workers—use `mktemp` instead!"
          },
          {
            id: "shp-proc-b-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which signal does `nohup` cause a background command to ignore when an SSH terminal closes?",
            options: ["SIGKILL (9)", "SIGINT (2)", "SIGHUP (1)", "SIGTERM (15)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `SIGKILL` (9) can NEVER be caught or ignored by any process.",
              "Incorrect: `SIGINT` is generated by Ctrl+C (interactive interrupt).",
              "Correct: `nohup` ('no hang up') sets `SIGHUP` (1) to `SIG_IGN` so terminal disconnect doesn't kill the job.",
              "Incorrect: `SIGTERM` is a standard termination request (still kills a `nohup` process)."
            ],
            answer: "SIGHUP (1)",
            explanation: "Remember: `nohup` also redirects stdout/stderr to `nohup.out` if they are still attached to a terminal."
          },
          {
            id: "shp-proc-b-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does pressing `Ctrl+Z` send to a foreground process, and how do you resume it in the background?",
            options: [
              "Sends SIGKILL; resume with `fg`",
              "Sends SIGTSTP (suspends it); resume with `bg %1`",
              "Sends SIGINT; resume with `nohup`",
              "Sends SIGQUIT; resume with `wait`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: SIGKILL terminates permanently and cannot be resumed.",
              "Correct: `Ctrl+Z` delivers `SIGTSTP` (stop from tty); `bg %1` sends `SIGCONT` in the background (`fg %1` brings it foreground).",
              "Incorrect: `Ctrl+C` sends SIGINT.",
              "Incorrect: `Ctrl+\\` sends SIGQUIT."
            ],
            answer: "Sends SIGTSTP (suspends it); resume with `bg %1`",
            explanation: "Use `jobs` to inspect stopped jobs and `%N` with `bg`/`fg` to resume them."
          },
          {
            id: "shp-proc-b-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which special variable stores the PID of the most recently launched background command (`cmd &`)?",
            options: ["$$", "$?", "$!", "$#"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `$$` is the PID of the current shell itself.",
              "Incorrect: `$?` is the exit status of the last foreground command.",
              "Correct: `$!` always holds the PID of the latest background asynchronous job.",
              "Incorrect: `$#` is the number of positional arguments passed to the script/function."
            ],
            answer: "$!",
            explanation: "Save `pid=$!` immediately after `&` if you plan to launch multiple workers or send `kill \"$pid\"` later."
          }
        ]
      },
      {
        id: "shp-proc-subshell-trap",
        title: "Subshell (...) vs Command Group { ...; } & Signal Handling with trap",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Execution Scope & Graceful Shutdown",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Subshell", "Command Group", "trap"],
        definition:
          "Parentheses `( cmd1; cmd2 )` execute commands inside an **isolated child subshell** (variable changes and `cd` never leak back to the parent). Braces `{ cmd1; cmd2; }` form a **command group** executing in the **current shell** (mandatory spaces inside `{ }` and trailing `;`!). `trap` intercepts signals (`INT`, `TERM`, `HUP`) and pseudo-signals (`EXIT`, `ERR`) for deterministic cleanup and graceful shutdown.",
        whyItExists:
          "Running `cd /tmp && tar ...` directly permanently changes your script's working directory—wrapping it in `( cd /tmp && tar ... )` scopes the `cd` cleanly. Meanwhile, production scripts that create lock files, temp dirs, or DB tunnels MUST trap `EXIT`, `INT`, and `TERM` so Ctrl+C or `docker stop` cleans up instead of leaving wedged locks!",
        howItWorks:
          "1. Subshell `( ... )` vs Command Group `{ ...; }`: `( x=2; cd /tmp )` forks a child: parent's `$x` and `$PWD` stay untouched! `{ x=2; cd /tmp; }` does NOT fork: changes to `$x` and `$PWD` persist in the parent shell, and it lets you redirect stdout/stderr of multiple commands together (`{ echo A; echo B; } > out.log`). Syntax rule: `{` and `}` are reserved keywords, NOT operators—so you MUST put whitespace after `{` AND a semicolon (or newline) before `}`! (`{echo hi;}` fails!)\n2. `trap 'commands' SIGNALS`: Registers a handler for `EXIT` (pseudo-signal—always fires when shell exits normally, via `set -e`, or after signal), `INT` (`SIGINT`/Ctrl+C), `TERM` (`SIGTERM`/`kill`), `ERR` (Bash: any failing command not exempted by `set -e`), `DEBUG` (before every command). `SIGKILL` (9) and `SIGSTOP` (19) can NEVER be trapped!\n3. Clean Shutdown Pattern: Trap `cleanup` on `EXIT`, and on `INT`/`TERM` simply exit (`trap 'exit 130' INT; trap 'exit 143' TERM`)—in Bash, `EXIT` then runs `cleanup` ONCE (avoiding double-cleanup!). Reset a trap with `trap - INT`. Ignore a signal with `trap '' INT` (empty string).",
        keyDetails: [
          "Subshell `( ... )` isolates `cd`, variables, `umask`, and traps—zero side effects leak to parent.",
          "Command group `{ ...; }` runs in the CURRENT shell (no fork): requires a space after `{` AND a `;` (or newline) before `}`!",
          "`trap` CANNOT catch or ignore `SIGKILL` (9) or `SIGSTOP` (19)—the kernel handles them unconditionally.",
          "In Bash, `EXIT` fires on normal exit, `set -e` abort, AND after handled `INT`/`TERM`—so trap `cleanup` on `EXIT` once to prevent double execution!",
          "`trap '' INT` ignores `SIGINT`; `trap - INT` restores default signal disposition.",
          "Avoid calling `exit` directly inside `ERR` traps without preserving `rc=$?`; prefer `trap 'cleanup' EXIT`."
        ],
        workedExample: {
          title: "Scoped `cd` via Subshell vs Persistent Lock Cleanup via `trap`",
          scenario:
            "A script sets `x=1` in `/home/dev`, runs `( x=99; cd /tmp )`, then `{ x=42; } > /dev/null`, and registers `trap 'rm -f -- \"$lock\"' EXIT` before receiving `SIGTERM`.",
          expectedOutcome:
            "After `( x=99; cd /tmp )`, `$x` is STILL `1` and `$PWD` is STILL `/home/dev`! After `{ x=42; }`, `$x` IS `42`! When `SIGTERM` arrives (if trapped with `trap 'exit 143' TERM`), Bash triggers `EXIT`, deletes `$lock`, and terminates with code `143`!"
        },
        visual: {
          title: "Signal Delivery & `trap` Cleanup Lifecycle (SIGTERM / EXIT)",
          caption: "Routing SIGINT/SIGTERM through `exit 130`/`exit 143` ensures the single `EXIT` trap removes temp/lock files once.",
          spec: {
            kind: "sequence",
            actors: ["OS / User", "Bash Script", "EXIT Trap", "Temp/Lock Files"],
            messages: [
              { step: 1, from: 1, to: 3, label: "Create lock & mktemp", tone: "neutral" },
              { step: 2, from: 0, to: 1, label: "kill -TERM (15) / Ctrl+C (2)", tone: "warn" },
              { step: 3, from: 1, to: 1, label: "TERM trap runs: exit 143", tone: "accent" },
              { step: 4, from: 1, to: 2, label: "EXIT pseudo-signal fires ONCE", tone: "accent" },
              { step: 5, from: 2, to: 3, label: "rm -rf -- $tmp $lock", note: "Zero leaks!", tone: "success" }
            ]
          },
          components: [
            { label: "INT/TERM Trap", desc: "Converts fatal signal into explicit `exit 130` / `exit 143` so cleanup stays centralized and status stays accurate." },
            { label: "EXIT Trap", desc: "Pseudo-signal guaranteed to execute once on normal completion, `set -e` exit, or trapped signal exit." },
            { label: "SIGKILL (9)", desc: "Uncatchable kernel kill—bypasses ALL traps (reason to send SIGTERM first before SIGKILL)." }
          ],
          walkthroughSteps: [
            "Script creates lock/temp file and registers `cleanup` on `EXIT`.",
            "External `SIGTERM` (e.g., `docker stop` or systemd) arrives.",
            "Registered `TERM` handler invokes `exit 143` (`128 + 15`).",
            "Bash fires `EXIT` handler once, removes `$tmp` and `$lock`, and returns status `143` to caller."
          ]
        },
        comparisonTable: {
          title: "Subshell `( ... )` vs Command Group `{ ...; }`",
          headers: ["Feature", "Subshell `( cmd1; cmd2 )`", "Command Group `{ cmd1; cmd2; }`"],
          rows: [
            ["Forks a child process?", "Yes", "No (runs in current shell)"],
            ["Variable edits persist?", "No (discarded on exit)", "Yes"],
            ["`cd` persists?", "No (parent dir unchanged)", "Yes"],
            ["Spaces inside delimiters?", "Optional (`(echo hi)` OK)", "MANDATORY (`{ echo hi; }`)"],
            ["Trailing `;` before close?", "Optional", "MANDATORY (or newline before `}`)"],
            ["Group redirection `> log`?", "Yes", "Yes (faster—no fork!)"]
          ]
        },
        examples: [
          {
            title: "Subshell Isolation, Command Group & Clean Multi-Signal trap",
            description: "Proves variable/directory isolation, group redirection, and centralized EXIT cleanup firing cleanly on SIGTERM.",
            language: "bash",
            code: "#!/usr/bin/env bash\nx=\"orig\"\n( x=\"sub\"; cd /tmp; echo \"in_sub: x=$x pwd=$PWD\" )\necho \"after_sub: x=$x\"\n\n{ x=\"grp\"; echo \"in_grp: x=$x\"; }\necho \"after_grp: x=$x\"\n\n# Clean trap pattern (EXIT handles cleanup once)\nbash -c '\n  tmp=$(mktemp)\n  cleanup() { echo \"cleanup removed temp\"; rm -f -- \"$tmp\"; }\n  trap cleanup EXIT\n  trap \"exit 143\" TERM\n  kill -TERM $$\n'\necho \"exit_code_after_term=$?\"",
            output: "in_sub: x=sub pwd=/tmp\nafter_sub: x=orig\nin_grp: x=grp\nafter_grp: x=grp\ncleanup removed temp\nexit_code_after_term=143"
          }
        ],
        prosCons: {
          advantages: [
            "Subshells isolate directory changes, `umask`, and env overrides safely.",
            "`trap cleanup EXIT` guarantees temp-file and lock cleanup even on unexpected errors."
          ],
          disadvantages: [
            "Forgetting the space or trailing `;` in `{ ...; }` causes cryptic syntax errors.",
            "No trap can ever execute on `SIGKILL` (`kill -9`) or power loss."
          ],
          useCases: [
            "Building inside subdirectories: `( cd build && cmake .. && make )`.",
            "Redirecting multi-line banners/logs together: `{ date; uptime; df -h; } > report.txt`.",
            "Cleaning up SSH tunnels, lock files, and temp dirs in production scripts."
          ]
        },
        examPoints: [
          "`( x=2 )` does NOT change parent `$x`; `{ x=2; }` DOES change parent `$x`.",
          "`{echo hi}` and `{ echo hi }` are SYNTAX ERRORS—you MUST include a space after `{` AND `;` before `}`!",
          "`SIGKILL` (9) and `SIGSTOP` (19) can NEVER be trapped or ignored by `trap`.",
          "`trap '' INT` ignores Ctrl+C; `trap - INT` restores default behavior.",
          "Inside `trap 'cmd \"$tmp\"' EXIT`, use single quotes so `$tmp` expands when EXIT fires."
        ],
        quickRevision: [
          {
            id: "shp-proc-t-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `x=1; ( x=2 ); { x=3; }; echo $x` print?",
            options: ["1", "2", "3", "Syntax error"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `{ x=3; }` executes in the current shell, mutating `x`.",
              "Incorrect: `( x=2 )` runs in an isolated subshell so `2` is discarded.",
              "Correct: subshell leaves `x=1`, then command group `{ x=3; }` updates parent `x` to `3`.",
              "Incorrect: both spaces and trailing `;` are correctly present."
            ],
            answer: "3",
            explanation: "`(...)` forks a subshell (isolated); `{ ...; }` runs in the current shell (shared state)."
          },
          {
            id: "shp-proc-t-q2",
            type: "Debugging",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `{ echo ok }` fail with a syntax error in Bash?",
            options: [
              "echo cannot be placed inside braces",
              "`{` and `}` are reserved words requiring a semicolon (or newline) before `}`: `{ echo ok; }`",
              "Braces require `set -m`",
              "Command groups require `()` around echo"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: any command runs inside `{ ...; }`.",
              "Correct: without `;` before `}`, Bash treats `}` as a literal argument to `echo` and reaches EOF looking for the closing brace!",
              "Incorrect: job control is unrelated.",
              "Incorrect: parentheses would spawn a subshell unnecessarily."
            ],
            answer: "`{` and `}` are reserved words requiring a semicolon (or newline) before `}`: `{ echo ok; }`",
            explanation: "Both the space after `{` and the `;` (or newline) before `}` are mandatory in POSIX shell and Bash."
          },
          {
            id: "shp-proc-t-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of POSIX signals can NEVER be caught, blocked, or ignored via `trap`?",
            options: [
              "SIGINT and SIGTERM",
              "SIGHUP and SIGQUIT",
              "SIGKILL (9) and SIGSTOP (19)",
              "SIGPIPE (13) and SIGUSR1"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: both `INT` and `TERM` are commonly trapped for graceful shutdown.",
              "Incorrect: both `HUP` (config reload!) and `QUIT` can be trapped.",
              "Correct: the OS kernel forbids catching or ignoring `SIGKILL` and `SIGSTOP` so admins can always kill or freeze runaway processes.",
              "Incorrect: both `SIGPIPE` and `SIGUSR1` are trappable."
            ],
            answer: "SIGKILL (9) and SIGSTOP (19)",
            explanation: "That is why `EXIT` traps do NOT run after `kill -9` (SIGKILL)."
          },
          {
            id: "shp-proc-t-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `trap - INT` accomplish inside a Bash script?",
            options: [
              "Ignores SIGINT completely",
              "Resets SIGINT back to its default action (terminating the script)",
              "Sends SIGINT to child jobs",
              "Throws an invalid trap error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: ignoring a signal uses an empty string: `trap '' INT`.",
              "Correct: `-` restores the default signal disposition inherited at shell startup.",
              "Incorrect: sending signals requires `kill -INT`.",
              "Incorrect: `trap - SIGNAL` is standard POSIX syntax."
            ],
            answer: "Resets SIGINT back to its default action (terminating the script)",
            explanation: "Know the trio: `trap 'cmd' SIG` (handle), `trap '' SIG` (ignore), `trap - SIG` (reset to default)."
          },
          {
            id: "shp-proc-t-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You need to create a tarball from `/var/app/dist` WITHOUT losing your script's current working directory even if `tar` fails. Which is cleanest?",
            options: [
              "cd /var/app/dist && tar -czf /tmp/out.tgz .",
              "( cd /var/app/dist && tar -czf /tmp/out.tgz . )",
              "{ cd /var/app/dist && tar -czf /tmp/out.tgz .; }",
              "cd /var/app/dist; tar -czf /tmp/out.tgz .; cd -"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: permanently changes the script's PWD to `/var/app/dist`.",
              "Correct: running inside subshell `( ... )` guarantees the parent shell's PWD never changes—whether `tar` succeeds or fails!",
              "Incorrect: `{ ...; }` runs in the current shell, so `cd` persists!",
              "Incorrect: if `set -e` triggers on `tar`, `cd -` never runs (and if `cd /var/app/dist` failed, `tar` archives the WRONG directory!)."
            ],
            answer: "( cd /var/app/dist && tar -czf /tmp/out.tgz . )",
            explanation: "Subshells make temporary directory changes 100% leak-proof."
          }
        ]
      }
    ]
  },
  {
    id: "shp-debugging",
    title: "19. Debugging & Error Handling",
    moduleId: "shp-mod-text-scripts",
    moduleTitle: "4. Regex, grep/sed/awk, Processes, Debugging & Real Scripts",
    summary:
      "Fast syntax verification (bash -n), runtime tracing (bash -x, -v, PS4='+${LINENO}: '), static analysis with shellcheck, defensive script boilerplate (set -euo pipefail, IFS=$'\\n\\t'), and structured timestamped logging.",
    concepts: [
      {
        id: "shp-debug-flags",
        title: "Tracing & Static Analysis: bash -n, -x, -v, PS4 & shellcheck",
        difficulty: "Beginner",
        estimatedReadMins: 7,
        subtopic: "Syntax Checking, xtrace & Linting",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Debugging", "bash -x", "shellcheck"],
        definition:
          "Bash includes built-in debugging flags: `-n` (syntax check without executing), `-v` (print raw lines as read), and `-x` (`xtrace`, print each expanded command prefixed by `$PS4` right before executing it). Paired with **ShellCheck** static analysis, you catch quoting, subshell, and portability bugs BEFORE production.",
        whyItExists:
          "Unlike compiled languages, Bash executes top-down—a typo on line 200 might only blow up AFTER lines 1–199 already deleted files! Running `bash -n` and `shellcheck` catches syntax and latent traps safely offline, while `PS4` + `bash -x` exposes the exact runtime value of every variable expansion.",
        howItWorks:
          "1. `bash -n script.sh` (`set -n` / `noexec`): Parses the whole script for syntax errors (unclosed `if`/`fi`, missing `done`, bad quotes) WITHOUT executing a single command! Always run first in CI/pre-commit hooks.\n2. `bash -v script.sh` (`verbose`): Prints raw source lines *before* variable expansion or globbing as Bash reads them.\n3. `bash -x script.sh` (`xtrace`): Prints every simple command *after* parameter/command/glob expansion prefixed by `$PS4` (default `+ `). Scope it around one suspicious block via `set -x ... set +x` so secrets aren't flooded everywhere! (Security tip: NEVER leave `set -x` active around passwords/API tokens!)\n4. Rich `$PS4` Prompt: `export PS4='+${BASH_SOURCE}:${LINENO}:${FUNCNAME[0]:-main}(): '` turns cryptic `+ echo hi` traces into surgical `+deploy.sh:42:upload(): echo hi`! (Note: single quotes so `${LINENO}` expands on EVERY trace line, NOT once at export time!)\n5. `shellcheck`: Static analyzer catching hundreds of classic Bash bugs: unquoted `$var` (SC2086), backticks (SC2006), `local x=$(cmd)` masking exit codes (SC2155), `for f in $(ls)` (SC2045), missing `-r` on `read` (SC2162), and Bashisms under `#!/bin/sh`!",
        keyDetails: [
          "`bash -n script.sh` checks syntax ONLY—executes ZERO commands (safe on destructive scripts!).",
          "`-v` prints raw unexpanded lines as read; `-x` prints fully EXPANDED commands right before execution (goes to **stderr**!).",
          "Set `PS4='+${LINENO}: '` (single-quoted!) so line numbers evaluate dynamically per executed command.",
          "Wrap `set -x` / `set +x` narrowly around suspect lines—never trace commands holding secret tokens or passwords!",
          "Bash 4.1+ allows redirecting xtrace output to its own FD (`exec {BASH_XTRACEFD}>trace.log`) so traces don't pollute stderr!",
          "`shellcheck` catches SC2086 (unquoted vars), SC2155 (`local x=$(cmd)`), SC2162 (`read -r`), and POSIX incompatibilities statically."
        ],
        workedExample: {
          title: "Pinpointing an Empty Variable Expansion with `PS4` + `bash -x`",
          scenario:
            "A script fails silently on `cp \"$src\" \"$dst\"`. Run `PS4='+L${LINENO}: ' bash -x deploy.sh`.",
          expectedOutcome:
            "Instead of raw script text, stderr prints `+L12: src=/app/build.tgz`, `+L13: dst=''`, `+L14: cp /app/build.tgz ''`—exposing immediately that `$dst` was empty at line 14!"
        },
        visual: {
          title: "4-Stage Shell Verification & Debugging Pipeline",
          caption: "Catch bugs cheapest-first: static syntax → linter → scoped runtime trace → safe execution.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. bash -n script.sh",
                statusNote: "Parse-only syntax check (0 commands run)",
                cells: [
                  { label: "Missing fi / done?", highlight: "accent" },
                  { label: "Safe dry check", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. shellcheck script.sh",
                statusNote: "Static analyzer for quoting, SC2155, SC2162",
                cells: [
                  { label: "Unquoted $var", highlight: "warn" },
                  { label: "Bashisms in /bin/sh", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. PS4='+L${LINENO}: ' bash -x",
                statusNote: "Live trace of expanded commands to stderr",
                cells: [
                  { label: "+L14: cp a ''", highlight: "error" },
                  { label: "Avoid secrets!", highlight: "warn" }
                ]
              },
              {
                stepTitle: "4. Production run (no -x)",
                statusNote: "Clean stdout/stderr + BASH_XTRACEFD if needed",
                cells: [
                  { label: "Verified deploy", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "bash -n", desc: "Parser check only; catches unbalanced quotes, missing `then`/`fi`/`esac`, without running side effects." },
            { label: "shellcheck", desc: "Industry-standard linter flagging runtime bugs that `bash -n` considers valid syntax." },
            { label: "PS4 + -x", desc: "Runtime xtrace showing exact expanded argument values, file, line number, and function name." }
          ],
          walkthroughSteps: [
            "Run `bash -n` first to catch structural syntax mistakes instantly with zero side effects.",
            "Run `shellcheck` to flag unquoted variables, `local x=$(cmd)` masking, and missing `read -r`.",
            "Trace stubborn runtime logic bugs using `PS4='+${LINENO}: ' bash -x` (or `set -x` / `set +x`).",
            "Remove `-x` before production so logs stay clean and credentials are never leaked to stderr."
          ]
        },
        comparisonTable: {
          title: "Bash Debugging Modes & Output Streams",
          headers: ["Flag / Tool", "Executes Code?", "Shows Expanded Vars?", "Output Stream", "Best For"],
          rows: [
            ["bash -n", "No", "No", "stderr (errors only)", "Syntax check in CI/hooks"],
            ["bash -v", "Yes", "No (raw lines)", "stderr", "Seeing exact block read by parser"],
            ["bash -x", "Yes", "Yes (`+ cmd args`)", "stderr (or `BASH_XTRACEFD`)", "Tracing live variable/branch values"],
            ["shellcheck", "No", "Static AST", "stdout", "Catching quoting/logic/POSIX bugs"]
          ]
        },
        examples: [
          {
            title: "Using bash -n, PS4 Custom Trace & Scoped set -x / set +x",
            description: "Demonstrates syntax checking and dynamic PS4 line-numbered tracing scoped around a single function.",
            language: "bash",
            code: "#!/usr/bin/env bash\nPS4='+${LINENO}:${FUNCNAME[0]:-main}(): '\n\ngreet() {\n  local user=\"$1\"\n  set -x\n  echo \"Hello, ${user}!\"\n  set +x\n}\n\ngreet \"SEBI\"\n\n# Syntax-check any script safely without running it:\nbash -n <(printf 'if true; then echo hi\\n') 2>&1 || true",
            output: "+7:greet(): echo 'Hello, SEBI!'\nHello, SEBI!\n+8:greet(): set +x\n/dev/fd/63: line 2: syntax error: unexpected end of file"
          }
        ],
        prosCons: {
          advantages: [
            "`PS4` + `set -x` provides debugger-level visibility with zero external tools.",
            "`bash -n` and `shellcheck` integrate into Git hooks and CI in milliseconds."
          ],
          disadvantages: [
            "`set -x` prints expanded secret env vars (API keys, DB passwords) in plain text to stderr/CI logs!",
            "`bash -n` does NOT catch runtime typos like misspelled variable names (`$usre`) or missing commands."
          ],
          useCases: [
            "Pre-commit CI gate: `bash -n *.sh && shellcheck *.sh`.",
            "Debugging broken quoting or empty arguments with `PS4='+L${LINENO}: ' bash -x`.",
            "Separating noisy traces into a log file with `BASH_XTRACEFD`."
          ]
        },
        examPoints: [
          "`bash -n` checks syntax WITHOUT executing commands; `bash -x` prints expanded commands to **stderr**.",
          "`bash -v` prints raw lines BEFORE expansion; `bash -x` prints commands AFTER expansion.",
          "`PS4` must be single-quoted (`PS4='+${LINENO}: '`) so `${LINENO}` updates on every traced command!",
          "Default `PS4` value is `'+ '` (each nested command substitution adds another `+`: `++`).",
          "Never run `set -x` on lines expanding passwords/tokens—they leak straight into logs!"
        ],
        quickRevision: [
          {
            id: "shp-dbg-f-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command verifies a Bash script for syntax errors WITHOUT executing a single `rm` or `mv` inside it?",
            options: ["bash -x script.sh", "bash -v script.sh", "bash -n script.sh", "bash -e script.sh"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `-x` executes every command while tracing.",
              "Incorrect: `-v` executes every command while printing raw lines.",
              "Correct: `-n` (`noexec`) parses the script for syntax correctness only and runs zero commands.",
              "Incorrect: `-e` executes commands and exits on the first failure."
            ],
            answer: "bash -n script.sh",
            explanation: "Run `bash -n` (plus `shellcheck`) before executing any newly edited operational script."
          },
          {
            id: "shp-dbg-f-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You set `PS4=\"+${LINENO}: \"` (double quotes!) and trace a 50-line script, yet EVERY trace line prints `+1:`. Why?",
            options: [
              "LINENO is always 1 in Bash",
              "Double quotes expanded `${LINENO}` ONCE at line 1 during assignment; use single quotes `PS4='+${LINENO}: '`!",
              "PS4 ignores LINENO unless -v is also passed",
              "You must export PS4 after set -x"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `LINENO` dynamically tracks the current script line number.",
              "Correct: double quotes froze `PS4` to literal `+1: `; single quotes defer expansion so Bash re-evaluates `${LINENO}` on every traced line.",
              "Incorrect: `-v` has no effect on `PS4`.",
              "Incorrect: `PS4` takes effect immediately for subsequent traced lines."
            ],
            answer: "Double quotes expanded `${LINENO}` ONCE at line 1 during assignment; use single quotes `PS4='+${LINENO}: '`!",
            explanation: "Always single-quote `PS4` when embedding `${LINENO}`, `${BASH_SOURCE}`, or `${FUNCNAME[0]}`."
          },
          {
            id: "shp-dbg-f-q3",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the difference between `bash -v` and `bash -x`?",
            options: [
              "`-v` checks syntax only; `-x` executes",
              "`-v` prints raw input lines before expansion; `-x` prints expanded commands (prefixed by PS4) right before execution",
              "`-v` writes to stdout; `-x` writes to `/dev/null`",
              "They are exact aliases"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-n` is syntax-only; both `-v` and `-x` execute the script.",
              "Correct: `-v` echoes source lines verbatim as read, while `-x` shows final substituted variable values and arguments.",
              "Incorrect: both send their diagnostic output to stderr (FD 2).",
              "Incorrect: they show different stages of shell parsing/expansion."
            ],
            answer: "`-v` prints raw input lines before expansion; `-x` prints expanded commands (prefixed by PS4) right before execution",
            explanation: "Combining `-vx` prints each raw line followed by its expanded execution trace."
          },
          {
            id: "shp-dbg-f-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What security risk exists if a CI/CD pipeline runs `set -x` across an entire deployment script?",
            options: [
              "It grants root privileges to child commands",
              "Secret tokens, API keys, and passwords expanded in command arguments are printed in plain text to stderr/CI logs",
              "It disables SSH encryption",
              "It deletes `.env` files"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: xtrace never alters user UID/permissions.",
              "Correct: xtrace prints commands AFTER variable expansion, exposing `$DB_PASS` or `$API_TOKEN` directly in logs!",
              "Incorrect: SSH transport remains encrypted.",
              "Incorrect: xtrace only logs commands."
            ],
            answer: "Secret tokens, API keys, and passwords expanded in command arguments are printed in plain text to stderr/CI logs",
            explanation: "Disable tracing (`set +x`) around credential steps, and pass secrets via environment/stdin files instead of CLI flags."
          },
          {
            id: "shp-dbg-f-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What classic bug does ShellCheck warning `SC2155` flag?",
            options: [
              "Using backticks instead of `$(...)`",
              "Declaring and assigning in one line (`local x=$(cmd)`), which masks `cmd`'s exit status under `set -e`",
              "Missing `#!/usr/bin/env bash` shebang",
              "Forgetting `-r` in `while read`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: backticks are `SC2006`.",
              "Correct: `SC2155` says 'Declare and assign separately to avoid masking return values' (`local x; x=$(cmd)`).",
              "Incorrect: shebang issues are `SC2148`.",
              "Incorrect: missing `-r` on `read` is `SC2162`."
            ],
            answer: "Declaring and assigning in one line (`local x=$(cmd)`), which masks `cmd`'s exit status under `set -e`",
            explanation: "ShellCheck is essential for catching subtle Bash footguns that pass `bash -n` cleanly."
          }
        ]
      },
      {
        id: "shp-debug-defensive",
        title: "Defensive Boilerplate (set -euo pipefail, IFS=$'\\n\\t') & Structured Logging",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Unofficial Bash Strict Mode & SRE Observability",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Strict Mode", "IFS", "Logging"],
        definition:
          "Production Bash scripts open with a defensive header—often called **Unofficial Bash Strict Mode**: `set -euo pipefail` plus `IFS=$'\\n\\t'`—paired with `umask`, `mktemp`+`trap` cleanup, structured timestamped logging to **stderr**, and a `main \"$@\"` entrypoint so scripts fail fast, loudly, and predictably.",
        whyItExists:
          "Default Bash silently ignores unset variables (turning `rm -rf \"$PREFIX/\"` into `rm -rf /`!), keeps running past crashed steps, and hides upstream pipeline errors. Strict mode plus structured logs turns fragile ad-hoc hacks into reliable operational tools.",
        howItWorks:
          "1. `set -e` (`errexit`): Abort immediately on non-zero exit status (mind pitfalls: `(( count++ ))` from 0, `local x=$(cmd)`, `if fn; then`, `grep` returning 1!).\n2. `set -u` (`nounset`): Treat reading an unset variable as a fatal error! Prevents catastrophic `rm -rf \"$DIR/*\"` when `$DIR` has a typo. Provide intentional defaults with `${VAR:-default}` (or fail cleanly with `${VAR:?message}`). Note: in Bash < 4.4, expanding an empty array `\"${arr[@]}\"` tripped `set -u` (fixed in Bash 4.4+!).\n3. `set -o pipefail`: Propagate the rightmost failing stage in a pipeline instead of only the last stage.\n4. `IFS=$'\\n\\t'` (ANSI-C quoting!): Removes SPACE from the default Internal Field Separator (`$' \\t\\n'`), eliminating accidental splitting on spaces in filenames/titles while keeping newline/tab splitting. Caveat: remember if you actually *intend* to split on spaces, `$IFS` no longer contains space! (Still ALWAYS double-quote `\"$var\"`!)\n5. Structured Logging: Write logs to **stderr (`>&2`)** with ISO-8601 UTC timestamp + severity level (`log() { printf '%s [%s] %s\\n' \"$(date -u +%FT%TZ)\" \"$1\" \"$2\" >&2; }`) so stdout stays pure machine-readable data if the script is piped!\n6. `main \"$@\"` Entrypoint: Wrapping execution inside `main() { ... }; main \"$@\"` guarantees Bash parses the entire file before running line 1 (safe even if a script is overwritten mid-run!) and makes helper functions unit-testable.",
        keyDetails: [
          "`set -u` turns `rm -rf \"$TYPO/\"` from wiping `/` into a safe immediate abort (`TYPO: unbound variable`)!",
          "Use `${VAR:-default}` for optional vars and `${VAR:?error msg}` for mandatory inputs under `set -u`.",
          "`IFS=$'\\n\\t'` uses ANSI-C quoting `$'...'` so `\\n` and `\\t` are actual newline and tab bytes (NOT literal backslash-n!).",
          "Always send log/error messages to stderr (`>&2`) so stdout remains clean for callers piping the script's output.",
          "Wrap top-level logic in `main \"$@\"` so the script is parsed completely into memory and avoids polluting globals.",
          "Caveat: `set -e` is NOT a silver bullet—always combine explicit `|| die \"msg\"` checks for critical operations."
        ],
        workedExample: {
          title: "Preventing `rm -rf \"$BACKUP_DIR/\"` Catastrophe with `set -u` and `${VAR:?}`",
          scenario:
            "A typo writes `rm -rf \"$BAK_DIR/\"` instead of `$BACKUP_DIR` during a nightly cleanup job.",
          expectedOutcome:
            "Without `set -u`, `\"$BAK_DIR/\"` expands to `\"/\"` -> catastrophic deletion! With `set -euo pipefail`, Bash immediately aborts with `BAK_DIR: unbound variable` before `rm` ever executes. Adding `: \"${BACKUP_DIR:?BACKUP_DIR must be set}\"` also rejects empty `BACKUP_DIR=\"\"`!"
        },
        visual: {
          title: "Anatomy of a Production Bash Script Skeleton",
          caption: "Ordered defensive layers from shebang down to `main \"$@\"` execution.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "s1",
                title: "1. Shebang & Strict Header",
                subtitle: "#!/usr/bin/env bash",
                items: ["set -euo pipefail", "IFS=$'\\n\\t'"],
                tone: "accent"
              },
              {
                id: "s2",
                title: "2. Logging & Helpers",
                subtitle: "Pure stderr telemetry",
                items: ["log INFO/WARN/ERROR >&2", "die() { log ERROR \"$*\"; exit 1; }"],
                tone: "neutral"
              },
              {
                id: "s3",
                title: "3. Safe Lifecycle Setup",
                subtitle: "Temp resources & signals",
                items: ["tmp=\"\"; cleanup() { rm -f -- \"$tmp\"; }", "trap cleanup EXIT; trap 'exit 143' TERM"],
                tone: "warn"
              },
              {
                id: "s4",
                title: "4. Input Guards & main \"$@\"",
                subtitle: "Fail-fast validation",
                items: ["${1:?Usage: ...}", "command -v jq >/dev/null || die \"missing jq\""],
                tone: "success"
              }
            ],
            links: [
              { from: "s1", to: "s2", label: "enforces rules" },
              { from: "s2", to: "s3", label: "structured errors" },
              { from: "s3", to: "s4", label: "safe cleanup armed" }
            ]
          },
          components: [
            { label: "set -euo pipefail", desc: "Fail fast on errors (-e), unbound vars (-u), and hidden upstream pipe failures (pipefail)." },
            { label: "IFS=$'\\n\\t'", desc: "Drops space from word splitting to minimize accidental breaks on spaced paths." },
            { label: "log >&2 + main \"$@\"", desc: "Keeps stdout clean for piping while guaranteeing full-file parsing before running." }
          ],
          walkthroughSteps: [
            "Start with `#!/usr/bin/env bash` for portable `PATH` lookup of Bash across Linux/macOS.",
            "Enable `set -euo pipefail` and `IFS=$'\\n\\t'` immediately at top level.",
            "Define `log()` writing ISO-8601 UTC lines to stderr, plus `cleanup()` registered on `EXIT`.",
            "Validate required arguments (`${1:?}`) and binary dependencies (`command -v`) inside `main \"$@\"`."
          ]
        },
        comparisonTable: {
          title: "Parameter Expansion Safety Operators Under `set -u`",
          headers: ["Syntax", "When `VAR` is Unset", "When `VAR` is Empty `\"\"`", "Use Case"],
          rows: [
            ["${VAR:-def}", "Returns `def`", "Returns `def`", "Optional config with default"],
            ["${VAR-def}", "Returns `def`", "Returns `\"\"`", "Preserve explicit empty override"],
            ["${VAR:=def}", "Sets VAR=`def`, returns `def`", "Sets VAR=`def`, returns `def`", "Assign fallback once"],
            ["${VAR:?msg}", "Aborts w/ `msg` (exit 1)", "Aborts w/ `msg` (exit 1)", "Mandatory CLI arg / env var"]
          ]
        },
        examples: [
          {
            title: "Production Defensive Boilerplate with Structured UTC Logging",
            description: "Reusable template validating args and dependencies, writing clean logs to stderr, and separating stdout payload.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\n\nreadonly SCRIPT_NAME=\"${0##*/}\"\nlog() { printf '%s [%s] %s: %s\\n' \"$(date -u +%FT%TZ)\" \"$1\" \"$SCRIPT_NAME\" \"$2\" >&2; }\ndie() { log \"ERROR\" \"$*\"; exit 1; }\n\ntmp_file=\"\"\ncleanup() { [[ -n \"$tmp_file\" ]] && rm -f -- \"$tmp_file\" || true; }\ntrap cleanup EXIT\ntrap 'exit 130' INT\ntrap 'exit 143' TERM\n\nmain() {\n  local env_name=\"${1:-staging}\"\n  command -v awk >/dev/null 2>&1 || die \"required tool 'awk' not found\"\n  tmp_file=$(mktemp)\n  printf 'status=healthy\\nenv=%s\\n' \"$env_name\" > \"$tmp_file\"\n  log \"INFO\" \"generated payload for env=$env_name\"\n  cat \"$tmp_file\"\n}\n\nmain \"${1:-}\"",
            output: "2026-12-26T21:20:00Z [INFO] health.sh: generated payload for env=staging\nstatus=healthy\nenv=staging"
          }
        ],
        prosCons: {
          advantages: [
            "Turns silent data corruption (`rm -rf /`, 0-byte backups) into loud, instant failures.",
            "Clean separation of stderr logs vs stdout data makes scripts composable in Unix pipelines."
          ],
          disadvantages: [
            "`IFS=$'\\n\\t'` breaks code expecting space-splitting like `read -r a b` (override inline: `IFS=' ' read -r a b`).",
            "`set -e` has subtle exemptions—always pair with explicit `|| die` on mission-critical steps."
          ],
          useCases: [
            "Deployment pipelines, database backups, and Cron SRE automation.",
            "Shared team runbooks requiring uniform error reporting and clean argument validation."
          ]
        },
        examPoints: [
          "`set -u` (`nounset`) fails immediately on unset variables—use `${var:-default}` or `${var:?msg}`.",
          "`IFS='\\n\\t'` (single quotes, NO `$`!) sets IFS to literal `\\`, `n`, `t` characters! You MUST use ANSI-C quoting `IFS=$'\\n\\t'`!",
          "Write logs to stderr (`>&2`) so stdout remains pure output when piped or captured with `$(...)`.",
          "`${0##*/}` extracts the script basename without spawning `basename`.",
          "`command -v tool` is the POSIX-standard way to check if an executable exists (prefer over `which`)."
        ],
        quickRevision: [
          {
            id: "shp-dbg-d-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What disastrous bug happens if a developer accidentally writes `IFS='\\n\\t'` (missing `$`) instead of `IFS=$'\\n\\t'`?",
            options: [
              "Syntax error",
              "Bash splits words on the literal letters `n` and `t` and backslash `\\` instead of newline and tab!",
              "IFS becomes empty",
              "Space stays in IFS"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: plain single quotes are valid syntax.",
              "Correct: without `$'...'` ANSI-C quoting, `\\n\\t` is NOT interpreted as escapes—so words like `network` split right at `n` and `t`!",
              "Incorrect: IFS contains 3 literal characters (`\\`, `n`, `t`).",
              "Incorrect: space is removed, replaced by literal `\\`, `n`, `t`."
            ],
            answer: "Bash splits words on the literal letters `n` and `t` and backslash `\\` instead of newline and tab!",
            explanation: "ANSI-C quoting `$'\\n\\t'` is required in Bash so `\\n` (0x0A) and `\\t` (0x09) expand to real whitespace control chars."
          },
          {
            id: "shp-dbg-d-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `target=\"${1:?Missing target path}\"` do when a script is invoked with NO arguments under `set -euo pipefail`?",
            options: [
              "Sets target to the literal string `Missing target path`",
              "Prints `Missing target path` to stderr and exits immediately with non-zero status (1)",
              "Prompts the user interactively",
              "Silently sets target to empty string"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: defaulting to a fallback string uses `:-`, not `:?`.",
              "Correct: `${var:?msg}` asserts that `var` is set and non-empty, otherwise writes `msg` to stderr and exits non-zero.",
              "Incorrect: parameter expansion never prompts stdin.",
              "Incorrect: `:?` explicitly aborts on unset or empty values."
            ],
            answer: "Prints `Missing target path` to stderr and exits immediately with non-zero status (1)",
            explanation: "Use `:-` for optional defaults and `:?` for required CLI arguments or environment variables."
          },
          {
            id: "shp-dbg-d-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why should a helper `log()` function write informational messages to stderr (`>&2`) instead of stdout?",
            options: [
              "stderr is buffered faster than stdout",
              "So scripts remain composable in pipes and `$(...)` captures without log lines corrupting data output",
              "stdout cannot print timestamps",
              "set -u requires stderr logging"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: stderr is actually unbuffered by default (which helps crash output appear immediately, though pipe cleanliness is the main architectural reason).",
              "Correct: keeping stdout purely for machine-readable output prevents `[INFO]` lines from breaking `jq`, `awk`, or `out=$(script.sh)`!",
              "Incorrect: stdout prints any text identically.",
              "Incorrect: `set -u` is unrelated to log stream choice."
            ],
            answer: "So scripts remain composable in pipes and `$(...)` captures without log lines corrupting data output",
            explanation: "Data goes to stdout (FD 1); diagnostics/logs go to stderr (FD 2)."
          },
          {
            id: "shp-dbg-d-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command is the POSIX-standard, reliable way to check if `jq` is installed before running it?",
            options: ["which jq", "command -v jq >/dev/null 2>&1", "ls /usr/bin/jq", "locate jq"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `which` is an external utility with inconsistent exit codes and behavior across Unix/Linux distros.",
              "Correct: `command -v` is a POSIX shell builtin that checks `PATH`, builtins, and functions reliably with clean exit codes.",
              "Incorrect: `jq` might reside in `/usr/local/bin` or `/opt/homebrew/bin`.",
              "Incorrect: `locate` reads a stale index database."
            ],
            answer: "command -v jq >/dev/null 2>&1",
            explanation: "Always prefer `command -v tool >/dev/null 2>&1` over `which` in portable scripts."
          },
          {
            id: "shp-dbg-d-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You adopt `set -euo pipefail` and `IFS=$'\\n\\t'`. Later in the script, `read -r host port <<< \"db01 5432\"` assigns the whole string `\"db01 5432\"` to `host` and leaves `port` empty! Why?",
            options: [
              "Here-strings strip spaces",
              "Space was removed from global `IFS`, so `read` no longer splits on spaces! Fix with `IFS=' ' read -r host port`",
              "read cannot read more than one variable",
              "set -e blocks multi-variable read"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: here-strings pass spaces literally.",
              "Correct: because `IFS=$'\\n\\t'` omits space (` `), `read` splits only on tabs/newlines; scoping `IFS=' '` inline on `read` fixes it cleanly.",
              "Incorrect: `read` splits into any number of variables.",
              "Incorrect: `set -e` does not alter `read` splitting."
            ],
            answer: "Space was removed from global `IFS`, so `read` no longer splits on spaces! Fix with `IFS=' ' read -r host port`",
            explanation: "Always override `IFS` inline on `read` when you explicitly want space or delimiter splitting (e.g., `IFS=',' read -r col1 col2`)."
          }
        ]
      }
    ]
  },

  {
    id: "shp-practical-scripts",
    title: "20. Practical Production Shell Scripts",
    moduleId: "shp-mod-text-scripts",
    moduleTitle: "4. Regex, grep/sed/awk, Processes, Debugging & Real Scripts",
    summary:
      "Four complete, runnable, strict-mode production Bash scripts with line-by-line walkthroughs and realistic outputs: (a) Nginx/App Error Log Top-IP Analyzer, (b) Automated Compressed Backup with 7-Day Rotation & SHA-256 Checksum, (c) Disk/Memory/Service Health Alert Watchdog, and (d) CSV Column Aggregator & Safe Batch File Renamer.",
    concepts: [
      {
        id: "shp-script-log-analyzer",
        title: "Script (a): Nginx / App Error Log Top-IP Analyzer",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Production Incident Triage Script",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Nginx Log", "awk", "Incident Response"],
        definition:
          "A single-pass incident-triage script that validates the log path, filters HTTP 5xx (or custom status class) errors, aggregates counts and response bytes per client IP via `awk`, ranks the top `N` offending IPs with `sort -rn | head`, and prints an actionable incident summary.",
        whyItExists:
          "During a DDoS spike or cascading backend outage, engineers need the top offending IPs, hottest failing URL path, and total 5xx error rate in under 2 seconds directly over SSH—without waiting for a SIEM dashboard to ingest backlog logs.",
        howItWorks:
          "Line-by-Line Architecture:\n1. Strict Header & Argument Validation: `set -euo pipefail`, `IFS=$'\\n\\t'`, accepts `LOG_FILE` (`${1:?Usage...}`), optional `TOP_N` (`${2:-5}`), and checks `[[ -f \"$log_file\" && -r \"$log_file\" ]]` and integer format `[[ $top_n =~ ^[0-9]+$ ]]`.\n2. Single-Pass `awk` Aggregation: Parses Combined Log Format (`$1`=IP, `$7`=path, `$9`=status, `$10`=bytes). Increments `total`, checks `$9 ~ /^5[0-9][0-9]$/` (guarded against malformed lines where `$9` isn't 3 digits!), accumulates `err_total`, `ip_err[$1]++`, `path_err[$7]++`, and `err_bytes += $10`.\n3. Safe Division & Percentage: Computes `5xx_rate = (total > 0) ? (err_total * 100 / total) : 0` to eliminate divide-by-zero crashes on empty logs!\n4. Deterministic Ranking: Outputs tab-delimited `count\\tip` pairs into `sort -k1,1nr | head -n \"$top_n\"` (notice `LC_ALL=C` isn't even needed for numeric `-n`, and `|| true` prevents benign `SIGPIPE=141` if `head` closes early on huge logs!).",
        keyDetails: [
          "Validate `[[ -f \"$log_file\" && -r \"$log_file\" ]]` before calling `awk` so missing/unreadable files return a crisp error.",
          "Guard `$9 ~ /^5[0-9][0-9]$/` rather than `$9 >= 500`: in `awk`, string fields like `\"-\"` compare GREATER than numbers (`\"-\" >= 500` is TRUE in ASCII!)!",
          "Trap classic `pipefail` + `head` hazard: `sort -k1,1nr | head -n 5` can trigger `SIGPIPE` (`141`) on large logs—handle carefully!",
          "Compute everything in one `awk` pass instead of chaining 4 separate `grep | cut | sort | uniq -c` scans over a 10 GB log.",
          "Check `total > 0` before computing error percentage to avoid `awk: division by zero` on freshly rotated empty logs."
        ],
        workedExample: {
          title: "Triaging a 502/503 Payment Gateway Spike",
          scenario:
            "On-call runs `./log_top_ips.sh /var/log/nginx/access.log 2` against an access log containing 6 requests across 3 IPs, 4 of which returned HTTP 500/502/503.",
          expectedOutcome:
            "Script prints `total_requests=6`, `5xx_errors=4 (66.67%)`, ranks `203.0.113.42` first (3 errors) and `198.51.100.7` second (1 error), and highlights `/api/pay` as the hottest failing endpoint."
        },
        visual: {
          title: "Nginx 5xx Log Analyzer Data Flow",
          caption: "Single-pass awk filter + hash aggregation followed by numeric ranking of Top N offending IPs.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Raw Nginx Access Log (6 lines)",
            beforeHeaders: ["$1 (IP)", "$7 (Path)", "$9 (Status)", "$10 (Bytes)"],
            beforeRows: [
              ["203.0.113.42", "/api/pay", "502", "512"],
              ["192.0.2.10", "/health", "200", "128"],
              ["203.0.113.42", "/api/pay", "503", "512"],
              ["198.51.100.7", "/api/pay", "500", "1024"],
              ["203.0.113.42", "/login", "502", "256"],
              ["192.0.2.10", "/home", "200", "2048"]
            ],
            afterTitle: "Ranked Incident Report (Top 2)",
            afterTables: [
              {
                name: "Summary Metrics",
                headers: ["Total", "5xx Errors", "Error Rate"],
                rows: [["6", "4", "66.67%"]]
              },
              {
                name: "Top Offending IPs",
                headers: ["5xx Count", "Client IP"],
                rows: [["3", "203.0.113.42"], ["1", "198.51.100.7"]]
              }
            ]
          },
          components: [
            { label: "Status Regex ^5[0-9]{2}$", desc: "Prevents the notorious awk string-vs-number bug where `\"-\" >= 500` evaluates true." },
            { label: "ip_err[$1]++", desc: "In-memory hash map counting 5xx hits per client IP in O(1) time per log line." },
            { label: "sort -k1,1nr | head", desc: "Ranks keys descending numerically and caps display to Top N IPs." }
          ],
          walkthroughSteps: [
            "Validate CLI args (`log_file`, numeric `top_n`) and readability (`-f && -r`).",
            "Run single-pass `awk` to track total hits, 5xx hits, bytes, and per-IP error counts.",
            "Pipe per-IP lines into `sort -k1,1nr | head -n \"$top_n\"` for ranked top offenders.",
            "Emit structured key=value summary safe for Slack/PagerDuty alerts."
          ]
        },
        comparisonTable: {
          title: "Single-Pass `awk` vs Classic `grep | awk | sort | uniq -c`",
          headers: ["Dimension", "Single-Pass awk + sort (Top-N)", "grep | cut | sort | uniq -c"],
          rows: [
            ["File scans needed", "1 pass for totals + IPs + bytes", "Multiple commands if you need rate% too"],
            ["RAM usage", "O(unique IPs) only!", "O(total matching lines) inside `sort`!"],
            ["Malformed `\"-\"` status", "Safe with `^5[0-9][0-9]$`", "Often double-counts non-numeric status"],
            ["10 GB log speed", "Seconds", "Minutes (disk-spilling sort)"]
          ]
        },
        examples: [
          {
            title: "Complete Runnable Script: log_top_ips.sh",
            description: "Validates inputs, parses Nginx Combined Log Format safely in one awk pass, computes 5xx rate, and ranks top IPs.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\n\ndie() { printf 'ERROR: %s\\n' \"$*\" >&2; exit 1; }\n\nmain() {\n  local log_file=\"${1:?Usage: log_top_ips.sh <access.log> [top_n]}\"\n  local top_n=\"${2:-5}\"\n\n  [[ -f \"$log_file\" && -r \"$log_file\" ]] || die \"Unreadable log: $log_file\"\n  [[ $top_n =~ ^[1-9][0-9]*$ ]] || die \"top_n must be positive int: $top_n\"\n\n  local report\n  report=$(awk '\n    { total++ }\n    $9 ~ /^5[0-9][0-9]$/ {\n      err++\n      bytes += ($10 ~ /^[0-9]+$/ ? $10 : 0)\n      ip_cnt[$1]++\n      path_cnt[$7]++\n    }\n    END {\n      rate = (total > 0) ? (err * 100 / total) : 0\n      printf \"SUMMARY total=%d err_5xx=%d rate=%.2f%% err_bytes=%d\\n\", total, err, rate, bytes\n      for (ip in ip_cnt)   printf \"IP\\t%d\\t%s\\n\",   ip_cnt[ip],   ip\n      for (p in path_cnt)  printf \"PATH\\t%d\\t%s\\n\", path_cnt[p],  p\n    }\n  ' \"$log_file\")\n\n  grep '^SUMMARY ' <<< \"$report\"\n  printf '\\n--- Top %s Offending IPs (5xx) ---\\n' \"$top_n\"\n  awk -F'\\t' '$1==\"IP\" { print $2 \"\\t\" $3 }' <<< \"$report\" | sort -k1,1nr | head -n \"$top_n\" || true\n  printf '\\n--- Top %s Failing Paths (5xx) ---\\n' \"$top_n\"\n  awk -F'\\t' '$1==\"PATH\" { print $2 \"\\t\" $3 }' <<< \"$report\" | sort -k1,1nr | head -n \"$top_n\" || true\n}\n\nmain \"$@\"",
            output: "SUMMARY total=6 err_5xx=4 rate=66.67% err_bytes=2304\n\n--- Top 2 Offending IPs (5xx) ---\n3\t203.0.113.42\n1\t198.51.100.7\n\n--- Top 2 Failing Paths (5xx) ---\n3\t/api/pay\n1\t/login"
          }
        ],
        prosCons: {
          advantages: [
            "Aggregates counts, bytes, rates, IPs, and paths in a single linear scan.",
            "Handles malformed `\"-\"` byte/status fields cleanly without corrupting sums.",
            "Memory scales with unique IPs rather than total log lines."
          ],
          disadvantages: [
            "Assumes standard whitespace-separated Combined Log Format (JSON logs should use `jq`).",
            "On ultra-high-cardinality DDoS (millions of spoofed IPs), `ip_cnt` grows large in RAM."
          ],
          useCases: [
            "Live incident response on Nginx/Apache web nodes.",
            "Scheduled hourly Cron digest highlighting 5xx anomalies.",
            "Quick forensic triage identifying scrapers or abusive client IPs."
          ]
        },
        examPoints: [
          "Huge `awk` trap: `\"-\" >= 500` evaluates TRUE in `awk` because ASCII strings compare greater than numbers! Always guard `$9 ~ /^5[0-9][0-9]$/`.",
          "Guard `$10 ~ /^[0-9]+$/` before adding response bytes (Nginx logs `\"-\"` when 0 bytes are sent).",
          "`sort -k1,1nr` sorts column 1 numerically (`n`) in reverse/descending (`r`) order (without `n`, `9` sorts above `10`!).",
          "Note `sort -rn | head -n N` uses `O(unique IPs)` memory here because `awk` pre-aggregated duplicates first.",
          "Always guard `total > 0` before computing percentages in `awk` `END`."
        ],
        quickRevision: [
          {
            id: "shp-scr-log-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the log analyzer check `$9 ~ /^5[0-9][0-9]$/` instead of simply writing `$9 >= 500`?",
            options: [
              "awk cannot compare integers with >=",
              "In awk, non-numeric strings like `\"-\"` compare GREATER than any number, so `\"-\" >= 500` is falsely TRUE!",
              "$9 is always a timestamp",
              ">= only works in BEGIN blocks"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: awk supports `>=` cleanly on numbers.",
              "Correct: awk's type-comparison rule orders all strings above all numbers, so a malformed line with status `\"-\"` wrongly matches `$9 >= 500`!",
              "Incorrect: in Nginx Combined Log Format, `$9` is the HTTP status code.",
              "Incorrect: `>=` is standard in pattern expressions."
            ],
            answer: "In awk, non-numeric strings like `\"-\"` compare GREATER than any number, so `\"-\" >= 500` is falsely TRUE!",
            explanation: "Regex matching `^5[0-9][0-9]$` guarantees `$9` is strictly a 3-digit 5xx HTTP status code."
          },
          {
            id: "shp-scr-log-q2",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens if you sort counts with `sort -k1,1r` (forgetting `-n`) on counts `9`, `12`, `100`?",
            options: ["100, 12, 9", "9, 12, 100", "9, 100, 12", "12, 100, 9"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: numeric descending requires `-nr`, not just `-r`.",
              "Correct: lexicographical reverse compares first digit `'9' > '1'`, and `'12' > '100'` (`'2' > '0'`), yielding `9, 12, 100`!",
              "Incorrect: `'12'` precedes `'100'` in reverse ASCII order.",
              "Incorrect: `'9'` is lexicographically largest."
            ],
            answer: "9, 12, 100",
            explanation: "Always pass `-n` for numeric sorting (`sort -k1,1nr`), otherwise `'9'` outranks `'100'`!"
          },
          {
            id: "shp-scr-log-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `log_top_ips.sh` aggregate per-IP counts in `awk` FIRST before piping to `sort`, rather than running `awk '$9~/^5/{print $1}' | sort | uniq -c | sort -rn`?",
            options: [
              "uniq -c cannot count IPv4 addresses",
              "Pre-aggregating in `awk` shrinks `sort`'s input from millions of raw lines down to just unique IPs, drastically cutting RAM/disk I/O",
              "sort cannot run after awk",
              "uniq -c strips digits from IPs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `uniq -c` counts any adjacent identical strings.",
              "Correct: `sort` over 5 million error lines spills temp files to disk; sorting 2,000 aggregated IP rows runs instantly in RAM.",
              "Incorrect: pipelines between `awk` and `sort` are standard.",
              "Incorrect: `uniq -c` preserves input text intact."
            ],
            answer: "Pre-aggregating in `awk` shrinks `sort`'s input from millions of raw lines down to just unique IPs, drastically cutting RAM/disk I/O",
            explanation: "Always push aggregation before sorting whenever cardinality is smaller than raw row count."
          },
          {
            id: "shp-scr-log-q4",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Just after `logrotate` creates an empty `access.log` (0 bytes), the script runs. Why doesn't `rate = (err * 100 / total)` crash?",
            options: [
              "awk converts divide-by-zero silently to 100%",
              "The ternary guard `(total > 0) ? (err * 100 / total) : 0` skips division when `total == 0`",
              "set -e ignores awk math errors",
              "grep skips empty files before awk runs"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: dividing by zero raises a fatal error in awk.",
              "Correct: checking `total > 0` explicitly returns `0.00%` on empty rotated logs.",
              "Incorrect: `set -e` aborts when `awk` exits non-zero on divide-by-zero.",
              "Incorrect: `awk` runs directly on `$log_file` before `grep`."
            ],
            answer: "The ternary guard `(total > 0) ? (err * 100 / total) : 0` skips division when `total == 0`",
            explanation: "Defensive division guards are essential for monitoring scripts that meet freshly rotated empty files."
          },
          {
            id: "shp-scr-log-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If your web server switches from Nginx Combined Log Format to structured JSON logs, what tool should replace `$9` / `$10` field indexing in `awk`?",
            options: ["cut -d' '", "jq (JSON-aware stream processor)", "sed -n", "expr"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: JSON keys can reorder and contain spaces inside strings, breaking `cut`.",
              "Correct: `jq` parses JSON robustly regardless of key order, whitespace, or escaping.",
              "Incorrect: regex parsing of nested JSON with `sed` is brittle.",
              "Incorrect: `expr` is an integer arithmetic evaluator."
            ],
            answer: "jq (JSON-aware stream processor)",
            explanation: "Use line/field tools (`awk`) for fixed columnar logs and schema-aware parsers (`jq`) for JSON."
          }
        ]
      },
      {
        id: "shp-script-backup",
        title: "Script (b): Automated Compressed Backup with 7-Day Rotation & Checksum",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Safe Backup Automation & Verification",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Backup", "tar", "sha256sum", "Rotation"],
        definition:
          "A cron-ready backup script that archives a target directory with `tar -czf` into a staging temp file, computes and verifies a `SHA-256` checksum (`.sha256`), atomically publishes the archive with `mv`, and prunes backups older than 7 days via `find -mtime +7 -delete` ONLY after the new backup succeeds!",
        whyItExists:
          "Half-written cron backups, silent disk-full errors, and deleting old archives *before* verifying the new archive are the top causes of unrecoverable data loss. Staging, checksumming, atomic publish, and post-success rotation eliminate all three risks.",
        howItWorks:
          "Line-by-Line Architecture:\n1. Strict Header + `umask 077`: Restricts newly created archives and checksums to owner-only (`0600`) so sensitive backups aren't world-readable!\n2. Safe Temp Staging in Dest Dir: `stage_dir=$(mktemp -d \"$dest_dir/.stage.XXXXXX\")` with `trap 'rm -rf -- \"$stage_dir\"' EXIT` ensures atomic `mv` on the same filesystem and zero orphaned partial tarballs if disk fills up.\n3. Portable SHA-256 Checksum Helper: Checks `command -v sha256sum` (Linux) vs `shasum -a 256` (macOS)—and computes the hash using relative basename `( cd \"$stage_dir\" && $hash_cmd \"$archive_name\" > \"$checksum_name\" )` so `$checksum_name` validates cleanly after `mv`!\n4. Archive Integrity Verification: Tests the tarball (`tar -tzf ... >/dev/null`) AND verifies the checksum (`$hash_cmd -c`) BEFORE moving into `$dest_dir`.\n5. Post-Success 7-Day Rotation: Runs `find \"$dest_dir\" -maxdepth 1 -type f -name \"${prefix}_*.tar.gz*\" -mtime +7 -print -delete` ONLY at the very end—so if today's backup fails, the previous 7 days remain completely untouched! Note `-mtime +7` matches files strictly older than `7 * 24` hours (actually >= 8 days old due to `find`'s 24-hour integer truncation!).",
        keyDetails: [
          "Set `umask 077` at the start of backup scripts so archives aren't created world-readable (`0644`).",
          "NEVER prune old backups before the new backup completes AND passes integrity verification!",
          "Compute `.sha256` inside the archive's directory (`basename` only) so `sha256sum -c` works after moving the pair anywhere.",
          "GNU `find -mtime +7` uses integer floor division by 24 hours: `-mtime +7` means strictly > 7 full 24h periods ago (i.e., **>= 8×24h = 192h** old!).",
          "Use `-maxdepth 1 -type f` and a strict `-name` pattern so rotation never recurses into unrelated subdirectories or deletes non-backup files."
        ],
        workedExample: {
          title: "Running Nightly Cron Backup & Detecting Silent Corruption",
          scenario:
            "Nightly cron executes `./backup_rotate.sh /var/app/data /backups/app 7`. An archive from 9 days ago exists inside `/backups/app`.",
          expectedOutcome:
            "Script stages `app_20261226_213000Z.tar.gz` with mode `0600`, verifies `tar -tzf` readability, generates + validates `.sha256`, atomically moves both into `/backups/app`, logs completion, and ONLY then removes the 9-day-old pair."
        },
        visual: {
          title: "Fail-Safe Backup, Verify, Atomic Publish & Rotate Pipeline",
          caption: "Rotation runs strictly AFTER verification + atomic move—a failed run preserves all prior backups.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "b1",
                title: "1. Stage (umask 077)",
                subtitle: "mktemp -d in dest",
                items: ["tar -czf staged.tar.gz", "Same FS as dest"],
                tone: "neutral"
              },
              {
                id: "b2",
                title: "2. Verify & Hash",
                subtitle: "Integrity gate",
                items: ["tar -tzf > /dev/null", "sha256sum + -c verify"],
                tone: "accent"
              },
              {
                id: "b3",
                title: "3. Atomic Publish",
                subtitle: "rename(2) swap",
                items: ["mv archive → dest/", "mv .sha256 → dest/"],
                tone: "success"
              },
              {
                id: "b4",
                title: "4. Rotate (>7d)",
                subtitle: "Post-success only!",
                items: ["find -maxdepth 1 -type f", "-mtime +7 -delete"],
                tone: "warn"
              }
            ],
            links: [
              { from: "b1", to: "b2", label: "exit 0" },
              { from: "b2", to: "b3", label: "verified OK" },
              { from: "b3", to: "b4", label: "published OK" }
            ]
          },
          components: [
            { label: "Stage Dir", desc: "Private temp dir on destination filesystem; deleted by `trap EXIT` if tar fails mid-run." },
            { label: "Verify & Hash", desc: "Proves archive structure is readable and seals SHA-256 digest before publishing." },
            { label: "Post-Success Rotate", desc: "Ensures a week of backup failures never empties the backup directory." }
          ],
          walkthroughSteps: [
            "Validate source/dest dirs and lock file mode via `umask 077`.",
            "Archive source into `.stage.XXXXXX/` using `tar -C \"$parent\" -czf ... \"$base\"` (clean relative paths, no leading `/`).",
            "Test tarball integrity with `tar -tzf`, compute `.sha256` with relative filename, and verify with `-c`.",
            "Atomically `mv` archive + `.sha256` into `$dest_dir`, then prune files matching `-mtime +7`."
          ]
        },
        comparisonTable: {
          title: "Understanding `find -mtime` Time Windows (Classic Exam Trap!)",
          headers: ["Flag", "Mathematical Meaning (days = floor(age_hours / 24))", "Approximate Age"],
          rows: [
            ["-mtime 0", "0 <= age < 24h", "Modified in last 24 hours"],
            ["-mtime -7", "age < 7 × 24h (168h)", "Less than 7 full days old"],
            ["-mtime 7", "7 × 24h <= age < 8 × 24h", "Between 7 and 8 days old"],
            ["-mtime +7", "age >= 8 × 24h (192h)", "Strictly MORE than 7 full days (8+ days!)"]
          ]
        },
        examples: [
          {
            title: "Complete Runnable Script: backup_rotate.sh",
            description: "Creates owner-only gzip tarball, verifies readability and SHA-256, publishes atomically, and rotates backups older than N days.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\numask 077\n\nlog() { printf '%s [%s] %s\\n' \"$(date -u +%FT%TZ)\" \"$1\" \"$2\" >&2; }\ndie() { log \"ERROR\" \"$*\"; exit 1; }\n\nstage_dir=\"\"\ncleanup() { [[ -n \"$stage_dir\" ]] && rm -rf -- \"$stage_dir\" || true; }\ntrap cleanup EXIT\n\nmain() {\n  local src_dir=\"${1:?Usage: backup_rotate.sh <src_dir> <dest_dir> [keep_days]}\"\n  local dest_dir=\"${2:?Usage: backup_rotate.sh <src_dir> <dest_dir> [keep_days]}\"\n  local keep_days=\"${3:-7}\"\n\n  [[ -d \"$src_dir\" ]] || die \"Source dir missing: $src_dir\"\n  [[ $keep_days =~ ^[0-9]+$ ]] || die \"keep_days must be integer\"\n  mkdir -p -- \"$dest_dir\"\n\n  local hash_cmd\n  if command -v sha256sum >/dev/null 2>&1; then\n    hash_cmd=\"sha256sum\"\n  elif command -v shasum >/dev/null 2>&1; then\n    hash_cmd=\"shasum -a 256\"\n  else\n    die \"Neither sha256sum nor shasum found\"\n  fi\n\n  local prefix ts archive sum_file src_parent src_base\n  src_parent=$(dirname -- \"$src_dir\")\n  src_base=$(basename -- \"$src_dir\")\n  prefix=\"$src_base\"\n  ts=$(date -u +%Y%m%d_%H%M%SZ)\n  archive=\"${prefix}_${ts}.tar.gz\"\n  sum_file=\"${archive}.sha256\"\n\n  stage_dir=$(mktemp -d \"$dest_dir/.stage.XXXXXX\")\n\n  log \"INFO\" \"Archiving $src_dir -> $archive\"\n  tar -C \"$src_parent\" -czf \"$stage_dir/$archive\" -- \"$src_base\"\n  tar -tzf \"$stage_dir/$archive\" >/dev/null\n\n  # Compute & verify using relative basename (portable after mv!)\n  ( cd \"$stage_dir\" && IFS=' ' read -r -a h <<< \"$hash_cmd\" && \"${h[@]}\" \"$archive\" > \"$sum_file\" && \"${h[@]}\" -c \"$sum_file\" >/dev/null )\n\n  mv -f -- \"$stage_dir/$archive\" \"$stage_dir/$sum_file\" \"$dest_dir/\"\n  log \"INFO\" \"Verified & published: $dest_dir/$archive\"\n\n  local deleted\n  deleted=$(find \"$dest_dir\" -maxdepth 1 -type f -name \"${prefix}_*.tar.gz*\" -mtime \"+$keep_days\" -print -delete | wc -l)\n  log \"INFO\" \"Rotation complete (keep_days=$keep_days, deleted_files=$deleted)\"\n}\n\nmain \"$@\"",
            output: "2026-12-26T21:30:00Z [INFO] Archiving /var/app/data -> data_20261226_213000Z.tar.gz\n2026-12-26T21:30:01Z [INFO] Verified & published: /backups/app/data_20261226_213000Z.tar.gz\n2026-12-26T21:30:01Z [INFO] Rotation complete (keep_days=7, deleted_files=2)"
          }
        ],
        prosCons: {
          advantages: [
            "Owner-only `umask 077` prevents leaking database dumps/configs to local users.",
            "Checksum + `tar -tzf` verification catches corruption before rotating old archives away.",
            "Works cleanly on both Linux (`sha256sum`) and macOS (`shasum -a 256`)."
          ],
          disadvantages: [
            "Local disk backups do not protect against host loss—sync off-site (S3/R2/remote host) with encryption for real DR.",
            "`tar -tzf` reads the gzip stream headers/directory, not full restore simulation (periodically test real restores!)."
          ],
          useCases: [
            "Nightly Cron snapshots of app configs, small SQLite/PostgreSQL dumps, and `/etc`.",
            "Pre-deployment rollback archives inside CI/CD pipelines."
          ]
        },
        examPoints: [
          "`find -mtime +7` matches files at least **8 days (192 hours)** old because `find` truncates fractional 24h periods!",
          "Always run `umask 077` inside backup scripts touching sensitive data.",
          "Compute checksums with relative filenames (`cd dir && sha256sum file > file.sha256`), otherwise moving the archive breaks `sha256sum -c`!",
          "Use `tar -C \"$parent\" -czf out.tgz \"$base\"` to avoid embedding fragile absolute paths inside the tarball.",
          "Never run `-delete` rotation before the new backup finishes and passes verification."
        ],
        quickRevision: [
          {
            id: "shp-scr-bak-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In POSIX/GNU `find`, a file last modified **7 days and 6 hours ago** (174 hours old) is tested by `find . -mtime +7`. Does it match?",
            options: [
              "Yes — 174 hours > 168 hours",
              "No — `find` divides age by 24h and drops fractions (`floor(174/24) = 7`), which is NOT strictly greater than 7!",
              "Yes — `-mtime +7` includes 7.0 days and up",
              "Depends on timezone DST"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: intuitive guess, yet famously wrong in `find`!",
              "Correct: `find -mtime +N` strips fractional days first: `7` is NOT `> 7`, so only files aged **>= 8×24h (192h)** match `-mtime +7`!",
              "Incorrect: `-mtime 7` matches 7–8 days; `-mtime +7` requires 8+ full days.",
              "Incorrect: mtime is stored as Unix epoch seconds (UTC)."
            ],
            answer: "No — `find` divides age by 24h and drops fractions (`floor(174/24) = 7`), which is NOT strictly greater than 7!",
            explanation: "Classic sysadmin exam question! `-mtime +6` matches files aged 7+ full days (168h+)."
          },
          {
            id: "shp-scr-bak-q2",
            type: "Scenario",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why must `backup_rotate.sh` compute `sha256sum` inside `( cd \"$stage_dir\" && sha256sum \"$archive\" > \"$sum_file\" )` instead of `sha256sum \"$stage_dir/$archive\"`?",
            options: [
              "sha256sum rejects absolute paths",
              "Embedding `.stage.XXXXXX/` inside the `.sha256` file causes `sha256sum -c` to fail after `mv` removes the staging directory!",
              "cd speeds up SHA-256 hashing",
              "Relative paths produce shorter hashes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `sha256sum` accepts absolute paths fine.",
              "Correct: `sha256sum -c` looks up the exact path string stored in the `.sha256` file; storing only the basename keeps verification working after `mv`.",
              "Incorrect: hash throughput is identical.",
              "Incorrect: SHA-256 digests are always 64 hex chars (256 bits)."
            ],
            answer: "Embedding `.stage.XXXXXX/` inside the `.sha256` file causes `sha256sum -c` to fail after `mv` removes the staging directory!",
            explanation: "Wrapping `cd` inside a subshell `( ... )` also guarantees the script's main `$PWD` never shifts."
          },
          {
            id: "shp-scr-bak-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What permissions does `umask 077` give to a newly created `.tar.gz` archive (base mode `0666` for files)?",
            options: ["0777", "0644", "0600 (rw-------)", "0077"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `0777` is world-readable/writable/executable.",
              "Incorrect: `0644` comes from default `umask 022`.",
              "Correct: `0666 & ~0077 = 0600`, granting read/write strictly to the owner.",
              "Incorrect: `umask` masks bits OFF—it is inverted, not applied directly."
            ],
            answer: "0600 (rw-------)",
            explanation: "Always compute `base & ~umask`: files start at `0666`, dirs at `0777` (`0777 & ~0077 = 0700`)."
          },
          {
            id: "shp-scr-bak-q4",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens if an older version of a backup script runs `find -mtime +7 -delete` at the TOP of the script, and the DB credentials expire for 8 straight days?",
            options: [
              "Cron pauses deletion automatically",
              "Every single historical backup gets deleted until the backup directory is completely EMPTY!",
              "tar refuses to run on day 2",
              "Nothing changes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Cron has no knowledge of backup retention safety.",
              "Correct: rotating before verifying the new archive wipes out the last known good backups during a multi-day failure!",
              "Incorrect: `tar` fails cleanly each day while rotation keeps deleting older files.",
              "Incorrect: backups silently vanish!"
            ],
            answer: "Every single historical backup gets deleted until the backup directory is completely EMPTY!",
            explanation: "Always rotate strictly AFTER the new archive is created, verified, and atomically published."
          },
          {
            id: "shp-scr-bak-q5",
            type: "Comparison",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the script pass `-C \"$src_parent\" ... \"$src_base\"` to `tar` instead of `tar -czf out.tgz /var/app/data`?",
            options: [
              "tar cannot read absolute paths",
              "It stores clean relative paths (`data/...`) so restoring later won't overwrite live `/var/app/data` unexpectedly",
              "It enables gzip compression",
              "It skips symlinks automatically"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: GNU tar accepts absolute paths (stripping leading `/` with a warning).",
              "Correct: storing relative paths keeps archives relocatable and lets operators extract safely into a staging directory.",
              "Incorrect: `-z` enables gzip compression.",
              "Incorrect: `-C` only changes tar's working directory."
            ],
            answer: "It stores clean relative paths (`data/...`) so restoring later won't overwrite live `/var/app/data` unexpectedly",
            explanation: "Relative paths inside tarballs (`tar -C`) are a core backup & deployment hygiene best practice."
          }
        ]
      },
      {
        id: "shp-script-watchdog",
        title: "Script (c): Disk, Memory & Service Health Alert Watchdog",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "SRE Host Telemetry & Alerting",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Monitoring", "df", "free", "systemctl"],
        definition:
          "A lightweight Cron/monitoring watchdog that inspects root disk utilization (`df -P`), available memory percentage (`free -m` or `/proc/meminfo`), and critical service liveness (`systemctl is-active` or `pgrep`), emits structured OK/ALERT lines, and returns exit status `0` (healthy) or `2` (alert triggered) for Prometheus/Nagios/Cron mail hooks.",
        whyItExists:
          "Even without heavy agents installed on a jump box or legacy host, a 45-line pure-Bash watchdog catches runaway logs filling `/` (`No space left on device`), slow memory leaks approaching OOM (`137`), and silently crashed daemons (`nginx`, `postgresql`) before users notice.",
        howItWorks:
          "1. POSIX Disk Check (`df -P`): Always pass `-P` (POSIX format)! Without `-P`, long LVM/device names wrap onto TWO lines, shifting column `$5` (percentage) onto the next line and breaking `awk`! `df -P \"$mount\" | awk 'NR==2 { sub(/%/, \"\", $5); print $5 }'` extracts the clean integer.\n2. Available Memory (`free -m` / `/proc/meminfo`): Classic trap: do NOT measure `free` column alone—Linux caches disk pages in `buff/cache` and reclaims them instantly! Always use **`available`** (`MemAvailable` in `/proc/meminfo` or column `$7` in `free -m`, calculated `used_pct = (total - available) * 100 / total`). Falls back cleanly if `/proc/meminfo` is present (avoids locale issues too!).\n3. Service Liveness (`systemctl is-active --quiet`): Checks systemd units cleanly via exit code (`0`=active, non-zero=inactive/failed). Guard with `command -v systemctl` so containers or test laptops report `SKIP` instead of crashing under `set -e`.\n4. Accumulate All Checks (Don't Fail Fast on Check 1!): Track `alerts=0`; run disk, memory, AND every service check so a single alert summarizes ALL simultaneous failures (e.g., disk full + nginx down!), then return `exit 2` if `alerts > 0`.",
        keyDetails: [
          "Always use `df -P` (POSIX portability format) so long device paths never wrap onto two lines and break `awk` field numbers!",
          "Measure **MemAvailable** (`/proc/meminfo` or `free` col 7), NOT raw `MemFree` — Linux caches files in RAM and reclaims them automatically!",
          "Set `LC_ALL=C` inside monitoring scripts so decimal separators and localized headers (`df`/`free`) never break parsing.",
          "Collect ALL alert failures before exiting non-zero (`alerts=$((alerts+1))`) instead of aborting after the first breached check.",
          "Standard Nagios/monitoring exit codes: `0`=OK, `1`=WARNING, `2`=CRITICAL, `3`=UNKNOWN."
        ],
        workedExample: {
          title: "Detecting 91% Full Root Disk & Stopped nginx Daemon in One Run",
          scenario:
            "Thresholds: `DISK_MAX=85%`, `MEM_MAX=90%`, services: `nginx`, `postgresql`. Disk is `91%`, RAM used is `62.4%`, `nginx` is `inactive`, `postgresql` is `active`.",
          expectedOutcome:
            "Watchdog prints `[ALERT] disk /: 91% >= 85%`, `[OK] memory: 62.4% < 90%`, `[ALERT] service nginx: inactive`, `[OK] service postgresql: active`, summarizes `alerts=2`, and exits with status `2` (CRITICAL)."
        },
        visual: {
          title: "Host Health Watchdog Evaluation Flow",
          caption: "Executes every probe independently, accumulates breach count, and returns Nagios-style exit code (0=OK, 2=ALERT).",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Disk Probe (df -P /)",
                statusNote: "91% >= 85% threshold",
                cells: [{ label: "disk /: 91%", highlight: "error" }, { label: "alerts=1", highlight: "warn" }]
              },
              {
                stepTitle: "2. Memory Probe (MemAvailable)",
                statusNote: "62.4% < 90% (ignores reclaimable cache!)",
                cells: [{ label: "mem: 62.4%", highlight: "success" }, { label: "alerts=1", highlight: "warn" }]
              },
              {
                stepTitle: "3. Service Probes (systemctl)",
                statusNote: "nginx inactive, postgresql active",
                cells: [
                  { label: "nginx: DOWN", highlight: "error" },
                  { label: "postgresql: OK", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. Final Exit Verdict",
                statusNote: "Reports ALL failures in one notification",
                cells: [{ label: "alerts=2 → exit 2", highlight: "error" }]
              }
            ]
          },
          components: [
            { label: "df -P", desc: "Guarantees single-line-per-mount output regardless of LVM/UUID device path length." },
            { label: "MemAvailable", desc: "True memory pressure metric accounting for reclaimable Linux page cache." },
            { label: "Alert Counter", desc: "Avoids early exit so operators see every failing subsystem in a single alert." }
          ],
          walkthroughSteps: [
            "Set `LC_ALL=C` and thresholds from CLI/env (`DISK_MAX`, `MEM_MAX`, service list).",
            "Extract integer disk usage from `df -P` column 5 (strip trailing `%`).",
            "Compute true memory pressure from `/proc/meminfo` (`(MemTotal - MemAvailable) / MemTotal`).",
            "Check each service, emit `[OK]`/`[ALERT]`, and exit `2` if `alerts > 0` else `0`."
          ]
        },
        comparisonTable: {
          title: "Monitoring Script Pitfalls & Fixes",
          headers: ["Naive Command", "Failure Mode", "Production Fix"],
          rows: [
            ["df -h / | awk 'NR==2{print $5}'", "Long LVM paths wrap onto 2 lines!", "`df -P /` (1 line per filesystem)"],
            ["free | awk '/Mem/{print $3/$2}'", "Ignores/varies across `free` versions", "Use `/proc/meminfo` (`MemTotal`, `MemAvailable`)"],
            ["(( alerts++ )) under set -e", "Aborts on 1st alert if alerts started at 0!", "`alerts=$(( alerts + 1 ))` or `(( ++alerts ))`"],
            ["exit $alerts", "256 alerts wraps to `0` (OK!)", "Clamp: `(( alerts > 0 )) && exit 2 || exit 0`"]
          ]
        },
        examples: [
          {
            title: "Complete Runnable Script: host_watchdog.sh",
            description: "Locale-safe disk (`df -P`), memory (`/proc/meminfo` with safe fallback), and systemd service health watchdog.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\nexport LC_ALL=C\n\nreadonly DISK_MAX=\"${DISK_MAX:-85}\"\nreadonly MEM_MAX=\"${MEM_MAX:-90}\"\nreadonly MOUNT=\"${MOUNT:-/}\"\n\nalerts=0\ncheck_ok()    { printf '[OK]    %s\\n' \"$1\"; }\ncheck_alert() { printf '[ALERT] %s\\n' \"$1\"; alerts=$(( alerts + 1 )); }\n\ncheck_disk() {\n  local pct\n  pct=$(df -P \"$MOUNT\" | awk 'NR==2 { sub(/%/, \"\", $5); print $5 }')\n  if (( pct >= DISK_MAX )); then\n    check_alert \"disk $MOUNT: ${pct}% >= ${DISK_MAX}%\"\n  else\n    check_ok \"disk $MOUNT: ${pct}% < ${DISK_MAX}%\"\n  fi\n}\n\ncheck_mem() {\n  if [[ -r /proc/meminfo ]]; then\n    local used_pct\n    used_pct=$(awk '\n      /^MemTotal:/     { t=$2 }\n      /^MemAvailable:/ { a=$2 }\n      END { if (t > 0) printf \"%.1f\", (t - a) * 100 / t }\n    ' /proc/meminfo)\n    if awk -v u=\"$used_pct\" -v m=\"$MEM_MAX\" 'BEGIN { exit !(u >= m) }'; then\n      check_alert \"memory: ${used_pct}% >= ${MEM_MAX}%\"\n    else\n      check_ok \"memory: ${used_pct}% < ${MEM_MAX}%\"\n    fi\n  else\n    printf '[SKIP]  memory: /proc/meminfo unavailable\\n'\n  fi\n}\n\ncheck_services() {\n  local svc\n  for svc in \"$@\"; do\n    if command -v systemctl >/dev/null 2>&1; then\n      if systemctl is-active --quiet \"$svc\"; then\n        check_ok \"service $svc: active\"\n      else\n        check_alert \"service $svc: inactive\"\n      fi\n    else\n      printf '[SKIP]  service %s: systemctl unavailable\\n' \"$svc\"\n    fi\n  done\n}\n\nmain() {\n  check_disk\n  check_mem\n  check_services \"$@\"\n  printf 'SUMMARY alerts=%d\\n' \"$alerts\"\n  (( alerts > 0 )) && exit 2 || exit 0\n}\n\nmain \"$@\"",
            output: "[ALERT] disk /: 91% >= 85%\n[OK]    memory: 62.4% < 90%\n[ALERT] service nginx: inactive\n[OK]    service postgresql: active\nSUMMARY alerts=2"
          }
        ],
        prosCons: {
          advantages: [
            "Zero external dependencies—runs identically via Cron, systemd timers, or SSH checks.",
            "`LC_ALL=C` + `df -P` + `/proc/meminfo` make parsing rock-solid across Linux distros.",
            "Reports every breach in one run and emits clean monitoring exit code (`0` vs `2`)."
          ],
          disadvantages: [
            "Point-in-time snapshot only (combine with metrics/Prometheus for historical trend graphs & flap suppression).",
            "Does not test application-layer health (add `curl -fsS --max-time 5 http://localhost/health` for HTTP checks)."
          ],
          useCases: [
            "Lightweight Cron alerts on bastion hosts, DB replicas, and branch servers.",
            "Pre-flight readiness check before running large ETL or migration jobs."
          ]
        },
        examPoints: [
          "Always pass `-P` to `df` in scripts so long LVM device paths don't wrap onto 2 lines and shift column `$5`!",
          "Use `MemAvailable` (NOT `MemFree`) from `/proc/meminfo` to measure real Linux memory pressure.",
          "Inside `check_alert`, write `alerts=$(( alerts + 1 ))` instead of `(( alerts++ ))` (avoids `set -e` crash when `alerts=0`!).",
          "Never do `exit $alerts` directly (256 wraps to `0` = OK!); exit `2` whenever `alerts > 0`.",
          "Export `LC_ALL=C` in parsing scripts to avoid decimal comma / translated header surprises."
        ],
        quickRevision: [
          {
            id: "shp-scr-wd-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why should a disk-alert script run `df -P /` instead of plain `df -h /` before piping into `awk 'NR==2 { print $5 }'`?",
            options: [
              "`df -h` prints disk size in bytes instead of %",
              "Without `-P` (POSIX format), long device paths like `/dev/mapper/vg0-root` wrap onto 2 lines, pushing the percentage column onto line 3!",
              "`-P` enables sudo access",
              "`-h` skips the header row"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-h` prints human-readable units (G/M) and still prints `%`.",
              "Correct: POSIX `-P` guarantees strictly one line per filesystem so `NR==2` and `$5` are always reliable.",
              "Incorrect: `-P` only formats output; it never changes privileges.",
              "Incorrect: both print a header row on line 1."
            ],
            answer: "Without `-P` (POSIX format), long device paths like `/dev/mapper/vg0-root` wrap onto 2 lines, pushing the percentage column onto line 3!",
            explanation: "Always use `df -P` in automated scripts (classic Linux production bug)."
          },
          {
            id: "shp-scr-wd-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `host_watchdog.sh` compute memory usage from `MemAvailable` rather than `MemFree` in `/proc/meminfo`?",
            options: [
              "MemFree excludes kernel memory",
              "Linux aggressively uses spare RAM for disk cache (`buff/cache`) that is instantly reclaimable, so `MemFree` looks falsely low even on healthy servers",
              "MemAvailable includes swap space",
              "MemFree is deprecated in bash"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: the Linux principle is 'unused RAM is wasted RAM'—page cache fills `MemFree`.",
              "Correct: `MemAvailable` estimates how much memory is genuinely free for new processes without swapping, avoiding false-positive alerts.",
              "Incorrect: `MemAvailable` tracks RAM only (swap is separate `SwapFree`).",
              "Incorrect: `/proc/meminfo` still provides `MemFree`."
            ],
            answer: "Linux aggressively uses spare RAM for disk cache (`buff/cache`) that is instantly reclaimable, so `MemFree` looks falsely low even on healthy servers",
            explanation: "Alerting on `MemFree < 10%` pages on-call constantly on perfectly healthy Linux boxes!"
          },
          {
            id: "shp-scr-wd-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the watchdog compare `used_pct` against `MEM_MAX` with `awk 'BEGIN { exit !(u >= m) }'` instead of `(( used_pct >= MEM_MAX ))`?",
            options: [
              "(( )) cannot read readonly variables",
              "`used_pct` is a floating-point string like `62.4`, and Bash `(( ))` only supports integers!",
              "awk runs faster than (( ))",
              "(( )) treats >= as string comparison"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `(( ))` reads readonly integer variables fine.",
              "Correct: `(( 62.4 >= 90 ))` throws an arithmetic syntax error on the decimal point.",
              "Incorrect: builtins are faster than spawning awk, just integer-only.",
              "Incorrect: `(( ))` always does integer comparison."
            ],
            answer: "`used_pct` is a floating-point string like `62.4`, and Bash `(( ))` only supports integers!",
            explanation: "Remember to negate with `!` so awk boolean `1` (true) becomes shell exit status `0` (success)."
          },
          {
            id: "shp-scr-wd-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the effect of `export LC_ALL=C` at the top of a system-parsing shell script?",
            options: [
              "Compiles the script to C",
              "Forces standard POSIX ASCII locale (English headers, `.` decimal separator, byte-wise collation) regardless of user locale",
              "Enables strict error handling",
              "Disables Unicode filenames in Linux"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `LC_ALL=C` is a locale setting, not compilation.",
              "Correct: prevents European comma decimals (`62,4`), localized `df`/`free` headers, and UTF-8 range quirks (`[a-z]`).",
              "Incorrect: strict error handling comes from `set -euo pipefail`.",
              "Incorrect: kernel paths stay unchanged; only sorting/formatting/regex locale changes."
            ],
            answer: "Forces standard POSIX ASCII locale (English headers, `.` decimal separator, byte-wise collation) regardless of user locale",
            explanation: "`LC_ALL=C` also dramatically accelerates `grep`, `sort`, and `awk` scans on large ASCII logs."
          },
          {
            id: "shp-scr-wd-q5",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "When `alerts=2` at the end of `main()`, what does `(( alerts > 0 )) && exit 2 || exit 0` return to Cron?",
            options: ["0", "1", "2", "130"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: `alerts > 0` is true (exit 0), so `&& exit 2` executes and terminates the script immediately before `|| exit 0`.",
              "Incorrect: explicit `exit 2` sets status 2.",
              "Correct: exits with standard monitoring CRITICAL status `2` (and notice `exit 2` runs without failing back to `||`!).",
              "Incorrect: 130 is SIGINT."
            ],
            answer: "2",
            explanation: "This avoids modulo-256 wraparound if `alerts` ever reached 256, and matches Nagios/monitoring conventions."
          }
        ]
      },
      {
        id: "shp-script-csv-rename",
        title: "Script (d): CSV Column Aggregator & Safe Batch File Renamer",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Tabular Analytics & Collision-Safe Renaming",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "CSV", "Batch Rename", "awk"],
        definition:
          "Two everyday production utilities paired together: (1) a single-pass `awk -F,` **CSV Column Aggregator** that strips Windows `\\r` line endings, skips headers, and computes per-department sums, counts, and averages; and (2) a **Safe Batch File Renamer** featuring `--dry-run` default mode, space-safe parameter expansion, and collision checks (`[[ -e \"$new\" ]]`) before calling `mv -n --`!",
        whyItExists:
          "Business exports often arrive as CRLF Windows CSVs with trailing `\\r` bytes that silently corrupt the last column, while sloppy batch renamers (`for f in $(ls); do mv $f ...; done`) permanently overwrite colliding filenames and destroy files containing spaces!",
        howItWorks:
          "1. CSV Aggregator Mechanics: Strips CRLF (`sub(/\\r$/, \"\")`) on every line so the final column never carries hidden `\\r`. Skips header row (`NR == 1 { next }`) and blank lines (`NF == 0 { next }`). Accumulates `sum[dept] += amt; cnt[dept]++` and computes grand totals + per-department average formatted with `printf \"%.2f\"` (explicitly noting `-F,` works on simple unquoted CSVs; use Python `csv` module when cells contain embedded commas!).\n2. Safe Batch File Renamer Mechanics: Uses `shopt -s nullglob` (never iterates literal `*.LOG`), defaults to **dry-run** preview unless `--apply` is explicitly passed, replaces spaces with `_` and lowercases via Bash 4+ parameter expansion (`${base// /_}`, `${clean,,}` — or POSIX `tr` note for macOS Bash 3.2!), skips if `src == dst`, checks `[[ -e \"$dst\" ]]` to prevent silent overwrites, and runs `mv -n -- \"$src\" \"$dst\"` (`-n` = no-clobber + `--` = leading-dash safe!).",
        keyDetails: [
          "Windows CSVs end lines with `\\r\\n`: strip trailing `\\r` in `awk` (`sub(/\\r$/, \"\")`) or the last field breaks numeric comparisons & prints oddly!",
          "`-F,` in `awk` does NOT parse quoted RFC-4180 CSV fields containing commas (`\"Delhi, IN\"`)—switch to Python `csv` or `mlr` for quoted CSVs.",
          "Always default destructive batch-rename scripts to **dry-run** mode and require an explicit `--apply` flag to touch disk.",
          "Check `[[ -e \"$dst\" ]]` AND pass `mv -n -- \"$src\" \"$dst\"` so `Foo File.txt` and `foo_file.txt` never silently clobber each other!",
          "`${var,,}` (lowercase) requires **Bash 4.0+** — macOS ships Bash 3.2 by default (use `tr '[:upper:]' '[:lower:]'` for portability)."
        ],
        workedExample: {
          title: "Aggregating Branch Settlements & Renaming Messy Uploads Safely",
          scenario:
            "CSV rows: `IT,1200.50`, `OPS,800.00`, `IT,799.50` (with CRLF endings). Upload dir holds `Q4 Report.CSV`, `q4_report.csv`, and `Notes 2026.CSV`.",
          expectedOutcome:
            "CSV aggregator prints `IT count=2 sum=2000.00 avg=1000.00`, `OPS count=1 sum=800.00 avg=800.00`, `GRAND_TOTAL count=3 sum=2800.00 avg=933.33`. Safe renamer converts `Notes 2026.CSV -> notes_2026.csv`, detects the collision between `Q4 Report.CSV` and existing `q4_report.csv`, and **SKIPS** overwriting it!"
        },
        visual: {
          title: "CSV Aggregation & Collision-Safe Rename Mapping",
          caption: "Transforming raw CRLF CSV rows into departmental totals, while flagging filename collisions before mv.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Raw Inputs (CSV Rows + Uploaded Files)",
            beforeHeaders: ["Source", "Item", "Value / Target"],
            beforeRows: [
              ["CSV row 2", "IT", "1200.50\\r"],
              ["CSV row 3", "OPS", "800.00\\r"],
              ["CSV row 4", "IT", "799.50\\r"],
              ["File", "Q4 Report.CSV", "→ q4_report.csv (EXISTS!)"],
              ["File", "Notes 2026.CSV", "→ notes_2026.csv (OK)"]
            ],
            afterTitle: "Safe Script Outputs",
            afterTables: [
              {
                name: "CSV Summary (awk)",
                headers: ["Dept", "Count", "Sum", "Avg"],
                rows: [
                  ["IT", "2", "2000.00", "1000.00"],
                  ["OPS", "1", "800.00", "800.00"],
                  ["TOTAL", "3", "2800.00", "933.33"]
                ]
              },
              {
                name: "Batch Rename (--dry-run)",
                headers: ["Action", "Mapping"],
                rows: [
                  ["SKIP (collision)", "Q4 Report.CSV → q4_report.csv"],
                  ["WOULD RENAME", "Notes 2026.CSV → notes_2026.csv"]
                ]
              }
            ]
          },
          components: [
            { label: "sub(/\\r$/, \"\")", desc: "Strips hidden Windows carriage return before numeric parsing." },
            { label: "Nullglob + --", desc: "Prevents phantom literal glob names and safely handles filenames starting with `-`." },
            { label: "Collision Guard", desc: "Skips rename when target path already exists (prevents silent data loss)." }
          ],
          walkthroughSteps: [
            "CSV step strips trailing `\\r`, skips header (`NR==1`), sums amount per department (`sum[$1]+=$2`).",
            "Prints sorted per-dept counts, sums, averages, plus grand total in `END`.",
            "Renamer iterates `\"$dir\"/*` with `nullglob`, normalizing spaces → `_` and lowercasing.",
            "In default `--dry-run`, prints planned actions and flags collisions; only `--apply` calls `mv -n --`."
          ]
        },
        comparisonTable: {
          title: "Safe CSV & Rename Practices vs Anti-Patterns",
          headers: ["Task", "Unsafe Anti-Pattern", "Safe Production Pattern"],
          rows: [
            ["Windows CSV lines", "Ignore `\\r` endings", "`sub(/\\r$/, \"\")` at top of awk block"],
            ["Quoted CSV cells", "Blind `awk -F,`", "Use Python `csv` / `mlr` for RFC-4180 quotes"],
            ["Iterate filenames", "`for f in $(ls *.CSV)`", "`shopt -s nullglob; for f in \"$dir\"/*`"],
            ["Prevent overwrite", "`mv \"$a\" \"$b\"`", "`[[ -e \"$b\" ]] && skip` + `mv -n -- \"$a\" \"$b\"`"],
            ["Lowercase name", "Assume Bash 4 `${x,,}` on macOS", "Check Bash version or pipe to `tr '[:upper:]' '[:lower:]'`"]
          ]
        },
        examples: [
          {
            title: "Complete Runnable Script: csv_agg_and_rename.sh",
            description: "Subcommand `agg` aggregates a simple CSV by department; subcommand `rename` safely previews/applies lowercase underscore renames.",
            language: "bash",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\n\ndie() { printf 'ERROR: %s\\n' \"$*\" >&2; exit 1; }\n\ncmd_agg() {\n  local csv=\"${1:?Usage: agg <file.csv>}\"\n  [[ -f \"$csv\" && -r \"$csv\" ]] || die \"Unreadable CSV: $csv\"\n  awk -F',' '\n    { sub(/\\r$/, \"\") }\n    NR == 1 || NF == 0 { next }\n    {\n      dept = $1; amt = $2 + 0\n      sum[dept] += amt; cnt[dept]++\n      grand_sum += amt; grand_cnt++\n    }\n    END {\n      for (d in sum)\n        printf \"%s\\tcount=%d\\tsum=%.2f\\tavg=%.2f\\n\", d, cnt[d], sum[d], sum[d]/cnt[d]\n      if (grand_cnt > 0)\n        printf \"GRAND_TOTAL\\tcount=%d\\tsum=%.2f\\tavg=%.2f\\n\", grand_cnt, grand_sum, grand_sum/grand_cnt\n    }\n  ' \"$csv\" | sort\n}\n\ncmd_rename() {\n  local dir=\"${1:?Usage: rename <dir> [--apply]}\"\n  local mode=\"${2:---dry-run}\"\n  [[ -d \"$dir\" ]] || die \"Missing dir: $dir\"\n\n  shopt -s nullglob\n  local src base lower dst\n  for src in \"$dir\"/*; do\n    [[ -f \"$src\" ]] || continue\n    base=$(basename -- \"$src\")\n    # Portable lowercase (works on Bash 3.2 macOS AND Bash 5 Linux!)\n    lower=$(printf '%s' \"${base// /_}\" | tr '[:upper:]' '[:lower:]')\n    dst=\"$dir/$lower\"\n\n    [[ \"$src\" == \"$dst\" ]] && continue\n    if [[ -e \"$dst\" ]]; then\n      printf 'SKIP (collision): %s -> %s\\n' \"$base\" \"$lower\"\n      continue\n    fi\n    if [[ \"$mode\" == \"--apply\" ]]; then\n      mv -n -- \"$src\" \"$dst\"\n      printf 'RENAMED: %s -> %s\\n' \"$base\" \"$lower\"\n    else\n      printf 'DRY-RUN: %s -> %s\\n' \"$base\" \"$lower\"\n    fi\n  done\n}\n\nmain() {\n  local sub=\"${1:?Usage: csv_agg_and_rename.sh <agg|rename> ...}\"\n  shift\n  case \"$sub\" in\n    agg)    cmd_agg \"$@\" ;;\n    rename) cmd_rename \"$@\" ;;\n    *)      die \"Unknown subcommand: $sub\" ;;\n  esac\n}\n\nmain \"$@\"",
            output: "GRAND_TOTAL\tcount=3\tsum=2800.00\tavg=933.33\nIT\tcount=2\tsum=2000.00\tavg=1000.00\nOPS\tcount=1\tsum=800.00\tavg=800.00\nSKIP (collision): Q4 Report.CSV -> q4_report.csv\nDRY-RUN: Notes 2026.CSV -> notes_2026.csv"
          }
        ],
        prosCons: {
          advantages: [
            "Handles Windows CRLF line endings cleanly inside `awk` without pre-running `dos2unix`.",
            "Safe dry-run default + collision detection + `mv -n --` prevents accidental overwrites.",
            "Portable across macOS Bash 3.2 and Linux Bash 5 (uses `tr` instead of Bash-4-only `${var,,}`)."
          ],
          disadvantages: [
            "`awk -F,` does not handle quoted RFC-4180 CSV commas inside strings (e.g., `\"1,200.50\"` or `\"Smith, Jane\"`).",
            "On case-insensitive filesystems (default macOS APFS), `Q4.CSV` and `q4.csv` point to the same file (`[[ -e \"$dst\" ]]` catches it, so case-only renames need a 2-step temp rename!)."
          ],
          useCases: [
            "Quick daily settlement/report aggregation over simple server CSV exports.",
            "Normalizing messy user-uploaded filenames before ingesting into S3/ETL pipelines."
          ]
        },
        examPoints: [
          "Windows CSVs carry trailing `\\r` (CR); strip with `sub(/\\r$/, \"\")` in `awk` before arithmetic/string checks.",
          "`awk -F,` breaks on RFC-4180 quoted fields containing commas (`\"a,b\",10` splits into 3 columns!).",
          "`${var,,}` lowercase syntax requires Bash 4.0+; `tr '[:upper:]' '[:lower:]'` works on POSIX/macOS Bash 3.2 too.",
          "`mv -n -- \"$src\" \"$dst\"` prevents overwriting existing destinations AND protects leading-dash filenames.",
          "In `${base// /_}`, double slash `//` replaces ALL spaces; single slash `/` replaces ONLY the FIRST space!"
        ],
        quickRevision: [
          {
            id: "shp-scr-csv-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `name=\"a b c.txt\"`, what is the difference between `${name/ /_}` and `${name// /_}` in Bash?",
            options: [
              "Both produce `a_b_c.txt`",
              "`${name/ /_}` produces `a_b c.txt` (first space only); `${name// /_}` produces `a_b_c.txt` (ALL spaces)",
              "`${name// /_}` removes spaces completely",
              "`${name/ /_}` throws a syntax error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: single `/` only substitutes the first match.",
              "Correct: `/` replaces the first occurrence; `//` replaces every occurrence across the entire string.",
              "Incorrect: replacement after the second `/` is `_`, not empty.",
              "Incorrect: both are standard Bash parameter substitutions."
            ],
            answer: "`${name/ /_}` produces `a_b c.txt` (first space only); `${name// /_}` produces `a_b_c.txt` (ALL spaces)",
            explanation: "Forgetting the second slash in `${var//old/new}` is a very common shell scripting bug."
          },
          {
            id: "shp-scr-csv-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does `cmd_agg` run `sub(/\\r$/, \"\")` at the top of the `awk` script before processing CSV columns?",
            options: [
              "To delete commas inside numbers",
              "To strip Windows CRLF trailing carriage-return bytes (`\\r`) so the final column isn't corrupted",
              "To remove blank lines",
              "To convert tabs to spaces"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `sub(/\\r$/, \"\")` touches only trailing CR (`0x0D`).",
              "Correct: Excel/Windows CSVs end lines with `\\r\\n`; Unix `awk` splits only on `\\n`, leaving invisible `\\r` glued onto the last field!",
              "Incorrect: `NF == 0 { next }` skips blank lines.",
              "Incorrect: tabs are `\\t`, not `\\r`."
            ],
            answer: "To strip Windows CRLF trailing carriage-return bytes (`\\r`) so the final column isn't corrupted",
            explanation: "Invisible `\\r` causes bizarre terminal overwrites and failed string equality (`\"IT\\r\" != \"IT\"`)!"
          },
          {
            id: "shp-scr-csv-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A CSV file contains the line: `\"Mumbai, West\",1500.00`. What does `awk -F',' '{ print $2 }'` print?",
            options: ["1500.00", " West\"", "Mumbai", "Syntax error"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `awk -F,` does not recognize double-quoted CSV fields, so the comma inside `\"Mumbai, West\"` splits `$1` and `$2`!",
              "Correct: `$1` becomes `\"Mumbai`, `$2` becomes ` West\"`, and `$3` becomes `1500.00`!",
              "Incorrect: `Mumbai` (with leading quote) is `$1`.",
              "Incorrect: awk simply splits on every comma without error."
            ],
            answer: " West\"",
            explanation: "Use Python's `csv` module, `mlr` (Miller), or `gawk --csv` (gawk 5.3+) when CSVs contain quoted embedded commas."
          },
          {
            id: "shp-scr-csv-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why did `cmd_rename` use `tr '[:upper:]' '[:lower:]'` instead of `${var,,}`?",
            options: [
              "tr works faster on every single file",
              "`${var,,}` was added in Bash 4.0 and fails with `bad substitution` on default macOS Bash 3.2, whereas `tr` is POSIX-portable!",
              "`${var,,}` uppercases instead of lowercasing",
              "`${var,,}` modifies files on disk"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: builtin `${var,,}` is faster in Bash 4+ because it avoids spawning a subprocess.",
              "Correct: portability to macOS default Bash 3.2 (GPLv2 freeze) requires `tr` instead of `${var,,}` / `${var^^}`.",
              "Incorrect: `${var^^}` uppercases; `${var,,}` lowercases.",
              "Incorrect: parameter expansion only transforms strings in memory."
            ],
            answer: "`${var,,}` was added in Bash 4.0 and fails with `bad substitution` on default macOS Bash 3.2, whereas `tr` is POSIX-portable!",
            explanation: "Other Bash 4+ features missing on macOS 3.2: associative arrays (`declare -A`), `mapfile`/`readarray`, and `|&`."
          },
          {
            id: "shp-scr-csv-q5",
            type: "Conceptual",
            difficulty: "Beginner",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What do the flags `-n` and `--` accomplish together in `mv -n -- \"$src\" \"$dst\"`?",
            options: [
              "`-n` outputs line numbers; `--` appends files",
              "`-n` refuses to overwrite an existing destination file (no-clobber); `--` stops option parsing so leading-dash filenames are treated safely as operands",
              "`-n` runs a dry-run; `--` runs recursively",
              "`-n` skips symlinks; `--` overwrites directories"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: those are unrelated flags from other tools.",
              "Correct: defense in depth—even if a collision race occurs after the `[[ -e \"$dst\" ]]` check, `-n` blocks silent overwrite, and `--` prevents `-file` from being read as flags.",
              "Incorrect: `mv` has no native dry-run flag (`-n` means no-clobber!).",
              "Incorrect: `mv` does not have `-n` for symlinks."
            ],
            answer: "`-n` refuses to overwrite an existing destination file (no-clobber); `--` stops option parsing so leading-dash filenames are treated safely as operands",
            explanation: "Combine dry-run default + `[[ -e \"$dst\" ]]` + `mv -n --` whenever batch-renaming user files."
          }
        ]
      }
    ]
  }
];
