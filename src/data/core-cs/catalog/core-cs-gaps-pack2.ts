import { CoreCSTopic } from "@/types/core-cs";

// Deep-Gap Enrichment Pack 2:
//   - COA_DEEP_GAPS_TOPICS  (ISA formats, CPU perf/Amdahl, Secondary Storage, Parallel Processing)
//   - PROG_DEEP_GAPS_TOPICS (C Fundamentals, Type Systems & Compilation/Interpretation/JIT)
//   - SEC_DEEP_GAPS_TOPICS  (Risk/Policies/GDPR/DPDP 2023, IT Act 2000/2008 & CERT-In Rules)

// =============================================================================
// 1. COMPUTER ORGANIZATION & ARCHITECTURE — DEEP GAPS
// =============================================================================
export const COA_DEEP_GAPS_TOPICS: CoreCSTopic[] = [
  // ---------------------------------------------------------------------------
  // Topic 1: ISA Instruction Formats & CPU Performance
  // ---------------------------------------------------------------------------
  {
    id: "coa-t-isa-perf",
    title: "6. Instruction Formats, Expanding Opcodes & CPU Performance",
    moduleId: "coa-mod-cpu",
    moduleTitle: "Module 3 · CPU Architecture, ISA & I/O",
    summary:
      "Designing 0/1/2/3-address instruction formats (stack, accumulator, register-memory, load-store), solving expanding-opcode bit-budget numericals, and mastering CPU execution time, effective CPI, misleading MIPS, and Amdahl's Law.",
    concepts: [
      // -----------------------------------------------------------------------
      // Concept 1: Instruction Formats & Expanding Opcodes
      // -----------------------------------------------------------------------
      {
        id: "coa-gap-instr-formats",
        title: "Instruction Formats (0/1/2/3-Address) & Expanding Opcode Numericals",
        difficulty: "Intermediate",
        estimatedReadMins: 12,
        subtopic: "ISA Design & Encoding",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Expanding-opcode bit-budget numericals appear repeatedly in GATE CS COA." },
          { exam: "TRE", priority: "High", note: "Direct questions on 0/1/2/3-address machines, stack vs accumulator, and RPN." },
          { exam: "SEBI", priority: "Low", note: "Background ISA concept; rarely tested directly beyond basics." },
          { exam: "RBI", priority: "Low", note: "Low-weightage foundational hardware architecture topic." }
        ],
        syllabusTags: ["COA", "ISA", "Instruction Formats", "Expanding Opcode", "Numerical"],
        definition:
          "An **instruction format** defines the bit-field layout of a machine instruction—typically `[Opcode | Mode | Operand Address(es)]`—determining how many explicit operands each operation names (`0`, `1`, `2`, or `3`). **Expanding opcodes** use reserved escape bit-patterns in shorter-operand formats to widen the opcode field dynamically so more instructions fit inside a **fixed-length** instruction word.",
        whyItExists:
          "Fixed-width instructions (e.g., 16-bit or 32-bit) keep hardware fetching and decoding fast, but wasting fixed address fields on unary (`INC R1`), branch, or zero-operand (`RET`, `NOP`, `HLT`) instructions exhausts opcode space quickly. Expanding opcodes squeeze maximum instruction variety out of every single bit—and 0/1/2/3-address ISAs trade **code density** against **memory traffic** and **instruction count**.",
        howItWorks:
          "1. **Four Classic Operand Architectures**:\n   - **3-Address (`OP dst, src1, src2`)**: Shortest program (fewest instructions), widest instruction word; RISC load-store CPUs (MIPS, ARM, RISC-V) allow 3 **register** addresses (`ADD R1, R2, R3`) while keeping memory access isolated in `LOAD`/`STORE`.\n   - **2-Address (`OP dst_src1, src2`)**: Overwrites the first operand (`ADD R1, R2` ⇒ `R1 ← R1 + R2`), shrinking the word by one address field. Used heavily in x86 (CISC **register-memory** / register-register).\n   - **1-Address (`OP operand`)**: Uses an **implicit Accumulator (`ACC`)** for the other source and destination (`ADD X` ⇒ `ACC ← ACC + Mem[X]`). Needs `LOAD`/`STORE` to juggle intermediate results.\n   - **0-Address (`OP`)**: Uses an **implicit hardware Stack** (Reverse Polish Notation / Postfix). `ADD` pops top two values and pushes their sum; only `PUSH X` and `POP X` carry an address field!\n\n2. **Fixed vs Variable-Length Encoding**:\n   - **Fixed-length** (e.g., RISC-V 32-bit): `PC` increments deterministically; parallel pipelined decode is simple; may waste bits on small ops.\n   - **Variable-length** (e.g., x86 1–15 bytes): Better code density and fewer I-cache misses, but decode must find instruction boundaries sequentially.\n\n3. **Expanding Opcode Rule (Prefix-Free Bit Budget)**:\n   Every instruction of length `L` bits with register/address field width `r` bits occupies a **prefix tree** over `2^L` total bit patterns:\n   - **3-address** instruction leaves `L - 3r` opcode bits (each consumes `2^(3r)` leaf slots).\n   - **2-address** instruction leaves `L - 2r` opcode bits (each consumes `2^(2r)` leaf slots).\n   - **1-address** instruction leaves `L - r` opcode bits (each consumes `2^r` leaf slots).\n   - **0-address** instruction uses all `L` bits for opcode (each consumes `1` leaf slot).\n\n4. **Master Conservation Inequality (Fastest GATE Formula)**:\n   A valid expanding-opcode design exists if and only if:\n   `N3 · 2^(3r) + N2 · 2^(2r) + N1 · 2^r + N0 <= 2^L`\n   **Escape-Prefix Step-Down Method** (equally clean for top-down max problems):\n   - Start with `free_3 = 2^(L - 3r)`.\n   - After assigning `N3` 3-address opcodes, `free_2 = (free_3 - N3) × 2^r`.\n   - After assigning `N2` 2-address opcodes, `free_1 = (free_2 - N2) × 2^r`.\n   - After assigning `N1` 1-address opcodes, **`max_N0 = (free_1 - N1) × 2^r`**.\n\n5. **Word-Alignment & Non-Uniform Operand Fields**:\n   If an instruction specifies a register (`4 bits` for 16 regs) **and** a memory address (`12 bits` for 4 KB byte-addressed RAM), multiply only by the **freed** field's size (`2^4 = 16` or `2^12 = 4096`), never blindly by the same `r`!",
        keyDetails: [
          "**Prefix-free invariant**: No shorter opcode may be a prefix of any longer opcode; reserving at least 1 unallocated code at level `k` creates `2^r` unambiguous child codes at level `k-1`.",
          "**Conservation formula**: `N3·2^(3r) + N2·2^(2r) + N1·2^r + N0 <= 2^L` solves feasibility and minimum `L` in 10 seconds—always double-check `N3 <= 2^(L-3r)` and integer non-negativity!",
          "**0-address stack needs `PUSH`/`POP`**: Even on a pure 0-address ALU machine, transferring variables from RAM requires **1-address** `PUSH X` / `POP X` instructions—so `X = (A+B)*(C-D)` executes `PUSH/POP` (with addresses) alongside 0-address `ADD/SUB/MUL`.",
          "**2-address clobber trap**: `SUB R1, R2` destroys the original value of `R1`, forcing extra `MOV` backup instructions when `R1` is still needed later.",
          "**Load-Store (RISC) vs Register-Memory (CISC)**: Only `LOAD`/`STORE` touch RAM in Load-Store 3-address ISAs; Register-Memory allows `ADD R1, [addr]` directly in one instruction.",
          "**Rounding trap**: When asked for \"minimum bits\", report exact `L` (e.g., 13 bits). When asked for \"byte-aligned instruction length\", round up to the nearest multiple of 8 bits (16 bits)."
        ],
        workedExample: {
          title: "16-Bit Expanding Opcode: Finding Exact Max 0-Address Instructions",
          scenario:
            "A CPU uses 16-bit fixed instructions and 4-bit register/address fields (16 registers). It requires **15 three-address**, **14 two-address**, and **30 one-address** instructions. Find the maximum number of **zero-address** instructions possible, and verify the total bit-space sums to `2^16 = 65,536`.",
          expectedOutcome:
            "Step 1 (3-addr): Opcode bits = `16 - 3(4) = 4` ⇒ `2^4 = 16` slots. Allocate `15` ⇒ `1` escape prefix remains.\nStep 2 (2-addr): `1 × 2^4 = 16` slots. Allocate `14` ⇒ `2` escape prefixes remain.\nStep 3 (1-addr): `2 × 2^4 = 32` slots. Allocate `30` ⇒ `2` escape prefixes remain.\nStep 4 (0-addr): `2 × 2^4 = 32` **zero-address instructions**.\nVerification: `15×4096 + 14×256 + 30×16 + 32×1 = 61,440 + 3,584 + 480 + 32 = 65,536 = 2^16` (100% exact)."
        },
        visual: {
          title: "16-Bit Expanding Opcode Bit-Field Allocation (4-Bit Address Fields)",
          caption: "Each unallocated prefix in a wider format expands into 16 (2^4) instructions when one address field is repurposed as opcode bits.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "3-Address Format (15 used, 1 escape: 1111)",
                statusNote: "15 × 4,096 = 61,440 slots",
                cells: [
                  { label: "Opcode: 0000..1110 (4b)", highlight: "accent" },
                  { label: "R1 (4b)", highlight: "dim" },
                  { label: "R2 (4b)", highlight: "dim" },
                  { label: "R3 (4b)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2-Address Format (14 used, 2 escapes: 1110, 1111)",
                statusNote: "14 × 256 = 3,584 slots",
                cells: [
                  { label: "1111 (4b)", highlight: "warn" },
                  { label: "Ext: 0000..1101 (4b)", highlight: "accent" },
                  { label: "R1 (4b)", highlight: "dim" },
                  { label: "R2 (4b)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "1-Address Format (30 used, 2 escapes left)",
                statusNote: "30 × 16 = 480 slots",
                cells: [
                  { label: "1111 (4b)", highlight: "warn" },
                  { label: "1110..1111 (4b)", highlight: "warn" },
                  { label: "Ext: 30 codes (4b)", highlight: "accent" },
                  { label: "R1 (4b)", highlight: "dim" }
                ]
              },
              {
                stepTitle: "0-Address Format (All 32 remaining codes)",
                statusNote: "32 × 1 = 32 slots (Total = 65,536)",
                cells: [
                  { label: "1111 (4b)", highlight: "warn" },
                  { label: "1111 (4b)", highlight: "warn" },
                  { label: "1110..1111 (4b)", highlight: "warn" },
                  { label: "0000..1111 (4b)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Prefix Bits (Amber)", desc: "Escape patterns (like `1111` at level 3) signal the decoder to inspect the next 4 bits as part of the opcode." },
            { label: "Active Opcode Range (Blue)", desc: "Allocated instructions at that operand arity; they consume no further prefix space." },
            { label: "Leaf 0-Address Codes (Green)", desc: "Use all 16 bits purely to identify stack/control operations (`HLT`, `RET`, `NOP`, `ADD`)." }
          ],
          walkthroughSteps: [
            "Reserve `0000..1110` (15 patterns) for 3-address ops; keep `1111` as the escape prefix.",
            "When the decoder sees `1111`, it reads bits `[11:8]` as an opcode extension, yielding 16 possible 2-address ops; use `0000..1101` (14) and keep `1110` & `1111`.",
            "Those 2 escape prefixes expand into `2 × 16 = 32` 1-address codes; assign 30 and leave the final 2 prefixes.",
            "Expanding the last 2 prefixes frees the bottom 4 bits, giving `2 × 16 = 32` unique 0-address instructions."
          ]
        },
        comparisonTable: {
          title: "0-Address vs 1-Address vs 2-Address vs 3-Address Architectures",
          headers: ["Feature", "0-Address (Stack)", "1-Address (Accumulator)", "2-Address (Reg-Mem / Reg-Reg)", "3-Address (Load-Store / RISC)"],
          rows: [
            ["Implicit Operand", "Top two stack items (TOS, TOS-1)", "Accumulator (`ACC`) register", "None (1st operand is overwritten)", "None (separate `dst`, `src1`, `src2`)"],
            ["Typical Expression Example", "`ADD` (after `PUSH`es)", "`ADD B` (`ACC ← ACC + B`)", "`ADD R1, R2` (`R1 ← R1 + R2`)", "`ADD R1, R2, R3`"],
            ["Instruction Count for `X=(A+B)*(C-D)`", "High (8 instr: 4 PUSH, 3 ALU, 1 POP)", "Moderate (6 instr incl. temp `STORE`)", "Low (4–5 instr with `MOV`)", "Lowest (3 ALU if operands in regs; +5 LD/ST if in RAM)"],
            ["Instruction Word Size", "Smallest (ALU ops opcode-only)", "Small (1 addr field)", "Medium (2 addr fields)", "Largest (3 addr fields)"],
            ["Destructive Source?", "Yes (pops inputs)", "Yes (overwrites `ACC`)", "Yes (overwrites `dst`)", "No (preserves `src1` and `src2`)"],
            ["Real-World Examples", "JVM Bytecode, x87 FPU, Forth", "Early IAS / 8085 style ops", "x86-64, PDP-11, M68K", "MIPS, ARMv8, RISC-V"]
          ]
        },
        examples: [
          {
            title: "Compiling `X = (A + B) * (C - D)` Across All Four ISA Formats",
            description: "Compare instruction count and operand handling when `A, B, C, D, X` reside in memory (assuming 2/3-address machines can reference memory or registers).",
            language: "text",
            code: `; --- 3-Address (Mem-capable, 3 instructions) ---
ADD  R1, A, B        ; R1 <- M[A] + M[B]
SUB  R2, C, D        ; R2 <- M[C] - M[D]
MUL  X,  R1, R2      ; M[X] <- R1 * R2

; --- 2-Address (Reg-Mem, 6 instructions) ---
MOV  R1, A           ; R1 <- M[A]
ADD  R1, B           ; R1 <- R1 + M[B]
MOV  R2, C           ; R2 <- M[C]
SUB  R2, D           ; R2 <- R2 - M[D]
MUL  R1, R2          ; R1 <- R1 * R2
MOV  X,  R1          ; M[X] <- R1

; --- 1-Address (Accumulator, 7 instructions) ---
LOAD  A              ; ACC <- M[A]
ADD   B              ; ACC <- ACC + M[B]
STORE T              ; M[T] <- ACC   (save temp!)
LOAD  C              ; ACC <- M[C]
SUB   D              ; ACC <- ACC - M[D]
MUL   T              ; ACC <- ACC * M[T]
STORE X              ; M[X] <- ACC

; --- 0-Address (Stack / RPN: A B + C D - *, 8 instructions) ---
PUSH A               ; Stack: [A]
PUSH B               ; Stack: [A, B]
ADD                  ; Stack: [A+B]
PUSH C               ; Stack: [A+B, C]
PUSH D               ; Stack: [A+B, C, D]
SUB                  ; Stack: [A+B, C-D]  (note: C - D, NOT D - C!)
MUL                  ; Stack: [(A+B)*(C-D)]
POP  X               ; M[X] <- top; Stack: []`,
            output: `Instruction Counts (assuming A,B,C,D,X in RAM):
  3-Address (mem-mem): 3 instructions (strict Load-Store RISC uses 5 LD/ST + 3 ALU = 8)
  2-Address (reg-mem): 6 instructions (clobbers dst, needs MOV)
  1-Address (ACC)    : 7 instructions (needs temporary STORE T to RAM!)
  0-Address (Stack)  : 8 instructions (4 PUSH + 1 POP carry addresses; 3 ALU are 0-addr)`
          }
        ],
        prosCons: {
          advantages: [
            "Expanding opcodes maximize instruction count inside a fixed word width without sacrificing simple `PC + wordSize` fetch.",
            "3-address non-destructive RISC formats simplify compiler register allocation and eliminate extra `MOV` copies.",
            "0-address stack bytecode (like JVM) achieves ultra-compact code size and trivial interpreter portability."
          ],
          disadvantages: [
            "Expanding opcodes require multi-stage prefix decoding logic, slightly complicating the control decoder compared to a fixed opcode slice.",
            "1-address accumulator machines generate extra `STORE`/`LOAD` traffic to temporary RAM locations on nested expressions.",
            "2-address formats overwrite one source operand, increasing register-shuffling pressure."
          ],
          useCases: [
            "Microcontroller and 16-bit embedded ISAs (PDP-11, MSP430, Thumb-16) squeezing rich opcodes into 16-bit words.",
            "JVM / WebAssembly virtual instruction sets (0-address stack) for compact, hardware-agnostic distribution.",
            "Modern desktop/mobile CPUs (ARM64, RISC-V 3-address load-store; x86-64 2-address CISC)."
          ]
        },
        examPoints: [
          "**One-line feasibility test**: `N3·2^(3r) + N2·2^(2r) + N1·2^r + N0 <= 2^L` (plus `N3 <= 2^(L-3r)`).",
          "**Subtraction order on Stack machines**: `PUSH C`, `PUSH D`, `SUB` computes **`C - D`** (`second-from-top OP top`), NOT `D - C`!",
          "**Fixed instruction count trap**: A 3-address **load-store** RISC machine often takes *more* instructions than a 2-address CISC mem-mem machine when operands live in RAM, because it needs explicit `LOAD` and `STORE` ops.",
          "**Byte-addressable vs word-addressable**: If RAM is 64 KB byte-addressed, a memory address field takes `16 bits`; if 16-bit word-addressed, it takes only `15 bits` (32K words)!",
          "**Why `PUSH`/`POP` exist on 0-address CPUs**: ALU instructions are 0-address, yet memory transfer requires `PUSH addr` / `POP addr` (1-address encoding)."
        ],
        quickRevision: [
          {
            id: "coa-gap-if-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Expanding Opcode",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A processor uses 16-bit fixed instructions and 5-bit register fields (32 registers). If it supports **1** three-address, **30** two-address, and **50** one-address instructions, what is the **maximum** number of zero-address instructions it can support?",
            options: ["384", "448", "512", "416"],
            correctOptionIndex: 1,
            optionExplanations: [
              "384 corresponds to leaving only 12 one-address escape prefixes instead of 14 (`64 - 50 = 14`, not `12`).",
              "Correct! 3-addr: `2^(16-15) = 2` slots; use 1 → 1 left. 2-addr: `1×32 = 32`; use 30 → 2 left. 1-addr: `2×32 = 64`; use 50 → 14 left. 0-addr: `14×32 = 448`. Check: `1×32768 + 30×1024 + 50×32 + 448 = 65536 = 2^16`.",
              "512 ignores the 50 one-address instructions already allocated (`16×32 = 512`).",
              "416 comes from mistakenly reserving 13 prefixes (`13×32 = 416`) instead of 14."
            ],
            answer: "448",
            explanation: "Step down by `2^5 = 32` per freed register field: `((2 - 1)×32 - 30)×32 - 50 = 14` escape prefixes remain, yielding `14 × 32 = 448` zero-address opcodes."
          },
          {
            id: "coa-gap-if-q2",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "Minimum Instruction Length",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An ISA has 8 general-purpose registers (3-bit register field) and must encode **10** three-address, **20** two-address, **16** one-address, and **64** zero-address instructions using expanding opcodes. What is the **minimum instruction length (in bits)** required (not rounded to a byte boundary)?",
            options: ["12 bits", "13 bits", "14 bits", "16 bits"],
            correctOptionIndex: 1,
            optionExplanations: [
              "12 bits gives `2^12 = 4,096` total patterns, which is smaller than the `5,120` patterns needed by the 10 three-address instructions alone.",
              "Correct! Total slots needed = `10×2^9 + 20×2^6 + 16×2^3 + 64 = 5120 + 1280 + 128 + 64 = 6,592`. Since `2^12 = 4096 < 6592 <= 8192 = 2^13`, the minimum length is 13 bits.",
              "14 bits works (`16,384 >= 6,592`) but wastes 1 unnecessary bit compared to 13 bits.",
              "16 bits would only be required if the question demanded rounding up to an integral number of bytes."
            ],
            answer: "13 bits",
            explanation: "Apply the conservation inequality: `N3·2^(3r) + N2·2^(2r) + N1·2^r + N0 = 6,592 <= 2^L`, giving `L_min = ceil(log2(6592)) = 13` bits."
          },
          {
            id: "coa-gap-if-q3",
            type: "Code-Tracing",
            difficulty: "Beginner",
            subtopic: "0-Address Stack Evaluation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Consider the 0-address stack instruction sequence below (initially empty stack). What value is stored into `X`?",
            codeSnippet: {
              language: "text",
              code: `PUSH 12
PUSH 4
PUSH 2
SUB
DIV
POP X`
            },
            options: ["1", "6", "3", "24"],
            correctOptionIndex: 1,
            optionExplanations: [
              "1 results from reversing operands during `DIV` (`2 / 12` truncated or wrong pop order).",
              "Correct! Stack progression: `[12] → [12, 4] → [12, 4, 2]`. `SUB` computes `4 - 2 = 2` → `[12, 2]`. `DIV` computes `12 / 2 = 6` → `[6]`. `POP X` stores `6`.",
              "3 would happen if `DIV` divided `12 / 4` instead of using the result of `SUB`.",
              "24 multiplies `12 × 2` instead of dividing."
            ],
            answer: "6",
            explanation: "Binary stack operators apply `(second-from-top) OP (top)`. Thus `SUB` yields `4 - 2 = 2`, then `DIV` yields `12 / 2 = 6`."
          },
          {
            id: "coa-gap-if-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "ISA Trade-offs",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately contrasts a **3-address Load-Store (RISC)** ISA against a **1-address Accumulator** ISA?",
            options: [
              "1-address machines eliminate all `STORE` instructions during expression evaluation.",
              "3-address Load-Store ISAs allow arithmetic instructions to read both source operands directly from main memory.",
              "3-address Load-Store ISAs preserve both source registers during ALU operations, whereas 1-address ALU ops implicitly overwrite `ACC`.",
              "1-address instructions are always wider than 3-address instructions for the same register count."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "1-address machines frequently need *extra* `STORE T` instructions to spill intermediate results from the single `ACC` register.",
              "Load-Store ISAs restrict memory access exclusively to `LOAD` and `STORE`; ALU instructions operate purely on registers.",
              "Correct! `ADD R1, R2, R3` leaves `R2` and `R3` untouched, whereas `ADD X` overwrites the implicit accumulator `ACC` with `ACC + Mem[X]`.",
              "With 1 operand field instead of 3, 1-address instructions are shorter (narrower), not wider."
            ],
            answer: "3-address Load-Store ISAs preserve both source registers during ALU operations, whereas 1-address ALU ops implicitly overwrite `ACC`.",
            explanation: "Non-destructive 3-register ALU instructions reduce temporary spills and simplify compiler optimization compared to single-accumulator overwriting."
          },
          {
            id: "coa-gap-if-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Expanding Opcode Decoder",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why must expanding opcodes satisfy the **prefix-free property**?",
            options: [
              "So that every instruction takes exactly 1 clock cycle regardless of cache misses.",
              "So the Control Unit can unambiguously distinguish a shorter-opcode (more-operand) instruction from the leading bits of a longer-opcode (fewer-operand) instruction.",
              "So that register numbers can be encoded using floating-point exponents.",
              "So that variable-length x86 instructions always align on 64-byte cache lines."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Cache misses and multi-cycle execution are orthogonal to opcode uniqueness.",
              "Correct! If `1111` were assigned to an actual 3-address instruction *and* also used as the prefix for 2-address ops, decoding any word starting with `1111` would be ambiguous.",
              "Register indices are plain unsigned binary integers, never floating-point.",
              "x86 instructions are 1–15 bytes and unaligned; expanding opcodes apply to fixed-length word encodings."
            ],
            answer: "So the Control Unit can unambiguously distinguish a shorter-opcode (more-operand) instruction from the leading bits of a longer-opcode (fewer-operand) instruction.",
            explanation: "Prefix-freeness guarantees a unique decoding path in the opcode bit tree—just like Huffman codes."
          }
        ]
      },

      // -----------------------------------------------------------------------
      // Concept 2: CPU Performance Metrics & Amdahl's Law
      // -----------------------------------------------------------------------
      {
        id: "coa-gap-perf-amdahl",
        title: "CPU Performance Metrics (CPU Time, CPI, MIPS, Speedup & Amdahl's Law)",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Performance Analysis & Laws",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Core guaranteed numerical area: Iron Law, effective CPI, and Amdahl's Law." },
          { exam: "TRE", priority: "High", note: "Frequent questions on CPU time, MIPS definition, and speedup ratios." },
          { exam: "SEBI", priority: "Low", note: "Useful intuition for throughput vs latency; rarely calculated directly." },
          { exam: "RBI", priority: "Low", note: "Minimal direct exam weightage." }
        ],
        syllabusTags: ["COA", "CPU Time", "CPI", "MIPS", "Amdahl's Law", "Speedup", "Numerical"],
        definition:
          "CPU performance is governed by the **Iron Law of Processor Performance**: `T_cpu = (IC × CPI) / f = IC × CPI × T_clk`, where `IC` is dynamic instruction count, `CPI` is average cycles per instruction, and `f` is clock rate (`T_clk = 1/f`). **Amdahl's Law** bounds the overall speedup when a fraction `p` of execution time is improved by a factor `k`: `S = 1 / ((1 - p) + p/k)`.",
        whyItExists:
          "Marketing specs like GHz clock rate or raw **MIPS** (Millions of Instructions Per Second) routinely mislead buyers: a CISC machine executing fewer powerful instructions at lower MIPS—or a compiler removing redundant instructions while raising `CPI`—can finish the exact same program **faster**. The Iron Law and Amdahl's Law keep optimization grounded in **wall-clock execution time**.",
        howItWorks:
          "1. **Iron Law of Performance**:\n   `T_cpu = IC × CPI_eff × T_clk = (IC × CPI_eff) / f`\n   - `IC` depends on: **Algorithm, Compiler, ISA**.\n   - `CPI_eff` depends on: **ISA, Compiler (instruction mix), Microarchitecture (pipeline/cache)**.\n   - `T_clk = 1/f` depends on: **Microarchitecture (pipeline depth), VLSI technology**.\n   Performance is defined as `P = 1 / T_cpu`, so `Speedup = T_old / T_new = P_new / P_old`.\n\n2. **Weighted Effective CPI**:\n   For `m` instruction classes with dynamic frequency fraction `f_i` (where `∑ f_i = 1`) and cycles per instruction `c_i`:\n   `CPI_eff = ∑ (f_i × c_i)`\n   Remember to include **memory stall cycles** when given cache miss penalties:\n   `CPI_total = CPI_base + (MemRefs / Instr) × MissRate × MissPenalty`\n\n3. **Why MIPS Can Mislead**:\n   `MIPS = IC / (T_cpu × 10^6) = f / (CPI × 10^6)`\n   MIPS **ignores `IC`** (instruction richness)! It fails in 3 classic ways:\n   - **Across different ISAs**: A RISC CPU uses more simple instructions for the same task, inflating MIPS without reducing `T_cpu`.\n   - **Across compiler optimizations**: Removing easy 1-cycle ALU ops drops `IC` (making the program *faster*) while raising average `CPI`—so **MIPS drops even though runtime improved!**\n   - **Even on the same machine**: Floating-point-heavy code gets lower MIPS than integer-loop code.\n   *(Note: MFLOPS suffers similarly if comparing machines with different built-in FP ops like hardware `sqrt` vs software library.)*\n\n4. **Amdahl's Law (Fixed-Problem-Size Bound)**:\n   - Let `p` (`0 ≤ p ≤ 1`) be the fraction of the **ORIGINAL** execution time affected by an enhancement of speedup `k`.\n   - Unchanged serial fraction = `1 - p`.\n   - New time = `(1 - p)·T_old + (p / k)·T_old`.\n   - **`S_overall = 1 / ((1 - p) + p/k)`**\n   - **Upper limit (`k → ∞`)**: `S_max = 1 / (1 - p)` — the serial bottleneck caps speedup forever!\n   - **Multiple independent enhancements**: `S = 1 / ((1 - ∑p_i) + ∑(p_i / k_i))`.\n\n5. **Amdahl's Trap (`p` is Original TIME, Not Code/Instruction Share!)**:\n   If 40% of *instructions* are FP taking 4 cycles each and 60% are ALU taking 1 cycle each, the **time fraction** of FP is `(0.4 × 4) / (0.4×4 + 0.6×1) = 1.6 / 2.2 = 72.7%`, **NOT 40%!**\n\n6. **Gustafson's Law (Scaled Speedup Contrast)**:\n   While Amdahl holds problem size **fixed**, Gustafson observes that more cores let users solve **bigger** problems in the same time: `S_scaled = k - s·(k - 1)` where `s` is the serial fraction of the *parallelized* runtime.",
        keyDetails: [
          "**Always compare `T_cpu`, never `f` or `MIPS` alone**: Machine X is `n` times faster than Y means `T_Y / T_X = n`.",
          "**Dynamic vs Static `IC`**: The Iron Law uses **dynamic** instruction count (instructions actually *executed*, counting loop iterations), never static binary line count.",
          "**Inverse MIPS trap**: Eliminating fast 1-cycle instructions lowers `IC`, raises `CPI_eff`, *reduces* `MIPS`, yet **speeds up** the program!",
          "**Time fraction ≠ Instruction fraction**: Always convert instruction mix to *cycle/time share* before plugging `p` into Amdahl's Law.",
          "**Amdahl's serial wall**: Even with infinite cores (`k → ∞`), a program that is 10% serial (`1 - p = 0.10`) can **never** exceed `1 / 0.10 = 10×` speedup.",
          "**Geometric mean for benchmarks**: SPEC ratios are aggregated using the **geometric mean** (`(∏ r_i)^(1/n)`), not arithmetic mean, so choice of reference machine doesn't flip rankings."
        ],
        workedExample: {
          title: "Lower MIPS Running Faster + Amdahl's Law Time-Fraction Derivation",
          scenario:
            "On a 2.0 GHz CPU, a program executes `10^9` instructions: 50% ALU (1 cyc), 25% Load/Store (2 cyc), 15% Branch (2 cyc), 10% FP (4 cyc). An optimizer eliminates 40% of the ALU instructions (leaving all other instructions unchanged). Compute `T_cpu`, `CPI`, and `MIPS` before and after—then apply Amdahl's Law if an FP unit makes FP `4×` faster.",
          expectedOutcome:
            "**Before**: `CPI_A = 0.50(1) + 0.25(2) + 0.15(2) + 0.10(4) = 1.70`. `T_A = (10^9 × 1.70) / (2×10^9) = 0.85 s`. `MIPS_A = 2000 / 1.70 ≈ 1176.5 MIPS`.\n**After ALU optimization**: 20% of total IC removed (`IC_B = 0.8 × 10^9`). Remaining cycles = `0.30(1)+0.25(2)+0.15(2)+0.10(4) = 1.50` per original instruction ⇒ `CPI_B = 1.50 / 0.80 = 1.875`. `T_B = (0.8×10^9 × 1.875) / (2×10^9) = 0.75 s` (**1.133× faster!**). `MIPS_B = 2000 / 1.875 ≈ 1066.7 MIPS` (**MIPS dropped by 9.3% despite faster execution!**).\n**Amdahl on original `T_A`**: Original FP *time share* = `0.40 / 1.70 ≈ 0.2353` (NOT 0.10!). Making FP `4×` faster gives `S = 1 / ((1 - 0.2353) + 0.2353/4) = 1 / 0.8235 ≈ 1.214×`."
        },
        visual: {
          title: "Amdahl's Law Execution Timeline (`p = 80%` Parallelizable, `1 - p = 20%` Serial)",
          caption: "Accelerating the 80% fraction by 4× shrinks it from 80% to 20%, cutting total time to 40% (2.5× speedup). Even infinite speedup leaves the 20% serial wall (max 5×).",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Normalized Execution Time (% of Original T_old = 100%)",
            rows: [
              {
                lane: "Original (1×)",
                segments: [
                  { label: "Serial (20%)", startPct: 0, widthPct: 20, tone: "error" },
                  { label: "Parallelizable / Enh. (80%)", startPct: 20, widthPct: 80, tone: "accent" }
                ]
              },
              {
                lane: "k = 2×",
                segments: [
                  { label: "Serial 20%", startPct: 0, widthPct: 20, tone: "error" },
                  { label: "80% / 2 = 40%", startPct: 20, widthPct: 40, tone: "success" }
                ]
              },
              {
                lane: "k = 4×",
                segments: [
                  { label: "Serial 20%", startPct: 0, widthPct: 20, tone: "error" },
                  { label: "20%", startPct: 20, widthPct: 20, tone: "success" }
                ]
              },
              {
                lane: "k → ∞ (Limit)",
                segments: [
                  { label: "Serial 20% → Max 5×", startPct: 0, widthPct: 20, tone: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Serial Wall (Red, 1 - p)", desc: "Cannot be shortened by the enhancement; dictates the hard ceiling `S_max = 1 / (1 - p)`." },
            { label: "Enhanced Fraction (Blue → Green)", desc: "Shrinks linearly as `p / k`, delivering diminishing returns as `k` grows (`k=2 → 1.67×`, `k=4 → 2.5×`, `k=∞ → 5×`)." }
          ],
          walkthroughSteps: [
            "Start with total baseline time `100%` = `20%` serial + `80%` parallelizable.",
            "Doubling the speed of the 80% part (`k=2`) drops total time to `60%` (`100/60 = 1.67×`, NOT `2×`).",
            "Quadrupling it (`k=4`) drops total time to `40%` (`100/40 = 2.5×`).",
            "Even an infinitely fast engine (`k→∞`) cannot shrink the 20% serial phase, capping speedup permanently at `5×`."
          ]
        },
        comparisonTable: {
          title: "CPU Performance Metrics & Scaling Laws Comparison",
          headers: ["Metric / Law", "Formula", "What It Measures", "Primary Blind Spot / Trap"],
          rows: [
            ["CPU Execution Time", "`(IC × CPI) / f`", "True wall-clock time for a program", "Must use **dynamic** `IC` and include stall cycles if any"],
            ["Effective CPI", "`∑ (freq_i × cycles_i)`", "Avg cycles per executed instruction", "Ignores clock rate `f` and total `IC`"],
            ["MIPS", "`f / (CPI × 10^6)`", "Millions of instructions retired/sec", "Ignores `IC`; drops when fast ops are optimized away!"],
            ["MFLOPS", "`FP_ops / (T_cpu × 10^6)`", "FP throughput (scientific codes)", "Depends on program FP mix & complex ops (`sqrt`, `div`)"],
            ["Amdahl's Law", "`1 / ((1 - p) + p/k)`", "Fixed-problem-size speedup bound", "`p` must be **original TIME** share, not instruction count"],
            ["Gustafson's Law", "`k - s(k - 1)`", "Scaled-problem-size speedup", "Assumes workload grows linearly with cores"]
          ]
        },
        examples: [
          {
            title: "Quick Verification Calculator Trace for Iron Law & Multi-Enhancement Amdahl",
            description: "Structured walkthrough verifying unit conversions (`GHz` ↔ `ns`, `CPI` stalls, and simultaneous optimization of two components).",
            language: "text",
            code: `=== Case 1: Cache Stall Impact on Effective CPI ===
Base CPI (ideal cache) = 1.2
Clock rate f           = 3.0 GHz (T_clk = 0.333 ns)
Memory refs / instr    = 1.4  (1.0 I-fetch + 0.4 data)
Cache miss rate        = 5%   (0.05)
Miss penalty           = 40 cycles

Stall CPI  = 1.4 * 0.05 * 40 = 2.8 cycles/instr
Total CPI  = 1.2 + 2.8       = 4.0 cycles/instr
Speedup if ideal cache (0 misses) = 4.0 / 1.2 = 3.33x!

=== Case 2: Two Independent Enhancements (Amdahl) ===
Baseline T_old = 100 s:
  DB queries (p1 = 0.50) made k1 = 5x faster
  Crypto     (p2 = 0.20) made k2 = 2x faster
  Remaining  (1 - 0.50 - 0.20 = 0.30) unchanged

T_new   = 30 + (50 / 5) + (20 / 2) = 30 + 10 + 10 = 50 s
Speedup = 100 / 50 = 2.0x  (Note: NOT 1/(1-0.7) = 3.33x!)`,
            output: `Case 1 -> Stall CPI = 2.80 | Effective CPI = 4.00 | Ideal-cache speedup = 3.33x
Case 2 -> New Time = 50 s  | Overall Speedup = 2.00x (50 s saved out of 100 s)`
          }
        ],
        prosCons: {
          advantages: [
            "Iron Law cleanly separates algorithm/compiler (`IC`), microarchitecture (`CPI`), and silicon (`f`) trade-offs.",
            "Amdahl's Law prevents wasted engineering budget on speeding up small-fraction routines (\"Make the common case fast\")."
          ],
          disadvantages: [
            "Amdahl's Law treats workload size as rigid and ignores communication/synchronization overhead that grows with `k`.",
            "Single-number metrics (MIPS, Peak GFLOPS) ignore memory stalls, branch mispredictions, and instruction richness."
          ],
          useCases: [
            "Hardware-software co-design: deciding whether to spend transistors on a faster FP unit vs larger L1/L2 cache.",
            "Evaluating compiler optimizations (`-O2`, `-O3`) via actual wall-clock runtime across benchmark suites."
          ]
        },
        examPoints: [
          "**Iron Law gold rule**: `T_cpu = (IC × CPI) / f` — units cancel cleanly: `(instr × cyc/instr) / (cyc/s) = s`.",
          "**Clock rate unit traps**: `1 GHz = 10^9 Hz` (`T_clk = 1 ns`); `2.5 GHz` ⇒ `T_clk = 0.4 ns`. Watch `MHz (10^6)` vs `GHz (10^9)`!",
          "**Consecutive vs simultaneous Amdahl**: Two enhancements apply to *disjoint* original shares `p1`, `p2` via `1 / ((1-p1-p2) + p1/k1 + p2/k2)`—never just multiply their individual speedups unless they affect orthogonal phases (like overlapping? No, sequential disjoint phases add times!).",
          "**Always check feasibility of target speedup**: If `S_target >= 1 / (1 - p)`, NO finite `k` can achieve it!",
          "**\"Make the common case fast\"** is the direct engineering corollary of Amdahl's Law."
        ],
        quickRevision: [
          {
            id: "coa-gap-perf-q1",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Iron Law",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A program executes `2 × 10^9` dynamic instructions on a `4 GHz` processor with an effective `CPI` of `1.6`. What is the CPU execution time?",
            options: ["0.40 s", "0.80 s", "1.25 s", "3.20 s"],
            correctOptionIndex: 1,
            optionExplanations: [
              "0.40 s divides by 2 extra times (uses CPI = 0.8 or f = 8 GHz).",
              "Correct! `T_cpu = (IC × CPI) / f = (2 × 10^9 × 1.6) / (4 × 10^9) = 3.2 / 4 = 0.80 s`.",
              "1.25 s is the reciprocal `1 / 0.80` (throughput/speed rate, not time).",
              "3.20 s is total cycles in billions without dividing by the `4 GHz` clock rate."
            ],
            answer: "0.80 s",
            explanation: "Substitute directly into `T_cpu = (IC × CPI) / f`: `3.2 × 10^9 cycles / 4 × 10^9 cycles/s = 0.80 seconds`."
          },
          {
            id: "coa-gap-perf-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Amdahl's Law",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A feature consumes `60%` of total execution time. By what speedup factor `k` must this feature be accelerated to achieve an **overall speedup of `2×`**?",
            options: ["3×", "4×", "6×", "8×"],
            correctOptionIndex: 2,
            optionExplanations: [
              "At `k = 3`, overall speedup is `1 / (0.4 + 0.6/3) = 1 / 0.6 = 1.67×`.",
              "At `k = 4`, overall speedup is `1 / (0.4 + 0.6/4) = 1 / 0.55 = 1.82×`.",
              "Correct! `2 = 1 / (0.4 + 0.6/k) ⇒ 0.4 + 0.6/k = 0.5 ⇒ 0.6/k = 0.1 ⇒ k = 6×`.",
              "At `k = 8`, overall speedup is `1 / (0.4 + 0.6/8) = 1 / 0.475 = 2.11×` (exceeds requirement)."
            ],
            answer: "6×",
            explanation: "Unchanged serial time is `40%`. To cut total time from `100%` to `50%`, the `60%` enhanced part must shrink to `10%` (`60 / 10 = 6×`)."
          },
          {
            id: "coa-gap-perf-q3",
            type: "Numerical",
            difficulty: "Advanced",
            subtopic: "Amdahl Time-Share Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In a program, `25%` of *executed instructions* are Multiply instructions taking `4 cycles` each, and `75%` are ALU instructions taking `1 cycle` each. If hardware makes Multiply `2×` faster (2 cycles), what is the overall speedup?",
            options: ["1.14×", "1.40×", "1.25×", "1.33×"],
            correctOptionIndex: 1,
            optionExplanations: [
              "1.14× incorrectly plugs instruction share `p = 0.25` into Amdahl's Law: `1 / (0.75 + 0.25/2) = 1.14×`!",
              "Correct! Original cycles per instr = `0.25(4) + 0.75(1) = 1.75` (Multiply time share = `1.0 / 1.75 = 57.1%`). New CPI = `0.25(2) + 0.75(1) = 1.25`. Speedup = `1.75 / 1.25 = 1.40×`!",
              "1.25× is the new CPI, not the speedup ratio.",
              "1.33× is an incorrect ratio approximation (`4/3`)."
            ],
            answer: "1.40×",
            explanation: "Never plug instruction percentage directly into Amdahl's Law! Convert to cycle/time share first (`1.0 / 1.75`), or simply take `CPI_old / CPI_new = 1.75 / 1.25 = 1.40×`."
          },
          {
            id: "coa-gap-perf-q4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Why MIPS Misleads",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A):** A compiler optimization can reduce a program's **MIPS** rating while making the program finish *faster*.\n**Reason (R):** Because `MIPS = f / (CPI × 10^6)`, eliminating many fast 1-cycle instructions lowers `IC` yet raises the average `CPI` of the remaining instructions.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! Removing 1-cycle ALU ops decreases `IC` more than `CPI` increases, reducing `T_cpu = IC·CPI/f`, while `MIPS = f/(CPI·10^6)` strictly drops.",
              "R directly explains the exact algebraic mechanism behind A.",
              "R is mathematically exact: `MIPS = IC / (T_cpu × 10^6) = f / (CPI × 10^6)`.",
              "A is a famous proven counterexample from Patterson & Hennessy."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation: "MIPS omits dynamic instruction count `IC`. Any optimization that strips cheap instructions raises average `CPI`, depressing MIPS even as real wall-clock speed improves."
          },
          {
            id: "coa-gap-perf-q5",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Amdahl Upper Limit",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If `85%` of a workload can be parallelized across CPU cores and `15%` is strictly sequential, what is the **maximum theoretical speedup** even with an infinite number of cores?",
            options: ["5.67×", "6.67×", "15×", "85×"],
            correctOptionIndex: 1,
            optionExplanations: [
              "5.67× computes `85 / 15` instead of `100 / 15` (forgets the 15% itself stays in the denominator!).",
              "Correct! As `k → ∞`, `p/k → 0`, so `S_max = 1 / (1 - p) = 1 / 0.15 = 6.67×`.",
              "15× confuses the serial percentage (`15%`) with the speedup multiplier.",
              "85× confuses the parallel percentage with speedup."
            ],
            answer: "6.67×",
            explanation: "Amdahl's asymptote is `1 / (1 - p) = 1 / 0.15 ≈ 6.67×`. The 15% sequential portion alone dominates total runtime once parallel time approaches zero."
          }
        ]
      }
    ]
  },

  // ---------------------------------------------------------------------------
  // Topic 2: Secondary Storage & Parallel Processing
  // ---------------------------------------------------------------------------
  {
    id: "coa-t-storage-parallel",
    title: "7. Secondary Storage (HDD/SSD) & Parallel Processing",
    moduleId: "coa-mod-parallel",
    moduleTitle: "Module 6 · Secondary Storage & Parallel Processing",
    summary:
      "Hard disk drive geometry, seek + rotational latency + transfer time numericals, NAND flash SSD internals (FTL, erase-blocks, TRIM, wear leveling), Flynn's taxonomy (SISD/SIMD/MISD/MIMD), multicore UMA/NUMA, and MESI cache coherence.",
    concepts: [
      // -----------------------------------------------------------------------
      // Concept 3: Secondary Storage (HDD & SSD)
      // -----------------------------------------------------------------------
      {
        id: "coa-gap-secondary-storage",
        title: "Secondary Storage: HDD Access-Time Numericals & SSD FTL / Wear Leveling",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Magnetic Disks & Flash Storage",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "HDD seek + rotational + transfer time and CHS capacity calculations are staple numericals." },
          { exam: "TRE", priority: "High", note: "Direct questions on RPM, rotational latency, SSD vs HDD, and TRIM/wear leveling." },
          { exam: "SEBI", priority: "Low", note: "Occasional infra/storage sanity check (HDD vs SSD, RAID context)." },
          { exam: "RBI", priority: "Low", note: "Low direct syllabus weightage." }
        ],
        syllabusTags: ["COA", "OS", "HDD", "SSD", "Rotational Latency", "FTL", "Wear Leveling"],
        definition:
          "An **HDD (Hard Disk Drive)** stores bits magnetically on spinning platters accessed by moving heads; total I/O access time equals **`T_seek + T_rotational_latency + T_transfer (+ T_controller)`**. An **SSD (Solid-State Drive)** stores charge in non-volatile **NAND Flash** cells with zero moving parts, managed internally by a **Flash Translation Layer (FTL)** performing logical-to-physical mapping, garbage collection, and **wear leveling**.",
        whyItExists:
          "DRAM is volatile and expensive per GB; secondary storage provides persistent, high-capacity storage at orders of magnitude lower cost. Understanding HDD millisecond physics explains why databases favor **sequential scans and large blocks**—and understanding NAND Flash asymmetry explains why SSDs need **TRIM, over-provisioning, and wear leveling** to stay fast and survive years of writes.",
        howItWorks:
          "1. **HDD Geometry & Capacity**:\n   - Platters have 2 surfaces (heads `H`), concentric **tracks** grouped vertically into **cylinders (`C`)**, and each track holds **sectors (`S`)** of `B` bytes (legacy `512 B`, modern Advanced Format `4 KiB`).\n   - Total Disk Capacity = **`C × H × S × B`** bytes *(note: real modern drives use **Zoned Bit Recording (ZBR)** so outer tracks hold more sectors than inner tracks!)*. \n\n2. **Exact HDD Access Time Formula**:\n   - **Seek Time (`T_seek`)**: Time to mechanically move the read/write arm to the target cylinder (typically `3–10 ms`).\n   - **Rotational Latency (`T_lat`)**: Time waiting for the target sector to spin under the head.\n     - Disk speed = `RPM` ⇒ `rev/sec = RPM / 60`.\n     - Full revolution `T_rot = 60 / RPM` seconds (`= 60,000 / RPM` ms).\n     - **Average** rotational latency = **`0.5 × T_rot`** (half revolution).\n     - **Worst-case** rotational latency = `1 × T_rot` (missed by one bit!).\n   - **Transfer Time (`T_transfer`)**: Time for data bytes to stream past the head:\n     - `T_transfer = (Bytes_to_read / Bytes_per_track) × T_rot`  (or `Bytes / TransferRate`).\n     - Sustained track transfer rate = `Bytes_per_track × (RPM / 60)`.\n   - **Controller / Queue Overhead (`T_ctrl`)**: Small fixed overhead (`0.1–1 ms`, included only if specified).\n\n3. **NAND Flash SSD Architecture & FTL**:\n   - **Granularity Mismatch (The Crucial Trap!)**:\n     - **Read / Program (Write)** unit = **Page** (`4–16 KiB`).\n     - **Erase** unit = **Block** (`128–512` pages ≈ `2–8 MiB`)!\n     - NAND **cannot overwrite a page in place**—a cell must be **erased** (reset all bits to `1`) at *block* granularity before re-programming!\n   - **Flash Translation Layer (FTL)**: Presents a logical block device (LBAs) to the OS while silently writing updated pages to **fresh free pages** (**out-of-place write**), updating its LBA→PBA map, and marking old pages **stale/invalid**.\n   - **Garbage Collection (GC) & Write Amplification**: Copies *valid* pages out of a victim block into a clean block, then erases the victim block. **Write Amplification Factor (`WAF = Flash bytes written / Host bytes written`) > 1** degrades speed and endurance.\n   - **TRIM (SATA) / Deallocate (NVMe)**: OS tells the SSD when files are deleted so GC stops wasting writes copying dead pages!\n   - **Wear Leveling**: P/E (Program/Erase) cycles wear out oxide insulation (SLC `~100K`, MLC `~3–10K`, TLC `~1–3K`, QLC `~100–1K`). **Dynamic** spreads hot writes across free blocks; **Static** also relocates *cold* static files so those low-wear blocks rotate into service!",
        keyDetails: [
          "**Half-revolution average**: Always use **`0.5 × (60,000 / RPM)` ms** for *average* rotational latency (e.g., `5400 RPM → 5.56 ms`, `7200 RPM → 4.17 ms`, `10000 RPM → 3.0 ms`, `15000 RPM → 2.0 ms`).",
          "**Sequential vs Random HDD gap**: Reading `N` **contiguous** sectors on one track pays `T_seek + T_lat` **once**; reading `N` **random** sectors pays `T_seek + T_lat` **`N` times**!",
          "**Read/Write in Pages, Erase in Blocks**: Out-of-place writes inside the FTL mean SSDs require **Garbage Collection**, not mechanical seeks.",
          "**Dynamic vs Static Wear Leveling**: Dynamic wear leveling skips cold blocks (like OS files), letting hot blocks burn out first; **static wear leveling** periodically moves cold data to worn blocks to equalize P/E cycles across the *entire* chip.",
          "**TRIM prevents slowdowns**: Without `TRIM`/`fstrim`, the SSD doesn't know OS-deleted sectors are dead and copies garbage during every GC cycle, spiking `WAF`.",
          "**Over-provisioning**: Extra hidden flash (e.g., 7–28%) reserved inside SSDs improves GC headroom and extends lifespan."
        ],
        workedExample: {
          title: "Contiguous 4 KiB vs 8 Random Sectors on a 7200 RPM HDD",
          scenario:
            "A 7200 RPM HDD has average seek time `8.0 ms`, `200 sectors/track`, `512 B/sector`, and controller overhead `0.2 ms` per I/O request. Compute the time to read **(a) 4 KiB (8 contiguous sectors)** on one track, and **(b) 8 random sectors** scattered across different cylinders.",
          expectedOutcome:
            "1 rev = `60,000 / 7200 = 8.333 ms` ⇒ avg rotational latency `T_lat = 4.167 ms`.\n1 track = `200 × 512 B = 102,400 B` ⇒ transfer rate = `102,400 × 120 = 12.288 MB/s`.\nTransfer time per sector = `8.333 / 200 = 0.0417 ms`; for 8 sectors = `0.333 ms`.\n**(a) Contiguous 4 KiB**: `8.0 + 4.167 + 0.333 + 0.2 = 12.70 ms`.\n**(b) 8 Random Sectors**: `8 × (8.0 + 4.167 + 0.0417 + 0.2) = 8 × 12.4083 ≈ 99.27 ms` (**7.8× slower** than contiguous!)."
        },
        visual: {
          title: "HDD Single-I/O Latency Decomposition (Contiguous 4 KiB at 7200 RPM)",
          caption: "Mechanical positioning (seek + rotational wait) consumes ~96% of total access time for a small 4 KiB read; data transfer is just 2.6%!",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Elapsed Time (Total = 12.70 ms)",
            rows: [
              {
                lane: "7200 RPM HDD",
                segments: [
                  { label: "Ctrl", startPct: 0, widthPct: 2, tone: "dim" },
                  { label: "Seek Time · 8.00 ms (63%)", startPct: 2, widthPct: 63, tone: "error" },
                  { label: "Avg Rot. Lat · 4.17 ms (33%)", startPct: 65, widthPct: 32, tone: "warn" },
                  { label: "Xfer", startPct: 97, widthPct: 3, tone: "success" }
                ]
              },
              {
                lane: "NVMe SSD (ref)",
                segments: [
                  { label: "~0.08 ms", startPct: 0, widthPct: 2, tone: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Seek Time (Red, 63%)", desc: "Arm movement across cylinders dominates random HDD latency." },
            { label: "Rotational Latency (Amber, 33%)", desc: "Half-spin wait at 7200 RPM (`4.17 ms`)—can drop only with higher RPM." },
            { label: "Transfer Time (Green, 2.6%)", desc: "Actual magnetic streaming (`0.33 ms` for 4 KiB)—only becomes large in multi-MB sequential reads." },
            { label: "NVMe SSD (~80 µs)", desc: "No seek arm or spinning platter; random 4 KiB reads complete >100× faster." }
          ],
          walkthroughSteps: [
            "OS sends read request over SATA/SAS; controller incurs ~`0.20 ms` overhead.",
            "Actuator arm moves to the target cylinder (`8.00 ms` average seek).",
            "Disk waits half a revolution on average (`4.17 ms`) for sector 0 of the 4 KiB block.",
            "All 8 contiguous sectors stream past the head in `0.33 ms`—so enlarging block size improves effective throughput dramatically."
          ]
        },
        extraVisuals: [
          {
            title: "SSD Flash Translation Layer (FTL) Out-of-Place Write & Garbage Collection",
            caption: "Overwriting logical page L4 writes new data to a clean physical page, marks the old copy stale, and reclaims stale pages later via block-level erase.",
            spec: {
              kind: "architecture-flow",
              layout: "horizontal",
              boxes: [
                { id: "host", title: "OS / Filesystem", subtitle: "Write LBA L4", items: ["Sends TRIM on delete", "Sees normal blocks"], tone: "neutral" },
                { id: "ftl", title: "FTL Controller", subtitle: "LBA → PBA Map", items: ["Wear leveling (P/E)", "Out-of-place redirect"], tone: "accent" },
                { id: "blkA", title: "NAND Block A", subtitle: "2–8 MiB Erase Unit", items: ["P0: Valid", "P1: Old L4 (STALE)", "Needs full erase"], tone: "warn" },
                { id: "blkB", title: "NAND Block B", subtitle: "Fresh Free Pages", items: ["P0: New L4 (VALID)", "GC copies valid P0 here"], tone: "success" }
              ],
              links: [
                { from: "host", to: "ftl", label: "Write L4" },
                { from: "ftl", to: "blkA", label: "Mark P1 stale" },
                { from: "ftl", to: "blkB", label: "Program P0" }
              ]
            },
            components: [
              { label: "FTL Mapping Table", desc: "Stored in onboard DRAM/SRAM + persisted in NAND; decouples logical addresses from physical wear." },
              { label: "Stale Page (Block A)", desc: "Cannot be overwritten until the entire surrounding 2–8 MiB block is copied and erased." },
              { label: "TRIM Command", desc: "Lets the OS notify the FTL about deleted files so GC skips copying dead valid-marked pages." }
            ],
            walkthroughSteps: [
              "Host requests updating logical sector `L4` with new bytes.",
              "FTL redirects the write to a pre-erased page in Block B and updates `L4 → BlockB.P0`.",
              "The old physical page `BlockA.P1` is flagged stale (not immediately erased).",
              "During idle GC, valid pages from Block A are copied elsewhere, then Block A is erased in one bulk pulse to reset all cells to `1`."
            ]
          }
        ],
        comparisonTable: {
          title: "HDD vs SATA SSD vs NVMe SSD Architecture",
          headers: ["Property", "Magnetic HDD", "SATA SSD (AHCI)", "NVMe SSD (PCIe)"],
          rows: [
            ["Storage Medium", "Spinning magnetic platters", "NAND Flash (charge traps)", "NAND Flash (charge traps)"],
            ["Random 4 KiB Latency", "`~5–15 ms`", "`~0.1–0.3 ms`", "`~0.02–0.1 ms`"],
            ["Max Seq Throughput", "`~150–250 MB/s`", "`~550 MB/s` (SATA III cap)", "`~3,500–14,000 MB/s` (PCIe 3–5)"],
            ["Command Queue Depth", "1 queue × 32 (NCQ)", "1 queue × 32 commands", "64K queues × 64K commands each"],
            ["In-Place Overwrite?", "Yes (magnetic flip)", "No (page write, block erase)", "No (page write, block erase)"],
            ["Key Failure / Wear Mode", "Head crash, motor wear", "Finite P/E cycles, WAF", "Finite P/E cycles, WAF, thermals"]
          ]
        },
        examples: [
          {
            title: "Inspecting Disk Sector Geometry, Rotational Flag & SSD TRIM on Linux",
            description: "Real Linux sysfs/util-linux commands verifying logical vs physical sector size, HDD vs SSD (`ROTA`), and periodic `fstrim`.",
            language: "bash",
            code: `# Check rotational flag (1=HDD, 0=SSD), logical/physical sector sizes, scheduler
lsblk -o NAME,ROTA,SIZE,LOG-SEC,PHY-SEC,DISC-MAX,SCHED

# Trigger manual TRIM on mounted SSD root (normally automated via fstrim.timer)
sudo fstrim -v /`,
            output: `NAME        ROTA   SIZE LOG-SEC PHY-SEC DISC-MAX SCHED
sda            1     2T     512    4096       0B mq-deadline
nvme0n1        0   512G     512    4096       2T none
/: 41.8 GiB (44882411520 bytes) trimmed`
          }
        ],
        prosCons: {
          advantages: [
            "HDDs remain unbeatable in cost-per-TB for cold backups, archival logs, and massive sequential lakes.",
            "SSDs deliver 100×+ lower random latency, silent shock-proof operation, and extreme NVMe queue parallelism."
          ],
          disadvantages: [
            "HDD performance collapses under random I/O due to millisecond mechanical seeks and rotational waits.",
            "SSDs suffer finite P/E endurance, write amplification, and higher $/TB than spinning rust."
          ],
          useCases: [
            "Databases / OLTP / OS boot / VMs → NVMe SSDs (random 4K–16K IOPS).",
            "Regulatory 7-year audit archives & cold sequential backups → High-capacity HDDs / tape / object storage."
          ]
        },
        examPoints: [
          "**Sector-capacity formula**: `Capacity = Cylinders × Heads (Surfaces) × Sectors/Track × Bytes/Sector`.",
          "**Avg rotational latency**: `30,000 / RPM` milliseconds (`0.5 × 60,000 / RPM`). Memorize: `7200 → 4.17 ms`, `10000 → 3.0 ms`, `15000 → 2.0 ms`!",
          "**Always verify whether transfer time is asked for *one sector* or *one full track***: full track takes exactly **`1 × T_rot`**!",
          "**SSD endurance trap**: Erasing happens per **block** (MBs), writing per **page** (KBs). **Static wear leveling** moves cold data so all blocks age evenly.",
          "**TRIM vs Defragmentation**: *Never* defragment an SSD—defrag generates pointless P/E writes without speeding up random flash reads! Use `TRIM` instead."
        ],
        quickRevision: [
          {
            id: "coa-gap-ss-q1",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "Rotational Latency",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the **average rotational latency** of a `15,000 RPM` enterprise hard disk drive?",
            options: ["1.0 ms", "2.0 ms", "4.0 ms", "4.17 ms"],
            correctOptionIndex: 1,
            optionExplanations: [
              "1.0 ms is a quarter revolution (half of the average latency).",
              "Correct! `15,000 / 60 = 250 rev/s` ⇒ full rev = `4.0 ms` ⇒ average rotational latency = `0.5 × 4.0 = 2.0 ms`.",
              "4.0 ms is the **worst-case** full revolution time, not the average.",
              "4.17 ms is the average rotational latency of a `7,200 RPM` drive."
            ],
            answer: "2.0 ms",
            explanation: "Average rotational latency equals half a revolution: `30,000 / 15,000 = 2.0 ms`."
          },
          {
            id: "coa-gap-ss-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "CHS Capacity",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A magnetic disk pack has `2,048` cylinders, `16` recording surfaces, `64` sectors per track, and `512` bytes per sector. What is its total formatted capacity?",
            options: ["512 MiB", "1 GiB", "2 GiB", "4 GiB"],
            correctOptionIndex: 1,
            optionExplanations: [
              "512 MiB forgets one factor of 2 (e.g., counts 8 surfaces instead of 16).",
              "Correct! `2^11 × 2^4 × 2^6 × 2^9 = 2^(11+4+6+9) = 2^30 bytes = 1 GiB`.",
              "2 GiB doubles the correct byte count (uses 1024 B/sector instead of 512 B/sector).",
              "4 GiB multiplies by 4 too many."
            ],
            answer: "1 GiB",
            explanation: "Convert each factor to a power of 2: `2048 (2^11) × 16 (2^4) × 64 (2^6) × 512 (2^9) = 2^30 B = 1 GiB`."
          },
          {
            id: "coa-gap-ss-q3",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "HDD Transfer Time",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A `6,000 RPM` disk has `400 sectors/track` of `512 bytes` each and `5 ms` average seek time. Roughly how long does it take to read **one entire track** starting from a random cylinder?",
            options: ["10.0 ms", "15.0 ms", "20.0 ms", "25.0 ms"],
            correctOptionIndex: 2,
            optionExplanations: [
              "10.0 ms adds seek (5) + avg latency (5) and forgets the `10 ms` track transfer time!",
              "15.0 ms forgets average rotational latency (5 ms) or halves the track transfer time.",
              "Correct! `T_rot = 60,000/6,000 = 10 ms`. `T_lat = 5 ms`. Reading all 400 sectors (entire track) takes 1 full revolution = `10 ms`. Total = `5 + 5 + 10 = 20.0 ms`.",
              "25.0 ms mistakenly uses worst-case rotational latency (`10 ms`) instead of average (`5 ms`)."
            ],
            answer: "20.0 ms",
            explanation: "`Seek (5 ms) + Avg Rotational Latency (5 ms) + 1 full track rotation (10 ms) = 20.0 ms`."
          },
          {
            id: "coa-gap-ss-q4",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "SSD NAND Flash",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why does overwriting a single 4 KiB file page inside an SSD cause **Write Amplification**?",
            options: [
              "Because the SSD must physically move a flash actuator arm to a distant die.",
              "Because NAND Flash writes at **page** granularity (KB) but erases only at **block** granularity (MB), forcing out-of-place writes and Garbage Collection to copy valid sibling pages.",
              "Because SSDs mirror every write twice automatically like RAID-1.",
              "Because SATA cables duplicate every checksum packet."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "SSDs have zero mechanical moving parts.",
              "Correct! Page-level programming vs block-level erasure forces the FTL to relocate live data during GC before erasing a block, so actual flash bytes written exceed host bytes written (`WAF > 1`).",
              "Consumer SSDs do not internally mirror all user writes in RAID-1.",
              "SATA link framing overhead does not cause page-vs-block write amplification."
            ],
            answer: "Because NAND Flash writes at **page** granularity (KB) but erases only at **block** granularity (MB), forcing out-of-place writes and Garbage Collection to copy valid sibling pages.",
            explanation: "NAND asymmetry (`read/program = page`, `erase = block`) forces out-of-place updates, stale page buildup, and GC relocation copies."
          },
          {
            id: "coa-gap-ss-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Wear Leveling & TRIM",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An SSD stores 60% rarely-modified OS/database reference files and 40% heavily overwritten temp logs. Which mechanism ensures the **blocks holding cold OS files** also share write wear over the SSD's lifetime?",
            options: [
              "Running classic Windows HDD disk defragmentation daily",
              "Dynamic wear leveling only",
              "Static wear leveling inside the FTL",
              "Increasing cylinder-head-sector (CHS) translation size"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Defragging an SSD wastes P/E cycles with no seek-time benefit.",
              "Dynamic wear leveling only distributes writes among **free/erased** blocks—it leaves cold OS blocks untouched and lightly worn while hot blocks burn out.",
              "Correct! Static wear leveling proactively migrates cold, unchanged data to heavily worn blocks so low-wear blocks re-enter the active pool.",
              "CHS is a legacy spinning-disk geometry abstraction unused by flash wear control."
            ],
            answer: "Static wear leveling inside the FTL",
            explanation: "Dynamic wear leveling rotates only hot writes; **static wear leveling** also relocates cold static blocks so every flash block ages uniformly."
          }
        ]
      },

      // -----------------------------------------------------------------------
      // Concept 4: Parallel Processing & Cache Coherence
      // -----------------------------------------------------------------------
      {
        id: "coa-gap-parallel",
        title: "Parallel Processing: Flynn's Taxonomy, Multicore & Cache Coherence",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Parallel Architecture & Coherence",
        phaseAlignment: "Supporting",
        examRelevance: [
          { exam: "GATE", priority: "High", note: "Flynn's taxonomy, speedup/SMP/NUMA, and MESI coherence/false sharing appear regularly." },
          { exam: "TRE", priority: "High", note: "Very common direct MCQs classifying SISD/SIMD/MISD/MIMD and real machines." },
          { exam: "SEBI", priority: "Low", note: "High-level multicore intuition only." },
          { exam: "RBI", priority: "Low", note: "Low direct weightage." }
        ],
        syllabusTags: ["COA", "Flynn's Taxonomy", "SIMD", "MIMD", "Multicore", "MESI", "Cache Coherence"],
        definition:
          "**Flynn's Taxonomy** (1966) classifies computer architectures along two orthogonal streams—**Instruction Streams (`I`)** and **Data Streams (`D`)**—into **SISD, SIMD, MISD, and MIMD**. Modern **multicore MIMD** processors give each core private L1/L2 caches over shared RAM, requiring hardware **cache coherence protocols (e.g., MESI)** so no core ever reads a stale copy of a shared memory word.",
        whyItExists:
          "Since ~2005, Dennard scaling broke down—raising single-core clock speeds past ~4 GHz triggers unsustainable heat/power walls (`P ∝ C·V²·f`). Architects therefore turned to **data-level parallelism (SIMD/GPUs)** and **thread-level parallelism (multicore MIMD)**, which immediately created the **cache coherence** and **false sharing** hazards.",
        howItWorks:
          "1. **Flynn's Four Classes**:\n   - **SISD** (*Single Instruction, Single Data*): Classic von Neumann uniprocessor (single scalar CPU; note pipelining overlaps stages of one stream, still SISD conceptually!).\n   - **SIMD** (*Single Instruction, Multiple Data*): One control unit broadcasts the same opcode across `k` ALUs operating in lockstep on distinct data lanes—e.g., vector processors, x86 **AVX-512**, ARM NEON, and **GPU warps (SIMT)**.\n   - **MISD** (*Multiple Instruction, Single Data*): Multiple distinct programs process the **same** data stream simultaneously—rare in general computing; textbook examples are **fault-tolerant triple modular redundancy** (Space Shuttle flight computers) and sometimes systolic pipelines.\n   - **MIMD** (*Multiple Instruction, Multiple Data*): Independent CPUs/cores execute distinct instruction streams on distinct data—modern multicore laptops, servers, and supercomputer clusters.\n\n2. **Shared-Memory MIMD: UMA vs NUMA**:\n   - **UMA (SMP — Symmetric Multiprocessing)**: Single memory pool with uniform latency from every core (limited scalability due to shared bus contention).\n   - **NUMA (Non-Uniform Memory Access)**: Each socket owns local DRAM (fast!) and reaches remote sockets' DRAM across interconnects like AMD Infinity Fabric / Intel UPI (slower!). OS schedulers strive for **NUMA affinity**.\n   - *(Contrast: **Distributed / NORMA** clusters pass explicit messages via MPI/RPC with no shared hardware address space.)*\n\n3. **The Cache Coherence Problem**:\n   Suppose `x = 10` is cached in both Core 0 (`L1`) and Core 1 (`L1`). Core 0 executes `x = 20`. If Core 0 uses write-back (or write-through without updating Core 1), Core 1 still reads **`10`** — violating coherence!\n   - Two hardware invariants (Lamport/H&P):\n     - **Single-Writer, Multiple-Reader (SWMR)**: At any instant, a cache line has either *one* writer or *many* readers.\n     - **Data-Value Invariant**: Every read sees the value of the most recent write.\n\n4. **Snooping Protocol: MESI States (Per 64-Byte Cache Line)**:\n   - **`M` (Modified)**: Only *this* cache holds the line, and it is **dirty** (differs from RAM). Must serve/write back on other cores' requests.\n   - **`E` (Exclusive)**: Only *this* cache holds the line, and it is **clean** (matches RAM). Can silently upgrade `E → M` on a local write with zero bus traffic!\n   - **`S` (Shared)**: Multiple caches may hold clean copies. A local write broadcasts **`Invalidate`** (`BusRdX`) so all peers transition to `I`, upgrading the writer to `M`.\n   - **`I` (Invalid)**: Stale/absent; next read triggers a cache miss (`BusRd`).\n   *(Note: Large many-core NUMA servers replace broadcast snooping with **Directory-Based Coherence** to avoid flooding the interconnect!)*\n\n5. **False Sharing (Performance Killer)**:\n   Coherence operates at **cache-line granularity (typically 64 bytes)**, NOT per byte/variable! If Core 0 updates `counter[0]` and Core 1 updates `counter[1]`—two *logically independent* variables sitting side by side inside the **same 64-byte line**—each write invalidates the other core's line, causing severe **coherence ping-pong**.",
        keyDetails: [
          "**Classic Flynn trap**: A **pipelined** single-core scalar CPU (e.g., classic 5-stage MIPS) is still **SISD**, NOT MIMD!",
          "**GPU = SIMD / SIMT**: 32 threads in a CUDA warp execute the same instruction across 32 data lanes (branch divergence masks off inactive lanes).",
          "**Coherence vs Consistency**: **Coherence** defines what values reads of a **single address** may return; **Memory Consistency** defines the visible ordering of reads/writes across **multiple distinct addresses**.",
          "**Write-Invalidate vs Write-Update**: MESI is **Write-Invalidate** (invalidates peer copies on write—saves bus bandwidth for bursts of local writes); Dragon/Firefly are Write-Update (broadcasts new data word every write).",
          "**Why `E` exists in MESI (vs MSI)**: Without `E`, modifying private thread-local data read from RAM still broadcasts a useless `Invalidate` bus transaction; `E → M` happens **silently**!",
          "**False sharing fix**: Pad per-thread hot counters to `alignas(64)` so each occupies its own cache line."
        ],
        workedExample: {
          title: "Tracing MESI Cache-Line Ping-Pong Under False Sharing",
          scenario:
            "Cores `C0` and `C1` each increment their own element (`arr[0]++` and `arr[1]++`, 8-byte `long`s) sitting inside the **same 64-byte cache line `L`**. Initially `L` is absent from all caches (`I`). Trace the first three operations.",
          expectedOutcome:
            "1. `C0` reads `arr[0]` (miss, no peer has `L`) → `L` loaded from RAM into `C0` in state **`E` (Exclusive)**.\n2. `C0` writes `arr[0] = 1` → silent upgrade **`E → M` (Modified)** with zero invalidation traffic.\n3. `C1` reads `arr[1]` (miss) → snooping forces `C0` to flush dirty `L` (`M → S`) and supply it to `C1` in state **`S` (Shared)**.\n4. `C1` writes `arr[1] = 1` → broadcasts `BusRdX / Invalidate`; `C0` transitions **`S → I`**, `C1` transitions **`S → M`**. Every alternating increment bounces ownership of the *entire* 64-byte line back and forth!"
        },
        visual: {
          title: "Flynn's Taxonomy 2×2 Matrix (Instruction Streams × Data Streams)",
          caption: "Orthogonal classification across instruction count (Single vs Multiple) and data count (Single vs Multiple).",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["SI (Single Instruction)", "MI (Multiple Instructions)"],
            colHeaders: ["SD (Single Data)", "MD (Multiple Data)"],
            cells: [
              [
                { value: "SISD · Scalar / Pipelined CPU (8086, classic MIPS)", highlight: "dim" },
                { value: "SIMD · Vector / AVX-512 / GPU Warp (SIMT)", highlight: "accent" }
              ],
              [
                { value: "MISD · Redundant Fault-Tolerant (TMR / Space Shuttle)", highlight: "warn" },
                { value: "MIMD · Multicore SMP, NUMA & Clusters", highlight: "success" }
              ]
            ],
            footnote: "Note: Real modern CPUs are often hybrids—e.g., an 8-core Intel/ARM chip is MIMD across cores, with SIMD vector units (AVX/NEON) inside each core."
          },
          components: [
            { label: "SIMD (Data Parallelism)", desc: "Ideal for uniform matrix/pixel/ML math—single control unit amortizes fetch/decode across many ALUs." },
            { label: "MISD (Rare / Niche)", desc: "Distinct programs inspect the identical input stream for redundancy/voting or specialized systolic filtering." },
            { label: "MIMD (General Parallelism)", desc: "Autonomous cores execute completely independent branches, OS threads, and workloads simultaneously." }
          ],
          walkthroughSteps: [
            "Read rows for how many distinct instruction streams decode concurrently (`1` vs `>1`).",
            "Read columns for how many distinct data streams those instructions operate on (`1` vs `>1`).",
            "Modern servers combine outer MIMD (multiple cores/sockets) with inner SIMD (vector registers per core)."
          ]
        },
        extraVisuals: [
          {
            title: "MESI Snooping Coherence Sequence (Shared Line Write-Invalidate)",
            caption: "Before Core 1 can mutate a shared line (`S`), it must broadcast an invalidation so Core 0 never reads stale data.",
            spec: {
              kind: "sequence",
              actors: ["Core 0 (L1)", "Coherence Bus", "Core 1 (L1)", "Main RAM"],
              messages: [
                { step: 1, from: 0, to: 3, label: "BusRd(x) → fills E", note: "No peer holds line", tone: "dim" },
                { step: 2, from: 0, to: 0, label: "Write x=20: E → M", note: "Silent local upgrade!", tone: "accent" },
                { step: 3, from: 2, to: 1, label: "BusRd(x) miss", note: "Snooped by Core 0", tone: "warn" },
                { step: 4, from: 0, to: 2, label: "Flush line; C0:M→S, C1:→S", note: "Updated x=20 shared", tone: "success" },
                { step: 5, from: 2, to: 1, label: "BusRdX (Invalidate)", note: "Core 1 writes x=30", tone: "error" },
                { step: 6, from: 1, to: 0, label: "Invalidate → C0:I, C1:M", note: "SWMR invariant preserved", tone: "error" }
              ]
            },
            components: [
              { label: "Silent `E → M`", desc: "Exclusive state removes redundant bus invalidations for private single-thread variables." },
              { label: "`BusRdX` Invalidate", desc: "Write-invalidate command enforcing Single-Writer, Multiple-Reader ownership." }
            ],
            walkthroughSteps: [
              "Core 0 loads `x` exclusively (`E`), then writes `20` silently (`M`).",
              "Core 1's read misses and snooping forces Core 0 to flush `20` (`M → S`), moving both to `S`.",
              "Core 1 writes `30`, issuing `BusRdX` to invalidate Core 0 (`S → I`) before entering `M`."
            ]
          }
        ],
        comparisonTable: {
          title: "Cache Coherence & Shared-Memory Architecture Trade-Offs",
          headers: ["Mechanism", "How It Works", "Scalability", "Key Advantage / Drawback"],
          rows: [
            ["Snooping (MESI Bus)", "Every cache monitors shared broadcast bus", "Small core counts (≤ ~16 cores)", "Very low latency; broadcast traffic saturates bus at high core counts"],
            ["Directory-Based Coherence", "Central/distributed directory tracks sharer bitvector", "High (64–256+ cores, NUMA)", "Point-to-point invalidations avoid bus floods; adds indirection hop"],
            ["Write-Invalidate (MESI)", "Invalidates peer copies on write", "Preferred default", "Great for repeated writes to same line; read-miss penalty if peer reads back"],
            ["Write-Update (Dragon)", "Broadcasts every new value to sharers", "Lower", "Avoids invalidation misses; wastes bus bandwidth on write bursts"],
            ["UMA (SMP)", "Single shared RAM, equal latency", "Low–Moderate", "Simple OS scheduling; memory bus contention"],
            ["NUMA", "Local RAM per socket + fast interconnect", "High", "Scales bandwidth/cores; remote-node access latency penalty"]
          ]
        },
        examples: [
          {
            title: "Eliminating False Sharing in C++17 with `alignas(64)`",
            description: "Two threads increment separate counters; placing them in distinct 64-byte cache lines removes MESI invalidation ping-pong.",
            language: "cpp",
            code: `#include <atomic>
#include <iostream>
#include <thread>

struct BadCounters {             // Both fit in ONE 64-byte cache line!
    std::atomic<long> a{0};      // offset 0
    std::atomic<long> b{0};      // offset 8  -> FALSE SHARING!
};

struct alignas(64) PaddedSlot {  // Force each counter onto its own cache line
    std::atomic<long> val{0};
};

struct GoodCounters {
    PaddedSlot a;                // cache line 0 (offset 0..63)
    PaddedSlot b;                // cache line 1 (offset 64..127)
};

int main() {
    GoodCounters g;
    std::thread t1([&]{ for (int i = 0; i < 10000000; ++i) g.a.val.fetch_add(1, std::memory_order_relaxed); });
    std::thread t2([&]{ for (int i = 0; i < 10000000; ++i) g.b.val.fetch_add(1, std::memory_order_relaxed); });
    t1.join(); t2.join();
    std::cout << "sizeof(Bad)=" << sizeof(BadCounters)
              << " sizeof(Good)=" << sizeof(GoodCounters)
              << " a=" << g.a.val << " b=" << g.b.val << "\\n";
    return 0;
}`,
            output: `sizeof(Bad)=16 sizeof(Good)=128 a=10000000 b=10000000
(Note: GoodCounters avoids cross-core cache-line invalidation traffic;
 on typical multicore CPUs the padded loop finishes several times faster!)`
          }
        ],
        prosCons: {
          advantages: [
            "SIMD extracts massive throughput per watt on uniform arrays, graphics, audio, and neural-net tensors.",
            "Hardware MESI coherence keeps multithreaded programming transparent—threads read/write shared memory without manual cache flushes."
          ],
          disadvantages: [
            "SIMD suffers severe divergence overhead when lanes take different `if/else` branches.",
            "False sharing and coherence traffic can quietly make a 4-thread program *slower* than 1 thread."
          ],
          useCases: [
            "SIMD/SIMT: Matrix multiplication, video encoding, vectorized DB columnar scans (DuckDB/ClickHouse), GPUs.",
            "MIMD: Web servers, RDBMS worker pools, operating systems, distributed Spark/Kafka clusters."
          ]
        },
        examPoints: [
          "**Memorize Flynn's 4 real-world mappings**: SISD = classic uniprocessor; SIMD = vector/AVX/GPU warp; MISD = redundant fault-tolerant voting (Space Shuttle); MIMD = multicore CPU / clusters.",
          "**SWMR invariant**: At any instant, a cache line is either held by **1 writer (`M`)** OR **≥1 readers (`S`/`E`)**.",
          "**False sharing ≠ Race condition**: False sharing produces **correct** results (no data race) while *destroying performance* via cache-line invalidations!",
          "**Directory vs Snooping**: Snooping broadcasts on a shared bus (small core count); Directory sends targeted invalidations (many-core NUMA).",
          "**Coherence vs Consistency**: Single-location value visibility (`Coherence`) vs multi-location ordering (`Consistency`)."
        ],
        quickRevision: [
          {
            id: "coa-gap-par-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Flynn's Taxonomy",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Under Flynn's taxonomy, how are (1) a **classic 5-stage pipelined single-core scalar processor** and (2) an **array/vector processor executing `ADD` across 64 pixels simultaneously** classified?",
            options: [
              "(1) MIMD, (2) SIMD",
              "(1) SISD, (2) SIMD",
              "(1) SIMD, (2) MISD",
              "(1) SISD, (2) MIMD"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "A single scalar pipeline decodes one instruction stream on one data stream—it is NOT MIMD.",
              "Correct! Pipelining overlaps execution stages of a single instruction stream (still SISD); lockstep vector ops apply one instruction to multiple data elements (SIMD).",
              "MISD requires multiple *different* instruction streams on a single data stream, not pixel arrays.",
              "Vector lockstep execution has only one instruction stream, not multiple autonomous instruction streams."
            ],
            answer: "(1) SISD, (2) SIMD",
            explanation: "Classic pipelining achieves temporal ILP within a single stream (SISD); vector/AVX/GPU execution applies one decoded instruction across multiple data lanes (SIMD)."
          },
          {
            id: "coa-gap-par-q2",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "MESI Coherence",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Cache line `L` is currently in state **`S` (Shared)** in both Core 0 and Core 1. Core 0 now performs a **write** to a byte inside `L` under MESI write-invalidate. What are the resulting states of `L` in Core 0 and Core 1?",
            options: [
              "Core 0: `E`, Core 1: `S`",
              "Core 0: `M`, Core 1: `I`",
              "Core 0: `M`, Core 1: `S`",
              "Core 0: `S`, Core 1: `I`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`E` means *clean* exclusive copy matching RAM; after a write, Core 0's copy is dirty (`M`), and Core 1 cannot remain `S`.",
              "Correct! Core 0 broadcasts an invalidate (`BusRdX`), transitions `S → M` (dirty sole owner), and Core 1 transitions `S → I` (invalidated).",
              "Leaving Core 1 in `S` would allow it to read the stale pre-write value, violating cache coherence!",
              "Core 0 holds the newly modified dirty line, so it must enter `M`, not `S`."
            ],
            answer: "Core 0: `M`, Core 1: `I`",
            explanation: "Under MESI, writing to a `S` line invalidates all peer copies (`S → I`) and promotes the writer to sole dirty owner (`M`)."
          },
          {
            id: "coa-gap-par-q3",
            type: "Multi-Concept",
            difficulty: "Intermediate",
            subtopic: "False Sharing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Two threads run on separate cores and increment two **completely independent** adjacent `int` variables (`x` and `y`) millions of times. No lock is used, results are 100% correct, yet multithreaded runtime is `4×` **slower** than running sequentially. What is the likeliest cause and fix?",
            options: [
              "Deadlock; fix by adding a mutex around both increments.",
              "False sharing on the same 64-byte cache line; fix by padding `x` and `y` onto separate cache lines (`alignas(64)`).",
              "Instruction cache thrashing; fix by compiling with `-O0`.",
              "NUMA page fault storm; fix by disabling L1 caches."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "No locks exist, so deadlock is impossible—and adding a mutex would make contention even worse.",
              "Correct! Adjacent `int`s share one 64-byte coherence unit, causing MESI invalidation ping-pong on every write; cache-line padding eliminates it.",
              "Two-line loops easily fit in L1 I-cache; `-O0` slows code further.",
              "Disabling L1 caches destroys performance globally rather than fixing line ping-pong."
            ],
            answer: "False sharing on the same 64-byte cache line; fix by padding `x` and `y` onto separate cache lines (`alignas(64)`).",
            explanation: "Hardware coherence tracks whole 64-byte lines, not individual 4-byte variables, so writing distinct neighbors ping-pongs the entire line between cores."
          },
          {
            id: "coa-gap-par-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "UMA vs NUMA",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why do large 64-to-256-core servers prefer **NUMA** with **directory-based coherence** over **UMA (SMP)** with **broadcast snooping**?",
            options: [
              "NUMA removes the need for any cache coherence protocol completely.",
              "Snooping broadcasts and a single shared memory bus saturate at high core counts, whereas NUMA scales bandwidth locally and directories send targeted invalidations.",
              "Broadcast snooping cannot support L1 write-back caches.",
              "Directory-based coherence forces all cores to run the same instruction stream (SIMD)."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "NUMA servers still require full cache coherence across sockets (e.g., via directories).",
              "Correct! Shared buses and broadcast snoops scale poorly (`O(N^2)` bandwidth traffic), whereas local memory controllers + point-to-point directories scale cleanly.",
              "MESI snooping is specifically built for write-back caches.",
              "NUMA servers are full MIMD architectures."
            ],
            answer: "Snooping broadcasts and a single shared memory bus saturate at high core counts, whereas NUMA scales bandwidth locally and directories send targeted invalidations.",
            explanation: "Coherence traffic grows quadratically under broadcasts; directories restrict messages only to cores actually caching a given line."
          },
          {
            id: "coa-gap-par-q5",
            type: "Assertion-Reasoning",
            difficulty: "Advanced",
            subtopic: "MESI Exclusive State",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A):** Adding the **`E` (Exclusive)** state to MSI to form MESI reduces coherence bus traffic.\n**Reason (R):** When a thread reads private data no other core holds and subsequently writes it, `E → M` happens silently with zero invalidation broadcast.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! In basic MSI, a lone reader enters `S`, forcing a pointless `BusRdX/Invalidate` broadcast on write; `E` eliminates that transaction.",
              "R is the exact reason `E` was invented in MESI.",
              "`E → M` is indeed a silent local state transition because no peer cache holds a copy.",
              "MESI strictly saves bus transactions whenever private read-modify-write patterns occur."
            ],
            answer: "Both A and R are true, and R is the correct explanation of A.",
            explanation: "Tracking whether a clean line has *zero* peer sharers (`E` vs `S`) saves an entire bus invalidation round-trip on the first write."
          }
        ]
      }
    ]
  }
];

// =============================================================================
// 2. PROGRAMMING CONCEPTS — DEEP GAPS (C, TYPE SYSTEMS, COMPILATION/JIT)
// =============================================================================
export const PROG_DEEP_GAPS_TOPICS: CoreCSTopic[] = [
  {
    id: "prog-t-c-lang",
    title: "4. C Programming Fundamentals, Type Systems & Translation",
    moduleId: "prog-mod-langs",
    moduleTitle: "Module 4 · C Fundamentals, Type Systems & Translation",
    summary:
      "High-yield C traps (pointer arithmetic, const qualifiers, array decay, struct/union padding, storage classes, preprocessor macros, sequence-point UB) plus static/dynamic & strong/weak type systems and AOT compilation vs interpretation vs bytecode VM + JIT.",
    concepts: [
      // -----------------------------------------------------------------------
      // Concept 5: C Programming Fundamentals
      // -----------------------------------------------------------------------
      {
        id: "prog-gap-c-fundamentals",
        title: "C Fundamentals: Pointers, Arrays, Struct vs Union Padding, Storage Classes & Macro Traps",
        difficulty: "Intermediate",
        estimatedReadMins: 14,
        subtopic: "C Language Semantics & Memory",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "SEBI", priority: "High", note: "C/C++/Java accounts for 30% of SEBI IT Phase II; pointer, static & macro outputs appear constantly." },
          { exam: "RBI", priority: "High", note: "Classic C output-tracing and struct/union memory-layout questions." },
          { exam: "GATE", priority: "High", note: "GATE CS famously tests pointer arithmetic, `static` recursion, `sizeof`, and `union` alignment." },
          { exam: "TRE", priority: "High", note: "Direct MCQs on storage classes, preprocessor macros, and pointers vs arrays." }
        ],
        syllabusTags: ["C Programming", "Pointers", "Struct Padding", "Union", "Storage Classes", "Macros", "UB"],
        definition:
          "C exposes direct, typed byte-level control over memory via **pointers**, contiguous **arrays**, padded **structs**, overlapping **unions**, four **storage classes** (`auto`, `register`, `static`, `extern`), and textual **preprocessor macros** (`#define`). Nearly all C exam traps stem from confusing *textual macro expansion*, *pointer-to-const placement*, *natural alignment padding*, *array-to-pointer decay*, and *unspecified/undefined evaluation order*.",
        whyItExists:
          "Operating systems, database engines, compilers, and embedded firmware rely on C because it offers predictable zero-overhead memory layout without garbage collection pauses—yet that exact freedom turns small misunderstandings into silent corruption, oversized structs, or undefined behavior (UB).",
        howItWorks:
          "1. **Pointers, Precedence & `const` Qualifier Rule (Read Right-to-Left!)**:\n   - `const int *p` (equiv. `int const *p`): **pointer to const `int`** — you can re-seat `p = &y;`, you **cannot** modify `*p = 5;`.\n   - `int * const p`: **const pointer to `int`** — you can modify `*p = 5;`, you **cannot** re-seat `p = &y;`.\n   - `const int * const p`: neither pointer nor pointee may change through `p`.\n   - **Pointer Arithmetic**: `p + k` advances by **`k × sizeof(*p)` bytes**, NOT `k` bytes! Subtracting two pointers into the same array yields element count (`ptrdiff_t`).\n   - **Postfix `++` vs Unary `*` Trap**: `*p++` parses as **`*(p++)`** (reads `*p`, then advances `p`!). `(*p)++` reads `*p` then increments the *value* at `*p`. `++*p` increments the *value* at `*p` first and evaluates to the new value.\n\n2. **Arrays vs Pointers & Decay**:\n   - An array name `a` decays to `&a[0]` in most expressions—**EXCEPT**: (a) `sizeof(a)` (full byte size of array!), (b) `&a` (type is `int (*)[N]`, so `&a + 1` jumps past the **entire array**!), and (c) string-literal initialization `char s[] = \"hi\";`.\n   - Inside a function parameter `void f(int a[])`, `a` is **identical** to `int *a`, so `sizeof(a)` returns pointer size (`8` bytes on 64-bit), NOT array size!\n\n3. **`struct` Alignment Padding vs `union` Overlapping Size**:\n   - On standard 64-bit LP64/LLP64 systems (`char`:1, `short`:2, `int`:4, `double`/`void*`:8):\n   - Each `struct` member starts at an offset divisible by its own alignment (`alignof(T)`), inserting **internal padding bytes** if needed.\n   - Total `sizeof(struct)` is rounded up to a multiple of the **largest member alignment** (inserting **trailing padding** so arrays of structs stay aligned!).\n   - A **`union`** places all members at **offset 0** (sharing memory); its size is `max(sizeof(member))` **rounded up to a multiple of `max(alignof(member))`**!\n   - Reordering struct members from largest to smallest shrinks wasted padding without `#pragma pack(1)` (which hurts CPU speed / risks unaligned faults on strict architectures).\n\n4. **Four Storage Classes (Scope × Lifetime × Linkage × Default Value)**:\n   - `auto`: local stack (default inside functions), **garbage/indeterminate** default, block scope, block lifetime, no linkage.\n   - `register`: hint to keep in CPU register; **cannot apply `&x` (address-of operator)** in C!\n   - `static` (local): data/BSS segment, **zero-initialized**, block scope, **program lifetime** (retains value across calls!).\n   - `static` (file-scope): internal linkage (visible **only in this `.c` translation unit**).\n   - `extern`: declares (without allocating if no initializer) a variable defined elsewhere with **external linkage**, zero-initialized in BSS if uninitialized definition.\n\n5. **Preprocessor Macro Traps & Undefined Behavior (UB)**:\n   - `#define` performs **blind textual substitution** before compilation—no types, no precedence grouping, no single-evaluation guarantee!\n   - `#define SQ(x) x*x` turns `SQ(2+3)` into `2+3*2+3 = 11` (NOT `25`!).\n   - Even parenthesized `#define SQ(x) ((x)*(x))` turns `SQ(i++)` into `((i++)*(i++))` — **double increment AND unsequenced modification = Undefined Behavior**! Prefer `static inline int sq(int x) { return x*x; }`.\n   - **`printf(\"%d %d\", i++, i++);`** and **`a[i] = i++;`**: C does **not** sequence function arguments or side effects between sequence points—both invoke **Undefined Behavior (UB)** (compilers legally emit *different* outputs at `-O0` vs `-O2` or even crash!).",
        keyDetails: [
          "**Right-to-left `const` reading**: Read `int * const p` as \"`p` is a `const` pointer to `int`\"; read `const int *p` as \"`p` is a pointer to `const int`\".",
          "**`*p++` ≠ `(*p)++`**: Postfix `++` has higher precedence than dereference `*`, so `*p++` fetches `*p` and advances the **pointer**, leaving the stored integer unchanged!",
          "**Union size trap**: `union { char s[10]; double d; }` has size **`16` bytes** (NOT `10`!), because `10` rounds up to a multiple of `alignof(double) = 8`.",
          "**Trailing struct padding**: `struct { int a; char b; }` is **`8` bytes** (not `5`!), so the next element in `arr[1]` keeps `arr[1].a` 4-byte aligned.",
          "**`register` + `&` is a compile error**: Even if the compiler ignores the register hint and uses stack memory, C forbids taking `&r` of a `register` variable.",
          "**`static` local runs initialization ONCE**: `static int x = 5;` initializes `x` once before the first call (must be a compile-time constant expression in C, unlike C++!).",
          "**Never guess a \"single output\" for UB**: `printf(\"%d %d\", i, i++)` has *no* guaranteed output in standard C—any exam claiming \"always prints X\" confuses GCC behavior with the C standard!"
        ],
        workedExample: {
          title: "Struct Padding, Reordering Savings & Macro Expansion Trace",
          scenario:
            "On 64-bit x86-64/ARM64 (`char`=1, `short`=2, `int`=4, `double`=8), compute `sizeof` for:\n(a) `struct Bad { char a; int b; char c; };`\n(b) `struct Good { int b; char a; char c; };`\n(c) `union U { double d; char tag[10]; };`\n(d) `#define SQ(x) x*x` called as `100 / SQ(2+3)`.",
          expectedOutcome:
            "(a) `a`@0 (1B), **pad 1..3 (3B)**, `b`@4..7 (4B), `c`@8 (1B), **trailing pad 9..11 (3B)** ⇒ **`sizeof(Bad) = 12` bytes** (6 bytes wasted!).\n(b) `b`@0..3 (4B), `a`@4 (1B), `c`@5 (1B), **trailing pad 6..7 (2B)** ⇒ **`sizeof(Good) = 8` bytes** (33% smaller!).\n(c) Max member size = `10` (`tag`), max alignment = `8` (`double`) ⇒ round `10` up to multiple of `8` ⇒ **`sizeof(U) = 16` bytes**.\n(d) Text expansion: `100 / 2 + 3 * 2 + 3 = 50 + 6 + 3 = 59` (NOT `100 / 25 = 4`!). Even `((x)*(x))` needs outer parens around the *entire* macro!"
        },
        visual: {
          title: "64-Bit Memory Byte Layout: Padded `struct Bad` vs Reordered `struct Good` vs `union U`",
          caption: "Byte-by-byte offset layout showing internal/trailing alignment padding inside structs versus offset-0 overlap inside a union.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0", value: "a", address: "Bad", highlight: "accent" },
              { index: "1", value: "PAD", address: "Bad", highlight: "dim" },
              { index: "2", value: "PAD", address: "Bad", highlight: "dim" },
              { index: "3", value: "PAD", address: "Bad", highlight: "dim" },
              { index: "4", value: "b[0]", address: "Bad", highlight: "success" },
              { index: "5", value: "b[1]", address: "Bad", highlight: "success" },
              { index: "6", value: "b[2]", address: "Bad", highlight: "success" },
              { index: "7", value: "b[3]", address: "Bad", highlight: "success" },
              { index: "8", value: "c", address: "Bad", highlight: "warn" },
              { index: "9", value: "PAD", address: "Bad", highlight: "dim" },
              { index: "10", value: "PAD", address: "Bad", highlight: "dim" },
              { index: "11", value: "PAD", address: "Bad", highlight: "dim" }
            ],
            pointers: [
              { label: "sizeof(Bad)=12 (align 4)", cellIndex: 0, color: "warn" },
              { label: "4-byte aligned int b", cellIndex: 4, color: "success" },
              { label: "trailing pad → mult of 4", cellIndex: 9, color: "accent" }
            ],
            bracket: { from: 1, to: 3, label: "3 wasted internal pad bytes" }
          },
          components: [
            { label: "Internal Padding (Bytes 1–3)", desc: "Inserted so 4-byte `int b` starts at offset 4 (divisible by `alignof(int)=4`)." },
            { label: "Trailing Padding (Bytes 9–11)", desc: "Inserted so an array `struct Bad arr[2]` keeps `arr[1].b` 4-byte aligned too." },
            { label: "Reordering Fix (`{ int b; char a; char c; }`)", desc: "Moves `a` and `c` right next to each other after `b`, shrinking total size from `12` to `8` bytes." }
          ],
          walkthroughSteps: [
            "Place `char a` (size 1, align 1) at offset `0`.",
            "Next is `int b` (align 4) — skip offsets `1, 2, 3` (padding) and place `b` at `4..7`.",
            "Place `char c` at offset `8` (tentative end = `9`).",
            "Round `9` up to the next multiple of `max_align = 4`, adding 3 trailing pad bytes (`9..11`) → total `12` bytes."
          ]
        },
        extraVisuals: [
          {
            title: "Pointer Expression Step-Trace on `int arr[] = {10, 20, 30}` (`p = arr`)",
            caption: "Comparing pointer movement vs pointee mutation when unary `*` combines with postfix/prefix `++`.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Initial: p = &arr[0]",
                  statusNote: "p → 10",
                  cells: [
                    { label: "arr[0]=10 (←p)", highlight: "accent" },
                    { label: "arr[1]=20", highlight: "dim" },
                    { label: "arr[2]=30", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "x = *p++;   (parses as *(p++))",
                  statusNote: "x = 10; p advances to arr[1]",
                  cells: [
                    { label: "arr[0]=10", highlight: "dim" },
                    { label: "arr[1]=20 (←p)", highlight: "accent" },
                    { label: "arr[2]=30", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "y = ++*p;   (parses as ++(*p))",
                  statusNote: "y = 21; arr[1] becomes 21; p unchanged!",
                  cells: [
                    { label: "arr[0]=10", highlight: "dim" },
                    { label: "arr[1]=21 (←p)", highlight: "success" },
                    { label: "arr[2]=30", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "z = (*p)++; (post-increment value)",
                  statusNote: "z = 21; arr[1] becomes 22; p unchanged!",
                  cells: [
                    { label: "arr[0]=10", highlight: "dim" },
                    { label: "arr[1]=22 (←p)", highlight: "warn" },
                    { label: "arr[2]=30", highlight: "dim" }
                  ]
                }
              ]
            },
            components: [
              { label: "`*p++`", desc: "Postfix `++` binds tighter than `*`: yields old `*p`, shifts `p` forward by `sizeof(int)` (4 bytes)." },
              { label: "`++*p` & `(*p)++`", desc: "Both mutate the integer *pointed to* by `p` without moving `p` itself." }
            ],
            walkthroughSteps: [
              "Start with `p` pointing at `arr[0]` (`10`).",
              "`*p++` assigns `10` to `x` and increments pointer `p` to `&arr[1]`.",
              "`++*p` increments `arr[1]` from `20` to `21` and assigns `21` to `y`.",
              "`(*p)++` assigns `21` to `z` first, then increments `arr[1]` to `22`."
            ]
          }
        ],
        comparisonTable: {
          title: "C Storage Classes Complete Reference (`auto` vs `register` vs `static` vs `extern`)",
          headers: ["Storage Class", "Memory Region", "Default Value", "Scope", "Lifetime", "Linkage"],
          rows: [
            ["`auto` (local default)", "Stack", "Garbage (indeterminate)", "Block", "Until block exits", "None"],
            ["`register`", "CPU Reg hint (or Stack)", "Garbage", "Block", "Until block exits (`&` illegal!)", "None"],
            ["`static` (local)", "Data / BSS", "`0` (zero-init)", "Block", "Entire program run", "None"],
            ["`static` (global/file)", "Data / BSS", "`0` (zero-init)", "Translation unit (`.c` file)", "Entire program run", "Internal"],
            ["`extern` (global)", "Data / BSS (defined elsewhere)", "`0` (if tentative def)", "Global across `.c` files", "Entire program run", "External"]
          ]
        },
        examples: [
          {
            title: "Struct vs Union Size, `offsetof`, `static` Persistence & `const` Pointers",
            description: "Runnable C11 example demonstrating exact 64-bit struct padding, union alignment rounding, and `static` counter retention across calls.",
            language: "c",
            code: `#include <stdio.h>
#include <stddef.h>

struct Bad  { char a; int b; char c; };
struct Good { int b; char a; char c; };
union  U    { double d; char tag[10]; };

int nextId(void) {
    static int count = 100;  // Initialized ONCE; stored in Data segment
    return ++count;
}

int main(void) {
    printf("Bad=%zu (offset b=%zu) Good=%zu Union=%zu\\n",
           sizeof(struct Bad), offsetof(struct Bad, b),
           sizeof(struct Good), sizeof(union U));

    int x = 5, y = 9;
    const int *pToConst = &x;  // pToConst = &y OK; *pToConst = 7 ERROR
    int * const constP = &x;   // *constP = 7 OK; constP = &y ERROR
    pToConst = &y;
    *constP = 7;
    printf("x=%d *pToConst=%d ids=%d,%d,%d\\n",
           x, *pToConst, nextId(), nextId(), nextId());
    return 0;
}`,
            output: `Bad=12 (offset b=4) Good=8 Union=16
x=7 *pToConst=9 ids=101,102,103`
          },
          {
            title: "Preprocessor Macro Bugs, Array Decay & UB Warning",
            description: "Why `#define SQ(x) x*x` breaks on compound expressions and why `sizeof` inside a function reports pointer width.",
            language: "c",
            code: `#include <stdio.h>
#define BAD_SQ(x) x * x
#define PAREN_SQ(x) ((x) * (x))

static inline int safe_sq(int x) { return x * x; }

void printParamSize(int a[10]) {
    // Decays to int *a! sizeof(a) is pointer size, NOT 40!
    printf("inside func sizeof(a) = %zu\\n", sizeof(a));
}

int main(void) {
    int arr[10] = {0};
    int i = 3;
    printf("BAD_SQ(2+3) = %d (expected 25)\\n", BAD_SQ(2 + 3));
    printf("100/BAD_SQ(2+3) = %d\\n", 100 / BAD_SQ(2 + 3));
    printf("safe_sq(i++) = %d, i = %d\\n", safe_sq(i++), i);
    // Avoid: PAREN_SQ(i++) -> ((i++)*(i++))  [UNDEFINED BEHAVIOR!]
    // Avoid: printf("%d %d", i++, i++);     [UNDEFINED BEHAVIOR!]
    printf("in main sizeof(arr) = %zu\\n", sizeof(arr));
    printParamSize(arr);
    return 0;
}`,
            output: `BAD_SQ(2+3) = 11 (expected 25)
100/BAD_SQ(2+3) = 59
safe_sq(i++) = 9, i = 4
in main sizeof(arr) = 40
inside func sizeof(a) = 8`
          }
        ],
        prosCons: {
          advantages: [
            "Zero runtime overhead: deterministic stack/struct memory layout, manual allocation, and inlineable pointers.",
            "Universal ABI: nearly every language runtime (Python, JVM JNI, Rust, Go) interfaces through C calling conventions."
          ],
          disadvantages: [
            "No bounds checking, no automatic memory safety, and sharp Undefined Behavior edges (buffer overflows, dangling pointers, unsequenced mutations).",
            "Textual preprocessor macros bypass type checking and scope rules."
          ],
          useCases: [
            "OS kernels (Linux, Windows NT core), DBMS storage engines (PostgreSQL, SQLite), embedded RTOS firmware, and high-speed libraries."
          ]
        },
        examPoints: [
          "**Pointer decay exceptions**: `sizeof(arr)` and `&arr` do **NOT** decay `arr` to `&arr[0]`; passing `arr` to `void f(int arr[10])` **always** decays to `int *`!",
          "**Macro expansion rule**: Substitute tokens *literally* first, then apply C operator precedence! `#define SQ(x) x*x` on `100/SQ(2+3)` gives `100/2 + 3*2 + 3 = 59`.",
          "**`static` local variables**: Keep their value across function calls AND across recursive invocations (single shared variable across all stack frames!).",
          "**`union` alignment trap**: Always round the union's size up to a multiple of the **strictest member alignment** (`max alignof`).",
          "**`extern` vs definition**: `extern int g;` only *declares* `g` (no storage); `extern int g = 5;` IS a *definition* (allocates storage!).",
          "**Evaluation order UB**: Function argument evaluation order in C is *unspecified*, and modifying the same scalar twice without a sequence point (`i++ + ++i`) is **Undefined Behavior**."
        ],
        quickRevision: [
          {
            id: "prog-gap-c-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Static Local Variable",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following C program print?",
            codeSnippet: {
              language: "c",
              code: `#include <stdio.h>
int f(int n) {
    static int s = 1;
    if (n <= 0) return s;
    s += n;
    return f(n - 1) + s;
}
int main(void) {
    printf("%d", f(3));
    return 0;
}`
            },
            options: ["19", "28", "22", "16"],
            correctOptionIndex: 1,
            optionExplanations: [
              "19 adds the *old* values of `s` during winding (`4 + 6 + 7 + 2?`) instead of reading the shared final `s = 7` upon unwinding!",
              "Correct! Winding updates the **single shared `static s`**: `f(3): s=1+3=4`, `f(2): s=4+2=6`, `f(1): s=6+1=7`, `f(0)` returns `s=7`. During unwinding, *every* pending `+ s` reads the **current `s = 7`**: `f(1)=7+7=14`, `f(2)=14+7=21`, `f(3)=21+7=28`!",
              "22 uses `s = 1 + 3 + 2 + 1 = 7` only once or mis-sums `7 + 6 + 5 + 4`.",
              "16 treats `s` as an `auto` local variable reset on each frame."
            ],
            answer: "28",
            explanation: "A `static` local lives in static storage—all frames share one copy. After winding sets `s = 7`, unwinding computes `7 + 7 + 7 + 7 = 28`."
          },
          {
            id: "prog-gap-c-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "Struct Padding & Union",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "On a standard 64-bit platform (`char`=1, `short`=2, `int`=4, `double`=8 with natural alignment), what are `sizeof(struct S)` and `sizeof(struct T)`?",
            codeSnippet: {
              language: "c",
              code: `struct S { char a; short b; double c; int d; };
struct T { double c; int d; short b; char a; };`
            },
            options: [
              "`S = 15`, `T = 15`",
              "`S = 24`, `T = 16`",
              "`S = 20`, `T = 16`",
              "`S = 24`, `T = 24`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "15 simply adds raw sizes (`1+2+8+4`) ignoring alignment padding entirely.",
              "Correct! `S`: `a`@0, pad@1, `b`@2..3, pad@4..7, `c`@8..15, `d`@16..19, trailing pad@20..23 ⇒ **24 bytes**. `T`: `c`@0..7, `d`@8..11, `b`@12..13, `a`@14, trailing pad@15 ⇒ **16 bytes**!",
              "20 forgets that `double c` requires 8-byte alignment, forcing `sizeof(S)` to be a multiple of 8 (24, not 20).",
              "Reordering `T` packs `d, b, a` neatly inside bytes 8..14, needing only 1 trailing pad byte (`16`, not `24`)."
            ],
            answer: "`S = 24`, `T = 16`",
            explanation: "Both structs have `max_align = 8`, so both round up to a multiple of 8. Ordering fields largest-to-smallest removes 8 wasted padding bytes."
          },
          {
            id: "prog-gap-c-q3",
            type: "Debugging",
            difficulty: "Beginner",
            subtopic: "Macro Substitution Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does `printf(\"%d\", 36 / SQ(3 + 3));` print if `#define SQ(x) x * x`?",
            options: ["1", "24", "18", "36"],
            correctOptionIndex: 1,
            optionExplanations: [
              "1 is the *intended* answer `36 / (6 * 6)`, which only happens with `#define SQ(x) ((x) * (x))`.",
              "Correct! Blind substitution produces `36 / 3 + 3 * 3 + 3`. Precedence evaluates `(36 / 3) + (3 * 3) + 3 = 12 + 9 + 3 = 24`!",
              "18 miscalculates `(36 / 3) + 3 + 3`.",
              "36 assumes `3 + 3 = 6` ran first giving `36 / 6 * 6 = 36` (which happens only with `#define SQ(x) (x)*(x)` missing outer parens!)."
            ],
            answer: "24",
            explanation: "Always wrap *every* macro parameter **and** the *whole* macro body in parentheses: `#define SQ(x) ((x) * (x))`—or better yet use `static inline`."
          },
          {
            id: "prog-gap-c-q4",
            type: "Code-Tracing",
            difficulty: "Intermediate",
            subtopic: "Pointer Arithmetic",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following C snippet print?",
            codeSnippet: {
              language: "c",
              code: `int a[] = {5, 10, 15, 20};
int *p = a;
int x = *p++;
int y = ++*p;
printf("%d %d %d", x, y, a[1]);`
            },
            options: ["5 11 11", "6 11 11", "5 15 10", "10 11 11"],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct! `*p++` fetches `a[0]=5` into `x` and advances `p` to `&a[1]`. Then `++*p` increments `a[1]` from `10` to `11` and stores `11` in `y`.",
              "`*p++` increments the pointer `p`, NOT `a[0]`, so `x` is `5` (not `6`).",
              "`++*p` increments the *pointee* `a[1]` (`10 → 11`), NOT the pointer `p` (so it never reaches `15`).",
              "Postfix `p++` returns the *old* pointer `&a[0]`, so `x` is `5`, not `10`."
            ],
            answer: "5 11 11",
            explanation: "Remember precedence: `*p++` = `*(p++)` (advance pointer after deref); `++*p` = `++(*p)` (increment pointed-to value)."
          },
          {
            id: "prog-gap-c-q5",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "const Pointers & UB",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement is **TRUE** in ISO C?",
            options: [
              "With `const int *p = &x;`, `*p = 10;` compiles cleanly while `p = &y;` is a compile error.",
              "Applying `&r` to a `register int r;` variable is strictly illegal in C.",
              "`printf(\"%d %d\", i++, i++);` is guaranteed by the C standard to print left-to-right.",
              "Inside `void f(int arr[10])`, `sizeof(arr)` returns `10 * sizeof(int)`."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Backwards! `const int *p` is a *pointer to const int*—`p = &y;` IS allowed, while `*p = 10;` is an error.",
              "Correct! Standard C prohibits taking the address (`&`) of any variable declared with the `register` storage class.",
              "Modifying `i` twice unsequenced between arguments is **Undefined Behavior**—no output is guaranteed!",
              "Array parameters decay to `int *`, so `sizeof(arr)` equals `sizeof(int *)` (8 on 64-bit), NOT `40`."
            ],
            answer: "Applying `&r` to a `register int r;` variable is strictly illegal in C.",
            explanation: "C forbids taking the address of `register` variables (unlike C++, which dropped `register` semantics). All three other statements describe classic C bugs/UB."
          }
        ]
      },

      // -----------------------------------------------------------------------
      // Concept 6: Data Types, Type Systems & Compilation vs Interpretation vs JIT
      // -----------------------------------------------------------------------
      {
        id: "prog-gap-type-compile",
        title: "Data Types, Type Systems & Compilation vs Interpretation vs JIT",
        difficulty: "Intermediate",
        estimatedReadMins: 11,
        subtopic: "Type Safety & Language Execution",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "SEBI", priority: "High", note: "Core Programming Concepts syllabus: static vs dynamic, strong vs weak, Java bytecode/JVM/JIT." },
          { exam: "RBI", priority: "High", note: "Frequent questions comparing compiler, interpreter, assembler, linker, and JVM JIT." },
          { exam: "GATE", priority: "High", note: "Type checking, implicit coercion traps (`-1 < 1U`), and compiler pipeline stages." },
          { exam: "TRE", priority: "High", note: "Classic MCQs on compilers vs interpreters and strongly vs weakly typed languages." }
        ],
        syllabusTags: ["Type Systems", "Static vs Dynamic", "Strong vs Weak", "Compiler", "Interpreter", "JIT", "JVM"],
        definition:
          "A **type system** classifies values and enforces legal operations across two orthogonal axes: **when** types are checked (**Static** at compile time vs **Dynamic** at runtime) and **how strictly** implicit conversions are blocked (**Strong** vs **Weak**). Language translators execute source code via **AOT Compilation** (translate once to native machine code), **Interpretation** (execute AST/bytecode directly), or **Bytecode VM + JIT** (compile *hot* paths dynamically to native code at runtime).",
        whyItExists:
          "Strong static typing catches whole classes of defects before deployment and unlocks aggressive native optimization, whereas dynamic typing accelerates scripting and prototyping. Similarly, JIT hybrid VMs combine Java/C#'s \"write once, run anywhere\" portable bytecode with near-C peak execution speed.",
        howItWorks:
          "1. **Static vs Dynamic Typing (Binding Time)**:\n   - **Static** (Java, C, C++, Rust, Go, TypeScript): Variable/expression types are verified **before execution** (`javac`, `gcc`). Note: **Type Inference** (`auto x = 5;` in C++, `var x = 5;` in Java/Go, Hindley-Milner in Haskell/ML) is STILL **static typing**—the compiler deduces the fixed type once at compile time!\n   - **Dynamic** (Python, JavaScript, Ruby, R): *Values* carry runtime type tags; variable names can rebind from `int` to `str` freely; type mismatches surface only when that branch executes!\n\n2. **Strong vs Weak Typing (Coercion Strictness — A Spectrum!)**:\n   - **Strong** (Python, Rust, Haskell, Java): Rejects nonsensical cross-type operations (`\"5\" + 2` throws `TypeError` in Python; Java requires explicit cast `double → int`). *(Careful trap: Java allows `\"5\" + 2` via `String` concatenation overload, NOT arithmetic coercion!)*\n   - **Weak** (JavaScript, PHP, Perl, **C**): Freely coerces or reinterprets types silently (`\"5\" - 2 === 3` in JS, `\"5\" + 2 === \"52\"`, C allows `void*` casts, `int`↔`char`↔`enum`, and `-1 < 1U` evaluating to **FALSE**!).\n\n3. **Implicit C Traps: Usual Arithmetic Conversions & IEEE 754**:\n   - **Integer Promotion**: `char` and `short` promote to `int` before arithmetic.\n   - **Signed vs Unsigned Trap**: Comparing `int a = -1` and `unsigned int b = 1U` promotes `a` to `UINT_MAX` (`4294967295U`), so **`-1 < 1U` is FALSE (`0`)**!\n   - **Floating-Point Binary Representation**: `0.1` and `0.2` are repeating binaries in IEEE 754 `double`, so `0.1 + 0.2 == 0.3` is **FALSE** (`0.30000000000000004`). Use epsilon tolerance (or `BigDecimal` / `decimal.Decimal` for money in SEBI/banking systems!).\n\n4. **Translation Models**:\n   - **AOT Compiler (Ahead-Of-Time)** (C, C++, Rust, Go): `Source → Lexer/Parser → IR/Optimizer → Native Machine Code (.exe/ELF)` + **Linker**. Instant startup, highest peak efficiency, zero source needed at runtime, **OS/CPU-specific binary**.\n   - **Interpreter** (Classic CPython AST→bytecode loop, Bash, older Ruby/PHP): Reads and dispatches instructions one by one at runtime. Fast edit-run cycle, portable, easy REPL/eval, **~10–50× slower** on tight CPU loops because dispatch overhead repeats every iteration.\n   - **Bytecode VM + JIT (Just-In-Time)** (Java HotSpot JVM, C# .NET CLR, V8 JS, PyPy): Compiles source to **platform-independent intermediate bytecode** (`.class`), starts executing immediately in an interpreter/baseline tier, **profiles hot methods/loops** (invocation counters!), then compiles hot bytecode into **optimized native machine code** in memory (C1 → C2 tiered compilation in HotSpot)—even performing **speculative devirtualization/inlining** using live runtime feedback with **deoptimization guards** if assumptions break!",
        keyDetails: [
          "**Static ≠ Explicit type annotations**: `auto x = 42;` (C++), `var s = \"hi\";` (Java), and `let n := 5` (Go) are **statically typed** via compile-time type inference!",
          "**Python is Dynamic AND Strong**: `\"5\" + 2` raises **`TypeError`** (unlike JS `\"52\"`!). *Dynamic* never implies *weak*!",
          "**C is Static AND Weak**: `int`↔`float`, pointer casts via `void*`, and implicit signed→unsigned promotion (`-1 > 1U`) bypass strict safety.",
          "**\"Platform-independent bytecode, platform-dependent JVM\"**: Java `.class` files run anywhere, *because* each OS/CPU installs its own native JVM + JIT backend.",
          "**Floating-point finance rule**: Never store INR currency balances in `float`/`double` (`0.1 + 0.2 = 0.30000000000000004`); use fixed-point integers (paise) or `BigDecimal`/`Decimal`.",
          "**JIT warm-up latency**: Short CLI scripts may finish *before* the JIT warms up, which is why AOT (GraalVM Native Image / Go / C) excels for fast serverless cold starts while JIT shines in long-running servers."
        ],
        workedExample: {
          title: "Tracing HotSpot JVM Tiered Compilation & C Signed/Unsigned Trap",
          scenario:
            "(a) Compare evaluating `x = -1; u = 1U; x < u;` in C vs `\"5\" + 2` in Python vs JavaScript.\n(b) A Java microservice runs a pricing loop 50,000 times inside HotSpot JVM (default tier thresholds ~few hundred / ~10,000 invocations). Trace how execution transitions.",
          expectedOutcome:
            "(a) In C, `x` (`-1`, signed 32-bit `0xFFFFFFFF`) converts to `unsigned int` `4,294,967,295U`, so **`x < u` evaluates to `0` (FALSE)!** In Python, `\"5\" + 2` throws **`TypeError`** (strong typing). In JS, `\"5\" + 2` yields **`\"52\"`**, while `\"5\" - 2` yields **`3`** (weak coercion!).\n(b) Calls 1..~200: **Interpreted** (fast startup, collects counters). Calls ~200..~10,000: **C1 (Client JIT)** emits lightly optimized native code with profiling hooks. Past ~10,000 hot iterations: **C2 (Server JIT)** performs escape analysis, loop unrolling, and speculative inlining into fast native x86-64/ARM64 machine code cached in the Code Cache."
        },
        visual: {
          title: "AOT Native Compiler vs Interpreter vs Bytecode VM + JIT Pipeline",
          caption: "Hybrid VMs (JVM / CLR / V8) split translation into portable bytecode ahead of time and profiling-guided native machine code at runtime.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "aot",
                title: "AOT Compiler (C / C++ / Rust / Go)",
                subtitle: "Source → Optimizer → Native Binary (.exe / ELF)",
                items: ["Runs directly on CPU hardware", "Fastest startup; OS/ISA-specific binary"],
                tone: "accent"
              },
              {
                id: "interp",
                title: "Pure / Bytecode Interpreter (Bash / CPython)",
                subtitle: "Source / Bytecode → Fetch-Decode-Exec Loop in VM",
                items: ["No native codegen; huge flexibility & REPL", "Repeats dispatch overhead on every loop iteration"],
                tone: "warn"
              },
              {
                id: "jit",
                title: "Bytecode VM + JIT Hybrid (Java HotSpot / .NET / V8)",
                subtitle: "javac → .class Bytecode → Interpreter → Profiler → Native Code Cache",
                items: ["Tier 0: Interpret cold code (fast boot)", "Tier 3/4 (C1→C2): Compile hot loops using live type/branch profiles"],
                tone: "success"
              }
            ],
            links: [
              { from: "aot", to: "interp", label: "Trades native speed for flexibility" },
              { from: "interp", to: "jit", label: "Adds runtime profiler + JIT compiler" }
            ]
          },
          components: [
            { label: "Bytecode (`.class` / IL / `.pyc`)", desc: "Compact, stack-based, hardware-neutral intermediate format shipped across operating systems." },
            { label: "Profiler / Hotspot Detector", desc: "Counts method calls and loop back-edges so JIT only spends CPU compiling the ~10% of code taking 90% of runtime." },
            { label: "Deoptimization Guard", desc: "Safety bailout back to the interpreter if a speculative runtime assumption (e.g., monomorphic call site) is later violated by a newly loaded subclass." }
          ],
          walkthroughSteps: [
            "AOT pays full optimization cost **before shipping**, emitting CPU-specific machine instructions with zero runtime compiler overhead.",
            "Interpreters skip native code generation completely—ideal for scripts/shells but slow for numeric loops.",
            "JIT VMs start instantly in the interpreter, spot hot loops via profiling, and emit *tailored* native machine code right into memory."
          ]
        },
        extraVisuals: [
          {
            title: "2×2 Type System Quadrant (Static/Dynamic × Strong/Weak)",
            caption: "Checking *time* (Static vs Dynamic) is completely independent of coercion *strictness* (Strong vs Weak).",
            spec: {
              kind: "matrix-dp",
              rowHeaders: ["Strong (Minimal implicit coercion)", "Weak (Broad implicit coercion)"],
              colHeaders: ["Static (Compile-time checks)", "Dynamic (Runtime checks)"],
              cells: [
                [
                  { value: "Java, Rust, Haskell, Scala, Ada, Swift", highlight: "success" },
                  { value: "Python, Ruby, Elixir, Smalltalk", highlight: "accent" }
                ],
                [
                  { value: "C (and legacy C++ conversions, void*)", highlight: "warn" },
                  { value: "JavaScript, PHP, Perl, Tcl", highlight: "dim" }
                ]
              ],
              footnote: "Remember: Strong/Weak is a continuous spectrum, not a strict binary—e.g., Java is stronger than C, while Rust/Haskell are even stricter than Java!"
            },
            components: [
              { label: "Python = Dynamic + Strong", desc: "Frequent exam trap! Types are checked at runtime, yet `\"5\" + 2` throws `TypeError` instead of coercing." },
              { label: "C = Static + Weak", desc: "Types are declared at compile time, yet implicit numeric/signed-unsigned/pointer conversions bypass strictness." }
            ],
            walkthroughSteps: [
              "First ask *when* type errors are caught: compile time (**Static**) or execution time (**Dynamic**).",
              "Then ask *how eagerly* mismatched types silently coerce: rarely (**Strong**) or aggressively (**Weak**).",
              "Combine both labels to place any language accurately (e.g., Python = Dynamic & Strong; C = Static & Weak)."
            ]
          }
        ],
        comparisonTable: {
          title: "Compiler (AOT) vs Interpreter vs Bytecode VM + JIT",
          headers: ["Dimension", "AOT Compiler (C/C++/Rust)", "Interpreter (Bash/CPython)", "Bytecode VM + JIT (Java/.NET/V8)"],
          rows: [
            ["Translation Granularity", "Whole program → native binary", "Statement/bytecode opcode at a time", "Bytecode upfront; hot methods → native at runtime"],
            ["Startup Latency", "Fastest (ready to run)", "Fast (no heavy codegen)", "Slower warm-up (VM boot + profiling)"],
            ["Peak Loop Throughput", "Very high", "Low–Moderate", "Very high (often matches/beats static C via PGO!)"],
            ["Portability of Artifact", "Low (CPU + OS specific)", "High (source/bytecode portable)", "High (`.class`/IL runs on any matching VM)"],
            ["Error Reporting", "All syntax/type errors before run", "Stops at first executed bad line", "Syntax/type at `javac`; runtime exceptions in VM"],
            ["Memory Footprint", "Smallest", "Moderate", "Largest (VM + GC + JIT Code Cache)"]
          ]
        },
        examples: [
          {
            title: "C Implicit Coercion Traps: `-1 < 1U` and IEEE 754 `0.1 + 0.2`",
            description: "Two classic exam/interview outputs demonstrating weak arithmetic conversion and binary floating-point rounding.",
            language: "c",
            code: `#include <stdio.h>
int main(void) {
    int a = -1;
    unsigned int b = 1U;
    printf("-1 < 1U  => %d\\n", a < b);          // 0 (FALSE)! -1 promoted to UINT_MAX
    printf("0.1+0.2  => %.17f\\n", 0.1 + 0.2);   // 0.30000000000000004
    printf("== 0.3 ? => %d\\n", (0.1 + 0.2) == 0.3);
    return 0;
}`,
            output: `-1 < 1U  => 0
0.1+0.2  => 0.30000000000000004
== 0.3 ? => 0`
          },
          {
            title: "Java Two-Step Compilation (`javac` Bytecode + JVM JIT Inspection)",
            description: "Compiling Java source into platform-neutral bytecode (`.class`) and viewing JVM bytecode + tiered JIT compilation flags.",
            language: "java",
            code: `// HotSum.java
public class HotSum {
    static long sum(int n) {
        long s = 0;
        for (int i = 0; i < n; i++) s += i;
        return s;
    }
    public static void main(String[] args) {
        long total = 0;
        for (int r = 0; r < 20000; r++) total += sum(100);
        System.out.println("total=" + total);
    }
}
// Terminal:
//   javac HotSum.java
//   java -XX:+PrintCompilation HotSum`,
            output: `    ...  Tier 3 (C1): HotSum::sum (23 bytes)   [profiled native code]
    ...  Tier 4 (C2): HotSum::sum (23 bytes)   [optimized native code]
total=99000000`
          }
        ],
        prosCons: {
          advantages: [
            "Strong static typing eliminates null/type mismatches early and enables IDE refactoring and safe large codebases.",
            "JIT VMs harness real runtime statistics (branch frequencies, actual subclass types) unavailable to offline AOT compilers."
          ],
          disadvantages: [
            "Weak typing hides silent bugs (`-1 > 1U`, JS `[] + {}`), turning small mistakes into subtle production defects.",
            "JIT warm-up and GC overhead hurt short-lived serverless functions and strict real-time embedded systems."
          ],
          useCases: [
            "AOT (C/Rust/Go): OS kernels, CLI tools, high-frequency engines, AWS Lambda cold-start-sensitive services.",
            "JIT (JVM/.NET/V8): Long-running enterprise banking APIs, Kafka/Spark/Flink data engines, web browsers.",
            "Interpreters (Python/Bash/R): Automation scripts, DevOps gluing, exploratory data science & ML notebooks."
          ]
        },
        examPoints: [
          "**Classic SEBI/RBI/GATE fact**: **Python = Dynamically & Strongly typed**; **C = Statically & Weakly typed**; **JS = Dynamically & Weakly typed**; **Java = Statically & Strongly typed**.",
          "**Type inference ≠ dynamic typing**: `var`, `auto`, and `let` resolve *once* at compile time in Java/C++/Rust/Go.",
          "**`-1 < 1U` is FALSE in C/C++**: Signed operand promotes to `unsigned int` when both share rank (`int` vs `unsigned int`)!",
          "**Why `0.1 + 0.2 != 0.3`**: Base-10 fraction `1/10` is infinite repeating in binary (`0.000110011...₂`), rounding in 53-bit IEEE 754 `double` mantissa.",
          "**Java compilation stages**: `javac` compiles `.java → .class` bytecode (platform-independent); the **JVM** loads, verifies, interprets, and **JIT-compiles** hot bytecode to native CPU instructions.",
          "**Assembler vs Compiler vs Linker vs Loader**: Assembler converts `.asm → .o`; Compiler converts HLL → asm/object; **Linker** resolves cross-file `extern` symbols into executable; **Loader** maps executable into RAM."
        ],
        quickRevision: [
          {
            id: "prog-gap-tc-q1",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Type System Classification",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pairing correctly classifies **Python** and **C** along the Static/Dynamic and Strong/Weak axes?",
            options: [
              "Python: Dynamic & Weak; C: Static & Strong",
              "Python: Dynamic & Strong; C: Static & Weak",
              "Python: Static & Strong; C: Dynamic & Weak",
              "Python: Dynamic & Weak; C: Static & Weak"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Python rejects `\"5\" + 2` with `TypeError` (strong!), while C allows broad implicit numeric & `void*` conversions (weak!).",
              "Correct! Python checks types at runtime without silently coercing unrelated types (Dynamic & Strong); C checks at compile time yet permits lax conversions like `int`↔`unsigned` and `void*` (Static & Weak).",
              "Python does not enforce static compile-time typing; C is definitely static.",
              "Confuses Python's dynamic typing with JavaScript-style weak coercion."
            ],
            answer: "Python: Dynamic & Strong; C: Static & Weak",
            explanation: "Always treat *when* types are checked (Static vs Dynamic) separately from *whether* implicit coercion is allowed (Strong vs Weak)."
          },
          {
            id: "prog-gap-tc-q2",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Usual Arithmetic Conversions",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What does the following C snippet print on a standard 32-bit `int` platform?",
            codeSnippet: {
              language: "c",
              code: `int x = -1;
unsigned int y = 1U;
if (x < y)
    printf("LESS");
else
    printf("GREATER_OR_EQUAL");`
            },
            options: ["LESS", "GREATER_OR_EQUAL", "Compile-time error", "Runtime exception"],
            correctOptionIndex: 1,
            optionExplanations: [
              "In math `-1 < 1`, but C converts signed `int` `-1` to `unsigned int` `4,294,967,295U` before comparing!",
              "Correct! `4,294,967,295U < 1U` is FALSE, so the `else` branch prints `GREATER_OR_EQUAL`.",
              "Standard C compiles this cleanly (only optional warnings like `-Wsign-compare` flag it).",
              "C has no runtime exception for signed-to-unsigned conversion."
            ],
            answer: "GREATER_OR_EQUAL",
            explanation: "Under C's usual arithmetic conversions, mixing `int` and `unsigned int` converts the signed operand to `unsigned int` (modulo `2^32`)."
          },
          {
            id: "prog-gap-tc-q3",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "JIT Compilation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does a **JIT (Just-In-Time) compiler** inside the Java HotSpot JVM achieve near-native speed while remaining portable?",
            options: [
              "By translating `.java` directly into Windows `.exe` files during `javac`.",
              "By interpreting cold `.class` bytecode initially, profiling runtime hotspots, and compiling frequently executed methods into native CPU code cached in memory.",
              "By disabling garbage collection and converting all Java objects onto the C stack.",
              "By sending Java source code over the internet to Oracle servers for optimization."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`javac` produces OS-agnostic `.class` bytecode, never Windows `.exe` binaries.",
              "Correct! Profiling identifies hot paths so JIT focuses optimization budget on the critical loops using live type and branch feedback.",
              "GC remains active (though escape analysis may stack-allocate provably local objects as one optimization).",
              "All JIT compilation occurs completely locally inside the running JVM process."
            ],
            answer: "By interpreting cold `.class` bytecode initially, profiling runtime hotspots, and compiling frequently executed methods into native CPU code cached in memory.",
            explanation: "Tiered JIT marries fast startup (interpretation), portability (`.class` bytecode), and peak speed (profile-guided native codegen)."
          },
          {
            id: "prog-gap-tc-q4",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "Type Inference vs Dynamic Typing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "**Assertion (A):** Writing `var count = 10;` in Java 10+ or `auto x = 3.14;` in C++11 makes those variables dynamically typed.\n**Reason (R):** In dynamically typed languages, a variable's type may change freely at runtime across assignments.",
            options: [
              "Both A and R are true, and R is the correct explanation of A.",
              "Both A and R are true, but R is NOT the correct explanation of A.",
              "A is true, but R is false.",
              "A is false, but R is true."
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "A is FALSE: `count = \"abc\";` fails to compile in Java because `var` infers fixed static type `int`.",
              "A is FALSE.",
              "Both flags are backwards.",
              "Correct! `var` and `auto` use **compile-time static type inference** (A is false), whereas dynamic languages genuinely let variables rebind across types at runtime (R is true)."
            ],
            answer: "A is false, but R is true.",
            explanation: "Type inference omits redundant source syntax while retaining 100% static compile-time checking—re-assigning an incompatible type still fails compilation."
          },
          {
            id: "prog-gap-tc-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Linker vs Loader vs Interpreter",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You compile `main.c` and `utils.c` into `main.o` and `utils.o`, then forget to pass `utils.o` when building the final executable, causing `undefined reference to 'compute_hash'`. Which toolchain component raised this error?",
            options: ["Preprocessor", "Assembler", "Linker", "Loader"],
            correctOptionIndex: 2,
            optionExplanations: [
              "The preprocessor expands `#include` and `#define` macros inside a single `.c` file.",
              "The assembler converts assembly of one translation unit into an object file (`.o`).",
              "Correct! The **Linker** resolves cross-file external symbol references across `.o` files and libraries; missing `utils.o` leaves `compute_hash` unresolved.",
              "The loader maps an already-linked executable into virtual RAM at launch time."
            ],
            answer: "Linker",
            explanation: "Separate compilation leaves external calls unresolved inside `.o` files; the linker stitches all object files and libraries into a complete binary."
          }
        ]
      }
    ]
  }
];

// =============================================================================
// 3. INFORMATION & CYBER SECURITY — DEEP GAPS (GRC, PRIVACY & CYBER LAWS)
// =============================================================================
export const SEC_DEEP_GAPS_TOPICS: CoreCSTopic[] = [
  {
    id: "sec-t-grc-laws",
    title: "Governance, Risk, Privacy & Cyber Laws (IT Act, DPDP & CERT-In)",
    moduleId: "sec-mod-gov",
    moduleTitle: "Module 6 · Risk Governance, Privacy & Cyber Laws",
    summary:
      "Security governance hierarchy (Policy, Standard, Baseline, Procedure, Guideline), quantitative risk modeling (AV, EF, SLE, ARO, ALE, Safeguard ROI), risk treatment strategies, GDPR vs India's DPDP Act 2023, India's IT Act 2000/2008 sections & penalties, Digital Signatures/CCA, and CERT-In 2022 compliance rules.",
    concepts: [
      // -----------------------------------------------------------------------
      // Concept 7: Security Policies, Quantitative Risk & GDPR / DPDP Act 2023
      // -----------------------------------------------------------------------
      {
        id: "sec-gap-risk-privacy",
        title: "Security Policies, Quantitative Risk (SLE/ARO/ALE) & Data Privacy (GDPR / DPDP Act 2023)",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "GRC, Risk Math & Privacy Regulation",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "SEBI", priority: "High", note: "Core InfoSec & regulatory compliance area for financial market intermediaries (CSCRF context)." },
          { exam: "RBI", priority: "High", note: "Very high yield: risk governance, SLE/ARO/ALE numericals, and DPDP Act 2023 penalties." },
          { exam: "TRE", priority: "Moderate", note: "Policy vs Guideline definitions and basic privacy principles." },
          { exam: "GATE", priority: "Low", note: "Outside core GATE CS syllabus." }
        ],
        syllabusTags: ["Information Security", "GRC", "SLE", "ARO", "ALE", "GDPR", "DPDP Act 2023"],
        definition:
          "**Security Governance** translates executive risk appetite into tiered documents (**Policy → Standard / Baseline → Procedure → Guideline**). **Quantitative Risk Management** assigns monetary values to cyber threats using **`SLE = AV × EF`** and **`ALE = SLE × ARO`** to prove whether a control pays for itself. **GDPR** (EU, 2018) and India's **DPDP Act 2023** codify enforceable privacy rights, breach obligations, and multi-crore penalties.",
        whyItExists:
          "Organizations cannot secure everything infinitely; spending ₹12 lakh/year to stop a ₹10 lakh/year expected loss destroys capital. Combining objective **ALE/ROI math**, clear **mandatory-vs-advisory policy documents**, and statutory **privacy controls** ensures budgets defend real business assets while satisfying regulators.",
        howItWorks:
          "1. **Security Documentation Hierarchy (Mandatory vs Advisory)**:\n   - **Policy** (*Mandatory*, Strategic): Board/CISO statement of *what* must be protected and *why* (e.g., \"All customer PII must be encrypted\"). High-level, technology-agnostic, rarely changes.\n   - **Standard** (*Mandatory*, Specific): Quantifiable technical rules enforcing the policy (e.g., \"Use AES-256-GCM and TLS 1.3; MFA required\").\n   - **Baseline** (*Mandatory*, Minimum Floor): Hardened configuration checklist for a specific asset class (e.g., CIS Benchmark for Ubuntu 24.04 servers).\n   - **Procedure / SOP** (*Mandatory*, Step-by-Step): Exact operational recipe (*how*) to execute tasks (e.g., \"Step 1: Disable AD account, Step 2: Revoke SSO tokens...\").\n   - **Guideline** (*ADVISORY / Recommended*, NOT mandatory): Best-practice suggestions where discretion is permitted (e.g., \"Prefer 4-word diceware passphrases\").\n\n2. **Quantitative Risk Formulas (Memorize!)**:\n   - **`AV` (Asset Value)**: Total cost to replace asset + downtime + reputational/legal loss.\n   - **`EF` (Exposure Factor)**: Fraction (`0` to `1`, i.e., `0%–100%`) of `AV` lost during **one** incident.\n   - **`SLE` (Single Loss Expectancy)** = **`AV × EF`** (monetary loss from *one* occurrence).\n   - **`ARO` (Annualized Rate of Occurrence)**: Expected frequency per year (once every 2 yrs = `0.5`; twice a year = `2.0`; once every 5 yrs = `0.2`).\n   - **`ALE` (Annualized Loss Expectancy)** = **`SLE × ARO`** (expected monetary loss *per year*).\n   - **Value of Safeguard / Net Annual Benefit (`ROS`)**:\n     **`Net Benefit = (ALE_before − ALE_after) − ACS`**, where `ACS` = Annualized Cost of Safeguard (license + maintenance + amortized capex). Only buy if `Net Benefit > 0`! *(Break-even max `ACS = ALE_before − ALE_after`.)*\n   - *(Qualitative contrast: Uses Low/Medium/High matrices when exact rupee losses are hard to estimate.)*\n\n3. **Four Risk Treatment Strategies**:\n   - **Mitigate (Reduce)**: Deploy controls (WAF, MFA, backups, patching) to lower likelihood (`ARO`) or impact (`EF`). Remaining risk = **Residual Risk**.\n   - **Transfer (Share)**: Shift *financial* impact via **cyber insurance**, SLAs, or indemnification contracts. *(Exam trap: you can transfer **financial loss**, never **legal accountability or reputation!**)*\n   - **Avoid (Terminate)**: Stop the risky activity altogether (e.g., shut down a legacy unpatchable FTP server or stop storing raw CVVs).\n   - **Accept (Retain)**: Formally sign off on living with minor residual risk when control cost exceeds `ALE_before − ALE_after`.\n\n4. **Controls Matrix**:\n   - **By Purpose**: *Preventive* (firewall, MFA), *Detective* (IDS, SIEM, CCTV), *Corrective* (backup restore, patch), *Deterrent* (warning banners, guards), *Recovery* (DR site), *Compensating* (VLAN isolation when legacy OS can't be patched).\n   - **By Nature**: *Administrative* (policy, training), *Technical/Logical* (TLS, RBAC), *Physical* (biometric doors, mantraps).\n\n5. **Data Privacy Frameworks: GDPR (EU) vs DPDP Act 2023 (India)**:\n   - **Scope**: GDPR protects EU residents' personal data (**extraterritorial**); DPDP Act 2023 covers **digital** personal data processed in India (or outside India offering goods/services to Indians). Note: DPDP excludes **offline non-digitized** data and publicly available data made public by the individual or under legal obligation!\n   - **Key Roles**: GDPR *Data Controller / Processor / Data Subject* ↔ DPDP *Data Fiduciary / Data Processor / Data Principal*.\n   - **DPDP Significant Data Fiduciary (SDF)**: Notified based on volume/sensitivity/sovereignty risk → must appoint a **India-based DPO**, **Independent Data Auditor**, and perform **DPIA (Data Protection Impact Assessment)**.\n   - **DPDP Penalties (Fixed Caps via DPBI, NOT % turnover!)**:\n     - Up to **₹250 Cr**: Failure to take reasonable security safeguards preventing breach.\n     - Up to **₹200 Cr**: Failure to notify DPBI & affected Data Principals of breach; OR violations involving **children (< 18 yrs)** (verifiable parental consent + no tracking/behavioral ads!).\n     - Up to **₹150 Cr**: Breach of additional **SDF** obligations.\n     - Up to **₹50 Cr**: Residual non-compliance with other Act/Rule provisions.\n     - Up to **₹10,000**: Breach of **Data Principal** duties (e.g., false/frivolous complaint).\n   - **GDPR Two-Tier Fines**: Tier 1: up to **€10M or 2%** global annual turnover (higher); Tier 2 (core consent/rights): up to **€20M or 4%** global annual turnover (higher)!",
        keyDetails: [
          "**Guideline = the ONLY advisory document**: Policy, Standard, Baseline, and Procedure are all **mandatory**; **Guideline** is *recommended*!",
          "**Cyber insurance ≠ risk elimination**: Transfer shifts *financial* loss, **not** regulatory liability, brand damage, or compliance duty!",
          "**Never over-insure/over-spend**: If `ACS > (ALE_before − ALE_after)`, the control costs *more* than the loss it prevents—accept or pick a cheaper control.",
          "**Total Risk vs Residual Risk**: `Total Risk = Threat × Vulnerability × Asset Value` (no controls). `Residual Risk` = risk remaining *after* controls are implemented (must fall ≤ management's risk appetite!).",
          "**DPDP Act 2023 age trap**: A \"child\" under India's DPDP Act is strictly **`< 18 years`** (requiring verifiable parental consent; tracking/targeted ads banned), whereas GDPR defaults to `< 16` (Member States may lower to `13`).",
          "**DPDP penalty ceiling**: **₹250 Crore** (fixed cap, security safeguards)—*contrast* GDPR's **€20M or 4% global turnover** (whichever is higher)!"
        ],
        workedExample: {
          title: "Quantitative Risk Assessment & Safeguard ROI (SEBI-Regulated Brokerage)",
          scenario:
            "A trading API server has Asset Value `AV = ₹50,00,000` (₹50 lakh). A ransomware event has Exposure Factor `EF = 40%` (`0.40`) and occurs once every 2 years (`ARO = 0.5`).\n- **Option A (Managed WAF + Immutable Backups)**: Cuts `EF` to `10%` (`0.10`), costs `ACS = ₹4,00,000/yr`.\n- **Option B (Air-gapped Active-Active Hot Site)**: Cuts `ALE_after` to `₹0`, costs `ACS = ₹12,00,000/yr`.\nWhich option should the CISO approve?",
          expectedOutcome:
            "**Baseline**: `SLE = ₹50,00,000 × 0.40 = ₹20,00,000`. `ALE_before = ₹20,00,000 × 0.5 = ₹10,00,000/yr`.\n**Option A**: `ALE_after = (₹50,00,000 × 0.10) × 0.5 = ₹2,50,000/yr`. Reduction = `₹10L − ₹2.5L = ₹7.5L/yr`. **Net Benefit = `₹7.5L − ₹4.0L = +₹3,50,000/yr` → APPROVE!**\n**Option B**: Reduction = `₹10L − ₹0 = ₹10L/yr`. **Net Benefit = `₹10L − ₹12L = −₹2,00,000/yr` → REJECT (negative ROI — costs more than the risk!).**"
        },
        visual: {
          title: "Security Governance Document Hierarchy (Mandatory vs Advisory)",
          caption: "Board-approved Policies flow down into concrete Standards, Baselines, and Procedures—while Guidelines remain flexible best practices.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              { id: "pol", title: "1. POLICY · Mandatory (Strategic 'WHY/WHAT')", subtitle: "Board / CISO Approved", items: ["\"Encrypt all customer PII at rest & in transit\"", "Rarely changes; broad scope"], tone: "error" },
              { id: "std", title: "2. STANDARD & BASELINE · Mandatory ('SPECIFICATIONS')", subtitle: "Technology-Specific Requirements", items: ["Standard: AES-256-GCM, TLS 1.3, 14-char MFA", "Baseline: Hardened Linux/DB min-floor"], tone: "warn" },
              { id: "proc", title: "3. PROCEDURE / SOP · Mandatory ('HOW — STEP-BY-STEP')", subtitle: "Operational Runbooks", items: ["Exact CLI/UI clicks for offboarding & IR", "Updated whenever tooling changes"], tone: "accent" },
              { id: "guide", title: "4. GUIDELINE · ADVISORY (Recommended, Not Mandatory)", subtitle: "Best-Practice Advice", items: ["\"Use a password manager & diceware\"", "Supports compliance with flexibility"], tone: "success" }
            ],
            links: [
              { from: "pol", to: "std", label: "enforced via" },
              { from: "std", to: "proc", label: "operationalized by" },
              { from: "proc", to: "guide", label: "supplemented by (optional)" }
            ]
          },
          components: [
            { label: "Policy / Standard / Baseline / Procedure", desc: "All four carry **mandatory compliance**; violations can trigger audit findings or disciplinary action." },
            { label: "Guideline (Green)", desc: "The *sole* non-mandatory tier—offers sensible recommendations where one rigid rule does not fit every team." }
          ],
          walkthroughSteps: [
            "Start at the Board with a concise, high-level **Policy** defining security intent.",
            "Map the Policy to measurable **Standards** (`TLS 1.3`) and platform **Baselines** (CIS hardening floor).",
            "Write repeatable step-by-step **Procedures (SOPs)** so junior admins execute identically during outages.",
            "Publish **Guidelines** as recommended tips that help teams exceed the floor without rigid mandates."
          ]
        },
        extraVisuals: [
          {
            title: "Quantitative Risk Calculation Pipeline (Asset → SLE → ALE → Safeguard ROI)",
            caption: "Walking the ₹50L server ransomware scenario through each risk equation.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "Step 1: Single Loss Expectancy (SLE = AV × EF)",
                  statusNote: "1 incident impact",
                  cells: [
                    { label: "AV = ₹50,00,000", highlight: "dim" },
                    { label: "× EF = 0.40", highlight: "warn" },
                    { label: "= SLE ₹20,00,000", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "Step 2: Baseline Annualized Loss (ALE = SLE × ARO)",
                  statusNote: "Once every 2 years (ARO = 0.5)",
                  cells: [
                    { label: "SLE = ₹20,00,000", highlight: "accent" },
                    { label: "× ARO = 0.5 / yr", highlight: "warn" },
                    { label: "= ALE ₹10,00,000/yr", highlight: "error" }
                  ]
                },
                {
                  stepTitle: "Step 3: After Control A (EF drops 0.40 → 0.10)",
                  statusNote: "Risk reduced by ₹7.5L/yr",
                  cells: [
                    { label: "SLE' = ₹5L", highlight: "dim" },
                    { label: "ALE' = ₹2.5L/yr", highlight: "success" },
                    { label: "Saving = ₹7.5L/yr", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "Step 4: Safeguard ROI (Saving − ACS)",
                  statusNote: "ACS = ₹4L/yr → Approve!",
                  cells: [
                    { label: "Saving ₹7.5L", highlight: "success" },
                    { label: "− ACS ₹4.0L", highlight: "warn" },
                    { label: "= +₹3.5L/yr Net", highlight: "success" }
                  ]
                }
              ]
            },
            components: [
              { label: "Exposure Factor (EF)", desc: "Percentage (`0–1`) of asset value destroyed by a *single* realized threat." },
              { label: "Annualized Rate of Occurrence (ARO)", desc: "Expected count per year; convert \"once in `N` years\" to `1 / N`." },
              { label: "ACS (Safeguard Cost)", desc: "Must be expressed *per year* before subtracting from annualized risk reduction." }
            ],
            walkthroughSteps: [
              "Multiply Asset Value by Exposure Factor (`0.40`) to get single-event damage (`₹20L`).",
              "Multiply `SLE` by annual frequency (`0.5`) to get baseline yearly loss (`₹10L/yr`).",
              "Recompute `ALE_after` (`₹2.5L/yr`) under the proposed safeguard and subtract from `₹10L`.",
              "Compare the `₹7.5L` saving against the safeguard's `₹4L` annual cost → positive `+₹3.5L/yr` justifies purchase."
            ]
          }
        ],
        comparisonTable: {
          title: "EU GDPR (2018) vs India's DPDP Act 2023 (Key Exam Comparison)",
          headers: ["Dimension", "GDPR (European Union)", "DPDP Act 2023 (India)"],
          rows: [
            ["Scope", "All personal data (digital **+ structured filing**) of EU individuals", "**Digital** personal data only (in India, or offering goods/services to Indians)"],
            ["Controller / Subject Terms", "Data Controller, Data Subject, Supervisory Authority", "**Data Fiduciary**, **Data Principal**, **DPBI** (Data Protection Board of India)"],
            ["Lawful Basis", "6 bases (incl. Consent, Contract, **Legitimate Interest**)", "Consent + narrow **Legitimate Uses** (*no* broad GDPR Legitimate Interest!)"],
            ["Children's Age", "`< 16` yrs (states may lower to `13`)", "**`< 18` yrs** (verifiable parental consent; no tracking/targeted ads)"],
            ["Breach Notification", "Within **72 hours** to regulator (and subjects if high risk)", "Notify DPBI **and** each affected Data Principal (timeline specified via Rules)"],
            ["Max Statutory Penalty", "**€20M or 4%** global annual turnover (higher); Tier 1: €10M/2%", "**₹250 Cr** fixed cap (safeguards); ₹200 Cr (breach/child); ₹150 Cr (SDF); ₹50 Cr (other)"],
            ["High-Risk Entity", "DPO / DPIA triggers under Art. 35/37", "**Significant Data Fiduciary (SDF)**: India-based DPO, Auditor, DPIA"]
          ]
        },
        examples: [
          {
            title: "Policy-to-Guideline Translation & DPDP Consent-Notice Checklist",
            description: "How a SEBI-registered intermediary maps one governance statement into all four document tiers plus a valid DPDP privacy notice.",
            language: "text",
            code: `[POLICY]    All workforce identities accessing client KYC systems MUST use strong authentication.
[STANDARD]  Phishing-resistant MFA (FIDO2/TOTP), 14-char min passwords, 15-min idle session lock.
[BASELINE]  Production Linux hosts: SSH PasswordAuthentication=no, PermitRootLogin=no (CIS Level 1).
[PROCEDURE] Offboarding SOP: Within 1 hour of HR exit alert -> (1) Disable IdP (2) Revoke API keys
            (3) Transfer mailbox/logs (4) Collect hardware token & ticket sign-off.
[GUIDELINE] Prefer 4-word diceware passphrases stored in an approved password manager.

--- DPDP Act 2023 Consent Check (Sec 5–6) ---
[x] Free, specific, informed, unconditional, unambiguous affirmative action (NO pre-ticked boxes!)
[x] Itemized notice: what personal data, exact purpose, how to exercise rights / withdraw consent
[x] Available in English + Eighth Schedule Indian languages (upon option)
[x] Consent Manager interoperability + easy withdrawal ("as easy as giving consent")`,
            output: `Audit Check:
  Mandatory controls (Policy/Standard/Baseline/Procedure) -> Pass/Fail auditable findings
  Advisory control (Guideline)                           -> Best-practice recommendation
  DPDP Notice                                            -> Compliant if no dark patterns / pre-checks`
          }
        ],
        prosCons: {
          advantages: [
            "Quantitative risk (`ALE`) speaks the CFO's language—turns vague \"we might get hacked\" into defensible rupee budgets.",
            "GDPR/DPDP enforce privacy-by-design, data minimization, and clear breach accountability."
          ],
          disadvantages: [
            "Assigning exact `AV`, `EF`, and `ARO` for zero-day breaches is inherently noisy, often forcing hybrid qualitative + quantitative reviews.",
            "Complying across conflicting regional privacy regimes (GDPR vs DPDP vs sectoral RBI/SEBI localization) increases legal overhead."
          ],
          useCases: [
            "Annual IT security budgeting, cyber-insurance sizing, vendor risk assessments, and SEBI/RBI cybersecurity audits."
          ]
        },
        examPoints: [
          "**Memorize the 2 formulas**: `SLE = AV × EF` and `ALE = SLE × ARO`; `Net Value = (ALE_old − ALE_new) − ACS`.",
          "**Policy vs Standard vs Procedure vs Guideline**: Only **Guideline** is optional/advisory; the first three (plus **Baseline**) are mandatory!",
          "**Transfer risk trap**: Insurance transfers *monetary loss*, NOT legal accountability or customer trust.",
          "**DPDP Act 2023 core names**: *Data Fiduciary* (decides purpose/means), *Data Principal* (individual), *Consent Manager*, *Significant Data Fiduciary (SDF)*, *DPBI* (Board).",
          "**DPDP penalties**: **₹250 Cr** (security safeguards), **₹200 Cr** (breach notice / children `<18`), **₹150 Cr** (SDF), **₹50 Cr** (other), **₹10,000** (false Data Principal grievance).",
          "**GDPR penalties**: **€10M / 2%** (Tier 1) and **€20M / 4%** (Tier 2) of global annual turnover, *whichever is higher*."
        ],
        quickRevision: [
          {
            id: "sec-gap-rp-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "SLE/ARO/ALE & ROI",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A database server is valued at **`₹80,00,000`**. A breach has an Exposure Factor (`EF`) of **`25%`** and happens once every **`4 years`**. A proposed DLP control cuts `ALE` down to `₹1,50,000/yr` at an annual cost (`ACS`) of `₹4,00,000/yr`. What is the **baseline `ALE`** and should the control be purchased?",
            options: [
              "`ALE = ₹20,00,000/yr`; YES, net benefit `+₹14,50,000/yr`",
              "`ALE = ₹5,00,000/yr`; NO, net benefit `−₹50,000/yr`",
              "`ALE = ₹5,00,000/yr`; YES, net benefit `+₹1,00,000/yr`",
              "`ALE = ₹2,50,000/yr`; NO, net benefit `−₹3,00,000/yr`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`₹20,00,000` is the **SLE** (`80L × 0.25`), forgetting to multiply by `ARO = 0.25`!",
              "Correct! `SLE = ₹80L × 0.25 = ₹20L`. `ARO = 1/4 = 0.25`. `ALE = ₹20L × 0.25 = ₹5L/yr`. Risk reduction = `₹5L − ₹1.5L = ₹3.5L/yr`. Net Benefit = `₹3.5L − ₹4.0L = −₹50,000/yr` → **Do NOT buy** (max justified ACS is `₹3.5L/yr`).",
              "Ignores the remaining residual `ALE_after = ₹1.5L/yr` when subtracting ACS from baseline `₹5L`.",
              "Divides by 8 instead of 4 when computing `ARO`."
            ],
            answer: "`ALE = ₹5,00,000/yr`; NO, net benefit `−₹50,000/yr`",
            explanation: "`SLE = AV × EF = ₹20L`; `ALE = SLE × (1/4) = ₹5L/yr`. Saving = `₹5L − ₹1.5L = ₹3.5L/yr`, which is `₹50,000` less than the `₹4L/yr` safeguard cost."
          },
          {
            id: "sec-gap-rp-q2",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Governance Hierarchy",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which security governance document is **advisory (recommended)** rather than strictly mandatory?",
            options: ["Policy", "Standard", "Procedure", "Guideline"],
            correctOptionIndex: 3,
            optionExplanations: [
              "A Policy is a mandatory high-level management directive.",
              "A Standard defines mandatory specific technologies or metrics (e.g., AES-256).",
              "A Procedure (SOP) defines mandatory step-by-step operational execution.",
              "Correct! A **Guideline** offers flexible, recommended best practices—it is the only non-mandatory tier in the classic hierarchy."
            ],
            answer: "Guideline",
            explanation: "Remember: Policy, Standard, Baseline, and Procedure are **mandatory**; **Guideline** is **advisory**."
          },
          {
            id: "sec-gap-rp-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Risk Treatment",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A fintech buys a ₹50 Cr cyber-insurance policy covering ransomware payouts and breach-response legal fees. Which risk treatment is this, and what **cannot** it offload?",
            options: [
              "Risk Avoidance; cannot offload hardware depreciation.",
              "Risk Transfer; cannot offload **legal accountability or reputational damage**.",
              "Risk Mitigation; cannot offload zero-day vulnerabilities.",
              "Risk Acceptance; cannot offload annual premiums."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Buying insurance continues operating the risky service, so it is Transfer, not Avoidance.",
              "Correct! Cyber insurance is classic **Risk Transfer (Sharing)**—it shifts *financial* loss, never regulatory liability or customer trust damage.",
              "Insurance compensates *after* loss rather than lowering probability/technical impact like WAF/MFA (Mitigation).",
              "Transfer uses a third-party contract/insurer rather than silently absorbing all costs (Acceptance)."
            ],
            answer: "Risk Transfer; cannot offload **legal accountability or reputational damage**.",
            explanation: "Contractual insurance transfers monetary exposure only; the Data Fiduciary remains legally accountable to regulators and affected individuals."
          },
          {
            id: "sec-gap-rp-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "DPDP Act 2023 vs GDPR",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Under India's **DPDP Act 2023**, what is the **maximum statutory penalty** for failing to implement reasonable security safeguards to prevent a personal data breach (and how does GDPR's top tier differ)?",
            options: [
              "DPDP: `₹50 Crore`; GDPR: `€10M or 1%` global turnover.",
              "DPDP: `₹250 Crore` fixed cap; GDPR: **`€20M or 4%`** global annual turnover (whichever is higher).",
              "DPDP: `4%` of India turnover; GDPR: `₹250 Crore` fixed cap.",
              "DPDP: `₹5 Crore` + 3 years jail; GDPR: `€5M` fixed cap."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "₹50 Cr is the *residual* penalty tier under DPDP, not the top security-safeguards tier; GDPR top tier is €20M / 4%.",
              "Correct! DPDP uses **fixed rupee ceilings** peaking at **₹250 Cr** for inadequate security safeguards (civil penalties, no jail!), while GDPR scales up to **€20M or 4% global turnover**.",
              "Swaps GDPR's percentage model onto DPDP.",
              "DPDP Act 2023 imposes *civil monetary penalties* via DPBI, NOT criminal imprisonment."
            ],
            answer: "DPDP: `₹250 Crore` fixed cap; GDPR: **`€20M or 4%`** global annual turnover (whichever is higher).",
            explanation: "DPDP Schedule caps: ₹250 Cr (safeguards), ₹200 Cr (breach notification / children `<18`), ₹150 Cr (SDF), ₹50 Cr (other provisions)."
          },
          {
            id: "sec-gap-rp-q5",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "DPDP Act Children & SDF",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An ed-tech platform operating in India profiles **16-year-old students** with behavioral tracking ads without verifiable parental consent. Under India's **DPDP Act 2023**, is this permitted?",
            options: [
              "Yes, because DPDP sets the age of majority at 13 years.",
              "Yes, because behavioral ads fall under GDPR's Legitimate Interest basis in DPDP.",
              "No—DPDP defines a child as anyone **under 18 years**, mandates verifiable parental consent, and prohibits tracking/targeted ads directed at children.",
              "Yes, as long as the company pays the ₹10,000 Data Principal fee."
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "GDPR allows member states down to 13, but India's DPDP Act strictly defines a child as **`< 18 years`**.",
              "DPDP does **not** carry GDPR's broad \"Legitimate Interest\" basis, and bans tracking/behavioral monitoring of children.",
              "Correct! Section 9 of the DPDP Act 2023 requires verifiable parental consent for `< 18` and bars detrimental processing, tracking, behavioral monitoring, and targeted ads aimed at children (penalties up to ₹200 Cr).",
              "₹10,000 is the max penalty on a *Data Principal* for false/frivolous complaints, not a corporate license fee."
            ],
            answer: "No—DPDP defines a child as anyone **under 18 years**, mandates verifiable parental consent, and prohibits tracking/targeted ads directed at children.",
            explanation: "Unlike GDPR's 13–16 threshold, India's DPDP Act protects every user under 18 with strict parental-consent and anti-tracking safeguards."
          }
        ]
      },

      // -----------------------------------------------------------------------
      // Concept 8: Cyber Laws, India's IT Act 2000/2008 & CERT-In Rules
      // -----------------------------------------------------------------------
      {
        id: "sec-gap-it-act",
        title: "Cyber Laws: India's IT Act 2000 (Amended 2008) & CERT-In Rules",
        difficulty: "Intermediate",
        estimatedReadMins: 13,
        subtopic: "Indian Cyber Law & Incident Compliance",
        phaseAlignment: "Both",
        examRelevance: [
          { exam: "SEBI", priority: "High", note: "Frequently tested in SEBI Grade A IT Phase I/II: IT Act sections (43/66/66C/66D/66F) & CERT-In 6-hr rules." },
          { exam: "RBI", priority: "High", note: "High-yield banking/cyber-law area: CERT-In 2022 Directions, DSCs/CCA, and identity/phishing offences." },
          { exam: "TRE", priority: "Moderate", note: "Direct matching questions on IT Act sections and cyber crime categories." },
          { exam: "GATE", priority: "Low", note: "Outside core GATE CS syllabus." }
        ],
        syllabusTags: ["IT Act 2000", "IT Amendment 2008", "CERT-In", "Section 66", "Digital Signature", "Cyber Law"],
        definition:
          "The **Information Technology Act, 2000** (substantially strengthened by the **IT Amendment Act, 2008**; note later adjustments by **Jan Vishwas Act 2023** and **DPDP Act 2023**) is India's primary statute giving legal recognition to **electronic records & digital signatures**, defining **civil cyber contraventions** and **criminal cyber offences**, and empowering **CERT-In** (`Sec 70B`) to mandate national incident reporting and logging rules.",
        whyItExists:
          "Before 2000, paper-only laws could not enforce email contracts, authenticate e-KYC signatures, or prosecute remote hacking, phishing, and ransomware. For SEBI/RBI IT officers, knowing which act triggers **civil damages (`Sec 43`)**, **prison offences (`Sec 65–67B`)**, or **6-hour regulatory breach reporting (`CERT-In 2022`)** is essential operational compliance.",
        howItWorks:
          "1. **Four Core Statutory Pillars of IT Act 2000 (Amended 2008)**:\n   - **E-Governance & Trust / PKI (`Sec 3, 3A, 4, 5, 17`)**:\n     - `Sec 3`: **Digital Signature** (specifically uses asymmetric cryptosystem + hash function, e.g., RSA + SHA-256).\n     - `Sec 3A` (2008): **Electronic Signature** (technology-neutral umbrella, e.g., Aadhaar eSign).\n     - `Sec 17`: **Controller of Certifying Authorities (CCA)** licenses/supervises **Certifying Authorities (CAs)** that issue Digital Signature Certificates (DSCs) — root of trust for India's e-filing/MCA/SEBI portals!\n   - **Civil Contraventions (`Sec 43, 43A`, adjudicated under `Sec 46`)**:\n     - `Sec 43`: Unauthorized access, download, virus introduction, damage, disruption, or DoS **without permission** (*civil* compensation — original ₹1 Cr cap was **removed by 2008 Amendment**; Adjudicating Officer handles claims up to **₹5 Cr**, higher claims go to civil court!).\n     - `Sec 43A` (2008): Corporate negligence failing \"reasonable security practices\" for Sensitive Personal Data/Information (**SPDI**) — unlimited compensation; *note: **DPDP Act 2023 Sec 44(2)** provides for omitting Sec 43A once notified/replaced by DPDP's penalty regime!*\n   - **Criminal Offences (`Sec 65–67B`, requiring *dishonest/fraudulent/intentional* element = `mens rea`)**:\n     - `Sec 65`: Tampering with **computer source documents** required by law to be maintained.\n     - `Sec 66`: Committing any `Sec 43` act **dishonestly or fraudulently** (hacking, malware, data theft)!\n     - `Sec 66C`: **Identity Theft** — fraudulently using another's electronic signature, password, or unique ID (card/OTP/credential theft).\n     - `Sec 66D`: **Cheating by Personation** using computer resource/communication device (phishing sites, fake profiles, impersonation scams!).\n     - `Sec 66F`: **Cyber Terrorism** — threatening India's unity, integrity, security, or sovereignty, or striking terror via cyber attack/critical infra disruption (**imprisonment up to life**!).\n     - `Sec 67 / 67A / 67B`: Publishing/transmitting **obscene** material (`67`), **sexually explicit** acts (`67A`), and **child sexual abuse material / CSAM** (`67B`).\n   - **Confidentiality & Privacy (`Sec 72` & `Sec 72A`) — Important 2023 Update!**:\n     - `Sec 72`: Unauthorized disclosure by officials/persons who accessed records *under IT Act powers*.\n     - `Sec 72A`: Disclosure in **breach of lawful contract** (e.g., BPO/intermediary leak).\n     - **Jan Vishwas (Amendment of Provisions) Act, 2023** *decriminalized* both `Sec 72` (civil penalty up to **₹5 lakh**, replacing former 2 yrs / ₹1 lakh) and `Sec 72A` (civil penalty up to **₹25 lakh**, replacing former 3 yrs / ₹5 lakh)! *(Always note both versions because older MCQs still cite 2008 text!)*\n   - **National Nodal Agency (`Sec 70B` — CERT-In)**:\n     - Note also `Sec 70`: Protected Systems / Critical Information Infrastructure (**NCIIPC**).\n     - **CERT-In Directions (April 2022, under `Sec 70B(6)`)**:\n       1. Report specified cyber incidents **within 6 hours** of noticing / being notified!\n       2. Maintain rolling **ICT system logs for 180 days** securely **within Indian jurisdiction**.\n       3. Synchronize all ICT clocks via **NTP** to **NIC** (`nic.in`) or **NPL** (`nplindia.org`) servers (or traceable NTP).\n       4. Data centres, VPS/cloud providers, and **VPN providers** must maintain validated customer records for **5 years** (or longer if required by law) after cancellation.\n       5. Non-compliance attracts penalty under `Sec 70B(7)` (up to 1 yr jail / ₹1 lakh fine, though check current gazette amendments for updates!).\n\n2. **Extra-Territorial Scope (`Sec 75`)**:\n   IT Act applies **even outside India** regardless of offender nationality if the offence involves a **computer, system, or network located in India**!",
        keyDetails: [
          "**`Sec 43` vs `Sec 66` discriminator**: Exact same physical acts (unauthorized access/virus/DoS), EXCEPT **`Sec 43` = civil liability (no criminal `mens rea` needed)** while **`Sec 66` = \"dishonestly or fraudulently\" → criminal (up to 3 yrs + ₹5 lakh)**!",
          "**`Sec 66C` vs `Sec 66D` discriminator**: **`66C` = Identity Theft** (stealing/using *credentials/password/digital signature*); **`66D` = Cheating by Personation** (*pretending* to be someone else online, e.g., phishing portal / fake CEO email)!",
          "**`Sec 66F` = Cyber Terrorism**: **Only** section in this core exam list carrying **imprisonment for life**!",
          "**`Sec 67 → 67A → 67B` escalating ladder**: `67` Obscene (`3y/5y`, `₹5L/₹10L`) → `67A` Sexually Explicit (`5y/7y`, `₹10L`) → `67B` Children / CSAM (`5y/7y`, `₹10L`, also criminalizes browsing/collecting/grooming!).",
          "**Digital Signature (`Sec 3`) ≠ generic Electronic Signature (`Sec 3A`)**: `Sec 3` specifically requires **asymmetric crypto + hash function** verified via a CA-issued certificate; `Sec 3A` is technology-neutral.",
          "**CERT-In 2022 numbers to memorize**: **`6 hours`** (incident report) · **`180 days`** (rolling logs in India) · **`NTP` → NIC/NPL** · **`5 years`** (VPN/cloud/data-centre KYC records).",
          "**Accuracy note**: Penalty summary below is **simplified for exam revision**; note both the classic 2008 IT Amendment Act text and the **Jan Vishwas Act 2023** updates (`Sec 72`/`72A`) + **DPDP Act 2023** omission path for `Sec 43A`."
        ],
        workedExample: {
          title: "Mapping a Multi-Stage Financial Cyber Breach to Exact IT Act Sections",
          scenario:
            "A dismissed employee logs into a Mumbai brokerage's server with the admin's stolen OTP/password (`Act 1`), copies KYC files and deploys wiping malware dishonestly (`Act 2`), sets up a look-alike website impersonating the broker to defraud retail investors (`Act 3`), and the broker waits 48 hours before alerting CERT-In (`Act 4`). Classify each act.",
          expectedOutcome:
            "- **Act 1** (stolen admin OTP/password): **`Sec 66C`** (Identity Theft — up to 3 yrs + ₹1 lakh).\n- **Act 2** (dishonest unauthorized data theft + wiping malware): **`Sec 66`** (criminal counterpart of civil `Sec 43` — up to 3 yrs / ₹5 lakh). *(If aimed at striking terror / threatening sovereignty via critical infra, `Sec 66F` up to life!)*\n- **Act 3** (fake look-alike portal impersonating the broker to dupe investors): **`Sec 66D`** (Cheating by Personation via computer resource — up to 3 yrs + ₹1 lakh).\n- **Act 4** (reporting delayed 48 hrs instead of **6 hrs**): Violation of **CERT-In Directions 2022** under **`Sec 70B(6)`**, exposing the firm to `Sec 70B(7)` action (plus `Sec 43A` / DPDP breach scrutiny if reasonable safeguards failed!)."
        },
        visual: {
          title: "India's IT Act 2000/2008 Statutory & CERT-In Compliance Architecture",
          caption: "Four complementary pillars: Trust/PKI, Civil Remedies, Criminal Cyber Offences, and Operational CERT-In Reporting.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pki", title: "PKI & Digital Trust", subtitle: "Sec 3, 3A, 17", items: ["CCA licenses CAs", "DSCs (Asymmetric + Hash)", "Legal e-record parity"], tone: "success" },
              { id: "civil", title: "Civil Contraventions", subtitle: "Sec 43, 43A, 46", items: ["Adjudicating Officer ≤ ₹5 Cr", "No jail; damages/comp", "43A → DPDP transition"], tone: "warn" },
              { id: "crim", title: "Criminal Offences", subtitle: "Sec 65, 66, 66C/D/F, 67–B", items: ["Requires mens rea", "3 yrs to Life (66F)", "Sec 72/72A: 2023 civil"], tone: "error" },
              { id: "cert", title: "CERT-In (Sec 70B)", subtitle: "2022 Directions", items: ["Report within 6 hours", "180-day logs in India", "NIC/NPL NTP clock sync"], tone: "accent" }
            ],
            links: [
              { from: "pki", to: "civil", label: "validates e-records" },
              { from: "civil", to: "crim", label: "+ dishonest intent" },
              { from: "crim", to: "cert", label: "6-hr alert trigger" }
            ]
          },
          components: [
            { label: "CCA → CAs → DSCs", desc: "Public-key trust anchor under `Sec 17` giving digital signatures legal validity under Indian law." },
            { label: "Civil vs Criminal Split", desc: "`Sec 43` triggers compensation; adding \"dishonestly/fraudulently\" escalates to criminal `Sec 66`." },
            { label: "CERT-In Operational Clock", desc: "Mandates uniform NTP timestamps (`NIC`/`NPL`) so forensic logs align across banks, brokers, and cloud providers." }
          ],
          walkthroughSteps: [
            "Start with `Sec 3/17` PKI enabling legally binding electronic contracts and digitally signed SEBI filings.",
            "If an unauthorized act causes damage without proven criminal fraud, seek civil compensation under `Sec 43` (Adjudicating Officer up to ₹5 Cr).",
            "If committed dishonestly/fraudulently (or impersonation/CSAM/terrorism), police register criminal charges under `Sec 66/66C/66D/66F/67B`.",
            "Regardless of legal route, organizations must synchronize clocks, keep 180-day Indian logs, and notify CERT-In within **6 hours**."
          ]
        },
        comparisonTable: {
          title: "High-Yield IT Act 2000 (Amended 2008) Sections & Penalties — Simplified Exam Summary*",
          headers: ["Section", "Offence / Subject", "Nature", "Imprisonment / Penalty (Exam Summary)*"],
          rows: [
            ["`Sec 43`", "Unauthorized access, virus, damage, DoS", "Civil", "Compensation to victim (₹1 Cr cap removed in 2008; AO up to ₹5 Cr)"],
            ["`Sec 43A`", "Negligent failure to protect SPDI", "Civil", "Compensation (no statutory cap); **DPDP Act 2023 Sec 44(2)** provides omission path"],
            ["`Sec 65`", "Tampering with legally required source code", "Criminal", "Up to **3 yrs**, or fine up to **₹2 lakh**, or both"],
            ["`Sec 66`", "Computer-related offences (`Sec 43` + dishonest/fraud)", "Criminal", "Up to **3 yrs**, or fine up to **₹5 lakh**, or both"],
            ["`Sec 66C`", "Identity theft (password / e-sig / unique ID)", "Criminal", "Up to **3 yrs** **and** fine up to **₹1 lakh**"],
            ["`Sec 66D`", "Cheating by personation via computer resource", "Criminal", "Up to **3 yrs** **and** fine up to **₹1 lakh**"],
            ["`Sec 66F`", "Cyber terrorism (sovereignty / critical infra)", "Criminal", "Up to **imprisonment for life**"],
            ["`Sec 67`", "Obscene material (electronic form)", "Criminal", "1st: up to **3 yrs + ₹5L** · Subseq: up to **5 yrs + ₹10L**"],
            ["`Sec 67A`", "Sexually explicit material", "Criminal", "1st: up to **5 yrs + ₹10L** · Subseq: up to **7 yrs + ₹10L**"],
            ["`Sec 67B`", "CSAM / child sexually explicit acts / grooming", "Criminal", "1st: up to **5 yrs + ₹10L** · Subseq: up to **7 yrs + ₹10L**"],
            ["`Sec 72`", "Breach of confidentiality (by statutory authority)", "Civil (2023)", "**Jan Vishwas 2023**: penalty up to **₹5 lakh** *(pre-2023: 2 yrs / ₹1L)*"],
            ["`Sec 72A`", "Disclosure in breach of lawful contract", "Civil (2023)", "**Jan Vishwas 2023**: penalty up to **₹25 lakh** *(pre-2023: 3 yrs / ₹5L)*"]
          ]
        },
        examples: [
          {
            title: "CERT-In 2022 Operational Compliance Check on Linux Servers",
            description: "Quick operational verification of the three technical Linux controls mandated by CERT-In Directions (April 2022): NTP clock sync, 180-day log retention, and incident SLA tracking.",
            language: "bash",
            code: `# 1. Verify NTP time synchronization (traceable to NIC / NPL India clocks)
timedatectl status | grep -E "System clock|NTP"

# 2. Confirm logrotate retains >= 180 days of security/auth logs (weekly*26 = 182 days)
grep -E "rotate|weekly|daily|compress" /etc/logrotate.d/rsyslog

# 3. Check 6-hour CERT-In incident reporting SLA deadline from detection epoch
python3 -c "from datetime import datetime, timedelta; t=datetime(2026,12,28,10,15); print('Notify CERT-In by:', t+timedelta(hours=6))"`,
            output: `System clock synchronized: yes
NTP service: active
weekly
rotate 26
compress
Notify CERT-In by: 2026-12-28 16:15:00`
          },
          {
            title: "Rapid Exam Decision Tree: Picking the Exact IT Act Section",
            description: "Eliminate look-alike options in 5 seconds during SEBI/RBI IT objective tests.",
            language: "text",
            code: `Q: Unauthorized access / malware / DoS?
   ├─ No dishonest/fraudulent intent claimed (civil damages)?  -> Sec 43
   └─ Dishonest / fraudulent intent (criminal jail)?           -> Sec 66
      ├─ Aimed at India's sovereignty / terror / critical CII? -> Sec 66F (Life!)
      ├─ Stole/used victim's password, OTP, or digital sig?    -> Sec 66C (Identity Theft)
      ├─ Impersonated a person/bank/brand to cheat online?     -> Sec 66D (Personation)
      └─ Altered/destroyed source code mandated by law?        -> Sec 65  (₹2L fine, 3 yrs)
Q: Electronic content offence?
   ├─ Obscene -> Sec 67  |  Sexually explicit -> Sec 67A  |  Involving child -> Sec 67B
Q: Confidentiality leak?
   ├─ Person exercising IT Act powers -> Sec 72 (₹5L civil post-Jan Vishwas 2023)
   └─ Service provider under contract -> Sec 72A (₹25L civil post-Jan Vishwas 2023)

*Disclaimer: Simplified table/tree for exam revision; consult bare Acts for full legal text,
 compounding rules, and commencement notifications.*`,
            output: `Fast Check:
  "Shreya Singhal v. Union of India (2015)" -> Struck down Sec 66A as unconstitutional!`
          }
        ],
        prosCons: {
          advantages: [
            "Gives legal equivalence to electronic records, e-contracts, and CA-backed digital signatures across banking/SEBI workflows.",
            "Extra-territorial reach (`Sec 75`) allows prosecution of overseas hackers targeting Indian servers."
          ],
          disadvantages: [
            "Frequent legislative overlaps across IT Act 2000/2008, Jan Vishwas 2023, DPDP Act 2023, and sectoral SEBI/RBI/CERT-In rules require continuous tracking.",
            "Strict 6-hour CERT-In reporting forces initial filing *before* deep root-cause forensics are finished (preliminary report + follow-up updates)."
          ],
          useCases: [
            "Drafting incident-response playbooks, evaluating DSC validity in MCA/e-KYC, and classifying cyber fraud FIR sections."
          ]
        },
        examPoints: [
          "**`Sec 66A` landmark fact**: Struck down in *Shreya Singhal v. Union of India (2015)* (Supreme Court) for violating Article 19(1)(a) free speech!",
          "**`Sec 43` ₹1 Cr cap trap**: Removed by the **2008 Amendment**; Adjudicating Officer (`Sec 46`) handles claims up to **₹5 Cr**, above that → civil court.",
          "**`Sec 66C` vs `66D`**: `66C` = **Identity Theft** (3y + ₹1L); `66D` = **Cheating by Personation** (3y + ₹1L).",
          "**`Sec 66F` = Cyber Terrorism** → **imprisonment for life**.",
          "**`Sec 72` / `72A` Jan Vishwas 2023 note**: Both decriminalized to civil penalties (**₹5L** and **₹25L** respectively)—always check whether an exam question specifies \"pre-2023\" or current law!",
          "**CERT-In 2022 trio**: **6 hours** incident notice · **180 days** rolling logs within India · **NTP sync** to NIC/NPL (+ **5-year** VPN/VPS/DC subscriber records)."
        ],
        quickRevision: [
          {
            id: "sec-gap-it-q1",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "Sec 66C vs 66D",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A fraudster creates a fake Instagram profile **impersonating a bank manager** and sends a look-alike KYC link to trick customers into transferring money. Which IT Act section specifically addresses **cheating by personation using a computer resource**?",
            options: ["Section 65", "Section 66C", "Section 66D", "Section 67A"],
            correctOptionIndex: 2,
            optionExplanations: [
              "`Sec 65` covers tampering with computer source code required by law to be maintained.",
              "`Sec 66C` covers **identity theft** (fraudulent use of someone's password, digital signature, or unique ID)—closely related, yet personation/impersonation to cheat maps squarely to `66D`!",
              "Correct! **`Section 66D`** expressly punishes cheating by personation using any communication device or computer resource (up to 3 years **and** ₹1 lakh fine).",
              "`Sec 67A` covers publishing/transmitting sexually explicit material."
            ],
            answer: "Section 66D",
            explanation: "Memorize the pair: `66C` = stealing/using someone's credentials (**Identity Theft**); `66D` = pretending to be someone to deceive (**Cheating by Personation**)."
          },
          {
            id: "sec-gap-it-q2",
            type: "Conceptual",
            difficulty: "Intermediate",
            subtopic: "Sec 43 vs Sec 66",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What distinguishes **`Section 43`** from **`Section 66`** under the IT Act 2000 (as amended in 2008)?",
            options: [
              "`Sec 43` covers only telecom towers; `Sec 66` covers only banks.",
              "`Sec 43` imposes **civil compensation** (₹1 Cr ceiling deleted in 2008) without proving criminal fraud, whereas `Sec 66` criminalizes those same acts when done **dishonestly or fraudulently** (up to 3 yrs / ₹5 lakh).",
              "`Sec 43` carries life imprisonment; `Sec 66` carries only a warning.",
              "`Sec 66` was struck down in *Shreya Singhal v. Union of India*."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Both cover computers, computer systems, and networks generally.",
              "Correct! `Sec 66` literally incorporates `Sec 43` acts + *dishonestly/fraudulently* (`mens rea`), upgrading civil damages to a criminal offence.",
              "Life imprisonment belongs to **`Sec 66F`** (Cyber Terrorism), not `Sec 43`.",
              "The Supreme Court struck down **`Sec 66A`**, NOT `Sec 66`!"
            ],
            answer: "`Sec 43` imposes **civil compensation** (₹1 Cr ceiling deleted in 2008) without proving criminal fraud, whereas `Sec 66` criminalizes those same acts when done **dishonestly or fraudulently** (up to 3 yrs / ₹5 lakh).",
            explanation: "Same underlying act (`Sec 43` list); dishonest/fraudulent intent lifts it from civil adjudication (Adjudicating Officer ≤ ₹5 Cr) into criminal prosecution (`Sec 66`)."
          },
          {
            id: "sec-gap-it-q3",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Sec 65 & Sec 66F",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pairing of IT Act section and **maximum punishment** is **EXACT**?",
            options: [
              "`Sec 65` (Source code tampering) → Life imprisonment",
              "`Sec 66F` (Cyber terrorism) → Imprisonment up to **life**",
              "`Sec 67B` (CSAM) → Maximum 1 year and ₹50,000 fine",
              "`Sec 66` (Hacking) → Death penalty"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "`Sec 65` carries up to **3 years**, or fine up to **₹2 lakh**, or both—not life.",
              "Correct! **`Sec 66F`** (acts threatening India's sovereignty/unity/security or striking terror via cyber systems) is punishable with imprisonment extending to **life**.",
              "`Sec 67B` carries severe punishment: up to **5 yrs + ₹10L** (1st) and **7 yrs + ₹10L** (subsequent).",
              "`Sec 66` carries up to **3 yrs** / **₹5 lakh** fine—never death."
            ],
            answer: "`Sec 66F` (Cyber terrorism) → Imprisonment up to **life**",
            explanation: "`Sec 66F` is the gravest cyber offence in the IT Act, carrying imprisonment up to life for attacks against sovereignty, security, or critical infrastructure."
          },
          {
            id: "sec-gap-it-q4",
            type: "Numerical",
            difficulty: "Beginner",
            subtopic: "CERT-In 2022 Directions",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Under **CERT-In Directions (April 2022)** issued under `Section 70B(6)` of the IT Act, what are the mandatory **incident reporting window** and **rolling ICT log retention period** (within Indian jurisdiction)?",
            options: [
              "72 hours · 90 days",
              "6 hours · 180 days",
              "24 hours · 365 days",
              "48 hours · 5 years"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "72 hours is GDPR's supervisory-authority breach notification window—NOT CERT-In's!",
              "Correct! Organizations must report specified incidents within **6 hours** of noticing/being brought to notice, and retain rolling ICT logs securely in India for **180 days** (with clocks synced to NIC/NPL NTP).",
              "Neither matches the 2022 CERT-In Directions.",
              "5 years applies to **VPN/VPS/cloud/data-centre subscriber registration records**, not general rolling ICT system logs."
            ],
            answer: "6 hours · 180 days",
            explanation: "Memorize the CERT-In trio: **`6 hours`** (incident report), **`180 days`** (rolling logs in India), and **`5 years`** (VPN/cloud customer KYC logs)."
          },
          {
            id: "sec-gap-it-q5",
            type: "Multi-Concept",
            difficulty: "Intermediate",
            subtopic: "PKI/CCA & Jan Vishwas 2023",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement correctly reflects **both** India's Digital Signature framework (`IT Act 2000`) **and** the **Jan Vishwas Act 2023** update to `Section 72`?",
            options: [
              "`Sec 3` Digital Signatures use symmetric AES only; `Sec 72` carries 10 years imprisonment.",
              "The **Controller of Certifying Authorities (`CCA`, `Sec 17`)** supervises CAs issuing DSCs backed by asymmetric cryptography + hashing (`Sec 3`), and **Jan Vishwas 2023** decriminalized `Sec 72` to a civil penalty up to **₹5 lakh** (replacing former 2 yrs / ₹1 lakh).",
              "DSCs are legally invalid under Indian courts; `Sec 72A` applies only to minors under 18.",
              "`Sec 3A` banned Aadhaar eSign in favor of handwritten ink signatures."
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Symmetric ciphers lack non-repudiation; `Sec 3` mandates asymmetric crypto + hash functions. `Sec 72` never carried 10 years.",
              "Correct! `CCA` (`Sec 17`) anchors India's PKI trust hierarchy, `Sec 3` specifies asymmetric crypto + hash, and Jan Vishwas Act 2023 converted `Sec 72` into a monetary penalty up to **₹5 lakh** (and `Sec 72A` to ₹25 lakh).",
              "IT Act gives DSCs full legal parity with wet-ink signatures; `Sec 72A` covers disclosure in breach of lawful contract.",
              "`Sec 3A` (2008) *enabled* technology-neutral electronic signatures including eSign."
            ],
            answer: "The **Controller of Certifying Authorities (`CCA`, `Sec 17`)** supervises CAs issuing DSCs backed by asymmetric cryptography + hashing (`Sec 3`), and **Jan Vishwas 2023** decriminalized `Sec 72` to a civil penalty up to **₹5 lakh** (replacing former 2 yrs / ₹1 lakh).",
            explanation: "Both the PKI authority chain (`CCA → CA → DSC`) and the 2023 decriminalisation of `Sec 72` (`₹5L`) / `Sec 72A` (`₹25L`) are high-yield updates for current SEBI/RBI exams."
          }
        ]
      }
    ]
  }
];
