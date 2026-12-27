import { CoreCSTopic } from "@/types/core-cs";

export const SHELL_PART1_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Shell Foundations, Variables & I/O
  // TOPIC 1: Shell Fundamentals & Essential UNIX Commands
  // ============================================================================
  {
    id: "shp-t-fundamentals",
    title: "1. Shell Fundamentals & Essential UNIX Commands",
    moduleId: "shp-mod-core",
    moduleTitle: "Module 1 · Shell Foundations, Variables & I/O",
    summary:
      "How the UNIX shell parses and executes scripts via POSIX standards, the #! shebang, chmod +x vs explicit interpreter invocation, interactive vs non-interactive modes, and the 16 essential UNIX commands prescribed in the SEBI IT syllabus.",
    concepts: [
      {
        id: "shp-fundamentals",
        title: "Shell Fundamentals & Essential UNIX Commands",
        difficulty: "Beginner",
        estimatedReadMins: 14,
        subtopic: "Foundations & UNIX CLI",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "UNIX Commands", "POSIX", "Shebang"],
        definition:
          "A **shell** is a command-line interpreter and scripting language that sits between the user and the operating system kernel. It reads text commands, expands variables/globs, wires up I/O streams, invokes kernel syscalls (`fork`, `execve`, `wait`), and chains small single-purpose **UNIX utilities** (`cut`, `sort`, `uniq`, `tr`, `wc`, `diff`, etc.) into powerful automation pipelines.",
        whyItExists:
          "Writing a compiled C or Java program for routine administration—rotating logs, deduplicating trade records, validating configs, or launching scheduled jobs—is slow and verbose. The UNIX philosophy (*do one thing well, pass plain-text streams between tools*) lets engineers compose reliable, auditable scripts in seconds using standardized POSIX semantics.",
        howItWorks:
          "### 1. Execution Lifecycle & The Shebang (`#!`)\n1. **Shebang Parsing**: When you run `./deploy.sh`, the shell calls `execve()`. The OS kernel reads the first two magic bytes `#!` (`0x23 0x21`) and executes the named interpreter, passing the script path as an argument (e.g., `#!/usr/bin/env bash` runs `/usr/bin/env bash ./deploy.sh`). It **must** be line 1, column 1—even a leading blank line or UTF-8 BOM breaks it.\n2. **`#!/bin/bash` vs `#!/usr/bin/env bash`**: Hardcoding `/bin/bash` fails on systems where Bash lives in `/usr/local/bin/bash` (BSD/macOS Homebrew). `#!/usr/bin/env bash` searches `$PATH` dynamically and is preferred for portability.\n3. **`chmod +x` + `./script.sh` vs `bash script.sh` vs `source script.sh`**:\n   - `./script.sh`: Requires the execute bit (`chmod +x` or `chmod 755`), honors the `#!` shebang, and runs in a **child subshell** (variable/cwd changes vanish when it exits).\n   - `bash script.sh`: Only needs **read** (`r`) permission, **ignores** the `#!` line, forces Bash execution, and still runs in a child subshell.\n   - `source script.sh` or `. script.sh`: Runs directly inside the **current shell** (no fork); variables, functions, and `cd` persist, and `exit` closes your terminal session!\n4. **Why `./` Is Required**: For security, the current directory `.` is normally excluded from `$PATH`. Running `script.sh` without `./` fails with `command not found`.\n\n### 2. POSIX & Shell Execution Modes\n- **POSIX** (*Portable Operating System Interface*, IEEE Std 1003.1) defines a standardized command language, utility flags, and exit codes so scripts run uniformly across Linux, BSD, Solaris, and macOS.\n- **Interactive vs Non-Interactive**: An interactive shell prints prompts (`$PS1`), loads `~/.bashrc`, enables job control and history, and runs attached to a TTY. A non-interactive shell runs scripts without prompts, ignores aliases by default in Bash, and exits on syntax errors.\n- **Login vs Non-Login**: Login shells (SSH, console login, `bash -l`) read `/etc/profile` and then the **first** of `~/.bash_profile`, `~/.bash_login`, or `~/.profile`. Non-login interactive shells (opening a new terminal tab) read `~/.bashrc`.\n\n### 3. Essential UNIX Commands (SEBI Core Toolkit)\n- **Viewing & Counting**: `echo` (prints text + newline), `cat` (concatenates/displays files), `head -n N` (first N lines, default 10), `tail -n N` (last N lines; `-f` follows live logs), `wc` (`-l` lines, `-w` words, `-c` bytes, `-m` characters).\n- **Column & Stream Manipulation**: `cut -d, -f1,3` (slices bytes/chars/delimited fields), `sort` (`-n` numeric, `-r` reverse, `-k2,2` key, `-t,` delimiter, `-u` unique), `uniq` (collapses **adjacent** duplicate lines only—always `sort` first!; `-c` count, `-d` duplicates only, `-u` non-repeated only), `tr` (translates/deletes characters from **stdin only**, e.g. `tr 'a-z' 'A-Z'`, `tr -d`, `tr -s`), `paste` (merges files side-by-side horizontally with TAB or `-d` delimiter).\n- **Comparison**: `diff` (line-by-line text differences; `-u` unified patch format; exits `0` identical, `1` different, `2` error), `cmp` (byte-by-byte comparison; works on binary files; prints first differing byte & line), `comm` (compares **two sorted files** into 3 columns: unique-to-1, unique-to-2, common; `-12` prints common lines only).\n- **Discovery & Help**: `man` (system manual pages: section 1 = user commands, 2 = syscalls, 3 = C library, 5 = file formats, 8 = admin), `which` (searches `$PATH` for external executables only—misses builtins/aliases), `type` (Bash builtin—identifies alias, keyword, function, builtin, or hashed disk path!).\n\n### 4. Common Beginner Mistakes\n- Running `uniq` on unsorted data (non-adjacent duplicates survive).\n- Passing a filename directly to `tr` (`tr 'a' 'b' file.txt` fails—`tr` only reads stdin via `< file.txt` or a pipe).\n- Using `cmp` expecting a line-by-line patch, or running `comm` on unsorted files.\n- Saving scripts with Windows CRLF (`\\r\\n`) line endings, causing `/bin/bash^M: bad interpreter`.",
        keyDetails: [
          "**Shebang Magic**: `#!` must be the very first two bytes of line 1; whitespace before `#!` causes the kernel to fall back to `/bin/sh` or fail.",
          "**Subshell vs Current Shell**: `./script.sh` and `bash script.sh` spawn a child process (cannot modify parent's variables or working directory); `source script.sh` (`. script.sh`) modifies the current shell.",
          "**`chmod` Rule for Interpreters**: Executing `./script.sh` needs `r+x` permissions (kernel reads script for interpreter), while `bash script.sh` needs only `r` permission.",
          "**`uniq` Invariant**: `uniq` compares only *adjacent* identical lines—always pipe `sort | uniq -c` (or use `sort -u` for deduplication without counts).",
          "**`tr` Accepts Stdin Only**: `tr` never takes a filename argument; redirect stdin (`tr -d '\\r' < in.txt`) or pipe into it.",
          "**`comm` Requires Pre-Sorted Input**: Columns are (1) only in file1, (2) only in file2, (3) in both; suppress columns with flags (`comm -12` = intersection, `comm -23` = set difference A − B).",
          "**`type` Beats `which`**: `which` only searches `$PATH` for external binaries and can miss shell builtins (`cd`, `test`, `echo`), keywords (`if`), functions, and aliases—`type` (and `command -v`) shows what the shell will actually run.",
          "**Exit Codes of `diff`/`cmp`**: `0` = identical, `1` = differences found, `2` = trouble/error (e.g. missing file)."
        ],
        workedExample: {
          title: "SEBI Daily Trade Log Audit with UNIX Text Filters",
          scenario:
            "Given `trades.csv` containing lines `NSE,INFY,120`, `BSE,TCS,80`, `NSE,INFY,120`, `NSE,RELIANCE,50`, count how many times each exchange appears, sorted from highest to lowest frequency, without writing a single loop.",
          expectedOutcome:
            "Run `cut -d, -f1 trades.csv | sort | uniq -c | sort -nr`. Step 1 (`cut`) yields `NSE, BSE, NSE, NSE`. Step 2 (`sort`) groups them as `BSE, NSE, NSE, NSE`. Step 3 (`uniq -c`) outputs `1 BSE` and `3 NSE`. Step 4 (`sort -nr`) ranks numerically descending: `3 NSE` then `1 BSE`."
        },
        visual: {
          title: "Script Execution & Shebang Dispatch Pipeline",
          caption: "Comparing ./script.sh (kernel reads #! and forks child), bash script.sh (ignores #!), and source script.sh (no fork).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "invoke",
                title: "1. Invocation",
                subtitle: "User / Cron Command",
                items: [
                  "./audit.sh  (needs +x)",
                  "bash audit.sh (ignores #!)",
                  "source audit.sh (no fork)"
                ],
                tone: "accent"
              },
              {
                id: "kernel",
                title: "2. Kernel execve()",
                subtitle: "Magic Bytes 0x23 0x21",
                items: [
                  "Reads line 1: #!/usr/bin/env bash",
                  "Checks +x & +r bits",
                  "Rejects CRLF ^M endings"
                ],
                tone: "warn"
              },
              {
                id: "interp",
                title: "3. Shell Process",
                subtitle: "Non-Interactive Child",
                items: [
                  "Parses tokens & expansions",
                  "Sets up FD 0/1/2 pipes",
                  "Returns exit code (0–255)"
                ],
                tone: "neutral"
              },
              {
                id: "unix",
                title: "4. UNIX Utilities",
                subtitle: "Stream Filters",
                items: [
                  "cut · sort · uniq · tr",
                  "head · tail · wc · paste",
                  "diff · cmp · comm"
                ],
                tone: "success"
              }
            ],
            links: [
              { from: "invoke", to: "kernel", label: "fork()" },
              { from: "kernel", to: "interp", label: "execve" },
              { from: "interp", to: "unix", label: "pipe |" }
            ]
          },
          components: [
            { label: "Invocation Mode", desc: "`./script.sh` triggers `#!`, `bash script.sh` overrides `#!`, and `source` runs inside the caller's PID." },
            { label: "Kernel execve()", desc: "Reads the `#!` header line directly—scripts are not executed by magic extensions like `.sh`." },
            { label: "Shell Process", desc: "Interprets commands line-by-line, expands variables, and tracks `$?` exit status." },
            { label: "UNIX Pipeline", desc: "Connects stdout of one filter to stdin of the next concurrently via kernel pipe buffers." }
          ],
          walkthroughSteps: [
            "User executes `./audit.sh`; shell calls `fork()` to clone a child process.",
            "Child calls `execve(\"./audit.sh\")`; kernel sees `#!` bytes and resolves the interpreter path.",
            "The interpreter starts in non-interactive mode (no prompt, aliases disabled by default).",
            "Each piped UNIX command runs concurrently, streaming stdout → stdin until EOF."
          ]
        },
        extraVisuals: [
          {
            title: "UNIX Text Pipeline Transformation: cut → sort → uniq -c → sort -nr",
            caption: "Each single-purpose tool transforms the plain-text table flowing through standard pipes.",
            spec: {
              kind: "table-transform",
              beforeTitle: "Input: trades.csv (Unsorted)",
              beforeHeaders: ["Exchange", "Symbol", "Qty"],
              beforeRows: [
                ["NSE", "INFY", "120"],
                ["BSE", "TCS", "80"],
                ["NSE", "INFY", "120"],
                ["NSE", "RELIANCE", "50"]
              ],
              afterTitle: "Intermediate & Final Pipeline Outputs",
              afterTables: [
                {
                  name: "After cut -d, -f1 | sort",
                  headers: ["Line", "Exchange"],
                  rows: [
                    ["1", "BSE"],
                    ["2", "NSE"],
                    ["3", "NSE"],
                    ["4", "NSE"]
                  ]
                },
                {
                  name: "After uniq -c | sort -nr",
                  headers: ["Count", "Exchange"],
                  rows: [
                    ["3", "NSE"],
                    ["1", "BSE"]
                  ]
                }
              ]
            },
            components: [
              { label: "cut -d, -f1", desc: "Extracts column 1 using comma delimiter." },
              { label: "sort", desc: "Brings duplicate keys adjacent so `uniq` can collapse them." },
              { label: "uniq -c", desc: "Merges consecutive matches and prefixes occurrence counts." },
              { label: "sort -nr", desc: "Sorts numerically (`-n`) in descending order (`-r`)." }
            ],
            walkthroughSteps: [
              "Raw CSV contains unsorted exchange names mixed with symbols and quantities.",
              "`cut -d, -f1` discards columns 2 and 3, keeping only Exchange.",
              "`sort` places `BSE` before the three adjacent `NSE` lines.",
              "`uniq -c` outputs `1 BSE` and `3 NSE`; `sort -nr` puts `3 NSE` on top."
            ]
          }
        ],
        comparisonTable: {
          title: "Essential UNIX Commands & Script Execution Quick Reference",
          headers: ["Command / Mode", "Category", "Key Flags / Behavior", "Classic Exam Trap"],
          rows: [
            ["./script.sh", "Execution", "Needs +x; honors #! shebang; runs in child subshell", "Fails without ./ or with CRLF line endings"],
            ["bash script.sh", "Execution", "Needs +r only; ignores #! shebang; child subshell", "Runs under Bash even if line 1 is #!/bin/sh"],
            ["source / . script.sh", "Execution", "Runs in current shell; exports/cd persist", "Calling `exit` inside closes the parent terminal!"],
            ["echo / cat", "Output / View", "cat concatenates files; `cat -n` numbers lines", "`cat file | grep x` is a redundant Useless Use of Cat"],
            ["head / tail", "Slice", "`head -n 5`, `tail -n 5`, `tail -f` live follow", "`tail -n +2` skips header line (starts at line 2)"],
            ["wc", "Count", "`-l` lines, `-w` words, `-c` bytes, `-m` chars", "Lines without trailing newline aren't counted by `-l`"],
            ["cut", "Extract", "`-d,` delimiter, `-f1,3` fields, `-c1-4` chars", "Cannot reorder fields (`-f3,1` still prints 1 then 3)"],
            ["sort / uniq", "Order / Dedup", "`sort -n -r -t, -k2,2`; `uniq -c -d -u`", "`uniq` misses non-adjacent duplicates if unsorted"],
            ["tr", "Translate", "`tr 'a-z' 'A-Z'`, `-d` delete, `-s` squeeze", "Only reads stdin—never accepts a filename argument"],
            ["paste", "Merge", "Joins lines horizontally; `-s` serial, `-d,` delim", "Default delimiter is TAB, not space"],
            ["diff / cmp / comm", "Compare", "diff=text lines, cmp=bytes/binary, comm=sorted sets", "`comm` fails on unsorted files; `diff` exit 1 = changed"],
            ["man / which / type", "Help / Lookup", "man sections 1–8; type inspects builtins/aliases", "`which` misses builtins like `cd`, `echo`, and aliases"]
          ]
        },
        examples: [
          {
            title: "Shebang, Process Isolation & Command Introspection (which vs type)",
            description:
              "Line-by-line: (1) `#!/usr/bin/env bash` selects Bash via `$PATH`. (2) `which cd` vs `type cd` contrasts `$PATH` lookup with true shell resolution. (3) `bash -c` runs a subshell where `cd /tmp` does not alter the parent's `pwd`. (4) `man` section 1 describes user commands, section 5 describes file formats.",
            language: "bash",
            code: `#!/usr/bin/env bash
# Line 1: portable shebang resolved via PATH

# Inspect how the shell classifies commands
type -t echo        # builtin
type -t if          # keyword
type -t ls          # file (or alias in interactive shell)
type cd             # shell builtin
which echo          # external /bin/echo (misses shell builtin precedence!)

# Prove subshell isolation vs current shell
parent_dir="/opt/sebi"
( cd /tmp && echo "Child PWD: $(pwd)" )   # subshell changes cwd temporarily
echo "Parent still at: $parent_dir"

# Execution permission check example
printf '#!/usr/bin/env bash\\necho "Hi from script"\\n' > /tmp/hi.sh
bash /tmp/hi.sh     # works with read-only (644) permission
chmod +x /tmp/hi.sh
/tmp/hi.sh          # now works directly via kernel #! dispatch`,
            output: `builtin
keyword
file
cd is a shell builtin
/bin/echo
Child PWD: /tmp
Parent still at: /opt/sebi
Hi from script
Hi from script`
          },
          {
            title: "SEBI UNIX Filter Pipeline: cut, sort, uniq, tr, paste, wc, diff, cmp, comm",
            description:
              "Demonstrates all prescribed basic UNIX commands on realistic CSV and ledger snapshots using process substitution `<(...)` so the entire snippet runs cleanly as one script without stray files. (Note: GNU `cmp` on Linux prints `byte 2, line 1`; BSD/macOS `cmp` prints `char 2, line 1`.)",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. cut + sort + uniq -c (must sort before uniq!)
printf "C,30\\nA,20\\nB,10\\nA,20\\n" | cut -d, -f1 | sort | uniq -c | tr -s ' ' | sed 's/^ //'

# 2. tr (reads stdin only): uppercase and strip spaces
echo "SEBI Grade A" | tr 'a-z' 'A-Z' | tr -d ' '

# 3. head / tail (+2 skips CSV header!)
printf "sym,px\\nINFY,1500\\nTCS,3900\\nSBI,820\\n" | tail -n +2 | head -n 2

# 4. wc: lines, words, bytes
printf "one two\\nthree\\n" | wc -l -w -c | tr -s ' ' | sed 's/^ //'

# 5. paste: join two vertical lists into tab-separated columns
paste <(printf "NSE\\nBSE\\n") <(printf "100\\n200\\n")

# 6. comm -12: lines common to two SORTED files (suppress col 1 & 2)
comm -12 <(printf "a\\nb\\nc\\n") <(printf "b\\nc\\nd\\n")

# 7. cmp (byte-level) and diff -u (line-level) exit status = 1 when different
cmp <(printf "hello\\n") <(printf "hxllo\\n"); echo "cmp exit=$?"`,
            output: `2 A
1 B
1 C
SEBIGRADEA
INFY,1500
TCS,3900
2 3 14
NSE	100
BSE	200
b
c
/dev/fd/63 /dev/fd/62 differ: byte 2, line 1
cmp exit=1`
          }
        ],
        prosCons: {
          advantages: [
            "Zero compilation step; scripts run immediately on any POSIX-compliant UNIX/Linux host.",
            "Composable text-stream tools (`cut`, `sort`, `uniq`, `tr`, `diff`) handle gigabytes efficiently with tiny memory.",
            "Built-in OS integration for cron jobs, CI/CD pipelines, containers, and server bootstrapping."
          ],
          disadvantages: [
            "File extensions (`.sh`) carry no execution meaning—forgetting `chmod +x` or breaking `#!` prevents execution.",
            "Unoptimized scripts fork thousands of external processes per loop iteration, slowing down CPU-heavy logic.",
            "Subtle portability differences exist between GNU coreutils (Linux) and BSD utilities (macOS) for flags like `sed -i`."
          ],
          useCases: [
            "Log rotation, CSV preprocessing, deployment wrappers, and cron-driven audit reports.",
            "Comparing config snapshots (`diff -u`), binary artifacts (`cmp`), and sorted symbol allowlists (`comm`).",
            "Quick data inspection and ad-hoc incident triage directly over SSH."
          ]
        },
        examPoints: [
          "**`chmod +x`** + `./script.sh` obeys `#!`; **`bash script.sh`** ignores `#!` and only needs read permission; **`source script.sh`** (`. script.sh`) runs in the *current* shell (no child process).",
          "**`uniq`** removes only *adjacent* duplicates—always sort first (`sort | uniq -c`). **`sort -u`** removes duplicates directly without counts.",
          "**`tr`** operates only on stdin (never takes a filename); **`cut -f3,1`** always outputs fields in ascending order (`1` then `3`).",
          "**`diff`** compares text line-by-line, **`cmp`** compares files byte-by-byte (binary-safe), and **`comm`** compares two *pre-sorted* files in 3 columns (`-12` = common only).",
          "**`type`** is a Bash builtin identifying aliases, keywords, functions, builtins, and executables; **`which`** searches only `$PATH` for external files.",
          "Exit status of `diff` and `cmp`: **`0`** = identical, **`1`** = differ, **`2`** = error."
        ],
        relatedConceptIds: ["shp-types", "shp-variables", "shp-io"],
        quickRevision: [
          {
            id: "shp-fundamentals-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            subtopic: "UNIX Filters",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of running the pipeline below?",
            codeSnippet: {
              language: "bash",
              code: `printf "b\\na\\nb\\nc\\na\\n" | uniq -c | wc -l | tr -d ' '`
            },
            options: ["3", "5", "4", "1"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `3` would only be produced if `sort` ran before `uniq -c` (`a`, `b`, `c`).",
              "Correct: Because the input is unsorted, NO two adjacent lines match! `uniq -c` emits all 5 lines separately (`1 b`, `1 a`, `1 b`, `1 c`, `1 a`), so `wc -l` counts `5`.",
              "Incorrect: No adjacent pair is identical, so nothing is collapsed from 5 down to 4.",
              "Incorrect: `uniq -c` outputs one line per run of identical adjacent lines, not a single summary line."
            ],
            answer: "5",
            explanation: "`uniq` only collapses consecutive (adjacent) duplicate lines. Without `sort` beforehand, `b a b c a` has 5 distinct adjacent runs, so `wc -l` outputs `5`."
          },
          {
            id: "shp-fundamentals-q2",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Shebang & Execution",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script `audit.sh` starts with a blank line on line 1, `#!/usr/bin/env bash` on line 2, and has `chmod 644` permissions. What happens when a user runs `bash audit.sh` vs `./audit.sh`?",
            options: [
              "Both fail with Permission denied because execute bit is missing.",
              "`bash audit.sh` succeeds (ignores `#!` and needs only read permission); `./audit.sh` fails with Permission denied.",
              "`./audit.sh` succeeds via fallback to `/bin/sh`; `bash audit.sh` fails due to the blank line.",
              "Both fail because `#!` must be on line 1 for Bash to parse the file."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `bash audit.sh` opens the file for reading via the Bash interpreter, so `+x` is NOT required.",
              "Correct: `bash audit.sh` only requires read (`r`) permission and treats line 2 `#!...` as an ordinary comment. `./audit.sh` requires `+x` and fails immediately with Permission denied (and even after `chmod +x`, line 1 blank line would prevent the kernel from honoring the line-2 shebang!).",
              "Incorrect: `./audit.sh` cannot even start without execute permission (`644` has no `x` bit).",
              "Incorrect: Bash itself treats any line starting with `#` as a comment regardless of line number; only the OS kernel requires `#!` at byte 0 for direct execution."
            ],
            answer: "`bash audit.sh` succeeds (ignores `#!` and needs only read permission); `./audit.sh` fails with Permission denied.",
            explanation: "Running an interpreter explicitly (`bash script.sh`) only needs read permission and ignores `#!`. Direct invocation (`./script.sh`) requires `+x` AND relies on the kernel reading `#!` at byte 0 of line 1."
          },
          {
            id: "shp-fundamentals-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "UNIX Comparison Tools",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command cleanly extracts lines present ONLY in sorted file `a.txt` and NOT in sorted file `b.txt`?",
            options: [
              "`comm -12 a.txt b.txt`",
              "`comm -23 a.txt b.txt`",
              "`comm -13 a.txt b.txt`",
              "`cmp -s a.txt b.txt`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-12` suppresses columns 1 (only in `a`) and 2 (only in `b`), leaving column 3 (lines common to both).",
              "Correct: `comm` outputs col 1 (only in `a`), col 2 (only in `b`), col 3 (both). Passing `-23` suppresses columns 2 and 3, leaving ONLY lines unique to `a.txt`.",
              "Incorrect: `-13` suppresses columns 1 and 3, leaving lines unique to `b.txt`.",
              "Incorrect: `cmp -s` performs silent byte comparison and returns only an exit status (`0`/`1`), printing no lines."
            ],
            answer: "`comm -23 a.txt b.txt`",
            explanation: "`comm`'s digit flags specify which columns to **suppress**: 1 = unique to file1, 2 = unique to file2, 3 = common to both. Therefore `-23` prints column 1 (A − B)."
          },
          {
            id: "shp-fundamentals-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Execution Scope",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script `setenv.sh` contains `cd /var/log` and `export MODE=prod`. After running `source setenv.sh` in an interactive terminal, what is the state of the caller's shell?",
            options: [
              "Neither the working directory nor `MODE` changes because scripts always fork a subshell.",
              "Only `MODE` changes because `export` penetrates subshells while `cd` does not.",
              "Both the current working directory (`/var/log`) and `MODE=prod` change in the caller's shell.",
              "Both change temporarily and revert when the next command runs."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Executing `./setenv.sh` or `bash setenv.sh` forks a subshell, whereas `source` (`.`) explicitly runs in the current shell.",
              "Incorrect: Environment variables exported inside a child process never propagate upward to the parent process.",
              "Correct: `source setenv.sh` (POSIX `. setenv.sh`) reads and executes commands directly in the current shell process with no `fork()`, so `cd` and `MODE=prod` persist.",
              "Incorrect: Changes persist in the current shell until modified or the shell exits."
            ],
            answer: "Both the current working directory (`/var/log`) and `MODE=prod` change in the caller's shell.",
            explanation: "`source` (`.`) executes commands in the active shell environment rather than spawning a child process—this is why Python virtualenvs use `source venv/bin/activate`."
          },
          {
            id: "shp-fundamentals-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "UNIX Filters",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An engineer runs `tr 'a-z' 'A-Z' report.csv` to uppercase a file, and also runs `which echo` expecting to see why `echo` behaves as a builtin. What happens in each case?",
            options: [
              "`tr` uppercases `report.csv` in place; `which echo` prints `echo is a shell builtin`.",
              "`tr` fails with `extra operand 'report.csv'` because it only reads stdin; `which echo` prints `/bin/echo` (missing the builtin).",
              "`tr` writes uppercase text to stdout without modifying `report.csv`; `which echo` prints both builtin and `/bin/echo`.",
              "`tr` deletes lowercase letters; `which echo` returns exit status 1."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `tr` never accepts filename arguments and never modifies files in place; `which` only searches `$PATH` executables.",
              "Correct: `tr` reads strictly from stdin (`tr 'a-z' 'A-Z' < report.csv`). And external `which` only inspects `$PATH`, reporting `/bin/echo` instead of revealing the shell builtin—use `type echo` instead.",
              "Incorrect: Passing a filename directly to `tr` causes an error (`extra operand`), and `which` cannot detect shell builtins.",
              "Incorrect: Deletion requires `-d`, and `/bin/echo` exists on `$PATH`, so `which echo` exits 0 with its path."
            ],
            answer: "`tr` fails with `extra operand 'report.csv'` because it only reads stdin; `which echo` prints `/bin/echo` (missing the builtin).",
            explanation: "Two classic UNIX traps: `tr` is strictly a stdin→stdout filter (`< file` required), and `type` (not `which`) reveals builtins, aliases, keywords, and functions."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 2: Shell Types (sh, Bash, Zsh, Dash, Ksh, Fish, Csh)
  // ============================================================================
  {
    id: "shp-t-types",
    title: "2. Shell Types (sh, Bash, Zsh, Dash, Ksh, Fish, Csh)",
    moduleId: "shp-mod-core",
    moduleTitle: "Module 1 · Shell Foundations, Variables & I/O",
    summary:
      "Comparison of major UNIX/Linux shells across POSIX compliance, speed, scripting power, interactive ergonomics, and the notorious Debian/Ubuntu /bin/sh → Dash trap when scripts accidentally use Bashisms.",
    concepts: [
      {
        id: "shp-types",
        title: "Shell Types: sh, Bash, Zsh, Dash, Ksh, Fish & Csh",
        difficulty: "Beginner",
        estimatedReadMins: 10,
        subtopic: "Shell Ecosystem & Portability",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "POSIX", "Bash", "Dash", "Zsh", "Ksh"],
        definition:
          "The UNIX ecosystem includes multiple shells evolved from three lineages: the **Bourne family** (`sh`, `dash`, `ksh`, `bash`, `zsh`), the **C-shell family** (`csh`, `tcsh`), and modern **non-POSIX interactive shells** (`fish`). Choosing the right shell balances **portability** (POSIX scripts), **scripting features** (arrays, `[[ ]]`, regex), and **interactive ergonomics** (autosuggestions, completion).",
        whyItExists:
          "Early UNIX lacked a single universal interactive and scripting shell. Different shells optimized for different goals—`dash` for blazing-fast boot scripts, `bash` as Linux's standard automation shell, `ksh` for enterprise UNIX compatibility and speed, `zsh`/`fish` for developer productivity—creating portability traps when developers assume `/bin/sh` equals Bash.",
        howItWorks:
          "### 1. The Bourne Lineage (POSIX-Compatible)\n- **`sh` (Bourne Shell / POSIX sh)**: Original 1979 AT&T shell by Stephen Bourne; today `/bin/sh` is a symlink to a POSIX-compliant shell (typically **`dash`** on Debian/Ubuntu/Alpine-ish BusyBox `ash`, or **`bash --posix`** on RHEL/Fedora/CentOS). Strict minimal syntax: `[ ]` only, no arrays, no `[[ ]]`, no `{1..5}` brace expansion, no `source` (use `.`), no `function` keyword.\n- **`dash` (Debian Almquist Shell)**: Tiny, memory-light, strictly POSIX-compliant shell (~4× faster startup than Bash). Ubuntu/Debian point `/bin/sh` → `/bin/dash` to accelerate system boot and init scripts. Any **Bashism** under `#!/bin/sh` crashes immediately on Ubuntu!\n- **`bash` (Bourne Again Shell)**: GNU's default scripting and Linux login shell (GPL). Adds indexed arrays, associative arrays (Bash 4.0+), `[[ ]]`, `=~` regex, process substitution `<(...)`, `source`, brace expansion `{1..10}`, `local`, C-style `for (( ))`, and `shopt`.\n- **`ksh` (KornShell, ksh88/ksh93)**: Created by David Korn at Bell Labs. Merged Bourne scripting with C-shell job control/history. Historically standard on commercial UNIX (AIX, Solaris, HP-UX). Notable edge case: in `ksh93`, the **last** command of a pipeline runs in the *current* shell (not a subshell!), unlike standard Bash (unless `shopt -s lastpipe` is enabled).\n- **`zsh` (Z Shell)**: Default interactive login shell on macOS since Catalina (10.15). Combines Bash/ksh features with programmable completions, themes (Oh My Zsh), spelling correction, and floating-point math. **Key trap**: Zsh arrays are **1-indexed** by default (Bash is 0-indexed), and unquoted `$var` does **NOT** word-split by default unless `SH_WORD_SPLIT` is enabled!\n\n### 2. The C-Shell & Modern Non-POSIX Lineages\n- **`csh` / `tcsh` (C Shell)**: Syntax resembles C (`if ( ... ) then ... endif`, `set x = 1`, `setenv PATH ...`). Widely criticized for scripting (*\"Csh Programming Considered Harmful\"*) due to weak quoting, broken stderr redirection (cannot redirect stderr independently of stdout cleanly), and lack of functions.\n- **`fish` (Friendly Interactive Shell)**: Modern non-POSIX shell offering out-of-the-box syntax highlighting, fish-shell autosuggestions, web-based config, and sane defaults (`set -x VAR val`). Because it intentionally breaks POSIX syntax, copy-pasting Bash snippets like `export FOO=bar` or `$(cmd)` in older fish fails unless written in fish syntax (`set`, `(cmd)`).\n\n### 3. `/bin/sh` → Dash Trap (High-Yield Exam Classic)\n- A script authored on CentOS/RHEL with `#!/bin/sh` often passes accidentally because `/bin/sh` links to `bash` (which still accepts some Bashisms even in POSIX mode).\n- Deploying that exact script to Debian/Ubuntu fails because `/bin/sh` links to `dash`! Common failing Bashisms: `[[ ]]`, `==` inside `[ ]`, `arr=(a b)`, `source file`, `function foo {`, `echo -e`, `{1..5}`, `let`, `((i++))`, `<(...)`, and `&>file`.\n- Detection tool: **`checkbashisms`** or **`shellcheck`**.",
        keyDetails: [
          "**Ubuntu/Debian `/bin/sh` Trap**: `/bin/sh` is symlinked to `dash`, NOT `bash`. Scripts using `[[ ]]`, arrays, `==` in `[ ]`, `source`, or `function` crash with `not found` or `unexpected operator`.",
          "**POSIX `test` Uses `=`, Not `==`**: Inside `[ \"$a\" = \"$b\" ]`, single `=` is POSIX; `==` is a Bashism that fails in Dash.",
          "**Use `.`, Not `source` for Portability**: `source` is a Bash/Zsh/Ksh extension; POSIX `sh`/Dash requires `. ./lib.sh`.",
          "**Bash vs Zsh Indexing & Word-Splitting**: Bash arrays are **0-indexed** and unquoted `$var` word-splits; Zsh arrays are **1-indexed** by default and unquoted `$var` does NOT word-split.",
          "**`csh` Scripting Limitation**: `csh` has no user-defined functions and poor stderr separation (`>&` redirects both stdout and stderr together, making stderr-only redirection awkward).",
          "**`fish` Is Intentionally Non-POSIX**: Great for interactive CLI use, unsuitable as a `#!/bin/sh` portable script interpreter; uses `set x val` instead of `x=val`.",
          "**`ksh93` Pipeline Difference**: `ksh93` executes the final pipeline stage in the parent shell so `cmd | read x` retains `x`; standard Bash runs it in a subshell (losing `x`) unless `lastpipe` is enabled and job control is off.",
          "**Verify Shell List**: `/etc/shells` lists valid login shells allowed by `chsh`; `echo $SHELL` shows the user's configured login shell, while `echo $0` or `ps -p $$` shows the *currently running* shell."
        ],
        workedExample: {
          title: "Diagnosing a CI/CD Script That Works on RHEL but Crashes on Ubuntu",
          scenario:
            "A deployment script starts with `#!/bin/sh` and contains:\n`if [ \"$ENV\" == \"prod\" ]; then source ./prod.env; fi`\nIt succeeds on RHEL/Fedora but fails on Ubuntu with `[: prod: unexpected operator`.",
          expectedOutcome:
            "On RHEL, `/bin/sh` points to Bash, which tolerates `==` and `source`. On Ubuntu, `/bin/sh` points to Dash, which enforces POSIX. Fix either by changing the shebang to `#!/usr/bin/env bash` OR rewriting portably as `if [ \"$ENV\" = \"prod\" ]; then . ./prod.env; fi`."
        },
        visual: {
          title: "UNIX Shell Lineage & POSIX Compatibility Map",
          caption: "Bourne-family shells share POSIX roots (with extensions); C-shell and Fish diverge from POSIX syntax.",
          spec: {
            kind: "tree",
            viewBoxWidth: 720,
            viewBoxHeight: 270,
            nodes: [
              { id: "sh", x: 250, y: 36, label: "sh (Bourne / POSIX)", sub: "1979 · Minimal Std", highlight: "accent" },
              { id: "dash", x: 80, y: 128, label: "dash", sub: "Ubuntu /bin/sh · Fast", highlight: "success" },
              { id: "ksh", x: 210, y: 128, label: "ksh (88/93)", sub: "Enterprise · lastpipe", highlight: "accent" },
              { id: "bash", x: 355, y: 128, label: "bash", sub: "Linux Default · GPL", highlight: "success" },
              { id: "zsh", x: 495, y: 128, label: "zsh", sub: "macOS Default · 1-idx", highlight: "warn" },
              { id: "csh", x: 580, y: 36, label: "csh → tcsh", sub: "C-like · No funcs", highlight: "pruned" },
              { id: "fish", x: 645, y: 128, label: "fish", sub: "Modern · Non-POSIX", highlight: "pruned" },
              { id: "compat", x: 250, y: 222, label: "POSIX Script Safe Zone", sub: "[ = ] · . file · no arrays", highlight: "success" }
            ],
            edges: [
              { from: "sh", to: "dash", label: "strict", highlight: true },
              { from: "sh", to: "ksh", label: "extends" },
              { from: "sh", to: "bash", label: "extends", highlight: true },
              { from: "sh", to: "zsh", label: "extends" },
              { from: "dash", to: "compat", dashed: true, highlight: true },
              { from: "ksh", to: "compat", dashed: true },
              { from: "bash", to: "compat", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "sh / dash", desc: "Strict POSIX core; Dash strips interactive bloat for fast boot/init scripts on Debian/Ubuntu." },
            { label: "bash / ksh", desc: "Full-featured scripting shells adding arrays, `[[ ]]`, and math while staying largely Bourne-compatible." },
            { label: "zsh", desc: "Superset ergonomics (completions, themes) with notable defaults: 1-based arrays, no auto word-split." },
            { label: "csh / fish", desc: "Separate syntaxes—`csh` is discouraged for scripting; `fish` excels interactively but breaks POSIX." }
          ],
          walkthroughSteps: [
            "Start at Bourne `sh` (POSIX.2 standard)—the lowest common denominator guaranteed on UNIX systems.",
            "`dash` implements only POSIX features so Ubuntu runs `/bin/sh` scripts ~4× faster than Bash.",
            "`bash` and `ksh` add arrays, `[[ ]]`, and `(( ))`—use `#!/usr/bin/env bash` explicitly when using them.",
            "Keep `csh`/`tcsh` and `fish` out of portable system scripts; target POSIX `sh` or Bash."
          ]
        },
        comparisonTable: {
          title: "Comprehensive Comparison of 7 Major Shells",
          headers: ["Shell", "POSIX Compliant?", "Arrays & Indexing", "Default / Common OS", "Strengths & Key Trap"],
          rows: [
            ["sh (POSIX)", "Yes (baseline)", "None", "Standard spec (`/bin/sh`)", "Max portability; no `[[ ]]`, arrays, or `source`"],
            ["dash", "Yes (strict)", "None", "Debian / Ubuntu `/bin/sh`", "Tiny & ~4× faster startup; rejects all Bashisms"],
            ["bash", "Mostly (with `--posix`)", "Indexed (0-based) & Assoc (4+)", "Most Linux distros", "De-facto scripting standard; GPL license"],
            ["zsh", "Mostly (via `emulate sh`)", "Indexed (**1-based**) & Assoc", "macOS default (10.15+)", "Rich completions/themes; no default word-split"],
            ["ksh (ksh93)", "Yes", "Indexed (0-based) & Assoc", "AIX, Solaris, HP-UX", "Fast; last pipe command runs in current shell"],
            ["fish", "No", "Lists (1-based)", "Developer laptops", "Auto-suggestions & highlighting; incompatible syntax"],
            ["csh / tcsh", "No", "Word lists (1-based)", "Legacy BSD / EDA tools", "C-like syntax; lacks functions & clean stderr split"]
          ]
        },
        examples: [
          {
            title: "Inspecting Your Active Shell, /bin/sh Target & Valid Login Shells",
            description:
              "Notice the difference between `$SHELL` (configured login shell in `/etc/passwd`) and the currently executing interpreter shown by `ps -p $$`.",
            language: "bash",
            code: `#!/usr/bin/env bash
echo "Configured login shell: $SHELL"
echo "Current script interpreter: $(ps -p $$ -o comm=)"
echo "/bin/sh points to: $(ls -l /bin/sh | awk '{print $NF}')"
echo "Bash version: \${BASH_VERSION}"

# Show first 5 valid login shells registered on the system
grep -v '^#' /etc/shells | head -n 5`,
            output: `Configured login shell: /bin/zsh
Current script interpreter: bash
/bin/sh points to: dash
Bash version: 5.2.21(1)-release
/bin/sh
/bin/bash
/bin/dash
/bin/zsh
/bin/rbash`
          },
          {
            title: "Portable POSIX #!/bin/sh vs Bash-Only Features (Bashisms)",
            description:
              "Side-by-side demonstration showing what breaks under Dash (`#!/bin/sh`) versus the clean POSIX equivalent.",
            language: "bash",
            code: `#!/bin/sh
# --- PORTABLE POSIX (works in dash, bash, ksh, ash) ---
env_name="prod"
if [ "$env_name" = "prod" ]; then       # single '=', NOT '=='
  printf '%s\\n' "Deploying to $env_name"
fi

# Positional loop instead of Bash arrays or {1..3}
i=1
while [ "$i" -le 3 ]; do
  printf 'step %d\\n' "$i"
  i=$((i + 1))                          # POSIX arithmetic expansion
done

# --- BASHISMS (require #!/usr/bin/env bash — FAIL in dash!) ---
# [[ $env_name == p* ]]        # Error: [[: not found
# services=(api db cache)      # Error: Syntax error: "(" unexpected
# for n in {1..3}; do ... done # Prints literal "{1..3}" in dash!`,
            output: `Deploying to prod
step 1
step 2
step 3`
          }
        ],
        prosCons: {
          advantages: [
            "POSIX `sh` / `dash` scripts run unchanged across Alpine containers, Ubuntu, RHEL, BSD, and embedded Linux.",
            "Bash unlocks clean data structures (arrays, associative maps), regex `=~`, and safer `[[ ]]` tests.",
            "Interactive shells like `zsh` and `fish` boost daily productivity with smart completion and syntax highlighting."
          ],
          disadvantages: [
            "Mixing Bash syntax under `#!/bin/sh` causes silent breakage when scripts migrate across distros.",
            "Zsh's 1-based array indexing and disabled word-splitting surprise Bash veterans.",
            "Maintaining `csh`/`tcsh` or `fish` automation scripts reduces portability and team maintainability."
          ],
          useCases: [
            "`#!/bin/sh`: Container entrypoints (Alpine BusyBox `ash`), init scripts, cross-UNIX installers.",
            "`#!/usr/bin/env bash`: Complex CI/CD workflows, DevOps automation, internal SRE tooling.",
            "`zsh` / `fish`: Interactive developer terminal sessions."
          ]
        },
        examPoints: [
          "On **Debian/Ubuntu**, `/bin/sh` points to **`dash`** (strict POSIX, ~4× faster than Bash); Bashisms like `[[ ]]`, `==` in `[ ]`, `source`, `function`, and arrays **fail** under `#!/bin/sh`.",
          "POSIX portable equivalents: `[ \"$a\" = \"$b\" ]` (single `=`), `. ./lib.sh` (instead of `source`), `printf` (instead of `echo -e`), `while` loop (instead of `{1..n}`).",
          "**`Bash` arrays are 0-indexed**; **`Zsh` and `fish` lists/arrays are 1-indexed** by default.",
          "**`fish`** and **`csh`/`tcsh`** are **NOT POSIX-compliant**; `csh` lacks functions and struggles to redirect stdout and stderr independently.",
          "**`$SHELL`** holds the user's *default login shell* from `/etc/passwd`, NOT necessarily the shell currently running a script.",
          "**`/etc/shells`** enumerates approved login shells for `chsh` and FTP/system daemons."
        ],
        relatedConceptIds: ["shp-fundamentals", "shp-conditionals", "shp-arrays"],
        quickRevision: [
          {
            id: "shp-types-q1",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Dash vs Bash",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "The following script runs fine on Fedora but crashes on Ubuntu. What is the root cause?",
            codeSnippet: {
              language: "bash",
              code: `#!/bin/sh
roles=(admin auditor viewer)
if [[ \${roles[0]} == "admin" ]]; then
  echo "OK"
fi`
            },
            options: [
              "Ubuntu does not support `echo` inside `if` blocks.",
              "Ubuntu symlinks `/bin/sh` to `dash`, which does not support Bashisms like arrays `( ... )` or `[[ ]]`.",
              "Fedora automatically compiles `sh` scripts into C binaries.",
              "The `roles` array must be declared with `export roles=(...)` in POSIX `sh`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `echo` works inside `if` blocks in every Bourne/POSIX shell.",
              "Correct: On Debian/Ubuntu, `/bin/sh` is `dash` (strict POSIX). Arrays, `[[ ]]`, and `==` inside `[ ]` are Bash extensions that fail immediately in Dash.",
              "Incorrect: Shells interpret scripts; Fedora simply symlinks `/bin/sh` to Bash.",
              "Incorrect: POSIX `sh` has no arrays at all, and Bash cannot even `export` arrays to child environments."
            ],
            answer: "Ubuntu symlinks `/bin/sh` to `dash`, which does not support Bashisms like arrays `( ... )` or `[[ ]]`.",
            explanation: "Always pair Bash features (`[[ ]]`, arrays, `source`, `<(...)`) with `#!/usr/bin/env bash`, never `#!/bin/sh`."
          },
          {
            id: "shp-types-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Shell Families",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pair of shells are both **NOT** POSIX-compliant?",
            options: [
              "`dash` and `ksh`",
              "`bash` and `dash`",
              "`fish` and `csh`",
              "`sh` and `ksh`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Both `dash` and `ksh` are POSIX-compliant Bourne-lineage shells.",
              "Incorrect: `dash` is strictly POSIX, and `bash` is largely POSIX (fully in `--posix` mode).",
              "Correct: `fish` intentionally breaks POSIX syntax for modern interactive ergonomics, and `csh` belongs to the incompatible C-shell lineage.",
              "Incorrect: `sh` is the POSIX baseline itself, and `ksh` implements POSIX."
            ],
            answer: "`fish` and `csh`",
            explanation: "Bourne descendants (`sh`, `dash`, `ksh`, `bash`) adhere to POSIX conventions; `csh`/`tcsh` and `fish` use incompatible syntaxes."
          },
          {
            id: "shp-types-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Dash Brace Expansion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `dash -c 'for i in {1..3}; do echo \"$i\"; done'` print?",
            options: [
              "Three lines: `1`, `2`, `3`",
              "One line: `{1..3}`",
              "Syntax error: Bad for loop variable",
              "Empty output"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Brace sequence expansion `{1..3}` is a Bash/Zsh/Ksh extension, NOT part of POSIX or Dash.",
              "Correct: Dash treats `{1..3}` as a single literal word, so the `for` loop executes once and echoes `{1..3}`.",
              "Incorrect: `i` is a valid variable name and the loop syntax itself is legal POSIX.",
              "Incorrect: The loop iterates once with `i` set to the literal string `{1..3}`."
            ],
            answer: "One line: `{1..3}`",
            explanation: "Brace expansion `{1..3}` is NOT POSIX. In `dash`, it passes through unexpanded as the literal word `{1..3}`."
          },
          {
            id: "shp-types-q4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Zsh vs Bash",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Migrating a Bash script containing `arr=(x y z); echo ${arr[0]}` directly to Zsh prints `x`.\nReason (R): Zsh arrays are 1-indexed by default unless `KSH_ARRAYS` is enabled.",
            options: [
              "Both A and R are true, and R explains A.",
              "Both A and R are true, but R does not explain A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: Because Zsh starts arrays at index 1, `${arr[0]}` does NOT print `x` (it prints an empty string!).",
              "Incorrect: A is false because `${arr[0]}` evaluates to empty in default Zsh.",
              "Incorrect: It is the reverse—Zsh really is 1-indexed, which makes A false.",
              "Correct: In default Zsh, `arr[1]` is `x`, `arr[2]` is `y`, `arr[3]` is `z`, so `${arr[0]}` prints empty—making A false and R true."
            ],
            answer: "A is false, but R is true.",
            explanation: "Default Zsh uses 1-based indexing (`arr[1]=x`), unlike Bash's 0-based indexing (`arr[0]=x`). Also, Zsh does not word-split unquoted `$var` by default."
          },
          {
            id: "shp-types-q5",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "Environment Introspection",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A developer whose default login shell is `/bin/zsh` launches a script via `bash deploy.sh`. Inside `deploy.sh`, what does `echo \"$SHELL\"` print?",
            options: [
              "`/bin/bash` because Bash automatically overwrites `$SHELL`.",
              "`/bin/zsh` because `$SHELL` stores the user's configured login shell, not the active interpreter.",
              "`/bin/sh` because non-interactive scripts reset `$SHELL`.",
              "Empty string unless `export SHELL` was placed on line 1."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Bash does not overwrite `$SHELL` when spawned as a subshell if it is already set in the environment.",
              "Correct: `$SHELL` is inherited from the login session (`/etc/passwd`) and stays `/bin/zsh`. To inspect the running script's shell, check `ps -p $$ -o comm=` or `${BASH_VERSION}`.",
              "Incorrect: Non-interactive scripts inherit environment variables unchanged.",
              "Incorrect: `$SHELL` is already exported at login."
            ],
            answer: "`/bin/zsh` because `$SHELL` stores the user's configured login shell, not the active interpreter.",
            explanation: "A frequent misconception: `$SHELL` reports your configured login shell, whereas `$$` / `BASH_VERSION` / `ps -p $$` identify the currently executing shell."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 3: Variables & Environment Variables
  // ============================================================================
  {
    id: "shp-t-variables",
    title: "3. Variables & Environment Variables",
    moduleId: "shp-mod-core",
    moduleTitle: "Module 1 · Shell Foundations, Variables & I/O",
    summary:
      "Shell variable assignment rules (no spaces around =), quoting semantics (double vs single vs unquoted word-splitting & globbing), shell vs environment variables (export, readonly, unset), and POSIX parameter expansion defaults (:-, :=, :?, :+).",
    concepts: [
      {
        id: "shp-variables",
        title: "Variables, Quoting & Environment Variables",
        difficulty: "Beginner",
        estimatedReadMins: 13,
        subtopic: "State, Scope & Expansion",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Environment Variables", "Quoting", "Parameter Expansion"],
        definition:
          "Shell variables are **untyped character strings** stored in the shell process's memory (with arithmetic or array attributes opt-in). **Shell variables** live only in the current shell, whereas **environment variables** marked with `export` are copied into the `envp` block of every child process spawned via `fork`/`exec`.",
        whyItExists:
          "Scripts need named state for paths, API endpoints, counters, and credentials—and a controlled way to pass configuration (`PATH`, `HOME`, `LANG`, `DB_HOST`) downward to child tools like `python`, `curl`, or `psql` without polluting every program's environment with temporary scratch variables.",
        howItWorks:
          "### 1. Assignment Rules (The `#1` Beginner Trap)\n- Valid identifiers match `[A-Za-z_][A-Za-z0-9_]*` (case-sensitive; cannot start with a digit).\n- **NO spaces around `=`**:\n  - `x=10` assigns `10` to `x`.\n  - `x = 10` runs a **command named `x`** with arguments `=` and `10` → `x: command not found`!\n  - `x= 10` temporarily sets `x=\"\"` and tries to run command `10`!\n- **One-shot prefix assignment**: `TZ=UTC date` exports `TZ=UTC` solely to that single `date` child process without altering the current shell.\n\n### 2. Quoting Rules: Unquoted vs Double vs Single\n- **Unquoted `$var`**: Undergoes (1) parameter expansion, (2) **word splitting** on `$IFS` (space, tab, newline), AND (3) **pathname glob expansion** (`*`, `?`, `[a-z]`). Dangerous for filenames containing spaces or `*`!\n- **Double quotes `\"$var\"`**: Expands `$var`, `$(cmd)`, `$((math))`, and escapes `\\$`, `\\\"`, `\\\\`, `\\``—while **suppressing word splitting and globbing**! Default best practice.\n- **Single quotes `'$var'`**: Preserves **every character literally**—no variable expansion, no command substitution, no backslash escaping (you cannot even put `\\'` inside single quotes!).\n\n### 3. Variable Scope: `export`, `readonly`, `unset`, `env`\n- `var=\"hello\"`: Visible only in the current shell (and copied to forked subshells `( ... )`, NOT `exec`-ed external programs).\n- `export var`: Marks `var` for export so child processes inherit a **copy**. A child changing `$var` can **NEVER** mutate the parent's copy.\n- `readonly PI=3.14` (or `declare -r`): Prevents reassignment or `unset` for the lifetime of the shell.\n- `unset var`: Deletes `var` completely (distinct from `var=\"\"`, which is **set and empty**!).\n- Inspection: `printenv` / `env` show exported environment variables; `set` (with no args) shows all shell variables and functions.\n\n### 4. Parameter Expansion Defaults (Colon vs No-Colon!)\n- With colon (`:`): checks **unset OR empty (`\"\"`)**.\n- Without colon: checks **unset ONLY** (empty `\"\"` is treated as set!).\n  1. `${var:-default}` → substitute `default` if unset/empty (**does NOT assign**).\n  2. `${var:=default}` → substitute `default` **AND assign** it to `var` if unset/empty.\n  3. `${var:?err_msg}` → print `err_msg` to stderr and **abort script** (non-zero exit) if unset/empty.\n  4. `${var:+alt}` → substitute `alt` **only if `var` IS set and non-empty** (reverse of `:-`!).\n\n### 5. Edge Cases & Common Mistakes\n- Putting `\"$var\"` next to letters without braces: `$var_log` looks up a variable named `var_log`! Always write `${var}_log`.\n- Running `export` in a child script (`./cfg.sh`) expecting the parent terminal to see the variable—impossible; use `source cfg.sh`.",
        keyDetails: [
          "**No Spaces Around `=`**: `name=\"SEBI\"` assigns; `name = \"SEBI\"` invokes a command named `name`.",
          "**Default to Double Quotes `\"$var\"`**: Prevents word splitting on spaces and accidental glob expansion (`*` expanding to all filenames in cwd).",
          "**Single Quotes Are 100% Literal**: Inside `'...'`, even `\\` and `$HOME` remain untouched; you cannot escape a `'` inside single quotes.",
          "**Unset vs Empty**: `unset x` removes `x` completely; `x=\"\"` keeps `x` set with length 0. `${x:-def}` treats both as missing, whereas `${x-def}` treats only `unset` as missing.",
          "**One-Way Export**: `export` copies values *parent → child* only. Child processes can never push modified environment variables back up to the parent.",
          "**`readonly` Cannot Be Unset**: Once `readonly X=1` is declared, both `X=2` and `unset X` fail in that shell.",
          "**Brace Delimiting**: Write `${env}_db`, never `$env_db`, when an identifier letter/underscore immediately follows a variable name.",
          "**`${var:=def}` Cannot Assign Positional Parameters**: Writing `${1:=def}` is an error—only named variables can be assigned with `:=`."
        ],
        workedExample: {
          title: "Safe Config Defaults & Tracing `:-` vs `:=` vs `:?` vs `:+`",
          scenario:
            "A script runs with `PORT` unset, `TAG=\"\"` (empty string), and `DEBUG=\"1\"`. Evaluate `${PORT:-8080}`, `${PORT:=8080}`, `${TAG-latest}`, `${DEBUG:+--verbose}`, and `${API_KEY:?Missing API_KEY}`.",
          expectedOutcome:
            "`${PORT:-8080}` yields `8080` while leaving `PORT` unset. `${PORT:=8080}` yields `8080` AND sets `PORT=8080`. `${TAG-latest}` (no colon!) yields `\"\"` because `TAG` *is* set (empty). `${DEBUG:+--verbose}` yields `--verbose` since `DEBUG` is set and non-empty. `${API_KEY:?Missing API_KEY}` prints the error to stderr and exits non-zero."
        },
        visual: {
          title: "Quoting & Expansion Trace for var=\"hello   *\"",
          caption: "How unquoted, double-quoted, and single-quoted expansions transform the same variable in a directory containing file1 and file2.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Stored Value",
                statusNote: "Exact string in shell memory",
                cells: [
                  { label: "var = \"hello   *\"", highlight: "accent" },
                  { label: "cwd contains: file1, file2", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. echo '$var' (Single Quotes)",
                statusNote: "Zero expansion — completely literal",
                cells: [
                  { label: "Output: $var", highlight: "warn" },
                  { label: "No $ lookup · No split · No glob", highlight: "dim" }
                ]
              },
              {
                stepTitle: "3. echo \"$var\" (Double Quotes)",
                statusNote: "Parameter expanded; split & glob suppressed",
                cells: [
                  { label: "Output: hello   *", highlight: "success" },
                  { label: "3 spaces preserved · * literal", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. echo $var (Unquoted — DANGER!)",
                statusNote: "Word-split on spaces + pathname globbing!",
                cells: [
                  { label: "Arg1: hello", highlight: "error" },
                  { label: "Arg2: file1", highlight: "error" },
                  { label: "Arg3: file2", highlight: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Single Quotes '...'", desc: "Blocks parameter expansion, command substitution, and backslash escaping." },
            { label: "Double Quotes \"...\"", desc: "Allows `$var`, `$(cmd)`, and `$(( ))` while protecting spaces and glob characters (`*`, `?`)." },
            { label: "Unquoted $var", desc: "Triggers IFS word-splitting (collapsing 3 spaces to 1 argument boundary) and filename globbing (`*` → files)." }
          ],
          walkthroughSteps: [
            "Variable `var` stores the literal 9-character string `hello   *` (three spaces and an asterisk).",
            "`echo '$var'` never inspects `$var` and prints the literal 4 characters `$var`.",
            "`echo \"$var\"` expands `$var` safely, preserving all three spaces and the literal `*`.",
            "`echo $var` splits into words `hello` and `*`, then expands `*` into `file1 file2`—a classic security/data bug!"
          ]
        },
        extraVisuals: [
          {
            title: "Parameter Expansion Default Matrix (Colon vs No-Colon)",
            caption: "Rows compare the 4 operators across Unset, Set-Empty (\"\"), and Set-NonEmpty (\"prod\").",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["${v:-D}", "${v-D}", "${v:=D}", "${v:+A}", "${v+A}", "${v:?err}"],
              colHeaders: ["v unset", "v=\"\" (empty)", "v=\"prod\""],
              cells: [
                [{ value: "D", highlight: "warn" }, { value: "D", highlight: "warn" }, { value: "prod", highlight: "success" }],
                [{ value: "D", highlight: "warn" }, { value: "\"\" (empty)", highlight: "accent" }, { value: "prod", highlight: "success" }],
                [{ value: "D (sets v=D)", highlight: "warn" }, { value: "D (sets v=D)", highlight: "warn" }, { value: "prod", highlight: "success" }],
                [{ value: "\"\"", highlight: "dim" }, { value: "\"\"", highlight: "dim" }, { value: "A", highlight: "success" }],
                [{ value: "\"\"", highlight: "dim" }, { value: "A", highlight: "accent" }, { value: "A", highlight: "success" }],
                [{ value: "abort + err", highlight: "dim" }, { value: "abort + err", highlight: "dim" }, { value: "prod", highlight: "success" }]
              ],
              footnote: "Rule: Colon (:) treats unset AND empty \"\" identically as missing. Without colon, ONLY unset is treated as missing."
            },
            components: [
              { label: "`:-` vs `-`", desc: "Read-only fallback default; does NOT mutate `v`." },
              { label: "`:=`", desc: "Lazy initialize: returns AND assigns `D` to `v` if missing." },
              { label: "`:+` vs `+`", desc: "Guard/alternate: emits `A` only when `v` is present (great for optional CLI flags)." },
              { label: "`:?`", desc: "Assertion: prints error message to stderr and exits non-zero when required config is absent." }
            ],
            walkthroughSteps: [
              "Compare the first two columns (`v unset` vs `v=\"\"`) to spot why the colon matters.",
              "With `:`, unset and empty behave identically (`D`, `D`, `\"\"`, `abort`).",
              "Without `:`, `v=\"\"` counts as *set*, so `${v-D}` returns empty and `${v+A}` returns `A`.",
              "When `v=\"prod\"`, every default operator returns `prod` and every alternate (`+`/`:+`) returns `A`."
            ]
          }
        ],
        comparisonTable: {
          title: "Variable Modifiers, Commands & Scope Reference",
          headers: ["Syntax", "Scope / Effect", "Visible in Child Process?", "Example / Gotcha"],
          rows: [
            ["x=val", "Shell variable (local to shell)", "No (external exec)", "`x = val` fails—never add spaces around `=`"],
            ["export x=val", "Environment variable", "Yes (one-way copy)", "Child modifying `x` never alters parent's `x`"],
            ["ENV=prod cmd", "Prefix per-command env", "Yes (that cmd only)", "Does not persist in parent shell afterward"],
            ["readonly X=1", "Immutable constant", "Only if also exported", "`X=2` and `unset X` both produce an error"],
            ["unset x", "Removes variable from scope", "Removed for future children", "Fails on `readonly` variables"],
            ["env / printenv", "Lists exported env vars", "—", "`env -i cmd` runs `cmd` in a clean empty env"],
            ["set", "Lists ALL shell vars + functions", "—", "Also modifies shell options (`set -euo pipefail`)"],
            ["${v:-d} / ${v:=d}", "Default (read vs assign)", "—", "`:=` mutates `v`; `:-` leaves `v` untouched"]
          ]
        },
        examples: [
          {
            title: "Assignment Trap, Quoting, export Inheritance & readonly/unset",
            description:
              "Shows why spaces break assignment, how single vs double vs unquoted expansion differ, that `export` passes copies one-way to child processes, and how `readonly`/`unset` behave.",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. Quoting behavior
msg="SEBI   2026"
echo 'Single: $msg'         # literal $msg
echo "Double: $msg"         # preserves 3 spaces
echo Unquoted: $msg         # IFS collapses spaces into separate args!

# 2. Brace delimiting prevents wrong variable lookup
env="prod"
echo "Wrong: [$env_log]"    # looks up unset var 'env_log'
echo "Right: [\${env}_log]"  # expands 'env' then literal '_log'

# 3. Shell variable vs exported environment variable
LOCAL_VAR="only-parent"
export EXP_VAR="inherited"
bash -c 'echo "Child sees: LOCAL=[$LOCAL_VAR] EXP=[$EXP_VAR]"; EXP_VAR="mutated-child"'
echo "Parent still sees: EXP=[$EXP_VAR]"

# 4. Prefix temporary env (does not leak into parent)
TEMP_KEY="once" bash -c 'echo "Temp in child: $TEMP_KEY"'
echo "Temp in parent: [$TEMP_KEY]"

# 5. readonly & unset
readonly APP_ID="SEBI-IT"
unset LOCAL_VAR
echo "After unset: [$LOCAL_VAR] | readonly: $APP_ID"`,
            output: `Single: $msg
Double: SEBI   2026
Unquoted: SEBI 2026
Wrong: []
Right: [prod_log]
Child sees: LOCAL=[] EXP=[inherited]
Parent still sees: EXP=[inherited]
Temp in child: once
Temp in parent: []
After unset: [] | readonly: SEBI-IT`
          },
          {
            title: "Parameter Expansion Defaults: Colon vs No-Colon",
            description:
              "Tests every expansion modifier across three exact states: unset (`u_unset`), empty string (`u_empty=\"\"`), and populated (`u_set=\"prod\"`). (Note: `${TOKEN:?msg}` exits `1` in modern Bash 4+/5.x and POSIX; legacy macOS Bash 3.2 returns `127`.)",
            language: "bash",
            code: `#!/usr/bin/env bash
unset u_unset
u_empty=""
u_set="prod"

echo ":-  | [\${u_unset:-D}] [\${u_empty:-D}] [\${u_set:-D}]"
echo "-   | [\${u_unset-D}] [\${u_empty-D}] [\${u_set-D}]"
echo ":+  | [\${u_unset:+A}] [\${u_empty:+A}] [\${u_set:+A}]"
echo "+   | [\${u_unset+A}] [\${u_empty+A}] [\${u_set+A}]"

# := assigns only when unset/empty
echo ":=  | [\${u_unset:=INIT}] -> u_unset is now [$u_unset]"

# :? aborts with message on stderr (run inside subshell to catch safely)
( unset TOKEN; echo "\${TOKEN:?TOKEN is required}" ) 2>&1
echo "subshell exit=$?"`,
            output: `:-  | [D] [D] [prod]
-   | [D] [] [prod]
:+  | [] [] [A]
+   | [] [A] [A]
:=  | [INIT] -> u_unset is now [INIT]
bash: line 14: TOKEN: TOKEN is required
subshell exit=1`
          }
        ],
        prosCons: {
          advantages: [
            "Parameter expansion defaults (`:-`, `:=`, `:?`, `:+`) enforce fail-fast configuration without verbose `if` blocks.",
            "Environment variables decouple secrets/configs from code (12-Factor App principle).",
            "`readonly` protects constants against accidental mutation in long scripts."
          ],
          disadvantages: [
            "Variables are untyped strings by default—misspelled variable names silently expand to empty unless `set -u` (`nounset`) is enabled.",
            "Forgetting double quotes around `$var` opens subtle bugs with spaces, globs, and command injection.",
            "Secrets stored in exported env vars can leak via `/proc/<pid>/environ` or child crash dumps."
          ],
          useCases: [
            "Fail-fast validation at script top: `: \"${DB_URL:?DB_URL must be set}\"`.",
            "Conditional flag injection: `curl ${TOKEN:+-H \"Authorization: Bearer $TOKEN\"} \"$URL\"`.",
            "Passing `PATH`, `LANG=C`, `LC_ALL=C`, and `TZ=UTC` to individual commands."
          ]
        },
        examPoints: [
          "**No spaces around `=`** in assignment (`x=5`); `x = 5` invokes command `x`.",
          "**Unquoted `$var`** triggers word splitting AND glob expansion (`*`); **`\"$var\"`** expands without splitting/globbing; **`'$var'`** is 100% literal.",
          "**`export`** copies variables *parent → child* only; a child process cannot mutate the parent's environment.",
          "**Colon matters in parameter expansion**: `${v:-D}` falls back for *unset or empty*; `${v-D}` falls back *only when unset*. `${v:+A}` emits `A` when set & non-empty (NOT when unset!).",
          "**`${v:=D}`** assigns `D` to `v` if unset/empty; **`${v:?msg}`** prints `msg` to stderr and exits non-zero.",
          "Enable **`set -u`** (`nounset`) to fail loudly when referencing misspelled/unset variables."
        ],
        relatedConceptIds: ["shp-positional", "shp-strings", "shp-io"],
        quickRevision: [
          {
            id: "shp-variables-q1",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Assignment Syntax",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens when Bash executes `count = 5`?",
            options: [
              "Assigns `5` to `count` while ignoring whitespace.",
              "Assigns the string `\" 5\"` to `count`.",
              "Tries to execute a command named `count` with arguments `=` and `5`, failing with `command not found`.",
              "Raises a compile-time syntax error before running line 1."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Unlike Python/Java/C, POSIX shells forbid whitespace around `=` in assignments.",
              "Incorrect: Whitespace terminates the first token (`count`), so it is parsed as a command name, not an assignment.",
              "Correct: Bash splits on whitespace into tokens `count`, `=`, `5` and tries to run a command called `count`.",
              "Incorrect: It is a runtime command lookup error (`count: command not found`), not a syntax error."
            ],
            answer: "Tries to execute a command named `count` with arguments `=` and `5`, failing with `command not found`.",
            explanation: "Variable assignments require **zero spaces** around `=`: write `count=5`, never `count = 5`."
          },
          {
            id: "shp-variables-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Parameter Expansion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed by the following Bash snippet?",
            codeSnippet: {
              language: "bash",
              code: `a=""
unset b
echo "[\${a:-X}] [\${a-X}] [\${b:+Y}] [\${a+Y}]"`
            },
            options: [
              "`[X] [] [] [Y]`",
              "`[X] [X] [] []`",
              "`[] [] [Y] [Y]`",
              "`[X] [] [Y] []`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `a` is set-but-empty, so `${a:-X}` → `X`, `${a-X}` → `` (empty, because `a` IS set), `${b:+Y}` → `` (`b` is unset), and `${a+Y}` → `Y` (no colon, so empty `a` counts as set!).",
              "Incorrect: `${a-X}` lacks a colon, so it does NOT substitute `X` for an empty set variable; `${a+Y}` lacks a colon, so it emits `Y`.",
              "Incorrect: `${a:-X}` has a colon and therefore replaces empty `a` with `X`; `b` is unset so `${b:+Y}` is empty.",
              "Incorrect: The last two results are swapped—`b` is unset while `a` is set-empty."
            ],
            answer: "`[X] [] [] [Y]`",
            explanation: "With a colon (`:-`, `:+`), **unset AND empty** count as missing. Without a colon (`-`, `+`), **only unset** counts as missing—so set-empty `a=\"\"` passes `-` as empty and triggers `+` to emit `Y`."
          },
          {
            id: "shp-variables-q3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Quoting & Globbing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A directory contains only `a.txt` and `b.txt`. What does the script print?",
            codeSnippet: {
              language: "bash",
              code: `pat="*.txt"
echo '$pat' "$pat" $pat`
            },
            options: [
              "`*.txt *.txt *.txt`",
              "`$pat *.txt a.txt b.txt`",
              "`$pat a.txt b.txt a.txt b.txt`",
              "`*.txt a.txt b.txt a.txt b.txt`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Single quotes keep `$pat` literal, and unquoted `$pat` undergoes globbing into filenames.",
              "Correct: `'$pat'` stays literal `$pat`; `\"$pat\"` expands to `*.txt` without globbing; unquoted `$pat` expands to `*.txt` and then globs to `a.txt b.txt`.",
              "Incorrect: Double quotes suppress pathname globbing, so `\"$pat\"` prints `*.txt`, NOT `a.txt b.txt`.",
              "Incorrect: Single quotes suppress `$pat` parameter expansion completely."
            ],
            answer: "`$pat *.txt a.txt b.txt`",
            explanation: "Order of expansion matters: parameter expansion produces `*.txt`, and only **unquoted** expansions subsequently undergo word splitting and pathname globbing."
          },
          {
            id: "shp-variables-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "export Scope",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Script `parent.sh` exports `MODE=dev`, runs `./child.sh` (which executes `export MODE=prod`), and then runs `echo \"$MODE\"`. What is printed?",
            options: [
              "`prod`, because `child.sh` used `export`.",
              "`dev`, because child processes receive only a copy of exported variables and cannot modify the parent's environment.",
              "Empty string, because re-exporting clears the parent variable.",
              "Error: cannot overwrite an exported variable in a child process."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Process isolation prevents a child from mutating its parent's address space/environment—even with `export`.",
              "Correct: `export` copies values downward only (`parent → child`). `parent.sh` still sees `dev`.",
              "Incorrect: Parent variables remain untouched.",
              "Incorrect: Child processes can freely overwrite their own copy of any inherited environment variable."
            ],
            answer: "`dev`, because child processes receive only a copy of exported variables and cannot modify the parent's environment.",
            explanation: "Environment inheritance is strictly one-way (`fork`/`exec` copies `envp`). To mutate parent variables, you must `source` the script or capture its stdout."
          },
          {
            id: "shp-variables-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Lazy Default Assignment",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "After running `unset PORT; echo \"\${PORT:-5432}\" \"$PORT\"`, what is printed? What changes if `:-` is replaced by `:=`?",
            options: [
              "`5432 ` (empty second value); with `:=`, it prints `5432 5432`.",
              "`5432 5432`; with `:=`, it prints `5432 ` (empty second value).",
              "Both print `5432 5432`.",
              "`5432 ` (empty second value); `:=` fails unless `PORT` was declared first."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `:-` substitutes `5432` without assigning `PORT` (so `\"$PORT\"` stays empty), whereas `:=` substitutes `5432` AND assigns `PORT=5432` immediately.",
              "Incorrect: This reverses the behavior of `:-` and `:=`.",
              "Incorrect: `:-` never mutates the variable.",
              "Incorrect: `:=` specifically works on unset variables—no prior declaration is required."
            ],
            answer: "`5432 ` (empty second value); with `:=`, it prints `5432 5432`.",
            explanation: "Think of `=` in `:=` as *assign default*. It sets the named variable once and evaluates to that default value."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 4: Positional Parameters & Arguments
  // ============================================================================
  {
    id: "shp-t-positional",
    title: "4. Positional Parameters & Arguments",
    moduleId: "shp-mod-core",
    moduleTitle: "Module 1 · Shell Foundations, Variables & I/O",
    summary:
      "How scripts and functions receive CLI arguments through $0, $1–$9, ${10} (brace trap), $#, the exact difference between \"$@\" and \"$*\", shifting argument slots with shift, and robust option parsing via getopts.",
    concepts: [
      {
        id: "shp-positional",
        title: "Positional Parameters, \"$@\" vs \"$*\", shift & getopts",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "CLI Arguments & Flag Parsing",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Positional Parameters", "getopts", "shift"],
        definition:
          "**Positional parameters** are read-only numbered variables (`$1`, `$2`, ..., `${10}`) representing command-line arguments passed to a script (or arguments passed to a function). Together with special parameters (`$0`, `$#`, `$@`, `$*`, `$?`, `$$`, `$!`), `shift`, and `getopts`, they form the shell's CLI interface.",
        whyItExists:
          "Hardcoding paths, usernames, or flags inside scripts makes them brittle and unusable in pipelines or cron. Positional parameters turn one script into a reusable CLI tool that safely forwards multi-word filenames containing spaces and parses short option flags (`-u admin -v`) predictably.",
        howItWorks:
          "### 1. Numbered Slots & The `${10}` Brace Trap\n- `$0`: The script/command name as invoked (note: inside a Bash function, `$0` stays the **script** name, NOT the function name—use `${FUNCNAME[0]}`).\n- `$1` through `$9`: First nine arguments.\n- **`$10` Trap**: Without braces, Bash parses `$10` as **`${1}` concatenated with literal digit `0`**! If `$1=\"alpha\"`, then `$10` prints `alpha0`! Always write **`${10}`**, **`${11}`**, etc.\n- `$#`: Exact count of positional parameters (excludes `$0`).\n\n### 2. `\"$@\"` vs `\"$*\"` vs Unquoted `$@` / `$*` (THE Classic Exam Question)\nAssume a script is called as `./run.sh \"one two\" \"three four\"` (`$# = 2`, default `IFS`):\n- **`\"$@\"`** (gold standard!): Expands to **separate quoted words**: `\"$1\" \"$2\"` → `\"one two\"` and `\"three four\"` (**2 arguments**, spaces preserved!). When `$# = 0`, expands to **zero words** (not `\"\"`).\n- **`\"$*\"`**: Expands to a **single quoted word** joined by the **first character of `$IFS`**: `\"$1c$2\"` → `\"one two three four\"` (or `\"one two:three four\"` if `IFS=:`!). (**1 argument**!)\n- **Unquoted `$@` AND unquoted `$*`**: Both undergo word splitting + globbing and produce **4 broken words**: `one`, `two`, `three`, `four`! Never iterate `for a in $@` or `for a in $*`.\n\n### 3. Shifting Parameters (`shift` & `shift N`)\n- `shift` discards `$1`, shifts `$2→$1`, `$3→$2`, ..., and decrements `$#` by 1 (`$0` never moves!).\n- `shift N` drops the first `N` arguments at once; fails with exit status `1` if `N > $#`.\n- Useful inside `while [ \"$#\" -gt 0 ]; do ... shift; done` loops or after `getopts`.\n\n### 4. Built-in Option Parsing with `getopts`\n- `getopts optstring var`: POSIX-standard parser for short single-letter flags (`-v`, `-u user`, combined `-vu user`, `--` end-of-options marker).\n- **Colon rules in `optstring`** (e.g. `\":u:p:v\"`):\n  - Trailing `:` after a letter (`u:`) means **`-u` requires an argument** (stored in **`$OPTARG`**).\n  - **Leading `:`** enables **silent error mode**: unknown option sets `var=\"?\"` and `OPTARG=<bad flag>`; missing argument sets `var=\":\"` and `OPTARG=<flag>` (without printing ugly default stderr errors!).\n- **`$OPTIND`**: Index of the **next** argument to process (starts at `1`). After the loop finishes, always run **`shift $((OPTIND - 1))`** so remaining non-flag positional arguments start cleanly at `$1`!\n- Inside a function, declare **`local OPTIND=1`** or a second call to the function won't parse flags!\n- Note: `getopts` handles **short flags only** (`-u`); GNU long flags (`--user`) require manual `case`/`while` parsing or external GNU `getopt`.",
        keyDetails: [
          "**`$10` ≠ `${10}`**: Without braces, `$10` means `${1}0` (arg 1 followed by literal `0`); braces are mandatory for 2+ digit positional parameters.",
          "**`\"$@\"` Preserves Boundaries**: Always use `\"$@\"` when forwarding arguments (`cmd \"$@\"`) or looping (`for arg in \"$@\"`).",
          "**`\"$*\"` Joins with First Char of `IFS`**: If `IFS=\":\"`, `\"$*\"` produces `arg1:arg2:arg3`; if `IFS=\"\"`, arguments concatenate with no separator!",
          "**`$#` Excludes `$0`**: Calling `./app.sh a b` gives `$# = 2`, `$0 = ./app.sh`, `$1 = a`, `$2 = b`.",
          "**`shift` Leaves `$0` Untouched**: Only `$1..$n` shift left and `$#` decreases; calling `shift 5` when `$#` is 2 fails with non-zero status.",
          "**`$?`, `$$`, `$!`**: `$?` = exit status of last foreground command (0–255); `$$` = PID of current shell; `$!` = PID of last background (`&`) job.",
          "**`getopts` Reset Inside Functions**: Bash does not auto-reset `OPTIND` when a function returns—set `local OPTIND=1` at the top of the function.",
          "**`shift $((OPTIND - 1))`**: Standard idiom right after `while getopts ...` to discard parsed options and leave positional args at `$1`."
        ],
        workedExample: {
          title: "Tracing `./sync.sh -v -u admin -- \"daily report.csv\" \"q4.csv\"`",
          scenario:
            "A script runs `while getopts \":vu:\" opt; do ... done` followed by `shift $((OPTIND - 1))`, then forwards remaining files with `process \"$@\"` vs `process \"$*\"`.",
          expectedOutcome:
            "Iteration 1 reads `-v` (`OPTIND=2`). Iteration 2 reads `-u` with `OPTARG=admin` (`OPTIND=4`). Iteration 3 hits `--` and stops (`OPTIND=5`). `shift $((5 - 1))` shifts off 4 args, leaving `$# = 2`, `$1 = \"daily report.csv\"`, `$2 = \"q4.csv\"`. Forwarding `\"$@\"` passes **2 intact args**; `\"$*\"` merges them into **1 string** `\"daily report.csv q4.csv\"`."
        },
        visual: {
          title: "Positional Parameter Slots & The shift / ${10} Mechanics",
          caption: "Memory slot view showing $0 anchored while $1..$10 map left, and how shift decrements $#.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "$0", value: "./run.sh", highlight: "dim" },
              { index: "$1", value: "alpha", highlight: "accent" },
              { index: "$2", value: "beta", highlight: "accent" },
              { index: "$3", value: "...", highlight: "dim" },
              { index: "$9", value: "iota", highlight: "accent" },
              { index: "${10}", value: "kappa", highlight: "success" },
              { index: "$10!", value: "alpha0", highlight: "warn" }
            ],
            pointers: [
              { label: "shift drops $1", cellIndex: 1, color: "warn" },
              { label: "braces required", cellIndex: 5, color: "success" }
            ],
            bracket: { from: 1, to: 5, label: "$# counts $1 .. ${10} (excludes $0)" }
          },
          components: [
            { label: "$0", desc: "Invoked script name; never shifted by `shift` and never counted in `$#`." },
            { label: "$1 .. $9", desc: "Single-digit positional parameters accessible directly without braces." },
            { label: "${10}", desc: "Braced 2-digit index reads slot 10 (`kappa`); unbraced `$10` reads `$1` + `0` (`alpha0`)." },
            { label: "shift", desc: "Drops `$1`, moves `$2→$1`, `$3→$2`, ..., and decreases `$#` by 1." }
          ],
          walkthroughSteps: [
            "Shell populates slot `$0` with the script path and `$1..${10}` with CLI arguments.",
            "`$#` counts arguments starting at `$1` (so `$0` is excluded).",
            "Accessing `$10` accidentally parses `${1}` (`alpha`) followed by literal `0` → `alpha0`.",
            "Calling `shift` discards `alpha`, moves `beta` into `$1`, and reduces `$#` by 1."
          ]
        },
        extraVisuals: [
          {
            title: "\"$@\" vs \"$*\" vs Unquoted Expansion (Args: \"one two\" \"three\")",
            caption: "Exact word boundaries seen by `for x in ...` under default IFS and custom IFS=\":\".",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Input Arguments ($# = 2)",
                  statusNote: "Two multi-word / quoted arguments",
                  cells: [
                    { label: "$1 = \"one two\"", highlight: "accent" },
                    { label: "$2 = \"three\"", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "for x in \"$@\" (SAFE)",
                  statusNote: "2 iterations — exact boundaries preserved",
                  cells: [
                    { label: "iter 1: one two", highlight: "success" },
                    { label: "iter 2: three", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "for x in \"$*\" (IFS=\":\")",
                  statusNote: "1 iteration — joined by 1st char of IFS",
                  cells: [
                    { label: "iter 1: one two:three", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "for x in $@ or $* (UNQUOTED — BROKEN)",
                  statusNote: "3 iterations — default IFS splits inside $1!",
                  cells: [
                    { label: "iter 1: one", highlight: "error" },
                    { label: "iter 2: two", highlight: "error" },
                    { label: "iter 3: three", highlight: "error" }
                  ]
                }
              ]
            },
            components: [
              { label: "\"$@\"", desc: "Always produces N separate quoted strings matching the original argument array." },
              { label: "\"$*\"", desc: "Flattens all N arguments into 1 string glued with the first character of `$IFS`." },
              { label: "Unquoted $@ / $*", desc: "Both lose quote boundaries, split on whitespace, and trigger filename globbing." }
            ],
            walkthroughSteps: [
              "Caller passes 2 arguments: `\"one two\"` (with a space) and `\"three\"`.",
              "`\"$@\"` preserves both arguments intact as 2 separate loop iterations.",
              "`\"$*\"` collapses them into a single string joined by `${IFS:0:1}` (`:` when `IFS=:`).",
              "Leaving `$@` or `$*` unquoted breaks `\"one two\"` into 2 separate tokens: `one` and `two`."
            ]
          }
        ],
        comparisonTable: {
          title: "Special & Positional Parameters Reference",
          headers: ["Parameter", "Meaning", "Quoted Behavior", "Notes / Trap"],
          rows: [
            ["$0", "Script / shell name", "Preserves spaces", "Inside functions, still holds script name (use `${FUNCNAME[0]}`)"],
            ["$1 .. $9", "Arguments 1 to 9", "Preserves spaces", "Always quote `\"$1\"` to stop word splitting"],
            ["${10}, ${11}", "Arguments 10+", "Preserves spaces", "Unbraced `$10` expands to `${1}` + literal `0`!"],
            ["$#", "Count of positional args", "Integer string", "Excludes `$0`; decremented by `shift`"],
            ["\"$@\"", "All args separately", "`\"$1\" \"$2\" ...`", "Expands to 0 words when `$# = 0`; gold standard"],
            ["\"$*\"", "All args joined as 1", "`\"$1c$2...\"`", "`c` = 1st char of `$IFS` (space if default, empty if `IFS=\"\"`)"],
            ["$@ / $*", "Unquoted all args", "Split + globbed!", "Never use unquoted—breaks filenames with spaces"],
            ["$?", "Last exit status", "0–255", "Overwritten by EVERY command (save immediately!)"],
            ["$$ / $!", "Current PID / Last bg PID", "Integer PID", "Inside subshell `( ... )`, Bash `$$` stays parent's PID!"]
          ]
        },
        examples: [
          {
            title: "$10 Brace Trap, \"$@\" vs \"$*\", and shift",
            description:
              "Runs inside functions so the entire demo executes directly without passing external script args.",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. $10 vs \${10} trap
ten_args() {
  echo "count=\$# | \\$10=$10 | \\\${10}=\${10}"
}
ten_args a b c d e f g h i j k

# 2. "\$@" vs "\$*" vs unquoted \$@
compare_args() {
  printf 'dq_at :'; for x in "$@"; do printf ' <%s>' "$x"; done; echo
  printf 'dq_st :'; for x in "$*"; do printf ' <%s>' "$x"; done; echo
  printf 'uq_at :'; for x in $@;   do printf ' <%s>' "$x"; done; echo
  local IFS=":"
  echo "IFS=: dq_st = [$*]"
}
compare_args "one two" "three four"

# 3. shift drops leading args ($0 untouched)
shift_demo() {
  echo "before: \\$1=$1 \\$#=$#"
  shift 2
  echo "after : \\$1=$1 \\$#=$#"
}
shift_demo first second third fourth`,
            output: `count=11 | $10=a0 | \${10}=j
dq_at : <one two> <three four>
dq_st : <one two three four>
uq_at : <one> <two> <three> <four>
IFS=: dq_st = [one two:three four]
before: $1=first $#=4
after : $1=third $#=2`
          },
          {
            title: "Production-Style Flag Parsing with getopts (Silent Mode)",
            description:
              "Demonstrates leading `:` silent mode, option arguments (`u:`, `p:`), boolean flags (`v`), handling missing/invalid flags, `local OPTIND=1`, and `shift $((OPTIND - 1))`.",
            language: "bash",
            code: `#!/usr/bin/env bash
parse_cli() {
  local OPTIND=1 opt user="" port="8080" verbose=0
  while getopts ":u:p:v" opt; do
    case "$opt" in
      u) user="$OPTARG" ;;
      p) port="$OPTARG" ;;
      v) verbose=1 ;;
      :) echo "ERR: option -$OPTARG needs an argument" >&2; return 1 ;;
      \\?) echo "ERR: unknown option -$OPTARG" >&2; return 1 ;;
    esac
  done
  shift $((OPTIND - 1))    # discard parsed flags; remaining args start at $1
  echo "user=$user port=$port verbose=$verbose | positional (\$#=$#): [$*]"
}

parse_cli -v -u admin -p 5432 -- deploy prod
parse_cli -u   # missing required argument triggers ':)' branch`,
            output: `user=admin port=5432 verbose=1 | positional ($#=2): [deploy prod]
ERR: option -u needs an argument`
          }
        ],
        prosCons: {
          advantages: [
            "`\"$@\"` forwards arbitrary filenames containing spaces, newlines, or glob characters without corruption.",
            "`getopts` is built into every POSIX shell—no external binary dependency, supports clustered flags (`-vu user`) and `--`.",
            "`shift` cleanly separates consumed option tokens from remaining positional operands."
          ],
          disadvantages: [
            "POSIX `getopts` supports only single-letter short flags (`-h`), not GNU long flags (`--help`).",
            "Positional parameters are numeric and anonymous—beyond 3 arguments, scripts become hard to read unless copied into named `local` variables.",
            "`OPTIND` is global per shell session unless explicitly reset to `1` inside functions."
          ],
          useCases: [
            "Wrapper scripts forwarding flags straight to underlying tools (`docker \"$@\"`, `kubectl \"$@\"`).",
            "Admin CLIs accepting `-e env -d date -n dryrun` via `getopts`.",
            "Batch processors accepting variable lists of input files (`for f in \"$@\"; do ... done`)."
          ]
        },
        examPoints: [
          "**`$10` is `${1}0`**, NOT the 10th argument—always write **`${10}`**.",
          "**`\"$@\"`** expands to N separate quoted strings; **`\"$*\"`** expands to 1 string joined by the **first character of `$IFS`**; unquoted `$@`/`$*` both word-split and glob.",
          "**`$#`** counts arguments starting from `$1` (excludes `$0`).",
          "**`shift N`** drops `$1..$N` and lowers `$#` by `N`, leaving `$0` unchanged.",
          "**`getopts \":u:v\"`**: leading `:` enables silent error mode (`?` = bad flag, `:` = missing arg), trailing `:` marks options requiring `$OPTARG`; finish with **`shift $((OPTIND - 1))`**.",
          "In Bash functions, reset **`local OPTIND=1`** before running `getopts`."
        ],
        relatedConceptIds: ["shp-variables", "shp-functions", "shp-loops"],
        quickRevision: [
          {
            id: "shp-positional-q1",
            type: "Output-Based",
            difficulty: "Beginner",
            subtopic: "Brace Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script is invoked as `./show.sh red blue c d e f g h i gold`. What does `echo \"$10 \${10}\"` print?",
            options: [
              "`gold gold`",
              "`red0 gold`",
              "`red0 red0`",
              "`10 gold`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `$10` is NOT parsed as the 10th argument; without braces, Bash stops reading the parameter name after the single digit `1`.",
              "Correct: `$10` is parsed as `${1}` (`red`) followed by literal `0`, yielding `red0`. Adding braces (`${10}`) fetches the 10th argument, `gold`.",
              "Incorrect: `${10}` explicitly tells Bash the full index is `10`, so it prints `gold`, not `red0`.",
              "Incorrect: `$1` holds the first argument (`red`), not the literal number `1`."
            ],
            answer: "`red0 gold`",
            explanation: "In POSIX shells and Bash, positional parameters above `$9` **require curly braces** (`${10}`, `${11}`). Unbraced `$10` always means `${1}0`."
          },
          {
            id: "shp-positional-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "\"$@\" vs \"$*\"",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script is called as `./run.sh \"SEBI Grade\" \"IT Officer\"` with `IFS=\"|\"`. How many words and what exact value(s) does `for a in \"$*\"; do ... done` iterate over?",
            options: [
              "2 iterations: `SEBI Grade`, then `IT Officer`",
              "1 iteration: `SEBI Grade|IT Officer`",
              "1 iteration: `SEBI Grade IT Officer`",
              "4 iterations: `SEBI`, `Grade`, `IT`, `Officer`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Preserving separate argument boundaries is the behavior of `\"$@\"`, NOT `\"$*\"`.",
              "Correct: `\"$*\"` expands to a **single word** with positional parameters joined by the **first character of `$IFS`** (`|`), yielding `SEBI Grade|IT Officer`.",
              "Incorrect: Space is used only when `IFS` starts with a space (the default). Here `IFS=\"|\"` overrides the separator.",
              "Incorrect: Double quotes around `\"$*\"` suppress word splitting inside `$1` and `$2`."
            ],
            answer: "1 iteration: `SEBI Grade|IT Officer`",
            explanation: "`\"$*\"` flattens all positional parameters into a single string joined by `${IFS:0:1}`. Use `\"$@\"` whenever you want one word per original argument."
          },
          {
            id: "shp-positional-q3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "shift",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this script print when run as `./args.sh w x y z`?",
            codeSnippet: {
              language: "bash",
              code: `#!/usr/bin/env bash
shift
shift 2
echo "\$0:\$1:\$#"`
            },
            options: [
              "`./args.sh:z:1`",
              "`./args.sh:y:2`",
              "`y:z:1`",
              "`./args.sh:w:1`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: Initially `$# = 4` (`w x y z`). `shift` drops `w` → (`x y z`, `$# = 3`). `shift 2` drops `x` and `y` → (`z`, `$# = 1`). `$0` never shifts, so it outputs `./args.sh:z:1`.",
              "Incorrect: Three arguments total (`1 + 2 = 3`) are shifted away, leaving only `z`, not `y z`.",
              "Incorrect: `shift` never modifies or drops `$0`.",
              "Incorrect: `w` was discarded by the first `shift`."
            ],
            answer: "`./args.sh:z:1`",
            explanation: "`shift` discards `$1` and decrements `$#`; `shift 2` discards the next two (`x`, `y`). Total dropped = 3, leaving `$1=z`, `$#=1`, and `$0=./args.sh` unchanged."
          },
          {
            id: "shp-positional-q4",
            type: "Debugging",
            difficulty: "Advanced",
            subtopic: "getopts",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A developer calls a helper function containing `while getopts \":f:\" opt; do ... done` twice in the same Bash script, but on the **second** call `getopts` exits immediately without parsing any flags. Why?",
            options: [
              "`getopts` can only be executed once per shell process.",
              "`OPTIND` is not automatically reset to `1` between function calls; adding `local OPTIND=1` fixes it.",
              "Functions cannot read `$OPTARG` without `export OPTARG`.",
              "The leading colon `:` disables repeated invocations."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `getopts` can be called arbitrarily many times as long as `OPTIND` is reset.",
              "Correct: `OPTIND` persists globally across function calls in Bash (leaving it past the end of the first call's args). Declaring `local OPTIND=1` at the top of the function resets scanning to `$1`.",
              "Incorrect: `$OPTARG` is set directly inside the active shell; `export` is unnecessary.",
              "Incorrect: The leading colon merely enables silent error handling (`?` and `:`)."
            ],
            answer: "`OPTIND` is not automatically reset to `1` between function calls; adding `local OPTIND=1` fixes it.",
            explanation: "Because `getopts` tracks progress via global `OPTIND`, always initialize `local OPTIND=1` inside any reusable function that invokes `getopts`."
          },
          {
            id: "shp-positional-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "getopts & Positional Args",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `while getopts \":u:v\" opt; do ... done`, a user executes `./tool.sh -v -u raj file1.csv`. After the loop ends, what is `$OPTIND`, and why do we run `shift $((OPTIND - 1))`?",
            options: [
              "`$OPTIND` is `3`; shifting drops `-v` and `-u` while leaving `raj` as `$1`.",
              "`$OPTIND` is `4`; shifting drops the 3 flag tokens (`-v`, `-u`, `raj`) so `file1.csv` becomes `$1`.",
              "`$OPTIND` is `5`; shifting drops everything including `file1.csv`.",
              "`$OPTIND` is `2`; shifting removes only `-v`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-u` consumes 2 positional tokens (`-u` at index 2 and `raj` at index 3), so `OPTIND` advances to `4`.",
              "Correct: `OPTIND` holds the 1-based index of the *next* argument to inspect (`file1.csv` is `$4`). `shift $((4 - 1))` = `shift 3` removes `-v`, `-u`, and `raj`, making `file1.csv` the new `$1`.",
              "Incorrect: There are only 4 arguments total, and `OPTIND` stops at the first non-option (`file1.csv` = index 4).",
              "Incorrect: Both `-v` and `-u raj` are parsed before the loop terminates."
            ],
            answer: "`$OPTIND` is `4`; shifting drops the 3 flag tokens (`-v`, `-u`, `raj`) so `file1.csv` becomes `$1`.",
            explanation: "`$OPTIND` always points to the next unprocessed argument (1-based). Subtracting 1 tells `shift` exactly how many option tokens were consumed."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 5: Input and Output
  // ============================================================================
  {
    id: "shp-t-io",
    title: "5. Input and Output",
    moduleId: "shp-mod-core",
    moduleTitle: "Module 1 · Shell Foundations, Variables & I/O",
    summary:
      "Standard file descriptors (0/1/2), echo portability pitfalls vs printf, safe input reading with read (-r, -p, -s, -t, -a), Here-Documents (<<EOF vs <<'EOF' vs <<-EOF), and Here-Strings (<<<).",
    concepts: [
      {
        id: "shp-io",
        title: "Input & Output: echo, printf, read, Here-Docs & Here-Strings",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Streams, Formatting & Redirection",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "I/O Redirection", "printf", "Here-Document"],
        definition:
          "Every UNIX process starts with three standard file descriptors: **FD 0 (`stdin`)**, **FD 1 (`stdout`)**, and **FD 2 (`stderr`)**. Shell scripts produce formatted output with `echo`/`printf`, consume interactive or piped input with `read`, and feed inline multi-line or single-line text into stdin using **Here-Documents (`<<EOF`)** and **Here-Strings (`<<<`)**.",
        whyItExists:
          "`echo` behaves inconsistently across POSIX, Dash, Bash, and BSD/macOS (especially with `-e`, `-n`, and backslashes), while naive `read` mangles backslashes and trims spaces. Mastering `printf`, `read -r`, `<<EOF` vs `<<'EOF'`, and `<<<` eliminates quoting bugs, password leaks, and brittle temporary files.",
        howItWorks:
          "### 1. `echo` Portability Pitfalls vs `printf`\n- **`echo` pitfalls**: POSIX explicitly leaves `echo -n`, `echo -e`, and strings containing `\\` or leading `-` **implementation-defined**! For example, `echo \"a\\tb\"` prints a literal backslash-t in Bash (without `-e`), yet Dash interprets `\\t` as a real TAB! Calling `echo \"$var\"` when `var=\"-n\"` swallows the output instead of printing `-n`!\n- **`printf` (POSIX Gold Standard)**: Deterministic across every shell and OS. Format string does **not** add a trailing newline automatically—always include `\\n`.\n  - Format specifiers: `%s` (string), `%d` (integer), `%f` (`%.2f` float), `%x` (hex), `%-10s` (left-aligned width 10), `%04d` (zero-padded width 4).\n  - Never pass user data directly as the format string (`printf \"$user\"` breaks if `user` contains `%s`); always write **`printf '%s\\n' \"$user\"`**.\n\n### 2. Reading Input Safely with `read`\n- **`-r` (RAW — mandatory!)**: Prevents `\\` from escaping characters or joining continuation lines.\n- **`-p \"prompt\"`**: Displays a prompt without trailing newline (Bash/Zsh/Ksh; only when stdin is a terminal; NOT POSIX).\n- **`-s`**: Silent mode—hides echoed keystrokes (passwords/tokens; remember to print `echo` afterward for a newline).\n- **`-t N`**: Timeout after `N` seconds (returns exit status `> 128` on timeout, e.g. `142`).\n- **`-n N`**: Reads exactly `N` characters (no Enter needed).\n- **`-a arr`**: Splits input on `$IFS` into an indexed Bash array `arr` (`read -ra cols <<< \"a,b,c\"` with `IFS=,`).\n- **`IFS=`**: Preserves leading and trailing whitespace instead of trimming it.\n\n### 3. Standard Redirection Order Trap (`>file 2>&1` vs `2>&1 >file`)\n- Redirections are evaluated **left to right**:\n  - `cmd >out.log 2>&1`: FD 1 → `out.log`, then FD 2 → copy of FD 1 (`out.log`). **Both** go to `out.log`!\n  - `cmd 2>&1 >out.log`: FD 2 → copy of FD 1 (terminal!), *then* FD 1 → `out.log`. **Stderr still leaks to the terminal!**\n  - Bash shorthand: `cmd &>out.log` (or `cmd &>>out.log` to append) — NOT POSIX!\n\n### 4. Here-Documents (`<<EOF` vs `<<'EOF'` vs `<<-EOF`) & Here-Strings (`<<<`)\n- **`<<EOF` (Unquoted delimiter)**: Expands `$var`, `$(cmd)`, `$((math))`, and honors `\\$` escaping inside the body.\n- **`<<'EOF'` (Single/double-quoted or `\\EOF` delimiter)**: **Zero expansion**—every `$`, `` ` ``, and `\\` stays 100% literal! Ideal for generating remote SSH scripts, YAML, or awk code.\n- **`<<-EOF` (Dash modifier)**: Strips **leading TAB (`\\t`) characters only** (NOT spaces!) so the body can be indented inside functions/loops. Combine as `<<-'EOF'` for literal + indented.\n- **Closing delimiter rule**: Must appear alone on its line at column 0 (no trailing spaces, and no leading spaces unless `<<-` with tabs).\n- **`<<< \"word\"` (Here-String, Bash/Zsh/Ksh — NOT POSIX)**: Feeds a single string directly into stdin **with an automatic trailing newline (`\\n`) appended**! That is why `wc -c <<< \"hi\"` outputs **`3`** (`h`, `i`, `\\n`), whereas `printf '%s' \"hi\" | wc -c` outputs **`2`**.",
        keyDetails: [
          "**Prefer `printf '%s\\n' \"$var\"` over `echo \"$var\"`**: Avoids Dash vs Bash `\\t`/`-e` discrepancies and the `var=\"-n\"` flag trap.",
          "**`printf` Reuses Format String**: If given extra arguments (`printf '%s\\n' a b c`), `printf` loops the format string automatically until all args are consumed.",
          "**Always Use `read -r`**: Without `-r`, a trailing backslash eats the newline and `\\t`/`\\\\` are stripped from user input.",
          "**`read -s` Needs a Manual Newline**: Silent input swallows the user's Enter key—follow it with `echo` or `printf '\\n'`.",
          "**`>file 2>&1` ≠ `2>&1 >file`**: Redirections process left-to-right; only `>file 2>&1` sends both stdout and stderr to `file`.",
          "**`<<EOF` Expands; `<<'EOF'` Does Not**: Quoting *any* character of the delimiter (`'EOF'`, `\"EOF\"`, `\\EOF`) turns off all variable and command expansion inside the here-doc.",
          "**`<<-EOF` Strips TABs Only**: Spaces before the closing `EOF` still cause `warning: here-document delimited by end-of-file`!",
          "**Here-String Appends `\\n`**: `<<< \"hi\"` always adds a trailing newline (3 bytes, not 2), and `<<<` is a Bashism (fails in Dash)."
        ],
        workedExample: {
          title: "Generating an Remote SSH Health Script Safely with `<<'EOF'` vs `<<EOF`",
          scenario:
            "On a local laptop where `HOST=prod-01` and `LOG=/var/log/app.log`, you run `cat <<EOF` vs `cat <<'EOF'` containing `echo \"$HOST $USER\"` and `date` inside `$(date)`.",
          expectedOutcome:
            "With **`<<EOF`**, the *local* shell immediately substitutes `$HOST` (`prod-01`), `$USER` (local user), and runs `$(date)` locally before sending the text. With **`<<'EOF'`**, the text arrives completely intact (`echo \"$HOST $USER\"` and `$(date)`), letting the *remote* host evaluate its own `$USER` and clock."
        },
        visual: {
          title: "Standard File Descriptors (FD 0, 1, 2) & Redirection Flow",
          caption: "How stdin sources (<, <<EOF, <<<, |) enter a process and stdout/stderr exit via >, >>, 2>, and 2>&1.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "stdin",
                title: "FD 0 · stdin",
                subtitle: "Input Sources",
                items: [
                  "< file.csv",
                  "<<EOF / <<'EOF' (heredoc)",
                  "<<< \"str\" (+ trailing \\n)",
                  "prev_cmd | (pipe)"
                ],
                tone: "accent"
              },
              {
                id: "proc",
                title: "Shell / Command",
                subtitle: "e.g. read -r / awk",
                items: [
                  "Reads byte stream from FD 0",
                  "Writes normal output → FD 1",
                  "Writes diagnostics → FD 2"
                ],
                tone: "neutral"
              },
              {
                id: "stdout",
                title: "FD 1 · stdout",
                subtitle: "Normal Output",
                items: [
                  "> out.txt (truncate)",
                  ">> out.txt (append)",
                  "| next_cmd (pipe)"
                ],
                tone: "success"
              },
              {
                id: "stderr",
                title: "FD 2 · stderr",
                subtitle: "Errors & Warnings",
                items: [
                  "2> err.txt (errors only)",
                  "2>/dev/null (discard)",
                  ">all.log 2>&1 (merge)"
                ],
                tone: "warn"
              }
            ],
            links: [
              { from: "stdin", to: "proc", label: "FD 0" },
              { from: "proc", to: "stdout", label: "FD 1" },
              { from: "proc", to: "stderr", label: "FD 2" }
            ]
          },
          components: [
            { label: "FD 0 (stdin)", desc: "Fed from keyboard TTY, `< file`, pipe `|`, here-document `<<`, or here-string `<<<`." },
            { label: "FD 1 (stdout)", desc: "Standard output channel; pipelines (`|`) and `$(...)` capture FD 1 only (NOT FD 2!)." },
            { label: "FD 2 (stderr)", desc: "Unbuffered error stream kept separate so errors don't corrupt piped data." },
            { label: "/dev/null", desc: "Kernel bit-bucket device that silently discards any bytes written to it." }
          ],
          walkthroughSteps: [
            "Shell sets up redirections left-to-right **before** invoking the command.",
            "`<<EOF` and `<<<` populate FD 0 directly without manually creating temp files.",
            "Command emits data to FD 1 and errors to FD 2 independently.",
            "Using `>out.log 2>&1` points FD 1 to `out.log` first, then duplicates FD 1's target onto FD 2."
          ]
        },
        extraVisuals: [
          {
            title: "Here-Document & Here-String Expansion Behavior",
            caption: "Comparing <<EOF, <<'EOF', <<-EOF, and <<< for variable name=\"SEBI\" and leading TABs.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "<<EOF (Unquoted Delimiter)",
                  statusNote: "Expands $var, $(cmd), $(( ))",
                  cells: [
                    { label: "Input: Hello $name", highlight: "accent" },
                    { label: "Output: Hello SEBI", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "<<'EOF' (Quoted Delimiter)",
                  statusNote: "Literal — zero expansion!",
                  cells: [
                    { label: "Input: Hello $name", highlight: "accent" },
                    { label: "Output: Hello $name", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "<<-EOF (Tab-Stripped)",
                  statusNote: "Strips leading \\t ONLY (not spaces)",
                  cells: [
                    { label: "\\t\\tIndented $name", highlight: "accent" },
                    { label: "Output: Indented SEBI", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "<<< \"hi\" (Here-String, Bash)",
                  statusNote: "Appends automatic \\n newline!",
                  cells: [
                    { label: "Bytes: 'h' 'i' '\\n'", highlight: "warn" },
                    { label: "wc -c → 3 bytes", highlight: "error" }
                  ]
                }
              ]
            },
            components: [
              { label: "<<EOF", desc: "Templates configs with local shell variables (`$HOST`, `$PORT`)." },
              { label: "<<'EOF'", desc: "Preserves remote `$variables`, awk `$1`, and backslashes untouched." },
              { label: "<<-EOF", desc: "Keeps indented scripts readable—must use literal TAB characters, never spaces." },
              { label: "<<<", desc: "Replaces `echo \"$s\" | cmd` with no extra subshell pipe, adding 1 trailing `\\n`." }
            ],
            walkthroughSteps: [
              "Inspect whether the delimiter token is quoted (`'EOF'`, `\"EOF\"`, `\\EOF`).",
              "Unquoted `<<EOF` expands variables and command substitutions line by line.",
              "Add `-` (`<<-EOF`) to strip leading TABs while keeping indentation clean.",
              "For single-line strings, use `<<< \"$str\"` (remembering it appends a trailing newline)."
            ]
          }
        ],
        comparisonTable: {
          title: "I/O Commands & Redirections Quick Reference",
          headers: ["Construct", "POSIX?", "Key Behavior", "Pitfall / Trap"],
          rows: [
            ["echo -e / -n", "No (flags undefined)", "Prints args + newline", "`echo \"$x\"` fails if `x=\"-n\"`; Dash treats `\\t` differently"],
            ["printf '%s\\n' \"$x\"", "Yes", "Exact C-like formatting (`%04d`, `%.2f`, `%-8s`)", "No auto-newline; never pass `$x` as the format arg"],
            ["read -r var", "Yes (`-r`)", "Reads 1 line literally into `var`", "Without `-r`, backslashes escape chars & join lines"],
            ["read -p / -s / -t / -a", "No (Bash ext.)", "Prompt, silent password, timeout, array split", "`-s` doesn't echo Enter; emit manual `\\n` after"],
            ["<<EOF", "Yes", "Multi-line stdin with `$var` expansion", "Closing `EOF` cannot have trailing spaces"],
            ["<<'EOF'", "Yes", "Multi-line literal stdin (no expansion)", "Quoting any char (`\\EOF`) disables all expansion"],
            ["<<-EOF", "Yes", "Strips leading TABs in body & delimiter", "Does NOT strip leading spaces!"],
            ["<<< \"str\"", "No (Bash/Zsh/Ksh)", "Feeds string + trailing `\\n` into FD 0", "`wc -c <<< \"hi\"` returns `3`, not `2`"],
            [">f 2>&1 vs 2>&1 >f", "Yes", "Merge stdout + stderr into `f`", "`2>&1 >f` sends stderr to TTY, NOT `f`!"]
          ]
        },
        examples: [
          {
            title: "Deterministic printf Formatting, echo Traps & Safe read Flags",
            description:
              "Contrasts `printf` table formatting and byte counts with `echo`, and demonstrates `IFS=, read -ra` splitting CSV input via a here-string.",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. printf: aligned columns, zero-padding, rounded float
printf "%-6s | %04d | %.2f\\n" "INFY" 7 1543.678
printf "%-6s | %04d | %.2f\\n" "TCS" 42 3912.1

# 2. Safe literal output (even when text begins with -n or has %s!)
weird="-n 100%s\\tok"
printf '%s\\n' "$weird"

# 3. Byte counts: echo vs printf vs here-string (<<< adds \\n!)
echo "echo   bytes: $(echo "hi" | wc -c | tr -d ' ')"
echo "printf bytes: $(printf '%s' "hi" | wc -c | tr -d ' ')"
echo "hstr   bytes: $(wc -c <<< "hi" | tr -d ' ')"

# 4. read -r with custom IFS into array (<<< feeds stdin with no pipe subshell!)
IFS=',' read -r -a cols <<< 'NSE,INFY,120\\nraw'
echo "col0=\${cols[0]} col1=\${cols[1]} col2=\${cols[2]}"`,
            output: `INFY   | 0007 | 1543.68
TCS    | 0042 | 3912.10
-n 100%s\\tok
echo   bytes: 3
printf bytes: 2
hstr   bytes: 3
col0=NSE col1=INFY col2=120\\nraw`
          },
          {
            title: "Here-Documents (<<EOF vs <<'EOF') & Redirection Order (>file 2>&1)",
            description:
              "Proves variable expansion control between `<<EOF` and `<<'EOF'`, shows why `>file 2>&1` differs from `2>&1 >file`, and uses `read -r` with `-d` / `-t` safely.",
            language: "bash",
            code: `#!/usr/bin/env bash
exchange="NSE"

# Unquoted delimiter: expands \$exchange
cat <<EOF
Unquoted heredoc: exchange=$exchange
EOF

# Single-quoted delimiter: literal \$exchange (great for remote SSH scripts!)
cat <<'EOF'
Quoted heredoc:   exchange=$exchange
EOF

# Redirection order demonstration
emit() { echo "OUT"; echo "ERR" >&2; }

emit > /tmp/ok.log 2>&1
echo "Correct (>f 2>&1): [$(tr '\\n' ' ' < /tmp/ok.log)]"

echo "Wrong (2>&1 >f) stderr goes to terminal:"
emit 2>&1 > /tmp/only_out.log
echo "only_out.log holds: [$(cat /tmp/only_out.log)]"
rm -f /tmp/ok.log /tmp/only_out.log`,
            output: `Unquoted heredoc: exchange=NSE
Quoted heredoc:   exchange=$exchange
Correct (>f 2>&1): [OUT ERR ]
Wrong (2>&1 >f) stderr goes to terminal:
ERR
only_out.log holds: [OUT]`
          }
        ],
        prosCons: {
          advantages: [
            "`printf` guarantees identical output on Bash, Dash, Zsh, Linux, and macOS with exact numeric/column formatting.",
            "Here-documents (`<<'EOF'`) embed clean multi-line templates, SQL queries, and remote scripts without ugly quote-escaping.",
            "Here-strings (`<<<`) avoid spawning an extra subshell pipeline compared to `echo \"$s\" | read`."
          ],
          disadvantages: [
            "Using `echo` with dynamic variables containing `-n`, `-e`, or backslashes produces subtle cross-shell bugs.",
            "Here-strings (`<<<`) and `read -p/-s/-t/-a` are Bashisms that fail under strict POSIX `dash`.",
            "Reversing `>file 2>&1` to `2>&1 >file` silently sends error logs to the wrong destination."
          ],
          useCases: [
            "Generating formatted audit tables and CSV/JSON payloads with `printf`.",
            "Prompting securely for passwords/tokens with `read -r -s -p \"Token: \" tok && echo`.",
            "Passing inline SQL (`psql <<EOF`) or remote commands (`ssh host bash -s <<'EOF'`) cleanly."
          ]
        },
        examPoints: [
          "**`echo -e` and `echo -n` are NOT POSIX-portable**—use **`printf '%s\\n' \"$var\"`** (and note `printf` does NOT auto-append a newline).",
          "**`read -r`** prevents backslash escaping/line-continuation; **`-p`** prompts, **`-s`** hides input (passwords), **`-t`** sets timeout, **`-a`** splits into an array.",
          "**`>file 2>&1`** merges stdout and stderr into `file`; **`2>&1 >file`** leaves stderr on the terminal (left-to-right evaluation!).",
          "**`<<EOF`** expands `$var` and `$(cmd)`; **`<<'EOF'`** (or `<<\"EOF\"` / `<<\\EOF`) suppresses ALL expansion.",
          "**`<<-EOF`** strips leading **TABs only** (never spaces).",
          "**`<<< \"hi\"`** (Here-String, non-POSIX) sends `hi\\n` (3 bytes, trailing newline included!) to stdin."
        ],
        relatedConceptIds: ["shp-variables", "shp-loops", "shp-fundamentals"],
        quickRevision: [
          {
            id: "shp-io-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Here-String & printf",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What are the three numbers printed by this command sequence?",
            codeSnippet: {
              language: "bash",
              code: `a=$(printf '%s' "SEBI" | wc -c | tr -d ' ')
b=$(echo "SEBI" | wc -c | tr -d ' ')
c=$(wc -c <<< "SEBI" | tr -d ' ')
echo "$a $b $c"`
            },
            options: [
              "`4 4 4`",
              "`4 5 5`",
              "`4 5 4`",
              "`5 5 5`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Both `echo` and `<<<` append a trailing newline character (`\\n`), adding 1 byte.",
              "Correct: `printf '%s' \"SEBI\"` emits exactly 4 bytes (`S E B I`). `echo \"SEBI\"` emits 5 bytes (`SEBI\\n`). Here-string `<<< \"SEBI\"` also appends a newline, giving 5 bytes.",
              "Incorrect: Unlike raw `printf '%s'`, Bash's here-string `<<<` always appends a trailing `\\n`.",
              "Incorrect: `printf '%s'` does NOT add a trailing newline."
            ],
            answer: "`4 5 5`",
            explanation: "Both `echo` and Bash here-strings (`<<<`) append a trailing newline (`\\n`). Only `printf '%s'` writes the exact 4 bytes of `SEBI`."
          },
          {
            id: "shp-io-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Redirection Order",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An engineer runs `backup.sh 2>&1 > /var/log/backup.log` in cron, expecting both stdout and stderr in `backup.log`, yet errors still trigger cron email (stderr). Why?",
            options: [
              "`2>&1` can only redirect stdout to stderr, never stderr to stdout.",
              "Redirections are evaluated left-to-right: `2>&1` first points stderr to the *original* stdout (TTY/cron pipe), and only then does `>backup.log` redirect stdout.",
              "Cron ignores `2>&1` unless `chmod +w` is set on stderr.",
              "It should be written `2>1 > /var/log/backup.log`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `2>&1` literally redirects FD 2 (stderr) to whatever FD 1 (stdout) currently refers to.",
              "Correct: Order matters! `2>&1` copies FD 1 *before* FD 1 is redirected to the log file, so FD 2 stays pointing at the terminal/cron pipe. Fix: `backup.sh > /var/log/backup.log 2>&1`.",
              "Incorrect: Cron executes the command with standard POSIX redirection semantics.",
              "Incorrect: `2>1` omits `&` and creates a literal file named `1`!"
            ],
            answer: "Redirections are evaluated left-to-right: `2>&1` first points stderr to the *original* stdout (TTY/cron pipe), and only then does `>backup.log` redirect stdout.",
            explanation: "Always put file redirection first, then duplicate: `cmd >file 2>&1` (or Bash-only `cmd &>file`)."
          },
          {
            id: "shp-io-q3",
            type: "Output-Based",
            difficulty: "Beginner",
            subtopic: "Here-Document",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "With `ENV=staging`, what does `cat <<'END'` print for the line `target=$ENV`?",
            codeSnippet: {
              language: "bash",
              code: `ENV=staging
cat <<'END'
target=$ENV
END`
            },
            options: [
              "`target=staging`",
              "`target=$ENV`",
              "`target=` (empty)",
              "Syntax error because single quotes are forbidden on delimiters."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Expansion occurs only when the delimiter is unquoted (`<<END`).",
              "Correct: Quoting the delimiter (`'END'`, `\"END\"`, or `\\END`) disables all parameter, arithmetic, and command substitution inside the here-document.",
              "Incorrect: `$ENV` is not evaluated at all.",
              "Incorrect: Quoting the delimiter is standard POSIX syntax."
            ],
            answer: "`target=$ENV`",
            explanation: "Quoting any character in a here-doc delimiter (`<<'END'`) makes the entire body literal—essential when sending scripts containing remote `$variables` over SSH."
          },
          {
            id: "shp-io-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "read Flags",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which combination of `read` flags reads a secret API token **without echoing keystrokes**, **without interpreting backslashes**, and **timing out after 15 seconds**?",
            options: [
              "`read -q -e -w 15 token`",
              "`read -r -s -t 15 token`",
              "`read -n -p -t 15 token`",
              "`read -r -a -t 15 token`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `-q`, `-e`, and `-w` are not the Bash flags for raw/silent/timeout input.",
              "Correct: `-r` keeps backslashes literal (raw), `-s` enables silent mode (no terminal echo), and `-t 15` aborts after 15 seconds.",
              "Incorrect: `-n` expects a character count and `-p` expects a prompt string; neither hides typed input.",
              "Incorrect: `-a` reads into an array and still echoes characters on screen."
            ],
            answer: "`read -r -s -t 15 token`",
            explanation: "Memorize `read` core flags: `-r` raw, `-s` silent, `-p` prompt, `-t` timeout, `-n` char count, `-a` array."
          },
          {
            id: "shp-io-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Here-Document Indentation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Inside an indented function, a developer writes `cat <<-EOF` indented with **4 spaces** before each line and before `EOF`. What happens?",
            options: [
              "Both leading spaces and tabs are stripped cleanly.",
              "The script works identically to `<<-EOF` with tabs.",
              "It fails / warns about missing delimiter because `<<-` strips only **leading TAB characters (`\\t`)**, not spaces.",
              "It strips 4 spaces from every line because the first line sets the indent width."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: POSIX `<<-` strips ASCII TAB (`0x09`) characters exclusively—never space (`0x20`).",
              "Incorrect: Spaces prevent the closing `EOF` from matching column 0.",
              "Correct: Because `<<-` strips ONLY leading TABs, the space-indented `EOF` is never recognized as the closing delimiter, causing EOF warning/error.",
              "Incorrect: Shells do not implement Python-style indentation width inference."
            ],
            answer: "It fails / warns about missing delimiter because `<<-` strips only **leading TAB characters (`\\t`)**, not spaces.",
            explanation: "When using `<<-EOF` inside indented blocks, configure your editor to emit literal TABs for the here-doc lines and delimiter—or use column-0 `<<EOF`."
          }
        ]
      }
    ]
  },


  // ============================================================================
  // MODULE 2: Control Flow, Functions, Arrays & Strings
  // TOPIC 6: Conditional Statements
  // ============================================================================
  {
    id: "shp-t-conditionals",
    title: "6. Conditional Statements",
    moduleId: "shp-mod-flow",
    moduleTitle: "Module 2 · Control Flow, Functions, Arrays & Strings",
    summary:
      "Branching with if/elif/else/fi, POSIX test / [ ] vs Bash [[ ]] and (( )), numeric vs string vs file test operators, and multi-branch glob dispatch with case ... esac.",
    concepts: [
      {
        id: "shp-conditionals",
        title: "Conditionals: if/elif/else, [ ] vs [[ ]], Test Operators & case",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Branching & Test Expressions",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Conditionals", "test", "case"],
        definition:
          "Shell conditionals evaluate the **exit status** of a command—NOT a boolean data type (`true`/`false` keywords do not exist; `0` means **true/success** and non-zero `1–255` means **false/failure**!). The primary branching constructs are `if / elif / else / fi` (paired with `[ ]`, `[[ ]]`, or `(( ))`) and `case ... esac` (pattern-matched multi-way switch).",
        whyItExists:
          "Automation scripts must guard against missing files, invalid numeric thresholds, empty variables, and distinct subcommands (`start|stop|status`). Knowing the exact boundary between POSIX `[ ]` (actually the `test` command) and Bash `[[ ]]` prevents classic word-splitting, redirection (`<`), and numeric-vs-lexicographic bugs.",
        howItWorks:
          "### 1. Exit-Status Logic (Opposite of C/Java!)\n- `if cmd; then ... elif cmd2; then ... else ... fi`: executes the `then` branch when `cmd` exits with **`0`**.\n- Notice the mandatory spaces around `[` and `]`: `[` is literally a command name (usually a builtin + `/usr/bin/[`), so `[$a=1]` fails with `command not found`!\n- Always end `if` with `fi`; pair `&&` (run RHS only if exit 0) and `||` (run RHS only if exit ≠ 0) for concise short-circuit guards.\n\n### 2. POSIX `[ ]` (`test`) vs Bash `[[ ]]` vs Arithmetic `(( ))`\n- **`[ ... ]` (POSIX `test` command)**: Runs normal word splitting and globbing on unquoted variables! Empty unquoted `[ $x = \"a\" ]` expands to `[ = \"a\" ]` → `unary operator expected`. Inside `[ ]`, `<` and `>` are parsed as **file redirections** unless escaped (`\\<`, `\\>`), and `&&`/`||` split commands (use `-a`/`-o`—or better, `[ ... ] && [ ... ]`).\n- **`[[ ... ]]` (Bash/Zsh/Ksh keyword, NOT POSIX)**: Suppresses word splitting and globbing on the **left** side (so `[[ -z $empty ]]` never crashes), allows `&&`, `||`, `!`, and `<`/`>` **without escaping**, supports **glob patterns** on unquoted RHS (`[[ $file == *.log ]]`), and supports **extended regex** via `=~` (`[[ $s =~ ^[0-9]+$ ]]`). **Quoting trap**: `[[ $file == \"*.log\" ]]` checks for a literal asterisk—never quote the pattern or regex!\n- **`(( ... ))` (Arithmetic evaluation, Bash/Ksh/Zsh)**: Lets you use C-style `<`, `<=`, `>`, `>=`, `==`, `!=`, `&&`, `||` without `$` prefixes! Evaluates true (exit `0`) when expression is **non-zero** (just like C integers—opposite of shell exit codes!).\n\n### 3. Three Test Operator Families\n- **Numeric (inside `[ ]` or `[[ ]]`)**: `-eq` (`==`), `-ne` (`!=`), `-lt` (`<`), `-le` (`<=`), `-gt` (`>`), `-ge` (`>=`). Trap: `[[ \"10\" > \"2\" ]]` is **FALSE** because `>` compares strings lexicographically (`'1' < '2'`)!\n- **String**: `=` (POSIX; `==` is Bashism inside `[ ]`), `!=`, `<`, `>`, **`-z \"$s\"`** (true if length 0 / empty), **`-n \"$s\"`** (true if length > 0; **ALWAYS quote `$s` inside `[ -n $s ]`** because unquoted `[ -n ]` is ALWAYS true!).\n- **File Tests**: `-e` (exists, any type), `-f` (regular file), `-d` (directory), `-L` (symlink), `-r`/`-w`/`-x` (readable/writable/executable by current user), **`-s`** (exists AND size > 0 bytes), `f1 -nt f2` (newer than), `f1 -ot f2` (older than).\n\n### 4. `case ... esac` Pattern Dispatch\n- Uses **glob patterns** (NOT regex!): `*`, `?`, `[0-9]`, alternation with `|` (e.g., `start|restart)`).\n- POSIX terminator: **`;;`** breaks out of `case` (like C `break`).\n- Bash 4.0+ fall-through terminators: **`; &`** (`;&`) falls directly into the next clause's body without testing its pattern; **`;;&`** continues testing subsequent patterns!",
        keyDetails: [
          "**`0` = True, Non-Zero = False**: Shell `if` tests command exit status (`0` succeeds), the exact inverse of C/Java booleans (except inside `(( ... ))`, where non-zero integer = exit `0`/true!).",
          "**Spaces Around `[` and `]` Are Mandatory**: `[` is a command; `[ \"$a\" = \"b\" ]` works, `[\"$a\"=\"b\"]` crashes.",
          "**Never Mix String `<`/`>` with Numeric `-lt`/`-gt`**: `\"10\"` is lexicographically *less than* `\"2\"` (`'1' < '2'`), whereas `10 -gt 2` is **true**.",
          "**Unquoted `[ -n $empty ]` Bug**: Expands to `[ -n ]`, which POSIX evaluates as a single non-empty string `\"-n\"` → **TRUE**! Always quote `\"$empty\"` or use `[[ -n $empty ]]`.",
          "**Quoting RHS in `[[ ]]` Disables Glob/Regex**: `[[ $x == *.csv ]]` matches globs; `[[ $x == \"*.csv\" ]]` matches a literal asterisk.",
          "**POSIX `=` vs Bash `==`**: Inside `[ ]`, always use single `=`; `==` fails under Ubuntu's `dash`.",
          "**`case` Uses Globs, Not Regex**: `*.log)` matches logs, whereas `.*\\.log)` looks for a literal dot-star!",
          "**`if [ cmd ]` Anti-Pattern**: Never wrap a command in `[ ]`—write `if grep -q foo file; then`, NOT `if [ grep -q foo file ]; then`!"
        ],
        workedExample: {
          title: "Numeric vs Lexicographic Comparison Trap (`10` vs `2`)",
          scenario:
            "A monitoring script checks whether disk alert threshold `VAL=\"10\"` exceeds `LIMIT=\"2\"` using (a) `[ \"$VAL\" -gt \"$LIMIT\" ]`, (b) `[[ \"$VAL\" > \"$LIMIT\" ]]`, and (c) `(( VAL > LIMIT ))`.",
          expectedOutcome:
            "(a) `-gt` compares integers → `10 > 2` is **TRUE** (exit 0). (b) `>` inside `[[ ]]` compares ASCII strings character-by-character → `'1'` (49) < `'2'` (50), so **FALSE** (exit 1)! (c) `(( VAL > LIMIT ))` compares integers → `10 > 2` is **TRUE** (exit 0)."
        },
        visual: {
          title: "Conditional Operator Dispatch Decision Tree",
          caption: "Selecting POSIX [ ], Bash [[ ]], arithmetic (( )), or case ... esac based on portability and comparison type.",
          spec: {
            kind: "tree",
            viewBoxWidth: 720,
            viewBoxHeight: 260,
            nodes: [
              { id: "root", x: 360, y: 34, label: "Need Branching?", sub: "Exit 0 = true", highlight: "accent" },
              { id: "multi", x: 110, y: 125, label: "Multi-Pattern?", sub: "CLI cmd / glob", highlight: "success" },
              { id: "math", x: 280, y: 125, label: "Integer Math?", sub: "10 > 2 (Bash)", highlight: "warn" },
              { id: "strfile", x: 470, y: 125, label: "String / File?", sub: "-f -d -z -n", highlight: "accent" },
              { id: "posix", x: 385, y: 215, label: "POSIX [ ... ]", sub: "Quote \"$v\" · use =", highlight: "success" },
              { id: "bash", x: 565, y: 215, label: "Bash [[ ... ]]", sub: "&& || =~ glob safe", highlight: "accent" },
              { id: "case", x: 110, y: 215, label: "case $x in ... esac", sub: "start|stop) ;;", highlight: "success" },
              { id: "arith", x: 280, y: 215, label: "(( a > b ))", sub: "Non-zero = exit 0", highlight: "warn" }
            ],
            edges: [
              { from: "root", to: "multi", label: "3+ choices" },
              { from: "root", to: "math", label: "numbers" },
              { from: "root", to: "strfile", label: "text/paths", highlight: true },
              { from: "multi", to: "case", highlight: true },
              { from: "math", to: "arith", highlight: true },
              { from: "strfile", to: "posix", label: "#!/bin/sh" },
              { from: "strfile", to: "bash", label: "bash", highlight: true }
            ]
          },
          components: [
            { label: "case ... esac", desc: "Cleanest multi-branch matcher using glob patterns (`start|restart`, `*.csv`, `*`)." },
            { label: "(( ... ))", desc: "C-style integer arithmetic test in Bash/Ksh/Zsh; returns exit 0 if expression ≠ 0." },
            { label: "[ ... ] (test)", desc: "Mandatory for strict POSIX `/bin/sh` portability; requires quoting every `$var`." },
            { label: "[[ ... ]]", desc: "Safer Bash keyword supporting `&&`, `||`, glob RHS, and `=~` regex without word-splitting." }
          ],
          walkthroughSteps: [
            "Start with the question: multi-way string match, integer math, or string/file condition?",
            "Use `case ... esac` for CLI commands (`start|stop|status`) and glob suffixes (`*.log`).",
            "Use `(( a > b ))` (Bash) or `[ \"$a\" -gt \"$b\" ]` (POSIX) for integer comparisons.",
            "Choose `[ ]` for portable `#!/bin/sh` scripts, and `[[ ]]` for richer, safer Bash scripts."
          ]
        },
        comparisonTable: {
          title: "[ ] vs [[ ]] vs (( )) & Essential Test Operators",
          headers: ["Category", "POSIX `[ ]`", "Bash `[[ ]]`", "Trap / Meaning"],
          rows: [
            ["Portability", "Yes (every `sh`)", "No (Bash/Zsh/Ksh)", "`[[` crashes in Ubuntu `dash`"],
            ["Word-split / Glob LHS", "YES (must quote!)", "NO (safe unquoted)", "`[ -n $empty ]` falsely returns TRUE!"],
            ["Logical AND / OR", "`&&` outside: `[ ] && [ ]`", "`&&` and `||` inside", "`-a`/`-o` inside `[ ]` are deprecated/ambiguous"],
            ["String Equality", "`=` (`!=`)", "`=` or `==` (glob RHS)", "Quote RHS in `[[ ]]` for literal compare"],
            ["Regex Match", "Unsupported", "`[[ $s =~ ^[0-9]+$ ]]`", "Do NOT quote regex pattern; captures in `BASH_REMATCH`"],
            ["Numeric Compare", "`-eq -ne -lt -le -gt -ge`", "Same (`(( ))` uses `< >`)", "`>` inside `[ ]` redirects to a file!"],
            ["String Empty/Non-Empty", "`-z \"$s\"` / `-n \"$s\"`", "`-z $s` / `-n $s`", "`-z` = zero length; `-n` = non-zero length"],
            ["File Existence / Size", "`-e` `-f` `-d` `-L` `-s`", "Same", "`-s` = exists AND non-empty (> 0 bytes)"],
            ["File Permissions / Age", "`-r` `-w` `-x` `-nt` `-ot`", "Same", "`-nt` = newer than; `-ot` = older than"]
          ]
        },
        examples: [
          {
            title: "Numeric vs String Traps, [[ ]] Glob/Regex & File Tests",
            description:
              "Shows why `10 -gt 2` differs from `\"10\" > \"2\"`, proves unquoted `[ -n $unset_var ]` is falsely TRUE, and demonstrates `[[ =~ ]]` plus `-f`/`-s`/`-d` checks.",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. Numeric (-gt) vs Lexicographic (>) trap
[ "10" -gt "2" ] && echo "Numeric: 10 > 2 (TRUE)"
[[ "10" > "2" ]] && echo "Lex: 10 > 2" || echo "Lex: '10' < '2' (FALSE!)"

# 2. Arithmetic (( )): non-zero result => exit status 0 (true)
x=10; y=2
if (( x > y && x % 2 == 0 )); then
  echo "Arith: x=$x is even and > y=$y"
fi

# 3. Unquoted [ -n ] trap!
unset empty_var
if [ -n $empty_var ]; then
  echo "TRAP: unquoted [ -n \\$empty_var ] evaluated TRUE!"
fi
if [ -z "$empty_var" ]; then
  echo "SAFE: quoted [ -z \\"\\$empty_var\\" ] evaluated TRUE"
fi

# 4. Bash [[ ]] glob and regex (do NOT quote pattern/regex!)
file="sebi_audit.csv"
[[ $file == *.csv ]] && echo "Glob matched CSV: $file"
[[ $file =~ ^sebi_[a-z]+\\.csv$ ]] && echo "Regex matched: $file"

# 5. File tests
[ -d /tmp ] && echo "/tmp is a directory"
[ -s /etc/hosts ] && echo "/etc/hosts exists and is non-empty"`,
            output: `Numeric: 10 > 2 (TRUE)
Lex: '10' < '2' (FALSE!)
Arith: x=10 is even and > y=2
TRAP: unquoted [ -n $empty_var ] evaluated TRUE!
SAFE: quoted [ -z "$empty_var" ] evaluated TRUE
Glob matched CSV: sebi_audit.csv
Regex matched: sebi_audit.csv
/tmp is a directory
/etc/hosts exists and is non-empty`
          },
          {
            title: "Multi-Way Glob Dispatch with case ... esac",
            description:
              "Demonstrates alternation (`start|restart`), character class globs (`[0-9]*`), extension globs (`*.log`), and default wildcard fallback (`*`).",
            language: "bash",
            code: `#!/usr/bin/env bash
dispatch() {
  local action="$1"
  case "$action" in
    start|restart) echo "Action: booting service ($action)" ;;
    stop)          echo "Action: graceful shutdown" ;;
    *.log)         echo "File:   rotating log $action" ;;
    [0-9]*)        echo "ID:     numeric ticket #$action" ;;
    "")            echo "Empty:  no command supplied" ;;
    *)             echo "Unknown: $action" ;;
  esac
}

for cmd in start app.log 4042 "" status; do
  dispatch "$cmd"
done`,
            output: `Action: booting service (start)
File:   rotating log app.log
ID:     numeric ticket #4042
Empty:  no command supplied
Unknown: status`
          }
        ],
        prosCons: {
          advantages: [
            "`[[ ]]` eliminates 90% of quoting bugs, supports `&&`/`||`, globs, and regex natively inside Bash.",
            "`case ... esac` is cleaner, faster, and strictly POSIX-portable for matching multiple literals or glob patterns.",
            "`(( ... ))` makes integer comparisons readable with natural `<`, `>`, `<=`, `>=` operators."
          ],
          disadvantages: [
            "`[[ ]]` and `(( ))` fail in strict POSIX `dash` (`#!/bin/sh`).",
            "Using `>` inside `[ ]` silently creates an empty file instead of comparing strings!",
            "Shell arithmetic `(( ))` handles integers only—no floating-point comparisons (use `awk` or `bc`)."
          ],
          useCases: [
            "Pre-flight guards: `[[ -f \"$cfg\" && -r \"$cfg\" ]] || exit 1`.",
            "Init/CLI subcommand routers using `case \"$1\" in start|stop|status) ... esac`.",
            "Threshold alerts on disk, CPU, or HTTP codes using `(( code >= 500 ))`."
          ]
        },
        examPoints: [
          "Shell `if` checks **exit status `0` = true**, non-zero = false; inside **`(( ))`**, non-zero *value* returns exit status `0` (true).",
          "**`[ \"$a\" -gt \"$b\" ]`** compares integers; **`[[ \"$a\" > \"$b\" ]]`** compares strings lexicographically (`\"10\" < \"2\"`!).",
          "Inside POSIX **`[ ]`**, unescaped **`<` and `>` act as file redirections**, NOT string comparisons!",
          "Always quote inside `[ ]`: unquoted **`[ -n $unset ]`** collapses to `[ -n ]` and evaluates **TRUE**!",
          "In Bash **`[[ $x == \"$pat\" ]]`**, quoting the RHS disables glob/regex matching.",
          "**`case ... esac`** uses **glob patterns** (`*`, `?`, `[a-z]`, `|`), NOT regular expressions; `;;` stops matching."
        ],
        relatedConceptIds: ["shp-types", "shp-loops", "shp-strings"],
        quickRevision: [
          {
            id: "shp-conditionals-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Numeric vs String Comparison",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Bash snippet print?",
            codeSnippet: {
              language: "bash",
              code: `a=100
b=20
if [[ "$a" > "$b" ]]; then echo "S1"; else echo "S2"; fi
if [ "$a" -gt "$b" ]; then echo "N1"; else echo "N2"; fi`
            },
            options: [
              "`S1` then `N1`",
              "`S2` then `N1`",
              "`S1` then `N2`",
              "`S2` then `N2`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `[[ \"$a\" > \"$b\" ]]` performs **lexicographic** (ASCII) comparison, where `'1'` < `'2'`, so `\"100\" > \"20\"` is false (`S2`).",
              "Correct: String-wise `\"100\" < \"20\"` prints `S2`. Numerically `100 > 20` prints `N1`.",
              "Incorrect: Both tests are inverted in this option.",
              "Incorrect: `-gt` performs integer arithmetic comparison, so `100 -gt 20` is true (`N1`)."
            ],
            answer: "`S2` then `N1`",
            explanation: "Always use `-eq/-ne/-lt/-le/-gt/-ge` (or `(( ))`) for numbers. `>` in `[[ ]]` compares characters alphabetically from left to right."
          },
          {
            id: "shp-conditionals-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "POSIX [ ] Redirection Bug",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A POSIX script runs `if [ \"apple\" < \"banana\" ]; then echo yes; fi`. What happens unexpectedly?",
            options: [
              "Prints `yes` cleanly because `<` is string less-than in POSIX `test`.",
              "Fails with `banana: No such file or directory` because `<` is parsed as stdin redirection before `[` runs!",
              "Prints nothing because `\"apple\"` is greater than `\"banana\"`.",
              "Prints a syntax error requiring `(( ))`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `<` is NOT a `test` operator unless escaped (`\\<`) or placed inside Bash's `[[ ]]` keyword.",
              "Correct: Because `[` is an ordinary command, the shell processes unescaped `< banana` as **input redirection** from a file named `banana`!",
              "Incorrect: Redirection fails first (or if `banana` existed, `[ \"apple\" ]` would be tested!).",
              "Incorrect: `<` is valid redirection syntax, not a shell syntax error."
            ],
            answer: "Fails with `banana: No such file or directory` because `<` is parsed as stdin redirection before `[` runs!",
            explanation: "Inside `[ ]`, escape `\\<` and `\\>` (or switch to `#!/usr/bin/env bash` with `[[ ]]`). Similarly, unescaped `>` inside `[ ]` truncates/creates a file!"
          },
          {
            id: "shp-conditionals-q3",
            type: "Output-Based",
            difficulty: "Advanced",
            subtopic: "Unquoted [ -n ] Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed when `name` is empty (`name=\"\"`)?",
            codeSnippet: {
              language: "bash",
              code: `name=""
if [ -n $name ]; then echo "SET"; else echo "EMPTY"; fi`
            },
            options: [
              "`EMPTY`",
              "`SET`",
              "Runtime error: unary operator expected",
              "Prints nothing"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: That only happens if `$name` is double-quoted: `[ -n \"$name\" ]`.",
              "Correct: Unquoted `$name` vanishes completely, leaving `[ -n ]`! POSIX `test` with a single argument returns TRUE whenever that string (`\"-n\"`) is non-empty!",
              "Incorrect: `[ = \"x\" ]` fails with `unary operator expected`, whereas `[ -n ]` is valid 1-argument `test` syntax!",
              "Incorrect: The `if` branch definitely executes."
            ],
            answer: "`SET`",
            explanation: "Classic shell trap: `[ -n ]` evaluates the literal 2-char string `\"-n\"` as non-empty → exit `0` (TRUE). Always quote `\"$name\"`!"
          },
          {
            id: "shp-conditionals-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "case Glob Matching",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Bash, what does `x=\"report.pdf\"; case \"$x\" in *.csv) echo A;; *.[pt]df) echo B;; *) echo C;; esac` print?",
            options: [
              "`A`",
              "`B`",
              "`C`",
              "`B` followed by `C`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `report.pdf` does not end with `.csv`.",
              "Correct: `*.[pt]df` matches any string ending in `.pdf` or `.tdf`, printing `B`, and `;;` terminates the `case` statement.",
              "Incorrect: `*.[pt]df` matches before the fallback `*` pattern is reached.",
              "Incorrect: `;;` exits `case` immediately; fall-through only happens with Bash 4+ `;&` or `;;&`."
            ],
            answer: "`B`",
            explanation: "`case` patterns use shell globs (`*`, `?`, `[pt]`), evaluated top-to-bottom until the first match; `;;` prevents fall-through."
          },
          {
            id: "shp-conditionals-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Arithmetic (( )) vs Exit Codes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): `if (( 0 )); then echo T; else echo F; fi` prints `F`.\nReason (R): Inside `(( ... ))`, the arithmetic value `0` represents *false* and therefore yields shell exit status `1`.",
            options: [
              "Both A and R are true, and R explains A.",
              "Both A and R are true, but R does not explain A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `(( 0 ))` evaluates to integer zero (C-style false), which sets `$? = 1`, causing `if` to take the `else` branch and print `F`!",
              "Incorrect: R directly explains why `if (( 0 ))` executes `else`.",
              "Incorrect: R is completely true—`(( 5 ))` returns exit `0` and `(( 0 ))` returns exit `1`.",
              "Incorrect: Both statements are true."
            ],
            answer: "Both A and R are true, and R explains A.",
            explanation: "Keep shell exit codes (`0` = true) distinct from `(( ))` arithmetic expressions (non-zero integer = true → sets exit status `0`; `0` = false → sets exit status `1`)."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 7: Loops
  // ============================================================================
  {
    id: "shp-t-loops",
    title: "7. Loops",
    moduleId: "shp-mod-flow",
    moduleTitle: "Module 2 · Control Flow, Functions, Arrays & Strings",
    summary:
      "Iteration via for-in, C-style for (( )), while, until, nested break/continue N, the safe while IFS= read -r line pattern versus broken for x in $(cat file), and the pipe-subshell variable loss trap.",
    concepts: [
      {
        id: "shp-loops",
        title: "Loops: for, while, until, break/continue & Safe Line Reading",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Iteration & Stream Traps",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Loops", "IFS read", "Subshell Trap"],
        definition:
          "Shell loops repeat blocks of commands across lists (`for ... in`), numeric counters (C-style `for (( ))`), or exit-status conditions (`while` runs while exit status is `0`; `until` runs *until* exit status becomes `0`). Safe file iteration uses **`while IFS= read -r line`**—never `for line in $(cat file)`.",
        whyItExists:
          "Batch processing logs, CSVs, servers, and files requires reliable iteration even when lines contain spaces, tabs, backslashes, or `*` wildcards—and without silently losing counter variables inside pipeline subshells.",
        howItWorks:
          "### 1. Five Core Loop Forms\n- **`for item in list; do ... done`**: Iterates over generated words. Use `\"$@\"` for script args, `*.csv` for files (never parse `ls`!), or `{1..5}` / `{0..10..2}` in Bash (step requires Bash 4.0+).\n- **C-Style `for (( i=0; i<n; i++ )); do ... done`** (Bash/Ksh/Zsh, NOT POSIX): Ideal for numeric counters and array indices without spawning `seq`.\n- **`while cond; do ... done`**: Repeats as long as `cond` exits with **`0`** (true). `while true; do ... done` (or `while :;`) creates an infinite daemon loop.\n- **`until cond; do ... done`**: Repeats as long as `cond` exits **non-zero** (false)—stops the moment `cond` succeeds (`0`). Ideal for polling a port or service until ready!\n- **Loop Control**: `break` exits the innermost loop; **`break 2`** exits 2 nested loops at once! `continue` skips to the next iteration; **`continue 2`** jumps straight to the next iteration of the enclosing outer loop!\n\n### 2. Broken `for x in $(cat file)` vs Safe `while IFS= read -r line`\nSuppose `files.txt` contains `Q1 report.pdf` and `note *.txt`:\n- **Broken `for x in $(cat files.txt)`**: (1) Reads the **entire** file into memory; (2) splits on spaces/tabs/newlines (breaking `Q1 report.pdf` into 2 iterations!); (3) expands `*` glob into every filename in the current directory!; (4) strips nothing consistently.\n- **Safe `while IFS= read -r line || [[ -n \"$line\" ]]; do ... done < files.txt`**:\n  - **`IFS=`** (scoped only to `read`) stops trimming leading/trailing spaces and tabs.\n  - **`-r`** preserves literal backslashes `\\` (disables line continuation).\n  - **`|| [[ -n \"$line\" ]]`** guarantees the **last line is still processed** even if the file lacks a trailing newline `\\n` (`read` returns exit `1` on EOF even after populating `$line`!).\n  - **`< file`** redirects directly into the loop in the **current shell** (no extra `cat`, no subshell!).\n\n### 3. The Classic Pipeline Subshell Trap\n- `count=0; cat data.txt | while IFS= read -r line; do ((count++)); done; echo \"$count\"`\n- **Prints `0` in Bash!** Because each side of `|` executes in a **child subshell** (unless `shopt -s lastpipe` is enabled in non-interactive Bash with job control off). Modifications to `count` vanish when the pipe finishes!\n- **Fixes**: (1) Redirect from file `< data.txt`, or (2) use **Process Substitution** `while ...; do ((count++)); done < <(some_cmd)` (keeps `while` in the parent shell!).",
        keyDetails: [
          "**`while` vs `until`**: `while` loops while exit status is **`0`**; `until` loops while exit status is **non-zero** (stops on `0`).",
          "**Never Write `for line in $(cat file)`**: It word-splits on spaces, expands globs (`*`), buffers the entire file in RAM, and breaks filenames with spaces.",
          "**Gold-Standard File Reader**: `while IFS= read -r line || [[ -n \"$line\" ]]; do ... done < \"$file\"` handles spaces, backslashes, and missing final newline.",
          "**Pipeline Subshell Trap**: `cmd | while read ...; do ((n++)); done` loses `n` in Bash! Use **`done < <(cmd)`** (process substitution) instead.",
          "**`break N` & `continue N`**: Accepts an integer level `N >= 1` to break/continue `N` enclosing nested loops simultaneously.",
          "**Brace Expansion `{1..$n}` Fails in Bash**: Brace expansion happens *before* variable expansion! Use `for ((i=1; i<=n; i++))` instead of `for i in {1..$n}`.",
          "**Never Parse `ls` (`for f in $(ls)`)**: Breaks on spaces/newlines in filenames; glob directly with `for f in ./*.txt; do [ -e \"$f\" ] || continue; ... done`.",
          "**POSIX Note**: C-style `for (( ))`, `{1..5}`, and `< <(cmd)` are Bashisms; use `while [ \"$i\" -le \"$n\" ]` in `#!/bin/sh`."
        ],
        workedExample: {
          title: "Fixing Both Line Splitting and Lost Loop Counter in One Audit Script",
          scenario:
            "A log file `events.txt` has 2 lines: `  user login  ` (leading/trailing spaces) and `err *` (asterisk, **no trailing newline**). Compare `for x in $(cat events.txt)` and `cat events.txt | while read x` against the safe pattern.",
          expectedOutcome:
            "`for x in $(cat events.txt)` splits into 4+ words (`user`, `login`, `err`, plus every file matching `*`!). `cat events.txt | while read x` trims spaces, skips the newline-less last line, AND loses `count` (prints `0`!). The safe `while IFS= read -r line || [[ -n \"$line\" ]]; do ((count++)); done < events.txt` runs **exact 2 iterations** with exact text and `count=2`."
        },
        visual: {
          title: "Broken `for line in $(cat file)` vs Safe `while IFS= read -r line`",
          caption: "Tracing how a 2-line file containing spaces, backslash, and '*' behaves under both patterns.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Input File (2 lines, no final \\n)",
                statusNote: "Contains spaces, backslash, and *",
                cells: [
                  { label: "Line 1: \"  a b\\c  \"", highlight: "accent" },
                  { label: "Line 2: \"err *\" (no \\n)", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Broken: for x in $(cat file)",
                statusNote: "Word-split + globbed into 4+ broken tokens!",
                cells: [
                  { label: "iter 1: a", highlight: "error" },
                  { label: "iter 2: b\\c", highlight: "error" },
                  { label: "iter 3: err", highlight: "error" },
                  { label: "iter 4+: file1 file2...", highlight: "error" }
                ]
              },
              {
                stepTitle: "Half-Broken: while read line < file",
                statusNote: "Trims spaces, eats \\, drops final line!",
                cells: [
                  { label: "iter 1: \"a bc\"", highlight: "warn" },
                  { label: "Line 2 SKIPPED (EOF)", highlight: "error" }
                ]
              },
              {
                stepTitle: "Safe: while IFS= read -r line || [[ -n $line ]]",
                statusNote: "Exact 2 lines preserved byte-for-byte!",
                cells: [
                  { label: "iter 1: \"  a b\\c  \"", highlight: "success" },
                  { label: "iter 2: \"err *\"", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "IFS=", desc: "Prevents `read` from stripping leading and trailing spaces/tabs." },
            { label: "-r", desc: "Prevents `read` from treating `\\` as an escape or line-continuation character." },
            { label: "|| [[ -n $line ]]", desc: "Processes the final line even when the file does not end in `\\n`." },
            { label: "< file / < <(cmd)", desc: "Feeds stdin in the parent shell so counters/arrays mutated in the loop survive!" }
          ],
          walkthroughSteps: [
            "Start with a messy 2-line input containing spaces, `\\`, `*`, and no final newline.",
            "`for x in $(cat file)` destroys line boundaries AND expands `*` against the current directory.",
            "Plain `read line` trims whitespace, strips `\\`, and exits `1` on the newline-less last line.",
            "Adding `IFS=`, `-r`, `|| [[ -n \"$line\" ]]`, and `< file` yields exact 2 lossless iterations."
          ]
        },
        comparisonTable: {
          title: "Shell Loop Constructs & Control Reference",
          headers: ["Loop Form", "POSIX?", "Stops When", "Best Use Case / Trap"],
          rows: [
            ["`for x in a b c`", "Yes", "List exhausted", "Args `\"$@\"`, globs `*.log`; NEVER `$(cat file)`"],
            ["`for ((i=0; i<n; i++))`", "No (Bash)", "Arithmetic expr = 0", "Numeric counters; avoids `for i in {1..$n}` bug"],
            ["`while cond`", "Yes", "`cond` exits non-zero", "Stream reading with `IFS= read -r`; daemon loops"],
            ["`until cond`", "Yes", "`cond` exits `0`", "Retry/poll until service responds `200 OK`"],
            ["`break N` / `continue N`", "Yes", "Jumps out / next iter of Nth loop", "Default `N=1`; exits nested loops cleanly"],
            ["`cmd \\| while read`", "Yes (subshell!)", "Pipe EOF", "TRAP: variables mutated inside vanish in Bash!"],
            ["`while read < <(cmd)`", "No (Bash/Zsh)", "Process sub EOF", "Fixes subshell variable loss when reading command output"]
          ]
        },
        examples: [
          {
            title: "for, C-Style for (( )), until Polling & Nested break 2 / continue 2",
            description:
              "Demonstrates four core loop styles including numeric `break 2` exiting both inner and outer loops cleanly.",
            language: "bash",
            code: `#!/usr/bin/env bash
# 1. C-style numeric loop (note: {1..$n} would NOT expand $n!)
n=3
for (( i=1; i<=n; i++ )); do
  printf 'c=%d ' "$i"
done; echo

# 2. until loop: runs until exit status becomes 0
attempt=1
until (( attempt > 3 )); do
  echo "poll #$attempt"
  ((attempt++))
done

# 3. Nested break 2 exits BOTH loops immediately
for i in 1 2 3; do
  for j in a b c; do
    if [[ $i -eq 2 && $j == b ]]; then break 2; fi
    printf '%s%s ' "$i" "$j"
  done
done; echo`,
            output: `c=1 c=2 c=3 
poll #1
poll #2
poll #3
1a 1b 1c 2a `
          },
          {
            title: "Safe while IFS= read -r Line Pattern & Fixing the Pipe Subshell Trap",
            description:
              "Proves why `printf ... | while` loses `$count` (`0`) whereas process substitution `< <(printf ...)` preserves `$count` (`2`), spaces, backslashes, and a newline-less last line.",
            language: "bash",
            code: `#!/usr/bin/env bash
# Trap: right side of '|' runs in a subshell -> count stays 0!
count=0
printf '  a b\\nc\\nd' | while IFS= read -r line; do
  ((count++))
done
echo "Pipe subshell count: $count"

# Fix: process substitution < <(...) + || [[ -n "$line" ]] for missing final \\n
count=0
while IFS= read -r line || [[ -n "$line" ]]; do
  ((count++))
  printf 'Line %d: [%s]\\n' "$count" "$line"
done < <(printf '  first line  \\nlast_no_nl')
echo "Parent shell count: $count"`,
            output: `Pipe subshell count: 0
Line 1: [  first line  ]
Line 2: [last_no_nl]
Parent shell count: 2`
          }
        ],
        prosCons: {
          advantages: [
            "`while IFS= read -r line` streams arbitrarily huge files with O(1) memory and lossless fidelity.",
            "`break N` / `continue N` eliminate awkward boolean flag variables for nested loops.",
            "`until` expresses wait/retry loops more clearly than negated `while ! ...`."
          ],
          disadvantages: [
            "Bash shell loops are orders of magnitude slower than `awk`/`sed`/`grep` for multi-million-line text processing.",
            "Pipe subshells silently drop variable updates unless `< <(...)` or `lastpipe` is used.",
            "Forgetting `|| [[ -n \"$line\" ]]` silently drops the final line of files missing a trailing newline."
          ],
          useCases: [
            "Polling database/service readiness with `until curl -sf http://localhost/health; do sleep 2; done`.",
            "Iterating CSV/manifest lines containing spaces via `while IFS=, read -r id name; do ... done < list.csv`.",
            "Batch-processing CLI filenames via `for f in \"$@\"; do ... done`."
          ]
        },
        examPoints: [
          "**`while`** runs while exit code is **`0`**; **`until`** runs while exit code is **non-zero** (stops on `0`).",
          "**`for x in $(cat file)` is broken** (word-splits on spaces, expands `*` globs); always use **`while IFS= read -r line`**.",
          "Include **`|| [[ -n \"$line\" ]]`** to avoid silently dropping a final line that lacks a trailing `\\n`.",
          "**Pipeline subshell trap**: `cmd | while read ...; do ((c++)); done` prints **`c=0`** in Bash (unlike `ksh93`); fix with **`done < <(cmd)`**.",
          "**`for i in {1..$n}` fails** in Bash because brace expansion runs *before* variable expansion; use `for ((i=1; i<=n; i++))`.",
          "**`break 2`** exits two enclosing loops at once; **`continue 2`** skips to the next iteration of the outer loop."
        ],
        relatedConceptIds: ["shp-conditionals", "shp-io", "shp-functions"],
        quickRevision: [
          {
            id: "shp-loops-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Pipe Subshell Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this standard interactive/script Bash snippet print?",
            codeSnippet: {
              language: "bash",
              code: `n=0
printf "a\\nb\\nc\\n" | while IFS= read -r line; do
  n=$((n + 1))
done
echo "$n"`
            },
            options: ["`3`", "`0`", "`1`", "`4`"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `3` is printed in `ksh93` or Bash with `shopt -s lastpipe` (non-interactive), NOT default Bash.",
              "Correct: In Bash, the `while` loop on the right side of `|` runs inside a **child subshell**. It increments its own copy of `n` to 3 and exits, leaving the parent's `n` at `0`!",
              "Incorrect: The loop executes 3 times, just in a subshell.",
              "Incorrect: There are only 3 newline-terminated lines."
            ],
            answer: "`0`",
            explanation: "Pipeline stages run in subshells in default Bash, so variable assignments inside `| while` never propagate back to the parent shell. Redirect via `done < <(printf ...)` to fix it."
          },
          {
            id: "shp-loops-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Brace vs Variable Expansion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script sets `n=4` and runs `for i in {1..$n}; do echo \"$i\"; done` in Bash. What is printed?",
            options: [
              "`1`, `2`, `3`, `4` on separate lines",
              "Literal `{1..4}` on one line",
              "`1`, `2`, `3`",
              "Syntax error"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Brace expansion occurs **before** variable expansion in Bash's parser.",
              "Correct: When brace expansion inspects `{1..$n}`, `$n` is not yet expanded, so `{1..$n}` is not a valid numeric range and passes through to parameter expansion, which produces the literal single word `{1..4}`!",
              "Incorrect: No sequence is generated at all.",
              "Incorrect: It executes cleanly once with `i=\"{1..4}\"`."
            ],
            answer: "Literal `{1..4}` on one line",
            explanation: "Bash expansion order puts **brace expansion BEFORE parameter expansion**. Always use C-style `for ((i=1; i<=n; i++))` for dynamic bounds."
          },
          {
            id: "shp-loops-q3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Nested break N",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the exact output of the nested loop below?",
            codeSnippet: {
              language: "bash",
              code: `for i in 1 2 3; do
  for j in a b c; do
    if [[ $j == b ]]; then continue 2; fi
    printf "%s%s " "$i" "$j"
  done
done`
            },
            options: [
              "`1a 2a 3a `",
              "`1a 1c 2a 2c 3a 3c `",
              "`1a `",
              "`1a 1b 2a 2b 3a 3b `"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: For each `i` (`1`, `2`, `3`), `j=a` prints `1a `, `2a `, `3a `; when `j=b`, `continue 2` jumps straight to the next iteration of the **outer** `for i` loop (skipping `c`)!",
              "Incorrect: That would be plain `continue` (level 1), not `continue 2`.",
              "Incorrect: That would be `break 2`, which exits the outer loop completely.",
              "Incorrect: `continue 2` runs *before* `printf`, so `b` is never printed."
            ],
            answer: "`1a 2a 3a `",
            explanation: "`continue 2` skips the remainder of BOTH the inner loop AND the outer loop body, advancing straight to the next value of `i`."
          },
          {
            id: "shp-loops-q4",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "Safe File Reading",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does the safe Bash line-reading idiom add `|| [[ -n \"$line\" ]]` in `while IFS= read -r line || [[ -n \"$line\" ]]; do`?",
            options: [
              "To skip blank lines inside the file.",
              "To guarantee the **final line** is still processed when a file lacks a trailing newline `\\n`.",
              "To speed up reading by buffering 4 KB blocks.",
              "To catch permission-denied errors on unread files."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Blank lines (containing just `\\n`) succeed with exit code `0` and are still read; `[[ -n \"$line\" ]]` tests non-empty leftover text at EOF.",
              "Correct: When EOF is reached mid-line without a trailing `\\n`, `read` populates `line` with that text **but returns exit status `1`**. `|| [[ -n \"$line\" ]]` keeps the loop running for that final partial line!",
              "Incorrect: Buffering is managed by stdio/kernel, not by `||`.",
              "Incorrect: File open errors fail at `< \"$file\"` before the `while` header even evaluates."
            ],
            answer: "To guarantee the **final line** is still processed when a file lacks a trailing newline `\\n`.",
            explanation: "Files created on Windows or piped without a final `\\n` cause `read` to exit `1` on the last line while still storing the text in `$line`. `|| [[ -n \"$line\" ]]` rescues it!"
          },
          {
            id: "shp-loops-q5",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "while vs until",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately contrasts `while` and `until`?",
            options: [
              "`while` checks condition at the bottom (do-while); `until` checks at the top.",
              "`while` loops as long as its command exits `0`; `until` loops as long as its command exits non-zero (stops once it exits `0`).",
              "`until` only accepts integer comparisons.",
              "`until` executes at least once even if its condition already exits `0`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Both `while` and `until` are pre-test loops evaluated *before* each iteration.",
              "Correct: `until cond` is exact shorthand for `while ! cond`—it repeats until `cond` succeeds (exit `0`).",
              "Incorrect: Both execute arbitrary shell commands and inspect exit status `$?`.",
              "Incorrect: If `cond` already exits `0` before iteration 1, `until` executes **0 times**."
            ],
            answer: "`while` loops as long as its command exits `0`; `until` loops as long as its command exits non-zero (stops once it exits `0`).",
            explanation: "`until cmd` runs while `cmd` fails (`$? != 0`) and terminates the moment `cmd` succeeds (`$? == 0`)."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 8: Functions
  // ============================================================================
  {
    id: "shp-t-functions",
    title: "8. Functions",
    moduleId: "shp-mod-flow",
    moduleTitle: "Module 2 · Control Flow, Functions, Arrays & Strings",
    summary:
      "Defining reusable shell functions, local vs accidental global variable mutation, positional arguments inside functions, the critical return (0–255 exit status only!) vs echo + $(...) value-capture distinction, and recursive shell limits (FUNCNEST).",
    concepts: [
      {
        id: "shp-functions",
        title: "Functions: local Scope, return (0–255) vs echo Capture & Recursion",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "Modularity & Scope",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Functions", "Scope", "Return Codes"],
        definition:
          "A **shell function** groups commands under a callable name that runs inside the **current shell process** (no fork). Arguments arrive via the function's own `$1`, `$2`, `$@`, `$#`. Crucially, **`return N` only sets an 8-bit exit status (`0–255`, modulo 256!)**—to return strings or arbitrary integers, write them to stdout with `echo`/`printf` and capture via `$(func)`.",
        whyItExists:
          "Copy-pasting logic across long scripts invites drift and bugs. Functions encapsulate logging, validation, and retries cleanly—yet shell functions differ radically from C/Java/Python functions in two exam-favorite ways: variables default to **GLOBAL** scope (unless declared `local`), and `return` cannot return strings or numbers > 255.",
        howItWorks:
          "### 1. Declaration Syntax (POSIX vs Bashism)\n- **POSIX portable (recommended)**: `greet() { echo \"Hi $1\"; }` (works in `dash`, `sh`, `bash`, `ksh`, `zsh`).\n- **Bash/Ksh keyword**: `function greet { echo \"Hi $1\"; }` or `function greet() { ... }` (**fails in `dash`!**).\n- Functions must be **defined before they are called** (shells execute top-to-bottom—no hoisting!).\n- Empty bodies are a syntax error; place `:` (null command) inside a stub function.\n\n### 2. Scope Trap: Global by Default & `local` (Dynamic Scoping!)\n- Every variable assigned inside a function **creates or overwrites a global variable** unless marked **`local`** (Bash/Dash/Zsh; note strict POSIX omits `local`, though almost every modern `sh` supports it).\n- **Dynamic Scoping quirk**: In Bash, a `local x` inside `outer()` IS visible to `inner()` when `outer` calls `inner`! (Different from lexical scoping in Python/Java!)\n- **Argument Shadowing**: Inside a function, `$1`, `$2`, `$@`, `$#` refer to the **function's** arguments, NOT the script's—while **`$0` stays the script name** (use `${FUNCNAME[0]}` for the function name in Bash).\n\n### 3. `return` (0–255 Status ONLY!) vs `echo` + `$(...)` Value Capture\n- **`return N`**: Exits the function immediately and sets **`$? = N mod 256`** (an unsigned 8-bit byte: `0–255`!).\n  - `return 300` silently wraps: `300 % 256 = 44` (`$?` becomes **`44`**!).\n  - `return -1` silently wraps: `(-1) mod 256 = 255`!\n  - `return \"hello\"` fails with `numeric argument required`!\n  - Plain `return` returns the exit status of the **last command** executed inside the function.\n- **Returning actual values (strings / large ints)**: Print to stdout (`printf '%s' \"$result\"` or `echo \"$result\"`) and capture at the call site: `res=$(compute 20 30)`. **Warning**: Because `$(...)` runs in a **subshell** and captures ALL of stdout (FD 1), send debug/log messages to **stderr (`>&2`)** inside value-returning functions—otherwise they corrupt `$res`!\n\n### 4. Recursion & Shell Stack Limits\n- Bash supports recursive functions (remember **`local`** for every parameter/accumulator, or deeper frames overwrite the caller's variables!).\n- Without `FUNCNEST`, runaway recursion can exhaust OS stack memory and segfault Bash (`Segmentation fault`). Bash 4.2+ offers **`FUNCNEST=100`** to abort cleanly with an error when nesting depth exceeds 100.\n- Performance note: Bash is poorly suited for deep recursion—every `$(fact $((n-1)))` forks a subshell! Prefer iterative loops in real scripts.",
        keyDetails: [
          "**Functions Share the Caller's Shell**: Unlike external scripts, functions run without forking (unless called inside `$(...)` or a pipeline!).",
          "**`return` Wraps Modulo 256**: Exit statuses are unsigned 8-bit integers (`0–255`). `return 256` → **`0`** (looks like success!!); `return 300` → **`44`**; `return -1` → **`255`**.",
          "**Variables Are GLOBAL Unless `local`**: Omitting `local` silently clobbers caller variables (especially loop counters like `i`!).",
          "**`echo` + `$(...)` Captures ALL of Stdout**: Always route logs/errors to `>&2` inside functions called with `val=$(fn)`.",
          "**`$(fn)` Runs in a Subshell**: Any global variable changes performed inside `val=$(fn)` are **lost** when `$(...)` exits!",
          "**No Hoisting**: Functions must be defined *above* the line that invokes them.",
          "**`$0` Does Not Change Inside Functions**: `$1..$n` and `$#` reflect function args, while `$0` stays the script path (`${FUNCNAME[0]}` gives the function name in Bash).",
          "**Guard Recursion with `local` + `FUNCNEST`**: Missing `local` breaks recursion instantly; `FUNCNEST=N` (Bash 4.2+) caps call depth cleanly."
        ],
        workedExample: {
          title: "The Catastrophic `return 256` Bug & Proper Value Capture",
          scenario:
            "A validation function detects 256 bad rows and executes `return \"$bad_count\"` intending a non-zero failure code. Meanwhile, a helper `add 150 200` tries `return $((150 + 200))`.",
          expectedOutcome:
            "`return 256` wraps modulo 256 to **`$? = 0`**, falsely reporting **SUCCESS**! `return 350` wraps to **`$? = 94`** (`350 - 256`). Fix: return only `0` (success) or `1` (failure) via `return`, and emit `256` / `350` to stdout with `echo`/`printf` captured via `total=$(add 150 200)`."
        },
        visual: {
          title: "Function Call Channels: Arguments, local Scope, return vs stdout",
          caption: "Data entering and leaving a Bash function via $1/$2, return (8-bit $?), and echo → $(...).",
          spec: {
            kind: "sequence",
            actors: ["Caller Shell", "func() Frame", "FD 1 stdout", "$? Exit Byte"],
            messages: [
              { step: 1, from: 0, to: 1, label: "res=$(add 150 200)", note: "Sets $1=150, $2=200; subshell!", tone: "accent" },
              { step: 2, from: 1, to: 1, label: "local sum=$(( $1 + $2 ))", note: "Isolated from global $sum", tone: "success" },
              { step: 3, from: 1, to: 2, label: "echo \"$sum\" (350)", note: "Logs must go to >&2!", tone: "success" },
              { step: 4, from: 1, to: 3, label: "return 300  →  44", note: "300 mod 256 = 44 (8-bit!)", tone: "warn" },
              { step: 5, from: 2, to: 0, label: "res=\"350\" captured", note: "Full value preserved", tone: "accent" }
            ]
          },
          components: [
            { label: "Caller Shell", desc: "Invokes `func arg1 arg2` directly (same shell) or via `res=$(func ...)` (subshell)." },
            { label: "func() Frame", desc: "`local` variables stay scoped to the call frame (and dynamically visible to callees)." },
            { label: "FD 1 stdout", desc: "The ONLY clean channel for returning strings, floats, or integers outside `0–255`." },
            { label: "$? Exit Byte", desc: "Single unsigned byte (`0–255`); `return N` computes `N mod 256` silently." }
          ],
          walkthroughSteps: [
            "Caller passes `150` and `200`, which bind to the function's `$1` and `$2` (while `$0` stays unchanged).",
            "`local sum` protects any global `sum` variable in the caller from accidental overwrite.",
            "`echo \"$sum\"` sends `350` to stdout (FD 1); any diagnostics should go to `>&2`.",
            "`return 300` silently wraps modulo 256 into `$? = 44`—proving why `return` is strictly for status codes."
          ]
        },
        comparisonTable: {
          title: "Returning Data & Scoping Mechanisms in Shell Functions",
          headers: ["Mechanism", "Allowed Values", "Modifies Parent Globals?", "Best Use Case / Trap"],
          rows: [
            ["`return N`", "Integers `0–255` only", "Yes (if not in `$(...)`)", "Success (`0`) / error code (`1–125`); wraps `N % 256`!"],
            ["`echo` + `x=$(fn)`", "Any string / big int", "**NO** (`$(...)` is a subshell!)", "Pure functions; send logs to `>&2`"],
            ["Write to global var", "Any string / array", "Yes (direct)", "Fastest (no fork), avoids subshell; harder to reason about"],
            ["`local v=...`", "Scoped to function", "No (protects caller)", "Mandatory for loop vars `i` & recursion params"],
            ["No `local`", "Global shell var", "Yes (overwrites!)", "Top source of subtle bugs in multi-function scripts"],
            ["`nameref` (`local -n`, Bash 4.3+)", "Reference to caller var", "Yes (by reference)", "Passing/returning arrays cleanly without subshell fork"]
          ]
        },
        examples: [
          {
            title: "local vs Global Mutation, $0 Shadowing & return 300 Wrap",
            description:
              "Shows `local` protecting outer `x`, an un-localized `y` leaking globally, `$1` shadowing cleanly while `$0` stays the script name, and `return 300` wrapping modulo 256 to `44`.",
            language: "bash",
            code: `#!/usr/bin/env bash
x="outer"

inspect_scope() {
  local x="inner"
  y="leaked_global"
  echo "inside: x=$x | y=$y | \\$1=$1 | fn=\${FUNCNAME[0]}"
  return 300            # 300 % 256 = 44!
}

inspect_scope "func_arg"
rc=$?
echo "after : x=$x | y=$y | rc=$rc"`,
            output: `inside: x=inner | y=leaked_global | $1=func_arg | fn=inspect_scope
after : x=outer | y=leaked_global | rc=44`
          },
          {
            title: "Value Capture via echo + $(...) (Logs on >&2) & Recursive Factorial",
            description:
              "Clean value-returning function sending diagnostics to stderr (`>&2`) so stdout capture stays pure, plus recursive factorial using `local` (critical so deeper calls don't overwrite `n`!).",
            language: "bash",
            code: `#!/usr/bin/env bash
# Value-returning function: logs MUST go to >&2!
add_big() {
  local a="$1" b="$2"
  echo "[log] adding $a + $b" >&2
  printf '%d\\n' $((a + b))
}

total=$(add_big 150 200)
echo "Captured total=$total"

# Recursive factorial (requires 'local'!)
fact() {
  local n="$1"
  if (( n <= 1 )); then
    echo 1
    return 0
  fi
  local prev
  prev=$(fact $((n - 1)))
  echo $((n * prev))
}

echo "5! = $(fact 5)"`,
            output: `[log] adding 150 + 200
Captured total=350
5! = 120`
          }
        ],
        prosCons: {
          advantages: [
            "Zero fork overhead for direct calls (`fn arg`), making modular scripts fast and readable.",
            "POSIX syntax `name() { ...; }` works identically across `sh`, `dash`, `bash`, `ksh`, and `zsh`.",
            "Combining `echo`/`printf` with `>&2` stderr logging produces clean, composable Unix-style helpers."
          ],
          disadvantages: [
            "`return` cannot return strings or numbers > 255—silent modulo 256 wrapping hides bugs like `return 256`.",
            "Bash uses **dynamic scoping** for `local` rather than lexical scoping, and omits `local` warnings by default.",
            "Recursive `$(fn)` calls fork a subshell per recursion level—far slower and riskier than loops."
          ],
          useCases: [
            "Structured logging helpers: `log_err() { printf '[ERR] %s\\n' \"$*\" >&2; }`.",
            "Reusable validation/retry wrappers (`retry 3 curl -sf \"$url\"`).",
            "Sourcing shared library files (`source ./lib.sh`) containing standard deployment functions."
          ]
        },
        examPoints: [
          "**`return` accepts `0–255` only** and wraps silently **modulo 256**: `return 256` → **`0`** (false success!), `return 300` → **`44`**, `return -1` → **`255`**.",
          "Return strings or values > 255 via **`echo`/`printf`** captured by **`val=$(func)`**—send any logs to **`>&2`**.",
          "Variables in shell functions are **GLOBAL by default**; always declare **`local`** for temporaries and loop counters.",
          "Bash `local` uses **dynamic scoping** (a callee sees the caller's `local` variables).",
          "Calling **`val=$(func)`** executes `func` in a **subshell**, so global variable updates inside `func` are discarded.",
          "Use POSIX **`func() { ...; }`**, not Bash-only **`function func { ...; }`** when portability matters. Define functions *before* calling them."
        ],
        relatedConceptIds: ["shp-positional", "shp-variables", "shp-loops"],
        quickRevision: [
          {
            id: "shp-functions-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "return Modulo 256",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `check() { return 513; }; check; echo \"$?\"` print?",
            options: ["`513`", "`255`", "`1`", "`0`"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect: Shell exit statuses are unsigned 8-bit integers (`0–255`), so `513` cannot be stored directly.",
              "Incorrect: `return` wraps modulo 256; it does NOT saturate/clamp at `255`.",
              "Correct: `513 mod 256 = 513 - 2 × 256 = 513 - 512 = 1`, so `$?` is `1`.",
              "Incorrect: `512 mod 256 = 0`; `513 mod 256 = 1`."
            ],
            answer: "`1`",
            explanation: "POSIX exit codes occupy 8 bits (`0–255`). `return N` sets `$? = N & 0xFF` (`N mod 256`). Thus `513 % 256 = 1` (and beware `return 256` becoming `0`!)."
          },
          {
            id: "shp-functions-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Subshell Capture & Global Mutation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed by the script below?",
            codeSnippet: {
              language: "bash",
              code: `count=10
bump() {
  count=$((count + 1))
  echo "$count"
}
res=$(bump)
echo "$res:$count"`
            },
            options: [
              "`11:11`",
              "`11:10`",
              "`10:11`",
              "`10:10`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Command substitution `$(bump)` forks a **subshell**, so the mutation `count=11` stays trapped inside that subshell.",
              "Correct: Inside the subshell, `count` becomes `11` and `echo \"$count\"` outputs `11` (captured into `res`). In the parent shell, `count` remains `10`!",
              "Incorrect: `res` receives `11`, not `10`.",
              "Incorrect: `bump` increments its subshell copy before printing `11`."
            ],
            answer: "`11:10`",
            explanation: "Command substitution `$(...)` always runs inside a subshell—so a value-returning function called via `$(...)` can never mutate caller globals."
          },
          {
            id: "shp-functions-q3",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Stdout Pollution",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A function `get_port()` runs `echo \"Reading config...\"` followed by `echo \"5432\"`. The caller executes `port=$(get_port); psql -p \"$port\"`. Why does `psql` fail?",
            options: [
              "`echo` cannot print numeric values inside functions.",
              "`$(get_port)` captures **both** stdout lines (`Reading config...\\n5432`) into `$port`; the log line must be sent to stderr (`>&2`).",
              "Functions cannot contain more than one `echo` statement.",
              "`$port` requires `export` inside `get_port`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `echo` prints numbers as strings freely.",
              "Correct: `$(...)` captures ALL of FD 1 (stdout). Diagnostic messages inside value-returning functions MUST go to FD 2 (`echo \"Reading config...\" >&2`).",
              "Incorrect: Functions may contain arbitrarily many `echo` calls.",
              "Incorrect: `port` is assigned directly in the caller via `$(...)`."
            ],
            answer: "`$(get_port)` captures **both** stdout lines (`Reading config...\\n5432`) into `$port`; the log line must be sent to stderr (`>&2`).",
            explanation: "Separating data (stdout FD 1) from logs/errors (stderr FD 2) is fundamental to clean shell functions and Unix pipelines."
          },
          {
            id: "shp-functions-q4",
            type: "Code-Tracing",
            difficulty: "Advanced",
            subtopic: "Dynamic Scoping",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does Bash print (illustrating **dynamic scoping** of `local`)?",
            codeSnippet: {
              language: "bash",
              code: `v="global"
inner() { echo "$v"; }
outer() {
  local v="outer_local"
  inner
}
outer
inner`
            },
            options: [
              "`global` then `global`",
              "`outer_local` then `global`",
              "`outer_local` then `outer_local`",
              "Error: `local` cannot be read by another function."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: That would happen under *lexical* scoping (Python/JS/C), NOT Bash's dynamic scoping!",
              "Correct: Bash uses **dynamic scoping**: while `outer` is active, `inner` resolves `$v` to `outer`'s `local v=\"outer_local\"`. Once `outer` returns, calling `inner` resolves `$v` to `\"global\"`.",
              "Incorrect: `outer_local` is popped off the scope stack as soon as `outer` returns.",
              "Incorrect: In Bash, callees inherit full visibility of caller `local` variables."
            ],
            answer: "`outer_local` then `global`",
            explanation: "Unlike Python/Java/JavaScript (lexical scope), Bash resolves `local` variables **dynamically** up the runtime call stack."
          },
          {
            id: "shp-functions-q5",
            type: "Assertion-Reasoning",
            difficulty: "Beginner",
            subtopic: "Function Arguments & $0",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Inside function `audit` of script `./run.sh`, calling `audit file1` sets `$0` to `audit` and `$1` to `file1`.\nReason (R): Inside a Bash function, `$1..$n` and `$#` reflect the function's arguments, while `$0` continues to hold the script name.",
            options: [
              "Both A and R are true, and R explains A.",
              "Both A and R are true, but R does not explain A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: A says `$0` becomes `audit`, which directly contradicts R (and Bash behavior)!",
              "Incorrect: A is false.",
              "Incorrect: `$0` never changes inside a shell function—only `$1..$n`, `$@`, `$*`, `$#` do.",
              "Correct: `$0` stays `./run.sh` (use `${FUNCNAME[0]}` for `audit`), while `$1` becomes `file1`. So A is false and R is true."
            ],
            answer: "A is false, but R is true.",
            explanation: "Functions shadow positional args (`$1`, `$2`, `$@`, `$#`) but **NOT `$0`**. Use `${FUNCNAME[0]}` in Bash when you need the active function's name."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 9: Arrays (Indexed & Associative)
  // ============================================================================
  {
    id: "shp-t-arrays",
    title: "9. Arrays (Indexed & Associative)",
    moduleId: "shp-mod-flow",
    moduleTitle: "Module 2 · Control Flow, Functions, Arrays & Strings",
    summary:
      "Bash indexed arrays (0-based, sparse, slicing, append +=) and Bash 4.0+ associative arrays (declare -A), exact expansion syntax (${arr[0]}, \"${arr[@]}\", ${#arr[@]}, ${!map[@]}), quoting rules, and classic traps.",
    concepts: [
      {
        id: "shp-arrays",
        title: "Arrays: Indexed & Associative (Bash 4.0+)",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Compound Data Structures",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "Arrays", "Associative Arrays", "Bash"],
        definition:
          "Bash supports two 1D compound array types (**neither exists in POSIX `sh`/`dash`!**): **indexed arrays** (`arr=(a b c)` — 0-based integer keys, may be sparse) and **associative arrays / hash maps** (`declare -A map=([k]=v)` — arbitrary string keys, **Bash 4.0+**). Arrays eliminate fragile space-delimited strings when storing lists with spaces or key–value counters.",
        whyItExists:
          "Storing CLI arguments or filenames in a plain string (`files=\"a b.txt c.txt\"`) destroys word boundaries on expansion. Arrays preserve every element independently—while associative arrays enable O(1) lookup tables, frequency counting, and deduplication directly inside Bash without invoking `awk` or Python.",
        howItWorks:
          "### 1. Indexed Arrays (`declare -a` or `arr=(...)`)\n- **Create**: `arr=(\"alpha beta\" \"gamma\" \"delta\")` (elements separated by whitespace; **no commas!**).\n- **0-Based & Sparse**: Bash indices start at `0` (remember **Zsh starts at `1`**!). You can assign `arr[7]=\"omega\"` directly—indices `3..6` simply do not exist (sparse array!).\n- **Bare `$arr` Trap**: Writing `$arr` (or `${arr}`) accesses **ONLY element 0** (`${arr[0]}`), NOT the whole array! Always include `[@]` inside braces.\n- **All Elements**: **`\"${arr[@]}\"`** expands to separate quoted words (exact analogue of `\"$@\"`!). **`\"${arr[*]}\"`** joins elements into 1 string with `${IFS:0:1}`.\n- **Length**: **`${#arr[@]}`** = number of *populated* elements (NOT highest index + 1 for sparse arrays!). **`${#arr[0]}`** (or `${#arr}`) = character length of element 0!\n- **Keys / Indices**: **`${!arr[@]}`** lists all populated indices (e.g., `0 1 2 7` for a sparse array!).\n- **Slicing**: **`${arr[@]:offset:count}`** (e.g., `${arr[@]:1:2}` → elements starting at offset 1, take 2). Careful: on sparse arrays, `offset` indexes the existing order.\n- **Append**: **`arr+=(\"epsilon\")`** (parentheses mandatory! Writing `arr+=\"epsilon\"` appends text onto **`arr[0]`**!).\n- **Delete**: **`unset 'arr[1]'`** (quote the brackets so pathname globbing doesn't expand `arr1` if a file named `arr1` exists!). Note: `unset` leaves a **hole**—indices do NOT shift down!\n\n### 2. Associative Arrays (`declare -A`, Bash 4.0+)\n- **Mandatory `declare -A map`**: Without `-A`, Bash treats `map[foo]=1` as an **indexed** array, evaluates `foo` arithmetically as **`0`**, and silently overwrites **`map[0]`** for every key!\n- **macOS Trap**: macOS ships `/bin/bash` **3.2** by default (GPLv3 licensing), which does **NOT** support `declare -A`—requires Homebrew Bash 5.x or Linux.\n- **Init / Read / Keys / Exists**: `declare -A map=([NSE]=100 [BSE]=200)`; read `${map[NSE]}`; keys `${!map[@]}`; length `${#map[@]}`; key existence (Bash 4.2+) **`[[ -v map[NSE] ]]`** (distinguishes unset key from empty value!).\n- **Unordered**: Iteration over `${!map[@]}` follows internal hash-bucket order, NOT insertion order.\n- **Export Limitation**: Bash **cannot `export` arrays** (indexed or associative) to child processes!",
        keyDetails: [
          "**Always Brace Array Expansions**: `$arr` expands ONLY `${arr[0]}`! Use **`\"${arr[@]}\"`** to preserve every element's spaces.",
          "**No Commas in Array Literals**: `a=(one, two)` stores `\"one,\"` with a literal trailing comma—separate elements by spaces.",
          "**`arr+=(x)` vs `arr+=x`**: Missing parentheses appends string `\"x\"` directly onto **`arr[0]`** instead of pushing a new element!",
          "**`declare -A` Is Mandatory (Bash 4.0+)**: Omitting `-A` turns string keys like `map[NSE]` and `map[BSE]` into integer `0`, overwriting `map[0]`!",
          "**Quote `unset 'arr[i]'`**: Unquoted `unset arr[1]` triggers globbing if a file named `arr1` exists in the current directory.",
          "**`${#arr[@]}` vs `${#arr[0]}`**: `${#arr[@]}` counts populated elements; `${#arr[0]}` (or `${#arr}`) returns the string length of element 0.",
          "**`unset` Leaves Sparse Holes**: Deleting index `1` from `(a b c)` leaves keys `0 2` (length `2`), NOT `0 1`.",
          "**Not POSIX & Not Exportable**: Arrays fail in `dash` (`#!/bin/sh`) and cannot be passed to child commands via `export`."
        ],
        workedExample: {
          title: "Sparse Indexed Array & Associative Frequency Counter",
          scenario:
            "Build `arr=(alpha beta gamma delta)`, run `unset 'arr[1]'`, assign `arr[7]=omega`, and inspect `${#arr[@]}` and `${!arr[@]}`. Separately count exchange symbols (`NSE`, `BSE`, `NSE`) using `declare -A`.",
          expectedOutcome:
            "After `unset 'arr[1]'` and `arr[7]=omega`, populated indices `${!arr[@]}` are **`0 2 3 7`** and length `${#arr[@]}` is **`4`** (NOT `8`!). With `declare -A cnt`, incrementing `((cnt[$ex]++))` yields `cnt[NSE]=2` and `cnt[BSE]=1`."
        },
        visual: {
          title: "Sparse Indexed Array Memory Slots & Expansion Operators",
          caption: "After arr=(alpha beta gamma delta), unset 'arr[1]', and arr[7]=omega.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "alpha", highlight: "accent" },
              { index: "1", value: "<unset hole>", highlight: "dim" },
              { index: "2", value: "gamma", highlight: "success" },
              { index: "3", value: "delta", highlight: "success" },
              { index: "4..6", value: "<empty>", highlight: "dim" },
              { index: "7", value: "omega", highlight: "warn" }
            ],
            pointers: [
              { label: "$arr (only [0]!)", cellIndex: 0, color: "warn" },
              { label: "${#arr[@]} = 4", cellIndex: 5, color: "success" }
            ],
            bracket: { from: 2, to: 3, label: "${arr[@]:1:2} → gamma delta" }
          },
          components: [
            { label: "${arr[0]} / $arr", desc: "Always returns slot `0` (`alpha`), length `${#arr[0]} = 5`." },
            { label: "Sparse Hole [1]", desc: "`unset 'arr[1]'` deletes the entry without re-indexing slots `2` and `3`." },
            { label: "${!arr[@]}", desc: "Returns populated keys only: `0 2 3 7`." },
            { label: "${arr[@]:1:2}", desc: "Slices 2 populated elements starting at offset 1 (`gamma delta`)." }
          ],
          walkthroughSteps: [
            "Initial literal `arr=(alpha beta gamma delta)` populates contiguous indices `0, 1, 2, 3`.",
            "`unset 'arr[1]'` removes `beta`, leaving a sparse hole at index `1`.",
            "`arr[7]=omega` jumps straight to slot `7` without allocating slots `4..6`.",
            "`${#arr[@]}` counts **4** populated entries; `${!arr[@]}` lists `0 2 3 7`."
          ]
        },
        extraVisuals: [
          {
            title: "Associative Array (declare -A, Bash 4.0+) Key → Value Map",
            caption: "Aggregating trade counts from a stream using string keys (requires declare -A; otherwise all keys collapse to index 0!).",
            spec: {
              kind: "table-transform",
              beforeTitle: "Trade Stream (Raw Symbols)",
              beforeHeaders: ["Event #", "Exchange"],
              beforeRows: [
                ["1", "NSE"],
                ["2", "BSE"],
                ["3", "NSE"],
                ["4", "MCX"]
              ],
              afterTitle: "With vs Without declare -A",
              afterTables: [
                {
                  name: "declare -A cnt (CORRECT)",
                  headers: ["Key (${!cnt[@]})", "Value (${cnt[$k]})"],
                  rows: [
                    ["NSE", "2"],
                    ["BSE", "1"],
                    ["MCX", "1"]
                  ]
                },
                {
                  name: "Missing declare -A (BUG!)",
                  headers: ["Index", "Value"],
                  rows: [
                    ["0", "4 (all keys → 0!)"]
                  ]
                }
              ]
            },
            components: [
              { label: "declare -A cnt", desc: "Enables string hash-map keys in Bash 4.0+." },
              { label: "(( cnt[$ex]++ ))", desc: "Increments bucket count directly in pure Bash without spawning `awk`." },
              { label: "Missing -A Bug", desc: "Non-numeric string keys evaluate to `0` in arithmetic index context, colliding at `cnt[0]`!" }
            ],
            walkthroughSteps: [
              "Declare `declare -A cnt` before inserting string keys.",
              "Each `NSE`/`BSE`/`MCX` hashes to its own bucket in `cnt`.",
              "Forgetting `-A` makes Bash evaluate `NSE`, `BSE`, `MCX` as arithmetic variables (`0`), piling all 4 increments into `cnt[0]`!"
            ]
          }
        ],
        comparisonTable: {
          title: "Indexed vs Associative Arrays & Core Expansion Idioms",
          headers: ["Expression / Feature", "Indexed (`arr=(...)`)", "Associative (`declare -A map`)", "Key Note / Trap"],
          rows: [
            ["Declaration", "`arr=(a b c)` (optional `declare -a`)", "`declare -A map=([k]=v)` (**mandatory!**)", "Bash 4.0+ required for `-A`"],
            ["Key Type", "Non-negative integers (0-based)", "Arbitrary strings", "Zsh indexed arrays are **1-based**!"],
            ["All Elements", "`\"${arr[@]}\"`", "`\"${map[@]}\"`", "Bare `$arr` prints element `0` only"],
            ["All Keys / Indices", "`${!arr[@]}`", "`${!map[@]}`", "Assoc keys are **hash-unordered**"],
            ["Element Count", "`${#arr[@]}`", "`${#map[@]}`", "Counts *populated* slots (sparse-safe)"],
            ["Length of One Element", "`${#arr[0]}`", "`${#map[k]}`", "String character length"],
            ["Append / Insert", "`arr+=(\"new\")`", "`map+=([k2]=v2)`", "Missing `(...)` mutates `arr[0]`!"],
            ["Slice", "`${arr[@]:off:len}`", "Not meaningful (unordered)", "Extracts `len` items from `off`"],
            ["Delete Element", "`unset 'arr[i]'`", "`unset 'map[k]'`", "Quote brackets to stop globbing"],
            ["Key Exists (Bash 4.2+)", "`[[ -v arr[i] ]]`", "`[[ -v map[k] ]]`", "True even if value is `\"\"`"]
          ]
        },
        examples: [
          {
            title: "Indexed Arrays: Creation, Sparse Indices, Slicing, Append & Traps",
            description:
              "Runs cleanly on Bash 3.2+ and 5.x. Demonstrates bare `$arr` trap, `${#arr[@]}` vs `${#arr[0]}`, sparse deletion via quoted `unset 'a[1]'`, slicing, and `+=(\"...\")`.",
            language: "bash",
            code: `#!/usr/bin/env bash
arr=("alpha" "beta" "gamma" "delta")

echo "bare \\$arr   = $arr"             # element 0 only!
echo "elem0 len   = \${#arr[0]}"       # length of "alpha" = 5
echo "count       = \${#arr[@]}"       # 4 elements
echo "slice(1,2)  = \${arr[@]:1:2}"    # beta gamma

# Append with parentheses (mandatory!)
arr+=("epsilon")
# Delete index 1 (leaves sparse hole!) and jump to index 7
unset 'arr[1]'
arr[7]="omega"

echo "sparse cnt  = \${#arr[@]}"       # 5 populated elements
echo "sparse keys = \${!arr[@]}"       # 0 2 3 4 7

# Safe iteration preserving spaces in elements
files=("Q1 report.pdf" "Q2 audit.csv")
for f in "\${files[@]}"; do
  printf '  file=[%s]\\n' "$f"
done`,
            output: `bare $arr   = alpha
elem0 len   = 5
count       = 4
slice(1,2)  = beta gamma
sparse cnt  = 5
sparse keys = 0 2 3 4 7
  file=[Q1 report.pdf]
  file=[Q2 audit.csv]`
          },
          {
            title: "Associative Arrays (Bash 4.0+): Frequency Count & Key Lookup",
            description:
              "Note: Requires **Bash 4.0+** (Linux default; macOS users need Homebrew Bash 5.x). Shows `declare -A`, safe key iteration `${!freq[@]}`, and `[[ -v freq[key] ]]` existence check.",
            language: "bash",
            code: `#!/usr/bin/env bash
# Requires Bash 4.0+
declare -A freq=()
events=(NSE BSE NSE MCX NSE BSE)

for ex in "\${events[@]}"; do
  (( freq["$ex"]++ ))
done

echo "Unique exchanges: \${#freq[@]}"
for k in "\${!freq[@]}"; do
  printf '%s -> %d\\n' "$k" "\${freq[$k]}"
done | sort

# Key existence test (Bash 4.2+)
[[ -v freq[NSE] ]] && echo "NSE present"
[[ -v freq[CDR] ]] || echo "CDR absent"`,
            output: `Unique exchanges: 3
BSE -> 2
MCX -> 1
NSE -> 3
NSE present
CDR absent`
          }
        ],
        prosCons: {
          advantages: [
            "`\"${arr[@]}\"` preserves whitespace, tabs, and special characters safely across loops and command invocations.",
            "Associative arrays (`declare -A`) replace clunky parallel arrays or `grep`/`awk` lookups for in-memory maps.",
            "Built-in slicing, length `${#arr[@]}`, and key introspection `${!arr[@]}` require zero external processes."
          ],
          disadvantages: [
            "Completely unsupported in POSIX `sh` / Ubuntu `dash`, and `declare -A` fails on macOS's default Bash 3.2.",
            "Bash lacks true 2D/nested arrays and cannot `export` arrays into child process environments.",
            "Associative array key order is arbitrary hash order (must pipe to `sort` for deterministic output)."
          ],
          useCases: [
            "Building dynamic CLI argument lists safely: `flags=(-s -S); [[ $strict ]] && flags+=(--fail); curl \"${flags[@]}\" \"$url\"`.",
            "In-script deduplication, histogram/error-code counters, and service→port lookup tables via `declare -A`.",
            "Reading CSV fields cleanly into indexed slots with `IFS=, read -ra row`."
          ]
        },
        examPoints: [
          "**`$arr` prints element `0` only** (`${arr[0]}`); always write **`\"${arr[@]}\"`** to access all elements safely.",
          "**`${#arr[@]}`** = number of populated elements; **`${#arr[0]}`** = character length of element `0`; **`${!arr[@]}`** = populated keys/indices.",
          "**`unset 'arr[i]'`** leaves a **sparse hole** (does NOT shift indices down); quote brackets to prevent globbing.",
          "**`arr+=(\"x\")`** appends a new element; omitting parentheses (**`arr+=\"x\"`**) concatenates `\"x\"` onto **`arr[0]`**!",
          "**`declare -A`** (Bash **4.0+**) is mandatory for associative arrays; omitting it turns string keys into index `0`, overwriting `map[0]`!",
          "Bash arrays are **0-indexed**, non-POSIX (fail in `dash`), and **cannot be exported** to child processes."
        ],
        relatedConceptIds: ["shp-positional", "shp-loops", "shp-strings"],
        quickRevision: [
          {
            id: "shp-arrays-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Bare $arr & Append Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Bash script print?",
            codeSnippet: {
              language: "bash",
              code: `a=(cat dog)
a+=bat
echo "\${#a[@]}:\${a[0]}:\${a[1]}"`
            },
            options: [
              "`3:cat:dog`",
              "`2:catbat:dog`",
              "`3:catbat:dog`",
              "Syntax error on `a+=bat`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Appending a new element requires parentheses: `a+=(bat)`.",
              "Correct: Without parentheses, `a+=bat` performs string concatenation on bare `a`, which targets **`a[0]`**! So `a[0]` becomes `catbat`, `a[1]` stays `dog`, and length stays `2`.",
              "Incorrect: No third element is created.",
              "Incorrect: `a+=bat` is valid Bash syntax that mutates element 0."
            ],
            answer: "`2:catbat:dog`",
            explanation: "Always wrap appended array elements in parentheses: `a+=(bat)`. Without parentheses, Bash treats `a` as `${a[0]}` and appends to element 0!"
          },
          {
            id: "shp-arrays-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Missing declare -A",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In Bash 5.x, a developer forgets `declare -A` and runs:\n`m[alpha]=10; m[beta]=20; echo \"${#m[@]} ${m[alpha]} ${m[beta]}\"`. What prints?",
            options: [
              "`2 10 20`",
              "`1 20 20`",
              "`0 10 20`",
              "Error: non-numeric subscript"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: That requires `declare -A m` first.",
              "Correct: Without `declare -A`, `m` is an **indexed** array whose subscripts are evaluated arithmetically! Unset variables `alpha` and `beta` both evaluate to **`0`**, so `m[beta]=20` overwrites `m[0]`! Length is `1`, and both `${m[alpha]}` and `${m[beta]}` read `m[0]` (`20`).",
              "Incorrect: `m[0]` is populated, so length is `1`.",
              "Incorrect: Bash silently treats string subscripts on indexed arrays as arithmetic expressions evaluating unset names to `0`."
            ],
            answer: "`1 20 20`",
            explanation: "Always declare associative arrays with `declare -A` (Bash 4.0+). Otherwise every string key collapses to integer index `0`."
          },
          {
            id: "shp-arrays-q3",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Sparse Arrays",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "After `x=(p q r s); unset 'x[1]'; x[9]=z`, what are `\${#x[@]}` and `\${!x[@]}`?",
            options: [
              "`10` and `0 1 2 3 4 5 6 7 8 9`",
              "`4` and `0 2 3 9`",
              "`3` and `0 1 2`",
              "`4` and `0 1 2 3`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Bash arrays are sparse—`${#x[@]}` counts populated elements, not `max_index + 1`.",
              "Correct: `unset 'x[1]'` removes `q` without shifting `r` or `s`; `x[9]=z` adds index `9`. Populated keys are `0 2 3 9`, so count is `4`.",
              "Incorrect: `x[9]=z` adds a 4th element and indices do not renumber.",
              "Incorrect: Keys retain their original sparse numbers `0 2 3 9`."
            ],
            answer: "`4` and `0 2 3 9`",
            explanation: "`${#arr[@]}` counts **populated** entries and `${!arr[@]}` lists their actual indices—holes left by `unset` are preserved."
          },
          {
            id: "shp-arrays-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Length Syntax",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `words=(hi hello world)`, what does `echo \"\${#words} \${#words[@]}\"` print?",
            options: [
              "`3 3`",
              "`2 3`",
              "`14 3`",
              "`3 2`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `${#words}` does NOT return the element count; it measures element 0 (`\"hi\"`).",
              "Correct: Bare `${#words}` equals `${#words[0]}`, the string length of `\"hi\"` (`2`). `${#words[@]}` returns the array element count (`3`).",
              "Incorrect: Total character count across elements is not computed by `${#words}`.",
              "Incorrect: The two outputs are swapped."
            ],
            answer: "`2 3`",
            explanation: "Always include `[@]` for array count (`${#arr[@]}`); bare `${#arr}` silently measures the character length of element `0`."
          },
          {
            id: "shp-arrays-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Array Quoting & Export",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is **TRUE** about Bash arrays?",
            options: [
              "`export arr` cleanly shares an indexed array with child Bash scripts.",
              "`unset arr[1]` should be quoted as `unset 'arr[1]'` to prevent accidental pathname globbing against files like `arr1`.",
              "`\"${arr[*]}\"` preserves multi-word elements as separate loop iterations.",
              "Indexed arrays are required by POSIX.1-2017 `/bin/sh`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Environment variables (`envp`) are flat `KEY=VALUE` strings; Bash cannot export arrays to child processes.",
              "Correct: `[1]` is a valid shell glob matching single char `1`! If a file named `arr1` exists in cwd, unquoted `unset arr[1]` expands to `unset arr1` instead of deleting element `1`.",
              "Incorrect: `\"${arr[*]}\"` merges all elements into **one single string**; `\"${arr[@]}\"` preserves separate iterations.",
              "Incorrect: POSIX `sh`/`dash` has NO arrays at all."
            ],
            answer: "`unset arr[1]` should be quoted as `unset 'arr[1]'` to prevent accidental pathname globbing against files like `arr1`.",
            explanation: "Subtle real-world bug: always quote `'arr[i]'` inside `unset` because `[i]` is a glob pattern before `unset` runs!"
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 10: String Operations
  // ============================================================================
  {
    id: "shp-t-strings",
    title: "10. String Operations",
    moduleId: "shp-mod-flow",
    moduleTitle: "Module 2 · Control Flow, Functions, Arrays & Strings",
    summary:
      "Built-in zero-fork string manipulation via parameter expansion: length ${#s}, slicing ${s:off:len} and negative-offset space trap, shortest/longest prefix/suffix stripping (#/##/%/%%), replace (/, //, /#, /%), Bash 4.0+ case conversion (^^/,,), and glob/regex matching.",
    concepts: [
      {
        id: "shp-strings",
        title: "String Operations: Slicing, #/##/%/%% Stripping, Replace & Case",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Parameter Expansion Strings",
        phaseAlignment: "Phase I",
        syllabusTags: ["Shell Programming", "String Operations", "Parameter Expansion", "Regex"],
        definition:
          "Shell string operations manipulate text **in-process with zero external forks** (no `cut`, `sed`, `basename`, `dirname`, or `tr` subprocesses!) using **parameter expansion** syntax: length `${#s}`, slicing `${s:off:len}`, shortest/longest prefix & suffix stripping (`#`/`##`/`%`/`%%`), pattern replacement (`/`/`//`/`/#`/`/%`), case conversion (`^`/`^^`/`,`/`,,`, Bash 4.0+), and glob/regex matching inside `[[ ]]`.",
        whyItExists:
          "Calling `basename`, `sed`, or `tr` inside a loop over 50,000 filenames forks 50,000 OS processes and takes minutes. Built-in parameter expansions execute directly in Bash's memory in milliseconds—and POSIX `#`, `##`, `%`, `%%` work even in strict `dash`!",
        howItWorks:
          "### 1. Length & Substring Slicing\n- **Length (POSIX)**: `${#s}` returns character length (UTF-8 aware in modern Bash/Zsh under UTF-8 locale!).\n- **Slice (Bash/Zsh/Ksh — NOT POSIX)**: `${s:offset}` (to end) or `${s:offset:length}` (0-based!).\n- **Negative Offset Trap (High-Yield!)**: **`${s: -4}`** (space before `-4`!) or **`${s:(-4)}`** returns the **last 4 characters**! Writing **`${s:-4}`** (NO space!) is completely different—it is the **default-value operator**, returning `4` if `s` is unset/empty, otherwise ALL of `s`!\n\n### 2. Prefix & Suffix Pattern Stripping (POSIX — Works Everywhere!)\nMnemonic on a QWERTY keyboard: **`#` is LEFT of `$` (strips PREFIX / left end)**; **`%` is RIGHT of `$` (strips SUFFIX / right end)**. **One symbol = shortest match; two symbols = longest (greedy) match.** Patterns are **globs**, NOT regex!\nFor `p=\"/var/log/sebi/app.tar.gz\"`:\n- `${p#*/}` (shortest prefix `*/`): removes `/` → `var/log/sebi/app.tar.gz`\n- `${p##*/}` (longest prefix `*/`): removes `/var/log/sebi/` → **`app.tar.gz`** (instant `basename`!)\n- `${p%/*}` (shortest suffix `/*`): removes `/app.tar.gz` → **`/var/log/sebi`** (instant `dirname`!)\n- `${p%.*}` (shortest suffix `.*`): removes `.gz` → `/var/log/sebi/app.tar`\n- `${p%%.*}` (longest suffix `.*`): removes `.tar.gz` → `/var/log/sebi/app`\n\n### 3. Pattern Replacement (Bash/Ksh/Zsh — NOT POSIX)\n- **`${s/pat/rep}`**: Replaces **first** match only.\n- **`${s//pat/rep}`**: Replaces **ALL** matches globally.\n- **`${s/#pat/rep}`**: Replaces only if `pat` matches at the **start** (prefix anchor).\n- **`${s/%pat/rep}`**: Replaces only if `pat` matches at the **end** (suffix anchor).\n- Omitting `/rep` (e.g., `${s// /}`) deletes all matches!\n\n### 4. Case Conversion (Bash 4.0+ — NOT POSIX, NOT macOS Bash 3.2!)\n- `${s^}` uppercase **first** char · **`${s^^}`** uppercase **ALL** chars.\n- `${s,}` lowercase **first** char · **`${s,,}`** lowercase **ALL** chars.\n- Optional pattern selects specific chars (e.g., `${s^^[aeiou]}` uppercases vowels only).\n\n### 5. Pattern & Regex Matching (`[[ ]]`)\n- **Glob match**: `[[ $s == *.tar.gz ]]` (unquoted RHS!).\n- **Extended Regex (ERE)**: `[[ $s =~ ^([A-Z]+)-([0-9]{4})$ ]]` — **never quote the regex**! Capture groups land in **`${BASH_REMATCH[0]}`** (full match), `${BASH_REMATCH[1]}` (group 1), `${BASH_REMATCH[2]}` (group 2).",
        keyDetails: [
          "**`#` = Left/Prefix, `%` = Right/Suffix** (just like their positions around `$` on a keyboard!); doubled **`##` / `%%` = longest (greedy) match**.",
          "**All Four Strip Operators (`#`, `##`, `%`, `%%`) & `${#s}` Are POSIX**: They work reliably in `dash` (`#!/bin/sh`), unlike slicing, replace, and case operators.",
          "**`${s: -4}` vs `${s:-4}` Trap**: Space (or parentheses `${s:(-4)}`) is **mandatory** for negative offsets; without a space, `:-` parses as default-value expansion!",
          "**Patterns Are Globs, NOT Regex**: Use `*`, `?`, `[a-z]` in `#`, `%`, `/`, and `==`; regex (`+`, `\\d`, `()`) only works with `[[ =~ ]]`.",
          "**Case Conversion (`^`, `^^`, `,`, `,,`) Needs Bash 4.0+**: Fails with `bad substitution` in macOS's default Bash 3.2 or Dash.",
          "**Anchored Replace**: `${s/#pre/new}` anchors at start; `${s/%suf/new}` anchors at end; `${s//old/new}` replaces every match.",
          "**Zero Subprocess Overhead**: Built-in parameter expansions run in-memory without forking `sed`, `cut`, `basename`, `dirname`, or `tr`.",
          "**`[[ =~ ]]` Captures into `BASH_REMATCH`**: Index `0` = whole match, `1..n` = parenthesized groups; quoting RHS breaks regex semantics."
        ],
        workedExample: {
          title: "Zero-Fork Filename Parsing on `/var/log/sebi/app.tar.gz`",
          scenario:
            "Extract (1) directory path, (2) filename, (3) single-extension stem, and (4) base name without double extension from `p=\"/var/log/sebi/app.tar.gz\"` using only POSIX parameter expansion.",
          expectedOutcome:
            "Directory `${p%/*}` = **`/var/log/sebi`**. Filename `${p##*/}` = **`app.tar.gz`**. Strip `.gz` via `${p%.*}` = **`/var/log/sebi/app.tar`**. Strip `.tar.gz` via `${p%%.*}` = **`/var/log/sebi/app`**. Combine: `f=${p##*/}; base=${f%%.*}` → **`app`**."
        },
        visual: {
          title: "String Anatomy: Prefix (#/##), Suffix (%/%%) & Slice (${s:off:len})",
          caption: "Exact boundaries stripped from p=\"/var/log/sebi/app.tar.gz\" (length 24, 0-based indices).",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "/", highlight: "warn" },
              { index: "1..13", value: "var/log/sebi/", highlight: "warn" },
              { index: "14..16", value: "app", highlight: "success" },
              { index: "17..20", value: ".tar", highlight: "accent" },
              { index: "21..23", value: ".gz", highlight: "accent" }
            ],
            pointers: [
              { label: "${p#*/} drops [0]", cellIndex: 0, color: "warn" },
              { label: "${p##*/} keeps 14..23", cellIndex: 2, color: "success" },
              { label: "${p%.*} drops .gz", cellIndex: 4, color: "accent" }
            ],
            bracket: { from: 0, to: 1, label: "${p##*/} strips longest '*/' (0..13) → app.tar.gz" }
          },
          components: [
            { label: "${p#*/} vs ${p##*/}", desc: "Shortest `*/` drops only leading `/`; longest `*/` drops `/var/log/sebi/` (basename!)." },
            { label: "${p%.*} vs ${p%%.*}", desc: "Shortest `.*` drops `.gz`; longest `.*` drops `.tar.gz`." },
            { label: "${s:off:len}", desc: "0-based substring slice; negative offset requires space `${s: -3}` or `${s:(-3)}`." }
          ],
          walkthroughSteps: [
            "Visualize `p` split into `/` prefix segments on the left and `.tar` / `.gz` suffixes on the right.",
            "Prefix `#` eats from index 0 rightward: `#*/` stops at the first `/`; `##*/` races to the last `/`.",
            "Suffix `%` eats from index 23 leftward: `%.*` stops at the last `.`; `%%.*` races to the first `.`.",
            "None of these operators mutate `p`—they return a transformed value directly into stdout/assignment."
          ]
        },
        comparisonTable: {
          title: "Parameter Expansion String Operations Cheat Sheet",
          headers: ["Syntax", "POSIX?", "Result on Example", "Notes / Trap"],
          rows: [
            ["`${#s}`", "Yes", "`s=\"SEBI\"` → `4`", "Character count (locale-aware)"],
            ["`${s:off:len}`", "No (Bash)", "`s=\"ABCDEFGH\"`, `${s:2:3}` → `CDE`", "0-based; length is count, NOT end index!"],
            ["`${s: -n}` / `${s:(-n)}`", "No (Bash)", "`s=\"SEBI_2026\"`, `${s: -4}` → `2026`", "NO space (`${s:-4}`) means default value!"],
            ["`${s#pat}`", "Yes", "`p=\"a/b/c\"`, `${p#*/}` → `b/c`", "Shortest **prefix** strip (glob)"],
            ["`${s##pat}`", "Yes", "`p=\"a/b/c\"`, `${p##*/}` → `c`", "Longest **prefix** strip (`basename`)"],
            ["`${s%pat}`", "Yes", "`p=\"a.tar.gz\"`, `${p%.*}` → `a.tar`", "Shortest **suffix** strip"],
            ["`${s%%pat}`", "Yes", "`p=\"a.tar.gz\"`, `${p%%.*}` → `a`", "Longest **suffix** strip"],
            ["`${s/old/new}`", "No (Bash)", "`\"a_a_a\"` → `b_a_a`", "Replaces **first** match only"],
            ["`${s//old/new}`", "No (Bash)", "`\"a_a_a\"` → `b_b_b`", "Replaces **all** matches"],
            ["`${s/#old/new}` / `/%`", "No (Bash)", "`/#a/b` → `b_a_a`, `/%a/b` → `a_a_b`", "Start-anchored / end-anchored replace"],
            ["`${s^^}` / `${s,,}`", "No (Bash 4+)", "`\"SeBi\"` → `SEBI` / `sebi`", "`^` / `,` single symbol = first char only"],
            ["`[[ $s =~ re ]]`", "No (Bash 3+)", "`BASH_REMATCH[1..n]`", "Do NOT quote `re`; POSIX ERE syntax"]
          ]
        },
        examples: [
          {
            title: "Prefix/Suffix Stripping, Slicing & The ${s: -4} vs ${s:-4} Trap",
            description:
              "Runs cleanly on Bash 3.2+ and 5.x. Demonstrates POSIX path parsing (`#`, `##`, `%`, `%%`) and why a single space completely changes `${s: -4}` vs `${s:-4}`.",
            language: "bash",
            code: `#!/usr/bin/env bash
p="/var/log/sebi/app.tar.gz"
echo "len   = \${#p}"
echo "#*/   = \${p#*/}"
echo "##*/  = \${p##*/}"
echo "%/*   = \${p%/*}"
echo "%.*   = \${p%.*}"
echo "%%.*  = \${p%%.*}"

s="SEBI_2026"
echo "slice(0,4)    = \${s:0:4}"
echo "neg WITH spc  = \${s: -4}"     # last 4 chars -> 2026
echo "neg NO space  = \${s:-4}"      # default op!  -> SEBI_2026
echo "neg parens    = \${s:(-4):2}"  # 2 chars starting 4 from end -> 20`,
            output: `len   = 24
#*/   = var/log/sebi/app.tar.gz
##*/  = app.tar.gz
%/*   = /var/log/sebi
%.*   = /var/log/sebi/app.tar
%%.*  = /var/log/sebi/app
slice(0,4)    = SEBI
neg WITH spc  = 2026
neg NO space  = SEBI_2026
neg parens    = 20`
          },
          {
            title: "Replacement (/, //, /#, /%), Case (Bash 4.0+) & Regex BASH_REMATCH",
            description:
              "Shows single, global, prefix-anchored, and suffix-anchored replacement, Bash 4.0+ case conversion (`^`, `^^`, `,`, `,,`), and capturing transaction ID fields with `[[ =~ ]]`.",
            language: "bash",
            code: `#!/usr/bin/env bash
t="foo_foo_foo"
echo "first : \${t/foo/bar}"
echo "all   : \${t//foo/bar}"
echo "start : \${t/#foo/bar}"
echo "end   : \${t/%foo/bar}"
echo "delete: \${t//_/}"

# Case conversion (requires Bash 4.0+!)
name="sEbi Grade a"
echo "upper1: \${name^}"     # SEbi Grade a
echo "upperA: \${name^^}"    # SEBI GRADE A
echo "lowerA: \${name,,}"    # sebi grade a

# Extended regex capture with BASH_REMATCH (Bash 3+)
code="TXN-2026-042"
if [[ $code =~ ^([A-Z]+)-([0-9]{4})-([0-9]+)$ ]]; then
  echo "match=\${BASH_REMATCH[0]} type=\${BASH_REMATCH[1]} yr=\${BASH_REMATCH[2]} seq=\${BASH_REMATCH[3]}"
fi`,
            output: `first : bar_foo_foo
all   : bar_bar_bar
start : bar_foo_foo
end   : foo_foo_bar
delete: foofoofoo
upper1: SEbi Grade a
upperA: SEBI GRADE A
lowerA: sebi grade a
match=TXN-2026-042 type=TXN yr=2026 seq=042`
          }
        ],
        prosCons: {
          advantages: [
            "Zero external process forks—10–100× faster than calling `sed`, `awk`, `tr`, `basename`, or `cut` inside loops.",
            "`${#s}`, `#`, `##`, `%`, `%%` are 100% POSIX-compliant and work even in `dash`.",
            "`BASH_REMATCH` gives native regex capture groups without extra pipes."
          ],
          disadvantages: [
            "Cryptic punctuation syntax (`##`, `%%`, `${s: -4}`, `${s^^}`) hurts readability for newcomers.",
            "Slicing, replacement, and case conversion are non-POSIX; `^^`/`,,` additionally require Bash 4.0+.",
            "Replacement patterns use globs (no regex backreferences like `\\1`—use `sed`/`awk` for complex transforms)."
          ],
          useCases: [
            "Loop-fast file extension swaps (`mv \"$f\" \"${f%.jpeg}.jpg\"`).",
            "Validating ticket/PAN/date formats with `[[ $id =~ ... ]]` and extracting fields via `BASH_REMATCH`.",
            "Normalizing user/env flags to lowercase with `${env,,}` (Bash 4+)."
          ]
        },
        examPoints: [
          "**`#` / `##`** strip **prefix** (left side); **`%` / `%%`** strip **suffix** (right side); doubled = **longest (greedy)** match. All four are **POSIX**!",
          "**`${s: -4}`** (space required!) extracts the **last 4 chars**; **`${s:-4}`** (no space!) is the **default-value** operator returning `4` if unset/empty!",
          "**`${s:offset:length}`** takes a *character count* as its 3rd argument, NOT an end index!",
          "**`${s/p/r}`** replaces first; **`${s//p/r}`** replaces all; **`/#`** anchors start; **`/%`** anchors end.",
          "**`${s^^}` / `${s,,}`** (Bash **4.0+**) convert whole string to upper/lower; **`^` / `,`** convert only the first character.",
          "**`[[ $s =~ regex ]]`**: keep regex unquoted; captures appear in **`${BASH_REMATCH[0..n]}`**."
        ],
        relatedConceptIds: ["shp-variables", "shp-conditionals", "shp-arrays"],
        quickRevision: [
          {
            id: "shp-strings-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Prefix & Suffix Stripping",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `f=\"/opt/data/archive.backup.tar.gz\"`, what does `echo \"\${f##*/} | \${f%%.*}\"` print?",
            options: [
              "`archive.backup.tar.gz | /opt/data/archive`",
              "`opt/data/archive.backup.tar.gz | /opt/data/archive.backup.tar`",
              "`archive.backup.tar.gz | /opt/data/archive.backup.tar`",
              "`gz | archive`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct: `##*/` strips the **longest** prefix ending in `/` (`/opt/data/`), leaving `archive.backup.tar.gz`. `%%.*` strips the **longest** suffix starting with `.` (`.backup.tar.gz`), leaving `/opt/data/archive`.",
              "Incorrect: That describes single `#*/` and single `%.*` (shortest matches).",
              "Incorrect: `%%.*` is greedy (longest suffix), stripping `.backup.tar.gz` rather than just `.gz`.",
              "Incorrect: `#` strips left-side prefixes and `%` strips right-side suffixes."
            ],
            answer: "`archive.backup.tar.gz | /opt/data/archive`",
            explanation: "Single `#`/`%` = shortest match; double `##`/`%%` = longest (greedy) match. Note `%%.*` operates on the full original `f` (so `/opt/data/` stays untouched!)."
          },
          {
            id: "shp-strings-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Negative Offset Space Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An engineer writes `year=\"FY_2026\"; echo \"\${year:-4}\"` expecting `2026`. What is ACTUALLY printed, and how do you fix it?",
            options: [
              "Prints `4`; fix with `${year:4}`.",
              "Prints `FY_2026` because without a space, `:-` is the **default-value** operator; fix with `${year: -4}` or `${year:(-4)}`.",
              "Prints `FY_`; fix with `${year::-4}`.",
              "Fails with `bad substitution`; negative offsets are impossible in Bash."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `year` is non-empty, so default fallback `4` is never used.",
              "Correct: Bash parses `${year:-4}` as *default `4` if unset/empty*, returning `FY_2026`. Inserting a space (`${year: -4}`) or parentheses (`${year:(-4)}`) activates negative substring slicing → `2026`.",
              "Incorrect: `${year::-4}` actually slices from index 0 to length-4 (Bash 4.2+: `FY_`), not the bug described.",
              "Incorrect: Negative offsets are supported cleanly in Bash when preceded by a space or wrapped in parentheses."
            ],
            answer: "Prints `FY_2026` because without a space, `:-` is the **default-value** operator; fix with `${year: -4}` or `${year:(-4)}`.",
            explanation: "One missing space turns substring slicing (`${v: -n}`) into default substitution (`${v:-n}`)—one of the most famous Bash exam traps!"
          },
          {
            id: "shp-strings-q3",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Substring Offset & Length",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Given `s=\"ABCDEFGHIJ\"`, what is the value and length of `\${s:3:4}`?",
            options: [
              "`CD` (length 2)",
              "`DEFG` (length 4)",
              "`DE` (length 2)",
              "`CDEF` (length 4)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: Indices in Bash slicing are 0-based (`3` is `D`, not `C`), and the 3rd field is **length**, not end index.",
              "Correct: Index 0=`A`, 1=`B`, 2=`C`, **3=`D`**. Starting at `D` and taking **4 characters** yields `DEFG` (length 4).",
              "Incorrect: Unlike Python `s[3:4]`, Bash's second number is *count*, NOT stop index!",
              "Incorrect: Index `3` is `D` (0-indexed), not `C`."
            ],
            answer: "`DEFG` (length 4)",
            explanation: "Remember: Python `s[3:4]` uses `(start, stop)`, whereas Bash **`${s:3:4}`** uses **`(0-based offset, length)`** → `DEFG`!"
          },
          {
            id: "shp-strings-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Anchored Replace",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does this Bash script print?",
            codeSnippet: {
              language: "bash",
              code: `x="ab_ab_ab"
echo "\${x/#ab/XY} | \${x/%ab/XY} | \${x//ab/XY}"`
            },
            options: [
              "`XY_XY_XY | ab_ab_XY | XY_ab_ab`",
              "`XY_ab_ab | ab_ab_XY | XY_XY_XY`",
              "`ab_ab_XY | XY_ab_ab | XY_ab_XY`",
              "`XY_ab_ab | XY_ab_ab | XY_XY_XY`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect: `/#` anchors at the start only (not global), and `//` is global (not first).",
              "Correct: `/#ab` replaces `ab` only at the **beginning** (`XY_ab_ab`); `/%ab` replaces `ab` only at the **end** (`ab_ab_XY`); `//ab` replaces **all** occurrences (`XY_XY_XY`).",
              "Incorrect: `/#` and `/%` are reversed here.",
              "Incorrect: `/%` matches at the suffix (end), not the prefix (start)."
            ],
            answer: "`XY_ab_ab | ab_ab_XY | XY_XY_XY`",
            explanation: "The same `#` (left/start) and `%` (right/end) anchor mnemonic applies to Bash parameter replacement: `/#pat`, `/%pat`, and `//pat` (global)."
          },
          {
            id: "shp-strings-q5",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "POSIX Portability & Case Conversion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which string expression works portably inside a strict POSIX `#!/bin/sh` (`dash`) script?",
            options: [
              "`${name^^}`",
              "`${name:0:3}`",
              "`${name//a/b}`",
              "`${name%.log}`"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect: `${name^^}` (case modification) requires **Bash 4.0+** and fails in both Dash and macOS Bash 3.2.",
              "Incorrect: `${name:off:len}` substring slicing is a Bash/Ksh/Zsh extension, not POSIX.",
              "Incorrect: `${name//a/b}` pattern substitution is non-POSIX and fails with `Bad substitution` in Dash.",
              "Correct: Length `${#name}` and all four prefix/suffix strip operators (`#`, `##`, `%`, `%%`) are strictly **POSIX** and work cleanly in Dash!"
            ],
            answer: "`${name%.log}`",
            explanation: "Know your POSIX boundary for exams: `${#s}`, `#`, `##`, `%`, `%%`, and `:-/:=/:?/:+` are **POSIX**; slicing, `/`/`//`, `^^`/`,,`, and `[[ =~ ]]` are **Bash extensions**."
          }
        ]
      }
    ]
  }
];
