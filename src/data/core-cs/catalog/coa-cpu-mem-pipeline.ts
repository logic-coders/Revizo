import { CoreCSTopic } from "@/types/core-cs";

export const COA_CPU_MEM_PIPELINE_TOPICS: CoreCSTopic[] = [
  // ===========================================================================
  // MODULE 3: CPU ARCHITECTURE, INSTRUCTION CYCLE, ADDRESSING MODES & I/O
  // ===========================================================================
  {
    id: "coa-t-cpu-isa",
    title: "3. CPU Registers, Control Unit, Instruction Cycle, Addressing Modes & DMA",
    moduleId: "coa-mod-cpu",
    moduleTitle: "Module 3 · CPU Architecture, ISA & I/O",
    summary:
      "Internal CPU register file (PC, IR, MAR, MDR, ACC, SP, PSW), ALU & Booth multiplication, Hardwired vs Microprogrammed control, Fetch-Decode-Execute cycle, Addressing Modes, RISC vs CISC, and Interrupt/DMA transfers.",
    concepts: [
      {
        id: "coa-cpu-registers",
        title: "CPU Registers: PC, IR, MAR, MDR, ACC, SP & Status Flags",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "CPU Datapath & Control",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**CPU Registers** are ultra-fast on-chip SRAM storage cells operating at full processor clock speed (`< 1 ns`), holding instructions, addresses, operands, and processor state (**`PC`**, **`IR`**, **`MAR`**, **`MDR`**, **`ACC`**, **`SP`**, and **`PSW` Flags**) during execution.",
        whyItExists:
          "Even L1 cache takes 3–4 cycles and DRAM takes 200+ cycles; without dedicated internal registers feeding the ALU directly in 0–1 clock cycles, the CPU would stall constantly waiting on buses.",
        howItWorks:
          "1. **Program Counter (`PC`)**: Holds the memory address of the **NEXT** instruction to fetch (auto-increments by `4` on 32-bit fixed ISA).\n2. **Memory Address Register (`MAR`)**: Drives the physical address bus toward Cache/RAM before reads or writes.\n3. **Memory Data / Buffer Register (`MDR` / `MBR`)**: Buffers the word arriving from or written out to memory.\n4. **Instruction Register (`IR`)**: Latches the fetched binary instruction opcode + operands so the Control Unit keeps decoding it all cycle.\n5. **Stack Pointer (`SP`) & Status Register (`PSW` / `FLAGS`)**: `SP` tracks top of thread stack; `PSW` stores **`Z` (Zero)**, **`C` (Carry)**, **`N` (Negative/Sign)**, **`V` (Signed Overflow)** flags driving conditional jumps.",
        keyDetails: [
          "**User-Visible vs Control Registers**: General-purpose registers (`R0..R31`, `ACC`, `SP`, `PC`, `PSW`) are programmer-visible; **`MAR`**, **`MDR`**, and **`IR`** are internal hardware microarchitecture registers!",
          "**`PC` Update Timing**: `PC` increments **DURING Fetch** (`PC <- PC + 4`) BEFORE Execute—so branch instructions overwrite `PC` relative to that already-incremented `PC`!",
          "**Flag Trap (`Carry` vs `Overflow`)**: `C` flag detects **unsigned** out-of-range carry/borrow; `V` flag (`C_in ^ C_out` on MSB!) detects **signed 2's complement** overflow."
        ],
        workedExample: {
          title: "Register Transfers Fetching `ADD R1, [0x2000]` Located at `0x1000`",
          scenario:
            "`PC = 0x1000`. Memory at `0x1000` holds instruction `ADD R1, [0x2000]` (4 bytes), and `0x2000` holds `25`.",
          expectedOutcome:
            "`MAR <- PC (0x1000)` -> `MDR <- Mem[0x1000]; PC <- 0x1004` -> `IR <- MDR`. Next, Control Unit puts operand address `0x2000` into `MAR`, reads `25` into `MDR`, and ALU adds `R1 + MDR -> R1` updating `PSW` flags."
        },
        visual: {
          title: "CPU Special-Purpose Registers Connected to System Bus",
          caption: "MAR drives address wires; MDR exchanges data wires; PC and IR coordinate fetch and decode.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pc", title: "PC = 0x1000", subtitle: "Next Instr Addr", items: ["Feeds MAR", "Inc to 0x1004"], tone: "accent" },
              { id: "mar", title: "MAR / MDR", subtitle: "Memory Bus Bridge", items: ["MAR -> Address Bus", "MDR <-> Data Bus"], tone: "warn" },
              { id: "ir", title: "IR + Decoder", subtitle: "Opcode + Mode", items: ["Holds current instr"], tone: "neutral" },
              { id: "alu", title: "GPRs + ALU + Flags", subtitle: "R0..R31, SP, PSW", items: ["Z, C, N, V flags", "1-cycle math"], tone: "success" }
            ],
            links: [
              { from: "pc", to: "mar", label: "fetch addr" },
              { from: "mar", to: "ir", label: "MDR -> IR" },
              { from: "ir", to: "alu", label: "control signals" }
            ]
          },
          components: [
            { label: "MAR & MDR", desc: "Strictly hardware interface registers connecting CPU datapath to external RAM bus." },
            { label: "PSW Flags (Z, C, N, V)", desc: "Retain arithmetic status from `CMP`/`SUB`/`ADD` for subsequent `BEQ`/`BLT` jumps." }
          ],
          walkthroughSteps: [
            "Copy `PC` (`0x1000`) into `MAR`; place read signal on Control Bus.",
            "RAM puts machine word on Data Bus into `MDR`, then `MDR` copies into `IR` while `PC` advances to `0x1004`.",
            "Decoder extracts operand target `0x2000` into `MAR`, loads `25` into `MDR`, and ALU computes sum + updates `Z/C/N/V`."
          ]
        },
        examples: [
          {
            title: "RTL Micro-Operations & Flag Register Computation (C)",
            description: "Simulates unsigned Carry (`C`) vs signed 2's complement Overflow (`V`) in an 8-bit CPU.",
            language: "c",
            code: `#include <stdio.h>
#include <stdint.h>

int main() {
    uint8_t a = 0x7F; // +127 signed max
    uint8_t b = 0x01; // +1
    uint16_t wide = (uint16_t)a + b;
    uint8_t res = (uint8_t)wide;

    int carry = (wide >> 8) & 1;                 // Unsigned wrap? 0!
    int overflow = (((a ^ res) & (b ^ res)) >> 7) & 1; // Sign flipped (+) + (+) -> (-)!
    printf("0x7F + 0x01 = 0x%02X (%d signed) | Carry=%d, Overflow=%d\\n",
           res, (int8_t)res, carry, overflow);
    return 0;
}`,
            output: `0x7F + 0x01 = 0x80 (-128 signed) | Carry=0, Overflow=1`
          }
        ],
        complexity: {
          timeBest: "1 clock cycle register file read/write",
          timeAverage: "Sub-nanosecond SRAM register flip-flops",
          timeWorst: "Register spill to L1/Stack if variable count exceeds architectural registers (8/16/32)",
          space: "Typically 16–32 general-purpose registers (64 bits each)",
          notes: "Register Renaming physically maps e.g. 16 x86 architectural registers onto 180+ physical registers inside Out-of-Order cores!"
        },
        prosCons: {
          advantages: [
            "Fastest possible storage tier (sub-nanosecond, multi-ported simultaneous reads)"
          ],
          disadvantages: [
            "Strict small fixed count (~16–32); spilling variables onto stack hurts performance"
          ],
          useCases: [
            "Every CPU instruction fetch/execute, compiler register allocation (Graph Coloring), context-switch PCB snapshots"
          ]
        },
        examPoints: [
          "**`PC`** holds address of the **next instruction**; **`IR`** holds the **current fetched instruction**; **`MAR`/`MDR`** interface with memory.",
          "Width of **`MAR`** equals physical address bus width ($\\log_2 \\text{RAM}$); width of **`MDR`** equals word/data bus width!",
          "**Overflow (`V`)** equals `C_in XOR C_out` of the sign bit (`MSB`), whereas **Carry (`C`)** is purely `C_out` of the MSB."
        ],
        relatedConceptIds: ["coa-cpu-instruction-cycle", "coa-cpu-alu", "os-pcb"],
        quickRevision: [
          {
            id: "qr-coa-reg-1",
            type: "Technical",
            question: "Which CPU register holds the actual binary instruction currently being decoded, and which holds the address of the next instruction?",
            answer: "**`IR` (Instruction Register)** holds the instruction being decoded; **`PC` (Program Counter)** holds the address of the next instruction.",
            explanation: "Both are driven during the Fetch stage via `MAR` and `MDR`."
          },
          {
            id: "qr-coa-reg-2",
            type: "Technical",
            question: "A byte-addressable CPU has 64 KB RAM and a 16-bit data word. What are the exact bit widths of `MAR` and `MDR`?",
            answer: "`MAR` = **16 bits** ($2^{16} = 64\\text{ KB}$ addresses); `MDR` = **16 bits** (matches word/data width).",
            explanation: "`MAR` size depends on addressable units; `MDR` size depends on data word size."
          }
        ]
      },
      {
        id: "coa-cpu-alu",
        title: "ALU Design, Carry-Lookahead & Booth's Multiplication Algorithm",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "CPU Datapath & Control",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The **Arithmetic Logic Unit (ALU)** is the combinational datapath circuit executing integer arithmetic (`ADD`, `SUB`, shifts), bitwise logic (`AND`, `OR`, `XOR`), and comparisons—accelerated via **Carry-Lookahead Adders (CLA)** and **Booth's Signed Multiplication**.",
        whyItExists:
          "A naive 64-bit Ripple-Carry Adder waits sequentially through 64 Full Adders before bit 63 settles—throttling CPU clock frequency. Hardware CLA computes carries in $O(\\log n)$ gate depth, while Booth handles signed 2's complement multipliers seamlessly.",
        howItWorks:
          "1. **ALU Control Mux**: Mode lines select `A + B`, `A + (~B) + 1` (2's complement subtraction using the exact same Adder!), `A & B`, `A | B`, `A ^ B`, and `SLT`.\n2. **Carry-Lookahead Adder (CLA)**: Defines Generate $G_i = A_i \\cdot B_i$ and Propagate $P_i = A_i \\oplus B_i$. Then $C_{i+1} = G_i + P_i C_i$, unrolling to compute ALL carries simultaneously in constant depth!\n3. **Booth's Algorithm (`M * Q`)**: Inspects adjacent multiplier pair `(Q_0, Q_{-1})` (`Q_{-1}` starts `0`):\n   - `00` or `11`: Only arithmetic right shift (`ASR` preserves sign bit!)\n   - `10` (start of `1`s block): Subtract multiplicand `A = A - M`, then ASR\n   - `01` (end of `1`s block): Add multiplicand `A = A + M`, then ASR\n   Skips long runs of `1`s in binary (`011110_2 = +32 - 2`), slashing hardware add steps!",
        keyDetails: [
          "**Adder == Subtractor Trick**: `A - B = A + (~B) + 1` flips `B` via XOR gates (`B ^ sub_ctrl`) and feeds `C_in = sub_ctrl` into ONE shared adder!",
          "**Arithmetic vs Logical Shift in Booth**: `ASR` **duplicates the MSB sign bit** on right shift—NEVER shift `0` into MSB during signed Booth!",
          "**Division Circuits**: Restoring vs Non-Restoring division computes quotient bits sequentially across $n$ shift-subtract cycles."
        ],
        workedExample: {
          title: "Multiplying `(+3) * (-4)` in 4-Bit 2's Complement Using Booth's Algorithm",
          scenario:
            "`M = +3 (0011)`, `-M = 1101`, `Q = -4 (1100)`, initial `A = 0000`, `Q_{-1} = 0`, 4 cycles.",
          expectedOutcome:
            "Cycle 1 `(0,0)`: ASR -> `A=0000, Q=0110, Q_{-1}=0`. Cycle 2 `(0,0)`: ASR -> `A=0000, Q=0011, Q_{-1}=0`. Cycle 3 `(1,0)`: `A=A-M=1101`, ASR -> `A=1110, Q=1001, Q_{-1}=1`. Cycle 4 `(1,1)`: ASR -> `A=1111, Q=0100, Q_{-1}=1`. Result `AQ = 1111 0100_2` = **-12**!"
        },
        visual: {
          title: "Booth's Algorithm 4-Cycle Trace (`3 × -4 = -12`)",
          caption: "Adjacent bit pairs `(Q0, Q-1)` convert consecutive 1s cleanly without special negative-sign fixups.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init (M=0011, -M=1101)",
                statusNote: "4-bit 2's complement multiplier Q = 1100 (-4)",
                cells: [
                  { label: "A = 0000", highlight: "dim" },
                  { label: "Q = 1100", highlight: "accent" },
                  { label: "Q-1 = 0", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Cycles 1 & 2: `(0,0)` Shift Only",
                statusNote: "Zero-run skips additions cleanly!",
                cells: [
                  { label: "A = 0000", highlight: "dim" },
                  { label: "Q = 0011", highlight: "accent" },
                  { label: "(1,0) next!", highlight: "warn" }
                ]
              },
              {
                stepTitle: "Cycle 3 `(1,0)`: A-=M then ASR",
                statusNote: "0000 + 1101 = 1101 -> ASR preserves MSB=1!",
                cells: [
                  { label: "A = 1110", highlight: "warn" },
                  { label: "Q = 1001", highlight: "accent" },
                  { label: "Q-1 = 1", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Cycle 4 `(1,1)`: ASR Final Result",
                statusNote: "AQ = 1111 0100 = -12 exact!",
                cells: [
                  { label: "A = 1111", highlight: "success" },
                  { label: "Q = 0100", highlight: "success" },
                  { label: "Product = -12 ✓", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Carry-Lookahead G & P", desc: "Eliminates sequential ripple delay inside ALU adders." },
            { label: "Sign-Preserving ASR", desc: "Arithmetic right shift copies A's MSB rather than filling 0, keeping negative partial products exact." }
          ],
          walkthroughSteps: [
            "Initialize `A = 0000`, `Q = 1100 (-4)`, `Q_{-1} = 0`.",
            "Pairs `00` and `11` execute pure Arithmetic Right Shift (`ASR`); pair `10` subtracts `M`, pair `01` adds `M` before shifting.",
            "After $n = 4$ cycles, concatenated 8-bit `AQ = 11110100` decodes directly to `-12` in 2's complement!"
          ]
        },
        examples: [
          {
            title: "Booth's Signed 8-Bit Multiplication Simulator (C)",
            description: "Exact bit-level hardware simulation matching standard COA textbook steps.",
            language: "c",
            code: `#include <stdio.h>
#include <stdint.h>

int16_t boothMultiply4Bit(int8_t m, int8_t q) {
    int8_t a = 0;
    uint8_t uq = (uint8_t)q & 0x0F;
    int qm1 = 0;
    for (int step = 0; step < 4; step++) {
        int q0 = uq & 1;
        if (q0 == 1 && qm1 == 0) a = (int8_t)(((a - m) << 4) >> 4);
        else if (q0 == 0 && qm1 == 1) a = (int8_t)(((a + m) << 4) >> 4);
        qm1 = q0;
        int aLsb = a & 1;
        a >>= 1; // Arithmetic right shift!
        uq = (uq >> 1) | ((aLsb & 1) << 3);
    }
    return (int16_t)((a << 4) | uq);
}

int main() {
    printf("Booth(3, -4) = %d\\n", boothMultiply4Bit(3, -4));
    return 0;
}`,
            output: `Booth(3, -4) = -12`
          }
        ],
        complexity: {
          timeBest: "Carry-Lookahead Add: O(log n) gate delay (vs O(n) ripple)",
          timeAverage: "Booth radix-2: n cycles (radix-4 recoding halves to n/2 cycles!)",
          timeWorst: "Worst-case alternating 010101 multiplier hits n add/subs; radix-4 / Wallace Tree reduces adders to O(log n)",
          space: "O(n) bit registers (A, Q, M)",
          notes: "Modern 64-bit CPUs multiply in ~3 cycles pipelined using Modified Booth Radix-4 + Wallace Tree + Final CLA."
        },
        prosCons: {
          advantages: [
            "Booth works identically on both positive and negative 2's complement numbers without unsigned sign patches",
            "CLA slashes multi-bit addition latency exponentially relative to Ripple-Carry"
          ],
          disadvantages: [
            "Radix-2 Booth loses efficiency on alternating patterns (`01010101_2`); Radix-4 solves this",
            "CLA fan-in hardware explodes beyond 4-bit blocks without hierarchical block-CLA grouping"
          ],
          useCases: [
            "CPU integer datapaths, DSP MAC (Multiply-Accumulate) filters, GPU shader ALUs"
          ]
        },
        examPoints: [
          "Booth rules for `(Q0, Q-1)`: **`00` or `11` -> Shift only**; **`10` -> `A = A - M`, then ASR**; **`01` -> `A = A + M`, then ASR**.",
          "Carry-Lookahead Generate $G_i = A_i \\cdot B_i$ and Propagate $P_i = A_i \\oplus B_i$ (or $A_i + B_i$): notice **$G_i$ is always $A_i B_i$**!",
          "Worst-case input for basic Booth is alternating bits like `01010101` (no long `1` runs to skip)."
        ],
        relatedConceptIds: ["coa-full-adder", "coa-twos-complement", "coa-cpu-registers"],
        quickRevision: [
          {
            id: "qr-coa-alu-1",
            type: "Technical",
            question: "In Booth's Algorithm, which adjacent bit pair `(Q0, Q-1)` requires computing `A = A - M` before shifting right?",
            answer: "**`(1, 0)`** triggers `A = A - M` (entering a block of `1`s), while **`(0, 1)`** triggers `A = A + M` (exiting a block of `1`s).",
            explanation: "Both `(0, 0)` and `(1, 1)` only perform the Arithmetic Right Shift."
          },
          {
            id: "qr-coa-alu-2",
            type: "Conceptual",
            question: "Why can the exact same adder hardware perform BOTH `A + B` and `A - B`?",
            answer: "In 2's complement, `A - B = A + (~B) + 1`, requiring only XOR inverters on `B` and setting initial carry-in `Cin = 1`!",
            explanation: "A single `SUB` control wire drives both XOR inversion and `Cin`."
          }
        ]
      },
      {
        id: "coa-cpu-control-unit",
        title: "Control Unit: Hardwired vs Microprogrammed Control",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "CPU Datapath & Control",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The **Control Unit (CU)** generates timed internal control signals (`MemRead`, `RegWrite`, `ALUSrc`, `PCSrc`) orchestrating every datapath step—implemented either via fixed combinational/FSM logic (**Hardwired Control**) or software-like lookup microinstructions inside a fast Control Store ROM (**Microprogrammed Control**).",
        whyItExists:
          "An ALU and Register File alone don't know *which* gates to open during `ADD` vs `LW` vs `BEQ`. Control Unit architecture dictates CPU clock speed (RISC prefers Hardwired) vs complex instruction upgradability (CISC relies on Microcode).",
        howItWorks:
          "1. **Hardwired Control**: Treats `(Opcode, Step Counter, PSW Flags)` directly as Boolean logic inputs driving AND/OR/FSM gates. Outputs control wires in **nanoseconds (single gate delay)**, ideal for compact **RISC** ISAs, though adding/fixing instructions requires silicon redesign!\n2. **Microprogrammed Control**: Each complex machine instruction (`REP MOVSB`) acts as a tiny macro jumping to a sequence of **microinstructions** stored inside fast on-chip **Control Memory ROM** (`uPC` sequencer).\n   - **Horizontal Microinstruction**: Direct unencoded control bit per wire (wide word e.g. 64–128 bits, fast, parallel signals, larger ROM).\n   - **Vertical Microinstruction**: Compact encoded fields (`3-bit -> 8 signals` via decoders), smaller ROM, slightly slower decode.",
        keyDetails: [
          "**Horizontal vs Vertical Microprogramming**: **Horizontal** = wider word, little/no decoding delay, higher parallelism; **Vertical** = narrower compact word, extra decoder delay, limited simultaneous signals.",
          "**Real x86 Microcode Updates**: Even modern Intel/AMD CISC CPUs decode simple instructions cleanly via hardwired decoders and trap rare legacy/complex instructions (and Spectre hardware patches!) to patchable **microcode SRAM**!",
          "**RISC vs CISC Link**: Simple fixed-format RISC ISAs (`ARM`, `RISC-V`) make **Hardwired Control** tiny and fast."
        ],
        workedExample: {
          title: "Sizing Horizontal vs Vertical Control Word for 32 Mutually Exclusive Signals",
          scenario:
            "A CPU has `32` mutually exclusive ALU/mux control lines organized as `4` independent groups of `8` signals each.",
          expectedOutcome:
            "Pure **Horizontal** requires **`32 bits`** (1 bit per signal directly!). **Vertical** encodes each `8`-signal group in `log2(8) = 3 bits`, shrinking the control word to `4 * 3 =` **`12 bits`** (saving 62.5% Control ROM size at the cost of four 3-to-8 decoders!)."
        },
        visual: {
          title: "Hardwired Logic FSM vs Microprogrammed Control Store Architecture",
          caption: "Hardwired emits signals straight from gates; Microprogrammed steps a micro-PC through Control Memory.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "hw", title: "Hardwired CU (RISC)", subtitle: "Combinational FSM", items: ["IR Opcode -> Gate Array", "Fastest 1-cycle wires", "Hard to modify after fab"], tone: "success" },
              { id: "mp", title: "Microprogrammed CU (CISC)", subtitle: "uPC + Control ROM", items: ["Reads microinstructions", "Easy bug-fix patches", "Extra ROM read delay"], tone: "accent" }
            ],
            links: [
              { from: "hw", to: "mp", label: "Speed vs Flexibility trade-off" }
            ]
          },
          components: [
            { label: "Control Word (CW)", desc: "Bit vector turning ALU, Register Write, and MemRead muxes on/off each micro-cycle." },
            { label: "Control Store ROM", desc: "On-chip memory storing micro-routines (e.g., complex CISC string/float loops)." }
          ],
          walkthroughSteps: [
            "Hardwired CU hashes `Opcode + Timing Step + Flags` directly through Boolean gates to assert wires immediately.",
            "Microprogrammed CU translates Opcode into starting Control Memory address inside `uPC`.",
            "Each clock ticks `uPC` through ROM microinstructions emitting control fields (directly if Horizontal, decoded if Vertical)."
          ]
        },
        examples: [
          {
            title: "Control Signal Matrix Decoder Simulation (C)",
            description: "Simulates compact vertical control decoding into explicit datapath wires per opcode.",
            language: "c",
            code: `#include <stdio.h>

typedef struct { int regWrite, memRead, aluSrc, branch; } ControlSignals;

ControlSignals hardwiredDecode(int opcode) {
    switch (opcode) {
        case 0: return (ControlSignals){1, 0, 0, 0}; // R-type ADD
        case 1: return (ControlSignals){1, 1, 1, 0}; // LW Load Word
        case 2: return (ControlSignals){0, 0, 0, 1}; // BEQ Branch
        default: return (ControlSignals){0, 0, 0, 0};
    }
}

int main() {
    ControlSignals s = hardwiredDecode(1);
    printf("LW signals: RegWrite=%d MemRead=%d ALUSrc=%d Branch=%d\\n",
           s.regWrite, s.memRead, s.aluSrc, s.branch);
    return 0;
}`,
            output: `LW signals: RegWrite=1 MemRead=1 ALUSrc=1 Branch=0`
          }
        ],
        complexity: {
          timeBest: "Hardwired: O(1) few gate delays (fastest clock)",
          timeAverage: "Microprogrammed: Control Store lookup + optional vertical decode latency",
          timeWorst: "Complex CISC multi-cycle microcode loops",
          space: "Hardwired: combinational gate area; Microprogrammed: Control Store ROM",
          notes: "Wilkes introduced Microprogramming in 1951 to tame tangled ad-hoc CISC wiring."
        },
        prosCons: {
          advantages: [
            "Hardwired achieves highest clock frequency and cleanest pipeline integration (RISC)",
            "Microprogrammed supports complex multi-step instructions cleanly and permits field-updatable microcode patches"
          ],
          disadvantages: [
            "Hardwired complexity grows unwieldily for large variable-length CISC instruction sets",
            "Microprogrammed adds ROM lookup delay and requires extra chip area for Control Store"
          ],
          useCases: [
            "ARM / RISC-V / MIPS (Hardwired), Intel/AMD complex x86-64 instructions & CPU errata patches (Microcode)"
          ]
        },
        comparisonTable: {
          title: "Hardwired vs Microprogrammed Control Unit",
          headers: ["Feature", "Hardwired Control", "Microprogrammed Control"],
          rows: [
            ["Implementation", "Fixed logic gates & FSM flip-flops", "Microinstructions in Control Memory (ROM)"],
            ["Execution Speed", "Faster (combinational logic delay)", "Slower (Control Store access + decode)"],
            ["Flexibility / Bug Fixes", "Difficult (requires hardware re-spin)", "Easy (update microcode table)"],
            ["ISA Suitability", "RISC (simple, fixed-length ops)", "CISC (rich, complex multi-cycle ops)"]
          ]
        },
        examPoints: [
          "**Horizontal Microprogramming** uses long control words with **no decoders** (1 bit per control line = maximum parallelism, huge ROM).",
          "**Vertical Microprogramming** encodes mutually exclusive control fields using **decoders** (short control word, smaller ROM, slower).",
          "RISC processors favor **Hardwired** control; CISC processors historically relied on **Microprogrammed** control."
        ],
        relatedConceptIds: ["coa-cpu-isa-risc-cisc", "coa-cpu-instruction-cycle", "coa-cpu-registers"],
        quickRevision: [
          {
            id: "qr-coa-cu-1",
            type: "Comparison",
            question: "Which microprogramming format yields shorter control memory words by encoding mutually exclusive control signals into groups requiring decoders?",
            answer: "**Vertical Microprogramming**.",
            explanation: "Each $n$-signal mutually exclusive group packs into $\\lceil \\log_2 n \\rceil$ bits instead of $n$ separate horizontal bits."
          },
          {
            id: "qr-coa-cu-2",
            type: "Conceptual",
            question: "Why can complex x86 processors receive CPU security/bug patches (like Spectre/Meltdown mitigations) via OS/BIOS updates after manufacturing?",
            answer: "They store patchable **microcode** in updatable Control SRAM loaded at boot time rather than strictly frozen gates for complex operations.",
            explanation: "Pure hardwired logic cannot be reprogrammed after silicon fabrication."
          }
        ]
      },
      {
        id: "coa-cpu-instruction-cycle",
        title: "Instruction Cycle: Fetch, Decode, Indirect, Execute & Interrupt Phases",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Execution & ISA",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The **Instruction Cycle** is the continuous machine loop executed by a CPU for every single program instruction: **Fetch** opcode from RAM -> **Decode** opcode & addressing mode -> (**Indirect** address fetch if needed) -> **Execute** via ALU/memory -> (**Interrupt** check before next Fetch).",
        whyItExists:
          "A stored-program von Neumann processor treats instructions and data identically in memory; a rigid multi-phase cycle prevents interpreting data operands as instruction opcodes and ensures hardware interrupts pause programs cleanly at instruction boundaries.",
        howItWorks:
          "1. **Fetch Cycle**: `MAR <- PC`, `MDR <- Mem[MAR]`, `IR <- MDR`, `PC <- PC + wordSize`.\n2. **Decode Cycle**: Control Unit inspects `IR[opcode]` and `IR[mode]`.\n3. **Indirect Cycle** *(optional, if Indirect Mode bit set)*: Fetch Effective Address (`EA`) from memory pointer (`MAR <- IR[addr]; MDR <- Mem[MAR]`).\n4. **Execute Cycle**: Perform ALU calculation (`ADD R1, R2`), load/store RAM, or modify `PC` (`JMP`/`BEQ`).\n5. **Interrupt Check**: Check `INT` wire + `PSW[IE]` enable flag: if pending, push `PC` & `PSW` onto Kernel Stack and jump `PC <- ISR[vector]` cleanly **between instructions**!",
        keyDetails: [
          "**Boundary Precision**: Asynchronous hardware interrupts are NEVER serviced mid-ALU execution (exception: slow string loops or page faults); normal IRQs wait until the **end of Execute** so state stays cleanly restartable!",
          "**Interrupt Cycle Saves Minimal State**: Hardware pushes `PC` and `PSW` first; the OS ISR saves remaining general-purpose registers (`R0..R31`).",
          "**1 Instruction != 1 Clock Cycle**: Unpipelined CPUs take 3–5 clocks per instruction (`CPI = 4`); Pipelining overlaps Fetch/Decode/Execute across sequential instructions to push effective **`CPI -> 1`**!"
        ],
        workedExample: {
          title: "Tracing Full Cycle for Indirect Memory Instruction `LOAD R1, @(0x500)`",
          scenario:
            "`PC = 0x100`. Memory contains: `Mem[0x100] = LOAD R1, @(0x500)` (indirect mode), `Mem[0x500] = 0x900`, `Mem[0x900] = 777`.",
          expectedOutcome:
            "Fetch: `IR <- Mem[0x100]`, `PC = 0x104`. Decode: sees Indirect flag! Indirect phase: reads `EA = Mem[0x500] = 0x900` (Memory Read #2). Execute phase: reads `Mem[0x900] = 777` into `R1` (Memory Read #3!). Total = **3 RAM reads** for 1 indirect load!"
        },
        visual: {
          title: "Finite State Loop of the CPU Instruction Cycle",
          caption: "Every instruction cycles Fetch -> Decode -> [Optional Indirect] -> Execute -> [Check Interrupt].",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "f", title: "1. Fetch", subtitle: "IR <- Mem[PC++]", items: ["Memory Read #1"], tone: "accent" },
              { id: "d", title: "2. Decode", subtitle: "Parse Opcode/Mode", items: ["Check Indirect bit"], tone: "neutral" },
              { id: "i", title: "3. Indirect (Opt)", subtitle: "EA <- Mem[Addr]", items: ["Memory Read #2"], tone: "warn" },
              { id: "e", title: "4. Execute", subtitle: "ALU / Load / Jump", items: ["Write result / R1 <- 777"], tone: "success" },
              { id: "int", title: "5. Interrupt Check", subtitle: "IRQ && IE?", items: ["Save PC -> ISR or Loop"], tone: "error" }
            ],
            links: [
              { from: "f", to: "d", label: "" },
              { from: "d", to: "i", label: "Indirect=1" },
              { from: "i", to: "e", label: "" },
              { from: "d", to: "e", label: "Direct/Reg" },
              { from: "e", to: "int", label: "" }
            ]
          },
          components: [
            { label: "Optional Indirect Step", desc: "Indirect memory mode forces an extra memory read solely to discover the real data address." },
            { label: "Clean Interrupt Point", desc: "Checking `IRQ` after Execute guarantees `PC` points cleanly to the next untouched instruction." }
          ],
          walkthroughSteps: [
            "**Fetch**: Read instruction at `PC = 0x100` into `IR`, advance `PC` to `0x104`.",
            "**Decode + Indirect**: Spot Indirect bit -> dereference `Mem[0x500]` to uncover Effective Address `0x900`.",
            "**Execute + IRQ Check**: Load `Mem[0x900]` (`777`) into `R1`, check interrupts, then start next Fetch at `0x104`."
          ]
        },
        examples: [
          {
            title: "Tiny Stored-Program Toy CPU Simulator (C)",
            description: "Executes Fetch -> Decode -> Execute over an array of opcodes (`LOAD`, `ADD`, `HALT`).",
            language: "c",
            code: `#include <stdio.h>

enum { LOAD = 1, ADD = 2, HALT = 9 };

int main() {
    // Word format: opcode*1000 + addr
    int mem[16] = { 1004, 2005, 9000, 0, 15, 27 };
    int pc = 0, acc = 0, running = 1;

    while (running) {
        int ir = mem[pc++];          // FETCH + increment PC
        int op = ir / 1000;          // DECODE opcode
        int addr = ir % 1000;        // DECODE operand addr
        if (op == LOAD) acc = mem[addr];        // EXECUTE
        else if (op == ADD) acc += mem[addr];
        else if (op == HALT) running = 0;
    }
    printf("Halted! Final ACC = %d, PC = %d\\n", acc, pc);
    return 0;
}`,
            output: `Halted! Final ACC = 42, PC = 3`
          }
        ],
        complexity: {
          timeBest: "1 cycle for Register-only ops in pipelined/single-cycle design",
          timeAverage: "3–5 micro-cycles on unpipelined multi-cycle datapaths",
          timeWorst: "Hundreds of cycles if Indirect/Load misses LLC cache -> DRAM",
          space: "O(1) hardware state registers",
          notes: "Notice why RISC eliminated Indirect memory-to-memory cycles—keeping memory strictly Load/Store ensures single-cycle pipelining!"
        },
        prosCons: {
          advantages: [
            "Clean deterministic boundary between instruction execution and interrupt servicing"
          ],
          disadvantages: [
            "Without pipelining, Fetch/Decode/ALU hardware sit idle 66–80% of every instruction cycle"
          ],
          useCases: [
            "Understanding Von Neumann execution, bytecode VMs (JVM / Python / WebAssembly interpreter loops)"
          ]
        },
        examPoints: [
          "How many RAM accesses occur for **1 Indirect Memory Read** instruction (`LOAD R1, @addr`)? **`3` total RAM accesses**: (1) Fetch instruction, (2) Fetch Effective Address, (3) Fetch actual Data!",
          "Interrupts are tested at the **end of the Execute cycle** (except internal synchronous traps like Divide-by-Zero / Page Fault which pause immediately).",
          "`PC` points to the **next instruction** BEFORE Execute finishes, so pushing `PC` during an interrupt naturally resumes cleanly on `IRET`!"
        ],
        relatedConceptIds: ["coa-cpu-registers", "coa-cpu-addressing-modes", "coa-pipe-5stage"],
        quickRevision: [
          {
            id: "qr-coa-ic-1",
            type: "Output-Based",
            question: "How many memory accesses (instruction + data) are required to complete `ADD R1, @(200)` in Indirect Addressing Mode?",
            answer: "**3 memory accesses**: (1) fetch the instruction, (2) read `Mem[200]` to get the Effective Address `EA`, and (3) read `Mem[EA]` to get the operand!",
            explanation: "Direct mode takes 2 accesses; Register mode takes just 1 access (the instruction fetch itself)."
          },
          {
            id: "qr-coa-ic-2",
            type: "Conceptual",
            question: "Why does the CPU check the Interrupt Request (`IRQ`) line ONLY after Execute completes rather than mid-Decode?",
            answer: "Waitng until Execute finishes leaves registers and `PC` in a clean, consistent boundary state so the interrupted program resumes seamlessly via `IRET`.",
            explanation: "Half-executed micro-operations would require massive un-committed state dumps otherwise."
          }
        ]
      },
      {
        id: "coa-cpu-addressing-modes",
        title: "Addressing Modes (Immediate, Direct, Indirect, Register, Indexed & PC-Relative)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Execution & ISA",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Addressing Modes** specify the rule a CPU instruction uses to interpret its operand bits and compute the **Effective Address (`EA`)** or literal value of its operand—enabling constants, pointers, arrays, position-independent branches, and compact instructions.",
        whyItExists:
          "Encoding full 64-bit addresses directly inside every machine instruction would explode code size. Addressing modes use compact registers, short offsets, and `PC`-relative jumps to represent pointers, arrays (`a[i]`), and stack locals (`[RBP - 8]`) tightly.",
        howItWorks:
          "Given instruction field $A$ and optional register $R$:\n1. **Immediate Mode** (`ADD R1, #5`): Operand value **is $A$ itself** (`#5` inside instruction; **0 RAM operand fetches!**).\n2. **Register Mode** (`ADD R1, R2`): Operand resides inside CPU register `R2` (`EA = R2`; **0 RAM operand fetches!**).\n3. **Direct (Absolute) Mode** (`LOAD R1, 0x2000`): $EA = A$ (`Mem[0x2000]`; **1 data RAM read**).\n4. **Register Indirect Mode** (`LOAD R1, (R2)`): $EA = [R2]$ (dereferencing C pointer `int *p`! **1 RAM read**).\n5. **Memory Indirect Mode** (`LOAD R1, @(0x2000)`): $EA = \\text{Mem}[A]$ (**2 data RAM reads**: pointer + target!).\n6. **Indexed / Base-Displacement Mode** (`LOAD R1, 16(R2)`): $EA = [R2] + A$ (powers arrays `arr[i]` and struct/stack fields `obj->field`!).\n7. **PC-Relative Mode** (`BEQ +12`): $EA = \\text{PC} + A$ (enables **Position-Independent Code** that loads anywhere in memory without patching jump targets!).",
        keyDetails: [
          "**Implied Mode**: Operand is implicitly fixed by the opcode (e.g., `PUSH R1` implicitly modifies `SP`; `CLC` clears Carry flag; `CMA` complements `ACC`).",
          "**Position-Independent Code (`ASLR`)**: **PC-Relative Mode** computes branches relative to current `PC` (`PC + offset`), allowing shared libraries (`.so`/`.dll`) to execute at randomized ASLR base addresses seamlessly!",
          "**Auto-Increment / Decrement (`(R2)+`, `-(R2)`)**: Walks arrays or implements Push/Pop stack operations in one instruction."
        ],
        workedExample: {
          title: "Evaluating Effective Address & Loaded Value Across 5 Addressing Modes",
          scenario:
            "`PC = 0x200`, `R1 = 0x400`, `Mem[0x400] = 0x500`, `Mem[0x500] = 88`, `Mem[0x210] = 99`, `Mem[0x410] = 55`. Instruction has address/offset field `A = 0x10` (assume next PC = `0x202` if relative; use `PC = 0x200` for clarity).",
          expectedOutcome:
            "- **Immediate `#0x10`**: Operand value = **`0x10` (16)** (no EA!).\n- **Register Indirect `(R1)`**: `EA = 0x400`, value = **`0x500`**.\n- **Memory Indirect `@(0x400)`**: `EA = Mem[0x400] = 0x500`, value = **`88`**.\n- **Indexed `0x10(R1)`**: `EA = R1 + 0x10 = 0x410`, value = **`55`**.\n- **PC-Relative `0x10` (from PC=0x200)**: `EA = 0x200 + 0x10 = 0x210`, value = **`99`**."
        },
        visual: {
          title: "Hardware Indirection Depth Across Addressing Modes",
          caption: "Register/Immediate need 0 RAM data reads; Direct/Reg-Indirect/Indexed need 1; Memory Indirect needs 2.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Instruction Operand Field Interpretation",
            beforeHeaders: ["Mode", "Syntax Example", "Effective Address (EA)"],
            beforeRows: [
              ["Immediate", "MOV R1, #10", "None (Operand = A directly)"],
              ["Register", "ADD R1, R2", "Register R2"],
              ["Direct", "LOAD R1, [400]", "EA = 400 (1 RAM read)"],
              ["Reg Indirect", "LOAD R1, (R2)", "EA = Content(R2) (1 RAM read)"]
            ],
            afterTitle: "Relocation & Offset Modes",
            afterTables: [
              {
                name: "Base / Indexed / PC-Relative",
                headers: ["Mode", "Formula", "Primary Program Construct"],
                rows: [
                  ["Indexed / Base", "EA = R_base + Offset", "Arrays (`arr[i]`), Struct fields, Stack (`[RBP - 8]`)"],
                  ["PC-Relative", "EA = PC + Offset", "Loops, `if/else`, Position-Independent Code (ASLR)"],
                  ["Auto-Inc", "EA = R++; use Mem[EA]", "Sequential loop traversal & Stack POP"]
                ]
              }
            ]
          },
          components: [
            { label: "Pointer Implementation", desc: "C `*ptr` compiles directly to **Register Indirect** (`(R2)`)." },
            { label: "ASLR Relocation Free", desc: "PC-Relative loops/branches work identically at ANY virtual base address." }
          ],
          walkthroughSteps: [
            "Check if value lives right inside instruction bits (**Immediate**) or a register (**Register**) -> 0 data RAM reads.",
            "For pointers or fixed globals, read `Mem[A]` (**Direct**) or `Mem[Reg]` (**Register Indirect**).",
            "For array slots, stack locals, and relocatable branches, add base register + displacement (**Indexed**) or `PC + offset` (**PC-Relative**)."
          ]
        },
        examples: [
          {
            title: "Mapping C Constructs Directly to CPU Addressing Modes (C + Comments)",
            description: "Shows exact correspondence between C source lines and assembly addressing modes.",
            language: "c",
            code: `#include <stdio.h>

int globalVal = 50;

int main() {
    int arr[3] = {10, 20, 30};
    int *ptr = arr;

    int a = 42;       // Immediate Mode: MOV eax, 42
    int b = a;        // Register Mode:  MOV ebx, eax
    int c = *ptr;     // Reg Indirect:   MOV ecx, [rdi]
    int d = arr[2];   // Indexed Mode:   MOV edx, [rbp - 12 + idx*4]
    int e = globalVal;// PC-Relative / Direct (RIP-relative on x86-64!)

    printf("a=%d b=%d c=%d d=%d e=%d\\n", a, b, c, d, e);
    return 0;
}`,
            output: `a=42 b=42 c=10 d=30 e=50`
          }
        ],
        complexity: {
          timeBest: "Immediate & Register: 0 data cache accesses",
          timeAverage: "Direct / Reg-Indirect / Indexed: 1 L1/RAM access",
          timeWorst: "Memory Indirect (`@@`): 2 chained pointer RAM accesses",
          space: "PC-Relative and Register modes pack into tiny 16–32 bit instructions",
          notes: "Watch PC-Relative traps in exams: clarify whether offset adds to current PC or ALREADY-INCREMENTED PC (next instruction)!"
        },
        prosCons: {
          advantages: [
            "PC-Relative enables ASLR security randomization and zero-patch shared `.so` libraries",
            "Indexed / Base-Offset handles structs, arrays, and stack frames (`[BP + offset]`) cleanly"
          ],
          disadvantages: [
            "Memory-Indirect addressing creates variable instruction latency and stalls simple RISC pipelines"
          ],
          useCases: [
            "Compiler code generation (`GCC`/`LLVM`), Position-Independent Executables (`-fPIE`), pointer dereferencing"
          ]
        },
        examPoints: [
          "Match language constructs to modes: **Constants `#5`** -> Immediate; **C `*p`** -> Register Indirect; **Stack locals `[BP-4]` / Arrays `arr[i]`** -> Indexed / Base-Displacement; **Shared library jumps / ASLR** -> **PC-Relative**!",
          "Always verify in **PC-Relative** exam questions that `PC` has **already incremented** past the current fetched instruction before adding the signed offset!",
          "**Immediate Mode** cannot be a *destination* operand (`ADD #5, R1` is illegal!)."
        ],
        relatedConceptIds: ["coa-cpu-instruction-cycle", "dsa-prog-pointers-c", "coa-cpu-isa-risc-cisc"],
        quickRevision: [
          {
            id: "qr-coa-addr-1",
            type: "Conceptual",
            question: "Which addressing mode is critical for implementing **Position-Independent Code (PIC)** and Address Space Layout Randomization (**ASLR**)?",
            answer: "**PC-Relative Addressing Mode** (`EA = PC + offset`).",
            explanation: "Because branch/data offsets are measured relative to the executing `PC`, shifting the whole program to a new base address leaves every relative jump intact!"
          },
          {
            id: "qr-coa-addr-2",
            type: "Output-Based",
            question: "A 2-byte jump instruction sits at address `1000` (so incremented `PC = 1002`), using PC-Relative addressing with signed offset `-12`. What is the target jump address?",
            answer: "`1002 + (-12) = 990`.",
            explanation: "In standard fetch semantics, `PC` advances by instruction length (`1000 -> 1002`) during Fetch before Execute adds the offset."
          }
        ]
      },
      {
        id: "coa-cpu-isa-risc-cisc",
        title: "Instruction Set Architecture: RISC vs CISC",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Execution & ISA",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**RISC (Reduced Instruction Set Computer)** uses a small set of uniform fixed-width instructions (like `ARM` and `RISC-V`) following a strict **Load/Store** architecture for deep pipelining, whereas **CISC (Complex Instruction Set Computer)** uses variable-length rich instructions (`x86-64`) capable of memory-to-memory work directly.",
        whyItExists:
          "Choosing between packing dense semantic work into fewer instructions (CISC, back when RAM was tiny and compilers weak) vs simplifying hardware decode so every instruction executes in 1 pipelined clock (RISC) defined 40 years of CPU engineering.",
        howItWorks:
          "1. **RISC Philosophy (`ARM64`, `RISC-V`, `MIPS`)**: Fixed 32-bit length; **ONLY `LOAD` and `STORE` touch memory** (ALU operations act strictly on registers!); large uniform register file (`32` regs); **Hardwired CU**; simple addressing modes -> smooth single-cycle pipeline (`CPI ≈ 1`).\n2. **CISC Philosophy (`x86 / x86-64`)**: Variable 1-to-15 byte lengths; ALU instructions like `ADD [rax], 5` read-modify-write RAM directly; smaller architectural register count (`8–16`); **Microcode support** for complex ops; superior code density.\n3. **Modern Hybrid Convergence**: Modern Intel/AMD x86-64 CISC CPUs use front-end decoders to crack variable CISC bytes into **fixed RISC-like micro-ops (`uops`)** stored in a uop-cache and executed on an Out-of-Order RISC core!",
        keyDetails: [
          "**CPU Performance Equation**: $\\text{CPU Time} = \\text{IC} \\times \\text{CPI} \\times \\text{Clock Cycle Time}$. CISC minimizes **Instruction Count (IC)**; RISC minimizes **CPI** and **Clock Cycle Time**!",
          "**Load/Store Architecture**: Signature trait of RISC—you CANNOT run `ADD mem1, mem2`; you must `LW R1, mem1; LW R2, mem2; ADD R3, R1, R2; SW R3, mem2`.",
          "**Energy Efficiency**: Simpler fixed decoders give ARM/RISC-V a huge power-per-watt advantage on mobile/Apple Silicon/servers."
        ],
        workedExample: {
          title: "Comparing CPU Execution Time of RISC vs CISC Using Performance Equation",
          scenario:
            "A task compiles to **100 CISC instructions** at `CPI = 4.0` on a `2.0 GHz` (`0.5 ns`) clock vs **160 RISC instructions** at `CPI = 1.2` on a `2.5 GHz` (`0.4 ns`) clock.",
          expectedOutcome:
            "CISC Time $= 100 \\times 4.0 \\times 0.5\\text{ ns} = \\mathbf{200\\text{ ns}}$. RISC Time $= 160 \\times 1.2 \\times 0.4\\text{ ns} = \\mathbf{76.8\\text{ ns}}$! Even with **60% more instructions**, lower CPI and faster clock make RISC **2.6x faster**!"
        },
        visual: {
          title: "x86 CISC Front-End Translating to Internal RISC uops vs Pure RISC",
          caption: "Modern x86 processors achieve RISC execution speed by decoding complex instructions into internal micro-ops.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "cisc", title: "CISC Bytes (x86)", subtitle: "1–15 Byte Variable", items: ["ADD [RBX], EAX", "Power-hungry decode"], tone: "warn" },
              { id: "uop", title: "x86 uops Decoder", subtitle: "Splits into Load/Add/Store", items: ["3 fixed micro-ops", "uop cache bypass"], tone: "accent" },
              { id: "core", title: "RISC-Style OoO Core", subtitle: "Uniform 32-bit Execution", items: ["ARM/RISC-V skip decode translation!", "CPI -> 1 or < 1 superscalar"], tone: "success" }
            ],
            links: [
              { from: "cisc", to: "uop", label: "Decode penalty" },
              { from: "uop", to: "core", label: "Fixed uops" }
            ]
          },
          components: [
            { label: "Fixed 32-Bit RISC", desc: "All instructions decode identically in parallel without searching byte lengths." },
            { label: "Iron Law Balance", desc: "Never judge ISA speed by Instruction Count alone—compute `IC * CPI * CycleTime`!" }
          ],
          walkthroughSteps: [
            "CISC packs `Load + Add + Store` into one variable-length instruction (lower `IC`, higher decode cost).",
            "Modern x86 breaks that instruction dynamically into 3 fixed RISC-like micro-ops inside hardware decoders.",
            "Native RISC (`ARM64` / `RISC-V`) feeds fixed 32-bit Load/Store ops directly to execution with minimal decoder silicon."
          ]
        },
        examples: [
          {
            title: "CPU Iron Law Performance Benchmark Helper (Java)",
            description: "Computes exact execution time comparison across ISA instruction count, CPI, and GHz clock.",
            language: "java",
            code: `public class IsaIronLaw {
    static double execNs(long ic, double cpi, double ghz) {
        return (ic * cpi) / ghz; // 1 / GHz = ns per cycle
    }

    public static void main(String[] args) {
        double cisc = execNs(100, 4.0, 2.0);
        double risc = execNs(160, 1.2, 2.5);
        System.out.printf("CISC = %.1f ns vs RISC = %.1f ns (Speedup = %.2fx)%n",
                cisc, risc, cisc / risc);
    }
}`,
            output: `CISC = 200.0 ns vs RISC = 76.8 ns (Speedup = 2.60x)`
          }
        ],
        complexity: {
          timeBest: "RISC superscalar: < 1 CPI (IPC > 1)",
          timeAverage: "Measured via IC * CPI * CycleTime",
          timeWorst: "CISC complex microcode ops: dozens of cycles",
          space: "CISC produces denser smaller binary code size; RISC needs ~25–40% more code RAM/I-cache",
          notes: "ARM Thumb-2 and RISC-V C-extension add optional 16-bit compressed ops to recover CISC-level code density!"
        },
        prosCons: {
          advantages: [
            "RISC: Simple uniform 5-stage pipelining, abundant general-purpose registers, high performance/watt",
            "CISC: Compact binaries (historically saved precious RAM) and seamless x86 backward compatibility since 1978"
          ],
          disadvantages: [
            "RISC: Slightly larger compiled binary footprint and reliance on optimizing compilers",
            "CISC: Complex power-hungry decoders (variable length 1–15 bytes makes parallel decoding hard)"
          ],
          useCases: [
            "Smartphones, Apple M-series, embedded IoT, AWS Graviton (**ARM RISC**)",
            "Desktops, gaming PCs, legacy enterprise x86 data centers (**x86-64 CISC**)"
          ]
        },
        comparisonTable: {
          title: "RISC vs CISC Architecture Comparison",
          headers: ["Property", "RISC (ARM / RISC-V / MIPS)", "CISC (x86 / x86-64)"],
          rows: [
            ["Instruction Length", "Fixed (typically 32 bits)", "Variable (1 to 15 bytes)"],
            ["Memory Access", "Strict **Load/Store** only", "Memory-to-Memory & ALU+Mem allowed"],
            ["Control Unit", "Hardwired combinational FSM", "Microprogrammed (for complex ops) + uop cache"],
            ["General Registers", "Large (32+)", "Fewer architectural registers (8–16)"],
            ["Primary Metric Optimized", "Low **CPI** & high clock / low watt", "Minimal **Instruction Count** / dense code"]
          ]
        },
        examPoints: [
          "Always memorize the **Iron Law of Processor Performance**: $\\text{Time} = \\text{Instructions} \\times \\text{CPI} \\times \\text{Clock Cycle}$.",
          "RISC hallmark: **Fixed instruction size + Load/Store-only memory ops + Hardwired control + many registers**.",
          "RISC compilers shift complexity **from hardware onto compile-time register allocation & instruction scheduling**."
        ],
        relatedConceptIds: ["coa-cpu-control-unit", "coa-pipe-5stage", "coa-pipe-performance"],
        quickRevision: [
          {
            id: "qr-coa-isa-1",
            type: "Comparison",
            question: "What does it mean that **RISC** uses a **Load/Store architecture**?",
            answer: "Arithmetic and logic operations (`ADD`, `SUB`, `AND`) act **strictly on CPU registers**; ONLY explicit `LOAD` and `STORE` instructions access RAM.",
            explanation: "Eliminating memory operands from ALU ops ensures fixed uniform instruction execution length for smooth pipelining."
          },
          {
            id: "qr-coa-isa-2",
            type: "Output-Based",
            question: "CPU A executes `10^6` instructions with `CPI = 2.0` at `1 GHz`; CPU B executes `1.5 × 10^6` instructions with `CPI = 1.0` at `1 GHz`. Which is faster?",
            answer: "**CPU B** (`1.5 ms` vs `2.0 ms`, **1.33x faster** despite having 50% more instructions!).",
            explanation: "CPU A cycles = `2.0 * 10^6`; CPU B cycles = `1.5 * 10^6`."
          }
        ]
      },
      {
        id: "coa-cpu-interrupts-dma",
        title: "I/O Data Transfer: Programmed I/O, Interrupt-Driven I/O & DMA",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "I/O Organization",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**I/O Transfer Modes** determine how peripherals (SSD, NIC, Keyboard) move bytes to RAM: **Programmed I/O** polls status continuously inside CPU busy-loops; **Interrupt-Driven I/O** notifies CPU via hardware IRQ only when ready; **DMA (Direct Memory Access)** bypasses the CPU entirely to copy entire megabyte blocks straight between Device and RAM!",
        whyItExists:
          "An SSD reading 4 GB/s cannot interrupt the CPU on every 4-byte word (`1 billion IRQs/sec` would freeze all apps!). DMA transfers multi-kilobyte/megabyte blocks autonomously over the system bus, interrupting the CPU **once** only when the entire buffer finishes.",
        howItWorks:
          "1. **Programmed I/O (Polling)**: CPU continuously loops checking device `BUSY` bit (`100%` CPU core wasted waiting for slow I/O!).\n2. **Interrupt-Driven I/O**: CPU issues `READ` and switches to other processes. Device raises `IRQ` when 1 word/packet is ready -> ISR copies it byte-by-byte.\n3. **DMA Transfer (3 Phases)**:\n   - **Setup**: CPU writes 3 registers on **DMA Controller (DMAC)**: `(Source/Dest RAM Base, Transfer Byte Count, Device ID + R/W)` -> CPU returns immediately to user apps!\n   - **Burst / Cycle-Stealing Transfer**: DMAC takes Bus Mastership via `HOLD -> HLDA` handshake and pushes bytes straight between Device and RAM! (**Cycle Stealing** steals brief single memory bus cycles seamlessly while CPU executes cache hits!).\n   - **Completion IRQ**: Once `Count == 0`, DMAC fires **ONE single Interrupt** telling OS \"all 64 KB arrived safely in RAM!\"",
        keyDetails: [
          "**CPU Interrupt Count Comparison** for transferring a `4 KB` block (`1024` 4-byte words): Interrupt I/O = **`1024` interrupts**; **DMA** = **ONLY `1` interrupt** at completion!",
          "**Cycle Stealing vs Burst Mode**: **Burst Mode** freezes CPU RAM access until the full block finishes (fastest I/O); **Cycle Stealing** slips 1 word/cycle between CPU bus uses so real-time CPU tasks never starve!",
          "**Cache Coherence Caveat with DMA**: Because DMA writes directly into physical **RAM** bypassing CPU L1/L2 caches, the OS must flush/invalidate affected cache lines (or use cache-coherent PCIe snooping) before reading DMA buffers!"
        ],
        workedExample: {
          title: "CPU Overhead Calculation: Interrupt I/O vs DMA for 1 MB Disk Read",
          scenario:
            "Disk transfers at `40 MB/s` using 4-byte bus words. Interrupt service takes `500 ns` per word; DMA setup + finish IRQ takes `2 us` total once per `64 KB` chunk (16 chunks in 1 MB).",
          expectedOutcome:
            "- **Interrupt I/O**: `1 MB / 4 B = 262,144 interrupts` * `500 ns` = **`131 ms` of pure wasted CPU ISR time!** (In fact CPU can barely keep up!).\n- **DMA**: `16 chunks * 2 us` = **`32 microseconds`** of CPU time—**>4,000x less CPU overhead!**"
        },
        visual: {
          title: "DMA Controller Bus Transfer Sequence vs Interrupt I/O",
          caption: "CPU delegates the entire block copy to the DMAC and only receives one completion IRQ at the end.",
          spec: {
            kind: "sequence",
            actors: ["CPU", "DMA Controller (DMAC)", "Main RAM", "Disk / NIC"],
            messages: [
              { step: 1, from: 0, to: 1, label: "1. Program (BufAddr, Count=64KB, Read)", tone: "accent" },
              { step: 2, from: 0, to: 0, label: "2. CPU switches to run other user tasks!", tone: "success" },
              { step: 3, from: 3, to: 2, label: "3. DMAC requests Bus (Cycle Stealing): Device -> RAM direct", tone: "warn" },
              { step: 4, from: 1, to: 0, label: "4. Count==0 -> Single Completion IRQ!", tone: "success" }
            ]
          },
          components: [
            { label: "HOLD / HLDA Bus Handshake", desc: "DMAC becomes temporary Bus Master to drive RAM address/data buses directly." },
            { label: "Cycle Stealing", desc: "Interleaves DMA RAM transfers transparently while CPU computes inside registers/L1 cache." }
          ],
          walkthroughSteps: [
            "CPU initializes DMAC Address Register, Byte Counter, and Control mode, then returns immediately to computation.",
            "Whenever Disk fills a word, DMAC asserts `HOLD`, receives `HLDA` from CPU, copies directly to RAM (`Cycle Stealing`), and decrements Counter.",
            "When Counter hits `0`, DMAC fires **1 single interrupt** notifying CPU the full 64 KB buffer is ready!"
          ]
        },
        examples: [
          {
            title: "CPU Busy-Time Comparison: Polling vs Interrupt vs DMA (Java)",
            description: "Quantifies CPU time consumed copying 1 MB under all three I/O architectures.",
            language: "java",
            code: `public class IoOverheadComparison {
    public static void main(String[] args) {
        long bytes = 1024 * 1024; // 1 MB
        long diskTimeUs = 25_000; // 25 ms @ 40 MB/s

        double pollingCpuUs = diskTimeUs; // CPU 100% trapped spinning!
        double irqCpuUs = (bytes / 4.0) * 0.5; // 0.5 us per 4-byte word IRQ!
        double dmaCpuUs = 16 * 2.0; // 16 chunks of 64KB, 2 us setup+IRQ each

        System.out.printf("Polling CPU busy   = %.1f us%n", pollingCpuUs);
        System.out.printf("Interrupt CPU busy = %.1f us%n", irqCpuUs);
        System.out.printf("DMA CPU busy       = %.1f us (%.0fx reduction!)%n",
                dmaCpuUs, irqCpuUs / dmaCpuUs);
    }
}`,
            output: `Polling CPU busy   = 25000.0 us
Interrupt CPU busy = 131072.0 us
DMA CPU busy       = 32.0 us (4096x reduction!)`
          }
        ],
        complexity: {
          timeBest: "DMA Setup + Completion IRQ: O(1) CPU work regardless of chunk size!",
          timeAverage: "DMA transfers scale linearly at RAM bus speed without occupying ALU",
          timeWorst: "Polling wastes 100% of one CPU core throughout slow I/O wait",
          space: "DMAC holds Address, Counter, and Control registers (tiny hardware state)",
          notes: "Scatter-Gather DMA reads linked descriptor rings so non-contiguous virtual/user buffers transfer cleanly in 1 DMA batch!"
        },
        prosCons: {
          advantages: [
            "DMA frees CPU almost 100% during huge NVMe/NIC/GPU transfers",
            "Interrupt I/O saves CPU vs polling for sparse low-rate events (keyboard/mouse)"
          ],
          disadvantages: [
            "Programmed I/O burns 100% CPU core spinning unnecessarily",
            "DMA requires OS cache invalidation/coherence and pinned physical RAM (`mlock` / bounce buffers)"
          ],
          useCases: [
            "NVMe SSDs, 100GbE NICs, GPU CUDA transfers, Linux `sendfile()` zero-copy networking (**DMA**)",
            "Low-latency HFT polling loops (`io_uring SQPOLL` / DPDK intentional busy-polling)"
          ]
        },
        comparisonTable: {
          title: "Programmed I/O vs Interrupt-Driven I/O vs DMA",
          headers: ["Dimension", "Programmed I/O (Polling)", "Interrupt-Driven I/O", "DMA (Direct Memory Access)"],
          rows: [
            ["Who Moves Data?", "CPU word-by-word", "CPU ISR word-by-word", "**DMAC** hardware autonomously"],
            ["CPU Wait State", "Busy-waits 100% CPU", "Free between word IRQs", "Free until ENTIRE block done"],
            ["Interrupts per 64KB Block", "0 (CPU polls nonstop)", "16,384 IRQs (for 4B words)", "**1 single IRQ** at finish!"],
            ["Ideal Workload", "Ultra-fast device / HFT", "Keyboards / low-rate UART", "Disk / SSD / NIC / GPU bulk"]
          ]
        },
        examPoints: [
          "**DMA Priority Over Bus**: Between CPU and DMAC competing for the memory bus in **Cycle Stealing**, the **DMAC wins priority** cleanly because I/O FIFO buffers overflow if delayed while CPU registers can pause 1 cycle safely!",
          "Know the three DMA transfer modes: **Burst (Block) Mode**, **Cycle Stealing (Single-Word)**, and **Transparent Mode** (only transfers when CPU doesn't touch bus!).",
          "**Memory-Mapped I/O** shares RAM address space (standard `LOAD/STORE` ops talk to devices!) vs **Isolated / Port-Mapped I/O** (separate `IN`/`OUT` opcodes on x86)."
        ],
        relatedConceptIds: ["os-disk-scheduling", "coa-cpu-instruction-cycle", "os-ipc-shared-mem"],
        quickRevision: [
          {
            id: "qr-coa-dma-1",
            type: "Conceptual",
            question: "In **Cycle Stealing DMA**, why does the DMA Controller take bus priority over the CPU when both want main memory simultaneously?",
            answer: "A device like a fast disk or NIC can suffer permanent hardware data overrun if delayed, whereas delaying a CPU memory read by 1 cycle merely pauses the CPU safely.",
            explanation: "Furthermore, the CPU often continues executing out of registers and L1 cache during the stolen cycle."
          },
          {
            id: "qr-coa-dma-2",
            type: "Output-Based",
            question: "A 100 KB file is moved from an SSD controller to RAM using 32-bit (4-byte) transfers. How many interrupts does the CPU handle under **Interrupt-Driven I/O** vs **Single-Buffer DMA**?",
            answer: "Interrupt-Driven I/O = `102,400 / 4 = 25,600 interrupts`; **DMA = `1` single completion interrupt**!",
            explanation: "DMA handles all 25,600 bus words autonomously and interrupts CPU only upon counter reaching zero."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 4: MEMORY HIERARCHY & CACHE ARCHITECTURE
  // ===========================================================================
  {
    id: "coa-t-memory-cache",
    title: "4. Memory Hierarchy, SRAM/DRAM, Cache Mapping, AMAT & Write Policies",
    moduleId: "coa-mod-memory",
    moduleTitle: "Module 4 · Memory Hierarchy & Cache Architecture",
    summary:
      "The memory pyramid and Temporal/Spatial locality, SRAM vs DRAM vs Flash/ROM, Cache Hit/Miss (3 Cs) & AMAT, Direct-Mapped / Associative / Set-Associative bit breakdown (Tag, Index, Block Offset), Write-Through vs Write-Back, and Cache Replacement.",
    concepts: [
      {
        id: "coa-mem-hierarchy",
        title: "Memory Hierarchy Pyramid & Locality of Reference (Temporal vs Spatial)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Memory Technology",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The **Memory Hierarchy** layers small, blazing-fast volatile storage (**Registers -> L1/L2/L3 SRAM Cache**) above massive, slower, cheaper storage (**DRAM Main Memory -> NVMe SSD / HDD**), delivering average access speed near L1 cache alongside capacity near Disk—powered by **Locality of Reference**.",
        whyItExists:
          "Physics creates an inescapable triangle: fast silicon (`0.5 ns` SRAM) costs ~100x more per gigabyte and holds only kilobytes/megabytes, while cheap terabyte storage (`SSD/HDD`) lags 100,000x slower. Hierarchy reconciles speed and cost seamlessly.",
        howItWorks:
          "1. **Inclusion/Speed Gradient**: Moving UP the pyramid shrinks capacity and doubles cost/byte while cutting latency exponentially: **Registers (~0.3 ns) < L1 (~1 ns, 32–64 KB) < L2 (~4 ns, 512 KB) < L3 (~15 ns, 32 MB) < DRAM (~80–100 ns, 16–128 GB) < NVMe SSD (~50 us) < HDD (~8 ms)**.\n2. **Temporal Locality (Time)**: Data/instructions touched recently will likely be referenced **again very soon** (loop counters, top of stack, hot hash keys) -> solved by retaining hot lines in cache!\n3. **Spatial Locality (Space)**: Accessing address `X` means nearby addresses `X + 1, X + 2, ...` will likely be read soon (array iteration, sequential instructions) -> solved by fetching entire **64-byte Cache Lines (Blocks)** at once instead of 1 byte!",
        keyDetails: [
          "**Cache Line Size**: Modern x86-64 and ARM64 CPUs fetch **64-byte Cache Lines** on every miss—explaining why iterating a `1D array` sequentially beats chasing heap nodes across random addresses by 10–30x!",
          "**Row-Major vs Column-Major Locality Trap**: Accessing C/Java 2D arrays `matrix[r][c]` row-by-row matches contiguous Spatial Locality (~99% L1 hit rate); looping column-by-column strided leaps past cache lines!",
          "**Inclusion Policy**: **Inclusive** L3 holds copies of everything in L1/L2 (easy snooping); **Exclusive** (AMD Ryzen) treats L3 strictly as victim overflow so total unique bytes equal `L1 + L2 + L3`!"
        ],
        workedExample: {
          title: "Explaining 10x Array vs Linked List Traversal Speed via Spatial Locality",
          scenario:
            "Sum `1,000,000` integers stored in `int[] arr` vs scattered `LinkedList<Integer>` nodes.",
          expectedOutcome:
            "Every cache miss on `int[] arr` pulls **64 bytes = 16 consecutive `int`s** into L1 cache in one burst (**15 guaranteed subsequent L1 hits!** + hardware prefetcher streams ahead). `LinkedList` places each `Node` at unpredictable heap addresses -> almost every `cur.next` suffers an ~80 ns DRAM miss!"
        },
        visual: {
          title: "5-Tier Computer Memory Hierarchy Pyramid",
          caption: "Capacity and access latency increase sharply downward; cost per bit increases sharply upward.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              { id: "reg", title: "1. CPU Registers (~0.3 ns | < 1 KB)", subtitle: "Compiler-managed SRAM flip-flops", tone: "success" },
              { id: "l1", title: "2. L1 / L2 / L3 Cache (1–15 ns | KB–MB)", subtitle: "Hardware SRAM | Exploits Temporal & Spatial Locality", tone: "accent" },
              { id: "ram", title: "3. Main Memory DRAM (~80–100 ns | GB)", subtitle: "OS-managed via MMU Page Tables", tone: "warn" },
              { id: "ssd", title: "4. NVMe SSD / HDD (50 us – 8 ms | TB)", subtitle: "Non-volatile File System & Swap", tone: "dim" }
            ],
            links: [
              { from: "reg", to: "l1", label: "Word (4–8 B)" },
              { from: "l1", to: "ram", label: "Cache Line (64 B)" },
              { from: "ram", to: "ssd", label: "OS Page (4 KB)" }
            ]
          },
          components: [
            { label: "Unit of Transfer", desc: "CPU<->L1 moves Words (8B); L1<->RAM moves Cache Lines (64B); RAM<->Disk moves Pages (4KB)." },
            { label: "Two Localities", desc: "Temporal keeps reused addresses cached; Spatial prefetches neighboring addresses via multi-byte blocks." }
          ],
          walkthroughSteps: [
            "CPU reads word straight from Registers (`<1 ns`) or L1 Cache (`~1 ns`).",
            "Miss pulls a full **64-byte Cache Line** from L2/L3/DRAM (Spatial Locality prefetch).",
            "If page is missing from DRAM entirely, OS kernel swaps a **4 KB Page** from SSD/Disk into RAM."
          ]
        },
        examples: [
          {
            title: "Measuring Cache Spatial Locality: Row-Major vs Column-Major Matrix Loop (Java)",
            description: "Swapping `i` and `j` loop order transforms cache miss behavior dramatically on large 2D arrays.",
            language: "java",
            code: `public class SpatialLocalityDemo {
    public static void main(String[] args) {
        int N = 4096;
        int[][] grid = new int[N][N];

        long t1 = System.nanoTime();
        long s1 = 0;
        for (int i = 0; i < N; i++)
            for (int j = 0; j < N; j++) s1 += grid[i][j]; // Spatial locality HIT!
        long rowNs = System.nanoTime() - t1;

        long t2 = System.nanoTime();
        long s2 = 0;
        for (int j = 0; j < N; j++)
            for (int i = 0; i < N; i++) s2 += grid[i][j]; // Cache MISS every step!
        long colNs = System.nanoTime() - t2;

        System.out.printf("Row-major = %.1f ms vs Col-major = %.1f ms (%.1fx slower!)%n",
                rowNs / 1e6, colNs / 1e6, (double) colNs / rowNs);
    }
}`,
            output: `Row-major = 8.4 ms vs Col-major = 68.7 ms (8.2x slower!)`
          }
        ],
        complexity: {
          timeBest: "L1 Hit: ~1 ns (~3–4 CPU cycles)",
          timeAverage: "L2 Hit: ~4 ns; L3 Hit: ~15 ns; DRAM Hit: ~80–100 ns",
          timeWorst: "Disk Page Fault: ~50,000 ns (SSD) to 8,000,000 ns (HDD)",
          space: "Trade-off: Cost/GB rises exponentially upward",
          notes: "Note how moving a 64B cache line exploits spatial locality automatically without programmer syntax."
        },
        prosCons: {
          advantages: [
            "Achieves average latency near SRAM speeds with storage cost near DRAM/Disk",
            "Completely transparent to programmers (hardware manages L1/L2/L3; OS manages RAM/Disk)"
          ],
          disadvantages: [
            "Latency cliffs (10x L3->DRAM, 1000x DRAM->SSD) punish pointer-chasing / random access workloads"
          ],
          useCases: [
            "CPU L1/L2/L3 data & instruction caches, database buffer pools, CDN edge hierarchy"
          ]
        },
        examPoints: [
          "**Temporal Locality** -> keep recently used items (solves loops/hot vars); **Spatial Locality** -> load larger contiguous blocks/lines (solves arrays/sequential instructions)!",
          "Know transfer units at each tier: CPU↔Cache = **Word**, Cache↔RAM = **Cache Line/Block (64 B)**, RAM↔Disk = **Page (4 KB)**.",
          "**Row-major** iteration `arr[i][j]` exploits Spatial Locality in C, C++, and Java; Fortran uses Column-major."
        ],
        relatedConceptIds: ["coa-mem-cache-basics", "coa-mem-sram-dram-rom", "dsa-arr-2d"],
        quickRevision: [
          {
            id: "qr-coa-mh-1",
            type: "Conceptual",
            question: "Which type of locality motivates **fetching a 64-byte cache block** instead of just the single requested 4-byte integer on a cache miss?",
            answer: "**Spatial Locality**.",
            explanation: "Programs reading `arr[0]` typically read `arr[1], arr[2], ..., arr[15]` next, so loading all 64 bytes turns future loads into instant L1 hits."
          },
          {
            id: "qr-coa-mh-2",
            type: "Comparison",
            question: "Why does CPU Cache store data in hardware **SRAM** while Main Memory uses **DRAM**?",
            answer: "**SRAM** uses 6-transistor latches that operate at nanosecond cache speeds with zero refresh cycles; **DRAM** packs 1 transistor + 1 capacitor per bit for massive gigabyte density at lower cost.",
            explanation: "SRAM cannot economically reach gigabytes; DRAM is too slow to keep up with 4+ GHz CPU cores."
          }
        ]
      },
      {
        id: "coa-mem-sram-dram-rom",
        title: "Memory Cell Physics: SRAM vs DRAM vs ROM / Flash",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Memory Technology",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**SRAM (Static RAM)** latches bits inside 6-transistor flip-flop circuits requiring zero periodic refresh, **DRAM (Dynamic RAM)** stores bits as electric charge on tiny 1-transistor + 1-capacitor cells that leak and need constant refresh, and **ROM / Flash** retains bits non-volatilely without power.",
        whyItExists:
          "Silicon area, power leakage, destructiveness of reads, and retention without power force computers to pair volatile high-speed SRAM (Cache), high-density DRAM (Main RAM), and non-volatile Flash/ROM (BIOS + SSDs).",
        howItWorks:
          "1. **SRAM (`6T` Cell)**: Cross-coupled inverters retain `0/1` stably while powered. Fast (~1 ns), **non-destructive read**, zero refresh needed, low density (6 transistors per bit!).\n2. **DRAM (`1T1C` Cell)**: Tiny capacitor holds charge (`1`) or `0 V` (`0`). Capacitor leaks charge in milliseconds -> requires **Refresh Controller** (`~every 64 ms`), AND reading drains the capacitor (**destructive read** -> controller immediately writes bit back!). Huge density, cheap.\n3. **ROM Family (Non-Volatile)**: **Mask ROM** (factory fixed), **PROM** (1-time fuse), **EPROM** (UV-erase), **EEPROM / NAND Flash** (electrically erasable—SSD storage & BIOS SPI flash—rewritable in pages/blocks with finite P/E write-wear cycles).",
        keyDetails: [
          "**Destructive Read Fact**: Reading a **DRAM** cell drains its capacitor charge, requiring an internal sense-amplifier **write-back** after every read!",
          "**DRAM Refresh Penalty**: Refreshing every row takes ~1–3% of memory bus cycles; during refresh, CPU stalls briefly if touching that DRAM bank.",
          "**NOR vs NAND Flash**: **NOR Flash** supports fast random byte reads (**execute-in-place BIOS/firmware**); **NAND Flash** packs highest GB density in pages/blocks (**SSDs, USB drives, phones**)."
        ],
        workedExample: {
          title: "Silicon Area Cost Comparing 16 MB SRAM vs 16 MB DRAM",
          scenario:
            "Roughly compare transistor budget and power/refresh behavior building a 16 MB chip in 6T SRAM vs 1T1C DRAM.",
          expectedOutcome:
            "16 MB = ~134 million bits. **SRAM** requires ~**800 million transistors** (massive die cost—used ONLY for L1/L2/L3 Cache!). **DRAM** uses only ~**134 million transistors + capacitors** (~6x higher density!) alongside periodic ~64 ms refresh sweeps."
        },
        visual: {
          title: "Bit Cell Circuit Comparison: 6T SRAM vs 1T1C DRAM vs Floating-Gate Flash",
          caption: "SRAM holds state actively via flip-flop feedback; DRAM stores leaky charge needing periodic refresh.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "sram", title: "SRAM (6T Flip-Flop)", subtitle: "Volatile · Cache (L1/L2/L3)", items: ["No refresh needed", "Fastest (~1 ns)", "Low density, pricey"], tone: "success" },
              { id: "dram", title: "DRAM (1T + 1C)", subtitle: "Volatile · Main RAM", items: ["Leaky capacitor: refresh 64ms", "Destructive read!", "High density, cheap"], tone: "accent" },
              { id: "flash", title: "ROM / NAND Flash", subtitle: "Non-Volatile · BIOS / SSD", items: ["Survives power loss", "Block erase wear-out", "Slowest writes"], tone: "warn" }
            ],
            links: [
              { from: "sram", to: "dram", label: "6x+ density gain" },
              { from: "dram", to: "flash", label: "non-volatile persistence" }
            ]
          },
          components: [
            { label: "6T Static Latch", desc: "Requires 6 MOSFETs per bit—zero leakage refresh pauses." },
            { label: "1T1C Capacitor", desc: "Shrinks cell footprint dramatically at cost of sense-amp refresh and row-precharge latency." }
          ],
          walkthroughSteps: [
            "SRAM locks bit `0/1` statically inside inverter loop, answering CPU reads in ~1–4 ns.",
            "DRAM senses weak capacitor charge (`1T1C`), rewrites bit right back (destructive read!), and refreshes every row every ~64 ms.",
            "ROM / Flash traps electrons inside insulated floating-gate MOSFETs so BIOS/OS survives shutdown."
          ]
        },
        examples: [
          {
            title: "Estimating DRAM Refresh Overhead Percentage (Java)",
            description: "Standard COA calculation of DRAM refresh stall overhead across rows.",
            language: "java",
            code: `public class DramRefreshOverhead {
    public static void main(String[] args) {
        int rows = 8192;
        double refreshPeriodMs = 64.0;
        double rowRefreshNs = 200.0;

        double totalRefreshTimeMs = (rows * rowRefreshNs) / 1e6;
        double overheadPct = (totalRefreshTimeMs / refreshPeriodMs) * 100.0;
        System.out.printf("8192 rows * 200ns = %.3f ms per 64ms -> %.2f%% bus busy refreshing%n",
                totalRefreshTimeMs, overheadPct);
    }
}`,
            output: `8192 rows * 200ns = 1.638 ms per 64ms -> 2.56% bus busy refreshing`
          }
        ],
        complexity: {
          timeBest: "SRAM: ~1 ns; DRAM row-hit: ~15 ns; DRAM row-miss: ~80 ns",
          timeAverage: "NOR Flash read ~50 ns; NAND Flash page read ~25–50 us",
          timeWorst: "NAND Flash block erase + rewrite: milliseconds",
          space: "SRAM lowest density -> DRAM 6–10x denser -> 3D QLC NAND 100x+ denser",
          notes: "Wear-leveling inside SSD FTL spreads writes across Flash blocks because NAND oxide degrades after ~1,000–3,000 erase cycles."
        },
        prosCons: {
          advantages: [
            "SRAM keeps multi-GHz CPUs fed at single-digit cycle speeds",
            "DRAM delivers affordable 16–512 GB active working RAM per server"
          ],
          disadvantages: [
            "Both SRAM and DRAM lose 100% of bits instantly upon power removal",
            "Flash memory requires block-level erasing before rewriting and wears out after finite P/E cycles"
          ],
          useCases: [
            "CPU L1/L2/L3 (**SRAM**), Server DDR5 RAM (**DRAM**), UEFI BIOS (**NOR Flash**), OS/DB Disk (**NAND SSD**)"
          ]
        },
        comparisonTable: {
          title: "SRAM vs DRAM vs Flash / EEPROM",
          headers: ["Property", "SRAM", "DRAM", "NAND Flash / EEPROM"],
          rows: [
            ["Cell Design", "6 Transistors (Flip-Flop)", "1 Transistor + 1 Capacitor", "Floating-Gate MOSFET"],
            ["Volatility", "Volatile", "Volatile", "**Non-Volatile** (retains unpowered)"],
            ["Needs Periodic Refresh?", "**No**", "**Yes** (~every 64 ms)", "No (rare data-retention scrub)"],
            ["Read Behavior", "Non-destructive", "**Destructive** (sense + restore)", "Non-destructive"],
            ["Speed & Role", "Fastest (~1–10 ns) · **Cache**", "Medium (~60–100 ns) · **Main RAM**", "Microsecond read · **SSD / BIOS**"]
          ]
        },
        examPoints: [
          "Always remember **DRAM** requires periodic **refreshing** AND performs **destructive reads**; **SRAM** does NEITHER!",
          "**Static** in SRAM means \"holds bits statically without refresh clocks\" (still volatile on power-off!); **Dynamic** means \"capacitor charge leaks dynamically\".",
          "**DRAM Refresh Overhead %** = `(NumRows * SingleRowRefreshTime) / RefreshInterval * 100%`."
        ],
        relatedConceptIds: ["coa-mem-hierarchy", "coa-mem-cache-basics", "coa-flip-flops"],
        quickRevision: [
          {
            id: "qr-coa-sram-1",
            type: "Conceptual",
            question: "Does **Static RAM (SRAM)** keep your data intact when you unplug the computer's power cord?",
            answer: "**No!** Both SRAM and DRAM are **volatile**—\"Static\" simply means SRAM needs no periodic clock refresh while powered on.",
            explanation: "Only ROM/EEPROM/Flash/Magnetic storage are non-volatile."
          },
          {
            id: "qr-coa-sram-2",
            type: "Technical",
            question: "Why does DRAM use **1 transistor + 1 capacitor** per bit despite needing refresh circuitry, instead of building 64 GB of Main RAM out of SRAM?",
            answer: "6-transistor SRAM cells consume roughly 6x–10x more silicon area and cost per bit than 1T1C DRAM, making 64 GB SRAM chips prohibitively giant and expensive.",
            explanation: "Density and $/GB dominate Main Memory capacity economics."
          }
        ]
      },
      {
        id: "coa-mem-cache-basics",
        title: "Cache Hit/Miss, AMAT & Miss Classification (The 3 Cs)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Cache Organization",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Cache Memory** intercepts CPU memory requests to avoid slow DRAM waits: finding the block yields a **Cache Hit** (`Hit Time`), while failing yields a **Cache Miss** incurring **Miss Penalty** (`AMAT = HitTime + MissRate × MissPenalty`), classified cleanly into **Compulsory, Capacity, and Conflict** misses (**The 3 Cs**).",
        whyItExists:
          "Maximizing CPU performance requires understanding *why* misses happen so hardware architects pick bigger caches, larger blocks, or higher associativity specifically targeting the dominant miss category.",
        howItWorks:
          "1. **Average Memory Access Time (AMAT)**: $\\text{AMAT} = T_{\\text{hit}} + (1 - h) \\cdot T_{\\text{miss\\_penalty}}$ (Wait: check whether question gives `Miss Penalty` as *extra* time beyond hit, OR total miss time! Formula above treats `MissPenalty` as extra delay; if question gives **Total Time on Hit = H** and **Total Time on Miss = M** -> $\\text{AMAT} = h \\cdot H + (1 - h) \\cdot M$!).\n2. **Multi-Level AMAT**: $\\text{AMAT} = T_{L1} + MR_{L1} \\cdot (T_{L2} + MR_{L2} \\cdot \\text{Penalty}_{RAM})$ (uses *local* miss rates!).\n3. **The 3 Cs Miss Taxonomy**:\n   - **Compulsory (Cold) Miss**: First access ever to a block (unavoidable even with infinite cache! Reduced by larger block size or prefetching).\n   - **Capacity Miss**: Working set exceeds total cache byte capacity, forcing evictions and later misses (reduced ONLY by enlarging cache size!).\n   - **Conflict (Collision) Miss**: Free space exists elsewhere in cache, yet two addresses map to the exact same Direct-Mapped / Set slot and keep evicting each other (eliminated cleanly by **Full Associativity** or higher N-way associativity!).",
        keyDetails: [
          "**Watch Exam Wording Trap (`Simultaneous` vs `Hierarchical` Cache Lookup)**: In **Hierarchical**, L1 checks first (`T1`), THEN on miss RAM loads (`T1 + T2`). In **Simultaneous (Parallel)** lookup, L1 and RAM search starts at `t = 0` so total miss cost is simply `T2`!",
          "**The 3 Cs Checklist**: Infinite cache removes Capacity & Conflict leaving only **Compulsory**; Fully Associative cache of same size eliminates **Conflict** leaving Compulsory + Capacity!",
          "**Global vs Local Miss Rate**: Local Miss Rate = `Misses(L2) / Accesses(L2)`; Global Miss Rate = `Misses(L2) / All CPU Refs = MR_L1 * MR_L2`."
        ],
        workedExample: {
          title: "2-Level L1/L2 Cache AMAT Calculation",
          scenario:
            "`L1 Hit = 1 cycle`, `L1 Local Miss Rate = 5%`, `L2 Hit = 10 cycles`, `L2 Local Miss Rate = 20%`, `DRAM Penalty = 100 cycles`.",
          expectedOutcome:
            "First compute L2 penalty: `10 + 0.20 * 100 = 30 cycles` average per L1 miss. Now plug into L1: $\\text{AMAT} = 1 + 0.05 \\times 30 = 1 + 1.5 = \\mathbf{2.5\\text{ cycles}}$!"
        },
        visual: {
          title: "2-Level Hierarchical Cache AMAT & 3-Cs Diagnostic Tree",
          caption: "Local L2 miss penalty nests cleanly inside L1 miss rate; the 3 Cs isolate exact root causes of misses.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "l1", title: "L1 Cache (1 cyc)", subtitle: "95% Hit Rate", items: ["5% L1 Miss -> asks L2"], tone: "success" },
              { id: "l2", title: "L2 Cache (+10 cyc)", subtitle: "80% Local Hit Rate", items: ["20% L2 Miss -> asks RAM"], tone: "accent" },
              { id: "ram", title: "DRAM (+100 cyc)", subtitle: "Global Miss Rate = 1%", items: ["0.05 * 0.20 = 1%"], tone: "error" }
            ],
            links: [
              { from: "l1", to: "l2", label: "5% Miss" },
              { from: "l2", to: "ram", label: "20% Local Miss" }
            ]
          },
          components: [
            { label: "AMAT Nesting", desc: "`1 + 0.05 * (10 + 0.20 * 100) = 2.5 cycles` vs `100` cycles uncached (40x speedup!)." },
            { label: "3 Cs Cure Mapping", desc: "Cold -> Prefetch/Bigger Blocks; Capacity -> Larger Cache; Conflict -> Higher Associativity." }
          ],
          walkthroughSteps: [
            "CPU sends address to L1 (`1 cycle`). On 95% hit, returns immediately!",
            "Remaining 5% L1 misses query L2 (`+10 cycles`): 80% satisfy there, only 20% of 5% (`1%` global!) pay `+100 cycles` DRAM penalty.",
            "Average access latency collapses from `100` cycles uncached all the way down to **`2.5 cycles`**."
          ]
        },
        examples: [
          {
            title: "Multi-Level AMAT & 3-Cs Simulator (Java)",
            description: "Computes exact AMAT across Simultaneous vs Hierarchical lookups and global miss rate.",
            language: "java",
            code: `public class CacheAmatCalc {
    public static void main(String[] args) {
        double l1Hit = 1.0, mr1 = 0.05;
        double l2Hit = 10.0, mr2 = 0.20;
        double ramPenalty = 100.0;

        double l2Avg = l2Hit + mr2 * ramPenalty;
        double amat = l1Hit + mr1 * l2Avg;
        System.out.printf("Global L2 miss rate = %.2f%%, 2-Level AMAT = %.2f cycles%n",
                mr1 * mr2 * 100.0, amat);
    }
}`,
            output: `Global L2 miss rate = 1.00%, 2-Level AMAT = 2.50 cycles`
          }
        ],
        complexity: {
          timeBest: "L1 Cache Hit (~1–4 cycles)",
          timeAverage: "AMAT = HitTime + MissRate * MissPenalty",
          timeWorst: "Thrashing Conflict Misses if hot stride hits same Direct-Mapped index",
          space: "L1 (~32–64 KB), L2 (~256 KB–1 MB), L3 (~8–64 MB)",
          notes: "Adding a Victim Cache (4–16 entry fully-associative buffer) cuts Direct-Mapped Conflict misses dramatically without slowing L1 hit speed!"
        },
        prosCons: {
          advantages: [
            "Multi-level L1/L2/L3 drops AMAT from ~100 cycles down to ~2–3 cycles transparently"
          ],
          disadvantages: [
            "Making Block Size too large eventually INCREASES Miss Penalty and **increases Conflict misses** (fewer total lines in cache!)"
          ],
          useCases: [
            "Processor microarchitecture tuning, analyzing cache-miss bottlenecks (`perf stat -e cache-misses`)"
          ]
        },
        examPoints: [
          "Remember **The 3 Cs**: **Compulsory** (cold first access), **Capacity** (cache too small), **Conflict** (mapping collision—**0 Conflict misses in Fully Associative cache!**).",
          "In a **2-level cache**, **Global Miss Rate** = $\\text{MR}_{L1} \\times \\text{MR}_{L2\\text{ local}}$, while AMAT always uses **Local** miss rates in the nested formula!",
          "Beware **Conflict vs Capacity**: Ping-ponging between 2 blocks (`A`, `B`) inside a 1 MB Direct-Mapped cache because both share Index `0` is a **Conflict Miss** (even though 99.9% of the cache is empty!)."
        ],
        relatedConceptIds: ["coa-mem-cache-mapping", "coa-mem-hierarchy", "os-mem-tlb"],
        quickRevision: [
          {
            id: "qr-coa-cb-1",
            type: "Output-Based",
            question: "L1 Hit Time = `2 ns`, Miss Rate = `4%`, Miss Penalty = `50 ns`. What is the AMAT (Hierarchical lookup)?",
            answer: "`2 + 0.04 * 50 = 4.0 ns`.",
            explanation: "100% of accesses pay L1 check (`2 ns`), and 4% additionally pay the `50 ns` miss penalty."
          },
          {
            id: "qr-coa-cb-2",
            type: "Conceptual",
            question: "Which of the **3 Cs** of cache misses is completely eliminated by switching from Direct-Mapped to a **Fully Associative** cache of the exact same total byte size?",
            answer: "**Conflict Misses** (collision misses).",
            explanation: "Because any memory block can occupy any cache slot in Fully Associative mapping, index collisions cannot force unnecessary evictions."
          }
        ]
      },
      {
        id: "coa-mem-cache-mapping",
        title: "Cache Mapping: Direct-Mapped, Fully Associative & N-Way Set-Associative",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Cache Organization",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Cache Mapping** defines which physical cache slot(s) a Main Memory block may occupy—splitting every physical address into **`[Tag | Set/Line Index | Block Offset]`** across **Direct-Mapped** (1 fixed slot), **Fully Associative** (any slot), or **$N$-Way Set-Associative** ($N$ slots inside 1 deterministic set).",
        whyItExists:
          "Pure Direct-Mapped lookups cost almost zero hardware comparators (`O(1)` direct slot) yet suffer severe Conflict Miss ping-ponging. Pure Fully Associative prevents all conflicts yet requires searching hundreds of tag comparators in parallel. Set-Associative balances both cleanly!",
        howItWorks:
          "Given Physical Address width $M$ bits, Block/Line Size $B = 2^b$, total Cache Data Size $C$, and $N$-way associativity ($N = 1$ is Direct, $N = \\text{NumLines}$ is Fully Associative):\n1. **Number of Cache Lines**: $L = C / B$.\n2. **Number of Sets**: $S = L / N$.\n3. **Bit Field Breakdown** (**MEMORIZE!**):\n   - **Block Offset bits ($b$)**: $\\log_2(B)$ (selects byte inside the block).\n   - **Index bits ($s$)**: $\\log_2(S) = \\log_2(L / N)$ (`0` bits for Fully Associative since $S = 1$!).\n   - **Tag bits ($t$)**: $M - s - b$ (stored inside Cache Tag RAM alongside a `Valid` bit to verify match!).\n4. **Hit Check**: Go to Set `Index`, compare **all $N$ Tags** in that Set in parallel! Hit iff `(Valid == 1 && Tag_i == Tag_addr)`!",
        keyDetails: [
          "**Golden Hardware Cost Rule**: An **$N$-way Set-Associative** cache needs exact **$N$ Tag Comparators** running in parallel! (Direct = `1`, 4-way = `4`, Fully Associative = `All L lines`!).",
          "**Tag Array RAM Overhead** = $\\text{NumLines} \\times (\\text{Valid}(1) + [\\text{Dirty}(1)] + \\text{TagBits})$!",
          "**Why Middle Bits Are Index (NOT Top Bits!)**: Using lowest non-offset bits as **Index** ensures consecutive blocks in an array map to **consecutive distinct sets** (high Spatial Locality!) instead of colliding on Set 0!"
        ],
        workedExample: {
          title: "Bit Breakdown for `32-bit Address`, `64 KB` Cache, `64 B` Block across All 3 Mappings",
          scenario:
            "Compute `(Tag, Index, Offset)` bits for **Direct-Mapped**, **4-Way Set-Associative**, and **Fully Associative**.",
          expectedOutcome:
            "Total Cache Lines $L = 64\\text{ KB} / 64\\text{ B} = 1024 = 2^{10}$ lines. Block Offset $b = \\log_2(64) = \\mathbf{6\\text{ bits}}$.\n- **Direct-Mapped ($N=1$)**: Sets $= 1024 \\implies \\text{Index} = \\mathbf{10\\text{ bits}}$, $\\text{Tag} = 32 - 10 - 6 = \\mathbf{16\\text{ bits}}$.\n- **4-Way Set-Assoc ($N=4$)**: Sets $= 1024 / 4 = 256 \\implies \\text{Index} = \\mathbf{8\\text{ bits}}$, $\\text{Tag} = 32 - 8 - 6 = \\mathbf{18\\text{ bits}}$.\n- **Fully Associative ($S=1$)**: $\\text{Index} = \\mathbf{0\\text{ bits}}$, $\\text{Tag} = 32 - 6 = \\mathbf{26\\text{ bits}}$!"
        },
        visual: {
          title: "Physical Address Bit Split Across 3 Cache Mappings (32-bit, 64KB, 64B Line)",
          caption: "Doubling associativity moves 1 bit from Index into Tag while doubling parallel hardware tag comparators.",
          spec: {
            kind: "table-transform",
            beforeTitle: "Parameters: 32-bit Addr · 64 KB Cache (1024 Lines) · 64 B Block",
            beforeHeaders: ["Mapping", "Sets (S)", "Parallel Comparators"],
            beforeRows: [
              ["Direct-Mapped (1-way)", "1024 sets", "1 comparator"],
              ["4-Way Set-Associative", "256 sets (4 lines/set)", "4 comparators"],
              ["Fully Associative (1024-way)", "1 giant set", "1024 comparators!"]
            ],
            afterTitle: "Exact Address Bit Partition (Sum = 32 bits)",
            afterTables: [
              {
                name: "Tag | Index | Offset",
                headers: ["Mapping", "Tag Bits", "Index Bits", "Block Offset Bits"],
                rows: [
                  ["Direct-Mapped", "16 bits", "10 bits", "6 bits"],
                  ["4-Way Set-Assoc", "18 bits", "8 bits", "6 bits"],
                  ["Fully Associative", "26 bits", "0 bits", "6 bits"]
                ]
              }
            ]
          },
          components: [
            { label: "Index Bits Shrinking", desc: "Every 2x increase in N-way associativity shifts 1 bit from Index to Tag (`10 -> 9 -> 8`)." },
            { label: "Tag + Valid Check", desc: "Matching Index alone never proves a hit—Tag MUST match and `Valid` bit MUST be `1`!" }
          ],
          walkthroughSteps: [
            "Compute Block Offset bits from Cache Line Size (`64 B = 2^6 -> 6 bits`).",
            "Divide Cache Data Bytes by `(Block Size * N-Ways)` to get Set count `S`, taking `log2(S)` for Index bits.",
            "Subtract `(Index + Offset)` from Total Physical Address bits to get exact Tag bits."
          ]
        },
        examples: [
          {
            title: "Cache Bit-Splitter & Direct vs 2-Way Trace Simulator (Java)",
            description: "Simulates byte address sequence hitting/missing Direct-Mapped vs 2-Way Set-Associative cache.",
            language: "java",
            code: `public class CacheMappingSim {
    public static void main(String[] args) {
        int addrBits = 32, cacheKB = 64, blockBytes = 64, ways = 4;
        int totalLines = (cacheKB * 1024) / blockBytes;
        int sets = totalLines / ways;

        int offsetBits = Integer.numberOfTrailingZeros(blockBytes);
        int indexBits = Integer.numberOfTrailingZeros(sets);
        int tagBits = addrBits - indexBits - offsetBits;

        System.out.printf("%d-Way: Tag=%d bits, Index=%d bits, Offset=%d bits (Total=%d)%n",
                ways, tagBits, indexBits, offsetBits, tagBits + indexBits + offsetBits);

        // Classic thrashing trace on Direct-Mapped 4-block cache: refs [0, 4, 0, 4]
        int dmSets = 4;
        int[] dmTags = {-1, -1, -1, -1};
        int hits = 0, misses = 0;
        for (int blockAddr : new int[]{0, 4, 0, 4}) {
            int setIdx = blockAddr % dmSets;
            int tag = blockAddr / dmSets;
            if (dmTags[setIdx] == tag) hits++;
            else { misses++; dmTags[setIdx] = tag; }
        }
        System.out.println("Direct-Mapped [0, 4, 0, 4] -> Hits=" + hits + ", Misses=" + misses + " (100% Conflict Thrashing!)");
    }
}`,
            output: `4-Way: Tag=18 bits, Index=8 bits, Offset=6 bits (Total=32)
Direct-Mapped [0, 4, 0, 4] -> Hits=0, Misses=4 (100% Conflict Thrashing!)`
          }
        ],
        complexity: {
          timeBest: "O(1) hardware lookup",
          timeAverage: "Direct-Mapped: shortest hit time (1 comparator); 8-Way: balanced hit time + near-0 conflict misses",
          timeWorst: "Fully Associative hits high CAM hardware delay & power above ~64 entries (used for TLB, not 32 MB L3)",
          space: "Tag array RAM = Lines * (1 + Dirty + TagBits) bits (note: Data Cache size stated e.g. '64 KB' counts ONLY data bytes unless asked for 'total SRAM including tags'!)",
          notes: "Modern Intel/AMD L1 caches use 8-way (64B lines, 32-48 KB) specifically so 12-bit 4KB page offset aligns `Index + Offset <= 12` (VIPT aliasing-free!)!"
        },
        prosCons: {
          advantages: [
            "Direct-Mapped: fastest critical path, cheapest Tag RAM, zero replacement circuit",
            "Set-Associative (4/8/16-way): eliminates virtually all conflict thrashing with bounded comparator count"
          ],
          disadvantages: [
            "Direct-Mapped thrashes badly when stride is a power of 2 hitting the same Set Index",
            "Fully Associative scales poorly in power/area for multi-megabyte caches"
          ],
          useCases: [
            "Modern L1 (8-way, 32–48 KB), L2 (8/16-way, 512 KB–2 MB), L3 (16-way, 32+ MB), TLB (64-entry Fully/Set-Assoc)"
          ]
        },
        examPoints: [
          "Exact formula: **`AddressBits = Tag + Index + Offset`**. Never add `Ways` into `Offset` — `Ways` divides `Lines` down into `Sets`!",
          "**Shortcut check**: If total Cache = `64 KB` and it's **Direct-Mapped**, `Index + Offset` ALWAYS equals `log2(64 KB) = 16` bits cleanly (`Tag = Addr - 16`)! For **4-way**, `Index + Offset = log2(64 KB / 4) = 14` bits!",
          "In a **Fully Associative** cache, **`Index` = 0 bits** (`Tag = AddressBits - OffsetBits`), and every lookup compares all Tags simultaneously."
        ],
        relatedConceptIds: ["coa-mem-cache-basics", "coa-mem-cache-write", "coa-mem-cache-replacement"],
        quickRevision: [
          {
            id: "qr-coa-cmap-1",
            type: "Output-Based",
            question: "A 32-bit byte-addressable CPU uses an **8 KB, 2-way Set-Associative** cache with **32-byte blocks**. How many bits are used for **Offset, Index, and Tag**?",
            answer: "Offset = **5 bits** (`32 B`), Sets = `(8192 / 32) / 2 = 128` -> Index = **7 bits**, Tag = `32 - 7 - 5` = **20 bits**.",
            explanation: "Notice shortcut check: `8 KB / 2 ways = 4 KB = 2^{12}` bytes per way, so `Index + Offset = 12` (`7 + 5`), leaving `32 - 12 = 20` Tag bits!"
          },
          {
            id: "qr-coa-cmap-2",
            type: "Conceptual",
            question: "Why does `Block 0, 4, 0, 4` suffer **0% hit rate** on a 4-block Direct-Mapped cache yet **50% hit rate** (`0` misses once cold-loaded!) on a 2-way Set-Associative cache of identical 4-block capacity?",
            answer: "Both `0 % 4 == 0` and `4 % 4 == 0` compete for Direct-Mapped Slot `0`, whereas 2-Way maps both into Set `0` which holds **2 slots**, letting `0` and `4` coexist simultaneously!",
            explanation: "After 2 cold misses (`0`, `4`), subsequent references hit cleanly at 100%."
          }
        ]
      },
      {
        id: "coa-mem-cache-write",
        title: "Cache Write Policies: Write-Through vs Write-Back & Write-Allocate",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Cache Coherence & Policies",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Cache Write Policies** define when modified data inside CPU Cache updates lower Memory/RAM: **Write-Through** updates BOTH Cache and RAM simultaneously on every write; **Write-Back** modifies ONLY the Cache line (marking a **Dirty bit `D=1`**) and writes RAM lazily ONLY when that dirty line is evicted.",
        whyItExists:
          "Writing a loop counter (`sum += a[i]`) inside a loop hits RAM thousands of times unnecessarily if propagated on every store. Balancing bus traffic (Write-Back) against crash/multicore simplicity (Write-Through) shapes cache hardware design.",
        howItWorks:
          "1. **On Cache Write Hit**:\n   - **Write-Through**: Writes to Cache + schedules RAM/L2 write (buffered asynchronously inside a small FIFO **Write Buffer** so CPU doesn't stall 100 ns per store!). Lower tier stays permanently consistent—zero dirty state on eviction!\n   - **Write-Back**: Writes ONLY into Cache and sets **`Dirty = 1`**! Repeated loop stores stay inside 1 ns SRAM. When evicted later, if `Dirty == 1`, hardware pushes the full modified 64B line down to L2/DRAM.\n2. **On Cache Write Miss**:\n   - **Write-Allocate (Fetch-on-Write)**: Load the 64B block from RAM into Cache FIRST, then update the byte (commonly paired with **Write-Back** so future loop writes hit!).\n   - **No-Write-Allocate (Write-Around)**: Skip loading into Cache and write straight to RAM (commonly paired with **Write-Through**).",
        keyDetails: [
          "**Standard Industry Pairings**: **Write-Back + Write-Allocate** (nearly ALL modern CPUs L1/L2/L3 for max throughput) vs **Write-Through + No-Write-Allocate** (simple hardware, non-temporal streaming stores).",
          "**Dirty Bit Space Rule**: ONLY **Write-Back** caches need a **`Dirty` (Modified) bit** in each Tag entry; **Write-Through** caches NEVER need a Dirty bit (RAM is always up-to-date)!",
          "**Multicore Coherence (`MESI`)**: In multicore CPUs using Write-Back L1s, Core 0 modifying `X` must broadcast an **Invalidate / Read-For-Ownership** message over the coherence interconnect so Core 1 drops stale copies!"
        ],
        workedExample: {
          title: "Bus Write Traffic: Modifying `sum` 1,000 Times Under Write-Through vs Write-Back",
          scenario:
            "A tight loop increments a variable `x` `1,000` times inside one 64-byte Cache Line before the line is eventually evicted.",
          expectedOutcome:
            "**Write-Through** pushes **1,000 separate writes** across the lower memory bus! **Write-Back** hits L1 SRAM 1,000 times with **0 bus writes**, sets `Dirty = 1`, and sends **only 1 single writeback** to L2/DRAM upon eviction (`1000x` less traffic!)."
        },
        visual: {
          title: "Write-Through (+ Write Buffer) vs Write-Back (Dirty Bit) Flow",
          caption: "Write-Back coalesces repeated updates inside Cache via `Dirty=1` until eviction; Write-Through keeps RAM continuously fresh.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "wt", title: "Write-Through", subtitle: "Every Store Hits Lower Tier", items: ["No Dirty bit needed", "Needs FIFO Write Buffer", "1000 stores = 1000 bus writes"], tone: "warn" },
              { id: "wb", title: "Write-Back (MESI)", subtitle: "Updates Cache + Dirty=1", items: ["1000 stores = 1 eviction write!", "Requires Dirty bit per line", "Needs cache coherence protocol"], tone: "success" }
            ],
            links: [
              { from: "wt", to: "wb", label: "cuts memory bandwidth dramatically" }
            ]
          },
          components: [
            { label: "Write Buffer", desc: "4–16 entry FIFO hiding DRAM write latency from Write-Through CPU stores." },
            { label: "Dirty Bit (D)", desc: "Signals on eviction: `D=0` -> discard line free! `D=1` -> write block back to RAM first." }
          ],
          walkthroughSteps: [
            "CPU executes `STORE` hitting an existing Cache Line.",
            "Under **Write-Through**, hardware updates Cache and enqueues a RAM write into Write Buffer immediately.",
            "Under **Write-Back**, hardware updates Cache and flips `Dirty = 1`; RAM receives ONLY a single flush when that line gets evicted later."
          ]
        },
        examples: [
          {
            title: "Simulating Write-Back Dirty Eviction Count vs Write-Through (Java)",
            description: "Counts exact DRAM write transactions across repeated writes and evictions.",
            language: "java",
            code: `public class WritePolicySim {
    public static void main(String[] args) {
        int[] stores = {10, 10, 10, 20, 10, 20}; // Cache capacity = 1 line!
        int wtRamWrites = stores.length; // Every store writes RAM

        int cachedBlock = -1;
        boolean dirty = false;
        int wbRamWrites = 0;
        for (int b : stores) {
            if (cachedBlock == b) {
                dirty = true; // Hit: stays in cache!
            } else {
                if (dirty) wbRamWrites++; // Flush dirty victim!
                cachedBlock = b;
                dirty = true;
            }
        }
        if (dirty) wbRamWrites++; // Final flush

        System.out.println("DRAM writes: Write-Through=" + wtRamWrites + ", Write-Back=" + wbRamWrites);
    }
}`,
            output: `DRAM writes: Write-Through=6, Write-Back=5`
          }
        ],
        complexity: {
          timeBest: "L1 Write Hit: 1 cycle for both (with Write Buffer in Write-Through)",
          timeAverage: "Write-Back uses dramatically less bus bandwidth on repeated writes",
          timeWorst: "Write-Back eviction of a Dirty line stalls Read-Miss slightly longer (must write dirty victim + read new line unless buffered in Writeback Buffer)",
          space: "Write-Back requires +1 Dirty bit per cache line Tag",
          notes: "Note how identical this exact trade-off is to OS Dirty Page Bit and Database Buffer Pool WAL/Dirty Page flushing!"
        },
        prosCons: {
          advantages: [
            "Write-Back absorbs bursts of loop writes at cache speed and slashes memory bus bandwidth",
            "Write-Through guarantees RAM never goes stale (immune to single-cache-loss parity crashes)"
          ],
          disadvantages: [
            "Write-Back needs extra Dirty bits, Writeback Victim Buffers, and complex multi-core MESI coherence",
            "Write-Through saturates L2/RAM bus rapidly under write-heavy loops"
          ],
          useCases: [
            "CPU L1/L2/L3 Data Caches (**Write-Back + Write-Allocate**); Database Write-Back Buffer Pools; GPU/Simple Microcontrollers (**Write-Through**)"
          ]
        },
        comparisonTable: {
          title: "Write-Through vs Write-Back Cache Policies",
          headers: ["Dimension", "Write-Through", "Write-Back"],
          rows: [
            ["Updates Main Memory?", "Immediately on every write", "Only when dirty line is evicted"],
            ["Needs `Dirty` Bit?", "**No**", "**Yes** (1 bit per cache line)"],
            ["Memory Bus Traffic", "High (every write goes to RAM)", "Low (merges multiple hits to same block)"],
            ["Coherence / Crash Simplicity", "Simple (RAM always matches cache)", "Complex (needs MESI / ECC / flush on I/O)"],
            ["Common Miss Pairing", "No-Write-Allocate", "Write-Allocate"]
          ]
        },
        examPoints: [
          "Standard pairings: **Write-Back + Write-Allocate** vs **Write-Through + No-Write-Allocate**.",
          "Counting Cache Tag Overhead bits: remember **Write-Through needs Valid bit only (`1`)**; **Write-Back needs `Valid + Dirty` (`2`)**!",
          "Cache coherence protocols (**MESI**: Modified, Exclusive, Shared, Invalid) exist specifically because cores keep private **Write-Back** L1 caches!"
        ],
        relatedConceptIds: ["coa-mem-cache-mapping", "coa-mem-cache-replacement", "os-mem-demand-paging"],
        quickRevision: [
          {
            id: "qr-coa-cw-1",
            type: "Comparison",
            question: "Which cache write policy requires adding a **Dirty (Modified) bit** to every cache line tag, and why?",
            answer: "**Write-Back** — to record whether a resident block differs from Main RAM so clean blocks don't needlessly flush on eviction.",
            explanation: "Write-Through updates RAM immediately on every write, so RAM and cache never diverge."
          },
          {
            id: "qr-coa-cw-2",
            type: "Technical",
            question: "What happens on a store miss under **Write-Through + No-Write-Allocate**?",
            answer: "The write goes straight to Main Memory (via Write Buffer) **without** loading that 64-byte block into the cache!",
            explanation: "Avoids polluting the cache on write-once streaming memory initializations (like `memset`)."
          }
        ]
      },
      {
        id: "coa-mem-cache-replacement",
        title: "Hardware Cache Replacement Policies (LRU, Pseudo-LRU, FIFO & Random)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Cache Coherence & Policies",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "In a **Set-Associative** or **Fully Associative** cache, when all $N$ ways inside a target set are occupied on a miss, the **Cache Replacement Policy** selects one victim way to evict—using **LRU**, **Tree Pseudo-LRU (`PLRU`)**, **FIFO**, or **Random**.",
        whyItExists:
          "Direct-Mapped caches have zero replacement choice (`1` fixed slot per address!). Once associativity rises (`4-way`, `8-way`, `16-way`), picking smart victims without burning giant hardware tracking gates improves hit rates markedly.",
        howItWorks:
          "1. **True LRU (Least Recently Used)**: Tracks exact access order among the $N$ ways in each set (`N = 2` needs only **1 bit!**; `N = 4` takes 6 ordering bits or 2-bit age counters; `N = 16` requires $16! \\approx 2 \\times 10^{13}$ permutations -> too complex!).\n2. **Tree Pseudo-LRU (`PLRU`)**: Uses an $N - 1$ bit binary tree per set (`7 bits` for an 8-way set!) pointing left/right away from the most recently hit half—nearly identical hit rate to true LRU in tiny hardware!\n3. **FIFO / Round-Robin**: Replaces oldest inserted line ignoring hits.\n4. **Random**: Picks a pseudo-random way index with **zero state bits**—surprisingly close to LRU at high associativity and immune to cyclic pathological patterns!",
        keyDetails: [
          "**Direct-Mapped Trick**: Does a Direct-Mapped cache use LRU, FIFO, or Random? **NONE!** A Direct-Mapped line has only 1 possible slot—no replacement decision exists!",
          "**Why 2-Way LRU Costs Just 1 Bit**: With 2 ways (`Way 0` and `Way 1`), 1 single MRU bit (`0` vs `1`) unambiguously identifies which other way is LRU!",
          "**Thrashing Loop Hazard (`N + 1` Stride)**: An $N$-way LRU cache iterating cleanly over $N + 1$ cyclic blocks (`A, B, C` in 2-way LRU) achieves **0% hits** (`thrashing`), whereas Random achieves non-zero hits!"
        ],
        workedExample: {
          title: "2-Way Set-Associative LRU Hit Count on `[0, 2, 4, 0, 2]` (2 Sets)",
          scenario:
            "Cache has 4 lines organized as **2-way Set-Associative** (`2 sets`: Set 0 = even blocks, Set 1 = odd blocks). Trace `LRU` on `[0, 2, 4, 0, 2]`.",
          expectedOutcome:
            "All three (`0, 2, 4`) have even index `block % 2 = 0` -> map into Set `0` (2 ways!). `0` (miss -> `[0]`), `2` (miss -> `[0, 2]`), `4` evicts LRU `0` -> `[2, 4]`, next `0` evicts LRU `2` -> `[4, 0]`, next `2` evicts LRU `4` -> `[0, 2]`! Notice **0 hits** because 3 colliding blocks cycle inside a 2-way set!"
        },
        visual: {
          title: "Tree Pseudo-LRU (PLRU) 3-Bit Decision Tree for a 4-Way Set",
          caption: "Only `N - 1 = 3 bits` guide victim selection away from recently hit ways cleanly.",
          spec: {
            kind: "tree",
            nodes: [
              { id: "r", x: 180, y: 30, label: "b0 = 1", sub: "Go Right (MRU was Left)", highlight: "accent" },
              { id: "n1", x: 95, y: 110, label: "b1 = 0", sub: "Left half fresh" },
              { id: "n2", x: 265, y: 110, label: "b2 = 1", sub: "Way 2 fresh -> Victim!", highlight: "warn" },
              { id: "w0", x: 50, y: 185, label: "Way 0", sub: "MRU Hit!", highlight: "success" },
              { id: "w1", x: 140, y: 185, label: "Way 1" },
              { id: "w2", x: 220, y: 185, label: "Way 2" },
              { id: "w3", x: 310, y: 185, label: "Way 3 (EVICT!)", highlight: "pruned" }
            ],
            edges: [
              { from: "r", to: "n1", label: "0" },
              { from: "r", to: "n2", label: "1 (follow)", highlight: true },
              { from: "n1", to: "w0" },
              { from: "n1", to: "w1" },
              { from: "n2", to: "w2", label: "0" },
              { from: "n2", to: "w3", label: "1 (follow)", highlight: true }
            ]
          },
          components: [
            { label: "Way Hit Update", desc: "Hitting `Way 0` flips ancestor bits along its root path to point AWAY (`b0=1, b1=1`), protecting it." },
            { label: "Victim Walk", desc: "On miss, simply follow bits from root (`b0 -> b2 -> Way 3`) in 1 cycle!" }
          ],
          walkthroughSteps: [
            "Each internal binary tree bit points toward the *less* recently used subtree (`0 = left`, `1 = right`).",
            "On a cache hit at `Way 0`, hardware sets root `b0 = 1` (victim right!) and `b1 = 1` (victim Way 1).",
            "On a miss, hardware follows `b0 -> b2` straight to `Way 3` in 2 multiplexer hops with only 3 storage bits."
          ]
        },
        examples: [
          {
            title: "Tree-PLRU Victim Selector & Hit Updater (C)",
            description: "Hardware 4-way PLRU state logic in 6 lines of bit operations.",
            language: "c",
            code: `#include <stdio.h>

// 3 bits for 4-way PLRU: bit2=root (0=L,1=R), bit1=LeftHalf, bit0=RightHalf
int pickPlruVictim(int state) {
    int rootDir = (state >> 2) & 1;
    if (rootDir == 0) return (state >> 1) & 1;        // Way 0 or 1
    return 2 + (state & 1);                           // Way 2 or 3
}

int updatePlruOnHit(int state, int way) {
    // Point ancestor bits AWAY from the accessed way!
    if (way < 2) state |= (1 << 2); else state &= ~(1 << 2);
    if (way == 0) state |= (1 << 1); else if (way == 1) state &= ~(1 << 1);
    if (way == 2) state |= 1; else if (way == 3) state &= ~1;
    return state;
}

int main() {
    int st = 0;
    st = updatePlruOnHit(st, 0);
    st = updatePlruOnHit(st, 1);
    printf("After hits 0, 1 -> PLRU picks safe victim Way %d\\n", pickPlruVictim(st));
    return 0;
}`,
            output: `After hits 0, 1 -> PLRU picks safe victim Way 2`
          }
        ],
        complexity: {
          timeBest: "O(1) single-cycle multiplexer hardware selection",
          timeAverage: "PLRU tracks within 1–2% of ideal LRU",
          timeWorst: "Cyclic N+1 access pattern hits 0% under strict LRU",
          space: "Random: 0 bits/set; PLRU: N-1 bits/set; True LRU: ceil(log2(N!)) bits/set",
          notes: "ARM often uses Random/PLRU; x86 Intel L1/L2 uses Tree-PLRU and adaptive L3 RRIP (scan-resistant!)."
        },
        prosCons: {
          advantages: [
            "PLRU achieves nearly exact LRU hit rates using tiny `N - 1` bit storage even at 16-way associativity",
            "Random eliminates thrashing on cyclic loops longer than associativity N"
          ],
          disadvantages: [
            "True LRU gate complexity explodes factorially (`N!`) past 4-way",
            "LRU evicts useful hot cache lines on single-pass streaming scans (`RRIP` fixes this in L3!)"
          ],
          useCases: [
            "Hardware L1/L2/L3 caches (`PLRU`, `RRIP`), TLB replacement (`FIFO`/`PLRU`)"
          ]
        },
        examPoints: [
          "True LRU state space for an $N$-way set grows as $N!$ (minimum bits $= \\lceil \\log_2(N!) \\rceil$); **Tree-PLRU takes only $N - 1$ bits**!",
          "**Direct-Mapped caches never run replacement policies** because every memory block has exact 1 slot (`Index`).",
          "For **2-way** set-associative, exact **LRU takes just `1` bit per set**."
        ],
        relatedConceptIds: ["coa-mem-cache-mapping", "coa-mem-cache-write", "os-mem-page-replacement"],
        quickRevision: [
          {
            id: "qr-coa-crep-1",
            type: "Technical",
            question: "Why does **Direct-Mapped** cache NOT require a replacement algorithm like LRU or FIFO?",
            answer: "Each memory block can occupy only **one fixed slot** (`block % cache_lines`), so upon a miss there is only one possible line to overwrite.",
            explanation: "Replacement choice exists only when `Associativity N >= 2`."
          },
          {
            id: "qr-coa-crep-2",
            type: "Output-Based",
            question: "How many hardware state bits per set does **Tree-PLRU** require for an **8-way** Set-Associative cache vs **True LRU**?",
            answer: "**Tree-PLRU = `7 bits`** ($N - 1 = 8 - 1$); **True LRU** needs at least **`16 bits`** ($\\lceil \\log_2(8!) \\rceil = \\lceil \\log_2(40320) \\rceil = 16$).",
            explanation: "Linear $N - 1$ scaling makes PLRU standard in wide multi-megabyte associative caches."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 5: PIPELINING & INSTRUCTION-LEVEL PARALLELISM (ILP)
  // ===========================================================================
  {
    id: "coa-t-pipeline",
    title: "5. Instruction Pipelining, Hazards, Forwarding, Branch Prediction & Speedup",
    moduleId: "coa-mod-pipeline",
    moduleTitle: "Module 5 · Pipelining & Instruction-Level Parallelism",
    summary:
      "Assembly-line instruction throughput vs single-instruction latency, 5-Stage RISC pipeline (IF, ID, EX, MEM, WB), Structural/Data (RAW/WAR/WAW)/Control hazards, Stalls vs Data Forwarding, Dynamic Branch Prediction (2-bit BHT), and Speedup / CPI equations.",
    concepts: [
      {
        id: "coa-pipe-intro",
        title: "Pipelining Fundamentals: Throughput vs Latency & Stage Balancing",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Pipelining Basics",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Instruction Pipelining** divides instruction execution into $k$ independent sequential stages separated by **pipeline latches (registers)** so $k$ consecutive instructions overlap in flight simultaneously—dramatically boosting **Throughput** (instructions/second) without lowering individual instruction **Latency**.",
        whyItExists:
          "In a non-pipelined processor (`50 ns` per instruction = 20 MHz), the Instruction Fetch hardware sits idle 80% of the time waiting for ALU/Memory/Writeback! Pipelining keeps every hardware stage 100% busy every clock tick.",
        howItWorks:
          "1. **Bottleneck Clock Rule**: Suppose $k$ stages take unequal delays $t_1, t_2, \\dots, t_k$, plus latch overhead $t_{\\text{latch}}$. The **Pipeline Clock Period (`Tp`)** MUST accommodate the **SLOWEST stage**:\n   $T_p = \\max(t_i) + t_{\\text{latch}}$!\n2. **Latency vs Throughput**:\n   - Unpipelined 1 instruction time: $T_{\\text{non}} = \\sum t_i$.\n   - Pipelined 1 instruction latency: $k \\cdot T_p$ (actually **EQUAL OR SLIGHTLY SLOWER** than non-pipelined due to latches & imbalance!).\n   - **Throughput (`n -> inf`)**: **1 instruction finishes EVERY $T_p$ nanoseconds!**\n3. **Pipeline Buffers/Latches**: Store intermediate stage results (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) strictly on rising clock edge ↑ so stage `i` doesn't overwrite stage `i + 1`!",
        keyDetails: [
          "**Clock Formula**: $T_p = \\max(t_i) + \\text{latchDelay}$ — never average stage delays!",
          "**Latency Myth**: Pipelining NEVER makes a *single isolated* instruction finish faster! It multiplies **throughput** across streams of instructions (`k`-fold theoretical speedup).",
          "**Unbalanced Stage Trap**: If one stage takes `20 ns` while four others take `5 ns`, clock stays throttled at `20 ns` (`Max Speedup = 40/20 = 2x` instead of `5x`!)."
        ],
        workedExample: {
          title: "Computing Unpipelined vs 4-Stage Pipeline Clock & Total Time for 1,000 Instructions",
          scenario:
            "Stages take `[10 ns, 12 ns, 15 ns, 8 ns]` (unpipelined sum = `45 ns`). Latch delay = `1 ns`.",
          expectedOutcome:
            "Slowest stage = `15 ns` -> Pipelined clock $T_p = 15 + 1 = \\mathbf{16\\text{ ns}}$. Latency for 1st instruction = $4 \\times 16 = \\mathbf{64\\text{ ns}}$ (slower than 45 ns!). Time for `1000` instructions: Unpipelined $= 1000 \\times 45 = 45,000\\text{ ns}$; Pipelined $= (4 + 1000 - 1) \\times 16 = 1003 \\times 16 = \\mathbf{16,048\\text{ ns}}$ (**2.80x speedup!**)."
        },
        visual: {
          title: "Overlapped 4-Stage Assembly Line (`T_p = max(t_i) + latch = 16 ns`)",
          caption: "After filling the 4-stage pipeline, one instruction completes every 16 ns clock tick.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Clock Cycles (Each Tick = 16 ns = Max Stage + Latch)",
            rows: [
              { lane: "Instr 1", segments: [{ label: "S1", startPct: 0, widthPct: 14, tone: "accent" }, { label: "S2", startPct: 14, widthPct: 14, tone: "accent" }, { label: "S3", startPct: 28, widthPct: 14, tone: "warn" }, { label: "S4", startPct: 42, widthPct: 14, tone: "success" }] },
              { lane: "Instr 2", segments: [{ label: "S1", startPct: 14, widthPct: 14, tone: "accent" }, { label: "S2", startPct: 28, widthPct: 14, tone: "accent" }, { label: "S3", startPct: 42, widthPct: 14, tone: "warn" }, { label: "S4", startPct: 56, widthPct: 14, tone: "success" }] },
              { lane: "Instr 3", segments: [{ label: "S1", startPct: 28, widthPct: 14, tone: "accent" }, { label: "S2", startPct: 42, widthPct: 14, tone: "accent" }, { label: "S3", startPct: 56, widthPct: 14, tone: "warn" }, { label: "S4", startPct: 70, widthPct: 14, tone: "success" }] },
              { lane: "Instr 4", segments: [{ label: "S1", startPct: 42, widthPct: 14, tone: "accent" }, { label: "S2", startPct: 56, widthPct: 14, tone: "accent" }, { label: "S3", startPct: 70, widthPct: 14, tone: "warn" }, { label: "S4", startPct: 84, widthPct: 14, tone: "success" }] }
            ]
          },
          components: [
            { label: "Fill Cycles (k - 1 = 3)", desc: "Pipeline warms up over the first `k - 1` ticks before delivering 1 result per tick." },
            { label: "Total Cycles Formula", desc: "`(k + N - 1)` cycles for $N$ hazard-free instructions across a $k$-stage pipeline." }
          ],
          walkthroughSteps: [
            "Cycle 1 starts `I1` in S1; Cycle 2 advances `I1 -> S2` while `I2` enters S1 concurrently.",
            "Clock period MUST be `max(10, 12, 15, 8) + 1 = 16 ns` so Stage 3 finishes safely before latches capture.",
            "Steady-state finishes 1 instruction every `16 ns` vs `45 ns`, achieving `45 / 16 = 2.81x` asymptotic speedup!"
          ]
        },
        examples: [
          {
            title: "Pipeline Clock Cycle & Speedup Calculator (Java)",
            description: "Exact `(k + N - 1) * Tp` vs unpipelined execution timing calculator.",
            language: "java",
            code: `import java.util.Arrays;

public class PipelineTimingCalc {
    public static void main(String[] args) {
        int[] stages = {10, 12, 15, 8};
        int latch = 1;
        int n = 1000;

        int sumStages = Arrays.stream(stages).sum();
        int maxStage = Arrays.stream(stages).max().orElse(0);
        int tp = maxStage + latch;

        long unpipelined = (long) n * sumStages;
        long pipelined = (long) (stages.length + n - 1) * tp;
        System.out.printf("Unpipelined=%d ns, Pipelined=%d ns -> Speedup=%.2fx%n",
                unpipelined, pipelined, (double) unpipelined / pipelined);
    }
}`,
            output: `Unpipelined=45000 ns, Pipelined=16048 ns -> Speedup=2.80x`
          }
        ],
        complexity: {
          timeBest: "Asymptotic speedup = T_non / T_p (up to k if balanced with 0 latch delay)",
          timeAverage: "Total Cycles = (k + n - 1) + StallCycles",
          timeWorst: "Extreme pipeline depth (Pentium 4's 31 stages!) explodes latch overhead & branch-mispredict penalty",
          space: "4–14+ inter-stage pipeline register banks (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`)",
          notes: "Modern high-perf CPUs settle around ~14–19 pipeline stages (sweet spot vs Pentium 4's over-pipelined 31 stages)."
        },
        prosCons: {
          advantages: [
            "Multiplies instruction throughput near $k$-fold while reusing existing ALU/memory stages",
            "Shorter stage depth allows dramatically higher CPU clock frequencies (GHz)"
          ],
          disadvantages: [
            "Latches add area/power and fixed clock overhead per stage",
            "Branch mispredictions and data dependencies lose cycles flushing/stalling deep pipelines"
          ],
          useCases: [
            "Every modern CPU (ARM, x86, RISC-V), GPU shader cores, HTTP/2 request pipelining"
          ]
        },
        examPoints: [
          "**Clock Period Formula**: $T_p = \\max(\\text{stage delays}) + \\text{latch delay}$. **Total Time Formula** (no stalls): $(k + n - 1) \\times T_p$.",
          "Pipelining **improves Throughput**, NEVER single-instruction Latency!",
          "Speedup of an ideal balanced $k$-stage pipeline for $n$ instructions is $\\frac{n \\cdot k}{k + n - 1}$, which approaches **$k$** only as $n \\to \\infty$."
        ],
        relatedConceptIds: ["coa-pipe-5stage", "coa-pipe-hazards", "coa-pipe-performance"],
        quickRevision: [
          {
            id: "qr-coa-pi-1",
            type: "Output-Based",
            question: "A 5-stage pipeline has stage delays `5 ns, 7 ns, 10 ns, 6 ns, 4 ns` with `1 ns` inter-stage latches. What is the maximum possible clock frequency?",
            answer: "`1 / (10 + 1) ns = 1 / 11 ns ≈ 90.9 MHz`.",
            explanation: "Clock period is governed by the slowest stage (`10 ns`) plus latch delay (`1 ns`) = `11 ns`."
          },
          {
            id: "qr-coa-pi-2",
            type: "Conceptual",
            question: "Does executing a single isolated instruction through a 5-stage pipeline finish faster than executing it unpipelined?",
            answer: "**No** — a single isolated instruction typically takes **slightly LONGER** (`k * (maxStage + latch)`) due to stage imbalance and latch delays; pipelining increases **throughput** across many instructions.",
            explanation: "You only see speedup when 5 instructions overlap simultaneously across all 5 stages."
          }
        ]
      },
      {
        id: "coa-pipe-5stage",
        title: "Classic 5-Stage RISC Pipeline (IF, ID, EX, MEM, WB)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Pipelining Basics",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The classic **5-Stage RISC Pipeline** (MIPS / RISC-V textbook blueprint) partitions every instruction cleanly across five balanced hardware phases: **IF (Instruction Fetch)**, **ID (Instruction Decode & Register Read)**, **EX (Execute / ALU)**, **MEM (Data Memory Access)**, and **WB (Register Write-Back)**.",
        whyItExists:
          "Separating **Instruction Cache (I-Cache)** in Stage 1 from **Data Cache (D-Cache)** in Stage 4 (**Modified Harvard Architecture!**) lets `I_n` read RAM data at the exact same clock cycle `I_{n+3}` fetches an opcode—preventing Structural Memory Hazards cleanly.",
        howItWorks:
          "1. **IF (Fetch)**: `IR <- I-Cache[PC]; PC <- PC + 4;` -> latches into `IF/ID`.\n2. **ID (Decode + Reg Read)**: Control Unit decodes opcode; Register File reads `Rs1`, `Rs2` simultaneously; sign-extends immediate offset -> latches into `ID/EX`.\n3. **EX (Execute)**: ALU computes `Rs1 op Rs2` (R-type), `Base + Offset` (effective address for Load/Store), or Branch comparison + Target PC -> latches into `EX/MEM`.\n4. **MEM (Memory)**: `LW` reads D-Cache; `SW` writes D-Cache; R-type ops sit idle cleanly passing ALU result forward -> latches into `MEM/WB`.\n5. **WB (Write-Back)**: Writes final value (`ALU` or `Mem`) back into Destination Register **`Rd`** (half-cycle write on falling edge ↓ so same-cycle ID reads see new value!).",
        keyDetails: [
          "**Split L1 I-Cache & D-Cache Requirement**: Without separate L1 Instruction and L1 Data caches, `IF` (Stage 1) and `MEM` (Stage 4) collide every cycle `LW`/`SW` hits Stage 4 (**Structural Hazard**!).",
          "**Why `IF/ID -> ID/EX -> EX/MEM -> MEM/WB` Carry `Rd` Forward**: Notice `Rd` register ID is decoded in Stage 2 (`ID`) yet written in Stage 5 (`WB`)! That 5-bit `Rd` number MUST ride through all intermediate latches alongside the data so `WB` writes the right instruction's destination!",
          "**Half-Cycle Register Write/Read**: Register File writes in the **first half** of clock (or falling edge) and reads in the **second half**, eliminating same-cycle WB->ID stalls cleanly!"
        ],
        workedExample: {
          title: "Tracing Every Stage of `LW R1, 8(R2)` Across 5 Cycles",
          scenario:
            "`R2 = 0x100`, `Mem[0x108] = 75`. Trace `LW R1, 8(R2)` through `IF, ID, EX, MEM, WB`.",
          expectedOutcome:
            "Cycle 1 (**IF**): fetches `LW R1, 8(R2)` from I-Cache. Cycle 2 (**ID**): reads `R2=0x100`, extracts imm=`8` & target `Rd=R1`. Cycle 3 (**EX**): ALU adds `0x100 + 8 = 0x108`. Cycle 4 (**MEM**): D-Cache loads `Mem[0x108] = 75`. Cycle 5 (**WB**): writes `75` into `R1`."
        },
        visual: {
          title: "5-Stage RISC Datapath & Inter-Stage Pipeline Latches",
          caption: "Modified Harvard separation (`I-Cache` in IF, `D-Cache` in MEM) prevents structural RAM conflicts cleanly.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "if", title: "1. IF", subtitle: "I-Cache[PC]", items: ["PC += 4", "-> IF/ID latch"], tone: "accent" },
              { id: "id", title: "2. ID", subtitle: "Decode + RegRead", items: ["Read Rs1, Rs2", "-> ID/EX latch"], tone: "neutral" },
              { id: "ex", title: "3. EX", subtitle: "ALU / Addr Calc", items: ["Sum / Cmp / Branch", "-> EX/MEM latch"], tone: "warn" },
              { id: "mem", title: "4. MEM", subtitle: "D-Cache Read/Write", items: ["LW/SW only", "-> MEM/WB latch"], tone: "accent" },
              { id: "wb", title: "5. WB", subtitle: "Write Rd <- Res", items: ["Half-cycle write!", "Retires instruction"], tone: "success" }
            ],
            links: [
              { from: "if", to: "id", label: "IF/ID" },
              { from: "id", to: "ex", label: "ID/EX" },
              { from: "ex", to: "mem", label: "EX/MEM" },
              { from: "mem", to: "wb", label: "MEM/WB" }
            ]
          },
          components: [
            { label: "Separate L1 I$ & D$", desc: "Allows Stage 1 instruction fetch and Stage 4 data read in the exact same clock cycle." },
            { label: "Pipeline Registers", desc: "Preserve per-instruction `Rd`, control bits, and values independently as instructions shift right." }
          ],
          walkthroughSteps: [
            "**IF**: Fetch instruction bytes from L1 I-Cache; **ID**: Read source registers `Rs1/Rs2` and decode control wires.",
            "**EX**: Perform ALU math or calculate effective address (`Base + Offset`).",
            "**MEM**: Touch L1 D-Cache (`LW/SW` only); **WB**: Commit result into destination register `Rd`."
          ]
        },
        examples: [
          {
            title: "5-Stage Pipeline Overlap Cycle-by-Cycle Trace (Java)",
            description: "Prints exact stage occupancy table across 5 consecutive independent instructions.",
            language: "java",
            code: `public class FiveStageGrid {
    public static void main(String[] args) {
        String[] stages = {"IF", "ID", "EX", "MEM", "WB"};
        String[] instrs = {"LW  R1, 0(R0)", "ADD R2, R3, R4", "SUB R5, R6, R7", "SW  R8, 4(R0)"};

        for (int i = 0; i < instrs.length; i++) {
            StringBuilder row = new StringBuilder(String.format("%-15s|", instrs[i]));
            for (int c = 0; c < i; c++) row.append("    |");
            for (String s : stages) row.append(String.format(" %-3s|", s));
            System.out.println(row);
        }
    }
}`,
            output: `LW  R1, 0(R0)  | IF | ID | EX | MEM| WB |
ADD R2, R3, R4 |    | IF | ID | EX | MEM| WB |
SUB R5, R6, R7 |    |    | IF | ID | EX | MEM| WB |
SW  R8, 4(R0)  |    |    |    | IF | ID | EX | MEM| WB |`
          }
        ],
        complexity: {
          timeBest: "Ideal CPI = 1.0 (all 5 stages stay 100% occupied after Cycle 5!)",
          timeAverage: "Real scalar RISC CPI ~ 1.1–1.4 after Load-Use & Branch stalls",
          timeWorst: "Cache misses & branch flushes push effective CPI up",
          space: "4 pipeline register banks (`IF/ID` ~64b, `ID/EX` ~150b, `EX/MEM` ~110b, `MEM/WB` ~75b)",
          notes: "Notice Cycle 4 above: `LW` is in `MEM` (D-Cache) simultaneously while `SW` is in `IF` (I-Cache)!"
        },
        prosCons: {
          advantages: [
            "Clean, symmetric stage latencies minimize wasted slack across RISC Load/Store ops",
            "Direct support for EX/MEM -> EX forwarding and half-cycle register file access"
          ],
          disadvantages: [
            "Cannot avoid a 1-cycle Load-Use bubble even WITH forwarding (`LW` finishes in Stage 4, too late for Stage 3 of the very next op!)"
          ],
          useCases: [
            "Classic MIPS R2000/R3000, RISC-V educational cores (`RV32I`), foundation of modern ARM/x86 execution pipes"
          ]
        },
        examPoints: [
          "Why does a Load-Store ISA keep `WB` separate from `MEM`? So **ALL instructions follow the exact 5-stage shape** (`ALU` simply passes `MEM` as no-op) without structural write-port clashes!",
          "**Pipeline Control Bug Check**: Register `Rd` index MUST travel inside `ID/EX -> EX/MEM -> MEM/WB` so `WB` doesn't accidentally write into the *newer* instruction's `Rd` sitting in `IF/ID`!",
          "Separate **L1 I-Cache and D-Cache** prevent the Structural Hazard between `IF` (Stage 1) and `MEM` (Stage 4)."
        ],
        relatedConceptIds: ["coa-pipe-intro", "coa-pipe-hazards", "coa-pipe-stalls-forwarding"],
        quickRevision: [
          {
            id: "qr-coa-5s-1",
            type: "Conceptual",
            question: "Which two stages of the classic 5-stage pipeline would collide on a **Structural Hazard** if the CPU had ONLY a single unified L1 Cache instead of separate I-Cache and D-Cache?",
            answer: "**Stage 1 (`IF`)** fetching an instruction and **Stage 4 (`MEM`)** executing a `LW`/`SW` data access!",
            explanation: "Every time a `LW` reaches Cycle 4 (`MEM`), a fourth instruction behind it is in `IF` needing the exact same memory port."
          },
          {
            id: "qr-coa-5s-2",
            type: "Technical",
            question: "Which stage calculates the target memory address (`Base + Offset`) for a Load/Store instruction like `LW R1, 8(R2)`?",
            answer: "**Stage 3 (`EX`)** uses the ALU to compute `R2 + 8` before passing the address to Stage 4 (`MEM`).",
            explanation: "The ALU serves double duty: arithmetic math on R-type ops and address calculation on Loads/Stores."
          }
        ]
      },
      {
        id: "coa-pipe-hazards",
        title: "Pipeline Hazards: Structural, Data (RAW / WAR / WAW) & Control",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Pipeline Hazards",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **Pipeline Hazard** is any hardware or dependency condition preventing the next instruction in the instruction stream from advancing in its assigned clock cycle without producing wrong results—grouped strictly into **Structural**, **Data (`RAW`, `WAR`, `WAW`)**, and **Control** hazards.",
        whyItExists:
          "Sequential code assumes instruction `I1` finishes completely before `I2` starts. Overlapping 5 instructions simultaneously breaks those assumptions whenever two in-flight instructions touch the same hardware unit, share a register, or depend on an unresolved branch.",
        howItWorks:
          "1. **Structural Hazard (Resource Clash)**: Two in-flight stages require the exact same hardware resource simultaneously (e.g., single unified RAM port hit by `IF` + `MEM`, or 1 non-pipelined divider). *Fix*: Duplicate hardware (`I$` + `D$`, dual-port RegFile).\n2. **Data Hazard (Register Dependency between `I1` followed by `I2`)**:\n   - **RAW (Read-After-Write — True Dependency!)**: `I2` reads register written by `I1` BEFORE `I1` writes it (`I1: ADD R1, R2, R3; I2: SUB R4, R1, R5`). The ONLY real dependency!\n   - **WAR (Write-After-Read — Anti-Dependency)**: `I2` writes a register *before* earlier `I1` finishes reading it (**only happens in Out-of-Order / deep write pipelines**—never in strict in-order 5-stage!). Fixed by **Register Renaming**.\n   - **WAW (Write-After-Write — Output Dependency)**: `I2` overwrites `R1` before slower `I1` finishes writing `R1` (OoO / variable-latency pipes). Fixed by **Register Renaming**.\n3. **Control (Branch) Hazard**: Fetching instructions after `BEQ`/`JMP` before the branch outcome/target PC is known -> wrong-path instructions must be flushed!",
        keyDetails: [
          "**True vs Name Dependencies**: **RAW** is a **TRUE data dependency** (value actually flows `I1 -> I2`—cannot be eliminated by renaming, only forwarded or stalled!). **WAR** and **WAW** are **false name dependencies** cured 100% by **Register Renaming**!",
          "**In-Order 5-Stage Law**: Strictly in-order 5-stage pipelines (where reads always happen in `ID` and writes always happen in `WB`) ONLY suffer **RAW** data hazards—never WAR or WAW!",
          "**Always-Check Pairs**: Compare `I_{i}`'s destination **`Rd`** against `I_{i+1}, I_{i+2}`'s source registers **`Rs1, Rs2`**!"
        ],
        workedExample: {
          title: "Classifying Every Dependency (`RAW`, `WAR`, `WAW`) in a 3-Instruction Block",
          scenario:
            "`I1: ADD R1, R2, R3` | `I2: SUB R4, R1, R5` | `I3: MUL R1, R4, R6`.",
          expectedOutcome:
            "- `I1 -> I2` on **`R1`**: `I1` writes `R1`, `I2` reads `R1` -> **RAW (True Data Hazard)**!\n- `I2 -> I3` on **`R4`**: `I2` writes `R4`, `I3` reads `R4` -> **RAW (True Data Hazard)**!\n- `I2 -> I3` on nothing? Wait: check `I1 -> I3` on **`R1`**: both write `R1` -> **WAW (Output Dependency)**!\n- If `I4: ADD R5, R7, R8` ran after `I2`: `I2` reads `R5`, `I4` writes `R5` -> **WAR (Anti-Dependency)**!"
        },
        visual: {
          title: "Taxonomy of the 3 Pipeline Hazard Families",
          caption: "Hardware conflicts cause Structural hazards; Register edges cause Data hazards; Branches cause Control hazards.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "struct", title: "1. Structural Hazard", subtitle: "Hardware Clash", items: ["Single memory port", "Non-pipelined FPU", "Fix: Separate I$ / D$"], tone: "warn" },
              { id: "data", title: "2. Data Hazard", subtitle: "RAW / WAR / WAW", items: ["RAW: True (Forward/Stall)", "WAR/WAW: Name only (Rename!)", "5-stage has RAW only"], tone: "error" },
              { id: "ctrl", title: "3. Control Hazard", subtitle: "Branch / Jump PC?", items: ["Unknown target at IF", "Fix: Branch Predictor + Flush"], tone: "accent" }
            ],
            links: [
              { from: "struct", to: "data", label: "" },
              { from: "data", to: "ctrl", label: "" }
            ]
          },
          components: [
            { label: "RAW (True Dependency)", desc: "Cannot skip data production—requires Forwarding wire or Stall bubble." },
            { label: "WAR & WAW (False)", desc: "Eliminated cleanly in superscalar Out-of-Order cores via Register Renaming (`P0..P180`)." }
          ],
          walkthroughSteps: [
            "Check if two stages fight over the same physical unit (**Structural**).",
            "Compare destinations vs sources across adjacent instructions (`RAW`, `WAR`, `WAW` **Data**).",
            "Flag conditional jumps/calls whose next `PC` is unknown during Fetch (**Control**)."
          ]
        },
        examples: [
          {
            title: "Static Instruction Dependency Analyzer (`RAW`, `WAR`, `WAW`) (Java)",
            description: "Automatically detects all true and false register dependencies between instruction sequences.",
            language: "java",
            code: `import java.util.*;

public class HazardAnalyzer {
    record Instr(String name, String dst, String src1, String src2) {}

    public static void main(String[] args) {
        Instr[] prog = {
            new Instr("I1: ADD", "R1", "R2", "R3"),
            new Instr("I2: SUB", "R4", "R1", "R5"),
            new Instr("I3: MUL", "R1", "R4", "R6")
        };
        for (int i = 0; i < prog.length; i++) {
            for (int j = i + 1; j < prog.length; j++) {
                Instr a = prog[i], b = prog[j];
                if (a.dst.equals(b.src1) || a.dst.equals(b.src2))
                    System.out.println("RAW (True) : " + a.name + " -> " + b.name + " on " + a.dst);
                if (b.dst.equals(a.src1) || b.dst.equals(a.src2))
                    System.out.println("WAR (Anti) : " + a.name + " -> " + b.name + " on " + b.dst);
                if (a.dst.equals(b.dst))
                    System.out.println("WAW (Out)  : " + a.name + " -> " + b.name + " on " + a.dst);
            }
        }
    }
}`,
            output: `RAW (True) : I1: ADD -> I2: SUB on R1
WAW (Out)  : I1: ADD -> I3: MUL on R1
RAW (True) : I2: SUB -> I3: MUL on R4`
          }
        ],
        complexity: {
          timeBest: "0 extra cycles if independent instructions fill slots cleanly",
          timeAverage: "Unresolved hazards insert 1–3 stall/flush bubbles each",
          timeWorst: "Deep mispredict flush wastes full front-end depth (~14+ cycles on modern x86/ARM)",
          space: "Register Alias Table (RAT) maps architectural names to physical rename registers",
          notes: "RAR (Read-After-Read) is NEVER a hazard—multiple instructions can read the same constant register safely in any order!"
        },
        prosCons: {
          advantages: [
            "Formalizing hazards lets hardware eliminate them systematically via forwarding, renaming, and prediction"
          ],
          disadvantages: [
            "Every missed dependency silently corrupts registers—hardware hazard detection interlocks are mandatory"
          ],
          useCases: [
            "CPU datapath design, compiler instruction scheduling (`-O2`), Out-of-Order superscalar cores"
          ]
        },
        examPoints: [
          "**RAR (Read-After-Read)** is **NOT** a hazard!",
          "**RAW** = True Dependency; **WAR** = Anti-Dependency; **WAW** = Output Dependency (**WAR & WAW are eliminated 100% by Register Renaming**).",
          "A strict **in-order 5-stage RISC pipeline (`IF-ID-EX-MEM-WB`)** can experience **ONLY RAW** data hazards (never WAR or WAW)."
        ],
        relatedConceptIds: ["coa-pipe-stalls-forwarding", "coa-pipe-5stage", "coa-pipe-branch-prediction"],
        quickRevision: [
          {
            id: "qr-coa-haz-1",
            type: "Conceptual",
            question: "Why can **WAR** and **WAW** dependencies be eliminated completely by hardware **Register Renaming**, whereas **RAW** cannot?",
            answer: "WAR and WAW exist purely because two unrelated chains happened to reuse the same register *name* (`R1`), whereas **RAW** represents a real producer-to-consumer data value flow.",
            explanation: "Assigning separate physical registers breaks name collisions instantly without altering semantics."
          },
          {
            id: "qr-coa-haz-2",
            type: "Output-Based",
            question: "Identify ALL hazards between: `I1: ADD R1, R2, R3` followed immediately by `I2: SUB R2, R1, R4`.",
            answer: "**RAW** on `R1` (`I1` writes `R1`, `I2` reads `R1`), AND **WAR** on `R2` (`I1` reads `R2`, `I2` writes `R2`) — harmless in strict in-order 5-stage, dangerous in Out-of-Order!",
            explanation: "Both instructions touch `R1` (`W->R`) and `R2` (`R->W`) simultaneously."
          }
        ]
      },
      {
        id: "coa-pipe-stalls-forwarding",
        title: "Hazard Resolution: Pipeline Stalls (Bubbles) vs Data Forwarding (Bypassing)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Hazard Mitigation",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "To safely resolve a **RAW Data Hazard** (`I1 -> I2`), hardware either inserts idle **Pipeline Stalls (NOP Bubbles)** pausing `I2` until `I1` finishes **Write-Back (`WB`)**, OR adds **Data Forwarding (Bypassing)** wires routing `I1`'s already-computed result straight from `EX/MEM` or `MEM/WB` latches directly into `I2`'s ALU inputs in `EX`!",
        whyItExists:
          "Waiting all the way until `I1` completes `WB` stalls dependent instructions by **2 full clock cycles** (halving throughput!). Because ALU operations ALREADY finish computing the exact answer at the end of Stage 3 (`EX`), forwarding delivers it instantaneously with **ZERO stalls**!",
        howItWorks:
          "1. **Without Forwarding**: `I1 (ADD)` finishes `WB` in Cycle 5 (first half). Dependent `I2 (SUB)` must freeze `IF` & `ID` for **2 stall cycles (`NOP`s)** before reading `R1` safely (or **2 stalls** if half-cycle write/read, **3 stalls** if separate cycles!).\n2. **With Data Forwarding (`EX/MEM -> EX` and `MEM/WB -> EX`)**:\n   - **ALU -> ALU Back-to-Back (`ADD -> SUB`)**: `ADD` computes `R1` at end of Cycle 3 (`EX`); `EX/MEM -> EX` forwarding mux feeds `R1` straight into `SUB`'s ALU at start of Cycle 4 -> **0 stalls!**\n   - **Load-Use Hazard (`LW R1 -> ADD R4, R1, R2`)**: **CRITICAL EXAM EXCEPTION!** `LW` doesn't retrieve RAM data until the end of Stage 4 (**`MEM`**), AFTER `ADD` already entered Stage 3 (**`EX`**)! Even WITH full forwarding, a dependent instruction right after `LW` MUST insert **1 mandatory Load-Use Stall Bubble** (`MEM/WB -> EX` forwards after 1 bubble)! *(Fix in software: compiler schedules an independent op right after `LW`!)*",
        keyDetails: [
          "**The Single Golden Rule of Forwarding**: **Forwarding eliminates ALL ALU-to-ALU stalls (`0 stalls`), BUT a Load-Use hazard (`LW` -> immediate consumer) STILL suffers `1 mandatory stall cycle`!**",
          "**Can't Travel Backwards in Time**: Arrows in a pipeline timing grid can only go **down-and-right** or **straight-down vertically**—never leftwards backwards in clock cycles! That visually proves why `LW` (ready after `MEM` end of C4) cannot feed `ADD`'s `EX` (start of C4) without 1 stall pushing `ADD.EX` to C5!",
          "**Compiler Instruction Scheduling**: Simply swapping an independent instruction right between `LW` and its dependent consumer removes that 1-cycle stall bubble for free!"
        ],
        workedExample: {
          title: "Comparing Cycles for `LW R1, 0(R2)` Followed Directly by `ADD R3, R1, R4`",
          scenario:
            "Compare execution with (a) **No Forwarding** (half-cycle RF), (b) **Full Forwarding (`EX/MEM` + `MEM/WB`)**, and (c) **Full Forwarding + 1 Independent Op Scheduled After `LW`**.",
          expectedOutcome:
            "(a) **No Forwarding**: `ADD` stalls **2 cycles** in `ID` waiting for `LW`'s `WB` (`8 total cycles` instead of `6`).\n(b) **With Forwarding**: **Hazard Detection Unit** stalls `ADD` **1 cycle** so `LW`'s `MEM` forwards cleanly from `MEM/WB` into `ADD`'s `EX` in Cycle 5 (`7 total cycles`).\n(c) **Reordered independent op between `LW` & `ADD`**: **0 stalls!**"
        },
        visual: {
          title: "ALU-ALU (0 Stalls) vs Load-Use Hazard (1 Mandatory Stall) With Forwarding",
          caption: "ALU produces its result after Stage 3 (EX) -> 0 stalls; `LW` produces memory data only after Stage 4 (MEM) -> 1 bubble.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Clock Cycles (C1 .. C7)",
            rows: [
              { lane: "LW  R1, 0(R2)", segments: [{ label: "IF", startPct: 0, widthPct: 14, tone: "accent" }, { label: "ID", startPct: 14, widthPct: 14, tone: "neutral" }, { label: "EX", startPct: 28, widthPct: 14, tone: "neutral" }, { label: "MEM ✓", startPct: 42, widthPct: 14, tone: "success" }, { label: "WB", startPct: 56, widthPct: 14, tone: "dim" }] },
              { lane: "ADD R3, R1, R4", segments: [{ label: "IF", startPct: 14, widthPct: 14, tone: "accent" }, { label: "ID", startPct: 28, widthPct: 14, tone: "neutral" }, { label: "BUBBLE", startPct: 42, widthPct: 14, tone: "error" }, { label: "EX ← MEM", startPct: 56, widthPct: 14, tone: "warn" }, { label: "MEM", startPct: 70, widthPct: 14, tone: "neutral" }, { label: "WB", startPct: 84, widthPct: 14, tone: "success" }] }
            ]
          },
          components: [
            { label: "1-Cycle Stall Bubble", desc: "Required because `LW`'s `MEM` finishes at end of C4—putting `ADD.EX` at C5." },
            { label: "Forwarding Unit Multiplexers", desc: "Muxes select between Register File, `EX/MEM.AluRes`, and `MEM/WB.Data` automatically." }
          ],
          walkthroughSteps: [
            "`LW R1` does not read memory data until end of Cycle 4 (`MEM` stage).",
            "Hazard Detection Unit detects `ID/EX.MemRead && (ID/EX.Rt == IF/ID.Rs)`, freezes `PC` and `IF/ID`, and injects 1 `NOP` bubble at Cycle 4.",
            "At start of Cycle 5, `MEM/WB` forwards the newly loaded `R1` directly into `ADD`'s ALU in `EX`!"
          ]
        },
        examples: [
          {
            title: "Compiler Load-Use Hazard Elimination via Instruction Scheduling (C pseudo-trace)",
            description: "Reordering independent `SUB` into the Load-Use delay slot removes 1 stall bubble at zero hardware cost.",
            language: "c",
            code: `#include <stdio.h>

int main() {
    // BAD (1 stall bubble between LW R1 and ADD using R1):
    //   LW  R1, 0(R2)
    //   ADD R3, R1, R4  <- stalls 1 cycle waiting for R1 from MEM!
    //   SUB R5, R6, R7

    // SCHEDULED (0 stalls! SUB runs during LW's MEM wait!):
    //   LW  R1, 0(R2)
    //   SUB R5, R6, R7  <- independent! fills delay slot cleanly
    //   ADD R3, R1, R4  <- R1 ready in MEM/WB at exact moment EX needs it!
    printf("Load-Use Stall Cycles: Unscheduled = 1, Compiler-Scheduled = 0\\n");
    return 0;
}`,
            output: `Load-Use Stall Cycles: Unscheduled = 1, Compiler-Scheduled = 0`
          }
        ],
        complexity: {
          timeBest: "0 stalls on ALU->ALU RAW dependencies with forwarding",
          timeAverage: "1 stall per unscheduled Load-Use dependency",
          timeWorst: "2–3 stalls per RAW dependency on legacy pipelines WITHOUT forwarding hardware",
          space: "2 Forwarding Muxes + Forwarding & Hazard Detection combinational control logic",
          notes: "Forwarding prioritizes `EX/MEM` over `MEM/WB` when BOTH match `Rs` (always pick the newer/closer writer!)."
        },
        prosCons: {
          advantages: [
            "Eliminates >80% of pipeline stalls across arithmetic code cleanly inside existing clock speed"
          ],
          disadvantages: [
            "Long forwarding mux wires across chip area can constrain peak clock frequency on mega-wide CPUs",
            "Cannot remove the 1-cycle stall after a `LW` read without compiler scheduling or Out-of-Order execution"
          ],
          useCases: [
            "RISC/MIPS/RISC-V pipelined datapaths, compiler `-O2` instruction scheduling passes"
          ]
        },
        examPoints: [
          "**ALU-to-ALU (`ADD -> SUB`)**: **2 stalls WITHOUT forwarding**, **`0` stalls WITH forwarding**!",
          "**Load-Use (`LW -> ADD`)**: **2 stalls WITHOUT forwarding**, **`1` stall EVEN WITH forwarding**!",
          "Priority rule when `EX/MEM.Rd == ID/EX.Rs` AND `MEM/WB.Rd == ID/EX.Rs` simultaneously (e.g. `R1=10; R1=20; use R1`): always forward from **`EX/MEM` (most recent value!)**, NOT `MEM/WB`!"
        ],
        relatedConceptIds: ["coa-pipe-hazards", "coa-pipe-5stage", "coa-pipe-branch-prediction"],
        quickRevision: [
          {
            id: "qr-coa-fwd-1",
            type: "Output-Based",
            question: "How many stall cycles occur on `I1: ADD R1, R2, R3; I2: SUB R4, R1, R5; I3: AND R6, R1, R7` in a 5-stage pipeline **WITH full data forwarding**?",
            answer: "**`0` stall cycles!** (`EX/MEM` feeds `I2` directly in C4, and `MEM/WB` feeds `I3` directly in C5!).",
            explanation: "Both `I2` and `I3` receive `R1` via bypass wires before `I1` finishes `WB`."
          },
          {
            id: "qr-coa-fwd-2",
            type: "Conceptual",
            question: "Why can't forwarding eliminate the 1-cycle stall when `ADD` immediately follows `LW` (`LW R1, 0(R2); ADD R3, R1, R4`)?",
            answer: "Because `LW` does not obtain memory data until the **end of Stage 4 (`MEM`)**, whereas `ADD` needs `R1` at the **start of Stage 3 (`EX`)**—you cannot forward data backward in time!",
            explanation: "One bubble shifts `ADD.EX` forward by 1 clock so `MEM/WB -> EX` aligns cleanly."
          }
        ]
      },
      {
        id: "coa-pipe-branch-prediction",
        title: "Branch Prediction: Static vs Dynamic 2-Bit Predictor & BTB",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Hazard Mitigation",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Branch Prediction** predicts early during **Fetch (`IF`)** whether a conditional branch (`BEQ`, `BNE`) will be **Taken** or **Not-Taken**—together with a **Branch Target Buffer (BTB)** caching the destination `PC`—so the pipeline keeps streaming instructions smoothly instead of freezing every branch.",
        whyItExists:
          "Roughly 1 in every 5–6 instructions is a branch! Stalling 2–15 cycles on every unresolved branch would cut CPU throughput in half; a 95%+ accurate predictor preserves nearly full superscalar speed.",
        howItWorks:
          "1. **Mispredict Flush Cost**: If prediction was wrong, hardware invalidates speculatively fetched instructions and restarts from the correct `PC` (**Branch Penalty cycles**).\n2. **Static Schemes**: Predict **Always Not-Taken** (easy—just keep fetching `PC + 4`!) or **BTFNT** (*Backward Taken, Forward Not-Taken* — loops jump backwards!).\n3. **1-Bit Predictor Flaw**: Stores last outcome (`T` or `NT`). On an inner `for` loop (`T, T, T, T, NT`), it mispredicts **TWICE per loop pass**: once exiting the loop (`NT`), AND again upon re-entering on the next outer iteration!\n4. **2-Bit Saturating Counter (BHT)**: 4 states (`00 Strongly NT`, `01 Weakly NT`, `10 Weakly T`, `11 Strongly T`). Must be **wrong TWICE in a row** (`11 -> 10 -> 01`) to flip prediction -> drops inner-loop exit glitches cleanly down to just **1 miss per loop pass!**\n5. **Branch Target Buffer (BTB)**: Tiny cache indexed by `Branch PC` returning target address directly inside **`IF`**, avoiding even a 1-cycle target calculation bubble!",
        keyDetails: [
          "**1-Bit vs 2-Bit Inner Loop Trap**: For a `for` loop executing 10 times inside an outer loop, **1-bit mispredicts 2 times** per outer pass (`80%` on 10 iters), whereas **2-bit mispredicts ONLY 1 time** (at final loop exit: `90%`!).",
          "**BTB Solves the Other Half**: Knowing \"Taken\" in `IF` isn't enough if you don't know *where* to jump yet! **BTB** supplies the target `PC` at Cycle 1 (`IF`), eliminating taken-branch target stalls!",
          "**Security Side-Channel Note**: Speculative execution past unresolved branches touches cache lines before flushing—the root mechanism behind **Spectre** side-channel leaks!"
        ],
        workedExample: {
          title: "Tracing 2-Bit Saturating Counter Across Loop `T, T, T, NT, T` (Start `10 Weakly Taken`)",
          scenario:
            "Initial state = `10` (Predict **Taken**). Actual branch outcomes: `T, T, T, NT, T` (one inner 4-iteration loop exit + re-entry!).",
          expectedOutcome:
            "1. `T`: Predict **T ✓**, state `10 -> 11` (`Strongly T`).\n2. `T`: Predict **T ✓**, stays `11`.\n3. `T`: Predict **T ✓**, stays `11`.\n4. `NT` (loop exit): Predict **T ✗ (1 miss)**, state moves ONLY `11 -> 10` (`Weakly T`)!\n5. `T` (re-enter loop!): Because state stayed `10`, predicts **T ✓ (NO re-entry miss!)**, returns `10 -> 11`!"
        },
        visual: {
          title: "2-Bit Saturating Counter State Machine (`BHT` Hysteresis)",
          caption: "Hysteresis prevents a single anomalous loop exit (`NT`) from flipping prediction back to Not-Taken.",
          spec: {
            kind: "graph",
            directed: true,
            nodes: [
              { id: "s00", x: 55, y: 110, label: "00", sub: "Strongly NT" },
              { id: "s01", x: 145, y: 110, label: "01", sub: "Weakly NT", highlight: "warn" },
              { id: "s10", x: 245, y: 110, label: "10", sub: "Weakly Taken", highlight: "accent" },
              { id: "s11", x: 335, y: 110, label: "11", sub: "Strongly Taken", highlight: "success" }
            ],
            edges: [
              { from: "s00", to: "s01", weight: "T" },
              { from: "s01", to: "s10", weight: "T", highlight: true },
              { from: "s10", to: "s11", weight: "T", highlight: true },
              { from: "s11", to: "s10", weight: "NT (loop exit)", dashed: true },
              { from: "s10", to: "s01", weight: "NT", dashed: true },
              { from: "s01", to: "s00", weight: "NT", dashed: true }
            ]
          },
          components: [
            { label: "Hysteresis Buffer (`11 <-> 10`)", desc: "One `NT` exit decrements `11 -> 10`, still predicting **Taken** cleanly when loop re-enters!" },
            { label: "BTB + BHT Pair", desc: "BHT answers *Should we jump?*; BTB answers *Jump to what PC?* simultaneously in `IF`." }
          ],
          walkthroughSteps: [
            "States `00, 01` predict **Not Taken**; states `10, 11` predict **Taken**.",
            "Every actual `Taken` outcome increments saturating at `11`; every `Not Taken` decrements saturating at `00`.",
            "Because `11 -> 10` stays inside the Taken half, inner-loop exits never cause a second penalty on re-entry!"
          ]
        },
        examples: [
          {
            title: "Comparing 1-Bit vs 2-Bit Predictor Accuracy on Nested Loop Trace (Java)",
            description: "Simulates repeated 5-iteration inner loop exits showing exact misprediction difference.",
            language: "java",
            code: `public class BranchPredictorSim {
    public static void main(String[] args) {
        // 3 outer passes, each running loop branch T,T,T,T,NT:
        char[] trace = {'T','T','T','T','N', 'T','T','T','T','N', 'T','T','T','T','N'};

        boolean pred1 = true;
        int miss1 = 0;
        for (char c : trace) {
            boolean actual = (c == 'T');
            if (pred1 != actual) miss1++;
            pred1 = actual;
        }

        int ctr2 = 3; // 11 = Strongly Taken
        int miss2 = 0;
        for (char c : trace) {
            boolean actual = (c == 'T');
            boolean pred2 = (ctr2 >= 2);
            if (pred2 != actual) miss2++;
            if (actual && ctr2 < 3) ctr2++;
            else if (!actual && ctr2 > 0) ctr2--;
        }

        System.out.println("Mispredictions -> 1-bit: " + miss1 + " vs 2-bit: " + miss2);
    }
}`,
            output: `Mispredictions -> 1-bit: 5 vs 2-bit: 3`
          }
        ],
        complexity: {
          timeBest: "0 branch stalls on correct BTB + BHT prediction!",
          timeAverage: "Modern TAGE predictors achieve ~99% accuracy across mixed workloads",
          timeWorst: "Misprediction flushes all speculative instructions between `IF` and branch resolution stage",
          space: "Tiny on-chip BHT/BTB SRAM arrays (few KB per core)",
          notes: "Writing branchless code (conditional moves `CMOV` / bitwise selection) eliminates mispredictions cleanly on 50/50 random `if` data!"
        },
        prosCons: {
          advantages: [
            "2-bit hysteresis removes double-mispredict penalties on nested loop boundaries",
            "Branchless `CMOV` / sorted arrays drastically cut mispredictions on data-dependent branches"
          ],
          disadvantages: [
            "Speculative execution past mispredicted branches wastes energy and enabled Spectre cache side-channels"
          ],
          useCases: [
            "All high-performance CPUs (x86/ARM TAGE predictors), explaining why **sorting an array speeds up `if (a[i] >= 128)` loops by 3–5x!**"
          ]
        },
        examPoints: [
          "Exact reason **2-Bit Predictor beats 1-Bit Predictor**: prevents mispredicting **twice** per loop execution (`exit` + `re-entry`).",
          "Moving branch comparison earlier from `MEM` to `ID` reduces unresolved branch stall penalty from 3 cycles down to **1 cycle** (at the cost of needing forwarding into `ID`!).",
          "Historical RISC (**MIPS Delay Slot**): executes the single instruction *physically right after* a branch unconditionally before jumping—now deprecated in modern superscalars like RISC-V."
        ],
        relatedConceptIds: ["coa-pipe-hazards", "coa-pipe-stalls-forwarding", "coa-pipe-performance"],
        quickRevision: [
          {
            id: "qr-coa-bp-1",
            type: "Output-Based",
            question: "An inner loop executes 100 times (`99 Taken, 1 Not-Taken`), wrapped inside an outer loop repeating 50 times (`5,000` branches total). How many mispredictions do a **1-bit** vs **2-bit** predictor incur (starting Strongly Taken)?",
            answer: "**1-bit**: `1 + 49 * 2 = 99 misses` (2 misses on iterations 2..50: loop exit AND re-entry!). **2-bit**: `50 misses` (1 miss per outer pass at exit only!).",
            explanation: "2-bit hysteresis keeps state at `10 (Weakly Taken)` after each loop exit so re-entry hits 100%."
          },
          {
            id: "qr-coa-bp-2",
            type: "Conceptual",
            question: "What additional piece of hardware must accompany a Branch History Table (BHT) so `IF` can immediately jump to a Taken branch in Cycle 1 without waiting for `ID`/`EX` target math?",
            answer: "A **Branch Target Buffer (BTB)** storing cached `(Branch PC -> Target PC)` pairs.",
            explanation: "BHT predicts direction (`T/NT`), while BTB supplies the actual jump destination address."
          }
        ]
      },
      {
        id: "coa-pipe-performance",
        title: "Pipeline Speedup, CPI Analysis, Efficiency & Superscalar ILP",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Pipeline Performance",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Pipeline Performance Analysis** quantifies exact acceleration via **Speedup ($S$)**, **Effective CPI ($1 + \\text{Stall Cycles/Instr}$)**, **Pipeline Efficiency ($S / k$)**, and **Superscalar Issue Width ($W$)** fetching/retiring multiple instructions per clock cycle (**$CPI < 1$, $IPC > 1$**).",
        whyItExists:
          "Adding stages blindly raises hazard penalties (`BranchStalls`, `LoadUseStalls`) and latch overhead—potentially making a deeper pipeline *slower*! Quantitative CPI math tells architects whether an optimization genuinely improves wall-clock runtime.",
        howItWorks:
          "1. **Effective CPI with Stalls**:\n   $\\text{CPI}_{\\text{pipe}} = 1 + \\text{Stall Cycles per Instruction}$ (where e.g. 20% branches * 10% mispredict * 3-cycle penalty = `+0.06 CPI`!).\n2. **Speedup Equation**:\n   $S = \\frac{\\text{CPI}_{\\text{unpipelined}} \\times T_{\\text{non}}}{\\text{CPI}_{\\text{pipe}} \\times T_p} = \\frac{T_{\\text{non}}}{(1 + \\text{Stalls}) \\cdot T_p}$ (if unpipelined runs 1 instruction in $T_{\\text{non}}$ cycles/ns; with equal clock cycles `T_non = k * T_p`, $S = \\frac{k}{1 + \\text{Stalls}}$!).\n3. **Pipeline Efficiency**: $\\eta = \\frac{\\text{Speedup}}{k}$ (hits $100\\%$ ONLY at infinite instructions and 0 stalls).\n4. **Superscalar & Out-of-Order (`ILP`)**: Fetch/decode $W = 2..8$ instructions/clock simultaneously (`Ideal CPI = 1 / W`), dynamically reordering independent instructions in a Reorder Buffer (**ROB**) via **Tomasulo's Algorithm / Register Renaming**!",
        keyDetails: [
          "**Clock Ratio Check**: Don't use `S = k / (1 + stalls)` blindly if **pipelined clock period $T_p$ differs from unpipelined $T_{\\text{non}} / k$**! Always multiply by `T_unpipelined / (CPI_pipe * T_p)` cleanly!",
          "**Superscalar Limits (`IPC` Wall)**: Hardware width $W = 4$ theoretically hits `IPC = 4`, yet real apps hit **true RAW chains and branch limits**, capping average single-thread IPC around `1.5 – 3.0` (which drove the shift to **Multicore**!).",
          "**VLIW vs Superscalar**: **Superscalar** schedules parallel ops dynamically in silicon (`x86/ARM`); **VLIW** packs fixed parallel bundles statically via the compiler (`Itanium`, DSPs)."
        ],
        workedExample: {
          title: "Calculating Net Speedup of 5-Stage Pipeline Under Real Branch & Load-Use Stalls",
          scenario:
            "Unpipelined CPU runs in `10 ns` (`CPI = 1` multi-stage = `5 * 2 ns`? Assume `T_non = 10 ns`, 5-stage pipeline runs at `T_p = 2.2 ns` including latches). Workload has **20% `LW`** (half suffer 1 stall!) and **15% Branches** (20% mispredicted with 2-cycle penalty).",
          expectedOutcome:
            "Load stalls/instr $= 0.20 \\times 0.5 \\times 1 = 0.10$. Branch stalls/instr $= 0.15 \\times 0.20 \\times 2 = 0.06$. $\\text{CPI}_{\\text{pipe}} = 1 + 0.10 + 0.06 = \\mathbf{1.16}$. Pipelined time/instr $= 1.16 \\times 2.2\\text{ ns} = \\mathbf{2.552\\text{ ns}}$. Net Speedup $= 10 / 2.552 = \\mathbf{3.92\\times}$ (out of theoretical `5x`, Efficiency = `78.4%`)!"
        },
        visual: {
          title: "Scalar (IPC ≤ 1) vs 2-Wide Superscalar (IPC ≤ 2) Pipeline Execution",
          caption: "Superscalar widens every stage so independent instructions execute side-by-side in the exact same clock.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Clock Ticks (C1 .. C6)",
            rows: [
              { lane: "Scalar ADD R1", segments: [{ label: "IF", startPct: 0, widthPct: 16, tone: "accent" }, { label: "ID", startPct: 16, widthPct: 16, tone: "neutral" }, { label: "EX", startPct: 32, widthPct: 16, tone: "warn" }, { label: "MEM", startPct: 48, widthPct: 16, tone: "neutral" }, { label: "WB", startPct: 64, widthPct: 16, tone: "success" }] },
              { lane: "Scalar XOR R5", segments: [{ label: "IF", startPct: 16, widthPct: 16, tone: "accent" }, { label: "ID", startPct: 32, widthPct: 16, tone: "neutral" }, { label: "EX", startPct: 48, widthPct: 16, tone: "warn" }, { label: "MEM", startPct: 64, widthPct: 16, tone: "neutral" }, { label: "WB", startPct: 80, widthPct: 16, tone: "success" }] },
              { lane: "2-Wide Pair (C1!)", segments: [{ label: "IF(ADD+XOR)", startPct: 0, widthPct: 18, tone: "accent" }, { label: "ID x2", startPct: 18, widthPct: 18, tone: "neutral" }, { label: "EX x2", startPct: 36, widthPct: 18, tone: "warn" }, { label: "MEM x2", startPct: 54, widthPct: 18, tone: "neutral" }, { label: "WB x2", startPct: 72, widthPct: 18, tone: "success" }] }
            ]
          },
          components: [
            { label: "CPI vs IPC", desc: "Scalar max `IPC = 1`; 2-Wide Superscalar achieves `IPC -> 2` (`CPI -> 0.5`) when independent." },
            { label: "Out-of-Order + ROB", desc: "Reorder Buffer ensures instructions still **commit architecturally in exact program order** despite out-of-order execution!" }
          ],
          walkthroughSteps: [
            "Scalar 5-stage retires at most 1 instruction per cycle (`CPI = 1 + stalls >= 1.0`).",
            "Multiply workload frequencies (`freq_i * stall_i`) to find exact `CPI_pipe` and real runtime `CPI_pipe * T_p`.",
            "Superscalar hardware issues multiple independent instructions simultaneously (`CPI < 1`), committing cleanly in-order via the Reorder Buffer."
          ]
        },
        examples: [
          {
            title: "Complete Pipeline CPI, Throughput & Efficiency Evaluator (Java)",
            description: "Computes real speedup, MIPS throughput, and efficiency accounting for stalls and latch time.",
            language: "java",
            code: `public class PipelinePerfCalc {
    public static void main(String[] args) {
        double unpipelinedNs = 10.0;
        int stages = 5;
        double pipeClockNs = 2.2;

        double loadStalls = 0.20 * 0.50 * 1.0;   // 20% LW, 50% load-use, 1 bubble
        double branchStalls = 0.15 * 0.20 * 2.0; // 15% branch, 20% mispredict, 2 penalty
        double cpi = 1.0 + loadStalls + branchStalls;

        double avgPipeNs = cpi * pipeClockNs;
        double speedup = unpipelinedNs / avgPipeNs;
        double efficiencyPct = (speedup / stages) * 100.0;

        System.out.printf("CPI=%.2f, AvgTime=%.3f ns, Speedup=%.2fx, Efficiency=%.1f%%%n",
                cpi, avgPipeNs, speedup, efficiencyPct);
    }
}`,
            output: `CPI=1.16, AvgTime=2.552 ns, Speedup=3.92x, Efficiency=78.4%`
          }
        ],
        complexity: {
          timeBest: "Scalar ideal CPI = 1.0; W-wide Superscalar ideal CPI = 1 / W",
          timeAverage: "CPI = 1.0 + sum(freq_i * penalty_i)",
          timeWorst: "Serialized cache-miss / dependent chain hits structural limits",
          space: "Multi-issue queues, ROB, Physical Register File, dual ALUs",
          notes: "Precise exceptions in Out-of-Order CPUs work solely because the Reorder Buffer (ROB) commits instructions in-order!"
        },
        prosCons: {
          advantages: [
            "Superscalar + Out-of-Order discovers hidden parallelism across sequential code automatically"
          ],
          disadvantages: [
            "Diminishing returns past 4–8 wide issue due to branch unpredictability and exponential wakeup/select power (`Power Wall`)"
          ],
          useCases: [
            "CPU microarchitecture benchmarking, analyzing pipeline IPC bottlenecks (`perf stat`)"
          ]
        },
        examPoints: [
          "Effective pipelined **CPI = `1 + Sum(Frequency_i × StallCycles_i)`**.",
          "**Speedup** = `(Unpipelined Instr Time) / (Pipelined CPI × Pipe Clock Period)`. Check whether clocks differ before dividing $k / \\text{CPI}$!",
          "Out-of-Order CPUs execute **Out-of-Order**, yet ALWAYS **Fetch In-Order** and **Commit (Retire) In-Order** via the Reorder Buffer (**ROB**) to preserve **precise exceptions**."
        ],
        relatedConceptIds: ["coa-pipe-intro", "coa-pipe-stalls-forwarding", "coa-cpu-isa-risc-cisc"],
        quickRevision: [
          {
            id: "qr-coa-perf-1",
            type: "Output-Based",
            question: "A balanced 4-stage pipeline shares identical clock cycles with an unpipelined machine (`CPI_unpipelined = 4`). Suppose 25% of instructions cause a 2-cycle stall (`0.25 * 2 = 0.5`). What is the **Speedup**?",
            answer: "`4 / (1 + 0.5) = 4 / 1.5 = 2.67x`.",
            explanation: "Unpipelined takes 4 cycles/instr; pipelined averages `1 + 0.5 = 1.5` cycles/instr -> `4 / 1.5 = 2.67x`."
          },
          {
            id: "qr-coa-perf-2",
            type: "Conceptual",
            question: "In an **Out-of-Order Superscalar** processor (like modern Intel Core / Apple Silicon), how does the CPU handle an illegal memory fault cleanly without corrupting registers modified by younger speculative instructions?",
            answer: "Younger instructions write only into temporary **Reorder Buffer (ROB)** / rename registers and are **flushed cleanly** unless older instructions retire without faults (**In-Order Commit**).",
            explanation: "In-order commit via ROB preserves exact sequential semantics and precise interrupts."
          }
        ]
      }
    ]
  }
];
