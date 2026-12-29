import { CoreCSTopic } from "@/types/core-cs";

export const COMPILER_DESIGN_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: LANGUAGE TRANSLATION & LEXICAL FRONT-END (2 concepts)
  // ============================================================================
  {
    id: "cmp-t-front",
    title: "1. Compiler Architecture & Lexical Analysis",
    moduleId: "cmp-mod-front",
    moduleTitle: "Module 1 · Language Translation & Lexical Front-End",
    summary:
      "End-to-end compilation pipeline from source code to executable: the 6 phases, front-end vs back-end split, passes and bootstrapping, comparison of compilers, interpreters, assemblers, linkers, and loaders, plus lexical analysis, maximal-munch token counting, and sentinel-based input buffering.",
    concepts: [
      // ------------------------------------------------------------------------
      // 1. COMPILER ARCHITECTURE, PHASES & TRANSLATION TOOLCHAIN
      // ------------------------------------------------------------------------
      {
        id: "cmp-arch-phases",
        title: "Compiler Architecture, Phases & Translation Toolchain",
        difficulty: "Beginner",
        estimatedReadMins: 12,
        subtopic: "Compiler Architecture & Phases",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Phase-error mapping, front-end vs back-end, passes, bootstrapping" },
          { exam: "TRE", priority: "Moderate", note: "Compiler vs interpreter vs assembler vs linker/loader" },
          { exam: "SEBI", priority: "Low", note: "Conceptual overview of language translators" },
          { exam: "RBI", priority: "Low", note: "Basic terminology of compilation vs interpretation" }
        ],
        syllabusTags: [
          "Introduction to Compilers",
          "Compiler Architecture",
          "Phases of Compiler",
          "Front-End vs Back-End",
          "Passes",
          "Compiler vs Interpreter",
          "Assembler & Linker"
        ],
        definition:
          "A **compiler** is a language translator that reads a complete program written in a **source language** (e.g., C, Java, Rust) and translates it into an equivalent program in a **target language** (e.g., x86-64 machine code, ARM assembly, or JVM bytecode) while reporting compile-time diagnostics. It operates as a structured pipeline of **six core phases**—grouped into an **Analysis (Front-End)** half and a **Synthesis (Back-End)** half—supported across all phases by a **Symbol Table** and an **Error Handler**.",
        whyItExists:
          "Directly mapping high-level human abstractions (nested loops, types, closures, expressions) to raw hardware registers and machine opcodes in one giant leap is unmanageable, bug-prone, and impossible to retarget across CPUs. Splitting compilation into modular phases with a clean **Intermediate Representation (IR)** solves **M × N retargetability**: supporting *M* source languages on *N* target architectures requires only **M front-ends + N back-ends** instead of **M × N** monolithic compilers (the exact design behind GCC and LLVM).",
        howItWorks:
          "1. **The 6 Phases of a Compiler** (tracing `position = initial + rate * 60`):\n   - **Phase 1 — Lexical Analysis (Scanner)**: Reads a raw character stream, removes whitespace/comments, groups characters into **lexemes**, and emits a stream of **tokens** `<token-name, attribute-value>`. Example: `<id,1> <=> <id,2> <+> <id,3> <*> <60>`.\n   - **Phase 2 — Syntax Analysis (Parser)**: Checks grammatical structure using a **Context-Free Grammar (CFG)** and arranges tokens into a **parse tree** or **Abstract Syntax Tree (AST)**. Example: `=` with left child `id1` and right child `+(id2, *(id3, 60))`.\n   - **Phase 3 — Semantic Analysis**: Validates meaning beyond syntax—type checking, scope resolution, array bounds/dimensions, argument counts, and **type coercion** (inserting `inttofloat(60)` if `position`, `initial`, `rate` are `float`). Produces an **annotated/decorated AST**.\n   - **Phase 4 — Intermediate Code Generation (ICG)**: Translates the annotated AST into an explicit, machine-independent linear IR such as **Three-Address Code (TAC)**: `t1 = inttofloat(60); t2 = id3 * t1; t3 = id2 + t2; id1 = t3`.\n   - **Phase 5 — Code Optimization**: Transforms the IR to run faster, consume less memory, or use less power *without changing observable semantics* (e.g., folding `inttofloat(60)` to `60.0` → `t1 = id3 * 60.0; id1 = id2 + t1`).\n   - **Phase 6 — Code Generation**: Maps optimized IR to target machine instructions, performing instruction selection, **register allocation/assignment**, and instruction ordering (`LDF R2, id3; MULF R2, R2, #60.0; LDF R1, id2; ADDF R1, R1, R2; STF id1, R1`).\n\n2. **Two Cross-Cutting Supporting Components**:\n   - **Symbol Table Manager**: Shared database created during lexical/syntax analysis and enriched through semantic/codegen phases; stores identifier names, data types, scopes, memory offsets, and function signatures.\n   - **Error Handler**: Invoked by any phase to report diagnostics accurately and recover so compilation can continue and detect multiple errors in one run.\n\n3. **Analysis (Front-End) vs Synthesis (Back-End)**:\n   - **Analysis / Front-End (Phases 1–3 + machine-independent ICG)**: *Source-language dependent, target-machine independent*. Breaks source into pieces, checks correctness, builds IR + symbol table.\n   - **Synthesis / Back-End (Machine-dependent optimizations + Phase 6)**: *Target-machine dependent, source-language independent*. Generates optimal target code from IR.\n   - Machine-independent IR optimizations are sometimes called the **Middle-End** (e.g., LLVM `opt`).\n\n4. **Phases vs Passes (Crucial GATE Distinction)**:\n   - A **phase** is a *logical* stage (lexical, syntax, etc.). A **pass** is one *physical* scan over the source or IR file.\n   - Multiple phases can be **grouped into one pass** (e.g., a *single-pass* compiler like classic Pascal/TinyCC folds lexical, syntax, semantic, and codegen together via SDT—fast, low memory, but weaker optimization and requires *declare-before-use*).\n   - A *multi-pass* compiler runs separate scans (e.g., GCC/LLVM), allowing **forward references**, full-program data-flow optimization, and modularity at the cost of extra memory/I/O and slower compile time.\n\n5. **The Complete Language-Processing Toolchain**:\n   - **Preprocessor**: Handles `#include` file expansion, `#define` macro substitution, and conditional compilation (`#ifdef`) *before* Phase 1.\n   - **Compiler**: Translates preprocessed HLL → assembly language (or IR/object code).\n   - **Assembler**: Translates assembly mnemonics (`ADD R1, R2`) → **relocatable object code** (`.o` / `.obj`) in machine binary (typically 2 passes to resolve forward branch labels!).\n   - **Linker**: Combines multiple `.o` files and static/shared libraries, resolving **external symbol references** and assigning relative addresses to produce an executable (`.exe` / ELF).\n   - **Loader**: OS component that loads the executable from disk into main memory, performs final relocation (if not position-independent), sets up stack/heap/arguments, and jumps to the entry point (`_start` → `main`).\n\n6. **Cross-Compilation & Bootstrapping (T-Diagrams)**:\n   - A compiler is denoted `S --(I)--> T` (translates source **S** to target **T**, implemented in language **I**).\n   - **Cross-compiler**: Runs on host machine `H` (meaning `I` runs on `H`) and emits code for a *different* target `T ≠ H` (e.g., compiling ARM firmware on an x86-64 laptop).\n   - **Bootstrapping**: Writing a compiler for language `L` in `L` itself using an existing subset compiler (step 1: write `L_0 -> M` in existing language `A`; step 2: write `L_1 -> M` in `L_0`, compile it with `L_0 -> M` to obtain a native `L_1 -> M` running on `M`).",
        keyDetails: [
          "**M + N vs M × N Rule**: With a shared IR, supporting `M` languages on `N` CPUs needs `M + N` components (front-ends + back-ends), not `M × N` compilers.",
          "**Phase-to-Error Mapping (Classic MCQ)**: Undeclared variable, type mismatch, wrong arg count, array-index non-integer → **Semantic**. Unmatched brace/missing `;`/dangling expression → **Syntax**. Unterminated comment/string, illegal character `@` → **Lexical**. Division by zero at runtime → **Runtime (NOT compile-time)** unless folded constant with warning.",
          "**Cousin Distinction**: **Preprocessor** expands macros blindly (no type/syntax checks); **Assembler** translates 1-to-1 mnemonics to relocatable machine code; **Linker** resolves cross-file external symbols; **Loader** maps executable into RAM.",
          "**Compiler vs Interpreter**: Compiler translates once and produces standalone target code (fast execution, slow edit-run cycle, whole-program errors upfront). Interpreter executes line-by-line/AST directly (slower ~10×–100× runtime, instant startup, stops at first runtime error, great portability). Hybrid VMs (Java JVM, CPython) compile to bytecode, then interpret + **JIT-compile** hot paths.",
          "**Peephole / Target-Dependent Opt belongs to Back-End**: Register allocation, instruction scheduling, and peephole cleanup require target ISA knowledge and live in the back-end, whereas constant folding and CSE are machine-independent.",
          "**Forward Reference Trap**: Single-pass compilers struggle with calling a function defined later in the file (which is why C requires forward prototypes) and perform worse on global optimizations.",
          "**Symbol Table Lifetime**: Lexical analyzer inserts identifier *lexemes*; semantic analyzer attaches *types/scopes*; code generator reads *offsets/sizes*. It is **NOT** a sequential phase—it connects to *every* phase."
        ],
        workedExample: {
          title: "Tracing `position = initial + rate * 60` Through All 6 Phases + Bootstrapping",
          scenario:
            "Part A — Statement Trace (assuming `position, initial, rate : float`):\n  Input characters:  position = initial + rate * 60\n  1. Lexical:        <id,1> <=> <id,2> <+> <id,3> <*> <60>   (inserts position, initial, rate in Symbol Table)\n  2. Syntax:         AST:  =(id1, +(id2, *(id3, 60)))\n  3. Semantic:       Detects `60` is int while `rate` is float → inserts `inttofloat(60)` node\n  4. ICG (TAC):      t1 = inttofloat(60)\n                     t2 = id3 * t1\n                     t3 = id2 + t2\n                     id1 = t3\n  5. Optimization:   Folds constant & cuts temps:\n                     t1 = id3 * 60.0\n                     id1 = id2 + t1\n  6. Code Gen:       LDF   R2, id3\n                     MULF  R2, R2, #60.0\n                     LDF   R1, id2\n                     ADDF  R1, R1, R2\n                     STF   id1, R1\n\nPart B — Bootstrapping Numerical (M-to-N Retargeting):\n  Suppose a team supports 5 languages (C, C++, Rust, Go, Swift) across 4 ISAs (x86-64, ARM64, RISC-V, WASM).\n  • Monolithic compilers required = 5 × 4 = 20\n  • IR-based architecture (front-ends + back-ends) = 5 + 4 = 9 modules (55% reduction!)",
          expectedOutcome:
            "The 6 phases transform a typed floating-point assignment from 27 raw characters into 5 target instructions using only 2 temporary/register operations (down from 4 TAC instructions), while a shared IR cuts a 5×4 compiler matrix from 20 to 9 components."
        },
        visual: {
          title: "6-Phase Compiler Architecture (Analysis Front-End + Synthesis Back-End)",
          caption:
            "Both the Symbol Table and Error Handler span all six phases; a machine-independent IR decouples M source front-ends from N target back-ends.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "fe",
                title: "Front-End (Analysis)",
                subtitle: "Source-Dependent",
                items: [
                  "1. Lexical Analysis (Tokens)",
                  "2. Syntax Analysis (AST)",
                  "3. Semantic Analysis (Types)"
                ],
                tone: "accent"
              },
              {
                id: "me",
                title: "Middle-End (IR)",
                subtitle: "Machine-Independent",
                items: [
                  "4. ICG (TAC / SSA)",
                  "5. Opt (Fold, CSE, LICM)"
                ],
                tone: "success"
              },
              {
                id: "be",
                title: "Back-End (Synthesis)",
                subtitle: "Target-Dependent",
                items: [
                  "6. Code Generation",
                  "Reg Alloc + Scheduling",
                  "Peephole + Target ASM"
                ],
                tone: "warn"
              },
              {
                id: "aux",
                title: "Shared Services",
                subtitle: "Connected to All Phases",
                items: [
                  "Symbol Table Manager",
                  "Error Handler / Recovery",
                  "Post: Assembler → Linker → Loader"
                ],
                tone: "neutral"
              }
            ],
            links: [
              { from: "fe", to: "me", label: "Annotated AST" },
              { from: "me", to: "be", label: "Optimized IR" },
              { from: "be", to: "aux", label: "Queries/Logs", bidirectional: true }
            ]
          },
          components: [
            { label: "Front-End (Phases 1–3)", desc: "Validates lexical, grammatical, and semantic correctness; depends strictly on the source language." },
            { label: "Middle-End (Phases 4–5)", desc: "Emits and optimizes machine-independent IR such as TAC/SSA so improvements benefit every CPU target." },
            { label: "Back-End (Phase 6)", desc: "Performs target instruction selection, register allocation, and target-specific peephole optimization." },
            { label: "Shared Services", desc: "Symbol Table tracks identifiers/types across every phase; Error Handler reports and recovers from errors." }
          ],
          walkthroughSteps: [
            "Preprocessed source characters enter Phase 1 (Lexical), emitting a token stream while populating identifier names in the Symbol Table.",
            "Phase 2 (Syntax) validates CFG rules and builds a parse tree / AST; Phase 3 (Semantic) checks types/scopes and inserts implicit conversions like inttofloat.",
            "Phase 4 lowers the decorated AST into Three-Address Code (TAC), decoupling source syntax from hardware details.",
            "Phase 5 eliminates redundant computation (e.g., folding inttofloat(60) → 60.0) without knowing the CPU's register count.",
            "Phase 6 translates optimized IR into assembly instructions, after which Assembler, Linker, and Loader produce the running process."
          ]
        },
        comparisonTable: {
          title: "Language Translation Toolchain: Compiler vs Interpreter vs Assembler vs Linker vs Loader",
          headers: ["Tool", "Input → Output", "Execution Speed", "Error Reporting", "Key Exam Fact"],
          rows: [
            ["Preprocessor", "Raw HLL → Expanded HLL", "N/A (build step)", "Macro/include errors only", "Expands `#include`, `#define`, `#ifdef`; strips comments before scanning"],
            ["Compiler", "HLL → ASM / Object / Bytecode", "Fast (native binary)", "Collects many compile-time errors", "Translates entire unit before execution; heavy optimization possible"],
            ["Interpreter", "HLL / Bytecode → Direct execution", "Slower (dispatch overhead)", "Stops at first offending line", "No standalone object file; JVM/CPython combine compilation + JIT/interpretation"],
            ["Assembler", "Assembly → Relocatable Object (.o)", "Native speed", "Invalid opcode / undefined label", "Typically 2-pass to resolve forward jump labels; ~1-to-1 mnemonic mapping"],
            ["Linker", "Multiple .o + Libs → Executable", "N/A (build step)", "Undefined/duplicate external symbol", "Resolves external references & merges `.text`/`.data` sections (static vs dynamic)"],
            ["Loader", "Executable on disk → Process in RAM", "OS startup step", "Missing shared library / bad format", "Performs final relocation (if needed), allocates stack/heap, jumps to entry point"]
          ]
        },
        examples: [
          {
            title: "Observing GCC's Full Toolchain Stages on Linux",
            description: "Inspect the exact output artifact produced by the preprocessor, compiler, assembler, and linker for a C file.",
            language: "bash",
            code: "# 1. Preprocess only (-E): expands #include and macros\ngcc -E main.c -o main.i\n\n# 2. Compile to Assembly (-S): Phases 1–6 output\ngcc -S -O2 main.i -o main.s\n\n# 3. Assemble to relocatable object code (-c)\ngcc -c main.s -o main.o\n\n# 4. Link object files + libc into ELF executable\ngcc main.o -o main_exec\nfile main.o main_exec",
            output: "main.o:    ELF 64-bit LSB relocatable, x86-64, version 1 (SYSV), not stripped\nmain_exec: ELF 64-bit LSB pie executable, x86-64, dynamically linked, not stripped"
          },
          {
            title: "Bootstrapping Notation Check (T-Diagram Composition Rule)",
            description: "Formal rule for cross-compiling a new compiler using an existing executable compiler.",
            language: "text",
            code: "Given:\n  C1: translates L  -> M   (implemented in M)   [runs natively on machine M]\n  C2: translates L  -> N   (implemented in L)   [source code for cross-compiler]\n\nStep 1: Feed C2 as input to C1 (since C1 accepts source L and runs on M).\nStep 2: Output C3 translates L -> N (implemented in M).\nCheck rule: Implementation lang of C1 == Host machine (M);\n            Source lang of C1 == Implementation lang of C2 (L)."
          }
        ],
        prosCons: {
          advantages: [
            "Modular 6-phase split enables M + N retargetability across languages and CPU ISAs (LLVM/GCC).",
            "Multi-pass compilation supports deep global optimization and forward references.",
            "Clean IR isolates target-independent analyses (CSE, LICM) from hardware-specific register allocation."
          ],
          disadvantages: [
            "Multi-pass compilers consume more compile time and peak memory than single-pass translators.",
            "Phase boundaries add translation overhead (AST → IR → ASM) and debugging complexity.",
            "Static compilation cannot exploit runtime value profiles without PGO or JIT engines."
          ],
          useCases: [
            "Ahead-of-time systems languages (C, C++, Rust, Go) targeting maximum native performance.",
            "Hybrid bytecode + JIT runtimes (Java HotSpot, .NET CLR, V8 JS engine).",
            "Cross-compilers targeting embedded ARM/RISC-V firmware from x86-64 build servers."
          ]
        },
        examPoints: [
          "**Classic GATE Trap**: Linking happens **after** compilation & assembly—an \"undefined reference to `foo()`\" when `foo` is declared via `extern` is a **Linker error**, NOT a Syntax or Semantic error!",
          "**Undeclared variable vs Syntax error**: Writing `x = y + 1;` where `y` was never declared is syntactically valid—it is a **Semantic error** caught using the Symbol Table.",
          "**Phases vs Passes**: Two compilers can implement the exact same 6 logical phases as either 1 pass (fast compile, weak optimization) or 6+ passes (strong optimization, slower compile).",
          "**Bootstrapping Rule**: To compile a compiler `(S, I, T)` using an existing host compiler `(S', I', T')`, we MUST have `S' = I` (input matches implementation language). Result is `(S, T', T)`.",
          "**Assembler Passes**: A 2-pass assembler is standard so Pass 1 builds the symbol/label table for forward jumps (e.g., `JMP END`) and Pass 2 emits final binary offsets.",
          "**Static vs Dynamic Linking**: Static linking copies library code into the executable (larger file, self-contained). Dynamic linking resolves `.so`/`.dll` addresses at load/run time (smaller binary, shared RAM, requires loader)."
        ],
        relatedConceptIds: ["cmp-lexical", "cmp-syntax-topdown", "cmp-icg-tac", "cmp-codegen"],
        quickRevision: [
          {
            id: "cmp-q-arch-1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Phases vs Error Mapping",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A C program compiles cleanly through lexical and syntax analysis, passes type checking with `extern void auditLog(int);`, assembles to `main.o`, and then fails with `undefined reference to 'auditLog'`. Which component reports this error?",
            options: ["Lexical Analyzer", "Semantic Analyzer", "Linker", "Loader"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. The lexical analyzer only checks valid tokens; `auditLog` is a valid identifier.",
              "Incorrect. Because the prototype `extern void auditLog(int);` was provided, semantic type checking succeeds; the body is assumed to live in another translation unit.",
              "Correct. The linker resolves external symbol references across object files and libraries; missing definitions cause an undefined reference error.",
              "Incorrect. The loader runs only after a linked executable exists on disk; no executable was created yet."
            ],
            answer: "Linker",
            explanation: "An `extern` declaration satisfies the compiler's semantic checker, promising the definition exists in another `.o` file or library. Only the **linker** combines all object files and detects the missing symbol definition."
          },
          {
            id: "cmp-q-arch-2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "IR Retargetability",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An organization wants to compile 6 high-level languages onto 5 distinct processor architectures. How many separate modules (front-ends + back-ends) are needed using a single shared Intermediate Representation (IR), compared to building monolithic direct compilers?",
            options: ["11 vs 30", "11 vs 25", "12 vs 30", "30 vs 11"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Shared IR needs M + N = 6 + 5 = 11 components; monolithic design requires M × N = 6 × 5 = 30 full compilers.",
              "Incorrect. Monolithic count is 6 × 5 = 30, not 25.",
              "Incorrect. Shared IR requires 6 + 5 = 11, not 12.",
              "Incorrect. The order is reversed; the IR design is the smaller count (11), not 30."
            ],
            answer: "11 vs 30",
            explanation: "With a common IR, each source language needs 1 front-end (`M = 6`) and each target ISA needs 1 back-end (`N = 5`), totaling `M + N = 11`. Without an IR, every pair needs a custom compiler (`M × N = 30`)."
          },
          {
            id: "cmp-q-arch-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Bootstrapping",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "We have a working native compiler C1 that translates language L to target M and runs on M (written in M). We write a new source program C2 in language L that translates language L to target N. What is produced when we feed C2 into C1?",
            options: [
              "A compiler translating L → M, implemented in N",
              "A compiler translating L → N, implemented in M",
              "A compiler translating N → L, implemented in M",
              "An error, because C2 is written in L instead of M"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. The source/target translated by C2 stays L → N; C1 only translates C2's implementation language from L to M.",
              "Correct. Using T-diagram rule `(S, I, T)` compiled by `(I, M, M)` gives `(S, M, T)` = `(L, M, N)`, a cross-compiler from L to N running on host M.",
              "Incorrect. Translation direction does not invert.",
              "Incorrect. C1 accepts language L as input, so feeding C2 (implemented in L) into C1 is valid bootstrapping."
            ],
            answer: "A compiler translating L → N, implemented in M",
            explanation: "C1 takes programs written in `L` and translates them into `M`. Treating C2 (`L → N` written in `L`) as C1's input translates C2's implementation language from `L` to `M`, producing a cross-compiler `L → N` running on `M`."
          },
          {
            id: "cmp-q-arch-4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Phases vs Passes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately differentiates compiler **phases** from compiler **passes**?",
            options: [
              "Every compiler with 6 phases must make exactly 6 disk scans over the program.",
              "A phase is a physical read of input; a pass is a logical transformation like parsing.",
              "A single pass can group multiple logical phases (e.g., scanning, parsing, and codegen) together.",
              "Increasing the number of passes always makes compilation faster and reduces memory usage."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Multiple phases are routinely merged into fewer passes (even 1 pass).",
              "Incorrect. The definitions are swapped: phases are logical stages; passes are physical scans.",
              "Correct. Single-pass compilers execute lexical analysis, parsing, semantic checks, and code emission together in one traversal of the input.",
              "Incorrect. More passes generally increase compile time and intermediate storage overhead, though they allow better optimization."
            ],
            answer: "A single pass can group multiple logical phases (e.g., scanning, parsing, and codegen) together.",
            explanation: "**Phases** represent logical conceptual stages (Lexical, Syntax, Semantic, ICG, Opt, Codegen), whereas **passes** count how many times the entire source/IR is physically traversed."
          },
          {
            id: "cmp-q-arch-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Front-End vs Back-End",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Type checking and scope resolution belong to the compiler's front-end.\nReason (R): Type rules and scoping semantics depend on the source language rather than the target CPU's register set.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Semantic analysis (type checking, scope rules) is source-language dependent and target-independent, which is the exact criterion defining front-end phases.",
              "Incorrect. R directly explains why type checking sits in the front-end.",
              "Incorrect. R is clearly true—hardware registers do not govern Java/C type rules.",
              "Incorrect. A is true—Phase 3 (Semantic Analysis) is part of the analysis/front-end."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation: "The **front-end** encompasses all source-dependent, machine-independent analysis phases (lexical, syntax, semantic). Because typing and scoping belong entirely to the source language specification, R correctly explains A."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 2. LEXICAL ANALYSIS, TOKENIZATION & INPUT BUFFERING
      // ------------------------------------------------------------------------
      {
        id: "cmp-lexical",
        title: "Lexical Analysis, Tokenization & Input Buffering",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Lexical Analysis (Scanner)",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "C token-counting numericals, longest-match, priority, buffering" },
          { exam: "TRE", priority: "Moderate", note: "Token vs pattern vs lexeme, role of scanner, DFA" },
          { exam: "SEBI", priority: "Low", note: "Conceptual meaning of tokens and lexical errors" },
          { exam: "RBI", priority: "Low", note: "Basic terminology of scanning" }
        ],
        syllabusTags: [
          "Lexical Analysis",
          "Tokens Patterns Lexemes",
          "Token Counting",
          "Longest Match Rule",
          "Input Buffering",
          "Sentinels",
          "Regular Expressions & DFA"
        ],
        definition:
          "**Lexical analysis** (scanning) is the first compiler phase that reads the raw source character stream, strips whitespace and comments, tracks line numbers, and groups meaningful character sequences into **tokens** defined by **regular expressions** (implemented internally as deterministic finite automata — **DFAs**). It acts as a coroutine/subroutine driven on demand by the parser via `getNextToken()`.",
        whyItExists:
          "Separating scanning from parsing simplifies grammar design (the parser never has to litter every CFG rule with optional spaces, tabs, newlines, or comments), dramatically improves compiler speed (scanning uses tight **DFA** loops and buffered I/O instead of expensive pushdown stack parsing), and isolates machine/character-encoding concerns (UTF-8, CRLF vs LF) inside one module.",
        howItWorks:
          "1. **Core Terminology (Never Confuse These Three!)**:\n   - **Token**: An abstract category pair `<token-name, attribute-value>` returned to the parser (e.g., `<id, ptr_to_symtab>`, `<relop, LE>`, `<number, 42>`).\n   - **Pattern**: A description (regular expression) of the strings a token may match (e.g., `[A-Za-z_][A-Za-z0-9_]*` for identifiers, `[0-9]+` for integer literals).\n   - **Lexeme**: The actual concrete character sequence in the source matching a pattern (e.g., `score`, `count`, `<=`, `3.14`).\n\n2. **The Two Disambiguation Rules in Lex / Flex**:\n   When multiple patterns could match prefixes of the remaining input:\n   - **Rule 1 — Longest Match (Maximal Munch)**: Always pick the rule matching the **longest possible prefix**. Thus `>=` matches one `relop` token (length 2), NOT `>` followed by `=`; `iffy` matches `id` (length 4), NOT keyword `if` (length 2) + `fy`.\n   - **Rule 2 — Rule Priority (Tie-Breaker)**: If two or more patterns match the *exact same longest prefix*, pick the pattern **listed FIRST** in the lexer specification. That is why keywords (`if`, `while`, `int`) MUST be placed *before* the general `id` pattern in Lex/Flex—otherwise `if` (length 2) matches both and `id` would wrongly win if listed first!\n\n3. **Regular Languages & Why Lexers Cannot Check Nested Braces**:\n   - Finite automata have **O(1)** bounded memory, so regular expressions CANNOT recognize unbounded nesting like balanced `{ ... }` or `a^n b^n` or nested comments `/* /* */ */`. Those require a **Context-Free Grammar (CFG)** / parser (or a manual depth counter in lexer code).\n   - **Flex Pipeline**: Regular Expressions → Thompson's NFA → Subset Construction (DFA) → Hopcroft Minimization → transition table.\n\n4. **Two-Buffer Input Buffering with Sentinels (Performance Optimization)**:\n   - Reading one byte at a time via OS `read()` syscalls is catastrophically slow. A **buffer pair** splits an array into two equal halves of size `N` (typically disk block size, e.g., 4096 bytes each).\n   - Two pointers scan inside it: `lexemeBegin` marks the start of the current candidate lexeme; `forward` scans ahead until a match completes (and may retract by 1–2 chars if lookahead overshot).\n   - Without **sentinels**, every increment of `forward` must check **2 conditions**: (a) end-of-buffer? AND (b) character class?\n   - Placing an `eof` **sentinel** at index `N` (end of half 1) and index `2N+1` (end of half 2) merges those checks into **1 comparison** in the hot loop: only when `*forward == eof` does the scanner distinguish *end of buffer 1* (load buffer 2), *end of buffer 2* (load buffer 1), or *true end of file*!\n   - **Buffer Size Limit**: A single lexeme strictly longer than `N` (one buffer half) cannot be held between `lexemeBegin` and `forward` without overwriting (requiring a fallback dynamic buffer for giant string literals).\n\n5. **Token-Counting Rules for C Exams (Memorize!)**:\n   - **Ignored (0 tokens)**: spaces, tabs, newlines, `//...` line comments, `/*...*/` block comments (replaced logically as separators so `int/*x*/a` = `int`, `a`, NOT `inta`!).\n   - **Single token each**: identifiers (`sum`), keywords (`return`), numeric constants (`3.14`, `0xFF`), **entire string literal including quotes** (`\"hello world\"` = **1 token**!), character literal (`'a'` = 1 token), multi-char operators (`++`, `<=`, `&&`, `->`, `<<=`, `!=`).\n   - **Single-char punctuators/operators**: `(`, `)`, `{`, `}`, `[`, `]`, `;`, `,`, `&`, `*`, `+`, `=`, `.` each count as **1 token**.\n   - **Preprocessor directive trap**: `#include <stdio.h>` or `#define PI 3.14` runs in the **preprocessor** before lexical analysis! Check whether the question explicitly counts raw preprocessor tokens or post-preprocessing C code (GATE usually gives a clean function body with NO `#include`).\n   - **Error trap**: `a+++++b` lexes via maximal munch as `a`, `++`, `++`, `+`, `b` (**5 valid tokens!**)—it fails later (semantic lvalue error: cannot increment rvalue `a++`), NOT during lexical analysis!",
        keyDetails: [
          "**Token vs Lexeme vs Pattern**: `if` (lexeme) matches regex `if` (pattern) to emit `<IF>` (token). One token class (like `id`) can match infinitely many lexemes (`x`, `total`, `var1`).",
          "**Maximal Munch Always Beats Priority**: Rule 1 (longest match) is checked *before* Rule 2 (rule order). So `returnValue` matches `id` (length 11) even if keyword `return` (length 6) appears first.",
          "**Priority Trap**: If `id` is placed *before* keyword `while` in a `.l` file, input `while` matches BOTH at length 5, so `id` wins and breaks the parser!",
          "**String Literal = 1 Token**: `printf(\"a + b = %d\", c);` has **7 tokens**: `printf`, `(`, `\"a + b = %d\"`, `,`, `c`, `)`, `;`. Never split spaces or operators inside quotes.",
          "**Sentinel Halves Branch Overhead**: With two `eof` sentinels, the inner scanning loop makes only **1 end-check per character** instead of 2 (end-of-half vs character check).",
          "**Lexical Errors**: Examples include invalid characters (`$var` in strict ANSI C), unterminated string literals `\"abc`, unterminated block comments `/*...`, or malformed numbers like `12abc` (actually lexes as `12` + `abc` in C unless rejected by spec — **not** an error in lexical phase for `12abc` if separator isn't required!).",
          "**Minimal-State DFA Warning**: A token like `a*` vs `a+` or identifier vs keyword has well-defined minimal DFAs; **lookahead retraction** (e.g., reading `>` then `x` to emit `>`) requires stepping `forward` back by 1 char."
        ],
        workedExample: {
          title: "Tricky C Token Counting & Maximal Munch Trace",
          scenario:
            "Snippet A:\n  int max(int a, int b) {\n      /* pick larger */\n      return (a >= b) ? a : b; // ternary\n  }\n\nLine-by-line token list:\n  Line 1: int(1) max(2) ((3) int(4) a(5) ,(6) int(7) b(8) )(9) {(10)\n  Line 2: /* pick larger */ → comment, 0 tokens\n  Line 3: return(11) ((12) a(13) >=(14) b(15) )(16) ?(17) a(18) :(19) b(20) ;(21) // ternary → 0 tokens\n  Line 4: }(22)\n  Total for Snippet A = 22 tokens.\n\nSnippet B (Maximal Munch Trap):\n  c = a+++++b;\n  Scan from `a`: `a`(id) → sees `+`, checks next `+` → `++`(inc) → sees `+`, next `+` → `++`(inc) → sees `+`, next `b` → `+`(plus) → `b`(id).\n  Tokens: c(1) =(2) a(3) ++(4) ++(5) +(6) b(7) ;(8) → 8 tokens!\n  Note: Syntactically parsed as `c = ((a++)++) + b;` → fails **Semantic** check (lvalue required for `++`), NOT lexical analysis!",
          expectedOutcome:
            "Snippet A produces exactly 22 tokens (both comments stripped, `>=` is 1 token). Snippet B produces 8 valid tokens under maximal munch, demonstrating why `a+++++b` is an lvalue/semantic error rather than a lexical error."
        },
        visual: {
          title: "Two-Buffer Input Buffering with Sentinels (Buffer Size N = 4 shown for clarity)",
          caption:
            "lexemeBegin anchors the start of the active lexeme while forward advances until hitting a delimiter or an eof sentinel.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "i", highlight: "dim" },
              { index: "1", value: "n", highlight: "dim" },
              { index: "2", value: "t", highlight: "dim" },
              { index: "3", value: " ", highlight: "dim" },
              { index: "4", value: "EOF", highlight: "warn" },
              { index: "5", value: "c", highlight: "accent" },
              { index: "6", value: "o", highlight: "accent" },
              { index: "7", value: "u", highlight: "accent" },
              { index: "8", value: "n", highlight: "success" },
              { index: "9", value: "EOF", highlight: "warn" }
            ],
            pointers: [
              { label: "lexemeBegin", cellIndex: 5, color: "accent" },
              { label: "forward", cellIndex: 8, color: "success" }
            ],
            bracket: { from: 5, to: 8, label: "Active lexeme: \"coun...\" (Half 2)" }
          },
          components: [
            { label: "Half 1 [0..3] & Half 2 [5..8]", desc: "Each half holds N characters (typically 4096 B). While forward scans Half 2, Half 1 already holds prior context for retraction." },
            { label: "EOF Sentinels [4] & [9]", desc: "Special sentinel value placed at the end of each half so the inner loop checks only `*forward == eof` instead of two separate bounds tests." },
            { label: "lexemeBegin pointer", desc: "Marks the first character of the candidate lexeme; once a token finishes, lexemeBegin jumps to forward." },
            { label: "forward pointer", desc: "Reads ahead to apply maximal munch; when overshooting (e.g., reading `(` after `count`), it retracts by 1 character." }
          ],
          walkthroughSteps: [
            "Characters `int ` in Half 1 were already tokenized as `<INT>` and skipped; both pointers moved into Half 2.",
            "When `forward` previously hit index 4 (sentinel EOF), the lexer checked whether it was the end of Half 1—yes, so it refilled Half 2 from disk and skipped past index 4.",
            "Now `lexemeBegin` is anchored at index 5 (`'c'`) while `forward` sweeps `'o'`, `'u'`, `'n'`.",
            "If the next token spans across index 9 (sentinel EOF of Half 2), the lexer refills Half 1 and wraps `forward` back to index 0 without moving `lexemeBegin`."
          ]
        },
        comparisonTable: {
          title: "Token vs Pattern vs Lexeme & Lexical vs Syntax Analysis",
          headers: ["Aspect", "Lexical Analysis (Scanner)", "Syntax Analysis (Parser)"],
          rows: [
            ["Formal Model", "Regular Expressions / DFA (Type-3)", "Context-Free Grammar / PDA (Type-2)"],
            ["Input → Output", "Character stream → Token stream", "Token stream → Parse Tree / AST"],
            ["Memory Requirement", "O(1) finite states (cannot count nesting)", "O(n) stack (handles arbitrary nesting)"],
            ["Example Construct", "Identifier `[a-z]+`, literal `42`, `<=`", "`if (expr) stmt else stmt`, balanced `(...)`"],
            ["Disambiguation", "Maximal munch + Rule priority", "Precedence, associativity, grammar factoring"],
            ["Speed / Role", "Fast tight loop; strips comments/spaces", "Structural checker; triggers `getNextToken()`"]
          ]
        },
        examples: [
          {
            title: "Minimal Flex (Lex) Specification Showing Priority & Maximal Munch",
            description: "Notice keywords appear BEFORE the general identifier rule, and `<=` is handled by longest match over `<`.",
            language: "c",
            code: "%{\n#include <stdio.h>\n%}\n%%\n[ \\t\\n]+                    { /* skip whitespace */ }\n\"if\"                        { printf(\"<KW_IF>\\n\"); }\n\"while\"                     { printf(\"<KW_WHILE>\\n\"); }\n\"<=\"                        { printf(\"<RELOP_LE>\\n\"); }\n\"<\"                         { printf(\"<RELOP_LT>\\n\"); }\n[a-zA-Z_][a-zA-Z0-9_]*      { printf(\"<ID,%s>\\n\", yytext); }\n[0-9]+                      { printf(\"<NUM,%s>\\n\", yytext); }\n.\n%%\nint main(void) { yylex(); return 0; }",
            output: "Input:  iffy <= 10 if < x\nOutput: <ID,iffy>\n        <RELOP_LE>\n        <NUM,10>\n        <KW_IF>\n        <RELOP_LT>\n        <ID,x>"
          }
        ],
        prosCons: {
          advantages: [
            "Removes whitespace/comment clutter so CFGs remain concise and readable.",
            "Table-driven DFAs scan input in strict linear O(n) time with low per-character overhead.",
            "Two-buffer sentinel scheme halves boundary checks and amortizes OS disk read() calls."
          ],
          disadvantages: [
            "Cannot recognize nested structures (balanced parentheses or nested /* /* */ */ comments).",
            "Fixed half-buffer size N limits maximum single-lexeme length unless dynamically resized.",
            "Context-sensitive keywords (e.g., C's `typedef` name vs variable name — the *lexer hack*) require feedback from the symbol table."
          ],
          useCases: [
            "Front-end scanners for compilers (Flex, hand-written scanners in GCC/Clang/Go).",
            "Syntax highlighters, code formatters, and log tokenizers.",
            "Regex-based input validators and protocol header splitters."
          ]
        },
        examPoints: [
          "**C Token-Count Golden Rule**: Strings `\"...\"` = **1 token**; comments = **0 tokens** (but act as token separators!); `++`, `->`, `<<=`, `&&`, `==`, `!=`, `<=` = **1 token each**.",
          "**`a+++++b` Classic GATE Question**: Longest match produces `a`, `++`, `++`, `+`, `b` (5 tokens) — valid lexically, invalid semantically (cannot apply `++` to rvalue).",
          "**Comment Separator Trap**: `in/*comment*/t x;` is **3 tokens** (`in`, `t`, `x`), NOT `int x`! Comments act as whitespace.",
          "**Why Keywords Before `id`?**: Both match `if` with length 2; longest match ties, so **rule priority** selects whichever rule appears first.",
          "**Input Buffering Checks**: Without sentinel: 2 tests per char. With 2 `eof` sentinels (at `N` and `2N+1`): **1 test per char** in the normal path.",
          "**C++ `>>` Angle Bracket Trap**: Older C++98 required `vector<vector<int> >` because maximal munch lexed `>>` as the right-shift operator instead of two closing template brackets."
        ],
        relatedConceptIds: ["cmp-arch-phases", "cmp-syntax-topdown", "cmp-runtime-symtab"],
        quickRevision: [
          {
            id: "cmp-q-lex-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "C Token Counting",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many lexical tokens are present in the following C statement (after removing comments, standard ANSI C rules)?",
            codeSnippet: {
              language: "c",
              code: "printf(\"i = %d, &i = %x\", /* val */ i, &i);"
            },
            options: ["10", "11", "12", "14"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Counting carefully: printf(1), ((2), \"i = %d, &i = %x\"(3), ,(4), i(5), ,(6), &(7), i(8), )(9), ;(10). The block comment produces 0 tokens.",
              "Incorrect. 11 mistakenly counts the comment `/* val */` as a token.",
              "Incorrect. 12 double-counts items inside the string literal or splits `&i` wrong (note `&i` IS 2 tokens, already counted as 7 and 8).",
              "Incorrect. 14 splits tokens inside the double-quoted string literal, which must remain a single token."
            ],
            answer: "10",
            explanation: "Tokens: `printf`, `(`, `\"i = %d, &i = %x\"` (single string-literal token), `,`, `i`, `,`, `&`, `i`, `)`, `;`. Total = **10 tokens**."
          },
          {
            id: "cmp-q-lex-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Maximal Munch & Errors",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A standard C lexical analyzer scans `x = a+++++b;`. Under the maximal-munch (longest-match) rule, what happens during **lexical analysis**?",
            options: [
              "Lexical error because five consecutive `+` characters are illegal.",
              "Emits tokens `x`, `=`, `a`, `++`, `+`, `++`, `b`, `;` (8 tokens).",
              "Emits tokens `x`, `=`, `a`, `++`, `++`, `+`, `b`, `;` (8 tokens) with no lexical error.",
              "Emits tokens `x`, `=`, `a`, `+`, `+`, `+`, `+`, `+`, `b`, `;` (10 tokens)."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. The lexer accepts valid tokens greedily; it does not check lvalue semantics.",
              "Incorrect. After `a`, the next two chars form `++`, and maximal munch immediately matches the *next* two chars as `++` before seeing the final `+`.",
              "Correct. Maximal munch consumes `++`, then `++`, then `+` (8 tokens total). Compilation fails *later* during semantic analysis because `(a++)` is not a modifiable lvalue.",
              "Incorrect. Single `+` violates maximal munch when `++` is a valid longer token."
            ],
            answer: "Emits tokens `x`, `=`, `a`, `++`, `++`, `+`, `b`, `;` (8 tokens) with no lexical error.",
            explanation: "Greedy left-to-right longest match splits `+++++` into `++`, `++`, `+`. Because each is a valid C token, lexical analysis succeeds cleanly; the error (`lvalue required`) occurs later."
          },
          {
            id: "cmp-q-lex-3",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Lex/Flex Rule Priority",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a Flex specification, the engineer accidentally writes the identifier rule `[a-z]+` **above** the keyword rule `\"return\"`. What token is returned for the inputs `return` and `return1` (assuming `[a-z0-9]+`)?",
            options: [
              "`KW_RETURN` for `return`, and `ID` for `return1`",
              "`ID` for `return`, and `ID` for `return1`",
              "`KW_RETURN` for `return`, and `KW_RETURN` + `NUM(1)` for `return1`",
              "Flex refuses to compile because two rules overlap"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That happens only when `\"return\"` is listed *before* `[a-z0-9]+`.",
              "Correct. On `return`, both rules tie at length 6, so rule priority picks the first listed rule (`ID`). On `return1`, `[a-z0-9]+` matches length 7 (`ID`).",
              "Incorrect. Longest match rejects splitting `return1` into length 6 + length 1.",
              "Incorrect. Overlapping rules are legal and standard in Flex; conflicts are resolved via longest match and rule order."
            ],
            answer: "`ID` for `return`, and `ID` for `return1`",
            explanation: "Longest match ties on `return` (both match length 6), so Flex breaks ties using **rule order**—the rule declared earlier (`ID`) shadows `\"return\"`."
          },
          {
            id: "cmp-q-lex-4",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Input Buffering",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the primary purpose of placing `eof` **sentinels** at the ends of both halves in a compiler's two-buffer input scheme?",
            options: [
              "To allow nested comments to be recognized in a single DFA pass",
              "To reduce the per-character loop checks from two conditions (buffer-end and character check) to one",
              "To encrypt source code lines before handing them to the parser",
              "To eliminate the need for a `lexemeBegin` pointer completely"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Sentinels have nothing to do with regular-language expressiveness or nested comments.",
              "Correct. Only when `*forward == eof` does the scanner branch to determine whether Half 1 ended, Half 2 ended, or true EOF occurred—cutting normal-case tests in half.",
              "Incorrect. Input buffering is strictly an I/O and loop-efficiency mechanism.",
              "Incorrect. `lexemeBegin` is still required to delimit the start of the active lexeme and compute its text/length."
            ],
            answer: "To reduce the per-character loop checks from two conditions (buffer-end and character check) to one",
            explanation: "Sentinels collapse end-of-buffer detection into the ordinary character switch inside the scanner's inner loop, dramatically reducing branching overhead per character read."
          },
          {
            id: "cmp-q-lex-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Regular Languages Limits",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following tasks **cannot** be performed by a pure finite-automaton (DFA-based) lexical analyzer without auxiliary counters or parser help?",
            options: [
              "Recognizing C hexadecimal literals matching `0[xX][0-9a-fA-F]+`",
              "Skipping single-line `//` comments up to the newline character",
              "Validating arbitrarily deeply nested `/* outer /* inner */ outer */` block comments",
              "Distinguishing the `==` equality operator from the `=` assignment operator"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Hex literals form a simple regular language.",
              "Incorrect. `//[^\\n]*` is easily recognized by a 3-state DFA.",
              "Correct. Arbitrary nesting requires counting open vs close delimiters (equivalent to balanced parentheses, a non-regular CFL requiring unbounded memory/stack).",
              "Incorrect. Distinguishing `=` vs `==` requires only 1 character of lookahead inside a DFA."
            ],
            answer: "Validating arbitrarily deeply nested `/* outer /* inner */ outer */` block comments",
            explanation: "By the Pumping Lemma, a DFA with *k* states cannot track nesting depth exceeding *k*. Unbounded nested comments require a pushdown stack (CFG) or an explicit integer depth counter outside the pure regex engine."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 2: SYNTAX ANALYSIS & PARSING (3 concepts)
  // ============================================================================
  {
    id: "cmp-t-parse",
    title: "2. Top-Down, LL(1) & Bottom-Up LR Parsing",
    moduleId: "cmp-mod-parse",
    moduleTitle: "Module 2 · Syntax Analysis & Parsing",
    summary:
      "Core exam heartland of Compiler Design: CFG derivations and ambiguity, Left Recursion Elimination and Left Factoring, Recursive Descent, exact FIRST & FOLLOW computation, LL(1) parsing tables and conflicts, handle pruning, and the full LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) hierarchy with state counts and conflict rules.",
    concepts: [
      // ------------------------------------------------------------------------
      // 3. SYNTAX ANALYSIS, GRAMMAR TRANSFORMS & TOP-DOWN PARSING
      // ------------------------------------------------------------------------
      {
        id: "cmp-syntax-topdown",
        title: "Syntax Analysis, Grammar Transforms & Top-Down Parsing",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Syntax Analysis & Top-Down Parsing",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Ambiguity, dangling-else, left recursion elimination formula, left factoring" },
          { exam: "TRE", priority: "Moderate", note: "Top-down vs bottom-up, parse trees, recursive descent" },
          { exam: "SEBI", priority: "Low", note: "Conceptual role of parser and grammar rules" },
          { exam: "RBI", priority: "Low", note: "Basic terminology of syntax checking" }
        ],
        syllabusTags: [
          "Syntax Analysis",
          "Context-Free Grammar",
          "Ambiguity",
          "Top-Down Parsing",
          "Left Recursion Elimination",
          "Left Factoring",
          "Recursive Descent"
        ],
        definition:
          "**Syntax analysis (parsing)** checks whether a token stream belongs to the language generated by a **Context-Free Grammar (CFG)** `G = (V, T, P, S)` and constructs a **parse tree** (or AST). **Top-down parsing** builds that parse tree from the **root (start symbol `S`) down to the leaves (tokens)**, tracing a **Leftmost Derivation (LMD)** in preorder by repeatedly expanding the leftmost non-terminal.",
        whyItExists:
          "Raw human-readable CFGs are frequently **ambiguous** (two parse trees for one string, breaking operator precedence or `if-else` pairing), **left-recursive** (causing infinite recursion in top-down parsers), or share **common prefixes** (forcing expensive backtracking). Rewriting grammars systematically eliminates these blockers so fast, linear-time **predictive parsers** can parse code deterministically.",
        howItWorks:
          "1. **CFG Derivations, Parse Trees & Ambiguity**:\n   - **LMD (Leftmost Derivation)**: Always expand the *leftmost* non-terminal. **RMD (Rightmost Derivation)**: Always expand the *rightmost* non-terminal.\n   - A grammar is **ambiguous** if *at least one* string has **≥ 2 distinct parse trees** (equivalently, ≥ 2 distinct LMDs, OR ≥ 2 distinct RMDs).\n   - **Fixing Ambiguity**: Enforce **precedence** (lower precedence closer to root `E → E+T | T`, higher precedence deeper `T → T*F | F`) and **associativity** (left-recursive `E → E+T` ⇒ left-associative `((a+b)+c)`; right-recursive `E → T^E` ⇒ right-associative `(a^(b^c))`).\n   - **Dangling-Else Fix**: Ambiguous `S → if E then S | if E then S else S | other`. Standard disambiguation pairs `else` with the **nearest unmatched `if`** using `matched_stmt` vs `open_stmt` rules.\n   - *Note*: Some CFLs are **inherently ambiguous** (e.g., `{a^i b^j c^k | i=j or j=k}`): *no* unambiguous CFG exists for them!\n\n2. **Top-Down Parsing Taxonomy**:\n   - **With Backtracking**: Brute-force recursive descent tries each alternative and rewinds `input_ptr` on failure — worst-case **exponential O(c^n)** time and cannot handle left recursion.\n   - **Without Backtracking (Predictive)**: Uses `k` lookahead tokens (usually `k = 1`, **LL(1)**) to pick the unique production deterministically in **O(n)** time. Comes in two forms: **Recursive-Descent Predictive Parser** (one function per non-terminal) and **Non-Recursive Table-Driven LL(1) Parser** (explicit stack + table).\n\n3. **Eliminating Immediate Left Recursion (Exact Formula)**:\n   Given non-terminal `A` with left-recursive alternatives `α_i` and non-left-recursive alternatives `β_j` (no `β_j` starts with `A`):\n   - Original:  `A → A α₁ | A α₂ | ... | A α_m | β₁ | β₂ | ... | β_n`\n   - Transformed (same language `L(G)`, now **right-recursive**!):\n     `A  → β₁ A' | β₂ A' | ... | β_n A'`\n     `A' → α₁ A' | α₂ A' | ... | α_m A' | ε`\n   - *Classic Example*: `E → E + T | T` becomes `E → T E'`, `E' → + T E' | ε`.\n   - *Important Warning*: Eliminating left recursion fixes top-down looping, **but changes parse-tree shape from left-associative to right-associative**! SDT/semantic actions must carry an inherited accumulator to keep `-` and `/` left-associative.\n\n4. **Eliminating Indirect (Mutual) Left Recursion (Ordered Algorithm)**:\n   For ordered non-terminals `A₁, A₂, ..., A_k` (first eliminate ε-cycles and unit cycles if needed):\n   - For `i = 1` to `k`:\n     - For `j = 1` to `i - 1`: replace each `A_i → A_j γ` with `A_i → δ₁ γ | δ₂ γ | ...` (all current `A_j`-productions `δ_r`).\n     - Eliminate **immediate** left recursion among `A_i`'s productions.\n\n5. **Left Factoring (Fixing Common Prefixes)**:\n   When a non-terminal has alternatives sharing a longest non-empty common prefix `α`:\n   - Original:  `A → α β₁ | α β₂ | ... | α β_m | γ`\n   - Transformed:\n     `A  → α A' | γ`\n     `A' → β₁ | β₂ | ... | β_m`\n   - Repeat iteratively until no two alternatives of any non-terminal share a common prefix. Note: Left factoring *still* does not resolve ambiguity (e.g., dangling-else stays ambiguous even after factoring!).\n\n6. **Recursive Descent Parser Structure**:\n   Each non-terminal `A` becomes a procedure `A()` inspecting global `lookahead`. Terminals call `match(t)`, which advances `lookahead` or calls `error()`. If `A` has left recursion (`A()` immediately calls `A()` before consuming any token), the call stack overflows with **infinite recursion**!",
        keyDetails: [
          "**Ambiguity vs Non-Determinism**: Every ambiguous grammar is **neither LL(1) nor LR(k)** for any `k`. However, an *unambiguous* grammar can still fail LL(1) (e.g., left-recursive `E → E+T | T` is unambiguous yet NOT LL(1)!).",
          "**Associativity Trap**: Eliminating left recursion turns `E → E - T | T` into right-recursive `E' → - T E' | ε`. Naive evaluation would compute `10 - (3 - 2) = 9` instead of `(10 - 3) - 2 = 5` unless semantic actions accumulate left-to-right!",
          "**Dangling-Else After Left Factoring**: `S → i E t S S' | a`, `S' → e S | ε`. It is left-factored and unambiguous-looking? **NO!** It is **still ambiguous** (and NOT LL(1): `e ∈ FIRST(eS)` AND `e ∈ FOLLOW(S')`!).",
          "**Left Recursion with No `β` Rule**: `A → A a` generates the **empty language `∅`** (no derivation can ever terminate); skip/prune unproductive non-terminals.",
          "**Indirect Left Recursion Order Matters**: Substituting `S` into `A` exposes hidden recursion `A → A a d` even when neither `S` nor `A` had immediate left recursion (`S → Aa | b`, `A → Sd | c`).",
          "**Top-Down = LMD, Bottom-Up = Reverse RMD**: Never mix these up on exams! A predictive parser traces Leftmost Derivation top-to-bottom.",
          "**LL(1) Name Meaning**: First `L` = scan input **L**eft-to-right; second `L` = produce **L**eftmost derivation; `(1)` = **1** lookahead token."
        ],
        workedExample: {
          title: "Eliminating Indirect Left Recursion & Left Factoring Step by Step",
          scenario:
            "Part A — Indirect Left Recursion:\n  Grammar (order A1 = S, A2 = A):\n    S → A a | b\n    A → A c | S d | ε\n  Step i = 1 (S): no immediate left recursion.\n  Step i = 2 (A), j = 1 (substitute S into A → S d):\n    A → A c | A a d | b d | ε\n  Eliminate immediate left recursion on A  (α = {c, ad},  β = {bd, ε}):\n    A  → b d A' | A'          (since ε·A' = A')\n    A' → c A' | a d A' | ε\n  Final transformed grammar:\n    S  → A a | b\n    A  → b d A' | A'\n    A' → c A' | a d A' | ε\n\nPart B — Left Factoring:\n  Grammar:\n    S → i E t S | i E t S e S | a\n  Longest common prefix for first two rules: α = `i E t S`, β₁ = `ε`, β₂ = `e S`, γ = `a`.\n  Result:\n    S  → i E t S S' | a\n    S' → ε | e S",
          expectedOutcome:
            "Indirect left recursion through `S ↔ A` is completely removed (all recursion is now right-recursive on `A'`), and the common `i E t S` prefix is deferred into `S'`. Note that `S'` still exhibits an LL(1) conflict on lookahead `e` because the original dangling-else grammar is ambiguous."
        },
        visual: {
          title: "Ambiguous Dangling-Else: Two Distinct Parse Trees for `i E t i E t a e a`",
          caption:
            "The single token sequence `if E then if E then a else a` yields two parse trees depending on which `if` claims the `else`.",
          spec: {
            kind: "tree",
            viewBoxWidth: 640,
            viewBoxHeight: 260,
            nodes: [
              { id: "r1", x: 150, y: 28, label: "S (Tree 1)", sub: "else → inner if", highlight: "accent" },
              { id: "l1_1", x: 60, y: 92, label: "if E then" },
              { id: "l1_2", x: 205, y: 92, label: "S (nested)", highlight: "warn" },
              { id: "l1_3", x: 115, y: 162, label: "if E then a" },
              { id: "l1_4", x: 255, y: 162, label: "else a", highlight: "success" },

              { id: "r2", x: 475, y: 28, label: "S (Tree 2)", sub: "else → outer if", highlight: "accent" },
              { id: "l2_1", x: 375, y: 92, label: "if E then" },
              { id: "l2_2", x: 475, y: 92, label: "S (open)" },
              { id: "l2_3", x: 575, y: 92, label: "else a", highlight: "success" },
              { id: "l2_4", x: 475, y: 162, label: "if E then a", highlight: "warn" }
            ],
            edges: [
              { from: "r1", to: "l1_1" },
              { from: "r1", to: "l1_2", highlight: true },
              { from: "l1_2", to: "l1_3" },
              { from: "l1_2", to: "l1_4", highlight: true },
              { from: "r2", to: "l2_1" },
              { from: "r2", to: "l2_2" },
              { from: "r2", to: "l2_3", highlight: true },
              { from: "l2_2", to: "l2_4", highlight: true }
            ]
          },
          components: [
            { label: "Tree 1 (Standard Language Rule)", desc: "Binds `else a` to the closest preceding unmatched `if` — enforced in C, Java, Python-style grammars." },
            { label: "Tree 2 (Alternate Derivation)", desc: "Leaves the inner `if` unmatched and binds `else a` to the outer `if` — valid in the raw CFG." },
            { label: "Why It Matters", desc: "Different parse trees produce completely different runtime behavior when the outer condition is false!" }
          ],
          walkthroughSteps: [
            "Start with the ambiguous grammar `S → if E then S | if E then S else S | a`.",
            "Tree 1 expands root S using `if E then S`, pushing `else a` down into the inner nested S (standard convention).",
            "Tree 2 expands root S using `if E then S else S`, trapping the inner `if E then a` without an else.",
            "Because one string admits ≥ 2 parse trees, the grammar is ambiguous and cannot be parsed by any LL(k) or LR(k) parser until rewritten."
          ]
        },
        comparisonTable: {
          title: "Grammar Transformations & Top-Down Parsing Techniques",
          headers: ["Technique / Transform", "Problem Solved", "Preserves L(G)?", "Preserves Parse Tree?", "Still Fails On"],
          rows: [
            ["Immediate Left Rec. Elim.", "Infinite loop on `A → Aα | β`", "Yes (exact)", "No (left → right tree)", "Indirect left recursion, ambiguity"],
            ["Indirect Left Rec. Elim.", "Cycles `S ⇒+ Sα`", "Yes (exact)", "No", "Ambiguity, common prefixes"],
            ["Left Factoring", "Shared prefixes `A → αβ₁ | αβ₂`", "Yes (exact)", "No (introduces `A'`)", "Left recursion, ambiguity (e.g., dangling-else)"],
            ["Stratified Precedence Grammar", "Operator ambiguity `E → E+E | E*E`", "Yes (exact)", "Enforces intended tree", "Left recursion (must still fix for LL)"],
            ["Backtracking Recursive Descent", "Handles common prefixes", "Yes", "Yes", "Left recursion, exponential O(c^n) time"],
            ["Predictive Parser (LL(1))", "Eliminates backtracking (O(n))", "Yes", "Yes (for LL(1) CFG)", "Any left-rec, unfactored, or ambiguous CFG"]
          ]
        },
        examples: [
          {
            title: "Recursive Descent Predictive Parser in C (For `E → T E'`, `E' → + T E' | ε`, `T → id`)",
            description: "Each non-terminal maps 1-to-1 to a function; `match()` consumes the expected lookahead token.",
            language: "c",
            code: "#include <stdio.h>\n#include <stdlib.h>\n\nconst char *p = \"a+b+c$\";\n\nvoid match(char t) {\n    if (*p == t) p++;\n    else { printf(\"Syntax error near '%c'\\n\", *p); exit(1); }\n}\nvoid E(void); void E_prime(void); void T(void);\n\nvoid E(void)       { T(); E_prime(); }\nvoid E_prime(void) {\n    if (*p == '+') { match('+'); T(); E_prime(); }\n    /* else epsilon: follow(E') = {'$'} */\n}\nvoid T(void) {\n    if (*p >= 'a' && *p <= 'z') match(*p);\n    else { printf(\"Expected id near '%c'\\n\", *p); exit(1); }\n}\nint main(void) {\n    E();\n    if (*p == '$') printf(\"Accepted!\\n\");\n    else printf(\"Trailing input '%c'\\n\", *p);\n    return 0;\n}",
            output: "Accepted!"
          }
        ],
        prosCons: {
          advantages: [
            "Recursive descent parsers are clean, readable, easy to hand-write, and give superior diagnostic error messages.",
            "GCC, Clang, Go, and Python's modern parsers all use hand-written top-down approaches for flexibility.",
            "Left recursion elimination & factoring run algorithmically and preserve the generated language L(G)."
          ],
          disadvantages: [
            "Cannot directly accept left-recursive arithmetic grammars without rewriting (loses natural left-associativity).",
            "Rewritten grammars introduce extra helper non-terminals (`E'`, `T'`, `S'`) that complicate parse trees.",
            "Unambiguous CFGs exist that are NOT LL(k) for any fixed `k` (smaller power than LR)."
          ],
          useCases: [
            "Hand-written recursive-descent parsers for DSLs, JSON, config files, and production compilers.",
            "Table-driven LL(1) parsers generated from EBNF specs.",
            "Preprocessing grammars prior to FIRST/FOLLOW and predictive table construction."
          ]
        },
        examPoints: [
          "**Ambiguity Check Shortcut**: `S → SS | a` is ambiguous (`aaa` has 2 trees). Adding `| ε` makes it even more ambiguous. Any grammar with `A → A...A` is almost always ambiguous!",
          "**Immediate Left Recursion Formula**: `A → Aα | β` ⇒ `A → βA'`, `A' → αA' | ε`. Watch `β = ε`: `A → Aα | ε` becomes `A → A'`, `A' → αA' | ε` (do NOT drop `ε`!).",
          "**Left Factoring Does NOT Remove Ambiguity**: Factoring dangling-else still leaves an LL(1) conflict (and ambiguity) because the underlying language rule is unresolved.",
          "**No Left-Recursive Grammar is LL(1)**: If `A ⇒+ Aα`, a 1-token lookahead cannot predict how many times `A` recurses before hitting `β`!",
          "**Top-Down Derivation Order**: Top-down = **LMD** (Leftmost Derivation). Bottom-up = **reverse RMD** (Rightmost Derivation in reverse).",
          "**Every Regular Grammar** can be made right-linear (hence LL(1) after left factoring if deterministic), and every LL(1) grammar is **unambiguous**."
        ],
        relatedConceptIds: ["cmp-lexical", "cmp-first-follow-ll1", "cmp-bottomup-lr"],
        quickRevision: [
          {
            id: "cmp-q-td-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Left Recursion Elimination",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "After eliminating **immediate left recursion** from `A → A a | A b | c | ε`, what are the resulting productions for `A` and `A'`?",
            options: [
              "`A → c A' | A'`,  `A' → a A' | b A' | ε`",
              "`A → c A'`,  `A' → a A' | b A' | ε`",
              "`A → a A' | b A' | ε`,  `A' → c A'`",
              "`A → c A' | ε`,  `A' → a A' | b A'`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Here β₁ = c and β₂ = ε, so `A → c A' | ε A'` = `c A' | A'`. And α₁ = a, α₂ = b, giving `A' → a A' | b A' | ε`.",
              "Incorrect. Dropping β₂ = ε loses all strings made solely of `{a, b}*` (including `ε`, `a`, `ab`).",
              "Incorrect. α and β roles are swapped; `A'` would wrongly become left-free but `c` must appear at the *start*, not end.",
              "Incorrect. Without `ε` in `A'`, derivations can never terminate after applying `a` or `b`."
            ],
            answer: "`A → c A' | A'`,  `A' → a A' | b A' | ε`",
            explanation: "Formula: `A → β₁A' | β₂A'` with `β₁ = c, β₂ = ε` yields `A → cA' | A'`, and `A' → α₁A' | α₂A' | ε` yields `A' → aA' | bA' | ε`."
          },
          {
            id: "cmp-q-td-2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Indirect Left Recursion",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the grammar `S → A a | b`, `A → S d | c`. Does this grammar contain left recursion?",
            options: [
              "No, because no production starts with its own LHS symbol.",
              "Yes, indirect left recursion of length 2 (`S ⇒ A a ⇒ S d a`).",
              "No, because `b` and `c` are terminals.",
              "Only if `ε` is added to `S`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That checks only *immediate* left recursion (`A → Aα`).",
              "Correct. Substituting `A → Sd` into `S → Aa` produces `S ⇒ Aa ⇒ Sda`, a cycle of left derivation!",
              "Incorrect. Having terminating alternatives `b` and `c` makes the language non-empty, not recursion-free.",
              "Incorrect. Indirect recursion already exists without any ε-production."
            ],
            answer: "Yes, indirect left recursion of length 2 (`S ⇒ A a ⇒ S d a`).",
            explanation: "A grammar is left-recursive if **any** non-terminal `A` satisfies `A ⇒+ Aα` in 1 or more steps. Here `S ⇒ Aa ⇒ Sda` loops in 2 steps."
          },
          {
            id: "cmp-q-td-3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Ambiguity & LL(1)",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following statements about grammar ambiguity and top-down parsing is **TRUE**?",
            options: [
              "Left factoring always converts an ambiguous grammar into an unambiguous one.",
              "Every unambiguous CFG can be parsed by an LL(1) parser without modification.",
              "A grammar that is ambiguous can never be LL(k) or LR(k) for any k.",
              "Eliminating left recursion preserves the original parse-tree associativity automatically."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Left factoring dangling-else keeps both ambiguity and LL(1) conflicts intact.",
              "Incorrect. `E → E + T | T` is unambiguous but left-recursive, so it is NOT LL(1).",
              "Correct. Deterministic parsers (LL(k) and LR(k)) require a unique parse tree per input string; ambiguous grammars are strictly outside both families.",
              "Incorrect. It converts left-recursive (left-associative) trees into right-recursive (right-associative) shapes."
            ],
            answer: "A grammar that is ambiguous can never be LL(k) or LR(k) for any k.",
            explanation: "All LL(k) and LR(k) grammars are **strictly unambiguous**; ambiguity immediately disqualifies a grammar from every deterministic parser class."
          },
          {
            id: "cmp-q-td-4",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Recursive Descent Pitfall",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A student writes a recursive-descent parser directly for `E → E - T | T`. On valid input `9-4`, what happens immediately at runtime?",
            options: [
              "Prints `5` correctly.",
              "Prints `13` due to right-associativity.",
              "Crashes with Stack Overflow (infinite recursion) without consuming any token.",
              "Reports a lexical error on `-`."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `E()` calls `E()` before ever touching `match('-')`.",
              "Incorrect. Right-associativity only appears *after* left recursion elimination.",
              "Correct. Function `E()` immediately invokes `E()` as its first statement without advancing `lookahead`, exhausting the call stack.",
              "Incorrect. `-` is a valid token and is never even reached."
            ],
            answer: "Crashes with Stack Overflow (infinite recursion) without consuming any token.",
            explanation: "Direct left recursion `E → E - T` translates to `void E() { E(); match('-'); T(); }`, causing unbounded self-calls on the same input position."
          },
          {
            id: "cmp-q-td-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Left Factoring",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Fully left-factor the grammar `S → a b c | a b d | a e | f`. Which is the exact result?",
            options: [
              "`S → a S' | f`, `S' → b c | b d | e` (still needs one more step on `S'`)",
              "`S → a b S' | a e | f`, `S' → c | d`",
              "`S → a S' | f`, `S' → b S'' | e`, `S'' → c | d` (fully factored)",
              "Left factoring cannot be applied because `f` has no common prefix."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Factoring only prefix `a` leaves `S' → bc | bd | e`, which still shares prefix `b` and needs a second factoring step.",
              "Incorrect. Factoring `ab` leaves `abS'` and `ae` still sharing prefix `a`!",
              "Correct in fully factored form—we factor longest common prefix `ab` (or `a`), giving `S → a S' | f`, `S' → b S'' | e`, `S'' → c | d` so no two alternatives share any prefix.",
              "Incorrect. Left factoring only groups alternatives that share a prefix, leaving unrelated rule `f` untouched."
            ],
            answer: "`S → a S' | f`, `S' → b S'' | e`, `S'' → c | d` (fully factored)",
            explanation: "Factoring `a` gives `S → aS' | f` with `S' → bc | bd | e`; factoring `b` inside `S'` gives `S' → bS'' | e` with `S'' → c | d`. Note how option C achieves full left-factoring with zero shared prefixes."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 4. FIRST, FOLLOW & LL(1) PARSING TABLES
      // ------------------------------------------------------------------------
      {
        id: "cmp-first-follow-ll1",
        title: "FIRST, FOLLOW & LL(1) Parsing Tables",
        difficulty: "Advanced",
        estimatedReadMins: 16,
        subtopic: "FIRST, FOLLOW & LL(1)",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Guaranteed frequent questions: exact FIRST/FOLLOW sets, LL(1) condition, cell conflicts" },
          { exam: "TRE", priority: "Moderate", note: "Definition of FIRST/FOLLOW, predictive parsing table" },
          { exam: "SEBI", priority: "Low", note: "Conceptual idea of deterministic LL(1) parsing" },
          { exam: "RBI", priority: "Low", note: "Rare; focus on high-level definition" }
        ],
        syllabusTags: [
          "FIRST and FOLLOW",
          "LL(1) Parsing Table",
          "Predictive Parsing",
          "LL(1) Conflict Detection",
          "Epsilon Productions"
        ],
        definition:
          "For any grammar symbol string `α`, **`FIRST(α)`** is the set of terminals that can appear as the **first symbol** of any string derived from `α` (including `ε` if `α ⇒* ε`). For any non-terminal `A`, **`FOLLOW(A)`** is the set of terminals (including end-marker **`$`**) that can appear **immediately to the right** of `A` in some sentential form derived from `S`. Together, they construct the deterministic **LL(1) predictive parsing table `M[A, a]`**.",
        whyItExists:
          "A top-down parser with 1 lookahead token `a` sitting at non-terminal `A` must decide *without guessing* which production `A → α` to apply. `FIRST(α)` tells it which starting tokens match `α` directly; when `α` can vanish (`α ⇒* ε`), `FOLLOW(A)` tells it which upcoming tokens after `A` justify erasing `A` via `ε`.",
        howItWorks:
          "1. **Exact `FIRST(X)` Rules (Iterate until no set changes)**:\n   - If `X` is a **terminal**: `FIRST(X) = { X }`.\n   - If `X → ε` is a production: add `ε` to `FIRST(X)`.\n   - If `X → Y₁ Y₂ ... Y_k`:\n     - Add `FIRST(Y₁) − {ε}` to `FIRST(X)`.\n     - If `ε ∈ FIRST(Y₁)`, add `FIRST(Y₂) − {ε}` to `FIRST(X)`.\n     - Continue while all preceding `Y_i` contain `ε`.\n     - Add `ε` to `FIRST(X)` **only if** `ε ∈ FIRST(Y_i)` for **ALL** `i = 1..k`.\n   - *Note*: **`ε` CAN appear in `FIRST(X)`**, never in `FOLLOW(X)`!\n\n2. **Exact `FOLLOW(A)` Rules (Iterate until no set changes)**:\n   - Place end-marker **`$`** into **`FOLLOW(S)`** (start symbol `S`).\n   - For every production `B → α A β` (where `β` is non-empty):\n     - Add **`FIRST(β) − {ε}`** to `FOLLOW(A)`. *(Never add `ε` to FOLLOW!)*\n     - If `ε ∈ FIRST(β)` (i.e., `β ⇒* ε`), add **`FOLLOW(B)`** to `FOLLOW(A)`.\n   - For every production `B → α A` (nothing after `A`):\n     - Add **`FOLLOW(B)`** to `FOLLOW(A)`.\n   - *GATE Trap*: For `B → α A β γ`, `β` might be nullable while `γ` is not — always compute `FIRST(βγ)` as a *whole string*, NOT just `FIRST(β)`!\n\n3. **LL(1) Parsing Table Construction `M[A, a]`**:\n   For every production `A → α` in the grammar:\n   - **Rule 1**: For each terminal `a ∈ FIRST(α)` (excluding `ε`), insert `A → α` into cell **`M[A, a]`**.\n   - **Rule 2**: If **`ε ∈ FIRST(α)`**, then for each terminal `b ∈ FOLLOW(A)` (which **may include `$`**!), insert `A → α` into cell **`M[A, b]`**.\n   - All empty cells represent **syntax errors**.\n\n4. **Exact Necessary & Sufficient LL(1) Theorem**:\n   A grammar `G` is **LL(1)** *if and only if* for every non-terminal `A` and every distinct pair of alternatives `A → α | β`:\n   1. `FIRST(α) ∩ FIRST(β) = ∅` (no two rules start with the same terminal, and **at most one** derives `ε`).\n   2. If `α ⇒* ε`, then **`FIRST(β) ∩ FOLLOW(A) = ∅`** (and symmetrically if `β ⇒* ε`, `FIRST(α) ∩ FOLLOW(A) = ∅`).\n   Equivalently: **every cell `M[A, a]` contains AT MOST 1 production** (zero duplicate entries / conflicts!).\n\n5. **Non-Recursive Predictive Parser Stack Execution**:\n   Initialize stack with `[$ , S]` (top = `S`), pointer `ip` at start of input terminated by `$`. Repeat:\n   - Let `X = top(stack)`, `a = *ip`.\n   - If `X == a == '$'`: **ACCEPT**!\n   - If `X == a` (terminal): **pop `X`**, advance `ip`.\n   - If `X` is a non-terminal and `M[X, a] = X → Y₁ Y₂ ... Y_k`: **pop `X`**, push symbols in **REVERSE order** `Y_k, ..., Y₂, Y₁` (so `Y₁` is on top! For `X → ε`, just pop `X`).\n   - Otherwise: **ERROR**.\n   - *Complexity*: **O(n)** time (each push/pop matches 1 derivation step, bounded linearly by input size for LL(1) grammars!).",
        keyDetails: [
          "**`ε` Rule**: `ε` **CAN** be in `FIRST`, **`ε` NEVER** belongs to `FOLLOW`! **`$`** **CAN** be in `FOLLOW`, **`$`** is never in `FIRST` (unless explicitly a grammar terminal).",
          "**Most Missed FOLLOW Step**: You **must** iterate FOLLOW rules until a fixed point—if `FOLLOW(A)` borrows from `FOLLOW(B)` and `FOLLOW(B)` gains a terminal on pass 2, `FOLLOW(A)` must be updated too!",
          "**Start Symbol Trap**: Always put `$` in `FOLLOW(S)` FIRST, even if `S` never appears on any RHS (and never forget `S` appearing on an RHS also propagates tokens into `FOLLOW(S)`!).",
          "**Duplicate `ε` Rule**: If `A → B` and `A → C` where both `B ⇒* ε` and `C ⇒* ε`, then `FOLLOW(A)` gets both productions in the same table cell → **NOT LL(1)** (even if `FIRST(B)−{ε}` and `FIRST(C)−{ε}` are disjoint!).",
          "**Push in Reverse Order**: When expanding `E → T E'`, push `E'` first, then `T` on top so `T` is matched before `E'`.",
          "**Grammar Power**: `LL(1) ⊂ LL(2) ⊂ ... ⊂ DCFG ⊂ CFG`, and **`LL(1) ⊂ CLR(1)`** (every LL(1) grammar is automatically LR(1), whereas `LL(1)` and `SLR(1)` are incomparable—for example `S → AaAb | BbBa, A → ε, B → ε` is LL(1) yet fails SLR(1)!)."
        ],
        workedExample: {
          title: "Complete FIRST, FOLLOW & Stack Trace on Classic Expression Grammar",
          scenario:
            "Grammar (left recursion already eliminated):\n  E  → T E'\n  E' → + T E' | ε\n  T  → F T'\n  T' → * F T' | ε\n  F  → ( E ) | id\n\nStep 1 — FIRST Sets:\n  FIRST(F)  = { '(', id }\n  FIRST(T') = { '*', ε }\n  FIRST(T)  = FIRST(F) = { '(', id }\n  FIRST(E') = { '+', ε }\n  FIRST(E)  = FIRST(T) = { '(', id }\n\nStep 2 — FOLLOW Sets:\n  FOLLOW(E)  = { '$', ')' }        // '$' start; ')' from F → (E)\n  FOLLOW(E') = FOLLOW(E) = { '$', ')' }\n  FOLLOW(T)  = (FIRST(E')−{ε}) ∪ FOLLOW(E) = { '+', '$', ')' }\n  FOLLOW(T') = FOLLOW(T) = { '+', '$', ')' }\n  FOLLOW(F)  = (FIRST(T')−{ε}) ∪ FOLLOW(T) = { '*', '+', '$', ')' }\n\nStep 3 — Stack Trace for `id + id * id $` (top on right):\n  Stack          Input            Action\n  $ E            id+id*id$        M[E,id]  = E → TE'\n  $ E' T         id+id*id$        M[T,id]  = T → FT'\n  $ E' T' F      id+id*id$        M[F,id]  = F → id\n  $ E' T' id     id+id*id$        match id\n  $ E' T'        +id*id$          M[T',+]  = T' → ε   (uses '+' ∈ FOLLOW(T'))\n  $ E'           +id*id$          M[E',+]  = E' → +TE'\n  $ E' T +       +id*id$          match +\n  ...            ...              (matches id, *, id)\n  $ E' T'        $                M[T',$]  = T' → ε\n  $ E'           $                M[E',$]  = E' → ε\n  $              $                ACCEPT!",
          expectedOutcome:
            "Every cell in the 5×6 LL(1) parsing table holds at most 1 production (zero conflicts), so the grammar is strictly LL(1) and parses `id + id * id` in linear time with zero backtracking."
        },
        visual: {
          title: "LL(1) Parsing Table for Expression Grammar (Zero Conflicts)",
          caption:
            "Each non-empty cell gives the unique rule for (non-terminal, lookahead). Highlighted green cells show ε-reductions placed using FOLLOW sets.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["E", "E'", "T", "T'", "F"],
            colHeaders: ["id", "+", "*", "(", ")", "$"],
            cells: [
              [
                { value: "E→TE'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" },
                { value: "E→TE'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" }
              ],
              [
                { value: "—", highlight: "dim" },
                { value: "E'→+TE'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" },
                { value: "E'→ε", highlight: "success" },
                { value: "E'→ε", highlight: "success" }
              ],
              [
                { value: "T→FT'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" },
                { value: "T→FT'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" }
              ],
              [
                { value: "—", highlight: "dim" },
                { value: "T'→ε", highlight: "success" },
                { value: "T'→*FT'", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "T'→ε", highlight: "success" },
                { value: "T'→ε", highlight: "success" }
              ],
              [
                { value: "F→id", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" },
                { value: "F→(E)", highlight: "accent" },
                { value: "—", highlight: "dim" },
                { value: "—", highlight: "dim" }
              ]
            ],
            footnote: "Accent = placed via FIRST(α)  |  Success = ε-rule placed via FOLLOW(A)  |  Dim '—' = syntax error"
          },
          components: [
            { label: "Row `T'`, Col `+` (`T' → ε`)", desc: "Since `ε ∈ FIRST(T'→ε)` and `+ ∈ FOLLOW(T')`, `T' → ε` lands here—giving `*` higher precedence than `+` automatically!" },
            { label: "Row `E'`, Cols `)` and `$`", desc: "Because `FOLLOW(E') = { ')', '$' }`, `E' → ε` fires only when an enclosing `)` or end-of-input `$` arrives." },
            { label: "Blank `—` Cells", desc: "Represent impossible (stack-top, lookahead) pairs that immediately trigger syntax error reporting/recovery." }
          ],
          walkthroughSteps: [
            "Process `E → TE'`: `FIRST(TE') = { '(', id }`, filling cells `M[E, id]` and `M[E, '(']`.",
            "Process `E' → +TE'`: fills `M[E', '+']`; process `E' → ε`: uses `FOLLOW(E') = { ')', '$' }` to fill `M[E', ')']` and `M[E', '$']`.",
            "Process `T' → *FT'` at `M[T', '*']` and `T' → ε` at `FOLLOW(T') = { '+', ')', '$' }`.",
            "Notice zero cell holds 2 rules → the grammar is LL(1)!"
          ]
        },
        comparisonTable: {
          title: "LL(1) Conflict Scenarios (Instant Diagnosis Checklist)",
          headers: ["Example Grammar", "Conflicting Cell", "Violated LL(1) Rule", "Fix?"],
          rows: [
            ["`E → E+T | T`", "`M[E, id]` & `M[E, '(']`", "`FIRST(E+T) ∩ FIRST(T) ≠ ∅` (left recursion)", "Eliminate left recursion"],
            ["`A → a b | a c`", "`M[A, a]`", "`FIRST(ab) ∩ FIRST(ac) = {a}` (common prefix)", "Left factor out `a`"],
            ["`S → iEtSS' | a; S' → eS | ε`", "`M[S', e]`", "`FIRST(eS) ∩ FOLLOW(S') = {e}` (dangling-else)", "Rewrite grammar (matched/open stmt)"],
            ["`A → B | C; B → ε; C → ε`", "`M[A, b]` for all `b ∈ FOLLOW(A)`", "Two nullable alternatives share `FOLLOW(A)`", "Merge/redesign grammar"],
            ["`S → a S b | ε`", "None (`M[S,a]`, `M[S,b]`, `M[S,$]`)", "Disjoint (`{a}` vs `{b, $}`)", "Already LL(1)!"]
          ]
        },
        examples: [
          {
            title: "Python Table-Driven LL(1) Predictive Parser Engine",
            description: "Generic non-recursive driver consuming any precomputed LL(1) table dictionary.",
            language: "python",
            code: "table = {\n    ('E', 'id'): ['T', \"E'\"],  ('E', '('): ['T', \"E'\"],\n    (\"E'\", '+'): ['+', 'T', \"E'\"], (\"E'\", ')'): [], (\"E'\", '$'): [],\n    ('T', 'id'): ['F', \"T'\"],  ('T', '('): ['F', \"T'\"],\n    (\"T'\", '+'): [], (\"T'\", '*'): ['*', 'F', \"T'\"], (\"T'\", ')'): [], (\"T'\", '$'): [],\n    ('F', 'id'): ['id'], ('F', '('): ['(', 'E', ')'],\n}\n\ndef parse_ll1(tokens):\n    tokens = tokens + ['$']\n    stack, ip, steps = ['$', 'E'], 0, 0\n    while stack:\n        top, look = stack[-1], tokens[ip]\n        steps += 1\n        if top == look == '$':\n            return f'ACCEPTED in {steps} steps'\n        if top == look:\n            stack.pop(); ip += 1\n        elif (top, look) in table:\n            stack.pop()\n            for sym in reversed(table[(top, look)]):  # reverse push!\n                stack.append(sym)\n        else:\n            return f'ERROR at token {look}, expected {top}'\n\nprint(parse_ll1(['id', '+', 'id', '*', 'id']))\nprint(parse_ll1(['id', '+', '*', 'id']))",
            output: "ACCEPTED in 17 steps\nERROR at token *, expected T"
          }
        ],
        prosCons: {
          advantages: [
            "Guaranteed O(n) linear parse time with zero backtracking.",
            "Compact table size: `|N| × (|T| + 1)` entries, trivially small for real languages.",
            "Simple error detection—the exact missing terminal or unexpected lookahead is visible immediately."
          ],
          disadvantages: [
            "Cannot parse left-recursive, ambiguous, or unfactored grammars.",
            "Strictly weaker than LR(1): many natural unambiguous constructs (like C's postfix/assignment grammar) are not LL(1).",
            "Requiring `FOLLOW` on nullable rules can still miss subtle lookahead distinctions fixed by LR(1)."
          ],
          useCases: [
            "ANTLR-style LL(*)/ALL(*) parser generators and academic compilers.",
            "Validating LL(1) feasibility quickly in compiler design exams and lab assignments.",
            "Writing fast, small predictive parsers for SQL subsets and config expressions."
          ]
        },
        examPoints: [
          "**Classic GATE Trap (`S → AaAb | BbBa`, `A → ε`, `B → ε`)**: `FIRST(AaAb) = {a}`, `FIRST(BbBa) = {b}` → **DISJOINT**! Neither derives `ε` as a whole → IT **IS LL(1)**! (Wait: check **SLR(1)** on this same grammar — `FOLLOW(A) = {a, b}`, `FOLLOW(B) = {a, b}` → **RR conflict** in SLR(1)! So it IS **LL(1)** and **NOT SLR(1)**!)",
          "**Check Nullable `FIRST` Carefully**: In `S → A B c`, `A → a | ε`, `B → b | ε`, `FIRST(S) = {a, b, c}` (NOT `{a, ε}` — `c` blocks `ε` from entering `FIRST(S)`!).",
          "**`FOLLOW` Never Contains `ε`**: If your computed `FOLLOW` set contains `ε`, you made a mistake—strip `ε` from `FIRST(β)` before adding to `FOLLOW(A)`.",
          "**Dangling-Else Table Conflict**: For `S → iEtSS' | a`, `S' → eS | ε`, `FOLLOW(S') = {e, $}` because `S` can end in `S'`, so `e` enters `FOLLOW(S')` via `S' → eS` inside `S`. Both `S' → eS` and `S' → ε` land in `M[S', e]`!",
          "**LL(1) Cell Count**: For `N` non-terminals and `T` terminals (excluding `$`), table dimensions are `N × (T + 1)`.",
          "**LL(1) ⊄ SLR(1) & SLR(1) ⊄ LL(1)**: Both are strictly inside **CLR(1)** (`LL(1) ⊂ LR(1)`), while LL(1) and SLR(1) are **incomparable** (overlap, neither contains the other)!"
        ],
        relatedConceptIds: ["cmp-syntax-topdown", "cmp-bottomup-lr", "cmp-sdt"],
        quickRevision: [
          {
            id: "cmp-q-ll-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "FIRST & FOLLOW",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For the grammar `S → A B C`, `A → a | ε`, `B → b | ε`, `C → c | d`, what are `FIRST(S)` and `FOLLOW(A)`?",
            options: [
              "`FIRST(S) = {a, b, c, d}`,  `FOLLOW(A) = {b, c, d}`",
              "`FIRST(S) = {a, b, ε}`,  `FOLLOW(A) = {b, ε}`",
              "`FIRST(S) = {a, b, c, d, ε}`,  `FOLLOW(A) = {b, c, d, $}`",
              "`FIRST(S) = {a}`,  `FOLLOW(A) = {b}`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `A` and `B` can vanish (contributing `a`, `b`), and `C` is non-nullable (contributing `c, d` and blocking `ε`). `FOLLOW(A) = FIRST(BC) = {b, c, d}` (since `B ⇒* ε`, `FIRST(C)` joins too, and `C` blocks `$`).",
              "Incorrect. `ε` can NEVER appear in `FOLLOW`, and `C` is non-nullable so `ε ∉ FIRST(S)`.",
              "Incorrect. Neither `ε ∈ FIRST(S)` nor `$ ∈ FOLLOW(A)` holds because `C` never derives `ε`.",
              "Incorrect. Ignores the ε-productions of `A` and `B`."
            ],
            answer: "`FIRST(S) = {a, b, c, d}`,  `FOLLOW(A) = {b, c, d}`",
            explanation: "`FIRST(ABC)`: take `a`, since `A⇒ε` add `b`, since `B⇒ε` add `c, d`. `C` cannot vanish, so `ε` is NOT added. `FOLLOW(A) = FIRST(BC) = {b} ∪ {c, d} = {b, c, d}`."
          },
          {
            id: "cmp-q-ll-2",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "LL(1) vs SLR(1) Famous Grammar",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the grammar `S → A a A b | B b B a`, `A → ε`, `B → ε`. Which of the following is **TRUE**?",
            options: [
              "Neither LL(1) nor SLR(1)",
              "SLR(1) but NOT LL(1)",
              "LL(1) AND LR(1), but NOT SLR(1)",
              "Both LL(1) and SLR(1)"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. For LL(1), `FIRST(AaAb) = {a}` and `FIRST(BbBa) = {b}` are disjoint, and neither RHS derives `ε`, so it IS LL(1)!",
              "Incorrect. It IS LL(1) and is NOT SLR(1).",
              "Correct. Classic Dragon Book example! `M[S,a] = {S→AaAb}`, `M[S,b] = {S→BbBa}`, `M[A,a]=M[A,b]={A→ε}`, `M[B,a]=M[B,b]={B→ε}` → LL(1) (hence LR(1)). Yet in SLR(1), initial state has `[A→•, {a,b}]` and `[B→•, {a,b}]` → RR conflict on both `a` and `b`!",
              "Incorrect. In state I0, `FOLLOW(A) = {a,b}` and `FOLLOW(B) = {a,b}` collide for `A → ε` vs `B → ε`, breaking SLR(1)."
            ],
            answer: "LL(1) AND LR(1), but NOT SLR(1)",
            explanation: "Top-down knows immediately from `a` vs `b` whether `S` chose `AaAb` or `BbBa`. Bottom-up state `I0` must reduce `A → ε` or `B → ε` *before* knowing the branch, and `FOLLOW(A) ∩ FOLLOW(B) = {a, b}` creates an SLR(1) RR conflict."
          },
          {
            id: "cmp-q-ll-3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "LL(1) Table Entry Rules",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the LL(1) parsing table construction algorithm, for a production `A → α` where `ε ∈ FIRST(α)`, where is `A → α` entered?",
            options: [
              "In `M[A, b]` for every `b ∈ FIRST(α)` including `ε`",
              "In `M[A, b]` for every `b ∈ FOLLOW(A)` (and in `M[A, a]` for `a ∈ FIRST(α) − {ε}`)",
              "Only in `M[A, $]`",
              "In `M[A, b]` for every terminal `b` in the grammar"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `ε` is never a column header in an LL(1) parsing table.",
              "Correct. Rule 1 adds `FIRST(α) − {ε}` terminals; Rule 2 fires when `ε ∈ FIRST(α)`, placing `A → α` in `M[A, b]` for every `b ∈ FOLLOW(A)` (which may include `$`).",
              "Incorrect. `FOLLOW(A)` often contains terminals like `)`, `+`, or `;` in addition to or instead of `$`.",
              "Incorrect. Entering on unrelated terminals would destroy predictive determinism."
            ],
            answer: "In `M[A, b]` for every `b ∈ FOLLOW(A)` (and in `M[A, a]` for `a ∈ FIRST(α) − {ε}`)",
            explanation: "When `α` can derive `ε`, `A` can disappear right before any terminal in `FOLLOW(A)`, so the parser must select `A → α` on all `b ∈ FOLLOW(A)` in addition to `FIRST(α) − {ε}`."
          },
          {
            id: "cmp-q-ll-4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Dangling-Else LL(1) Conflict",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In the left-factored dangling-else grammar `S → i E t S S' | a`, `S' → e S | ε`, `E → b`, which exact LL(1) table cell contains **two productions**?",
            options: [
              "`M[S, i]`",
              "`M[S', $]`",
              "`M[S', e]`",
              "`M[E, b]`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Only `S → iEtSS'` starts with `i`.",
              "Incorrect. Only `S' → ε` goes into `M[S', $]`.",
              "Correct. `e ∈ FIRST(eS)` puts `S' → eS` in `M[S', e]`. From `S → iEtSS'`, `e ∈ FIRST(S')` enters `FOLLOW(S)`, and since `S'` is at the end of `S`, `FOLLOW(S) ⊆ FOLLOW(S')`, putting `e ∈ FOLLOW(S')` and hence `S' → ε` in `M[S', e]` too!",
              "Incorrect. Only `E → b` exists for `E`."
            ],
            answer: "`M[S', e]`",
            explanation: "From `S → i E t S S'`, `FIRST(S') − {ε} = {e} ⊆ FOLLOW(S)`. Since `S'` is at the end of `S`, `FOLLOW(S) ⊆ FOLLOW(S')`, so `e ∈ FOLLOW(S')`. Therefore `M[S', e]` holds **both** `S' → eS` and `S' → ε`."
          },
          {
            id: "cmp-q-ll-5",
            type: "Code-Tracing",
            difficulty: "Beginner",
            subtopic: "Predictive Stack Parser",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "When a table-driven LL(1) parser matches rule `M[F, '('] = F → ( E )` with stack `[$, E', T', F]` (top = `F`), what is the new stack immediately after applying the production?",
            options: [
              "`[$, E', T', (, E, )]` (top = `)`)",
              "`[$, E', T', ), E, (]` (top = `(`)",
              "`[$, E', T', F, ), E, (]` (top = `(`)",
              "`[$, E', T', E, )]` (top = `)`)"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Pushing left-to-right puts `)` on top, so it would fail to match the incoming `(` token.",
              "Correct. Pop `F`, then push RHS symbols in **reverse** order: `)` first, then `E`, then `(` on top.",
              "Incorrect. You must *pop* `F` before pushing its replacement RHS.",
              "Incorrect. `(` must still be pushed onto the stack so the next iteration matches and consumes it (unless optimized away)."
            ],
            answer: "`[$, E', T', ), E, (]` (top = `(`)",
            explanation: "Because a stack is LIFO, pushing the RHS `Y₁ Y₂ ... Y_k` in **reverse order** puts `Y₁ = '('` on top so the parser matches tokens strictly left-to-right."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 5. BOTTOM-UP SHIFT-REDUCE & LR(0)/SLR(1)/CLR(1)/LALR(1) PARSING
      // ------------------------------------------------------------------------
      {
        id: "cmp-bottomup-lr",
        title: "Bottom-Up Shift-Reduce & LR(0)/SLR(1)/CLR(1)/LALR(1) Parsing",
        difficulty: "Advanced",
        estimatedReadMins: 18,
        subtopic: "Bottom-Up & LR Parsing",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Power hierarchy, SR/RR conflict rules, LR(0)/CLR/LALR state counts, handles" },
          { exam: "TRE", priority: "Moderate", note: "Shift-reduce actions, LR parser comparison" },
          { exam: "SEBI", priority: "Low", note: "Conceptual bottom-up vs top-down difference" },
          { exam: "RBI", priority: "Low", note: "Rare; overview only" }
        ],
        syllabusTags: [
          "Bottom-Up Parsing",
          "Shift-Reduce Parsing",
          "Handles & Viable Prefixes",
          "LR(0)",
          "SLR(1)",
          "CLR(1)",
          "LALR(1)",
          "SR & RR Conflicts"
        ],
        definition:
          "**Bottom-up parsing** constructs the parse tree from the **leaves (input tokens) up to the root (start symbol `S`)**, tracing a **Rightmost Derivation in reverse** by repeatedly locating a **handle** on top of the stack and reducing it to its LHS non-terminal. **LR(k)** parsers (**L**eft-to-right scan, **R**ightmost derivation in reverse, **`k`** lookahead tokens) are the most powerful practical deterministic parsers, forming the strict hierarchy **`LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) ⊂ DCFG ⊂ CFG`**.",
        whyItExists:
          "Unlike LL(1), LR parsers natively handle **left recursion** (preserving natural left-associativity for `-`, `/`, `+`), recognize a strictly **larger class of programming-language grammars** without awkward refactoring, and guarantee **O(n) linear-time parsing** with the **earliest possible error detection** (viable-prefix property: the parser never shifts a token that cannot extend into a valid program).",
        howItWorks:
          "1. **Shift-Reduce Operations, Handles & Viable Prefixes**:\n   - **4 Actions**: `Shift` (push next input token onto stack), `Reduce A → β` (pop `|β|` symbols, push `A`), `Accept` (`$ S` with lookahead `$`), `Error`.\n   - **Handle**: A substring `β` of a right-sentential form `α β w` (where `w ∈ T*` is pure terminals!) matching `A → β`, such that reducing `β` back to `A` reverses one step of the **RMD**. *(Handle pruning = repeatedly replacing the handle!)*\n   - **Viable Prefix**: Any prefix of a right-sentential form that does **not** extend past the **right end** of its rightmost handle (i.e., valid stack contents at any point in an LR parse). *Theorem*: The set of viable prefixes of a CFG is always a **Regular Language** (recognized by the LR(0) DFA!).\n\n2. **Augmented Grammar & LR(0) Items**:\n   - Augment `G` with a fresh start rule `S' → S` (defines the unique `Accept` item `S' → S•`).\n   - **LR(0) Item**: A production with a dot `•` showing progress (`A → α • β`).\n   - **`closure(I)`**: If `[A → α • B β] ∈ I`, add `[B → • γ]` for every production of `B` until fixed point.\n   - **`goto(I, X)`**: Move dot past `X` for every `[A → α • X β] ∈ I`, then take `closure(...)`.\n   - *Note*: Kernel items include `S' → •S` and any item whose dot is NOT at the left end; non-kernel items have `•` at the very start (`B → •γ`).\n\n3. **The 4 LR Parser Families — Exact Reduce Conditions & Power**:\n   For a completed item `A → α•` inside state `I_i`:\n   - **LR(0)**: Places `reduce A → α` in **ALL terminal columns** (including `$`) of row `i` — *zero lookahead*!\n     - *Conflict*: Any shift + reduce in same state = **SR**; any two reduces in same state = **RR**. *(Even a single shift item + reduce item in one state kills LR(0)!)*\n   - **SLR(1) (Simple LR)**: Places `reduce A → α` **ONLY in columns `a ∈ FOLLOW(A)`**.\n     - Still uses the **same LR(0) states** (compact!). Cuts many false conflicts, *but* `FOLLOW(A)` is global (ignores *which* state reached `A`), causing false SR/RR conflicts (e.g., `S → L=R | R; L → *R | id; R → L` fails SLR(1) on `=`!).\n   - **CLR(1) / Canonical LR(1)**: Items are pairs **`[A → α • β, a]`** where `a` is an exact per-item lookahead terminal (`a ∈ FIRST(β c)` inherited during `closure([B → α•Aβ, c])`).\n     - Places `reduce A → α` **ONLY in column `a`**. Maximum deterministic power among 1-lookahead LR parsers, *but* **huge state count** (often 10× larger than SLR for real languages like C!).\n   - **LALR(1) (Look-Ahead LR — used by Yacc / Bison)**: Takes the CLR(1) automaton and **merges states having identical LR(0) cores** (same dotted productions, unioning their lookahead sets).\n     - **Same state count as LR(0)/SLR(1)**, yet nearly as powerful as CLR(1)!\n\n4. **CRITICAL GATE THEOREM — Merging CLR(1) → LALR(1) Conflicts**:\n   - **Can merging create a NEW SR (Shift-Reduce) conflict? NEVER!** (Proof: if merged state has shift on `t` and reduce `[A→α•, t]`, one of the original CLR states already had `[A→α•, t]` AND the same core item `[B→γ•tδ, u]`, so that CLR state already had an SR conflict!)\n   - **Can merging create a NEW RR (Reduce-Reduce) conflict? YES!** (Proof: state 1 has `[A→d•, a]`, `[B→d•, c]`; state 2 has `[A→d•, c]`, `[B→d•, a]`. Both CLR states are conflict-free, yet merging yields `[A→d•, a/c]` AND `[B→d•, a/c]` — RR conflict on both `a` and `c`!)\n\n5. **State Count Rule (Memorize!)**:\n   `#States(LR(0)) = #States(SLR(1)) = #States(LALR(1))  ≤  #States(CLR(1))`.\n   *(Note: If a grammar is NOT LR(k), you still count canonical states in the DFA before checking conflicts; LALR(1) always matches the exact number of LR(0) states!)*\n   *(Also: in `S → a`, augmenting gives `S' → S, S → a` — 3 states. In `S → CC, C → cC | d`, LR(0)/SLR/LALR = **7 states**, CLR(1) = **10 states**!)*\n\n6. **Parser Action Table Structure**:\n   - **`ACTION[state, terminal]`**: `s_j` (shift & push state `j`), `r_k` (reduce by rule `k`), `acc`, or blank (error).\n   - **`GOTO[state, non-terminal]`**: next state number `j` pushed after reducing `A → β` and uncovering top state `s_top` (`j = GOTO[s_top, A]`).",
        keyDetails: [
          "**Strict Inclusion Hierarchy**: `LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) ⊂ DCFG ⊂ CFG`. Also `LL(1) ⊂ CLR(1)`, while `LL(1)` and `SLR(1)`/`LALR(1)` are incomparable! Every **unambiguous** DCFG has an LR(k) grammar; some LR(1) grammars are NOT LALR(1).",
          "**SR vs RR Conflict In Merging**: CLR(1) → LALR(1) merging **NEVER creates SR conflicts**, **CAN create RR conflicts**. Know the 1-line proof!",
          "**State Count Formula**: `#LR(0) = #SLR(1) = #LALR(1) ≤ #CLR(1)` — **guaranteed** identity on every CFG!",
          "**`S → L=R | R; L → *R | id; R → L`**: Classic exam grammar that is **NOT SLR(1)** (SR conflict on `=` because `= ∈ FOLLOW(R)`), yet **IS LALR(1) and CLR(1)**!",
          "**`S → Aa | bAc | Bc | bBa; A → d; B → d`**: Classic exam grammar that is **CLR(1)**, yet **NOT LALR(1)** (RR conflict introduced by merging lookaheads!).",
          "**Viable Prefix Error Property**: LR parsers report a syntax error on the **exact first invalid token**—they never shift an unparseable token onto the stack.",
          "**Yacc/Bison Default Conflict Resolution**: On **SR conflict** → defaults to **Shift** (automatically gives the standard C dangling-else inner-`if` binding!). On **RR conflict** → picks the **first rule** listed in the grammar file."
        ],
        workedExample: {
          title: "Exact LR(0) vs CLR(1) vs LALR(1) State Counts for `S → C C`, `C → c C | d`",
          scenario:
            "Augmented Grammar: (0) `S' → S`, (1) `S → CC`, (2) `C → cC`, (3) `C → d`.\n\nCanonical LR(0) / SLR(1) States (7 states):\n  I0: S'→•S, S→•CC, C→•cC, C→•d     goto: S→I1, C→I2, c→I3, d→I4\n  I1: S'→S•                          (Accept on $)\n  I2: S→C•C, C→•cC, C→•d             goto: C→I5, c→I3, d→I4\n  I3: C→c•C, C→•cC, C→•d             goto: C→I6, c→I3, d→I4\n  I4: C→d•                           (Reduce C→d)\n  I5: S→CC•                          (Reduce S→CC)\n  I6: C→cC•                          (Reduce C→cC)\n  Notice `I3`, `I4`, `I6` have NO shift/reduce conflict → **LR(0) itself works!** (Wait: check I3 has shift `c,d` and no reduce; I4,I5,I6 have only reduce.)\n\nCanonical LR(1) States (10 states — split by lookahead {c,d} vs {$}!):\n  J0: [S'→•S,$], [S→•CC,$], [C→•cC, c/d], [C→•d, c/d]\n  J1: [S'→S•,$]\n  J2: [S→C•C,$], [C→•cC,$], [C→•d,$]\n  J3: [C→c•C, c/d], [C→•cC, c/d], [C→•d, c/d]    ┐\n  J6: [C→c•C, $],   [C→•cC, $],   [C→•d, $]      ├─ Same core → merge to I3!\n  J4: [C→d•, c/d]   &  J7: [C→d•, $]             ├─ Same core → merge to I4!\n  J8: [C→cC•, c/d]  &  J9: [C→cC•, $]            ├─ Same core → merge to I6!\n  J5: [S→CC•, $]\n\nLALR(1) State Count = 10 − 3 merged pairs = **7 states** (= LR(0) count!).",
          expectedOutcome:
            "LR(0) = 7 states, SLR(1) = 7 states, LALR(1) = 7 states, CLR(1) = 10 states. Merging (J3,J6), (J4,J7), and (J8,J9) collapses the 10 CLR(1) states back down to 7."
        },
        visual: {
          title: "LR(0) Automaton DFA for `S → CC`, `C → cC | d` (7 States)",
          caption:
            "Each node represents a viable-prefix item set; solid arrows represent GOTO transitions on terminals (shift) and non-terminals.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 660,
            viewBoxHeight: 270,
            nodes: [
              { id: "I0", x: 75, y: 135, label: "I0", sub: "S'→•S, S→•CC", highlight: "accent" },
              { id: "I1", x: 205, y: 45, label: "I1", sub: "S'→S• (ACC)", highlight: "success" },
              { id: "I2", x: 245, y: 135, label: "I2", sub: "S→C•C, C→•cC", highlight: "accent" },
              { id: "I3", x: 245, y: 225, label: "I3", sub: "C→c•C", highlight: "warn" },
              { id: "I4", x: 430, y: 225, label: "I4", sub: "C→d• (r3)", highlight: "success" },
              { id: "I5", x: 430, y: 120, label: "I5", sub: "S→CC• (r1)", highlight: "success" },
              { id: "I6", x: 580, y: 225, label: "I6", sub: "C→cC• (r2)", highlight: "success" }
            ],
            edges: [
              { from: "I0", to: "I1", weight: "S" },
              { from: "I0", to: "I2", weight: "C", highlight: true },
              { from: "I0", to: "I3", weight: "c" },
              { from: "I0", to: "I4", weight: "d" },
              { from: "I2", to: "I5", weight: "C", highlight: true },
              { from: "I2", to: "I3", weight: "c", dashed: true },
              { from: "I2", to: "I4", weight: "d", dashed: true },
              { from: "I3", to: "I6", weight: "C" },
              { from: "I3", to: "I4", weight: "d", dashed: true }
            ]
          },
          components: [
            { label: "I0 (Start State)", desc: "Closure of `[S' → •S]`; accepts `S`, `C`, `c`, or `d`." },
            { label: "Shift States (I0, I2, I3)", desc: "Contain dots before symbols; self-loop `I3 --c--> I3` is omitted visually for clarity." },
            { label: "Accept & Reduce States (I1, I4, I5, I6)", desc: "All dots at the right end (`•` finished). None contain a competing shift item → pure LR(0)!" }
          ],
          walkthroughSteps: [
            "Trace input `c d d $` on state stack starting at `[0]`.",
            "From I0 on `c`: shift to I3 (`[0, c, 3]`). On `d`: shift to I4 (`[0, c, 3, d, 4]`).",
            "State I4 reduces `C → d`: pop `d, 4`, uncover I3, push `C` and `GOTO[3, C] = 6` (`[0, c, 3, C, 6]`).",
            "State I6 reduces `C → cC`: pop `c, 3, C, 6`, uncover I0, push `C` and `GOTO[0, C] = 2` (`[0, C, 2]`).",
            "Remaining `d` shifts I2→I4, reduces `C → d` back to I2, `GOTO[2,C]=5` (`[0, C, 2, C, 5]`), I5 reduces `S → CC` → I1 → ACCEPT on `$`!"
          ]
        },
        extraVisuals: [
          {
            title: "Shift-Reduce Parse Stack Trace for `c d d $` (Reverse Rightmost Derivation)",
            caption: "Reading the sequence of reductions backwards reconstructs the exact Rightmost Derivation: S ⇒ CC ⇒ Cd ⇒ cCd ⇒ cdd.",
            spec: {
              kind: "state-steps",
              steps: [
                { stepTitle: "Step 1: Shift c", statusNote: "Input left: dd$", cells: [{ label: "$", highlight: "dim" }, { label: "c", highlight: "accent" }] },
                { stepTitle: "Step 2: Shift d", statusNote: "Input left: d$", cells: [{ label: "$", highlight: "dim" }, { label: "c" }, { label: "d", highlight: "accent" }] },
                { stepTitle: "Step 3: Reduce C→d", statusNote: "Handle = d", cells: [{ label: "$", highlight: "dim" }, { label: "c" }, { label: "C", highlight: "success" }] },
                { stepTitle: "Step 4: Reduce C→cC", statusNote: "Handle = cC", cells: [{ label: "$", highlight: "dim" }, { label: "C", highlight: "success" }] },
                { stepTitle: "Step 5: Shift d → Red C→d", statusNote: "Input left: $", cells: [{ label: "$", highlight: "dim" }, { label: "C" }, { label: "C", highlight: "success" }] },
                { stepTitle: "Step 6: Reduce S→CC → ACC", statusNote: "Input left: $", cells: [{ label: "$", highlight: "dim" }, { label: "S", highlight: "success" }] }
              ]
            },
            components: [
              { label: "Handle", desc: "Highlighted green symbol(s) on top of the stack get reduced immediately to their LHS non-terminal." },
              { label: "Reverse RMD", desc: "Reductions recorded: `C→d`, `C→cC`, `C→d`, `S→CC` — reversing them yields `S ⇒ CC ⇒ Cd ⇒ cCd ⇒ cdd`!" }
            ],
            walkthroughSteps: [
              "Always shift terminals until the top of stack forms a valid handle.",
              "After shifting `c`, `d`, `d` is reduced to `C`, then `cC` is reduced to `C`.",
              "Next `d` is shifted and reduced to `C`, forming `CC` which reduces to `S` and accepts at `$`."
            ]
          }
        ],
        comparisonTable: {
          title: "Complete Comparison: LL(1) vs LR(0) vs SLR(1) vs LALR(1) vs CLR(1)",
          headers: ["Parser", "Where Reduce `A→α•` Goes", "Relative States", "Handles Left Rec?", "Classic Distinguishing Grammar"],
          rows: [
            ["LL(1)", "N/A (top-down predictive)", "N×(T+1) table", "No", "`S→AaAb|BbBa, A→ε, B→ε` (LL(1), NOT SLR)"],
            ["LR(0)", "ALL terminals + `$`", "S (smallest)", "Yes", "`S→CC, C→cC|d` (LR(0), 7 states)"],
            ["SLR(1)", "Only `FOLLOW(A)`", "S (same as LR(0))", "Yes", "`S→aSb|ε` (SLR, NOT LR(0))"],
            ["LALR(1)", "Merged per-item lookaheads", "S (same as LR(0))", "Yes", "`S→L=R|R, L→*R|id, R→L` (LALR, NOT SLR)"],
            ["CLR(1)", "Exact per-item lookahead `a`", "≥ S (up to ~10×)", "Yes", "`S→Aa|bAc|Bc|bBa, A→d, B→d` (CLR, NOT LALR)"]
          ]
        },
        examples: [
          {
            title: "Yacc / Bison Grammar Spec Showing Operator Precedence & Conflict Handling",
            description: "Bison compiles this left-recursive arithmetic grammar directly into a compact LALR(1) parser without rewriting.",
            language: "c",
            code: "%{\n#include <stdio.h>\nint yylex(void); void yyerror(const char *s);\n%}\n%token NUM\n%left '+' '-'      /* lower precedence, left-associative */\n%left '*' '/'      /* higher precedence, left-associative */\n%%\nexpr : expr '+' expr  { $$ = $1 + $3; }\n     | expr '*' expr  { $$ = $1 * $3; }\n     | '(' expr ')'   { $$ = $2; }\n     | NUM            { $$ = $1; }\n     ;\n%%",
            output: "Input: 3 + 4 * 5\nBison LALR(1) resolves SR conflict on '*' (higher prec than '+') by SHIFT:\nResult = 23"
          }
        ],
        prosCons: {
          advantages: [
            "Parses left-recursive grammars directly, preserving natural left-associativity for expressions.",
            "LALR(1) matches CLR(1) power on almost all real programming languages using compact LR(0)-sized tables.",
            "Strict viable-prefix property catches syntax errors at the earliest invalid token in O(n) time."
          ],
          disadvantages: [
            "CLR(1) tables can blow up massively in memory for large languages (thousands of states).",
            "Bottom-up tables are difficult to write/debug by hand compared to recursive descent.",
            "Error messages and recovery require extra engineering (Yacc's `error` token)."
          ],
          useCases: [
            "Parser generators: Yacc, GNU Bison, Menhir (OCaml), Cup (Java), Rust LALRPOP.",
            "Languages with dense expression precedence and postfix operators (C, SQL parsers, PostgreSQL)."
          ]
        },
        examPoints: [
          "**Memorize the Golden Inequality**: `LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) ⊂ DCFG ⊂ CFG` and `#LR(0) = #SLR(1) = #LALR(1) ≤ #CLR(1)`.",
          "**SR vs RR on LALR Merge**: Merging CLR(1) states into LALR(1) can **NEVER introduce a new SR conflict**, only a **new RR conflict**!",
          "**Does an `LR(0)` Conflict Guarantee `SLR(1)` Fails? NO!** For `E → E + T | T`, `T → T * F | F`, `F → id`, state `I2` holds `[E → T•]` and `[T → T• * F]` (SR conflict in LR(0)). Since `FOLLOW(E) = {+, $}` does NOT contain `*`, SLR(1) resolves it cleanly!",
          "**Accept State Trap**: Remember to count the **augmented start item** `S' → S` state (`I1`) when asked for total LR(0)/CLR(1) states!",
          "**Number of Handles**: Every right-sentential form of an **unambiguous** grammar has **EXACTLY 1 handle**. An ambiguous grammar can have ≥ 2.",
          "**No-Conflict Shortcut for `S → a S b | ε`**: Check `I0`: `[S→•aSb]`, `[S→•]`. Shift on `a` AND reduce on `a` in LR(0) → **NOT LR(0)**! In SLR(1), `FOLLOW(S) = {b, $}`, which does NOT contain `a` → **IS SLR(1)**!"
        ],
        relatedConceptIds: ["cmp-first-follow-ll1", "cmp-sdt", "cmp-syntax-topdown"],
        quickRevision: [
          {
            id: "cmp-q-lr-1",
            type: "Conceptual",
            difficulty: "Advanced",
            subtopic: "LALR Merging Theorem",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "When constructing an LALR(1) parser by merging CLR(1) states that share the same LR(0) core, which of the following can happen for a grammar that is **CLR(1)**?",
            options: [
              "A new Shift-Reduce (SR) conflict may be introduced, but never a Reduce-Reduce (RR) conflict.",
              "A new Reduce-Reduce (RR) conflict may be introduced, but never a Shift-Reduce (SR) conflict.",
              "Both new SR and new RR conflicts may be introduced.",
              "No conflict of any kind can ever be introduced."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Exact reverse of the theorem—SR conflicts cannot arise from merging identical cores.",
              "Correct. Merging unions lookaheads on completed items: two distinct rules `A→α•` and `B→β•` can collide on a newly unioned lookahead (RR conflict). An SR conflict would require a shift item `[C→γ•tδ]` and `[A→α•, t]` in the same core, which already existed together in one unmerged CLR(1) state.",
              "Incorrect. Merging cannot create a brand-new SR conflict in a conflict-free CLR(1) automaton.",
              "Incorrect. Classic grammar `S→Aa|bAc|Bc|bBa, A→d, B→d` is CLR(1) yet gains an RR conflict in LALR(1)."
            ],
            answer: "A new Reduce-Reduce (RR) conflict may be introduced, but never a Shift-Reduce (SR) conflict.",
            explanation: "If merged state `I` had an SR conflict on terminal `t`, it must hold `[A→α•, t]` (inherited from some single original CLR state `J`) AND `[B→γ•tδ]` (present in ALL merged states sharing the core, including `J`). Thus `J` itself already had an SR conflict—contradiction! RR conflicts, however, can combine across different states."
          },
          {
            id: "cmp-q-lr-2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "LR State Counts",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For the grammar `S → C C`, `C → c C | d` (with augmented rule `S' → S`), what are the exact numbers of states in its **SLR(1)**, **LALR(1)**, and **CLR(1)** parsers respectively?",
            options: ["7, 7, 10", "6, 6, 9", "7, 10, 10", "7, 8, 10"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. LR(0)/SLR(1) has 7 states (I0..I6). CLR(1) splits C-items by lookahead `{c,d}` vs `{$}` into 10 states. Merging the 3 matching pairs reduces LALR(1) back to 7 states.",
              "Incorrect. 6 forgets to count either `I0` or the accept state `I1` (`S'→S•`).",
              "Incorrect. LALR(1) state count ALWAYS equals LR(0)/SLR(1), never CLR(1) (when CLR > LR(0)).",
              "Incorrect. Three pairs `(J3,J6)`, `(J4,J7)`, `(J8,J9)` merge identically, leaving 7, not 8."
            ],
            answer: "7, 7, 10",
            explanation: "`#States(LR(0)) = #States(SLR(1)) = #States(LALR(1)) = 7`, while lookahead splitting on `C`'s 3 items produces `7 + 3 = 10` CLR(1) states."
          },
          {
            id: "cmp-q-lr-3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "SLR(1) vs LALR(1)",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which grammar class correctly classifies `S → L = R | R`, `L → * R | id`, `R → L`?",
            options: [
              "LR(0) and SLR(1)",
              "SLR(1) but NOT LR(0)",
              "LALR(1) and CLR(1), but NOT SLR(1)",
              "Ambiguous (not even CLR(1))"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. State `I2 = { S→L•=R, R→L• }` has a shift on `=` and a reduce on `R→L`.",
              "Incorrect. `=` is in `FOLLOW(L)` (from `S→L=R`), and since `R→L`, `=` is also in `FOLLOW(R)`, causing an SLR(1) SR conflict on `=`!",
              "Correct. Lookahead propagation in LALR(1)/CLR(1) assigns only `$` (not `=`) to `[R→L•, $]` in `I2`, completely eliminating the conflict!",
              "Incorrect. It models C lvalues vs rvalues cleanly and is strictly unambiguous and LALR(1)."
            ],
            answer: "LALR(1) and CLR(1), but NOT SLR(1)",
            explanation: "Because `=` is in `FOLLOW(R)` globally, SLR(1) falsely puts `reduce R→L` under column `=`, colliding with `shift =`. Per-item lookaheads know `R` at the top of `S → L•=R` can never be followed by `=`."
          },
          {
            id: "cmp-q-lr-4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "LR Power Hierarchy",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement correctly describes the relationship among deterministic parser classes?",
            options: [
              "`SLR(1) ⊂ LL(1) ⊂ LALR(1) ⊂ CLR(1)`",
              "`LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)` and `LL(1) ⊂ CLR(1)`",
              "`LR(0) ⊂ LALR(1) ⊂ SLR(1) ⊂ CLR(1)`",
              "`CLR(1) = LALR(1) = SLR(1)` for every unambiguous grammar"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. SLR(1) is NOT a subset of LL(1) (left-recursive grammars are SLR(1) but never LL(1)!).",
              "Correct. That is the exact strict inclusion chain; LL(1) is incomparable with SLR(1)/LALR(1) but strictly inside CLR(1).",
              "Incorrect. LALR(1) is strictly *more* powerful than SLR(1), not weaker.",
              "Incorrect. Even unambiguous grammars separate every single level of the hierarchy."
            ],
            answer: "`LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)` and `LL(1) ⊂ CLR(1)`",
            explanation: "Each step refines lookahead precision: none (`LR(0)`), global `FOLLOW` (`SLR(1)`), merged item lookahead (`LALR(1)`), exact unmerged item lookahead (`CLR(1)`)."
          },
          {
            id: "cmp-q-lr-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Handles & Viable Prefixes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement about **viable prefixes** and **handles** in bottom-up parsing is **TRUE**?",
            options: [
              "The set of all viable prefixes of any CFG is always a Regular Language.",
              "Bottom-up parsers trace a Leftmost Derivation in forward order.",
              "A shift-reduce parser can shift past the right end of a handle before reducing it.",
              "An LR parser accepts a grammar only if its viable prefixes are finite in count."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. A classic formal-language theorem (Knuth): the set of viable prefixes of any CFG is recognized by its finite-state LR(0) automaton, hence is always Regular!",
              "Incorrect. Bottom-up parsers trace a **Rightmost Derivation in reverse**.",
              "Incorrect. By definition, a viable prefix NEVER extends past the right end of the handle.",
              "Incorrect. Recursive grammars produce *infinitely many* viable prefixes, yet a finite-state DFA recognizes them."
            ],
            answer: "The set of all viable prefixes of any CFG is always a Regular Language.",
            explanation: "Knuth's foundational LR theorem proves that even though a CFG itself is non-regular, the set of valid stack prefixes (viable prefixes) ending at or before the handle is always **Regular**."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 3: SEMANTIC TRANSLATION & OPTIMIZATION (3 concepts)
  // ============================================================================
  {
    id: "cmp-t-mid",
    title: "3. SDT, Intermediate Code & Optimization",
    moduleId: "cmp-mod-mid",
    moduleTitle: "Module 3 · Semantic Translation & Optimization",
    summary:
      "Turning validated parse trees into fast machine-independent IR: Syntax-Directed Definitions and Translation Schemes (synthesized vs inherited, S-attributed vs L-attributed, dependency graphs), Three-Address Code (Quadruples, Triples, Indirect Triples), DAGs, Backpatching, SSA form, and machine-independent, loop, and peephole optimizations.",
    concepts: [
      // ------------------------------------------------------------------------
      // 6. SYNTAX-DIRECTED TRANSLATION (SDT, S- & L-ATTRIBUTED)
      // ------------------------------------------------------------------------
      {
        id: "cmp-sdt",
        title: "Syntax-Directed Translation (S- & L-Attributed Definitions)",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "Syntax-Directed Translation",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "S-attributed vs L-attributed classification, evaluation order, tracing semantic action output" },
          { exam: "TRE", priority: "Moderate", note: "Synthesized vs inherited attributes, SDD vs SDT" },
          { exam: "SEBI", priority: "Low", note: "Conceptual role in semantic analysis & type checking" },
          { exam: "RBI", priority: "Low", note: "Rare; overview only" }
        ],
        syllabusTags: [
          "Syntax-Directed Translation",
          "SDD vs SDT",
          "Synthesized & Inherited Attributes",
          "S-Attributed",
          "L-Attributed",
          "Dependency Graph"
        ],
        definition:
          "**Syntax-Directed Translation (SDT)** attaches **attributes** (values like types, computed numbers, IR code strings, or memory addresses) to grammar symbols and **semantic rules/actions** to CFG productions to drive type checking, AST construction, and intermediate code generation. A declarative spec of rules is a **Syntax-Directed Definition (SDD)**; a CFG with **embedded `{ action }` blocks** fixing evaluation order is a **Syntax-Directed Translation Scheme (SDT)**.",
        whyItExists:
          "Syntax alone only verifies *shape* (`int a, b;` or `3 + 4 * 5`), not *meaning*. SDT provides the formal bridge from grammar rules to actual compiler outputs—computing expression values, propagating declaration types downward to variable lists, enforcing type rules, and emitting Three-Address Code during parsing without writing ad-hoc tree walkers for every feature.",
        howItWorks:
          "1. **Two Kinds of Attributes**:\n   - **Synthesized Attribute** (bottom-up): Computed for a node `A` strictly from attribute values of `A`'s **children** (and/or `A` itself). Terminals may have synthesized attributes supplied by the lexer (e.g., `num.lexval`), **never** inherited attributes.\n   - **Inherited Attribute** (top-down / sideways): Computed for a child node `X_j` (in `A → X₁ X₂ ... X_n`) from `A`'s **parent** (`A`) and/or `X_j`'s **siblings** (`X_i`, `i ≠ j`) and/or `X_j` itself.\n   - *Example (Declaration `int a, b, c;`)*: `T.type = int` is **synthesized** from `T → int`, then passed as an **inherited** attribute `L.in = T.type` down the comma-separated identifier list `L → L₁, id` to populate the symbol table!\n\n2. **Dependency Graphs & Topological Evaluation Order**:\n   - Build a directed graph over attribute instances in a parse tree: edge **`a → b`** means \"`b` **depends on** `a`\" (`a` must be computed **before** `b`).\n   - Any valid evaluation order is a **topological sort** of the dependency graph.\n   - If the graph contains a **cycle**, the attributes are **circular** and *cannot* be evaluated by any topological order (non-circularity is desirable; deciding whether an arbitrary SDD has no cycle on any tree is EXPTIME-complete, so compilers enforce restricted subclasses: **S-attributed** and **L-attributed**!).\n\n3. **S-Attributed SDD (Strictly Synthesized)**:\n   - **Rule**: Every attribute is **synthesized** (no inherited attributes at all).\n   - **Guarantee**: Always acyclic; trivially evaluated in **one bottom-up pass** (postorder traversal / **during LR parsing** when each reduction fires!).\n   - **SDT placement**: Actions sit at the **very end (rightmost)** of each production RHS (`E → E₁ + T { E.val = E₁.val + T.val }`).\n\n4. **L-Attributed SDD (Left-to-Right Inherited + Synthesized)**:\n   - **Exact Rule**: Every attribute is either:\n     1. **Synthesized**, OR\n     2. **Inherited** for symbol `X_j` in `A → X₁ X₂ ... X_j ... X_n`, depending **ONLY** on:\n        - Inherited attributes of the **parent `A`**, and/or\n        - **Any** attribute (inherited or synthesized) of **left siblings `X₁, ..., X_{j-1}`**, and/or\n        - Attributes of `X_j` itself (provided no local cycle!).\n   - **STRICTLY FORBIDDEN**: Depending on a **right sibling** `X_k` (`k > j`), or depending on a **synthesized attribute of parent `A`**!\n   - **Guarantee**: Always acyclic; evaluable in **one depth-first left-to-right pass** (perfect for **top-down LL(1)** / recursive descent, and also simulatable in LR using **marker non-terminals**!).\n   - **Hierarchy**: **`S-attributed ⊂ L-attributed`** (every S-attributed definition is automatically L-attributed!).\n\n5. **Postfix vs Embedded SDT & GATE Output-Tracing**:\n   - **Postfix SDT** (actions at end of RHS): executes cleanly during bottom-up LR **reduction**.\n   - **Embedded Action** inside RHS (`A → α { print('x') } β`): in **top-down** parsing, executes right between matching `α` and `β`. Classic trick for **infix → postfix** conversion: `E → E + T { print('+') }`, `T → num { print(num.val) }` prints `3 4 5 * +` for `3 + 4 * 5`!\n   - **Left-recursion elimination with SDT**: When transforming `E → E₁ - T` into `E → T E'` (`E'.inh = T.val`), the inherited accumulator `E'.inh` preserves left-associative subtraction (`10 - 3 - 2 = 5`, NOT `9`)!",
        keyDetails: [
          "**Golden Inclusion Rule**: Every **S-attributed** definition IS **L-attributed**; the converse is **FALSE** (L-attributed allows left-sibling & parent-inherited dependencies).",
          "**Right-Sibling Spot Check (Instant GATE Trick)**: In `A → B C`, if `B.i = C.s`, `B` depends on its **RIGHT** sibling `C` → **NOT L-attributed** (and NOT S-attributed)! If `C.i = B.s`, `C` depends on its **LEFT** sibling `B` → **IS L-attributed** (NOT S-attributed)!",
          "**Parent-Synthesized Trap**: In `A → B C`, `B.i = A.s` violates L-attributed (parent's *synthesized* attribute isn't known before children finish!). Only `A.i` (parent's *inherited* attribute) is legal.",
          "**Terminals Rule**: Terminals can have **synthesized** attributes (from the lexer, e.g., `id.lexeme`, `num.val`), **never** inherited attributes.",
          "**Top-Down vs Bottom-Up**: S-attributed evaluates smoothly in **LR (bottom-up)** postorder; L-attributed evaluates naturally in **LL (top-down / DFS left-to-right)** (note: bottom-up can also handle *L-attributed* SDTs via marker non-terminals if the underlying grammar is LL(1)!).",
          "**Preorder Action Trap**: Putting `{ print(...) }` *before* the recursive call prints **prefix**; *between* calls prints **infix**; *after* both calls prints **postfix** — trace exact parse-tree DFS order carefully!"
        ],
        workedExample: {
          title: "Tracing Two Classic SDTs: Binary-to-Decimal (Synthesized) & Type Decl (Inherited)",
          scenario:
            "Part A — S-Attributed Binary Value (`1101`):\n  L → L₁ B  { L.val = 2 × L₁.val + B.val }\n  L → B     { L.val = B.val }\n  B → 0     { B.val = 0 }   |   B → 1  { B.val = 1 }\n  Bottom-up trace on `1101`:\n    B₁(1).val = 1  → L₁.val = 1\n    B₂(1).val = 1  → L₂.val = 2(1) + 1 = 3\n    B₃(0).val = 0  → L₃.val = 2(3) + 0 = 6\n    B₄(1).val = 1  → L₄.val = 2(6) + 1 = 13  ✓\n\nPart B — L-Attributed Check on 3 Rules:\n  Rule 1: A → L M   { L.i = A.i;  M.i = L.s;  A.s = M.s }      → L-attributed? YES (L.i uses parent A.i; M.i uses left sibling L.s; A.s is synthesized)\n  Rule 2: A → Q R   { R.i = A.i;  Q.i = R.s;  A.s = Q.s }      → L-attributed? NO! (Q.i depends on RIGHT sibling R.s!)\n  Rule 3: D → T L   { L.in = T.type }  (with L → L₁, id)       → L-attributed? YES, NOT S-attributed (L.in is inherited from left sibling T.type).",
          expectedOutcome:
            "Part A yields decimal 13 in one bottom-up postorder pass (S-attributed). Part B cleanly separates legal L-attributed left-to-right flow (Rules 1 & 3) from illegal right-to-left dependency (Rule 2)."
        },
        visual: {
          title: "Annotated Parse Tree & Dependency Flow for `int a, b` (L-Attributed SDT)",
          caption:
            "Solid arrows trace bottom-up synthesized type; dashed arrow passes inherited type sideways from left sibling T to L and down to leaves.",
          spec: {
            kind: "tree",
            viewBoxWidth: 620,
            viewBoxHeight: 250,
            nodes: [
              { id: "D", x: 310, y: 28, label: "D", sub: "declaration", highlight: "accent" },
              { id: "T", x: 150, y: 100, label: "T", sub: "type = int (syn)", highlight: "success" },
              { id: "int", x: 150, y: 185, label: "int", sub: "keyword" },
              { id: "L1", x: 430, y: 100, label: "L", sub: "in = int (inh)", highlight: "warn" },
              { id: "L2", x: 340, y: 185, label: "L₁", sub: "in = int → add(a,int)", highlight: "warn" },
              { id: "comma", x: 435, y: 185, label: "," },
              { id: "idb", x: 525, y: 185, label: "id (b)", sub: "add(b,int)", highlight: "success" }
            ],
            edges: [
              { from: "D", to: "T" },
              { from: "D", to: "L1" },
              { from: "int", to: "T", label: "syn", highlight: true },
              { from: "T", to: "L1", label: "inh (left→right)", dashed: true, highlight: true },
              { from: "L1", to: "L2", label: "inh", dashed: true },
              { from: "L1", to: "comma" },
              { from: "L1", to: "idb", label: "enterType", dashed: true }
            ]
          },
          components: [
            { label: "T.type (Synthesized)", desc: "Flows upward from token `int` to non-terminal `T`." },
            { label: "L.in (Inherited from Left Sibling)", desc: "Flows horizontally from left sibling `T` into `L`—strictly legal in L-attributed definitions!" },
            { label: "L₁.in & id(b) (Inherited Downward)", desc: "Propagates `int` from parent `L` down to every identifier so each symbol-table entry records type `int`." }
          ],
          walkthroughSteps: [
            "Start DFS preorder/left-to-right at `D`: visit left child `T` first.",
            "Match leaf `int`; synthesize `T.type = int` upward.",
            "Now pass `T.type` sideways into `L.in = int` (left sibling already evaluated!).",
            "Descend into `L₁` (recording `a : int`) and sibling `id(b)` (recording `b : int`) — zero cycles, single left-to-right pass!"
          ]
        },
        comparisonTable: {
          title: "S-Attributed vs L-Attributed SDDs (Quick Exam Matrix)",
          headers: ["Property", "S-Attributed SDD", "L-Attributed SDD"],
          rows: [
            ["Allowed Attributes", "Synthesized **only**", "Synthesized + restricted Inherited"],
            ["Dependency Direction", "Strictly children → parent", "Parent.inh + Left siblings `X₁..X_{j-1}` → `X_j`"],
            ["Action Placement in SDT", "End (rightmost) of RHS only (Postfix SDT)", "Anywhere on RHS (embedded or end)"],
            ["Natural Evaluation Order", "Bottom-up / Postorder (LR parser)", "Depth-first Left-to-Right (LL / top-down)"],
            ["Dependency Graph Cycle?", "Never (guaranteed acyclic)", "Never (assuming no local `X_j` self-cycle)"],
            ["Subset Relationship", "`S-attributed ⊂ L-attributed`", "Superset of S-attributed"]
          ]
        },
        examples: [
          {
            title: "Infix-to-Postfix SDT Simulator & Action-Order Comparison (Python)",
            description: "Demonstrates how placing `print(op)` at the end of `E → E + T { print('+') }` emits exact postfix notation in a single recursive parse.",
            language: "python",
            code: "tokens = list('3+4*5$')\ni = 0\nout = []\n\ndef match(ch):\n    global i\n    assert tokens[i] == ch; i += 1\n\ndef F():\n    ch = tokens[i]; match(ch); out.append(ch)   # F -> num { print(num) }\n\ndef T():\n    F()\n    while tokens[i] == '*':\n        match('*'); F(); out.append('*')        # T -> T * F { print('*') }\n\ndef E():\n    T()\n    while tokens[i] == '+':\n        match('+'); T(); out.append('+')        # E -> E + T { print('+') }\n\nE()\nprint('Postfix:', ' '.join(out))",
            output: "Postfix: 3 4 5 * +"
          }
        ],
        prosCons: {
          advantages: [
            "Cleanly couples formal CFG syntax with type checking, AST creation, and IR code emission.",
            "S-attributed and L-attributed rules guarantee cycle-free, single-pass evaluation during parsing.",
            "Postfix SDTs integrate effortlessly into Yacc/Bison (`$$ = $1 + $3`)."
          ],
          disadvantages: [
            "Non-L-attributed circular or right-to-left dependencies require multiple tree passes.",
            "Embedded actions can introduce LR shift-reduce conflicts via hidden ε-marker non-terminals.",
            "Left-recursion removal requires inherited attributes to preserve operator associativity."
          ],
          useCases: [
            "Yacc/Bison desk calculators, type checkers, and AST builders.",
            "Propagating symbol-table declaration types and `switch`/`break` jump labels.",
            "Translating arithmetic expressions directly to postfix or Three-Address Code."
          ]
        },
        examPoints: [
          "**`S-attributed ⊂ L-attributed`**: Always true! If an MCQ asks \"Which class is the definition?\", check S-attributed FIRST (only synthesized); if it has inherited attributes, test right-sibling & parent-synthesized violations for L-attributed.",
          "**Classic Right-Sibling Violation**: `A → B C { B.in = C.s }` is **NEITHER S-attributed NOR L-attributed** (requires evaluating `C` before `B`, so a single left-to-right pass fails!).",
          "**Action Placement Counting Trap**: In an embedded SDT `S → { print('1') } A { print('2') } B { print('3') }`, trace the **exact parse tree DFS**—never assume actions fire only after leaves match!",
          "**LR Parsing & Inherited Attributes**: Pure LR(k) handles S-attributed definitions directly; handling *L-attributed* definitions bottom-up requires splitting actions into ε-marker non-terminals (e.g., `M → ε { ... }`), which works whenever the grammar permits without conflicts.",
          "**Dependency Graph Acyclicity**: Finding a valid evaluation order = **Topological Sort** of the DAG. Zero valid orders exist iff a cycle is present.",
          "**`E → E - T | T` vs `E → T E'`**: In Yacc (LR), `E.val = E₁.val - T.val` is S-attributed and computes left-associative difference directly. In LL(1), `E'` needs inherited `E'.inh` (L-attributed) to compute `(10 - 3) - 2 = 5`!"
        ],
        relatedConceptIds: ["cmp-first-follow-ll1", "cmp-bottomup-lr", "cmp-icg-tac"],
        quickRevision: [
          {
            id: "cmp-q-sdt-1",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "S-Attributed vs L-Attributed",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the Syntax-Directed Definition for production `S → A B` with semantic rules:\n`A.in = B.syn;   B.in = S.in;   S.syn = A.syn + B.syn;`\nHow is this SDD classified?",
            options: [
              "S-attributed only",
              "Both S-attributed and L-attributed",
              "L-attributed, but NOT S-attributed",
              "Neither S-attributed nor L-attributed"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect. It contains inherited attributes (`A.in`, `B.in`), so it cannot be S-attributed.",
              "Incorrect. Neither classification applies.",
              "Incorrect. `A.in = B.syn` makes `A` depend on its **right sibling** `B`, violating the L-attributed rule!",
              "Correct. S-attributed forbids inherited attributes, and L-attributed forbids inheriting from a **right sibling** (`B` is to the right of `A`)."
            ],
            answer: "Neither S-attributed nor L-attributed",
            explanation: "In `S → A B`, `A`'s inherited attribute may depend only on `S.in` (parent inherited), never on `B.syn` (right sibling). Therefore the SDD fails **both** S-attributed and L-attributed criteria."
          },
          {
            id: "cmp-q-sdt-2",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Embedded SDT Execution Trace",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the SDT:\n`S → a { print(\"1\") } S { print(\"2\") } | b { print(\"3\") }`\nWhat is printed when parsing the input string `aab` top-down (left-to-right)?",
            options: ["11322", "12123", "32121", "11223"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Outer `a` prints `1`, calls inner `S`: inner `a` prints `1`, calls base `S`: `b` prints `3`, returns to inner `S` prints `2`, returns to outer `S` prints `2` → `11322`.",
              "Incorrect. The inner recursive call executes *between* `print('1')` and `print('2')`, not after `print('2')`.",
              "Incorrect. That reverses the entire string; actions before the recursive call fire *on entry*, not exit.",
              "Incorrect. `print('2')` fires only after the base case `b` finishes printing `3`."
            ],
            answer: "11322",
            explanation: "Trace: `S(aab)` matches `a` → `1`, calls `S(ab)` matches `a` → `1`, calls `S(b)` matches `b` → `3`, returns to `S(ab)` → `2`, returns to `S(aab)` → `2`. Concatenated output: **`11322`**."
          },
          {
            id: "cmp-q-sdt-3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Arithmetic SDT Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An engineer writes the right-recursive SDT:\n`E → T - E₁  { E.val = T.val - E₁.val }   |   T  { E.val = T.val }`\n`T → num  { T.val = num.lexval }`\nWhat value does `E.val` compute for input `10 - 3 - 2`?",
            options: ["5", "9", "11", "0"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Left-associative `(10 - 3) - 2 = 5` requires left recursion or an inherited accumulator.",
              "Correct. Right-recursive grammar parses `10 - (3 - 2)`. Inner `E₁.val = 3 - 2 = 1`, outer `E.val = 10 - 1 = 9`!",
              "Incorrect. 11 would be `10 + 3 - 2`.",
              "Incorrect. Incorrect arithmetic."
            ],
            answer: "9",
            explanation: "Right recursion groups from the right: `10 - (3 - 2) = 10 - 1 = 9`, a classic bug when left recursion is removed without changing semantic rules to carry an inherited accumulator."
          },
          {
            id: "cmp-q-sdt-4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Terminals & Attributes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement about **synthesized** and **inherited** attributes is **TRUE**?",
            options: [
              "Terminal symbols can have inherited attributes computed from parent non-terminals.",
              "Every S-attributed SDD is also an L-attributed SDD.",
              "L-attributed SDDs can never be evaluated during a single depth-first left-to-right traversal.",
              "A dependency graph containing a directed cycle can always be evaluated by topological sort."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Terminals have only **synthesized** attributes provided directly by the lexical analyzer (`lexval`), never inherited attributes.",
              "Correct. Since S-attributed uses *only* synthesized attributes, it trivially satisfies the L-attributed condition.",
              "Incorrect. L-attributed SDDs are specifically designed to evaluate in one depth-first left-to-right pass!",
              "Incorrect. Topological sort exists **only** for Directed Acyclic Graphs (DAGs)—cycles block evaluation."
            ],
            answer: "Every S-attributed SDD is also an L-attributed SDD.",
            explanation: "`S-attributed ⊂ L-attributed` strictly holds. Terminals receive lexical values as synthesized attributes only, and dependency cycles prevent topological sorting."
          },
          {
            id: "cmp-q-sdt-5",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Evaluation Strategy",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In which parsing paradigm does an **S-attributed** definition with actions at the end of every production evaluate most naturally?",
            options: [
              "Bottom-up LR parser (actions run on each reduce step)",
              "Lexical analyzer DFA before parsing starts",
              "Two-pass assembler during label resolution",
              "Backtracking brute-force parser requiring right-to-left scan"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Every reduction `A → α` pops all children (whose synthesized values sit right on the parser stack) and computes `A.syn` in postorder immediately!",
              "Incorrect. The lexer has no parse tree or CFG productions.",
              "Incorrect. Assemblers run after code generation, not during parsing.",
              "Incorrect. S-attributed needs zero backtracking and evaluates left-to-right bottom-up."
            ],
            answer: "Bottom-up LR parser (actions run on each reduce step)",
            explanation: "When an LR parser reduces `A → X₁ X₂ ... X_k`, all attribute values of `X₁..X_k` are already computed and accessible on the semantic stack (`$1..$k`), making postorder S-attributed evaluation O(1) per reduction."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 7. INTERMEDIATE CODE GENERATION, TAC, BACKPATCHING & SSA
      // ------------------------------------------------------------------------
      {
        id: "cmp-icg-tac",
        title: "Intermediate Code Generation: TAC, DAG, Backpatching & SSA",
        difficulty: "Intermediate",
        estimatedReadMins: 16,
        subtopic: "Intermediate Code Generation",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Quadruples vs Triples vs Indirect Triples, DAG node count, TAC temps, SSA φ-functions, Backpatching" },
          { exam: "TRE", priority: "Moderate", note: "TAC definition, representations, benefits of IR" },
          { exam: "SEBI", priority: "Low", note: "Conceptual role of intermediate code" },
          { exam: "RBI", priority: "Low", note: "Rare; overview only" }
        ],
        syllabusTags: [
          "Intermediate Code Generation",
          "Three-Address Code",
          "Quadruples Triples Indirect Triples",
          "DAG",
          "Backpatching",
          "SSA Form"
        ],
        definition:
          "**Intermediate Code Generation (ICG)** lowers a type-checked AST into a clean, target-independent **Intermediate Representation (IR)**—most famously **Three-Address Code (TAC)**, where each instruction holds **at most one operator** on the RHS (`x = y op z`). Modern optimizers pair TAC with **DAGs** (deduplicating expressions inside a basic block), **Backpatching** (single-pass boolean jump patching), and **Static Single Assignment (SSA) form** (every variable assigned **at most once**, merged via **φ-functions**).",
        whyItExists:
          "ASTs are nested and awkward for low-level register/jump optimizations; target assembly locks you into one CPU ISA. TAC flattens control flow into explicit `if x relop y goto L` branches and exposes every hidden intermediate value as a named temporary, allowing machine-independent optimizations (CSE, LICM, dead code) to run identically across x86, ARM, and RISC-V.",
        howItWorks:
          "1. **Three-Address Code (TAC) Instruction Forms**:\n   - Binary op: `x = y op z`  |  Unary op: `x = op y`  |  Copy: `x = y`\n   - Jumps: `goto L`, `if x relop y goto L`\n   - Calls: `param x`, `y = call p, n`  |  Arrays: `x = y[i]`, `x[i] = y`  |  Pointers: `x = &y`, `x = *y`, `*x = y`\n\n2. **The 3 Tabular Implementations of TAC (Crucial Comparison!)**:\n   - **Quadruples** `(op, arg1, arg2, result)`: Explicitly stores result name/temp (`t1`).\n     - *Pro*: **Easy to reorder/move** during optimization (updating instruction positions never breaks references!). *Con*: extra storage for explicit temp names.\n   - **Triples** `(op, arg1, arg2)`: Omits `result`; other instructions refer to an instruction's result by its **array index pointer** `(0)`, `(1)`.\n     - *Pro*: saves memory (no temp field). *Con*: **hard to reorder/move** during optimization because shifting row `(1)` to row `(4)` breaks every instruction pointing to `(1)`!\n   - **Indirect Triples**: Stores the actual triples once in a table, plus a separate **list of pointers** `[35, 36, 37, ...]` giving execution order.\n     - *Best of both worlds*: **Reorder statements cheaply** just by swapping pointers in the list, while **sharing identical subexpressions** via repeated pointers!\n\n3. **DAG (Directed Acyclic Graph) for Basic Blocks**:\n   - Unlike an AST (which duplicates repeated subexpressions like `a + b`), a **DAG merges identical `(op, left, right)` nodes** so each unique computation appears **once** (instant local **Common Subexpression Elimination**!).\n   - Leaves represent initial variable values (`a₀`, `b₀`); internal nodes carry a list of attached variable labels.\n   - *Exam Counting Rule*: For `a = b + c; b = a - d; c = b + c; d = a - d`: notice `b` changed before line 3! So `c = b + c` computes a **new** `+` node (different `b`!), while `d = a - d` reuses line 2's **`a - d`** node! Always track current value-number of every variable!\n\n4. **Backpatching (Single-Pass Boolean Short-Circuit Control Flow)**:\n   - During single-pass ICG, target line numbers for forward jumps (`goto ___`) aren't known yet!\n   - Attach 3 lists of incomplete jump instruction indices: **`truelist`**, **`falselist`**, **`nextlist`**.\n   - 3 primitives:\n     - `makelist(i)`: creates a singleton list `{i}`.\n     - `merge(p1, p2)`: concatenates two lists.\n     - `backpatch(p, L)`: fills the blank target of every `goto ___` in list `p` with instruction label `L`.\n   - Short-circuit `B₁ && M B₂` (where marker `M.instr = nextinstr`):\n     - `backpatch(B₁.truelist, M.instr)`  *(if B₁ true, evaluate B₂!)*\n     - `B.truelist = B₂.truelist`\n     - `B.falselist = merge(B₁.falselist, B₂.falselist)`\n   - Short-circuit `B₁ || M B₂`:\n     - `backpatch(B₁.falselist, M.instr)`  *(if B₁ false, evaluate B₂!)*\n     - `B.truelist = merge(B₁.truelist, B₂.truelist)`\n     - `B.falselist = B₂.falselist`\n\n5. **SSA Form (Static Single Assignment — Used by LLVM, GCC GIMPLE, HotSpot C2)**:\n   - **Invariant**: Every variable is assigned **EXACTLY ONCE** statically (`x₁ = ...`, `x₂ = ...`).\n   - At **control-flow join points** (dominance frontiers) where different paths assign different versions (`x₁` from then-branch, `x₂` from else-branch), insert a pseudo-instruction **`x₃ = φ(x₁, x₂)`**!\n   - **Why huge win**: Makes **def-use chains trivial (1-to-1)**, simplifies constant propagation, dead-code elimination, copy propagation, and value numbering from O(N²) to near-linear time!\n   - **Minimum φ-function Placement**: Placed at the **iterated dominance frontier** `DF⁺(defs(x))` of variables live across a merge point — NOT at every merge block blindly!",
        keyDetails: [
          "**Quadruples vs Triples Optimization Trap**: **Quadruples** and **Indirect Triples** allow easy statement reordering during optimization; **Triples** do NOT (moving rows breaks `(index)` links!).",
          "**Minimum Number of Temporaries in TAC**: Notice whether temporaries **can be reused** (check carefully! For `x = a*b + c*d`: `t1=a*b; t2=c*d; t1=t1+t2; x=t1` reuses `t1` → **2 temps**; if *fresh* temps only → **3 temps**, or assign directly `x=t1+t2` → **2 temps**!).",
          "**DAG Value-Label Trap**: In `a = b + c; b = a - d; c = b + c; d = a - d`, even though `a - d` repeats verbatim, check whether **`a` or `d` changed** between line 2 and line 4! Neither changed, so line 4 **reuses** line 2's node → **`b` and `d` attach to the SAME node**!",
          "**Short-Circuit `&&` vs `||` Backpatching**: `&&` backpatches **`B₁.truelist`** to `M.instr` and merges **`falselist`**s; `||` backpatches **`B₁.falselist`** to `M.instr` and merges **`truelist`**s!",
          "**SSA Core Property**: **Static** single assignment means each variable name appears on the LHS of **exactly 1 instruction in the IR text**—inside a loop, it can still hold *different dynamic values* across iterations (merged via `i₂ = φ(i₀, i₃)` at the loop header!).",
          "**AST vs DAG Size**: For `a + a * (b - c) + (b - c) * d`, AST has **12 nodes** (duplicating `(b-c)` and leaves `a, b, c`), while DAG shares both leaves and `(b-c)` → **7 nodes**!"
        ],
        workedExample: {
          title: "Quadruples vs Triples vs Indirect Triples for `a = b * -c + b * -c` + Backpatch Trace",
          scenario:
            "Part A — TAC with CSE opportunity (without merging yet): `a = b * -c + b * -c`\n  t1 = uminus c\n  t2 = b * t1\n  t3 = uminus c\n  t4 = b * t3\n  t5 = t2 + t4\n  a  = t5\n  (See visual table-transform below for exact Quadruple / Triple / Indirect Triple layouts!)\n  Notice that with a **DAG**, `uminus c` and `b * t1` each exist **ONCE** (sharing node `t2`), collapsing 6 TAC ops down to 4 (`t1 = uminus c; t2 = b * t1; t3 = t2 + t2; a = t3`)!\n\nPart B — Backpatching `if (a < b && c < d) x = y + z;` (starting at 100):\n  100: if a < b goto 102      // B1.truelist={100} backpatched to M.instr=102\n  101: goto ___  → 105        // B1.falselist={101}\n  102: if c < d goto 104      // B2.truelist={102} backpatched to 104\n  103: goto ___  → 105        // B2.falselist={103}\n  104: x = y + z\n  105: (next statement)\n  Combined: B.truelist={102} → 104;  B.falselist=merge({101},{103})={101,103} → 105.",
          expectedOutcome:
            "Quadruples name temporaries explicitly (`t1..t5`), Triples use row indices `(0)..(4)`, and Indirect Triples add a pointer array `[14..19]` for cheap reordering. Backpatching resolves all forward branches in one pass with zero second scan."
        },
        visual: {
          title: "TAC Representation Transform: Quadruples vs Triples vs Indirect Triples",
          caption: "Exact encoding of `a = b * -c + b * -c` across all three standard tabular TAC formats.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Quadruples (4 fields: easy move, extra result column)",
            beforeHeaders: ["#", "op", "arg1", "arg2", "result"],
            beforeRows: [
              ["0", "uminus", "c", "—", "t1"],
              ["1", "*", "b", "t1", "t2"],
              ["2", "uminus", "c", "—", "t3"],
              ["3", "*", "b", "t3", "t4"],
              ["4", "+", "t2", "t4", "t5"],
              ["5", "=", "t5", "—", "a"]
            ],
            afterTitle: "Triples vs Indirect Triples (no result names; row pointers used)",
            afterTables: [
              {
                name: "Triples Table (compact, fragile on reorder)",
                headers: ["#", "op", "arg1", "arg2"],
                rows: [
                  ["(0)", "uminus", "c", "—"],
                  ["(1)", "*", "b", "(0)"],
                  ["(2)", "uminus", "c", "—"],
                  ["(3)", "*", "b", "(2)"],
                  ["(4)", "+", "(1)", "(3)"],
                  ["(5)", "=", "a", "(4)"]
                ]
              },
              {
                name: "Indirect Triples Pointer Array (compact + easy reorder)",
                headers: ["Order Slot", "Triple Ptr"],
                rows: [
                  ["0", "(0)"],
                  ["1", "(1)"],
                  ["2", "(2)"],
                  ["3", "(3)"],
                  ["4", "(4)"],
                  ["5", "(5)"]
                ]
              }
            ]
          },
          components: [
            { label: "Quadruples", desc: "Stores explicit temp `t1..t5` in `result`. Moving row 2 to row 0 needs zero edits to other rows." },
            { label: "Triples", desc: "Drops `result` column; operands point to row index `(0)`. Reordering rows breaks all index links!" },
            { label: "Indirect Triples", desc: "Separates execution order (pointer array) from storage table—reordering swaps pointers only, and identical expressions can share a single triple pointer." }
          ],
          walkthroughSteps: [
            "Start from flattened TAC instructions `t1 = -c`, `t2 = b * t1`, ..., `a = t5`.",
            "In Quadruples, each temp occupies an explicit `result` slot, keeping rows independent.",
            "In Triples, temp names vanish and `(0)` denotes the value produced by row 0.",
            "In Indirect Triples, optimizers swap rows in the Pointer Array without touching the Triples definitions."
          ]
        },
        extraVisuals: [
          {
            title: "DAG for `a + a * (b - c) + (b - c) * d` (9 Nodes vs 12 AST Nodes)",
            caption: "Repeated subexpression `(b - c)` and repeated leaves `a, b, c` are merged into single shared DAG nodes (5 unique operators + 4 unique leaves = 9 nodes).",
            spec: {
              kind: "graph",
              directed: true,
              viewBoxWidth: 600,
              viewBoxHeight: 250,
              nodes: [
                { id: "p1", x: 300, y: 28, label: "+", sub: "root", highlight: "accent" },
                { id: "p2", x: 185, y: 95, label: "+", highlight: "success" },
                { id: "m2", x: 430, y: 95, label: "*", highlight: "success" },
                { id: "m1", x: 245, y: 162, label: "*", highlight: "success" },
                { id: "sub", x: 365, y: 162, label: "-", sub: "shared (b-c)", highlight: "warn" },
                { id: "a", x: 105, y: 222, label: "a", sub: "shared leaf" },
                { id: "b", x: 305, y: 222, label: "b" },
                { id: "c", x: 415, y: 222, label: "c" },
                { id: "d", x: 525, y: 222, label: "d" }
              ],
              edges: [
                { from: "p1", to: "p2" },
                { from: "p1", to: "m2" },
                { from: "p2", to: "a", highlight: true },
                { from: "p2", to: "m1" },
                { from: "m1", to: "a", highlight: true },
                { from: "m1", to: "sub", highlight: true },
                { from: "m2", to: "sub", highlight: true },
                { from: "m2", to: "d" },
                { from: "sub", to: "b" },
                { from: "sub", to: "c" }
              ]
            },
            components: [
              { label: "Node `-` (b - c)", desc: "Computed once even though it appears twice in the expression—in-degree is 2!" },
              { label: "Leaf `a`", desc: "Shared by both the outer `+` and the inner `*` (in-degree is 2)." }
            ],
            walkthroughSteps: [
              "Count AST nodes first: 5 operators (`+`, `+`, `*`, `*`, `-`) + 7 leaf occurrences (`a, a, b, c, b, c, d`) = 12 AST nodes.",
              "Merge repeated leaf `a` (used by both the inner `+` and left `*`), and merge the entire duplicate `(b - c)` subtree (sharing `-`, `b`, and `c`).",
              "Final DAG count: 5 unique operator nodes + 4 unique leaf nodes (`a, b, c, d`) = **9 DAG nodes** (eliminating 3 redundant nodes)."
            ]
          }
        ],
        comparisonTable: {
          title: "IR Forms Comparison: AST vs DAG vs TAC vs SSA",
          headers: ["IR Form", "Key Feature", "Primary Strength", "Limitation"],
          rows: [
            ["AST", "Tree of operators & operands (no parens/chain rules)", "Mirrors source structure; great for type checking", "Duplicates repeated subexpressions; hard for CFG opts"],
            ["DAG", "AST with identical `(op, l, r)` nodes merged", "Instant local CSE inside a basic block", "Hard to represent cross-block jumps/loops"],
            ["TAC", "Flat `x = y op z` + explicit `goto`/`if`", "Universal target-independent optimization IR", "Multiple writes to same var complicate def-use tracking"],
            ["SSA", "Every var assigned **once**; `φ()` at CFG merges", "Trivial 1-to-1 def-use chains; powers LLVM & GCC", "Must exit SSA (lower `φ` to copies) before final codegen"]
          ]
        },
        examples: [
          {
            title: "SSA Conversion Example: Conditional Branch with φ-Function",
            description: "Original imperative code assigns `x` along both branches; SSA versions every assignment and merges them cleanly with `φ`.",
            language: "text",
            code: "--- Original TAC ---                --- SSA Form ---\nif (flag) {                         if (flag) {\n    x = a + 1;                          x1 = a0 + 1;\n} else {                            } else {\n    x = b + 2;                          x2 = b0 + 2;\n}                                   }\ny = x * 3;                          x3 = phi(x1, x2);   // merge at join!\n                                    y1 = x3 * 3;\n\n--- Why SSA Shines ---\nIf later optimization discovers flag == true is constant:\n  x3 = phi(x1, x2)  collapses immediately to  x3 = x1  ->  y1 = (a0 + 1) * 3!"
          }
        ],
        prosCons: {
          advantages: [
            "Decouples front-end language rules from back-end CPU code generation.",
            "SSA makes sparse conditional constant propagation, CSE, and dead-code elimination vastly simpler.",
            "Backpatching completes single-pass boolean & control-flow IR emission without rescanning."
          ],
          disadvantages: [
            "Introducing an IR adds compilation memory and lowering overhead.",
            "Naive Triples break under instruction reordering (require Indirect Triples or Quadruples).",
            "Lowering SSA φ-nodes back to machine moves (*de-SSA*) can introduce extra copies if coalescing fails."
          ],
          useCases: [
            "LLVM IR (typed SSA TAC), GCC GIMPLE, HotSpot JVM Sea-of-Nodes.",
            "Single-pass compilers emitting short-circuit boolean control flow via backpatching."
          ]
        },
        examPoints: [
          "**Exact Node Count Check**: For `a + a*(b-c) + (b-c)*d`, AST = 5 ops + 7 leaf occurrences = **12 nodes**; DAG = 5 unique operator nodes (sharing `-`) + 4 unique leaves (`a,b,c,d`) = **9 nodes**. Always draw and sum `unique ops + unique leaves` explicitly!",
          "**Quadruples vs Triples vs Indirect Triples**: Only **Triples** suffer from index invalidation on code motion! Both **Quadruples** and **Indirect Triples** handle reordering cleanly.",
          "**SSA Assignment Rule**: Static single assignment means at most **1 static assignment per variable name** in the IR text — NOT 1 execution at runtime inside loops!",
          "**φ-Function Location**: Inserted at **CFG merge points** (strictly: the **iterated dominance frontier**), NOT inside straight-line basic blocks.",
          "**Backpatching `&&` vs `||`**: `B₁ && M B₂` backpatches `B₁.truelist → M.instr`; `B₁ || M B₂` backpatches `B₁.falselist → M.instr`; `!B₁` simply **swaps** `B₁.truelist` and `B₁.falselist` (zero code emitted!).",
          "**TAC Temp Count Rule**: Read carefully whether the question says *\"minimum number of temporary variables\"* (reuse dead temps!) vs *\"fresh temporaries without reuse\"* (one per operator!)."
        ],
        relatedConceptIds: ["cmp-sdt", "cmp-optimization", "cmp-codegen"],
        quickRevision: [
          {
            id: "cmp-q-icg-1",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "TAC Representations",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which Three-Address Code (TAC) representation saves space by **omitting explicit temporary variable names**, yet **still supports cheap statement reordering** during optimization?",
            options: ["Quadruples", "Direct Triples", "Indirect Triples", "Abstract Syntax Trees (AST)"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Quadruples support easy reordering, but they *do* store explicit temp names in the `result` column.",
              "Incorrect. Direct Triples omit temp names, *but* moving a triple breaks every row-index reference pointing to it.",
              "Correct. Indirect Triples keep the compact triple table (no temp field) plus a separate pointer list; reordering swaps pointers without touching triple indices.",
              "Incorrect. ASTs are hierarchical trees, not flat TAC tables."
            ],
            answer: "Indirect Triples",
            explanation: "Indirect Triples combine Triples' space efficiency (no explicit temp names) with Quadruples' flexibility (reordering only mutates the small pointer list)."
          },
          {
            id: "cmp-q-icg-2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "DAG Node Counting",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many **unique internal operator nodes** (and total DAG nodes, counting initial variable leaves) exist in the basic-block DAG for:\n`t1 = b + c;  t2 = a - d;  t3 = b + c;  t4 = a - d;`?",
            options: [
              "4 operator nodes, 8 total nodes",
              "2 operator nodes, 6 total nodes",
              "3 operator nodes, 7 total nodes",
              "2 operator nodes, 4 total nodes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Fails to merge the duplicate `b + c` and `a - d` expressions (neither `a, b, c, d` is modified).",
              "Correct. Distinct leaves = `{a, b, c, d}` (4 nodes). Distinct ops = `+(b,c)` labeled `{t1, t3}` and `-(a,d)` labeled `{t2, t4}` (2 nodes). Total = `4 + 2 = 6` DAG nodes!",
              "Incorrect. Both pairs are completely unchanged; no 3rd operator is needed.",
              "Incorrect. Forgets to count the 4 leaf operand nodes `{a, b, c, d}`."
            ],
            answer: "2 operator nodes, 6 total nodes",
            explanation: "Since none of `a, b, c, d` are overwritten, `t3` attaches to `+(b,c)` and `t4` attaches to `-(a,d)`. Result: 4 leaves + 2 internal op nodes = **6 nodes**."
          },
          {
            id: "cmp-q-icg-3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Minimum TAC Temporaries",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Convert `x = (a + b) * (c - d) + (e / f)` into Three-Address Code. What is the **minimum number of temporary variables** needed if temporaries may be reused once their value is dead?",
            options: ["1", "2", "3", "4"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. You need at least 2 live values simultaneously to multiply `(a+b)` by `(c-d)`.",
              "Correct. Trace: `t1 = a + b; t2 = c - d; t1 = t1 * t2; t2 = e / f; x = t1 + t2;` — only **2 temps (`t1, t2`)** needed!",
              "Incorrect. 3 avoids reusing `t1`/`t2` immediately; optimal reuse needs just 2.",
              "Incorrect. 4 allocates a brand-new temp for every binary operator without reuse."
            ],
            answer: "2",
            explanation: "Because `t1` and `t2` can be overwritten immediately after `t1 = t1 * t2`, `(e / f)` reuses `t2`, and the final result writes straight into `x` — total = **2 temporaries**."
          },
          {
            id: "cmp-q-icg-4",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Backpatching",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "When backpatching the short-circuit boolean expression `B → B₁ || M B₂` (where `M` records the start address of `B₂`'s code), which exact actions are executed?",
            options: [
              "`backpatch(B₁.truelist, M.instr)`; `B.truelist = B₂.truelist`; `B.falselist = merge(B₁.falselist, B₂.falselist)`",
              "`backpatch(B₁.falselist, M.instr)`; `B.truelist = merge(B₁.truelist, B₂.truelist)`; `B.falselist = B₂.falselist`",
              "`backpatch(B₁.truelist, M.instr)`; `backpatch(B₁.falselist, M.instr)`",
              "Swap `B₁.truelist` and `B₁.falselist`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. That is the rule for logical **AND (`&&`)**, not OR (`||`).",
              "Correct. For `B₁ || B₂`, `B₂` runs *only if* `B₁` is **false** (`backpatch(B₁.falselist, M.instr)`). Overall expression is true if either succeeds (`merge` truelists), false only if `B₂` fails.",
              "Incorrect. Jumping to `B₂` on both true and false destroys short-circuit semantics.",
              "Incorrect. Swapping truelist and falselist is the rule for logical **NOT (`!B₁`)**."
            ],
            answer: "`backpatch(B₁.falselist, M.instr)`; `B.truelist = merge(B₁.truelist, B₂.truelist)`; `B.falselist = B₂.falselist`",
            explanation: "In short-circuit `||`, a true `B₁` immediately exits to the true target (merged into `B.truelist`), whereas a false `B₁` falls through to evaluate `B₂` at `M.instr`."
          },
          {
            id: "cmp-q-icg-5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "SSA Form",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): In Static Single Assignment (SSA) form, a variable inside a `for` loop body can never change its runtime value across loop iterations.\nReason (R): SSA form requires every variable name to be assigned exactly once in the static program text, using `φ`-functions at loop headers/merge points.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect. A is false—SSA is a *static* textual property, not a runtime immutability ban on loops!",
              "Incorrect. A is false.",
              "Incorrect. A is false and R is true.",
              "Correct. Dynamic values change on every loop iteration via `i₂ = φ(i₀, i₃); i₃ = i₂ + 1;`, even though statically each variable name (`i₀`, `i₂`, `i₃`) has exactly one assignment site."
            ],
            answer: "A is false, but R is true.",
            explanation: "SSA constrains the *static IR text* (one definition site per variable name). At runtime inside a loop, `i₂ = φ(i₀, i₃)` receives a fresh value on every iteration."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 8. CODE OPTIMIZATION (MACHINE-INDEPENDENT, LOOP & PEEPHOLE)
      // ------------------------------------------------------------------------
      {
        id: "cmp-optimization",
        title: "Code Optimization: Machine-Independent, Loop & Peephole",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Code Optimization",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Identifying exact optimization applied to IR snippets, constant folding vs prop, loop transforms, peephole" },
          { exam: "TRE", priority: "Moderate", note: "Machine-independent vs dependent optimizations, dead code, strength reduction" },
          { exam: "SEBI", priority: "Low", note: "Conceptual overview of compiler optimizations" },
          { exam: "RBI", priority: "Low", note: "Rare; conceptual only" }
        ],
        syllabusTags: [
          "Code Optimization",
          "Machine-Independent vs Dependent",
          "Constant Folding & Propagation",
          "Dead Code & CSE",
          "Loop-Invariant Code Motion",
          "Strength Reduction & Induction Variables",
          "Peephole Optimization"
        ],
        definition:
          "**Code optimization** systematically transforms a program's IR or target assembly into an **observably equivalent** program that runs **faster**, consumes **less memory/code size**, or uses **less power**. Transformations divide into **Machine-Independent** optimizations (operating on IR/TAC regardless of CPU) and **Machine-Dependent** optimizations (register allocation, instruction scheduling, and target **peephole** rules).",
        whyItExists:
          "Programmers write readable code—nested array indexing (`a[i]`), named constants (`PI * 2`), repeated expressions, and defensive helper checks—which naive AST-to-assembly lowering translates into redundant multiplies, memory reloads, and dead branches. Because real programs spend ~90% of CPU time inside ~10% of code (inner **loops**), automated compiler optimizations deliver massive speedups safely without sacrificing human maintainability.",
        howItWorks:
          "1. **Machine-Independent Local / Global Optimizations (IR Level)**:\n   - **Constant Folding**: Evaluates constant expressions at **compile time** (`x = 3 + 4 * 5` → `x = 23`; `60.0 / 2.0` → `30.0`).\n   - **Constant Propagation**: Substitutes a *known constant value* of a variable into downstream uses (`x = 5; y = x + 3;` → `x = 5; y = 8;` after folding!).\n   - **Copy Propagation**: After `x = y`, replaces later uses of `x` with `y` (while neither changes), exposing dead copies for removal.\n   - **Common Subexpression Elimination (CSE)**: Computes a repeated expression `E` once and reuses its temp (`t1 = a + b; ... t2 = a + b` → `t2 = t1`, if `a, b` unchanged along **all** paths to the second site!).\n   - **Dead-Code Elimination (DCE)**: Removes assignments whose result is **never read again** (not live), plus **unreachable code** (e.g., statements after `return` or inside `if (0) { ... }`).\n   - **Algebraic Simplification**: Uses identities (`x + 0 → x`, `x * 1 → x`, `x * 0 → 0`, `x - x → 0` — *caution*: floating-point `NaN`/`-0.0`!).\n\n2. **Loop Optimizations (Highest Runtime Payoff!)**:\n   - **Loop-Invariant Code Motion (LICM / Frequency Reduction)**: Moves computations producing the **exact same value on every iteration** *outside* the loop into the **preheader** (e.g., `while (i < n) { x = y + z; ... }` → hoist `x = y + z` before the loop if `y, z` aren't modified inside, watching out for **exceptions** when loop executes 0 times!).\n   - **Strength Reduction**: Replaces an expensive operator (multiply, divide, power) with a cheaper equivalent (addition, bit-shift): `i * 4` → `i << 2`, or inside a loop `t = 4 * i` → `t = t + 4`!\n   - **Induction Variable Elimination**: If `i` increments by 1 and `t = 4 * i` tracks `i` in lockstep (after strength reduction: `t = t + 4`), drop `i` completely and rewrite the loop condition `if (i < n)` → `if (t < 4 * n)`!\n   - **Loop Unrolling**: Replicates loop body *k* times (`k = 2, 4`), slashing branch/increment overhead and exposing instruction-level parallelism (trade-off: larger code size / I-cache pressure).\n   - **Loop Fusion (Jamming)**: Merges two adjacent loops with the **same trip count** and no carried dependency into one loop (better cache locality, half the branch overhead).\n   - **Loop Fission (Distribution)**: Splits one large loop into two smaller loops to reduce register pressure or enable SIMD vectorization.\n   - **Loop Interchange**: Swaps outer/inner loops so memory accesses become **row-major / stride-1** (huge cache-hit win in C/C++ arrays!).\n\n3. **Machine-Dependent & Peephole Optimization (Target Level)**:\n   - A **peephole** is a tiny sliding window (2–5 consecutive target instructions) scanning generated assembly repeatedly until fixed point:\n     1. **Redundant Load/Store Elimination**: `MOV R0, a; MOV a, R0` → drop the second `MOV` (unless a branch label targets it!).\n     2. **Unreachable Code Removal**: drop instructions after an unconditional `JMP` until the next label.\n     3. **Flow-of-Control Optimization**: jump-to-jump threading (`goto L1; ... L1: goto L2` → `goto L2`).\n     4. **Strength Reduction & Algebraic Idioms**: `MUL R1, #2` → `SHL R1, #1`; `ADD R1, #0` → delete.\n     5. **Use of Machine Idioms**: `ADD R1, #1` → `INC R1` or fused multiply-add (`FMA`) / auto-increment addressing.\n\n4. **Ordering Synergy (Iterative Optimization Pipeline!)**:\n   One optimization enables the next: `Constant Folding` → `Constant Prop` → `Fold again` → `Unreachable branch pruned` → `Copy Prop` → `Dead Code Elimination`! That is why production compilers run passes iteratively inside a fixpoint loop.",
        keyDetails: [
          "**Constant Folding vs Constant Propagation**: Folding evaluates `3 * 4 → 12` (pure literals); Propagation replaces variable `x` with known `5` (`x = 5; y = x + 1` → prop makes `y = 5 + 1`, folding makes `y = 6`!).",
          "**Copy Prop Does NOT Eliminate by Itself**: Copy propagation replaces uses of `u` with `v` after `u = v`; it is **Dead-Code Elimination** that subsequently deletes the now-unused `u = v` line!",
          "**LICM Safety Trap**: Hoisting `t = a / b` out of `while (cond)` when `cond` could be **false initially** might trigger a division-by-zero crash that the original program never executed! Compilers guard hoisting (or check loop executes ≥ 1 time).",
          "**Strength Reduction Inside Loops**: Replacing `t = 4 * i` (multiplication) with `t = t + 4` (addition) is **Strength Reduction**; subsequently removing `i` altogether is **Induction Variable Elimination**.",
          "**Dead vs Unreachable Code**: *Dead code* executes possibly, computing a value that is never used. *Unreachable code* can never be reached by any control-flow path (e.g., code after `return`).",
          "**Machine-Independent vs Dependent**: Constant folding, CSE, LICM, induction vars = **Machine-Independent**. Peephole, register allocation, instruction scheduling, auto-inc idioms = **Machine-Dependent**."
        ],
        workedExample: {
          title: "Step-by-Step Optimization Pipeline on a Loop Kernel",
          scenario:
            "Original IR:\n  n = 10;\n  sum = 0;\n  i = 0;\n  L1: if i >= n goto L2\n      stride = 2 * 2;\n      t1 = stride * i;\n      t2 = t1;\n      t3 = A[t2];\n      sum = sum + t3;\n      i = i + 1;\n      goto L1\n  L2: return sum;\n\nPass 1 — Constant Folding:        `stride = 2 * 2` → `stride = 4`.\nPass 2 — Constant Prop + LICM:    `stride = 4` hoisted out of loop into preheader; `n` propagated to `if i >= 10 goto L2`.\nPass 3 — Copy Propagation + DCE:  `t2 = t1` replaced → `t3 = A[t1]`; `t2` becomes dead & deleted.\nPass 4 — Strength Reduction:      Introduce `t1 = 0` before loop, replace `t1 = 4 * i` with `t1 = t1 + 4` at bottom of loop.\nPass 5 — Induction Var Elim:      Replace `if i >= 10 goto L2` with `if t1 >= 40 goto L2`; delete `i = 0` and `i = i + 1` completely!\n\nFinal Optimized IR:\n  sum = 0;  t1 = 0;\n  L1: if t1 >= 40 goto L2\n      sum = sum + A[t1];\n      t1 = t1 + 4;\n      goto L1\n  L2: return sum;",
          expectedOutcome:
            "From 7 instructions per iteration (including 2 multiplies and 1 redundant copy), the loop drops to just 4 instructions with zero multiplications and zero separate loop counter `i`."
        },
        visual: {
          title: "Iterative Optimization Pipeline: Transforming the Loop Body",
          caption: "Each optimization pass unlocks the next—showing live IR inside the loop body across 5 consecutive phases.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "0. Original IR (7 ops/iter)",
                statusNote: "2 multiplies, redundant copy",
                cells: [
                  { label: "stride=2*2", highlight: "warn" },
                  { label: "t1=stride*i", highlight: "warn" },
                  { label: "t2=t1", highlight: "dim" },
                  { label: "t3=A[t2]" },
                  { label: "sum+=t3" },
                  { label: "i=i+1" }
                ]
              },
              {
                stepTitle: "1. Constant Fold + LICM",
                statusNote: "stride=4 hoisted out",
                cells: [
                  { label: "t1=4*i", highlight: "warn" },
                  { label: "t2=t1", highlight: "dim" },
                  { label: "t3=A[t2]" },
                  { label: "sum+=t3" },
                  { label: "i=i+1" }
                ]
              },
              {
                stepTitle: "2. Copy Prop + DCE",
                statusNote: "t2 eliminated",
                cells: [
                  { label: "t1=4*i", highlight: "warn" },
                  { label: "t3=A[t1]", highlight: "accent" },
                  { label: "sum+=t3" },
                  { label: "i=i+1" }
                ]
              },
              {
                stepTitle: "3. Strength Reduction",
                statusNote: "mul → add (+4)",
                cells: [
                  { label: "t3=A[t1]" },
                  { label: "sum+=t3" },
                  { label: "t1=t1+4", highlight: "success" },
                  { label: "i=i+1", highlight: "dim" }
                ]
              },
              {
                stepTitle: "4. Induction Var Elim",
                statusNote: "i dropped! cond: t1>=40",
                cells: [
                  { label: "sum+=A[t1]", highlight: "success" },
                  { label: "t1=t1+4", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Hoisted `stride=4`", desc: "Folding exposed a loop-invariant constant so LICM moved it out of the loop body completely." },
            { label: "Dropped `t2`", desc: "Copy propagation replaced `t2` with `t1`, allowing Dead-Code Elimination to delete `t2 = t1`." },
            { label: "Replaced `i` by `t1`", desc: "Strength reduction turned `4*i` into `t1 += 4`; induction-variable elimination removed `i` and rewrote the loop exit test." }
          ],
          walkthroughSteps: [
            "Start with unoptimized IR containing `stride = 2 * 2`, `t1 = stride * i`, and `t2 = t1`.",
            "Constant folding reduces `2 * 2` to `4`, then LICM moves `stride = 4` to the loop preheader.",
            "Copy propagation substitutes `t1` for `t2` inside `A[t2]`, turning `t2 = t1` dead so DCE deletes it.",
            "Strength reduction turns `t1 = 4 * i` into incremental `t1 = t1 + 4`, enabling Induction Variable Elimination to drop `i`."
          ]
        },
        comparisonTable: {
          title: "Loop & Local Optimization Quick-Reference",
          headers: ["Optimization", "Scope / Type", "Before", "After"],
          rows: [
            ["Constant Folding", "Local / Mach-Indep", "`x = 1024 * 8;`", "`x = 8192;`"],
            ["Constant Propagation", "Global / Mach-Indep", "`a = 5; b = a + c;`", "`a = 5; b = 5 + c;`"],
            ["Copy Propagation", "Local-Global / Mach-Indep", "`x = y; z = x + 1;`", "`x = y; z = y + 1;`"],
            ["CSE", "Local-Global / Mach-Indep", "`p = a+b; q = a+b;`", "`p = a+b; q = p;`"],
            ["LICM (Code Motion)", "Loop / Mach-Indep", "`for(i) { c = x*y; ... }`", "`c = x*y; for(i) { ... }`"],
            ["Strength Reduction", "Loop-Local / Both", "`t = 8 * i` / `x * 2`", "`t = t + 8` / `x << 1`"],
            ["Loop Fusion (Jamming)", "Loop / Mach-Indep", "2 adjacent loops over `0..n`", "1 combined loop over `0..n`"],
            ["Peephole (Jump Thread)", "Window / Mach-Dep", "`JMP L1; ... L1: JMP L2`", "`JMP L2;`"]
          ]
        },
        examples: [
          {
            title: "Peephole Optimization Window Pass (Before vs After x86-Style ASM)",
            description: "Sliding a 2–3 instruction peephole cleans redundant loads/stores, jump chains, and expensive multiplies.",
            language: "text",
            code: "--- Before Peephole ---                  --- After Peephole ---\n  MOV  R0, x                             MOV  R0, x\n  MOV  x, R0          ; redundant!       ; (deleted)\n  MUL  R0, #4         ; slow mul         SHL  R0, #2        ; fast shift\n  ADD  R0, #0         ; identity         ; (deleted)\n  JMP  L1                                JMP  L2            ; threaded!\n  MOV  R1, #99        ; unreachable      ; (deleted)\nL1:\n  JMP  L2\nL2:\n  RET                                    L2: RET"
          }
        ],
        prosCons: {
          advantages: [
            "Delivers dramatic speedups (often 2×–10× on tight numerical loops) with zero source-code clutter.",
            "Machine-independent optimizations automatically benefit every CPU backend.",
            "Peephole passes catch trivial target inefficiencies left over from mechanical code generation."
          ],
          disadvantages: [
            "Heavy optimizations (`-O3`) increase compile time and can complicate line-by-line source debugging.",
            "Aggressive loop unrolling/inlining inflates binary size and can hurt I-cache hit rates.",
            "Floating-point associativity/NaN rules and `volatile` memory restrict transformations."
          ],
          useCases: [
            "Production optimizing flags (`gcc -O2/-O3`, `clang -Os`, `rustc --release`).",
            "JIT compilers (HotSpot C2, V8 TurboFan) specializing hot runtime loops."
          ]
        },
        examPoints: [
          "**Classic Trap — Constant Folding vs Propagation**: `a = 2 + 3` is **folding**. Using `a = 5` inside `b = a + 1` to get `b = 5 + 1` is **propagation**; then turning `5 + 1 → 6` is **folding** again!",
          "**Code Motion + `0` Iterations Trap**: Never blindly hoist `x = a / b` out of a `while` loop that could run 0 times—doing so could introduce a runtime divide-by-zero exception absent from the original program.",
          "**Loop Interchange & Row-Major Cache**: For C/C++ 2D arrays `A[i][j]`, putting `i` outer and `j` inner gives **stride-1** spatial locality; reversing them causes cache thrashing!",
          "**Peephole Optimization IS Machine-Dependent**: It operates directly on target assembly inside a tiny sliding window (2–5 instructions), iterating because deleting one instruction often exposes the next pattern.",
          "**Redundant `MOV R0, x; MOV x, R0` Safety Check**: You may delete `MOV x, R0` **ONLY** if it has **no branch label** attached to it (otherwise jumping straight to `MOV x, R0` would skip `MOV R0, x`!).",
          "**Induction Variable Definition**: `j` is an induction variable of a loop if every time `j` changes, it is incremented/decremented by a constant (basic IV), or defined as a linear function `c1 * i + c2` of a basic IV `i` (derived IV)."
        ],
        relatedConceptIds: ["cmp-icg-tac", "cmp-codegen", "cmp-arch-phases"],
        quickRevision: [
          {
            id: "cmp-q-opt-1",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "Constant Folding vs Propagation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A compiler transforms:\n`x = 4 * 5;  y = x + 10;`  →  `x = 20;  y = 20 + 10;`  →  `x = 20;  y = 30;`\nWhich exact sequence of optimizations was applied in these two arrows?",
            options: [
              "Step 1: Constant folding + propagation;  Step 2: Constant folding",
              "Step 1: Copy propagation;  Step 2: Strength reduction",
              "Step 1: Common subexpression elimination;  Step 2: Dead-code elimination",
              "Step 1: LICM;  Step 2: Peephole optimization"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `4 * 5 → 20` is folding; substituting `20` into `y = x + 10` is propagation; evaluating `20 + 10 → 30` is folding again!",
              "Incorrect. Copy propagation replaces variable-to-variable copies (`x = y`), not literal constants, and strength reduction replaces expensive ops (`*` → `<<`).",
              "Incorrect. No repeated subexpression exists and no instruction was deleted.",
              "Incorrect. There is no loop and no target assembly peephole window."
            ],
            answer: "Step 1: Constant folding + propagation;  Step 2: Constant folding",
            explanation: "Evaluating pure literal expressions at compile time is **folding**; replacing variable uses with known constants is **propagation**. Running them iteratively collapses entire constant chains."
          },
          {
            id: "cmp-q-opt-2",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Loop Optimizations",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Replacing `t = 4 * i;` inside a loop (where `i = i + 1;`) with `t = t + 4;` (initialized before the loop), and then deleting `i` entirely by changing `if (i < n)` to `if (t < 4 * n)`, applies which two optimizations?",
            options: [
              "Loop unrolling and Loop fusion",
              "Strength reduction and Induction variable elimination",
              "Dead-code elimination and Constant propagation",
              "Loop interchange and Peephole optimization"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Unrolling duplicates loop bodies; fusion merges two adjacent loops.",
              "Correct. Replacing `*` by `+` inside the loop is **Strength Reduction**; removing the redundant counter `i` in favor of derived variable `t` is **Induction Variable Elimination**.",
              "Incorrect. Neither constant values nor unreachable assignments triggered this rewrite.",
              "Incorrect. No nested loop axes were swapped and this is machine-independent IR."
            ],
            answer: "Strength reduction and Induction variable elimination",
            explanation: "First, **strength reduction** converts multiplication into repeated addition (`t = t + 4`). Second, **induction variable elimination** drops the original lockstep counter `i`."
          },
          {
            id: "cmp-q-opt-3",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Peephole Safety",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A peephole optimizer sees:\n```asm\n    MOV R0, x\nL1: MOV x, R0\n```\nCan it safely delete the instruction `L1: MOV x, R0`?",
            options: [
              "Yes, because `R0` already holds `x` on every possible execution.",
              "No, because another block might jump directly to label `L1` with a different value in `R0`.",
              "Yes, as long as `x` is a global variable.",
              "No, because `MOV` instructions can never be removed by peephole optimization."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Fall-through carries `R0 = x`, *but* a jump to `L1` bypasses `MOV R0, x`!",
              "Correct. Redundant store elimination is valid **only** when the two instructions lie in the same basic block (no intervening jump target label `L1`).",
              "Incorrect. Global visibility makes skipping a valid write to `x` *more* dangerous, not safer.",
              "Incorrect. Unlabeled adjacent `MOV R0, x; MOV x, R0` is the textbook peephole deletion!"
            ],
            answer: "No, because another block might jump directly to label `L1` with a different value in `R0`.",
            explanation: "Peephole pattern `MOV R0, x; MOV x, R0` assumes straight-line execution. Label `L1` starts a new basic block—jumping directly to `L1` could enter with an arbitrary value in `R0`."
          },
          {
            id: "cmp-q-opt-4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Machine-Independent vs Dependent",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which of the following optimizations is **Machine-DEPENDENT**?",
            options: [
              "Common Subexpression Elimination (CSE) on TAC",
              "Loop-Invariant Code Motion (LICM)",
              "Peephole optimization selecting `INC R1` and auto-increment addressing",
              "Constant folding of integer arithmetic"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. CSE on TAC requires zero CPU ISA knowledge.",
              "Incorrect. LICM works identically on IR for any processor.",
              "Correct. Exploiting target-specific opcodes (`INC`), addressing modes, and instruction pipelines is strictly machine-dependent.",
              "Incorrect. Integer constant folding is independent of the target architecture (aside from word width)."
            ],
            answer: "Peephole optimization selecting `INC R1` and auto-increment addressing",
            explanation: "Target idioms (`INC`, `FMA`, `SHL`, auto-increment modes) and register allocation depend entirely on the destination CPU architecture."
          },
          {
            id: "cmp-q-opt-5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Copy Propagation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the main reason optimizing compilers perform **Copy Propagation** (`x = y; z = x + 1;` → `x = y; z = y + 1;`) even though the copy instruction `x = y` is still present right after copy propagation?",
            options: [
              "It halves CPU clock frequency immediately.",
              "It turns the original copy `x = y` into **dead code**, enabling Dead-Code Elimination to remove it in a later pass.",
              "It prevents stack overflow during recursive function calls.",
              "It converts C arrays from row-major to column-major."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Copy propagation has nothing to do with clock frequency.",
              "Correct. Once every use of `x` reads `y` directly, `x` is no longer live after `x = y`, so DCE deletes the assignment cleanly.",
              "Incorrect. Copy propagation operates on scalar assignments, not recursion frames.",
              "Incorrect. Array memory layout is fixed by language semantics."
            ],
            answer: "It turns the original copy `x = y` into **dead code**, enabling Dead-Code Elimination to remove it in a later pass.",
            explanation: "Many compiler transformations are **enabling passes**: copy propagation removes uses of `x` so **DCE** can delete `x = y` and free a register."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 4: RUNTIME, SYMBOL TABLES & CODE GENERATION (2 concepts)
  // ============================================================================
  {
    id: "cmp-t-back",
    title: "4. Runtime Environments, Symbol Tables & Code Gen",
    moduleId: "cmp-mod-back",
    moduleTitle: "Module 4 · Runtime, Symbol Tables & Code Generation",
    summary:
      "Execution-time storage and final machine emission: static/stack/heap allocation, activation records with static (access) vs dynamic (control) links, parameter passing, hash/scoped symbol tables, error recovery strategies, basic blocks and CFGs, liveness analysis equations, Sethi-Ullman register labeling, and graph-coloring register allocation.",
    concepts: [
      // ------------------------------------------------------------------------
      // 9. RUNTIME ENVIRONMENTS, SYMBOL TABLES & ERROR RECOVERY
      // ------------------------------------------------------------------------
      {
        id: "cmp-runtime-symtab",
        title: "Runtime Environments, Symbol Tables & Error Recovery",
        difficulty: "Intermediate",
        estimatedReadMins: 15,
        subtopic: "Runtime, Symbol Tables & Errors",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Static vs dynamic links, activation records, parameter passing, static vs dynamic scoping, storage allocation" },
          { exam: "TRE", priority: "Moderate", note: "Stack vs heap allocation, symbol table DS, panic-mode error recovery" },
          { exam: "SEBI", priority: "Low", note: "Conceptual stack/heap memory and compiler symbol table role" },
          { exam: "RBI", priority: "Low", note: "Basic terminology of runtime errors vs compile errors" }
        ],
        syllabusTags: [
          "Runtime Environments",
          "Activation Records",
          "Static vs Dynamic Links",
          "Stack Heap Static Allocation",
          "Symbol Tables",
          "Error Handling & Recovery"
        ],
        definition:
          "The **runtime environment** manages memory layout during execution—partitioned into **Static (data/BSS)**, **Stack (activation records / frames)**, and **Heap (dynamic allocation)**—enabling recursion and nested scopes via **dynamic (control) links** and **static (access) links**. Alongside it, the **Symbol Table** provides fast **O(1)** scoped identifier lookup throughout compilation, and the **Error Handler** classifies and recovers from faults so multiple bugs are reported in one compile.",
        whyItExists:
          "Languages with recursion, local variables, nested procedures (Pascal/Python/JS closures), and dynamic allocation (`malloc`/`new`) cannot assign a single fixed memory address to every variable at compile time. Activation records allow **multiple live calls** of the same function simultaneously; symbol tables resolve shadowed names accurately in lexical scope; and structured error recovery prevents a single missing semicolon from triggering 200 cascading bogus errors.",
        howItWorks:
          "1. **Three Storage Allocation Strategies**:\n   - **Static Allocation**: Fixed addresses decided at compile time (`global`, `static` variables). *Fast, zero runtime overhead*, **NO recursion**, no runtime-sized arrays (e.g., classic Fortran 77).\n   - **Stack Allocation**: Each function call pushes an **Activation Record (Stack Frame)**; returns pop it (LIFO). *Supports recursion!* Cannot hold data that outlives the returning call (dangling pointer if you return `&local`!).\n   - **Heap Allocation**: Arbitrary-lifetime dynamic blocks (`malloc`/`free`, `new`/GC). Supports closures, linked lists, objects outliving callers; requires allocator metadata or **Garbage Collection** (and risks fragmentation/leaks).\n\n2. **Anatomy of an Activation Record (Stack Frame)**:\n   Contains: **(a) Actual Parameters** · **(b) Returned Value** slot · **(c) Control Link (Dynamic Link)** (saved caller's frame pointer `FP`/`RBP` to restore on `return`) · **(d) Access Link (Static Link)** (pointer to the activation record of the **lexically enclosing** function to read non-local variables in nested scopes!) · **(e) Saved Machine Status** (return address `PC`, callee-saved registers) · **(f) Local Data & Temporaries**.\n   - *Exam Gold*: **Dynamic link** points to the **caller** (follows runtime call chain). **Static link** points to the **most recent frame of the lexically enclosing parent function** (follows compile-time nesting chain!). **Display** = array `d[0..k]` caching the static link at each nesting depth for **O(1)** non-local access instead of chasing `h` static-link hops!\n\n3. **Parameter Passing (Quick GATE Review)**:\n   - **Call-by-Value**: Copies value; caller untouched.\n   - **Call-by-Reference**: Passes lvalue address; mutations affect caller immediately (aliasing possible).\n   - **Call-by-Value-Result (Copy-In/Copy-Out)**: Copies in on entry, copies back on exit — differs from Call-by-Reference when **aliased** (e.g., `swap(a, a)` or passing global `g` alongside `f(g)`)!\n   - **Call-by-Name (Macro/Thunk)**: Substitutes argument expression textually (with variable capture avoided via renaming); re-evaluates on *every* use (classic failure: `swap(i, A[i])`!).\n\n4. **Symbol Table Data Structures & Scoped Lookup**:\n   - **Linear List / Unordered Array**: Insert O(1) (ignoring dup check), lookup O(n) — too slow for large programs.\n   - **Balanced BST / Red-Black Tree**: Lookup/insert O(log n), sorted order.\n   - **Hash Table with Chaining (Industry Standard)**: Average **O(1)** lookup & insert! Worst-case O(n) if poorly hashed.\n   - **Lexical Scope Handling**: Either a **stack of per-scope hash tables** (push on `{`, pop on `}`, search top→bottom for nearest shadowing declaration) OR **one global hash table** chained by scope ID / shadowed-entry pointer (pop all entries of current scope on `}`).\n\n5. **Error Handling & the 4 Recovery Strategies (Know All 4!)**:\n   - Error classes: **Lexical** (invalid char, unterminated string) · **Syntax** (missing `;`, unmatched `)`) · **Semantic** (type mismatch, undeclared var) · **Logical** (infinite loop, wrong operator `=` vs `==` — compiler only *warns*, cannot prove intent!).\n   - **4 Recovery Strategies**:\n     1. **Panic-Mode Recovery**: Discard input tokens until a **synchronizing token** (`;`, `}`, `end`) is found. *Simplest, guaranteed to terminate (never infinite-loops)*, widely used, may skip valid errors.\n     2. **Phrase-Level Recovery**: Perform a local edit on remaining input (e.g., replace `,` with `;`, insert missing `;`, delete extra token). *Risk*: poorly chosen replacement can cause **infinite loops**!\n     3. **Error Productions**: Explicitly augment the CFG with common programmer mistakes (`stmt → expr` missing `;`, or `a := b` in C) so the parser emits custom helpful diagnostics.\n     4. **Global Correction**: Theoretically computes the **minimum edit distance** (insertions/deletions/changes) to turn invalid input into the closest valid program. *NP/cubic too expensive* in practice — theoretical benchmark only!",
        keyDetails: [
          "**Static (Access) Link vs Dynamic (Control) Link**: **Dynamic** = *who called me* (restored on `return`). **Static** = *where my code was lexically defined* (used to read outer-scope non-local vars). In C (no nested functions), static links aren't needed!",
          "**Static Scope vs Dynamic Scope**: *Static (lexical)* scoping resolves free vars via the **program text** (static links). *Dynamic* scoping resolves free vars via the **runtime call stack** (dynamic links — e.g., classic Lisp, Bash).",
          "**Can Recursion Work with Static Allocation?** **NO** — every call would overwrite the single fixed memory slot for locals and return address!",
          "**Dangling Reference Trap**: Returning `&local_var` from a stack-allocated function creates a dangling pointer once that activation record is popped on `return`.",
          "**Symbol Table Scope Lookup Complexity**: Stack of hash tables searches innermost → outermost scope: `O(d)` average where `d` = lexical nesting depth (`O(1)` per scope).",
          "**Panic-Mode Guarantee**: Panic-mode is the **only** simple recovery strategy guaranteed never to enter an infinite loop; **Phrase-level** *can* loop if careless; **Global correction** is too slow for production compilers."
        ],
        workedExample: {
          title: "Static Link vs Dynamic Link Trace for Nested Functions (`main` → `P` → `Q` → `P`)",
          scenario:
            "Lexical nesting (Pascal-style):\n  program main  (depth 0):  var x = 1;\n    proc P()    (depth 1):  var a = 2;  print(x);\n      proc Q()  (depth 2):  var b = 3;  if (b > 0) P();\n  Execution call sequence:\n    1. main() [AR1, depth 0] calls P() [AR2, depth 1]\n    2. P() [AR2] calls Q() [AR3, depth 2]\n    3. Q() [AR3] calls P() [AR4, depth 1]\n\nLinks inside AR4 (the SECOND call to P):\n  • **Dynamic (Control) Link** → points to **AR3 (`Q`)**, because `Q` called this instance of `P` (so returning from AR4 resumes `Q`).\n  • **Static (Access) Link** → points to **AR1 (`main`)**, because `P` is lexically declared directly inside `main` (depth 0), NOT inside `Q`!\n  • When `AR4` reads `x`, it follows **1 static link** (`AR4 → AR1`) — depth difference = `1 − 0 = 1` hop!\n  • If `Q` (`AR3`, depth 2) reads `a` inside `P`, it follows `1` static link (`AR3 → AR2`, the most recent `P` enclosing `Q`).\n  • Number of static-link hops to reach enclosing ancestor at depth `d_target` from depth `d_cur` = **`d_cur − d_target`**.",
          expectedOutcome:
            "In AR4 (`P` called by `Q`), Dynamic Link = AR3 (`Q`) while Static Link = AR1 (`main`) — proving the two links diverge whenever a nested procedure calls an outer/sibling procedure recursively."
        },
        visual: {
          title: "Activation Records Showing Divergent Dynamic vs Static Links",
          caption: "Call stack `main [AR1] → P [AR2] → Q [AR3] → P [AR4]`: Dynamic links walk straight to caller; AR4's Static link jumps directly to enclosing `main` [AR1].",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "ar4",
                title: "AR4: P() — Second Call (Stack Top)",
                subtitle: "Lexical Depth = 1",
                items: ["local a | saved PC in Q"],
                tone: "accent"
              },
              {
                id: "ar3",
                title: "AR3: Q()",
                subtitle: "Lexical Depth = 2",
                items: ["local b | calls P()"],
                tone: "warn"
              },
              {
                id: "ar2",
                title: "AR2: P() — First Call",
                subtitle: "Lexical Depth = 1",
                items: ["local a | calls Q()"],
                tone: "neutral"
              },
              {
                id: "ar1",
                title: "AR1: main() — Base Frame",
                subtitle: "Lexical Depth = 0",
                items: ["global x = 1"],
                tone: "success"
              }
            ],
            links: [
              { from: "ar4", to: "ar3", label: "Dynamic Link (caller Q)" },
              { from: "ar4", to: "ar1", label: "Static Link (enclosing main!)" },
              { from: "ar3", to: "ar2", label: "Dynamic & Static → P" },
              { from: "ar2", to: "ar1", label: "Dynamic & Static → main" }
            ]
          },
          components: [
            { label: "Dynamic (Control) Link", desc: "Always points to the immediately preceding stack frame (caller), enabling `return` to restore `FP`." },
            { label: "Static (Access) Link", desc: "Points to the latest frame of the *lexically enclosing* procedure—AR4 skips AR3 and AR2 to reach `main` [AR1] directly!" },
            { label: "Display Optimization", desc: "Replaces multi-hop static link traversal with an array `Display[0..maxDepth]` giving O(1) non-local lookup." }
          ],
          walkthroughSteps: [
            "`main()` starts at the bottom of the stack (`AR1`, depth 0) holding `x = 1`.",
            "`main` calls `P()` (`AR2`, depth 1); both links point to `AR1`.",
            "`P` calls nested `Q()` (`AR3`, depth 2); both links point to `AR2`.",
            "`Q` calls `P()` recursively (`AR4`, depth 1). Its Dynamic Link points to caller `AR3 (Q)`, while its Static Link jumps directly to `AR1 (main)`!"
          ]
        },
        comparisonTable: {
          title: "Error Recovery Strategies & Symbol Table Data Structures",
          headers: ["Strategy / DS", "Core Mechanism", "Time / Overhead", "Key Caveat / Exam Fact"],
          rows: [
            ["Panic-Mode Recovery", "Skip tokens until sync set (`;`, `}`)", "Fast, minimal state", "Never infinite-loops; widely used in Yacc/GCC"],
            ["Phrase-Level Recovery", "Local edit (insert `;`, delete token)", "Fast", "Careless edits can trigger infinite loop"],
            ["Error Productions", "Add buggy rules to CFG explicitly", "Extra grammar rules", "Great UX messages; only covers anticipated typos"],
            ["Global Correction", "Minimum edit distance to valid program", "Impractical (O(n³)+)", "Theoretical lower-bound benchmark only"],
            ["Symbol Table: Linear List", "Append entries sequentially", "Lookup O(n), Insert O(1)", "Only viable for tiny toy compilers"],
            ["Symbol Table: Hash + Scope", "Chained hash table per/with scope ID", "Avg O(1) per scope", "Standard in real compilers; watch collisions"]
          ]
        },
        examples: [
          {
            title: "Scoped Hash Symbol Table Lookup (Python)",
            description: "Models lexical scoping across nested `{ ... }` blocks via a stack of hash dictionaries.",
            language: "python",
            code: "class ScopedSymbolTable:\n    def __init__(self):\n        self.scopes = [{}]  # global scope\n\n    def enter_scope(self): self.scopes.append({})\n    def exit_scope(self):  self.scopes.pop()\n    def declare(self, name, dtype):\n        if name in self.scopes[-1]:\n            raise ValueError(f'Redeclaration of {name} in same scope')\n        self.scopes[-1][name] = dtype\n    def lookup(self, name):\n        for scope in reversed(self.scopes):  # inner -> outer\n            if name in scope:\n                return scope[name]\n        raise NameError(f'Undeclared identifier {name}')\n\nst = ScopedSymbolTable()\nst.declare('x', 'int')\nst.enter_scope()\nst.declare('x', 'float')      # shadows outer int x\nprint('Inner x:', st.lookup('x'))\nst.exit_scope()\nprint('Outer x:', st.lookup('x'))",
            output: "Inner x: float\nOuter x: int"
          }
        ],
        prosCons: {
          advantages: [
            "Stack-allocated activation records support fast O(1) recursion and automatic local cleanup.",
            "Static links and Displays allow clean nested lexical scoping across arbitrary nesting depths.",
            "Hash-based symbol tables deliver near-constant-time identifier resolution across huge codebases."
          ],
          disadvantages: [
            "Stack frames cannot retain objects that escape a returning function (requires heap/escape analysis).",
            "Deep static-link chains add indirection overhead compared to a Display array.",
            "Manual heap management risks leaks and fragmentation without GC or ownership rules."
          ],
          useCases: [
            "C/C++/Rust native call stacks (dynamic links + stack allocation).",
            "Lexically nested languages (Pascal, Ada, Python/JS closures using heap-promoted environments).",
            "Compilers using Yacc `error ';'` panic-mode synchronization."
          ]
        },
        examPoints: [
          "**Static vs Dynamic Scoping MCQ Formula**: When `main` calls `P` which calls `Q` which reads `x` (declared in both `main` and `P`), **Static Scoping** reads `x` from `Q`'s **lexical parent**; **Dynamic Scoping** reads `x` from the **most recent caller on the stack** defining `x`!",
          "**Static Allocation Disqualifiers**: A language using **pure static allocation** cannot support (1) recursion, (2) dynamic data structures whose size is known only at runtime, or (3) variable-length arrays.",
          "**Call-by-Value-Result vs Call-by-Reference Trap**: Output differs whenever two parameters **alias the same memory location** (e.g., global `g` passed to `f(g)` where `f` updates both `g` and its parameter `x`!).",
          "**Dangling Pointer vs Memory Leak**: *Dangling pointer* = pointer still references freed/popped memory. *Memory leak* = allocated heap block has zero remaining live pointers referencing it.",
          "**Number of Static-Link Hops**: Accessing a variable at nesting depth `d_decl` from a function at depth `d_use` follows exactly **`d_use − d_decl`** static links (with a Display: **1 array lookup**!).",
          "**Panic-Mode vs Global Correction**: Remember **Panic-mode** = synchronizing tokens, fast, no loops; **Global correction** = min-edit-distance, impractical."
        ],
        relatedConceptIds: ["cmp-arch-phases", "cmp-lexical", "cmp-codegen"],
        quickRevision: [
          {
            id: "cmp-q-rt-1",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Static vs Dynamic Links",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a lexically scoped language, `main` (depth 0) defines procedures `A` (depth 1) and `B` (depth 2, nested inside `A`). At runtime, `main` calls `A` (`AR2`), `A` calls `B` (`AR3`), and `B` calls `A` (`AR4`). Where do the **Dynamic Link** and **Static Link** of `AR4` point?",
            options: [
              "Dynamic → `AR3 (B)`, Static → `AR3 (B)`",
              "Dynamic → `AR3 (B)`, Static → `AR1 (main)`",
              "Dynamic → `AR2 (A)`, Static → `AR1 (main)`",
              "Dynamic → `AR1 (main)`, Static → `AR2 (A)`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `B` is NOT `A`'s lexical parent—`A` is declared inside `main`, not `B`.",
              "Correct. Dynamic link points to the runtime caller (`B` in `AR3`). Static link points to the lexically enclosing parent (`main` in `AR1`).",
              "Incorrect. `A` did not call `AR4` directly; `B` called it.",
              "Incorrect. Reverses both links incorrectly."
            ],
            answer: "Dynamic → `AR3 (B)`, Static → `AR1 (main)`",
            explanation: "Dynamic (control) links trace the runtime caller chain (`AR4 → AR3`). Static (access) links trace compile-time lexical nesting (`A` is declared inside `main`, so `AR4 → AR1`)."
          },
          {
            id: "cmp-q-rt-2",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Parameter Passing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is printed under **Call-by-Reference** vs **Call-by-Value-Result** (copy-in/copy-out)?",
            codeSnippet: {
              language: "c",
              code: "int g = 10;\nvoid f(int x) {\n    x = x + 5;\n    g = g + 2;\n}\nint main() { f(g); printf(\"%d\", g); }"
            },
            options: [
              "Ref: 17, Value-Result: 15",
              "Ref: 15, Value-Result: 17",
              "Ref: 17, Value-Result: 17",
              "Ref: 12, Value-Result: 15"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Under Call-by-Reference, `x` aliases `g`: `g` becomes 15, then `g = g + 2` makes `g = 17`. Under Value-Result, `x` starts at 10 → becomes 15 locally, `g` becomes 12, then on exit `x` (15) copies back over `g`, yielding **15**!",
              "Incorrect. Values are swapped between the two conventions.",
              "Incorrect. Value-Result overwrites `g = 12` with local copy `x = 15` on function return.",
              "Incorrect. Both ignore `x = x + 5` under Call-by-Reference."
            ],
            answer: "Ref: 17, Value-Result: 15",
            explanation: "Aliasing between formal `x` and global `g` exposes the difference: Reference mutates `g` live (`10→15→17`), while Value-Result buffers `x=15` locally and overwrites `g` (`12→15`) upon return."
          },
          {
            id: "cmp-q-rt-3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Storage Allocation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why can a language that relies strictly on **static storage allocation** NOT support recursive functions?",
            options: [
              "Static memory is read-only and forbids variable updates.",
              "Each recursive call needs its own separate activation record for locals and return addresses, which a single fixed slot overwrites.",
              "Hash tables cannot store recursive function names.",
              "Static variables are deleted on every `if` branch exit."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Static data segments (`.data`/`.bss`) are read-write.",
              "Correct. Static allocation reserves exactly one fixed memory location per procedure—a second active invocation would clobber the first call's locals and return address.",
              "Incorrect. Symbol tables store one entry per function definition regardless of recursion.",
              "Incorrect. Static variables persist for the entire program lifetime."
            ],
            answer: "Each recursive call needs its own separate activation record for locals and return addresses, which a single fixed slot overwrites.",
            explanation: "Recursion requires multiple simultaneous instances of a function's locals and return address, which necessitates **stack** (or heap) allocation."
          },
          {
            id: "cmp-q-rt-4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Error Recovery Strategies",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which syntax error recovery strategy discards incoming tokens until finding a designated **synchronizing token** (such as `;` or `}`), guaranteeing termination without entering an infinite loop?",
            options: [
              "Phrase-level recovery",
              "Panic-mode recovery",
              "Error productions",
              "Global correction"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Phrase-level makes local edits (like inserting `;`) and *can* loop infinitely if not carefully guarded.",
              "Correct. Panic-mode skips tokens forward to a safe delimiter in `SYNC`—simple, fast, and guaranteed to make forward progress.",
              "Incorrect. Error productions extend the CFG to match specific anticipated bugs.",
              "Incorrect. Global correction computes minimum-edit-distance transformations across the entire input."
            ],
            answer: "Panic-mode recovery",
            explanation: "Because panic-mode strictly advances the input pointer toward a synchronizing delimiter (`;`, `}`), it is simple to implement and guaranteed never to loop infinitely."
          },
          {
            id: "cmp-q-rt-5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Symbol Table Lookup",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A compiler implements lexical block scoping using a stack of chained hash tables (one per open block, nesting depth `d`, average chain length O(1)). What is the average lookup time for an identifier, and which declaration is returned when shadowed?",
            options: [
              "O(1) total; outermost global declaration",
              "O(d) average; innermost enclosing declaration",
              "O(n log n); lexicographically smallest declaration",
              "O(n); most recently used variable across all dead scopes"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Searching from outer-to-inner would violate lexical shadowing, and inspecting up to `d` scopes takes O(d) in the worst depth case.",
              "Correct. Scanning the scope stack top-down checks up to `d` hash tables (O(1) each = O(d)), stopping at the **innermost** matching scope!",
              "Incorrect. Hash tables do not sort or require O(n log n) lookup.",
              "Incorrect. Closed/dead scopes are popped immediately on `}` and never searched."
            ],
            answer: "O(d) average; innermost enclosing declaration",
            explanation: "Lexical shadowing requires returning the closest active enclosing binding—found by probing the scope stack from top (innermost) to bottom (global) in `O(d)` average time."
          }
        ]
      },

      // ------------------------------------------------------------------------
      // 10. CODE GENERATION, LIVENESS ANALYSIS & REGISTER ALLOCATION
      // ------------------------------------------------------------------------
      {
        id: "cmp-codegen",
        title: "Code Generation, Liveness Analysis & Register Allocation",
        difficulty: "Advanced",
        estimatedReadMins: 17,
        subtopic: "Code Gen, Liveness & Reg Alloc",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Leader identification / basic block count, live-variable IN/OUT equations, Sethi-Ullman min registers, graph coloring" },
          { exam: "TRE", priority: "Moderate", note: "Basic blocks, flow graphs, register allocation concepts" },
          { exam: "SEBI", priority: "Low", note: "Conceptual final phase of compilation" },
          { exam: "RBI", priority: "Low", note: "Rare; overview only" }
        ],
        syllabusTags: [
          "Code Generation",
          "Basic Blocks & Flow Graphs",
          "Liveness Analysis",
          "Data-Flow Equations",
          "Sethi-Ullman Algorithm",
          "Graph Coloring Register Allocation"
        ],
        definition:
          "**Code Generation** (Phase 6) translates optimized IR into semantically equivalent, fast target machine instructions, partitioning TAC into **Basic Blocks** connected inside a **Control Flow Graph (CFG)**. To keep hot variables in scarce CPU registers instead of slow RAM, compilers compute **Live Variable Analysis** (backward data-flow equations) and solve **Register Allocation** using **Sethi-Ullman (Ershov) tree labeling** for expressions or **Chaitin's Graph Coloring** globally.",
        whyItExists:
          "Accessing a CPU register takes **~1 cycle**; reading main memory (DRAM) takes **~100–300 cycles**! Because CPUs have only a small fixed pool (e.g., 16 GP registers on x86-64), careless spilling destroys performance. Basic blocks expose straight-line scheduling opportunities, liveness analysis proves *when* a register holds a dead value safe to overwrite, and graph coloring packs non-overlapping variables into the minimum number of registers.",
        howItWorks:
          "1. **Code Generation Design Issues (Classic Theory List)**:\n   (a) Input IR format · (b) Target machine ISA & addressing-mode costs · (c) Memory management / address assignment · (d) **Instruction Selection** (choosing optimal opcodes, e.g., `INC` vs `ADD`) · (e) **Register Allocation** (which variables stay in registers) & **Register Assignment** (which *specific* register `R0, R1...` each gets) · (f) **Instruction Ordering / Scheduling** (minimizing pipeline stalls).\n\n2. **Identifying Basic Blocks & Leaders (Guaranteed Exam Algorithm!)**:\n   A **Basic Block** is a maximal straight-line sequence of TAC instructions with **single entry** (first line) and **single exit** (last line) — no jumps in the middle, no branches out except at the end!\n   **The 3 Exact Leader Rules**:\n   1. The **first instruction** of the entire TAC program is a leader.\n   2. Any instruction that is the **target of a conditional or unconditional jump (`goto L`)** is a leader.\n   3. Any instruction **immediately following** a conditional or unconditional jump is a leader.\n   *(Each basic block starts at a leader and runs up to—not including—the next leader!)*\n   - **Control Flow Graph (CFG)**: Nodes = basic blocks; directed edge `B1 → B2` if `B1` ends with a jump to `B2`'s leader, OR if `B1` does not end in an unconditional jump and falls straight through into `B2`.\n\n3. **Live-Variable Analysis (Backward Data-Flow Problem!)**:\n   A variable `x` is **live** at a program point `p` if its *current* value may be **read along at least one path** from `p` to exit *before* `x` is overwritten (redefined); otherwise `x` is **dead**.\n   - For each basic block `B`, compute two local sets:\n     - **`USE[B]`**: variables **read in `B` BEFORE any definition** of them in `B`.\n     - **`DEF[B]`**: variables **definitely assigned in `B` BEFORE any read** of them in `B` (so if `x` is defined first and used later, `x ∈ DEF[B]` and `x ∉ USE[B]`; if `x` is read first and then redefined, like `x = x + 1`, `x ∈ USE[B]` and `x ∉ DEF[B]`).\n   - **Backward Fixed-Point Equations** (initialize `IN[B] = ∅` for all `B`, iterate **backward** from exit until convergence):\n     - **`OUT[B] = ⋃_{S ∈ succ(B)} IN[S]`**   *(union = **MAY** analysis!)*\n     - **`IN[B]  = USE[B] ∪ (OUT[B] − DEF[B])`**\n   - *Why union (`⋃`), NOT intersection (`⋂`)?* Because a variable is live if it is needed on **ANY** outgoing branch (intersection would wrongly overwrite a value needed on one branch!).\n\n4. **Sethi-Ullman / Ershov Register Labeling (Optimal Registers for Expression Trees)**:\n   Computes the **minimum registers** needed to evaluate a binary expression tree *without spilling to memory* (assuming no common subexpressions):\n   - **Convention A (Pure Register-Register / Load-Store, both operands must be in registers)**:\n     - Every **leaf** = **`1`**.\n   - **Convention B (Dragon Book Register-Memory `OP R, M`, right operand may stay in memory)**:\n     - **Left leaf** = **`1`**, **Right leaf** = **`0`**.\n   - **Internal Node Rule (SAME for both conventions!)**: Given left child label `l` and right child label `r`:\n     - If `l ≠ r`: **`label = max(l, r)`** *(evaluate the **heavier** subtree FIRST to minimize peak live registers!)*.\n     - If `l == r`: **`label = l + 1`** *(need 1 extra register to hold the left result while computing the equally heavy right subtree!)*.\n   - *Note*: Always check which convention a GATE question specifies (usually Dragon Book `left=1, right=0`, or explicitly \"operands must be loaded into registers before binary op\" = all leaves `1`!).\n\n5. **Global Register Allocation via Graph Coloring (Chaitin's Algorithm)**:\n   - Build the **Register Interference Graph (RIG)**:\n     - **Vertices** = live ranges (variables/temporaries).\n     - **Undirected Edge `(u, v)`** = exists if **`u` and `v` are simultaneously live** at some program point (so they **cannot share** the same physical register!).\n   - **Allocation**: Assign each vertex a color (physical register) such that **no adjacent vertices share a color**. With **`K`** physical registers, we need a **`K`-coloring**; minimum registers needed = **chromatic number `χ(G)`**!\n   - *NP-Complete*: For `K ≥ 3`, finding a `K`-coloring is **NP-complete** → compilers use **Kempe's Heuristic**:\n     1. Repeatedly remove any node `v` with **`degree(v) < K`** and push `v` onto a stack (since its neighbors can use at most `K−1` colors, `v` is guaranteed a free color on pop!).\n     2. If every remaining node has `degree ≥ K`, pick a candidate node to **spill** to memory (lowest spill-cost / highest degree) and continue.\n     3. Pop nodes in reverse order and assign each a color unused by its already-colored neighbors.",
        keyDetails: [
          "**3 Leader Rules = 100% Free Marks**: (1) First stmt, (2) Jump target, (3) Stmt immediately *after* a jump. Don't forget Rule 3—the fall-through statement right after `if ... goto` ALWAYS starts a new leader!",
          "**Liveness Direction & Operator**: **Backward** flow, **May** problem → **`OUT[B] = ⋃ IN[S]`** (UNION!), **`IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`**. (By contrast, Available Expressions is Forward + Intersection.)",
          "**Subtle `USE`/`DEF` Trap**: Inside a single block containing `x = x + 1;`, `x` is **READ before it is WRITTEN** → `x ∈ USE[B]` and **`x ∉ DEF[B]`**! So `x` passes live into `IN[B]`!",
          "**Sethi-Ullman Heavy-Subtree-First Rule**: Always generate code for the child with the **larger** Ershov label first! Reversing order wastes 1 extra register.",
          "**Sethi-Ullman Convention Warning**: Compare `a + b`: under **all leaves = 1** (RISC load-store), needs **`2` registers** (`LD R1, a; LD R2, b; ADD R1, R1, R2`). Under **Dragon Book left=1, right=0** (`ADD R1, b`), needs **`1` register**!",
          "**Interference Graph Mistake**: Two variables `a, b` with an instruction `a = b` where `b` is dead right after **do NOT interfere** (they can coalesce into the same register!). Edge `(u, v)` exists iff both are live *simultaneously* (check `OUT` of each instruction carefully!)."
        ],
        workedExample: {
          title: "Leaders + Liveness Fixed-Point + Sethi-Ullman & Graph Coloring",
          scenario:
            "Part A — Basic Block Leaders (7-line array-sum TAC):\n  1: i = 0                 ← Leader (Rule 1: first line)\n  2: if i >= n goto 7      ← Leader (Rule 2: target of line 6)\n  3: t = a[i]              ← Leader (Rule 3: right after conditional jump)\n  4: sum = sum + t\n  5: i = i + 1\n  6: goto 2\n  7: return sum            ← Leader (Rule 2: target of line 2 & Rule 3: after goto 6)\n  Leaders = {1, 2, 3, 7} → **4 basic blocks**: B1={1}, B2={2}, B3={3,4,5,6}, B4={7}.\n  CFG edges: B1→B2, B2→B3 (fall-through), B2→B4 (goto 7), B3→B2 (goto 2).\n\nPart B — Liveness Analysis on B1–B4 (OUT[B4] = ∅):\n  Local sets:\n    B1: USE={ },          DEF={i}\n    B2: USE={i, n},       DEF={ }\n    B3: USE={a, i, sum},  DEF={t}     // sum & i are read BEFORE write, so not in DEF[B3]\n    B4: USE={sum},        DEF={ }\n  Converged fixed-point (OUT[B] = ⋃ IN[S],  IN[B] = USE[B] ∪ (OUT[B] − DEF[B])):\n    B4: OUT={ },            IN={sum}\n    B3: OUT={a, i, n, sum}, IN={a, i, n, sum}   // t killed (never enters IN[B3])\n    B2: OUT={a, i, n, sum}, IN={a, i, n, sum}\n    B1: OUT={a, i, n, sum}, IN={a, n, sum}      // i killed by DEF[B1]={i}\n\nPart C — Sethi-Ullman for `(a + b) - ((c + d) - e)`:\n  • Dragon Book (left=1, right=0): `(a+b)=max(1,0)=1`, `(c+d)=1`, `((c+d)-e)=max(1,0)=1`, root has `l = r = 1` → `1 + 1 = 2 registers`.\n  • Pure Load-Store (all leaves=1): `(a+b)=2`, `(c+d)=2`, `((c+d)-e)=max(2,1)=2`, root has `l = r = 2` → `2 + 1 = 3 registers`.",
            expectedOutcome:
            "TAC yields exactly 4 basic blocks ({1}, {2}, {3–6}, {7}); liveness flags `a, n, sum` live at entry of B1 (`i` is overwritten in B1 so not live before B1); and `(a+b)-((c+d)-e)` needs 2 registers (register-memory) or 3 registers (pure load-store)."
        },
        visual: {
          title: "Control Flow Graph (CFG) with Converged Liveness `IN` / `OUT` Sets",
          caption: "Backward data-flow pushes live variables (`a, i, n, sum`) around the loop B2↔B3 while `DEF[B1]={i}` kills `i` on entry.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 640,
            viewBoxHeight: 270,
            nodes: [
              { id: "B1", x: 105, y: 120, label: "B1: i = 0", sub: "IN:{a,n,sum}", highlight: "accent" },
              { id: "B2", x: 295, y: 120, label: "B2: if i>=n", sub: "IN:{a,i,n,sum}", highlight: "warn" },
              { id: "B3", x: 295, y: 228, label: "B3: t=a[i]; sum+=t; i++", sub: "USE:{a,i,sum} DEF:{t}", highlight: "accent" },
              { id: "B4", x: 520, y: 120, label: "B4: ret sum", sub: "IN:{sum}", highlight: "success" }
            ],
            edges: [
              { from: "B1", to: "B2", weight: "fall-thru" },
              { from: "B2", to: "B3", weight: "false", highlight: true },
              { from: "B3", to: "B2", weight: "goto 2", highlight: true, dashed: true },
              { from: "B2", to: "B4", weight: "true (goto 7)" }
            ]
          },
          components: [
            { label: "B1 (Entry Block)", desc: "Defines `i = 0`, removing `i` from `IN[B1]` (`OUT[B1] − DEF[B1]`)." },
            { label: "Loop B2 ↔ B3", desc: "Back-edge `B3 → B2` keeps `a`, `i`, `n`, `sum` continuously live across every loop iteration; `t` is strictly local to B3 and never enters `IN[B3]`!" },
            { label: "B4 (Exit Block)", desc: "Only `sum` is live at `return sum`; `OUT[B4] = ∅`." }
          ],
          walkthroughSteps: [
            "Identify leaders using the 3 rules: line 1 (first), line 2 (target of goto 2), line 3 (after jump at 2), line 7 (target of goto 7 & after goto 6).",
            "Form 4 basic blocks and connect fall-through and branch edges.",
            "Iterate backward: `OUT[B] = ⋃ IN[S]` and `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`.",
            "Because `t` is written before read inside B3 and never needed after B3, `t` stays out of `IN[B3]`—so `t` can share a register freely with values outside B3!"
          ]
        },
        extraVisuals: [
          {
            title: "Sethi-Ullman (Ershov) Labeling for `(a + b) - ((c + d) - e)` (Dragon Book: left=1, right=0)",
            caption: "Numbers inside brackets show minimum registers needed for that subtree; equal children increment by +1.",
            spec: {
              kind: "tree",
              viewBoxWidth: 620,
              viewBoxHeight: 260,
              nodes: [
                { id: "root", x: 300, y: 28, label: "-  [2]", sub: "l=r=1 → 1+1=2", highlight: "warn" },
                { id: "lp", x: 155, y: 100, label: "+  [1]", sub: "max(1,0)", highlight: "accent" },
                { id: "rm", x: 435, y: 100, label: "-  [1]", sub: "max(1,0)", highlight: "accent" },
                { id: "a", x: 95, y: 175, label: "a  [1]", sub: "left leaf" },
                { id: "b", x: 215, y: 175, label: "b  [0]", sub: "right leaf" },
                { id: "cp", x: 375, y: 175, label: "+  [1]", sub: "max(1,0)", highlight: "success" },
                { id: "e", x: 505, y: 175, label: "e  [0]", sub: "right leaf" },
                { id: "c", x: 320, y: 235, label: "c  [1]", sub: "left leaf" },
                { id: "d", x: 430, y: 235, label: "d  [0]", sub: "right leaf" }
              ],
              edges: [
                { from: "root", to: "lp", highlight: true },
                { from: "root", to: "rm", highlight: true },
                { from: "lp", to: "a" },
                { from: "lp", to: "b" },
                { from: "rm", to: "cp" },
                { from: "rm", to: "e" },
                { from: "cp", to: "c" },
                { from: "cp", to: "d" }
              ]
            },
            components: [
              { label: "Leaves (`1` vs `0`)", desc: "Under CISC register-memory `OP R, M`, left leaf loads into a register (`1`), while right leaf stays in memory (`0`)." },
              { label: "Internal Nodes", desc: "When `l ≠ r`, label is `max(l, r)`; when `l == r` (at the root: `1 == 1`), label jumps to `l + 1 = 2`!" }
            ],
            walkthroughSteps: [
              "Label all left leaves `1` (`a, c`) and right leaves `0` (`b, d, e`).",
              "Compute `+` nodes: `max(1, 0) = 1`; compute right `-` node: `max(1, 0) = 1`.",
              "At root `-`: both children are `1`, so `1 + 1 = 2` registers minimum!"
            ]
          }
        ],
        comparisonTable: {
          title: "Register Allocation & Data-Flow Analysis Comparison",
          headers: ["Technique", "Scope", "Optimality / Complexity", "Key Mechanism"],
          rows: [
            ["Sethi-Ullman (Ershov)", "Single Expression Tree", "**Optimal** in O(n) (no CSE)", "Bottom-up labels; evaluate heavier child first"],
            ["Simple `getReg()` (Local)", "Single Basic Block", "Heuristic O(n)", "Uses next-use & register/address descriptors; spills farthest next-use"],
            ["Graph Coloring (Chaitin)", "Whole Function (Global)", "**NP-Complete** for K ≥ 3", "Interference graph + Kempe's `deg < K` stack + spill"],
            ["Linear Scan", "Whole Function (JIT)", "Fast O(n log n), near-optimal", "Sorts live intervals by start; used in JVM/V8/LLVM fast path"],
            ["Liveness Analysis", "CFG Data-Flow", "Backward **May** (Union ⋃)", "`IN = USE ∪ (OUT − DEF)`"],
            ["Available Expressions", "CFG Data-Flow", "Forward **Must** (Inter ⋂)", "Used for global CSE"]
          ]
        },
        examples: [
          {
            title: "Kempe's Heuristic Graph Coloring Simulation (K = 3 Registers, Python)",
            description: "Determines whether an interference graph of 5 variables can be colored using 3 registers without spilling.",
            language: "python",
            code: "adj = {\n    'a': {'b', 'c'},\n    'b': {'a', 'c', 'd'},\n    'c': {'a', 'b', 'd', 'e'},\n    'd': {'b', 'c', 'e'},\n    'e': {'c', 'd'},\n}\nK = 3\n\ng = {u: set(vs) for u, vs in adj.items()}\nstack = []\nwhile g:\n    low = [u for u, vs in g.items() if len(vs) < K]\n    if not low:\n        print('Potential SPILL needed!'); break\n    u = sorted(low)[0]          # simplify step (deg < K)\n    stack.append(u)\n    for v in g.pop(u): g[v].discard(u)\n\ncolor = {}\nwhile stack:                    # select step\n    u = stack.pop()\n    used = {color[v] for v in adj[u] if v in color}\n    color[u] = next(r for r in range(K) if r not in used)\n\nfor v in sorted(color): print(f'{v} -> R{color[v]}')",
            output: "a -> R1\nb -> R0\nc -> R2\nd -> R1\ne -> R0"
          }
        ],
        prosCons: {
          advantages: [
            "Basic blocks & CFGs turn unstructured `goto` code into a rigorous mathematical graph for global analyses.",
            "Sethi-Ullman guarantees zero unnecessary spills for pure arithmetic expression trees in linear time.",
            "Graph coloring packs variables tightly into registers, eliminating costly RAM round-trips."
          ],
          disadvantages: [
            "Optimal global register coloring is NP-complete; spilling decisions rely on profile/loop-depth heuristics.",
            "Coalescing copies aggressively can accidentally increase node degree and cause worse spills.",
            "Pure Sethi-Ullman applies only to trees, not arbitrary DAGs with shared subexpressions (DAG optimal reg alloc is NP-complete!)."
          ],
          useCases: [
            "LLVM/GCC back-ends combining Chaitin-Briggs graph coloring with SSA-based instruction selection.",
            "JIT compilers choosing Linear Scan for sub-millisecond compilation latency.",
            "Compiler exams testing leader counting, backward liveness, Ershov labeling, and chromatic numbers."
          ]
        },
        examPoints: [
          "**Basic Block Leader Rule #3 Is The #1 Missed Trap**: Every line *immediately following* a jump (even an unconditional `goto`) starts a new basic block—even if no jump targets it (dead/unreachable block if unreachable, or fall-through for `if ... goto`)!",
          "**Chromatic Number = Minimum Registers**: On an interference graph `G`, `min registers = χ(G)`. A **clique of size `k`** (`K_k`) guarantees `χ(G) ≥ k`! (Note: if `a, b, c, d` are all simultaneously live at one point, they form a `K_4` clique → need **4 registers**!)",
          "**Liveness Equation Shortcut**: `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`. `OUT[B] = ⋃_{S ∈ succ(B)} IN[S]`. Never confuse with intersection!",
          "**Sethi-Ullman Exact Check**: Remember **two** conventions—Dragon Book `OP R, M` (left=1, right=0) vs pure RISC load-store `OP R, R, R` (all leaves=1). For a perfectly balanced binary tree of height `h` (`2^h` leaves): RISC needs **`h + 1`** registers; Dragon Book needs **`h`** registers (for `h ≥ 1`)!",
          "**Register Allocation vs Register Assignment**: *Allocation* picks **which values** live in registers (vs memory). *Assignment* picks the **exact physical register name** (`R0`, `RAX`, etc.) for each allocated value.",
          "**Dead Code Via Liveness**: After `x = expr`, if `x` is **NOT live** immediately after the statement (and `expr` has no side effects), `x = expr` is **dead code** and can be deleted!"
        ],
        relatedConceptIds: ["cmp-icg-tac", "cmp-optimization", "cmp-runtime-symtab"],
        quickRevision: [
          {
            id: "cmp-q-cg-1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Basic Block Leaders",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How many **basic blocks** are in the following 7-line Three-Address Code snippet?\n```text\n1: x = 1\n2: y = 2\n3: if x < n goto 6\n4: x = x + y\n5: goto 3\n6: z = x * 2\n7: return z\n```",
            options: ["2", "3", "4", "5"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Ignores jump target 3 and fall-through leader 4.",
              "Incorrect. Commonly misses either line 3 (target of `goto 3`) or line 4 (immediately after `if`).",
              "Correct. Apply all 3 rules: Line 1 (first), Line 3 (target of `goto 3`), Line 4 (immediately after jump at line 3), Line 6 (target of `goto 6` & after `goto 5`). Leaders = `{1, 3, 4, 6}` → **4 basic blocks**: `{1,2}`, `{3}`, `{4,5}`, `{6,7}`!",
              "Incorrect. Line 7 is neither a jump target nor immediately after a jump."
            ],
            answer: "4",
            explanation: "Leaders: `1` (Rule 1), `3` (Rule 2: target of line 5), `4` (Rule 3: follows jump on line 3), `6` (Rule 2: target of line 3 & Rule 3: follows line 5). Four leaders ⇒ **4 basic blocks**."
          },
          {
            id: "cmp-q-cg-2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Sethi-Ullman Registers",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Using the **Dragon Book Sethi-Ullman (Ershov) convention** (left leaf = 1, right leaf = 0; register-memory instructions allowed), what is the **minimum number of registers** required to evaluate `(a + b) * (c - d)` without spilling?",
            options: ["1", "2", "3", "4"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Computing `(a+b)` needs 1 reg, and holding that result while computing `(c-d)` requires a 2nd register.",
              "Correct. `a=1, b=0 → (a+b)=max(1,0)=1`; `c=1, d=0 → (c-d)=max(1,0)=1`; root `*` has `l = r = 1` → `1 + 1 = 2` registers!",
              "Incorrect. 3 is the answer under the pure **load-store RISC convention** (where ALL leaves = 1: `2 == 2 → 3`), NOT the Dragon Book `left=1, right=0` convention.",
              "Incorrect. Never needs 4 registers."
            ],
            answer: "2",
            explanation: "In register-memory form: `LD R1, a; ADD R1, b; LD R2, c; SUB R2, d; MUL R1, R2` — **2 registers (`R1, R2`)** suffice with zero spills!"
          },
          {
            id: "cmp-q-cg-3",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "Graph Coloring Interference",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A basic block assigns live-out variables as follows (only `e` is live after line 4):\n```text\n1: a = 1\n2: b = a + 2\n3: c = b + 3\n4: e = a + c\n```\nWhat is the **minimum number of registers** needed by graph-coloring allocation?",
            options: ["1", "2", "3", "4"],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `a` and `b` are simultaneously live right after line 2 (since `a` is needed at line 4 and `b` at line 3).",
              "Correct. Live sets after each line: after 1: `{a}`; after 2: `{a, b}`; after 3: `{a, c}` (since `b` dies at 3!); after 4: `{e}` (`a, c` die at 4!). Interference edges: `(a, b)` and `(a, c)`. Max clique = `K_2` (a path `b — a — c`, plus isolated `e`) → chromatic number **`χ = 2`** registers! (`a→R0, b→R1, c→R1, e→R0`).",
              "Incorrect. `b` dies at line 3 before `c` is live, so `b` and `c` do **NOT** interfere and share `R1`!",
              "Incorrect. Massive overestimate—no 4 variables are ever live together."
            ],
            answer: "2",
            explanation: "Trace backward liveness: after 4 `{e}`, after 3 `{a, c}`, after 2 `{a, b}`, after 1 `{a}`. Edges are `a-b` and `a-c` only (2-colorable!). Using `R0={a, e}` and `R1={b, c}` needs just **2 registers**."
          },
          {
            id: "cmp-q-cg-4",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Liveness Equations",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "For a basic block `B` containing the single statement `x = x + y;`, what are `USE[B]` and `DEF[B]`, and which equation governs `IN[B]`?",
            options: [
              "`USE={x, y}`, `DEF={ }`;  `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`",
              "`USE={y}`, `DEF={x}`;  `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`",
              "`USE={x, y}`, `DEF={x}`;  `IN[B] = DEF[B] ∪ (OUT[B] ∩ USE[B])`",
              "`USE={y}`, `DEF={x}`;  `OUT[B] = ⋂ IN[S]`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. In `x = x + y`, **both `x` and `y` are read BEFORE `x` is assigned**, so `USE[B] = {x, y}` and `DEF[B] = ∅` (using standard Dragon Book def-before-use). `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])` keeps `x` live into `B`!",
              "Incorrect. Omitting `x` from `USE[B]` would wrongly claim the incoming value of `x` is dead before `x = x + y` executes!",
              "Incorrect. Formula is wrong—liveness is `USE ∪ (OUT − DEF)`, never `DEF ∪ (OUT ∩ USE)`.",
              "Incorrect. Liveness is a **May** (union `⋃`) backward problem, not intersection `⋂`."
            ],
            answer: "`USE={x, y}`, `DEF={ }`;  `IN[B] = USE[B] ∪ (OUT[B] − DEF[B])`",
            explanation: "Both operands on the RHS of `x = x + y` are read before the LHS write commits, so `x` belongs to `USE[B]` (and NOT `DEF[B]` under Dragon Book's def-before-use rule). Even if a textbook places all assigned variables in `DEF[B]`, unioning `USE[B] = {x, y}` still keeps `x ∈ IN[B]`."
          },
          {
            id: "cmp-q-cg-5",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Register Allocation Complexity",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately characterizes Chaitin's graph-coloring global register allocation for `K ≥ 3` physical registers?",
            options: [
              "Optimal `K`-coloring is solvable in linear O(n) time for arbitrary CFGs.",
              "Deciding whether an interference graph is `K`-colorable without spilling is **NP-complete** for `K ≥ 3`, so compilers use Kempe's heuristic.",
              "Variables connected by an edge in the interference graph must be assigned the **same** register.",
              "Spilling moves a variable from cache into a faster register."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Only special cases (like interval graphs in straight-line code or expression trees via Sethi-Ullman) color in polynomial time.",
              "Correct. General `K`-graph coloring for `K ≥ 3` is NP-complete, so production compilers use Kempe's simplify-and-select heuristic with spill fallback.",
              "Incorrect. An interference edge means the two variables are simultaneously live and **cannot** share the same register!",
              "Incorrect. Spilling does the exact opposite—it evicts a variable from a register out to **memory (stack frame)**."
            ],
            answer: "Deciding whether an interference graph is `K`-colorable without spilling is **NP-complete** for `K ≥ 3`, so compilers use Kempe's heuristic.",
            explanation: "Any arbitrary graph can arise as a register interference graph (Chaitin's theorem). Since `K`-coloring is NP-complete for `K ≥ 3`, compilers rely on Kempe's `deg < K` reduction heuristic."
          }
        ]
      }
    ]
  }
];
