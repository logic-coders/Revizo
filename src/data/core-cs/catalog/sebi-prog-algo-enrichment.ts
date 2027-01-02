import { CoreCSConcept } from "@/types/core-cs";

/**
 * Canonical SEBI Grade A IT (Phase I & Phase II) unified enrichment concepts:
 * Programming Basics, C Language Core, C++ vs Java OOP Differences,
 * String Manipulation (10% Phase II), JSON Objects & Client-Server vs P2P.
 *
 * Each concept is appended DIRECTLY into its single canonical Core CS topic —
 * zero duplicated Phase I / Phase II copies.
 */
export const SEBI_PROG_CONCEPTS_ENRICHMENT: Record<string, CoreCSConcept[]> = {
  "prog-t-exec": [
    {
      id: "sebi-prog-basics-types",
      title: "Variables, Data Types, Operators, Precedence, Type Casting & Control Flow (C / C++ / Java)",
      difficulty: "Beginner",
      estimatedReadMins: 14,
      subtopic: "Language Fundamentals",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 30% + Phase II 20% Programming Concepts" },
        { exam: "GATE", priority: "High", note: "C expressions, precedence & type promotion" },
        { exam: "RBI", priority: "High", note: "Output-tracing MCQs" },
        { exam: "TRE", priority: "High", note: "Core language fundamentals" },
      ],
      syllabusTags: ["Variables", "Data Types", "Operators", "Type Casting", "Control Flow"],
      definition:
        "Think of a **variable** as a labeled box in memory. Its **data type** tells the computer how big the box is and what kind of value fits inside (whole number, decimal, letter, or true/false). **Operators** (`+`, `*`, `&&`, `==`) combine values in a fixed priority order, **casting** converts one type into another, and **control flow** (`if`, `switch`, `for`, `while`) decides which line runs next.",
      whyItExists:
        "Most code-output exam questions are really testing just three simple rules: **(1)** integer division drops decimals (`5 / 2 = 2`), **(2)** which operator runs first, and **(3)** whether changing a type changes the value (like `-1` compared to an unsigned number).",
      workedExample: {
        title: "Mixed-Type Expression & Short-Circuit Evaluation",
        scenario: "Trace `int a = 5, b = 2; double x = a / b; double y = (double)a / b;` and `if (b != 0 && a / b > 1)`.",
        expectedOutcome:
          "`a / b` runs integer division first (`2`), then widens to `2.0` (`x = 2.0`). `(double)a / b` casts `a` first so division runs in floating-point (`y = 2.5`). Short-circuit `&&` skips the RHS when LHS is false, preventing divide-by-zero.",
      },
      visual: {
        title: "C / C++ / Java Usual Arithmetic Type Promotion Ladder",
        caption: "In binary expressions, the narrower operand promotes rightward before the operation executes.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "b1", title: "byte / char / short", subtitle: "1–2 bytes", items: ["Auto-promoted to int", "in arithmetic ops"], tone: "neutral" },
            { id: "b2", title: "int", subtitle: "4 bytes", items: ["Default integer", "math unit"], tone: "accent" },
            { id: "b3", title: "long", subtitle: "4–8 bytes", items: ["LP64: 8B, LLP64: 4B", "Java: always 8B"], tone: "accent" },
            { id: "b4", title: "float", subtitle: "4 bytes", items: ["IEEE-754 single", "~7 decimal digits"], tone: "warn" },
            { id: "b5", title: "double", subtitle: "8 bytes", items: ["IEEE-754 double", "~15–17 digits"], tone: "success" },
          ],
          links: [
            { from: "b1", to: "b2", label: "promote" },
            { from: "b2", to: "b3", label: "promote" },
            { from: "b3", to: "b4", label: "promote" },
            { from: "b4", to: "b5", label: "promote" },
          ],
        },
        components: [
          { label: "Integer Promotion", desc: "`char`, `short`, and Java `byte` automatically widen to `int` inside `+`, `-`, `*`, `/`." },
          { label: "Assignment Truncation", desc: "Casting happens at evaluation time; assigning `double` back into `int` fails compilation in Java and truncates in C/C++." },
        ],
        walkthroughSteps: [
          "Check operand types of the innermost highest-precedence operator first.",
          "Promote `byte`/`short`/`char` to `int`; then widen the narrower operand to match the wider one.",
          "Execute the operator (`int / int` ALWAYS truncates toward zero).",
          "Assign to the target variable — narrow assignments require an explicit cast in Java.",
        ],
      },
      howItWorks:
        "1. **Classification of Types**: Primitive/value types (`int`, `char`, `float`, `double`, `bool`/`boolean`) hold bits directly; reference/pointer types hold addresses.\n2. **Operator Precedence & Associativity**: Highest to lowest: `()`/`[]`/`->`/`.` → Unary (`++`, `--`, `!`, `~`, `(type)`, `sizeof`) [Right→Left] → `* / %` → `+ -` → Shifts `<< >>` → Relational `< <= > >=` → Equality `== !=` → Bitwise `&` → `^` → `|` → Logical `&&` → `||` → Ternary `?:` [Right→Left] → Assignment `= +=` [Right→Left] → Comma `,` (C/C++ only).\n3. **Short-Circuiting**: `A && B` skips `B` if `A` is false; `A || B` skips `B` if `A` is true. Non-short-circuit `&` / `|` always evaluate both sides.\n4. **Control Flow**: `if-else` checks booleans (Java forbids `if (1)`!). `switch` requires integer/char/enum (and `String` in Java 7+) and falls through without `break`. `do-while` executes **at least once**; `while` and `for` may execute zero times.",
      keyDetails: [
        "**C/C++ vs Java `sizeof`/Portability**: C/C++ primitive sizes depend on architecture (e.g., `long` is 4B on Windows 64-bit, 8B on Linux 64-bit); Java guarantees fixed sizes everywhere (`int`=4B, `long`=8B, `char`=2B UTF-16).",
        "**Boolean Strictness**: C treats `0` as false and any non-zero value as true; C++ has `bool` with implicit int conversion; Java strictly forbids converting `int` ↔ `boolean`.",
        "**Pre vs Post Increment**: `++i` increments then yields the new value; `i++` yields the old value then increments. In C/C++, modifying the same variable twice without a sequence point (`i = i++ + ++i`) is **Undefined Behavior (UB)**; Java evaluates operands strictly left-to-right.",
        "**Unsigned Conversion Trap (C/C++)**: Comparing `int x = -1; unsigned int y = 1; x < y` converts `-1` to `UINT_MAX`, making `-1 < 1` evaluate to **`false` (`0`)**!",
        "**Narrowing in Compound Assignment (Java)**: `byte b = 10; b = b + 1;` fails compilation (`int` to `byte`), yet `b += 1;` compiles because Java inserts an implicit cast `(byte)(b + 1)`.",
      ],
      comparisonTable: {
        title: "C vs C++ vs Java — Fundamentals & Type Behavior",
        headers: ["Feature", "C", "C++", "Java"],
        rows: [
          ["Primitive sizes", "Platform-dependent (`sizeof`)", "Platform-dependent", "Strictly fixed (JVM spec)"],
          ["`char` size & encoding", "1 byte (ASCII/byte)", "1 byte (ASCII/byte)", "2 bytes (unsigned UTF-16)"],
          ["Boolean type", "`int` (0 / non-0); `_Bool` (C99)", "`bool` (converts with `int`)", "`boolean` (NO int conversion)"],
          ["Unsigned types", "Yes (`unsigned int`, etc.)", "Yes", "No (except `char` & unsigned APIs)"],
          ["`if (x = 5)`", "Valid (always true!)", "Valid (always true!)", "Compile error (`int` != `boolean`)"],
          ["Evaluation order of `+`", "Unspecified (UB if unsequenced)", "Unspecified (pre-C++17)", "Strictly left-to-right"],
          ["`switch` on `String`", "No", "No", "Yes (Java 7+)"],
        ],
      },
      examples: [
        {
          title: "C / C++ / Java Casting, Increment & Short-Circuit Tracing",
          description: "Compare identical-looking expressions that behave differently across languages.",
          language: "java",
          code: `int a = 5, b = 2;
double d1 = a / b;          // 2.0 (int division BEFORE widening!)
double d2 = (double) a / b; // 2.5 (widening BEFORE division!)
int i = 5;
int res = i++ + ++i;        // Java: 5 + 7 = 12 (strict left-to-right; UB in C/C++!)
byte x = 10;
// x = x + 1;               // Compile error in Java (int -> byte)
x += 1;                     // OK: implicit (byte)(x + 1) -> 11
boolean safe = (b != 0) && (a / b == 2); // true (short-circuit)
System.out.println(d1 + " " + d2 + " " + res + " " + x + " " + safe);`,
          output: `2.0 2.5 12 11 true`,
        },
        {
          title: "C Signed vs Unsigned Trap",
          description: "Classic GATE / SEBI output trap with C integer conversions.",
          language: "c",
          code: `#include <stdio.h>
int main(void) {
    int a = -1;
    unsigned int b = 1;
    printf("%d\\n", a < b); // -1 converts to UINT_MAX -> 0 (false)!
    return 0;
}`,
          output: `0`,
        },
      ],
      prosCons: {
        advantages: [
          "Static typing catches shape and category bugs at compile time.",
          "Explicit casts clarify developer intent around precision loss.",
          "Short-circuit operators prevent unnecessary checks and crashes.",
        ],
        disadvantages: [
          "Implicit C/C++ signed-to-unsigned promotions produce subtle bugs.",
          "Java's lack of unsigned integers complicates low-level bit/protocol code.",
        ],
        useCases: [
          "Predicting code output without running a compiler.",
          "Writing safe arithmetic, bounds checks, and loop termination conditions.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: `switch` case labels must be compile-time constants and cannot duplicate; missing `break` causes **fall-through** until a `break` or closing `}`.",
        "**MCQ Trap**: `a = b = c = 5` works because assignment is **right-associative**.",
        "**MCQ Trap**: `5 / 2.0 == 2.5`, but `(double)(5 / 2) == 2.0` because parentheses force integer division first.",
        "**MCQ Trap**: `i = i++ + ++i` in C/C++ is **Undefined Behavior** — never pick a single numeric output if \"Undefined behavior\" is an option!",
        "**MCQ Pattern**: Difference between `while` (entry-controlled, ≥0 runs) and `do-while` (exit-controlled, ≥1 run).",
      ],
      relatedConceptIds: ["prog-c-var-scope", "prog-c-param-passing", "sebi-c-lang-core"],
      quickRevision: [
        {
          id: "qr-sebi-pb-1",
          type: "Output-Based",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In Java, what is printed by `int a = 7, b = 2; double r = (double)(a / b); System.out.print(r);`?",
          options: ["3.5", "3.0", "3", "Compilation error"],
          correctOptionIndex: 1,
          answer: "3.0",
          optionExplanations: [
            "Incorrect — `(double)` wraps the entire division result, not `a` alone.",
            "Correct — `7 / 2` evaluates as integer division (`3`), then casts to `double` (`3.0`).",
            "Incorrect — `r` is a `double`, so Java prints `3.0`.",
            "Incorrect — widening `int` to `double` is completely valid.",
          ],
          explanation: "Parentheses force `a / b` first (yielding integer `3`), and the cast `(double)` converts `3` to `3.0` afterward.",
        },
        {
          id: "qr-sebi-pb-2",
          type: "Output-Based",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In C, given `int x = -1; unsigned int y = 1;`, what does `printf(\"%d\", x < y);` output?",
          options: ["1", "0", "-1", "Compilation error"],
          correctOptionIndex: 1,
          answer: "0",
          optionExplanations: [
            "Incorrect — mathematically `-1 < 1`, but C promotes signed `int` to `unsigned int`.",
            "Correct — `-1` wraps to `UINT_MAX` (`2^32 - 1`), which is greater than `1`, so `x < y` is false (`0`).",
            "Incorrect — relational operators return `0` or `1` in C.",
            "Incorrect — mixed signed/unsigned comparison compiles (with optional warning).",
          ],
          explanation: "Under C usual arithmetic conversions, comparing signed `int` and `unsigned int` converts the signed operand to unsigned.",
        },
        {
          id: "qr-sebi-pb-3",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which statement compiles cleanly in Java?",
          options: ["`if (1) {}`", "`byte b = 10; b = b + 1;`", "`byte b = 10; b += 1;`", "`boolean ok = (boolean) 1;`"],
          correctOptionIndex: 2,
          answer: "`byte b = 10; b += 1;`",
          optionExplanations: [
            "Incorrect — Java forbids `int` conditions inside `if`.",
            "Incorrect — `b + 1` widens to `int` and cannot assign back to `byte` without a cast.",
            "Correct — Java defines compound assignment `E1 op= E2` as `E1 = (T)(E1 op E2)` with an implicit cast.",
            "Incorrect — `int` can never be cast to `boolean` in Java.",
          ],
          explanation: "Compound assignment inserts an implicit narrowing cast, unlike plain binary assignment.",
        },
        {
          id: "qr-sebi-pb-4",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is the key difference between `&&` and `&` when used with boolean operands in Java?",
          options: [
            "`&&` evaluates both sides; `&` short-circuits",
            "`&&` short-circuits when the left side is `false`; `&` always evaluates both sides",
            "`&&` works only on integers",
            "They behave identically in all cases",
          ],
          correctOptionIndex: 1,
          answer: "`&&` short-circuits when the left side is `false`; `&` always evaluates both sides",
          optionExplanations: [
            "Incorrect — that reverses their actual behavior.",
            "Correct — `&&` skips the right operand if the left is `false`, avoiding side effects or null/divide-by-zero errors.",
            "Incorrect — `&&` is logical AND for booleans.",
            "Incorrect — side effects on the right operand differ.",
          ],
          explanation: "Short-circuit `&&` guards expressions like `ptr != null && ptr.val > 0`.",
        },
        {
          id: "qr-sebi-pb-5",
          type: "Code-Tracing",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In C, why is `int y = i++ + ++i;` considered dangerous in exam questions?",
          options: [
            "It always equals `2 * i + 2`",
            "It is a syntax error",
            "It causes Undefined Behavior because `i` is modified twice without a sequence point",
            "It always causes integer overflow",
          ],
          correctOptionIndex: 2,
          answer: "It causes Undefined Behavior because `i` is modified twice without a sequence point",
          optionExplanations: [
            "Incorrect — different compilers/flags may output different values.",
            "Incorrect — it is syntactically valid C.",
            "Correct — modifying the same scalar object more than once between sequence points is UB in C/C++.",
            "Incorrect — overflow is unrelated here.",
          ],
          explanation: "C/C++ do not specify operand evaluation order for `+`; Java guarantees strict left-to-right evaluation.",
        },
      ],
    },
  ],

  "dsa-t-prog-concepts": [
    {
      id: "sebi-c-lang-core",
      title: "C Programming Core: Storage Classes, Struct vs Union, Preprocessor, File I/O & Function Pointers",
      difficulty: "Intermediate",
      estimatedReadMins: 16,
      subtopic: "C Language Internals",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 30% + Phase II 20% C/C++/Java" },
        { exam: "GATE", priority: "High", note: "Frequently tested in GATE C programming" },
        { exam: "TRE", priority: "High", note: "Storage classes, struct/union & macros" },
        { exam: "RBI", priority: "Moderate", note: "Core C concepts" },
      ],
      syllabusTags: ["C Programming", "Storage Classes", "Struct vs Union", "Preprocessor", "Function Pointers", "File I/O"],
      definition:
        "Five everyday C features control your program behind the scenes:\n- **Storage classes** (`auto`, `register`, `static`, `extern`): decide **how long** a variable lives and **where** it is visible.\n- **`struct` vs `union`**: group fields side by side (`struct`) vs share the exact same memory bytes (`union`).\n- **Preprocessor (`#define`, `#include`)**: simple find-and-replace **before** compiling.\n- **File I/O (`FILE*`)**: reading and writing files on disk.\n- **Function pointers**: storing a function's address so you can pass a function like a variable.",
      whyItExists:
        "C exams love asking about these five areas — especially why a `static` variable remembers its old value, why `sizeof(struct)` adds empty padding bytes, and why `#define SQ(x) x*x` gives the wrong answer.",
      workedExample: {
        title: "Struct Padding vs Union Shared Memory",
        scenario: "Compare `struct S { char c; int x; char d; };` and `union U { char c; int x; char d; };` on a 64-bit platform with 4-byte `int` alignment.",
        expectedOutcome:
          "`struct S` takes **12 bytes** (`c` at 0 + 3 pad bytes, `x` at 4..7, `d` at 8 + 3 trailing pad bytes so array elements stay 4-byte aligned). `union U` takes **4 bytes** (all members start at offset 0 and overlap).",
      },
      visual: {
        title: "Memory Layout: `struct S` (12 Bytes) vs `union U` (4 Bytes)",
        caption: "Struct allocates separate aligned slots; union overlays every member starting at offset 0.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "c", highlight: "accent" },
            { index: "1", value: "pad", highlight: "dim" },
            { index: "2", value: "pad", highlight: "dim" },
            { index: "3", value: "pad", highlight: "dim" },
            { index: "4..7", value: "int x (4B)", highlight: "success" },
            { index: "8", value: "d", highlight: "accent" },
            { index: "9..11", value: "pad (3B)", highlight: "dim" },
          ],
          bracket: { from: 0, to: 6, label: "struct S = 12 bytes (reordering {int x; char c; char d;} shrinks to 8B!)" },
        },
        components: [
          { label: "Alignment Rule", desc: "Each member sits at an offset divisible by its alignment; total struct size rounds up to the largest member alignment." },
          { label: "Union Rule", desc: "`sizeof(union)` equals the largest member rounded up to the strictest alignment; writing one member overwrites the others." },
        ],
        walkthroughSteps: [
          "Place `c` at offset 0 (size 1).",
          "Insert 3 padding bytes so 4-byte `int x` starts at offset 4.",
          "Place `d` at offset 8, then pad 3 trailing bytes so total size (12) is a multiple of 4.",
          "Ordering members largest-to-smallest (`int`, `char`, `char`) reduces padding to 8 bytes.",
        ],
      },
      howItWorks:
        "1. **Storage Classes**:\n   - `auto` (default local): Stack, garbage value, block scope, block lifetime.\n   - `register`: Hint for CPU register (stack fallback), garbage value, block scope; **cannot apply `&` (address-of)** in C.\n   - `static` local: Data/BSS segment, default `0`, block scope, **program lifetime** (retains value between calls).\n   - `static` global/function: Internal linkage (**visible only in that `.c` file**).\n   - `extern`: Declares a variable defined elsewhere (no new storage allocated); default `0` if global, program lifetime.\n2. **Preprocessor (`#`)**: Runs strictly **before** the compiler as text substitution. `#define SQ(x) ((x)*(x))` needs outer & inner parens; even then `SQ(i++)` evaluates `i++` **twice**! Use `#ifndef GUARD` header guards to prevent double inclusion.\n3. **File Handling (`<stdio.h>`)**: `fopen(path, mode)` (`\"r\"`, `\"w\"`, `\"a\"`, `\"r+\"`, `\"rb\"`), check `!= NULL`, read/write via `fscanf`/`fprintf`/`fgets`/`fread`/`fwrite`, reposition via `fseek(fp, offset, SEEK_SET|SEEK_CUR|SEEK_END)` + `ftell(fp)`, close via `fclose(fp)`. `EOF` is negative (`-1`), so store `fgetc(fp)` in an **`int`**, never `char`.\n4. **Function Pointers**: Read inside-out (clockwise/spiral rule): `int (*fp)(int, int)` is a pointer to a function taking `(int, int)` returning `int`. `int *fp(int, int)` is a function returning `int*`! Used for callbacks (`qsort` comparator), dispatch tables, and state machines.",
      keyDetails: [
        "**`static` Local Retention**: Calling `void f(){ static int c=0; printf(\"%d \", ++c); }` three times prints `1 2 3`, NOT `1 1 1`.",
        "**`static` Global = File Scope**: Two `.c` files can both declare `static int count;` with zero linker clash.",
        "**`struct` vs `union` Initialization**: A `struct` initializes all fields independently; a `union` holds only **one active member** at a time (`sizeof` = max member, padded).",
        "**Macro Trap**: `#define MUL(a,b) a*b` expands `MUL(1+2, 3+4)` to `1+2*3+4 = 11` (NOT `21`!).",
        "**`fgetc` Return Type**: Must be `int`, because `EOF` (`-1`) collides with byte `0xFF` if truncated to `char`.",
      ],
      comparisonTable: {
        title: "C Storage Classes — Scope, Lifetime, Storage & Default Value",
        headers: ["Class", "Storage", "Default Value", "Scope", "Lifetime", "Notes"],
        rows: [
          ["`auto`", "Stack", "Garbage", "Block", "Till block ends", "Default for locals"],
          ["`register`", "CPU reg / Stack", "Garbage", "Block", "Till block ends", "No `&var` allowed in C"],
          ["`static` (local)", "Data / BSS", "`0`", "Block", "Entire program", "Persists across calls"],
          ["`static` (global)", "Data / BSS", "`0`", "File (internal)", "Entire program", "Hides symbol from linker"],
          ["`extern`", "Data / BSS (elsewhere)", "`0`", "Global (external)", "Entire program", "Declaration, not allocation"],
        ],
      },
      examples: [
        {
          title: "`static`, Macro Pitfall, `struct`/`union` & Function Pointer",
          description: "Four classic C exam patterns combined in one runnable program.",
          language: "c",
          code: `#include <stdio.h>
#define BAD_SQ(x) x * x

int counter(void) {
    static int c = 0; // BSS, initialized once to 0
    return ++c;
}

int add(int a, int b) { return a + b; }

struct S { char c; int x; char d; };
union  U { char c; int x; char d; };

int main(void) {
    int (*fp)(int, int) = add;
    printf("cnt=%d %d\\n", counter(), counter());
    printf("bad=%d\\n", BAD_SQ(2 + 3)); // 2 + 3*2 + 3 = 11!
    printf("S=%zu U=%zu fp=%d\\n", sizeof(struct S), sizeof(union U), fp(4, 5));
    return 0;
}`,
          output: `cnt=1 2
bad=11
S=12 U=4 fp=9`,
        },
      ],
      prosCons: {
        advantages: [
          "Zero-overhead control over memory layout, linkage, and callbacks.",
          "Unions pack mutually exclusive payloads tightly (packets, variants).",
        ],
        disadvantages: [
          "No runtime bounds checking on arrays, files, or unions.",
          "Text-based macros bypass type checking and duplicate side effects.",
        ],
        useCases: [
          "OS kernels, embedded firmware, network packet headers, and `qsort` comparators.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: `static` local initializer MUST be a constant expression in C (not a runtime variable).",
        "**MCQ Trap**: `extern int x;` alone is a **declaration**; `extern int x = 5;` becomes a **definition** (allocates memory).",
        "**MCQ Trap**: `struct` size depends on **member order** — `{int, char, char}` is 8B while `{char, int, char}` is 12B on 4-byte alignment.",
        "**MCQ Trap**: `int (*f)(int)` (function pointer) vs `int *f(int)` (function returning `int*`). Parentheses decide!",
        "**MCQ Pattern**: `fopen(\"file.txt\", \"w\")` truncates an existing file to zero bytes; `\"a\"` appends; `\"r\"` returns `NULL` if missing.",
      ],
      relatedConceptIds: ["dsa-prog-pointers-c", "dsa-prog-memory-model", "sebi-prog-basics-types"],
      quickRevision: [
        {
          id: "qr-sebi-c-1",
          type: "Output-Based",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Given `#define SQ(x) x * x`, what does `SQ(3 + 2)` evaluate to in C?",
          options: ["25", "11", "13", "9"],
          correctOptionIndex: 1,
          answer: "11",
          optionExplanations: [
            "Incorrect — macros do textual substitution, not value evaluation.",
            "Correct — `3 + 2 * 3 + 2` evaluates as `3 + 6 + 2 = 11`.",
            "Incorrect — multiplication happens only between `2` and `3`.",
            "Incorrect — wrong expansion.",
          ],
          explanation: "Always parenthesize macro parameters and the whole expression: `#define SQ(x) ((x) * (x))`.",
        },
        {
          id: "qr-sebi-c-2",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which operation is ILLEGAL for a `register int x;` variable in standard C?",
          options: ["Printing `x`", "Incrementing `x++`", "Taking its address `&x`", "Assigning `x = 10`"],
          correctOptionIndex: 2,
          answer: "Taking its address `&x`",
          optionExplanations: [
            "Incorrect — reading `x` is valid.",
            "Incorrect — arithmetic on `x` is valid.",
            "Correct — CPU registers have no memory address, so C forbids `&` on `register` variables.",
            "Incorrect — assigning values is valid.",
          ],
          explanation: "Note that C++ relaxed this rule, but standard C strictly forbids applying `&` to a `register` variable.",
        },
        {
          id: "qr-sebi-c-3",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "On a system with 1-byte `char`, 4-byte `int` (4-byte aligned), what is `sizeof(struct { char a; int b; char c; })` vs `sizeof(struct { int b; char a; char c; })`?",
          options: ["6 and 6", "12 and 8", "8 and 12", "12 and 12"],
          correctOptionIndex: 1,
          answer: "12 and 8",
          optionExplanations: [
            "Incorrect — ignores alignment padding.",
            "Correct — `{char, int, char}` = `1+3(pad)+4+1+3(pad) = 12`; `{int, char, char}` = `4+1+1+2(pad) = 8`.",
            "Incorrect — swapped order.",
            "Incorrect — placing both `char`s together shares a 4-byte aligned slot.",
          ],
          explanation: "Sorting struct fields from largest to smallest alignment minimizes internal and trailing padding.",
        },
        {
          id: "qr-sebi-c-4",
          type: "Code-Tracing",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How do you correctly read the C declaration `int (*arr[3])(char *);`?",
          options: [
            "Function returning array of 3 `int*`",
            "Array of 3 pointers to functions taking `char*` and returning `int`",
            "Pointer to array of 3 functions returning `char*`",
            "Invalid C syntax",
          ],
          correctOptionIndex: 1,
          answer: "Array of 3 pointers to functions taking `char*` and returning `int`",
          optionExplanations: [
            "Incorrect — `arr[3]` binds tighter than `*`.",
            "Correct — inside-out: `arr` is an array of 3 (`[3]`) pointers (`*`) to functions taking `(char*)` returning `int`.",
            "Incorrect — `char*` is the parameter, not the return type.",
            "Incorrect — it is valid C (commonly used for dispatch tables).",
          ],
          explanation: "Postfix `[]` and `()` have higher precedence than prefix `*`, so read from the identifier outward.",
        },
        {
          id: "qr-sebi-c-5",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What does `static` mean when placed before a **global** variable in C?",
          options: [
            "It becomes read-only",
            "It is allocated on the heap",
            "Its linkage becomes internal (visible only inside the same source file)",
            "It loses its value between function calls",
          ],
          correctOptionIndex: 2,
          answer: "Its linkage becomes internal (visible only inside the same source file)",
          optionExplanations: [
            "Incorrect — `const` makes variables read-only.",
            "Incorrect — static globals live in Data/BSS.",
            "Correct — file-scope `static` restricts visibility to that translation unit.",
            "Incorrect — globals already have full program lifetime.",
          ],
          explanation: "Inside a function `static` changes **lifetime**; at file scope `static` changes **linkage**.",
        },
      ],
    },
  ],

  "prog-t-oop": [
    {
      id: "sebi-cpp-java-oop-diff",
      title: "C++ vs Java OOP: Inheritance, Virtual Dispatch, Operator Overloading, Destructors, `static`/`final` & GC",
      difficulty: "Intermediate",
      estimatedReadMins: 15,
      subtopic: "Language-Specific OOP",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "Phase I 30% + Phase II 20% OOP & C++/Java" },
        { exam: "GATE", priority: "Moderate", note: "Virtual functions & binding" },
        { exam: "RBI", priority: "High", note: "C++ vs Java comparison MCQs" },
        { exam: "TRE", priority: "High", note: "Frequent OOP interview & MCQ topic" },
      ],
      syllabusTags: ["C++", "Java", "Virtual Functions", "Multiple Inheritance", "Operator Overloading", "Garbage Collection"],
      definition:
        "C++ and Java use the **same four OOP ideas** (Encapsulation, Abstraction, Inheritance, Polymorphism), but they behave differently in a few key places — such as **virtual methods**, **multiple inheritance**, **destructors**, **operator overloading**, and **automatic memory cleanup (Garbage Collection)**.",
      whyItExists:
        "Exam questions often show the same short code in C++ and Java and ask why the outputs differ! Learning the shared idea **once** and then comparing C++ vs Java side-by-side prevents silly mistakes.",
      workedExample: {
        title: "Dynamic Dispatch Surprise: `Base* p = new Derived()`",
        scenario: "Both `Base` and `Derived` define `void show()` (without the `virtual` keyword in C++, and without `final`/`static`/`private` in Java). Call `show()` via a `Base` reference/pointer.",
        expectedOutcome:
          "**C++ prints `Base`** (non-virtual methods bind **statically** at compile time via pointer type). **Java prints `Derived`** (non-final, non-static, non-private instance methods are **virtual by default** and bind dynamically at runtime!).",
      },
      visual: {
        title: "C++ Explicit `virtual` (vtable) vs Java Default Virtual Dispatch",
        caption: "Same polymorphic code produces opposite dispatch unless C++ opts in with `virtual`.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "ref", title: "Base* / Base ref", subtitle: "Points to Derived obj", items: ["Static type: Base", "Dynamic type: Derived"], tone: "accent" },
            { id: "cpp", title: "C++ (no virtual)", subtitle: "Compile-time binding", items: ["Calls Base::show()", "Zero vptr overhead"], tone: "warn" },
            { id: "cppv", title: "C++ (with virtual)", subtitle: "vptr -> vtable lookup", items: ["Calls Derived::show()", "Needs virtual ~Base()!"], tone: "success" },
            { id: "java", title: "Java (default)", subtitle: "Virtual by default", items: ["Calls Derived.show()", "Except static/final/private"], tone: "success" },
          ],
          links: [
            { from: "ref", to: "cpp", label: "default" },
            { from: "ref", to: "cppv", label: "virtual" },
            { from: "ref", to: "java", label: "always" },
          ],
        },
        components: [
          { label: "vptr & vtable (C++)", desc: "Each object of a polymorphic C++ class carries a hidden `vptr` pointing to its class's table of virtual function addresses." },
          { label: "Java Bytecode", desc: "`invokevirtual` performs dynamic lookup; `invokestatic`/`invokespecial` bind `static`, `private`, and constructors statically." },
        ],
        walkthroughSteps: [
          "Check whether the call uses a base pointer/reference to a derived object.",
          "In C++: check if the base method has `virtual`; if no → Base, if yes → Derived.",
          "In Java: check if the method is `static`, `private`, or a constructor (or variable/field!); fields & `static` bind statically, normal instance methods dispatch dynamically.",
          "Destruction: C++ requires `virtual ~Base()` when deleting via `Base*`; Java reclaims memory automatically via GC.",
        ],
      },
      howItWorks:
        "1. **Inheritance**: C++ supports **multiple class inheritance** (solving the diamond problem via `virtual public Base`). Java forbids multiple class inheritance to avoid ambiguity and uses **multiple `interface` implementation** instead (Java 8+ `default` methods require explicit override if two interfaces clash).\n2. **Access Modifiers**: C++ has `private`, `protected`, `public` (class default: `private`; struct default: `public`). Java has `private`, package-private (default — same package), `protected` (same package + subclasses), `public`.\n3. **Constructors & Destructors**: Both support overloaded constructors and inheritance chaining (base constructor runs first!). C++ has **deterministic destructors (`~Cls()`)** and copy constructors (`Cls(const Cls&)`) powering RAII. Java has **no destructors** (use `try-with-resources` + `AutoCloseable`; `finalize()` is deprecated/removed from practical use).\n4. **`static` & `final` (Java) vs `const` (C++)**: `static` belongs to the class (shared across instances; cannot access `this`). Java `final` variable = constant/unreassignable ref, `final` method = cannot override, `final` class = cannot extend (`String`). C++ `const` methods promise not to mutate object state (except `mutable` fields); `final` (C++11) prevents override/inheritance.\n5. **Templates vs Generics**: C++ templates generate separate specialized machine code per type (**monomorphization**, works with primitives). Java generics use **type erasure** (erased to `Object`/bound at runtime; cannot do `new T()` or `List<int>`).",
      keyDetails: [
        "**Fields Are NEVER Polymorphic**: In both C++ and Java, data members (`baseRef.x`) bind by the **reference/pointer type**, NOT the runtime object type.",
        "**`static` Methods Are Hidden, Not Overridden**: Calling a `static` method on `Base b = new Derived();` always invokes `Base.staticFn()`.",
        "**Operator Overloading**: Supported in C++ (cannot overload `::`, `.`, `.*`, `?:`, `sizeof`); **NOT supported** in Java (only built-in `+` for `String`).",
        "**Pure Virtual vs Abstract**: C++ `virtual void f() = 0;` makes a class abstract (cannot instantiate); Java uses explicit `abstract class` / `interface` keywords.",
        "**Memory & GC**: C++ leaves `new`/`delete` to the programmer (use `unique_ptr`/`shared_ptr` RAII); Java uses automatic heap **Garbage Collection** (Serial/Parallel/G1/ZGC tracing reachability from GC roots — stack, static fields, JNI).",
      ],
      comparisonTable: {
        title: "C++ vs Java OOP — Exam Master Sheet",
        headers: ["Dimension", "C++", "Java"],
        rows: [
          ["Multiple class inheritance", "Yes (`virtual` base fixes diamond)", "No (multiple `interface`s instead)"],
          ["Default method binding", "Static (opt in with `virtual`)", "Dynamic (except `static`/`private`/`final`)"],
          ["Operator overloading", "Yes (except `:: . .* ?: sizeof`)", "No (only built-in `+` for `String`)"],
          ["Destructors", "Yes (`~Class()`, deterministic RAII)", "No (GC + `AutoCloseable`)"],
          ["Pointers & References", "Both raw pointers (`*`) & refs (`&`)", "Object references passed by value only"],
          ["Default access modifier", "`private` (`class`), `public` (`struct`)", "Package-private (same package)"],
          ["Abstract mechanism", "Pure virtual (`= 0`)", "`abstract` class & `interface`"],
          ["Generic mechanism", "Templates (monomorphization)", "Generics (type erasure at runtime)"],
          ["Memory reclamation", "Manual `delete` / RAII smart ptrs", "Automatic GC (reachability tracing)"],
        ],
      },
      examples: [
        {
          title: "C++ Non-Virtual vs Virtual Dispatch + Virtual Destructor",
          description: "Shows why `virtual` changes runtime output and prevents derived memory leaks.",
          language: "cpp",
          code: `#include <iostream>
struct Base {
    void normal() { std::cout << "Base::normal\\n"; }
    virtual void poly() { std::cout << "Base::poly\\n"; }
    virtual ~Base() = default; // Essential when deleting via Base*!
};
struct Derived : Base {
    void normal() { std::cout << "Derived::normal\\n"; }
    void poly() override { std::cout << "Derived::poly\\n"; }
};
int main() {
    Base* p = new Derived();
    p->normal(); // Static binding -> Base::normal
    p->poly();   // Dynamic vtable -> Derived::poly
    delete p;
}`,
          output: `Base::normal
Derived::poly`,
        },
        {
          title: "Java Virtual-by-Default Methods vs Hidden `static` & Field",
          description: "Classic SEBI / Java interview trap comparing fields, `static` methods, and instance methods.",
          language: "java",
          code: `class Base {
    int x = 10;
    static void st() { System.out.println("Base.st"); }
    void show() { System.out.println("Base.show"); }
}
class Derived extends Base {
    int x = 20;
    static void st() { System.out.println("Derived.st"); }
    @Override void show() { System.out.println("Derived.show"); }
    public static void main(String[] args) {
        Base b = new Derived();
        System.out.println(b.x); // 10 (field = reference type!)
        b.st();                  // Base.st (static = method hiding!)
        b.show();                // Derived.show (virtual by default!)
    }
}`,
          output: `10
Base.st
Derived.show`,
        },
      ],
      prosCons: {
        advantages: [
          "C++ gives deterministic RAII cleanup and zero-cost abstraction.",
          "Java simplifies safety (no raw pointers, automatic GC, clean interfaces).",
        ],
        disadvantages: [
          "C++ risks leaks, slicing, and UB if `virtual ~Base()` is forgotten.",
          "Java lacks deterministic destructors and operator overloading.",
        ],
        useCases: [
          "C++ for engines, HFT, systems & embedded; Java for enterprise APIs, banking & cloud backends.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: Constructors **cannot** be `virtual` in C++ or overridden in Java; destructors **should** be `virtual` in C++ base classes.",
        "**MCQ Trap**: Java `protected` is **wider** than package-private (it grants access to same package **plus** subclasses in other packages).",
        "**MCQ Trap**: C++ operators that **cannot** be overloaded: `.`, `.*`, `::`, `?:`, `sizeof`.",
        "**MCQ Trap**: Object **slicing** occurs in C++ when passing/assigning a `Derived` object by **value** into a `Base` variable (drops derived fields & resets vptr to `Base`).",
        "**MCQ Trap**: Java Garbage Collector checks **reachability from GC roots**, NOT just reference counting (so cyclic references are still collected!).",
      ],
      relatedConceptIds: ["prog-c-oop", "prog-c-inheritance", "dsa-prog-polymorphism-vtable", "dsa-prog-interfaces-generics"],
      quickRevision: [
        {
          id: "qr-sebi-cj-1",
          type: "Output-Based",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In Java, `Base b = new Derived();` where both declare `int x` (`10` vs `20`), `static void s()`, and instance `void f()`. What is accessed?",
          options: [
            "`Derived.x`, `Derived.s()`, `Derived.f()`",
            "`Base.x`, `Base.s()`, `Derived.f()`",
            "`Base.x`, `Base.s()`, `Base.f()`",
            "`Derived.x`, `Base.s()`, `Derived.f()`",
          ],
          correctOptionIndex: 1,
          answer: "`Base.x`, `Base.s()`, `Derived.f()`",
          optionExplanations: [
            "Incorrect — fields and `static` methods never dispatch dynamically.",
            "Correct — fields and `static` methods resolve by reference type (`Base`); non-final instance methods dispatch dynamically (`Derived`).",
            "Incorrect — instance method `f()` overrides dynamically.",
            "Incorrect — fields are shadowed, not overridden.",
          ],
          explanation: "Only non-static, non-private, non-final instance methods participate in Java runtime polymorphism.",
        },
        {
          id: "qr-sebi-cj-2",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which operator **cannot** be overloaded in C++?",
          options: ["`+`", "`[]`", "`::` (scope resolution)", "`<<`"],
          correctOptionIndex: 2,
          answer: "`::` (scope resolution)",
          optionExplanations: [
            "Incorrect — `+` is commonly overloaded.",
            "Incorrect — `[]` is overloadable (e.g., `std::vector`).",
            "Correct — `::`, `.`, `.*`, `?:`, and `sizeof` cannot be overloaded in C++.",
            "Incorrect — `<<` is overloaded for `std::cout`.",
          ],
          explanation: "Memorize the 5 non-overloadable C++ operators: `.`, `.*`, `::`, `?:`, `sizeof`.",
        },
        {
          id: "qr-sebi-cj-3",
          type: "Comparison",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why should a polymorphic C++ base class declare its destructor `virtual`?",
          options: [
            "To allow overloading multiple destructors",
            "So `delete basePtr;` runs `~Derived()` before `~Base()` and avoids resource leaks/UB",
            "To enable garbage collection",
            "So constructors become virtual too",
          ],
          correctOptionIndex: 1,
          answer: "So `delete basePtr;` runs `~Derived()` before `~Base()` and avoids resource leaks/UB",
          optionExplanations: [
            "Incorrect — a class has only one destructor.",
            "Correct — deleting a derived object through a base pointer with a non-virtual destructor is UB and skips derived cleanup.",
            "Incorrect — C++ has no built-in GC.",
            "Incorrect — constructors can never be virtual.",
          ],
          explanation: "Virtual destructor guarantees full reverse-order teardown (`~Derived()` → `~Base()`).",
        },
        {
          id: "qr-sebi-cj-4",
          type: "Conceptual",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How does Java's Garbage Collector handle two unreachable objects referencing each other in a cycle?",
          options: [
            "They leak permanently because reference count stays 1",
            "They are collected normally because tracing GC starts from GC roots",
            "JVM throws `OutOfMemoryError` immediately",
            "Only `finalize()` can break the cycle",
          ],
          correctOptionIndex: 1,
          answer: "They are collected normally because tracing GC starts from GC roots",
          optionExplanations: [
            "Incorrect — pure reference counting suffers from cycles, not Java's tracing GC.",
            "Correct — G1/ZGC/Parallel GC mark objects reachable from GC roots; isolated cycles are unmarked and reclaimed.",
            "Incorrect — cyclic islands do not trigger OOM.",
            "Incorrect — `finalize()` is deprecated and unrelated to cycle detection.",
          ],
          explanation: "Java uses reachability-based tracing collectors, so isolated reference cycles are safely freed.",
        },
        {
          id: "qr-sebi-cj-5",
          type: "Comparison",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What happens at runtime with Java `List<String>` vs C++ `std::vector<std::string>`?",
          options: [
            "Both generate separate compiled machine code per type",
            "Java uses type erasure (runtime `List`); C++ templates instantiate type-specific code",
            "Java supports `List<int>` directly",
            "C++ templates lose all type information at compile time",
          ],
          correctOptionIndex: 1,
          answer: "Java uses type erasure (runtime `List`); C++ templates instantiate type-specific code",
          optionExplanations: [
            "Incorrect — only C++ templates monomorphize per type.",
            "Correct — Java erases generics for backwards compatibility (requiring wrapper types like `Integer`); C++ templates specialize at compile time.",
            "Incorrect — Java generics disallow primitive type arguments.",
            "Incorrect — C++ templates keep full type info at compile time.",
          ],
          explanation: "Type erasure is why `new T()` and `instanceof List<String>` fail in Java.",
        },
      ],
    },
  ],

  "algo-t-search-sort-strings": [
    {
      id: "sebi-string-manipulation",
      title: "String Manipulation Complete Guide (C `char[]`, C++ `std::string`, Java `String` / `StringBuilder` / `StringBuffer` & Regex)",
      difficulty: "Intermediate",
      estimatedReadMins: 16,
      subtopic: "String Manipulation (10% Phase II)",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "High", note: "EXPLICIT 10% Phase II weightage + Phase I Programming" },
        { exam: "GATE", priority: "Moderate", note: "C null-terminated char[] pointer/string traps" },
        { exam: "RBI", priority: "High", note: "String pool, immutability & manipulation" },
        { exam: "TRE", priority: "High", note: "C/Java string library & reversal/substring" },
      ],
      syllabusTags: ["String Manipulation", "Phase II 10%", "Immutability", "StringBuilder", "Null Terminator", "Regex"],
      definition:
        "A **string** is simply a list of characters representing text. **String manipulation** means measuring length, slicing substrings, comparing, reversing, searching, replacing, and matching patterns with regex — while knowing the big difference between **C (`char[]` ending with `\\0`)**, **C++ (`std::string`)**, and **Java (`String` / `StringBuilder` / `StringBuffer`)**.",
      whyItExists:
        "Strings have an explicit **10% weightage in SEBI Phase II** plus regular questions in Phase I. The same common mistakes show up again and again: using `==` instead of `.equals()` in Java, adding to a `String` inside a loop (`O(n^2)` slow!), and forgetting the extra `\\0` byte at the end of a C string.",
      workedExample: {
        title: "Loop Concatenation: `O(n^2)` `String` vs `O(n)` `StringBuilder`",
        scenario: "Append `n = 100,000` single characters in Java using `s += 'a'` vs `sb.append('a')`.",
        expectedOutcome:
          "Immutable `String` copies `1 + 2 + ... + n = n(n+1)/2 ≈ 5 × 10^9` chars (**`O(n^2)`** time and heavy GC churn). `StringBuilder` doubles an internal mutable array (**amortized `O(1)`** per append → **`O(n)` total**!).",
      },
      visual: {
        title: "C Null-Terminated `char[]` vs Java String Pool & Heap",
        caption: "C tracks end-of-string with a sentinel `\\0`; Java stores immutable `String` objects interned in the String Pool.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "'S'", highlight: "accent" },
            { index: "1", value: "'E'", highlight: "accent" },
            { index: "2", value: "'B'", highlight: "accent" },
            { index: "3", value: "'I'", highlight: "accent" },
            { index: "4", value: "'\\0'", highlight: "warn" },
          ],
          pointers: [
            { label: "strlen = 4", cellIndex: 0, color: "success" },
            { label: "sizeof = 5", cellIndex: 4, color: "warn" },
          ],
          bracket: { from: 0, to: 4, label: "C char s[] = \"SEBI\" allocates 5 bytes (4 chars + '\\0' sentinel)" },
        },
        components: [
          { label: "Null Terminator (`\\0`)", desc: "ASCII `0`. Missing `\\0` causes `printf(\"%s\")` and `strlen()` to read past the buffer (UB/overflow)." },
          { label: "Java String Pool", desc: "Literals `\"SEBI\"` share one pooled instance; `new String(\"SEBI\")` forces a distinct Heap object unless `.intern()` is called." },
        ],
        walkthroughSteps: [
          "Measure length: C `strlen(s)` is **`O(n)`** scanning until `\\0`; C++ `s.size()` & Java `s.length()` are **`O(1)`** stored fields.",
          "Compare content: C uses `strcmp(a, b) == 0` (NOT `a == b`!), Java uses `a.equals(b)` (NOT `a == b`!), C++ supports `a == b`.",
          "Mutate in loops: use `StringBuilder` (single-threaded fast) or `StringBuffer` (synchronized thread-safe) in Java.",
          "Match patterns: use KMP/Rabin-Karp/Naive for exact substrings, and Regex (`^`, `$`, `.`, `*`, `+`, `?`, `\\d`, `\\w`, `[]`) for flexible patterns.",
        ],
      },
      howItWorks:
        "1. **Core String Operations & Complexity**:\n   - Length: C `O(n)` (`strlen`), C++/Java `O(1)`.\n   - Index access: `O(1)`.\n   - Substring `s[i..j]`: `O(j - i + 1)` (Java 7+ copies backing array to prevent leaking huge parent strings!).\n   - Comparison: `O(min(n, m))` lexicographical comparison.\n   - Reversal / Palindrome check: Two-pointer `O(n)` time, `O(1)` extra space on mutable buffers.\n   - Anagram check: Frequency array of size 26/256 (`O(n)` time, `O(1)` space) vs sort (`O(n log n)`).\n2. **C Library (`<string.h>`)**: `strlen`, `strcpy`/`strncpy`, `strcat`/`strncat`, `strcmp`/`strncmp`, `strchr`, `strstr`. Prefer `strncpy`/`snprintf` over unsafe `gets()` / unbounded `strcpy()`.\n3. **C++ (`std::string`)**: Mutable, owns dynamic buffer (plus SSO — Small String Optimization avoids heap allocation for short strings), length cached in `O(1)`, supports `+`, `==`, `substr()`, `find()`, `push_back()`, `c_str()`.\n4. **Java Strings**: `String` is **`final` and immutable** (thread-safe, safe for `HashMap` keys, String Pool sharing, security for passwords/URLs). `StringBuilder` is mutable & **non-synchronized** (fast). `StringBuffer` is mutable & **`synchronized`** (thread-safe, slightly slower).\n5. **Regex Essentials**: `^` start, `$` end, `.` any char except newline, `*` (0+), `+` (1+), `?` (0 or 1), `{m,n}` range, `[a-z]` class, `[^0-9]` negated class, `\\d` digit, `\\w` word char, `\\s` whitespace, `|` alternation, `(...)` capture group.",
      keyDetails: [
        "**`==` vs `.equals()` in Java**: `String a = \"hi\", b = \"hi\", c = new String(\"hi\");` → `a == b` is **`true`** (same pool ref), `a == c` is **`false`** (heap vs pool), `a.equals(c)` is **`true`**!",
        "**C `sizeof` vs `strlen`**: `char s[] = \"abc\";` → `sizeof(s) == 4`, `strlen(s) == 3`. For `char *p = \"abc\";` on 64-bit, `sizeof(p) == 8` (pointer size!), `strlen(p) == 3`.",
        "**String Literal Immutability in C**: `char *p = \"abc\"; p[0] = 'x';` is **Undefined Behavior** (string literal sits in read-only memory `.rodata`!), whereas `char s[] = \"abc\"; s[0] = 'x';` is valid (mutable stack copy).",
        "**Substrings vs Subsequences**: A string of length `n` has **`n(n+1)/2 + 1`** distinct-position substrings (including empty) and **`2^n`** subsequences.",
        "**Java `StringBuilder` has NO `.equals()` override**: `new StringBuilder(\"hi\").equals(new StringBuilder(\"hi\"))` returns **`false`** (uses `Object.equals` reference identity!).",
      ],
      comparisonTable: {
        title: "C `char[]` vs C++ `std::string` vs Java `String` / `StringBuilder` / `StringBuffer`",
        headers: ["Type", "Mutable?", "Thread-Safe?", "`length()` Time", "Comparison (`==`)", "Pool / SSO"],
        rows: [
          ["C `char[]` / `char*`", "`char[]`: Yes; literal: NO", "Manual", "`O(n)` (`strlen`)", "Addresses! Use `strcmp`", "None (ends in `\\0`)"],
          ["C++ `std::string`", "Yes", "No (read-only OK)", "`O(1)`", "Value equality", "Small String Opt (SSO)"],
          ["Java `String`", "**No** (immutable)", "Yes (inherently)", "`O(1)`", "References! Use `.equals()`", "String Constant Pool"],
          ["Java `StringBuilder`", "Yes", "No", "`O(1)`", "References! (no override)", "Resizable `byte[]`"],
          ["Java `StringBuffer`", "Yes", "Yes (`synchronized`)", "`O(1)`", "References! (no override)", "Resizable `byte[]`"],
        ],
      },
      examples: [
        {
          title: "Java String Pool, Immutability & `StringBuilder` Trap",
          description: "Tests the top 4 Java string MCQs in 10 lines.",
          language: "java",
          code: `String a = "revizo";
String b = "revizo";
String c = new String("revizo");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c)); // true false true
System.out.println(a == c.intern()); // true
a.concat("!"); // ignored! String is immutable
System.out.println(a); // revizo
StringBuilder sb1 = new StringBuilder("hi"), sb2 = new StringBuilder("hi");
System.out.println(sb1.equals(sb2)); // false (reference equality!)
System.out.println(sb1.toString().equals(sb2.toString())); // true`,
          output: `true false true
true
revizo
false
true`,
        },
        {
          title: "C `sizeof` vs `strlen` & Two-Pointer Reverse",
          description: "Highlights sentinel byte `\\0` vs pointer size on 64-bit.",
          language: "c",
          code: `#include <stdio.h>
#include <string.h>
int main(void) {
    char s[] = "CODE"; // {'C','O','D','E','\\0'}
    printf("sizeof=%zu strlen=%zu\\n", sizeof(s), strlen(s));
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) { char t = s[l]; s[l++] = s[r]; s[r--] = t; }
    printf("rev=%s\\n", s);
    return 0;
}`,
          output: `sizeof=5 strlen=4
rev=EDOC`,
        },
      ],
      prosCons: {
        advantages: [
          "Immutable `String` guarantees safe `HashMap` hashing, pooling, and concurrency.",
          "`StringBuilder` cuts loop concatenation from `O(n^2)` to `O(n)`.",
        ],
        disadvantages: [
          "Unbounded C strings invite buffer-overflow CVEs.",
          "Naive catastrophic regex backtracking (`(a+)+$`) causes ReDoS latency spikes.",
        ],
        useCases: [
          "Text parsing, log validation, API keys, palindrome/anagram coding tasks, and exact search.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: Number of substrings of length `n` (all chars distinct) = **`n(n+1)/2`** non-empty (`+1` with empty); subsequences = **`2^n`**.",
        "**MCQ Trap**: `String s = \"a\" + \"b\";` is folded at **compile time** into pooled `\"ab\"`, whereas `String s = x + \"b\";` builds a runtime object on the heap.",
        "**MCQ Trap**: `strcpy(dest, src)` copies the trailing `\\0`; `strncpy(dest, src, n)` may **omit** `\\0` if `strlen(src) >= n`!",
        "**MCQ Trap**: `strcmp(\"abc\", \"abd\")` returns a **negative** integer (`'c' - 'd' < 0`), NOT necessarily `-1`.",
        "**Cross-Reference**: For exact pattern-matching algorithms (**Naive, Rabin-Karp, KMP, Boyer-Moore**), see the companion concepts in this same topic!",
      ],
      relatedConceptIds: ["algo-string-matching", "algo-kmp", "algo-rabin-karp", "pyr-regex"],
      quickRevision: [
        {
          id: "qr-sebi-str-1",
          type: "Output-Based",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In C on a 64-bit machine, `char s[] = \"SEBI\";` — what are `sizeof(s)` and `strlen(s)`?",
          options: ["4 and 4", "5 and 4", "8 and 4", "5 and 5"],
          correctOptionIndex: 1,
          answer: "5 and 4",
          optionExplanations: [
            "Incorrect — `sizeof` includes the trailing `\\0`.",
            "Correct — `s` holds 5 bytes (`S, E, B, I, \\0`); `strlen` stops before `\\0` and returns `4`.",
            "Incorrect — `sizeof(char*)` is 8, not `sizeof(char[5])`.",
            "Incorrect — `strlen` excludes `\\0`.",
          ],
          explanation: "Array `sizeof` returns allocated bytes including `\\0`; `strlen` counts characters before `\\0`.",
        },
        {
          id: "qr-sebi-str-2",
          type: "Output-Based",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In Java, what does `new StringBuilder(\"abc\").equals(new StringBuilder(\"abc\"))` return?",
          options: ["`true`", "`false`", "Compilation error", "`NullPointerException`"],
          correctOptionIndex: 1,
          answer: "`false`",
          optionExplanations: [
            "Incorrect — `StringBuilder` does NOT override `Object.equals()`.",
            "Correct — it checks reference identity (`==`), which is `false` for two separate objects.",
            "Incorrect — `equals(Object)` is inherited from `Object`.",
            "Incorrect — neither object is `null`.",
          ],
          explanation: "Convert with `.toString().equals(...)` or compare via `.compareTo(...) == 0` (Java 11+).",
        },
        {
          id: "qr-sebi-str-3",
          type: "Technical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is the time complexity of building an `n`-character string by executing `s = s + 'x';` inside a Java loop `n` times?",
          options: ["`O(1)`", "`O(n)`", "`O(n log n)`", "`O(n^2)`"],
          correctOptionIndex: 3,
          answer: "`O(n^2)`",
          optionExplanations: [
            "Incorrect — each step copies the entire string.",
            "Incorrect — `StringBuilder.append` achieves `O(n)`, not immutable `String` `+`.",
            "Incorrect — growth is arithmetic (`1+2+...+n`), not logarithmic.",
            "Correct — copying `1 + 2 + ... + n` characters takes `Θ(n^2)` total time.",
          ],
          explanation: "Use `StringBuilder` for `O(n)` amortized appends in single-threaded code.",
        },
        {
          id: "qr-sebi-str-4",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which Java class is BOTH mutable AND thread-safe?",
          options: ["`String`", "`StringBuilder`", "`StringBuffer`", "`char[]`"],
          correctOptionIndex: 2,
          answer: "`StringBuffer`",
          optionExplanations: [
            "Incorrect — `String` is immutable.",
            "Incorrect — `StringBuilder` is mutable but NOT synchronized.",
            "Correct — `StringBuffer` synchronizes its mutating methods for thread safety.",
            "Incorrect — raw arrays are not thread-safe.",
          ],
          explanation: "`String`: immutable + safe. `StringBuilder`: mutable + fast (unsafe). `StringBuffer`: mutable + synchronized (safe).",
        },
        {
          id: "qr-sebi-str-5",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "How many **non-empty** substrings can be formed from a string of length `5` with all distinct characters?",
          options: ["10", "15", "25", "32"],
          correctOptionIndex: 1,
          answer: "15",
          optionExplanations: [
            "Incorrect — `5 * 4 / 2 = 10` misses length-1 substrings.",
            "Correct — `n(n + 1) / 2 = 5 × 6 / 2 = 15` (plus 1 empty string if counted).",
            "Incorrect — `n^2` double-counts.",
            "Incorrect — `2^5 = 32` is the number of **subsequences**, not substrings.",
          ],
          explanation: "Substrings are contiguous (`n(n+1)/2` non-empty); subsequences need not be contiguous (`2^n` including empty).",
        },
      ],
    },
  ],

  "dsa-t-hashing": [
    {
      id: "sebi-dsa-json-objects",
      title: "JSON Objects, Parsing & Array/Object Manipulation",
      difficulty: "Beginner",
      estimatedReadMins: 10,
      subtopic: "Semi-Structured Data & APIs",
      phaseAlignment: "Both",
      examRelevance: [
        { exam: "SEBI", priority: "Moderate", note: "Explicitly listed under Phase II Data Structures" },
        { exam: "RBI", priority: "Moderate", note: "Web API payloads & serialization" },
        { exam: "TRE", priority: "Low", note: "Basic data interchange formats" },
        { exam: "GATE", priority: "Low", note: "Rarely tested directly" },
      ],
      syllabusTags: ["JSON", "Objects", "Arrays", "Serialization", "Parsing"],
      definition:
        "**JSON** (JavaScript Object Notation) is a simple text format used to send data between websites, servers, and apps. It uses only two building blocks: **objects** (`{ \"key\": \"value\" }`, like a dictionary) and **arrays** (`[1, 2, 3]`, an ordered list).",
      whyItExists:
        "Almost every modern API and database stores records as JSON because it is easy for both humans and programs to read, maps straight into hash maps (`O(1)` lookup by key) and lists, and is smaller than XML.",
      workedExample: {
        title: "Traversing & Aggregating Nested JSON Objects",
        scenario: "Given `{\"dept\":\"IT\",\"scores\":[82,91,77],\"meta\":{\"active\":true}}`, compute the average score and test key validity.",
        expectedOutcome:
          "Parse into a nested dictionary/object (`O(bytes)` time). Lookup `data[\"scores\"]` (`O(1)` hash lookup), sum elements (`(82+91+77)/3 = 83.33`). Note single quotes, trailing commas, comments, and `undefined` are **INVALID JSON**.",
      },
      visual: {
        title: "JSON Tree Structure: Object Maps + Indexed Arrays",
        caption: "JSON documents parse directly into recursive trees of hash maps and dynamic arrays.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "raw", title: "UTF-8 JSON Text", subtitle: "RFC 8259 strict", items: ["Double-quoted keys", "No trailing commas", "No comments"], tone: "neutral" },
            { id: "parse", title: "Parser (loads/fromJson)", subtitle: "O(N) bytes", items: ["Lex + recursive descent", "Validates syntax"], tone: "accent" },
            { id: "mem", title: "In-Memory AST", subtitle: "Map / List", items: ["Object -> HashMap O(1)", "Array -> List/Vector O(1)"], tone: "success" },
            { id: "ser", title: "Serializer (dumps/toJson)", subtitle: "O(N) nodes", items: ["Escapes quotes & \\n", "Handles nested refs"], tone: "warn" },
          ],
          links: [
            { from: "raw", to: "parse", label: "string" },
            { from: "parse", to: "mem", label: "tree" },
            { from: "mem", to: "ser", label: "stringify" },
          ],
        },
        components: [
          { label: "6 Legal Value Types", desc: "`string`, `number`, `object`, `array`, `boolean` (`true`/`false`), and `null`. NO `Date`, `undefined`, `NaN`, or `function`." },
          { label: "Access Complexity", desc: "Object key lookup `O(1)` avg (hash map); array index `O(1)`; searching nested unindexed arrays `O(n)`." },
        ],
        walkthroughSteps: [
          "Validate strict RFC 8259 syntax (double quotes on keys & strings, no trailing commas).",
          "Deserialize JSON text into native `dict`/`list` (Python), `Map`/`List` or POJO (Java Jackson/Gson), or `nlohmann::json` (C++).",
          "Manipulate arrays (filter, map, sort, append) and objects (get/set/delete keys, deep-merge).",
          "Serialize back to JSON string; catch circular object references before `dumps` to prevent infinite recursion.",
        ],
      },
      howItWorks:
        "1. **Valid Data Types (Exactly 6)**: string (double-quoted UTF-8), number (no leading zeros, no `NaN`/`Infinity`), object (`{}`), array (`[]`), boolean (`true`/`false`), `null`.\n2. **Array & Object Manipulation**:\n   - **Object**: add/update (`obj[k] = v`, `O(1)` avg), delete (`del obj[k]`), iterate keys/values (`O(k)`).\n   - **Array**: index (`arr[i]`, `O(1)`), append (`O(1)` amortized), insert/delete middle (`O(n)` shift), filter/map/reduce (`O(n)`), sort (`O(n log n)`).\n3. **JSON vs XML**: JSON is far more compact (no closing tags), parses faster, maps 1-to-1 to dicts/arrays, and dominates REST/NoSQL; XML natively supports attributes, namespaces, comments, and XSD schemas.",
      keyDetails: [
        "**Keys Must Be Double-Quoted Strings**: `{id: 1}` or `{'id': 1}` is valid JS object literal syntax, NOT valid JSON!",
        "**No Trailing Commas or Comments**: `[1, 2,]` and `// note` cause parse errors in strict RFC 8259 parsers.",
        "**Duplicate Keys**: RFC 8259 discourages duplicate keys; most parsers silently keep the **last** occurrence (security/desync risk!).",
        "**Precision Trap**: Standard IEEE-754 parsers lose precision on 64-bit IDs > `2^53 - 1` (`9007199254740991`); transmit huge IDs/amounts as **strings**.",
      ],
      comparisonTable: {
        title: "JSON vs XML",
        headers: ["Feature", "JSON", "XML"],
        rows: [
          ["Syntax", "`{\"k\": \"v\"}` (concise)", "`<k>v</k>` (verbose closing tags)"],
          ["Native Arrays", "Yes (`[...]`) ", "Repeated sibling tags only"],
          ["Comments", "Not allowed", "`<!-- comment -->` allowed"],
          ["Data Types", "6 explicit types", "All text (needs XSD for types)"],
          ["Typical Use", "REST APIs, NoSQL, configs", "SOAP, banking ISO 20022, docs"],
        ],
      },
      examples: [
        {
          title: "JSON Parsing, Filtering & Serialization in Python",
          description: "End-to-end array-of-objects manipulation (`loads` → filter/sort → `dumps`).",
          language: "python",
          code: `import json

raw = '{"users":[{"id":1,"role":"dev","score":88},{"id":2,"role":"qa","score":94}]}'
data = json.loads(raw)
top = sorted([u["id"] for u in data["users"] if u["score"] >= 90])
print("top:", top)
print(json.dumps({"topIds": top, "ok": True}, separators=(",", ":")))`,
          output: `top: [2]
{"topIds":[2],"ok":true}`,
        },
      ],
      prosCons: {
        advantages: ["Human-readable, compact, native mapping to hash maps & arrays across languages."],
        disadvantages: ["No native `Date`, binary blobs, comments, or 64-bit integer safety in JS parsers."],
        useCases: ["REST/HTTP APIs, MongoDB/PostgreSQL `JSONB`, application configs, webhooks."],
      },
      examPoints: [
        "**MCQ Trap**: Valid JSON values are ONLY **string, number, object, array, boolean, null** — NOT `Date`, `undefined`, `NaN`, `set`, or `function`.",
        "**MCQ Trap**: JSON object keys must be enclosed in **double quotes `\"...\"`** (single quotes fail).",
        "**MCQ Trap**: Parsing/serializing a JSON payload of size `N` takes **`O(N)`** time and space.",
      ],
      relatedConceptIds: ["pyr-files", "pyr-io", "dsa-hash-intro"],
      quickRevision: [
        {
          id: "qr-sebi-json-1",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which of the following is **valid** strict RFC 8259 JSON?",
          options: [
            "`{name: \"A\"}`",
            "`{'name': 'A'}`",
            "`{\"name\": \"A\", \"scores\": [10, 20]}`",
            "`{\"name\": \"A\",}`",
          ],
          correctOptionIndex: 2,
          answer: "`{\"name\": \"A\", \"scores\": [10, 20]}`",
          optionExplanations: [
            "Incorrect — unquoted keys are invalid JSON.",
            "Incorrect — single quotes are invalid JSON.",
            "Correct — double-quoted keys/strings, no trailing comma.",
            "Incorrect — trailing commas are forbidden.",
          ],
          explanation: "RFC 8259 strictly mandates double quotes and forbids trailing commas and comments.",
        },
        {
          id: "qr-sebi-json-2",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which value is **NOT** a legal JSON data type?",
          options: ["`null`", "`boolean`", "`undefined`", "`array`"],
          correctOptionIndex: 2,
          answer: "`undefined`",
          optionExplanations: [
            "Incorrect — `null` is valid.",
            "Incorrect — `true`/`false` are valid.",
            "Correct — `undefined` is JavaScript-only and fails JSON parsing.",
            "Incorrect — `[...]` is valid.",
          ],
          explanation: "The 6 legal JSON types are string, number, object, array, boolean, and null.",
        },
        {
          id: "qr-sebi-json-3",
          type: "Technical",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Once parsed into a nested hash-map/array structure, what is the average lookup time for `obj[\"userId\"]` vs finding `\"userId\"` inside an unsorted array of `n` objects?",
          options: ["`O(n)` vs `O(1)`", "`O(1)` vs `O(n)`", "`O(log n)` vs `O(n)`", "`O(1)` vs `O(1)`"],
          correctOptionIndex: 1,
          answer: "`O(1)` vs `O(n)`",
          optionExplanations: [
            "Incorrect — reversed.",
            "Correct — object keys hash in `O(1)` average; scanning an unsorted array is `O(n)`.",
            "Incorrect — standard JSON objects use hash maps, not sorted trees.",
            "Incorrect — unsorted array search requires linear scan.",
          ],
          explanation: "Keyed JSON objects act like hash maps; arrays require scanning unless indexed by key or sorted.",
        },
        {
          id: "qr-sebi-json-4",
          type: "Scenario",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why do financial APIs often send 18-digit account IDs as JSON **strings** instead of numbers?",
          options: [
            "JSON forbids integers longer than 8 digits",
            "JavaScript / IEEE-754 double parsers lose precision above `2^53 - 1`",
            "Strings compress 10x smaller than numbers",
            "Strings support arithmetic directly",
          ],
          correctOptionIndex: 1,
          answer: "JavaScript / IEEE-754 double parsers lose precision above `2^53 - 1`",
          optionExplanations: [
            "Incorrect — RFC 8259 imposes no fixed digit cap on numbers.",
            "Correct — 53-bit mantissa silently rounds integers above `9007199254740991`.",
            "Incorrect — quotes add 2 bytes.",
            "Incorrect — strings are parsed to BigInt/BigDecimal before math.",
          ],
          explanation: "Sending large IDs and exact decimals as strings avoids silent IEEE-754 rounding corruption.",
        },
        {
          id: "qr-sebi-json-5",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which feature is natively supported by **XML** but **NOT** by strict **JSON**?",
          options: ["Nested structures", "Boolean values", "Inline comments (`<!-- ... -->`)", "Unicode text"],
          correctOptionIndex: 2,
          answer: "Inline comments (`<!-- ... -->`)",
          optionExplanations: [
            "Incorrect — both support nesting.",
            "Incorrect — JSON has native `true`/`false`.",
            "Correct — JSON omits comments by design; XML supports `<!-- -->`.",
            "Incorrect — both support UTF-8 Unicode.",
          ],
          explanation: "XML supports comments, attributes, and namespaces; JSON intentionally omits them for simplicity.",
        },
      ],
    },
  ],

  "cn-t-fundamentals": [
    {
      id: "sebi-cn-client-server-p2p",
      title: "Client-Server vs Peer-to-Peer (P2P) Network Architectures",
      difficulty: "Beginner",
      estimatedReadMins: 8,
      subtopic: "Network Architectures",
      phaseAlignment: "Phase I",
      examRelevance: [
        { exam: "SEBI", priority: "Moderate", note: "Phase I 10% Networking Concepts" },
        { exam: "TRE", priority: "High", note: "Frequent networking fundamentals MCQ" },
        { exam: "RBI", priority: "Moderate", note: "Architecture comparisons" },
        { exam: "GATE", priority: "Low", note: "Basic application-layer model" },
      ],
      syllabusTags: ["Client-Server", "Peer-to-Peer", "P2P", "Network Architecture"],
      definition:
        "Think of a network in two ways:\n- **Client-Server**: one main always-on computer (**server**) holds the data/service, and everyone else (**clients**) asks it for help — like a bank branch serving customers.\n- **Peer-to-Peer (P2P)**: there is no single boss — every computer (**peer**) both downloads **and** shares files directly with others, like classmates sharing notes with each other.",
      whyItExists:
        "Client-Server is great when you need tight security, backups, and one source of truth (banking, web apps). P2P is great when sharing huge files among thousands of people because each new user brings extra upload speed instead of overloading one server.",
      visual: {
        title: "Client-Server (Centralized Hub) vs Peer-to-Peer (Decentralized Mesh)",
        caption: "Client-Server centralizes control and security; P2P pools peer bandwidth and avoids a single server bottleneck.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "cs", title: "Client-Server", subtitle: "Dedicated server", items: ["Always-on fixed IP", "Central auth & backups", "Server = bottleneck / SPOF"], tone: "accent" },
            { id: "p2p", title: "Peer-to-Peer (P2P)", subtitle: "Equal peers (servent)", items: ["Each peer uploads + downloads", "Self-scaling bandwidth", "Harder security / discovery"], tone: "success" },
            { id: "hyb", title: "Hybrid P2P", subtitle: "Central index + P2P data", items: ["Tracker/broker discovers peers", "Data transfers directly", "e.g., BitTorrent / WebRTC"], tone: "warn" },
          ],
          links: [
            { from: "cs", to: "p2p", label: "decentralize" },
            { from: "p2p", to: "hyb", label: "add tracker" },
          ],
        },
        components: [
          { label: "Server (Client-Server)", desc: "Static IP, listens on well-known port (e.g., 443), centrally managed security and backups." },
          { label: "Peer (P2P)", desc: "Symmetric role (**servent**): intermittent IP, brings both demand and upload bandwidth." },
        ],
        walkthroughSteps: [
          "Client-Server: clients initiate requests to a known server IP; server returns response.",
          "File distribution time grows linearly (`N·F / u_s`) on one server, unless CDN/replicas are added.",
          "P2P: each downloader also uploads chunks, keeping distribution time bounded near `F / u_avg`.",
          "Hybrid systems use a central signaling server for discovery and direct P2P links for heavy payloads.",
        ],
      },
      howItWorks:
        "1. **Client-Server**: Clear role separation, clients never talk directly to each other in pure C/S, easy centralized patching, IAM, and ACID consistency. Scales vertically/horizontally behind load balancers.\n2. **Peer-to-Peer (P2P)**: Zero dedicated central server in pure P2P (flooding/DHT such as Chord/Kademlia locates peers). Scales naturally as users join because every new peer contributes upload bandwidth, CPU, and storage.\n3. **Distribution-Time Formula (Classic CN Exam Comparison)**:\n   - Client-Server: `D_cs >= max(N·F / u_s, F / d_min)` (linear in `N`!).\n   - P2P: `D_p2p >= max(F / u_s, F / d_min, N·F / (u_s + Σ u_i))` (scales far better as `N` grows!).",
      keyDetails: [
        "**Examples**: Client-Server → HTTP/HTTPS web, DNS, Email (SMTP/IMAP), Banking. P2P → BitTorrent, IPFS, Bitcoin/Ethereum nodes. Hybrid → WebRTC calls (signaling server + P2P media).",
        "**Security & Administration**: Client-Server is far easier to audit, back up, and enforce RBAC; pure P2P struggles with malicious peers, NAT traversal, and churn (peers disconnecting).",
      ],
      comparisonTable: {
        title: "Client-Server vs Peer-to-Peer (P2P)",
        headers: ["Criterion", "Client-Server", "Peer-to-Peer (P2P)"],
        rows: [
          ["Host roles", "Strict split: Client vs Server", "Every peer is both (servent)"],
          ["Availability", "Always-on dedicated server", "Intermittent (peer churn)"],
          ["IP address", "Usually static / DNS-named", "Dynamic, often behind NAT"],
          ["Single point of failure", "Yes (without redundancy)", "No (decentralized)"],
          ["Large-file scaling (`N` users)", "Degrades (`O(N)` server upload)", "Self-scaling (peers upload)"],
          ["Security & backups", "Centralized, easy to govern", "Decentralized, harder to police"],
        ],
      },
      formulas: [
        {
          id: "f-cn-cs-vs-p2p",
          name: "File Distribution Time: Client-Server vs P2P",
          formula: "D_{cs} \\ge \\max\\left(\\frac{N \\cdot F}{u_s}, \\frac{F}{d_{min}}\\right), \\quad D_{p2p} \\ge \\max\\left(\\frac{F}{u_s}, \\frac{F}{d_{min}}, \\frac{N \\cdot F}{u_s + \\sum u_i}\\right)",
          variables: "N = number of peers; F = file size (bits); u_s = server upload rate; u_i = peer i upload rate; d_min = slowest peer download rate.",
          conditions: "Ignores framing overhead and control signaling; assumes saturated uplink/downlink pipes.",
          derivation: "Server must upload N copies in Client-Server (linear in N), whereas in P2P all peers pool their upload rates to share chunks.",
          example: "F = 10 Gbits, u_s = 100 Mbps, each u_i = 10 Mbps, d_min = 50 Mbps, N = 100 -> D_cs = max(10000, 200) = 10,000 s vs D_p2p = max(100, 200, 1000/1.1) ≈ 909 s.",
          examApplication: "Directly solves GATE/SEBI numerical MCQs comparing minimum file distribution time for N peers.",
        },
      ],
      examples: [
        {
          title: "Client-Server vs P2P Distribution Time Calculator (Python)",
          description: "Computes lower-bound distribution time in seconds as peer count N grows.",
          language: "python",
          code: `def dist_time(F_bits, N, u_s, u_peer, d_min):
    d_cs = max((N * F_bits) / u_s, F_bits / d_min)
    d_p2p = max(F_bits / u_s, F_bits / d_min, (N * F_bits) / (u_s + N * u_peer))
    return round(d_cs, 1), round(d_p2p, 1)

print("N=10:", dist_time(10e9, 10, 100e6, 10e6, 50e6))
print("N=100:", dist_time(10e9, 100, 100e6, 10e6, 50e6))`,
          output: `N=10: (1000.0, 500.0) | N=100: (10000.0, 909.1)`,
        },
      ],
      prosCons: {
        advantages: [
          "Client-Server provides centralized AuthN/AuthZ, auditing, backups, and consistent ACID state.",
          "P2P self-scales total upload bandwidth as more peers join and removes the single server bottleneck.",
        ],
        disadvantages: [
          "Single-server Client-Server suffers linear upload bottlenecks (`O(N)`) and SPOF risk without replication.",
          "Pure P2P struggles with peer churn, NAT traversal, security policing, and discovery latency.",
        ],
        useCases: [
          "Client-Server: Web apps (HTTPS), DNS, banking cores, email servers, REST/gRPC APIs.",
          "P2P / Hybrid: BitTorrent file distribution, blockchain nodes, WebRTC media calls.",
        ],
      },
      examPoints: [
        "**MCQ Trap**: Clients do **not** communicate directly with each other in pure Client-Server architecture.",
        "**MCQ Pattern**: Which architecture is best for distributing a huge file to 100,000 peers without a CDN? **P2P** (peers share upload capacity).",
        "**MCQ Pattern**: Which offers centralized administration, authentication, and backups? **Client-Server**.",
      ],
      relatedConceptIds: ["cn-fundamentals", "cn-pan-lan-man-wan", "cn-topologies"],
      quickRevision: [
        {
          id: "qr-sebi-csp-1",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "In which network architecture does every participating node act simultaneously as both client and server?",
          options: ["Client-Server", "Peer-to-Peer (P2P)", "Mainframe-Terminal", "Star Hub-Spoke"],
          correctOptionIndex: 1,
          answer: "Peer-to-Peer (P2P)",
          optionExplanations: [
            "Incorrect — dedicated servers serve passive clients.",
            "Correct — each peer both requests and serves resources.",
            "Incorrect — dumb terminals depend on a mainframe.",
            "Incorrect — Star describes physical/logical topology, not client/server roles.",
          ],
          explanation: "P2P nodes are symmetric ('servents') that both consume and contribute bandwidth/storage.",
        },
        {
          id: "qr-sebi-csp-2",
          type: "Comparison",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which is the main advantage of Client-Server over pure P2P for enterprise banking?",
          options: [
            "Zero infrastructure cost",
            "No single point of failure by default",
            "Centralized security, access control, auditing, and backups",
            "Eliminates the need for IP addresses",
          ],
          correctOptionIndex: 2,
          answer: "Centralized security, access control, auditing, and backups",
          optionExplanations: [
            "Incorrect — servers cost money to run and maintain.",
            "Incorrect — a single server IS a SPOF unless replicated.",
            "Correct — banking demands central AuthN/AuthZ, ACID integrity, and audited backups.",
            "Incorrect — all TCP/IP hosts use IP addresses.",
          ],
          explanation: "Central governance makes Client-Server ideal for regulated systems like core banking and exchanges.",
        },
        {
          id: "qr-sebi-csp-3",
          type: "Scenario",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Why does P2P distribute a large file `F` to `N` users faster than a single server as `N` grows very large?",
          options: [
            "P2P skips TCP headers",
            "Every joining peer adds both download demand AND upload bandwidth",
            "P2P compresses files infinitely",
            "P2P uses Layer-1 repeaters only",
          ],
          correctOptionIndex: 1,
          answer: "Every joining peer adds both download demand AND upload bandwidth",
          optionExplanations: [
            "Incorrect — P2P still runs over TCP/UDP.",
            "Correct — total upload capacity scales as `u_s + Σ u_i`, preventing the single-server bottleneck.",
            "Incorrect — unrelated to compression.",
            "Incorrect — P2P operates at the application layer.",
          ],
          explanation: "Self-scalability is P2P's signature property in computer networks.",
        },
        {
          id: "qr-sebi-csp-4",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "Which system exemplifies a **Hybrid P2P** architecture?",
          options: ["Static corporate DNS", "BitTorrent using a tracker + direct peer chunk transfers", "Single-server HTTP blog", "Bank ATM to core server"],
          correctOptionIndex: 1,
          answer: "BitTorrent using a tracker + direct peer chunk transfers",
          optionExplanations: [
            "Incorrect — DNS is hierarchical Client-Server.",
            "Correct — tracker coordinates discovery (centralized) while peers exchange file chunks directly (P2P).",
            "Incorrect — pure Client-Server.",
            "Incorrect — strict Client-Server.",
          ],
          explanation: "Hybrid P2P combines fast central discovery with scalable peer-to-peer data transfer.",
        },
        {
          id: "qr-sebi-csp-5",
          type: "Conceptual",
          difficulty: "Beginner",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "What is a major operational challenge unique to pure P2P networks?",
          options: ["Server license fees", "Peer churn (nodes joining/leaving unpredictably) and NAT traversal", "Always-on static IPs", "Single central administrator"],
          correctOptionIndex: 1,
          answer: "Peer churn (nodes joining/leaving unpredictably) and NAT traversal",
          optionExplanations: [
            "Incorrect — no central server license.",
            "Correct — intermittent availability and home routers/NAT complicate direct peer connections.",
            "Incorrect — peers usually have dynamic IPs.",
            "Incorrect — pure P2P lacks a central admin.",
          ],
          explanation: "Distributed overlays require heartbeat checks, DHT replication, and STUN/TURN traversal for NATs.",
        },
        {
          id: "qr-sebi-csp-6",
          type: "Numerical",
          difficulty: "Intermediate",
          sourceLabel: "Practice (Exam-Pattern)",
          question: "A server (`u_s = 20 Mbps`) sends a `100 Mb` file to `N = 10` clients (each `d_min = 10 Mbps`). What is the minimum Client-Server distribution time?",
          options: ["`10 s`", "`20 s`", "`50 s`", "`100 s`"],
          correctOptionIndex: 2,
          answer: "`50 s`",
          optionExplanations: [
            "Incorrect — `100 / 10 = 10 s` is only the single-client download limit.",
            "Incorrect — does not account for all 10 copies leaving the server.",
            "Correct — `max(10 × 100 / 20, 100 / 10) = max(50, 10) = 50 s`.",
            "Incorrect — double-counts server upload time.",
          ],
          explanation: "`D_cs >= max(N·F / u_s, F / d_min) = max(1000/20, 100/10) = 50 s`.",
        },
      ],
    },
  ],
};
