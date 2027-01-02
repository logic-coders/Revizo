import { CoreCSTopic } from "@/types/core-cs";

export const COA_NUMBERS_LOGIC_TOPICS: CoreCSTopic[] = [
  {
    id: "coa-t-num-systems",
    title: "Computer Fundamentals & Number Systems",
    moduleId: "coa-mod-fundamentals",
    moduleTitle: "Module 1 · Computer Fundamentals & Number Systems",
    summary:
      "Core hardware-software abstraction, five functional units, positional number systems, base conversions, 1's/2's complement signed arithmetic, fixed-point, and IEEE 754 floating-point encoding.",
    concepts: [
      {
        id: "coa-fundamentals",
        title: "Computer Architecture vs Organization & Stored-Program Concept",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Computer Fundamentals",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Computer Architecture** specifies the programmer-visible attributes of a machine (Instruction Set Architecture, register file, addressing modes, data types), whereas **Computer Organization** defines the underlying physical hardware implementation (control signals, datapath buses, cache topology, and pipeline stages).",
        whyItExists:
          "Decoupling the ISA contract from physical microarchitecture allows software compiled for an older CPU generation to run unchanged on newer, faster hardware designs.",
        howItWorks:
          "1. **Architecture (ISA Layer)**: Defines binary opcodes, word width (e.g., 64-bit), register names (`R0`–`R31`), and memory model.\n2. **Organization (Microarchitecture Layer)**: Realizes the ISA using ALUs, multiplexers, caches, and clock-driven control logic.\n3. **Stored-Program Concept (Von Neumann)**: Stores both binary machine instructions and operand data as bit patterns in addressable main memory.\n4. **Harvard Variant**: Physically separates Instruction Memory and Data Memory (used in L1 split caches) to eliminate shared-bus contention.",
        keyDetails: [
          "Two CPUs can share identical **Architecture** (e.g., x86-64) while having completely different **Organization** (e.g., an in-order embedded core vs an out-of-order superscalar desktop core).",
          "In a **Von Neumann** machine, a single external memory bus causes the **Von Neumann Bottleneck** when instruction fetch and data load compete in the same cycle.",
          "Modern processors use a **Modified Harvard Architecture** internally (split L1 I-Cache and L1 D-Cache) backed by unified Von Neumann DRAM."
        ],
        workedExample: {
          title: "Stored-Program Execution in Unified vs Split Memory",
          scenario:
            "A CPU stores instruction `ADD R1, R2` (`0x01120000`) at address `0x0010` and integer operand `42` (`0x0000002A`) at `0x0040`. Trace one fetch-and-data cycle on a single-bus Von Neumann core vs a split-L1 Harvard core.",
          expectedOutcome:
            "Von Neumann requires 2 sequential bus cycles (`0x0010` then `0x0040`); Modified Harvard fetches `0x0010` on the I-bus and reads `0x0040` on the D-bus simultaneously in 1 clock cycle."
        },
        visual: {
          title: "Architecture (ISA) vs Organization & Von Neumann / Harvard Buses",
          caption: "Programmer-visible ISA contract above physical datapath and memory bus layout.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "isa",
                title: "Architecture (ISA)",
                subtitle: "Programmer Contract",
                items: ["Opcodes: ADD, LOAD", "Registers: R0..R15", "Word Size: 32/64-bit"],
                tone: "accent"
              },
              {
                id: "org",
                title: "Organization (Hardware)",
                subtitle: "Physical Realization",
                items: ["ALU & Control Unit", "Split L1 I$/D$", "Bus Width & Pipelining"],
                tone: "success"
              },
              {
                id: "mem",
                title: "Memory Subsystem",
                subtitle: "Stored-Program Bit Patterns",
                items: ["0x0010: 0x01120000 (Code)", "0x0040: 0x0000002A (Data)"],
                tone: "warn"
              }
            ],
            links: [
              { from: "isa", to: "org", label: "Implemented by" },
              { from: "org", to: "mem", label: "Address/Data Bus", bidirectional: true }
            ]
          },
          components: [
            { label: "Architecture (ISA)", desc: "Binary interface visible to compilers and assembly programmers." },
            { label: "Organization", desc: "Transparent microarchitectural circuits executing ISA instructions." },
            { label: "Memory Subsystem", desc: "Holds both binary opcodes (`0x0010`) and numeric data (`0x0040`)." }
          ],
          walkthroughSteps: [
            "Compiler emits machine code targeting the ISA (e.g., `ADD R1, R2`) without knowing cache sizes or ALU adder type.",
            "Hardware Organization decodes the opcode and asserts control lines across its internal datapath.",
            "On a unified Von Neumann bus, reading `0x0010` and `0x0040` must be serialized; split L1 caches allow parallel access."
          ]
        },
        examples: [
          {
            title: "Same ISA, Different Microarchitecture",
            description: "Comparing two implementations of the RISC-V RV32I instruction `ADD x3, x1, x2`.",
            language: "text",
            code: `Instruction Binary (ISA): 0x002081B3  (ADD x3, x1, x2)
Core A (Single-Cycle Org): 1 slow clock cycle (20 ns), Ripple-Carry ALU, CPI = 1
Core B (5-Stage Pipelined Org): 5 fast clock stages (4 ns each), Carry-Lookahead ALU, peak throughput = 1 instr / 4 ns`,
            output: `Identical binary runs 5x faster on Core B without recompiling.`
          }
        ],
        complexity: {
          notes: "CPU Time = Instruction Count × CPI × Clock Cycle Time (Architecture sets IC; Organization sets CPI and Clock Cycle Time)."
        },
        prosCons: {
          advantages: [
            "Binary compatibility preserved across hardware generations",
            "Stored-program memory lets OS loaders and JIT compilers write executable code as data"
          ],
          disadvantages: [
            "Pure Von Neumann single-bus layout suffers severe memory bandwidth bottlenecks"
          ],
          useCases: [
            "Desktop/server CPUs (x86-64, ARM64) using Modified Harvard L1 caches",
            "Microcontrollers and DSPs using pure Harvard memory for deterministic timing"
          ]
        },
        comparisonTable: {
          title: "Computer Architecture vs Computer Organization",
          headers: ["Dimension", "Computer Architecture", "Computer Organization"],
          rows: [
            ["Focus", "What the computer does (logical behavior)", "How the hardware implements it (physical circuits)"],
            ["Visibility", "Visible to assembly programmers & compilers", "Transparent to programmers"],
            ["Examples", "Instruction set, addressing modes, register count", "Cache associativity, ALU adder type, bus width"]
          ]
        },
        examPoints: [
          "Architecture changes (like adding new instructions or changing register count) break binary compatibility; Organization changes (like doubling L2 cache or adding a pipeline stage) do not.",
          "Von Neumann Bottleneck specifically refers to sharing one bus between instruction fetch and data transfer."
        ],
        relatedConceptIds: ["coa-functional-units", "coa-cpu-registers", "coa-cpu-isa-risc-cisc"],
        quickRevision: [
          {
            id: "qr-coa-fund-1",
            type: "Conceptual",
            question: "Adding a 2-way set-associative L1 cache and a faster carry-lookahead adder changes which layer: Architecture or Organization?",
            answer: "Computer Organization.",
            explanation: "Neither change alters the programmer-visible ISA (opcodes, registers, or data types); only internal hardware speed and structure change."
          },
          {
            id: "qr-coa-fund-2",
            type: "Comparison",
            question: "How do modern CPUs avoid the Von Neumann Bottleneck while keeping unified external DRAM?",
            answer: "By using a Modified Harvard Architecture with separate L1 Instruction Cache (I-Cache) and L1 Data Cache (D-Cache).",
            explanation: "The CPU core fetches instructions and reads/writes data concurrently from split L1 caches, while L2/L3 and RAM remain unified."
          }
        ]
      },
      {
        id: "coa-functional-units",
        title: "Five Functional Units of a Computer",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Computer Fundamentals",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "Every general-purpose digital computer is structured into five cooperating **Functional Units**: the **Input Unit**, **Memory Unit**, **Arithmetic Logic Unit (ALU)**, **Control Unit (CU)**, and **Output Unit**.",
        whyItExists:
          "Partitioning computation into dedicated hardware subsystems separates external I/O, persistent bit storage, arithmetic transformation, and timing orchestration.",
        howItWorks:
          "1. **Input Unit**: Converts external human/sensor signals (keystrokes, network packets) into binary words stored in memory.\n2. **Memory Unit**: Stores instructions and data across fast primary RAM and slower secondary storage.\n3. **ALU**: Executes arithmetic (`+`, `-`, `*`) and bitwise logic (`AND`, `OR`, `XOR`, shifts) on register operands.\n4. **Control Unit (CU)**: Fetches instructions, decodes opcodes, and broadcasts timing/control signals (`MemRead`, `ALUOp`, `RegWrite`) to all other units.\n5. **Output Unit**: Translates processed binary words back into human-readable or actuator signals.",
        keyDetails: [
          "The **ALU** and **Control Unit** together form the **Central Processing Unit (CPU)**.",
          "The Control Unit does not compute arithmetic results itself; it orchestrates *when* and *where* data moves via control signals.",
          "Data always enters the CPU through the Memory Unit (or I/O mapped registers) before being operated on by the ALU."
        ],
        workedExample: {
          title: "Executing `C = A + B` Across the Five Units",
          scenario:
            "User enters `A = 15` (`0x0F`) and `B = 27` (`0x1B`). Memory stores `A` at `0x100`, `B` at `0x104`, and `C` at `0x108`.",
          expectedOutcome:
            "Input Unit writes `0x0F` (`0x100`) and `0x1B` (`0x104`) into Memory; CU issues load/add signals; ALU computes `15 + 27 = 42` (`0x2A`); result writes to `0x108` and Output Unit displays `42`."
        },
        visual: {
          title: "Interconnection of the Five Functional Units",
          caption: "Control signals (CU) coordinate data movement between Input, Memory, ALU, and Output.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "in", title: "Input Unit", subtitle: "Keyboard / Sensor", items: ["Encodes A=15, B=27"], tone: "neutral" },
              { id: "mem", title: "Memory Unit", subtitle: "RAM Storage", items: ["0x100: 0x0F", "0x104: 0x1B", "0x108: 0x2A"], tone: "warn" },
              { id: "cu", title: "Control Unit", subtitle: "Timing & Signals", items: ["Fetch & Decode", "MemRead / ALUOp"], tone: "accent" },
              { id: "alu", title: "ALU", subtitle: "Computation", items: ["0x0F + 0x1B = 0x2A"], tone: "success" },
              { id: "out", title: "Output Unit", subtitle: "Display / Printer", items: ["Decodes 42"], tone: "neutral" }
            ],
            links: [
              { from: "in", to: "mem", label: "Binary Input" },
              { from: "mem", to: "alu", label: "Operands", bidirectional: true },
              { from: "cu", to: "alu", label: "Control Signals" },
              { from: "mem", to: "out", label: "Result" }
            ]
          },
          components: [
            { label: "Input & Output Units", desc: "Boundary interfaces converting between external media and internal binary words." },
            { label: "Memory Unit", desc: "Holds instructions and operand data at byte/word addresses." },
            { label: "CU + ALU (CPU)", desc: "CU sequences operations while ALU computes arithmetic/logic results." }
          ],
          walkthroughSteps: [
            "Input Unit converts decimal `15` and `27` into binary (`0x0F`, `0x1B`) and places them in Memory.",
            "Control Unit fetches the `ADD` instruction and asserts `MemRead` to route operands to CPU registers.",
            "ALU executes `0x0F + 0x1B = 0x2A`, stores it back to `0x108`, and Output Unit renders `42`."
          ]
        },
        examples: [
          {
            title: "Control Signal Trace for Addition",
            description: "Stepwise activation of the five functional units.",
            language: "text",
            code: `Step 1 [Input -> Memory]:  M[0x100] <- 0x0F, M[0x104] <- 0x1B
Step 2 [CU -> Memory]:     Read M[0x100], M[0x104] into R1, R2
Step 3 [CU -> ALU]:        ALUOp = ADD -> R3 <- R1 + R2 (0x2A)
Step 4 [CU -> Memory]:     Write R3 to M[0x108]
Step 5 [Memory -> Output]: Output Unit prints 42`,
            output: `C = 42 (0x2A) stored at 0x108 and displayed.`
          }
        ],
        complexity: {
          notes: "Hardware throughput is bounded by the slowest unit in the path (typically main memory latency vs ALU nanosecond execution)."
        },
        prosCons: {
          advantages: [
            "Clean modular separation allows independent scaling of memory, I/O, and ALU",
            "Centralized Control Unit synchronizes parallel datapaths deterministically"
          ],
          disadvantages: [
            "Data transfers between Memory Unit and CPU dominate energy and latency"
          ],
          useCases: [
            "All general-purpose CPUs, embedded microcontrollers, and SoCs"
          ]
        },
        examPoints: [
          "The CPU consists strictly of the **ALU** and **Control Unit** (plus internal registers); Main Memory and I/O devices lie outside the CPU.",
          "The Control Unit generates timing and control signals for ALL five units, not just the ALU."
        ],
        relatedConceptIds: ["coa-fundamentals", "coa-cpu-registers", "coa-cpu-alu", "coa-cpu-control-unit"],
        quickRevision: [
          {
            id: "qr-coa-fu-1",
            type: "Conceptual",
            question: "Which two functional units together form the Central Processing Unit (CPU)?",
            answer: "The Arithmetic Logic Unit (ALU) and the Control Unit (CU) (along with CPU registers).",
            explanation: "Main memory and Input/Output units communicate with the CPU over system buses but are separate functional units."
          },
          {
            id: "qr-coa-fu-2",
            type: "Technical",
            question: "Which unit is responsible for issuing `MemRead` and `RegWrite` signals during instruction execution?",
            answer: "The Control Unit (CU).",
            explanation: "The CU decodes the instruction opcode and drives the control lines across memory, registers, and the ALU."
          }
        ]
      },
      {
        id: "coa-number-systems",
        title: "Positional Number Systems & Radix Representation",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Number Systems",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **positional number system** of **radix (base) $r$** represents any quantity using $r$ distinct digit symbols $\{0, 1, \dots, r-1\}$, where each digit's value is weighted by a power of $r$: $N = \sum_{i=-k}^{n-1} d_i \cdot r^i$.",
        whyItExists:
          "Digital transistors naturally distinguish two stable voltage levels (`0` and `1`), making base-2 foundational while bases 8 and 16 serve as compact human-readable notations for binary bit groups.",
        howItWorks:
          "1. **Radix ($r$)**: Determines both the symbol alphabet size and the positional multiplier.\n2. **Most Significant Digit (MSD)**: Leftmost non-zero digit carrying the highest weight ($r^{n-1}$).\n3. **Least Significant Digit (LSD)**: Rightmost integer digit carrying weight $r^0 = 1$ (or fractional digits $r^{-1}, r^{-2}, \dots$).\n4. **Polynomial Expansion**: Summing $d_i \cdot r^i$ across all positions directly evaluates any base-$r$ numeral in decimal.",
        keyDetails: [
          "An $n$-digit unsigned base-$r$ integer represents $r^n$ distinct values, from $0$ to $r^n - 1$.",
          "Increasing base $r$ reduces string length logarithmically ($\lceil \log_r N \rceil$ digits).",
          "Base-2 uses $1$ bit per digit; Base-8 groups $3$ bits per digit ($2^3=8$); Base-16 groups $4$ bits per digit ($2^4=16$)."
        ],
        workedExample: {
          title: "Evaluating Positional Weights of $235_8$",
          scenario:
            "Expand the octal number $(235)_8$ into its decimal value using radix polynomial weights.",
          expectedOutcome:
            "$2 \times 8^2 + 3 \times 8^1 + 5 \times 8^0 = 128 + 24 + 5 = 157_{10}$."
        },
        visual: {
          title: "Positional Weight Breakdown of (235)₈",
          caption: "Each digit multiplies a successive power of the radix r = 8.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "8² (64)", value: "2 → 128", highlight: "accent" },
              { index: "8¹ (8)", value: "3 → 24", highlight: "warn" },
              { index: "8⁰ (1)", value: "5 → 5", highlight: "success" }
            ],
            pointers: [
              { label: "MSD", cellIndex: 0, color: "accent" },
              { label: "LSD", cellIndex: 2, color: "success" }
            ],
            bracket: { from: 0, to: 2, label: "Sum = 128 + 24 + 5 = 157₁₀" }
          },
          components: [
            { label: "MSD (2 × 8²)", desc: "Most significant digit contributing 128 to the total." },
            { label: "Middle Digit (3 × 8¹)", desc: "Contributes 24." },
            { label: "LSD (5 × 8⁰)", desc: "Least significant digit contributing 5." }
          ],
          walkthroughSteps: [
            "Assign positional powers of base $r=8$ from right to left starting at $8^0$.",
            "Multiply each digit by its weight: $2\times 64 = 128$, $3\times 8 = 24$, $5\times 1 = 5$.",
            "Sum all weighted products to obtain $157_{10}$."
          ]
        },
        examples: [
          {
            title: "Radix Polynomial Evaluation in Python",
            description: "Evaluating an arbitrary base-r string without built-in shortcuts.",
            language: "python",
            code: `digits = "235"
base = 8
val = 0
for ch in digits:
    val = val * base + int(ch)
print(f"({digits})_{base} = {val}_10")`,
            output: `(235)_8 = 157_10`
          }
        ],
        complexity: {
          timeAverage: "O(d) Horner's method for d digits",
          space: "O(1)",
          notes: "Representing value N in base r requires floor(log_r(N)) + 1 digits."
        },
        prosCons: {
          advantages: [
            "Compact representation and uniform arithmetic carry rules across any radix $r$",
            "Exact mapping between powers-of-two bases ($2, 8, 16$)"
          ],
          disadvantages: [
            "Some exact base-10 fractions (like $0.1_{10}$) become infinite repeating fractions in base-2 ($0.000110011\dots_2$)"
          ],
          useCases: [
            "Binary logic design, octal Unix permissions (`0755`), hexadecimal memory addresses (`0x7FFF`)"
          ]
        },
        examPoints: [
          "To find the unknown base $r$ in equations like $(121)_r = 25_{10}$, expand $1\cdot r^2 + 2\cdot r + 1 = 25 \implies (r+1)^2 = 25 \implies r = 4$ (must also verify every digit $< r$).",
          "Maximum unsigned value with $n$ digits in base $r$ is always $r^n - 1$."
        ],
        relatedConceptIds: ["coa-bin-dec-oct-hex", "coa-number-conversion"],
        quickRevision: [
          {
            id: "qr-coa-ns-1",
            type: "Output-Based",
            question: "What is the minimum valid radix $r$ for the numeral $(304)_r$, and what is its decimal value in that minimum base?",
            answer: "Minimum radix $r = 5$, decimal value $= 79_{10}$.",
            explanation: "The largest digit is $4$, so $r > 4 \implies r_{\min} = 5$. Then $3\times 5^2 + 0\times 5^1 + 4\times 5^0 = 75 + 0 + 4 = 79$."
          },
          {
            id: "qr-coa-ns-2",
            type: "Technical",
            question: "How many distinct values can an $n$-bit unsigned binary register store?",
            answer: "$2^n$ distinct values, ranging from $0$ to $2^n - 1$.",
            explanation: "Each of the $n$ bit positions has $2$ choices ($0$ or $1$), yielding $2^n$ combinations."
          }
        ]
      },
      {
        id: "coa-bin-dec-oct-hex",
        title: "Binary, Decimal, Octal & Hexadecimal Systems",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Number Systems",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "Computing relies on four standard bases: **Binary (base 2)** for physical circuits, **Decimal (base 10)** for human interaction, **Octal (base 8)** grouping 3 bits per digit, and **Hexadecimal (base 16)** grouping 4 bits (a nibble) per digit using `0–9` and `A–F`.",
        whyItExists:
          "Raw 32-bit or 64-bit binary strings are error-prone for humans to read; hexadecimal compresses 4 bits into 1 character so a 32-bit address takes only 8 hex digits.",
        howItWorks:
          "1. **Binary (Base 2)**: Symbols `{0, 1}`. 8 bits = 1 byte, 4 bits = 1 nibble.\n2. **Octal (Base 8)**: Symbols `{0..7}`. Group binary bits in sets of **3** from the radix point.\n3. **Hexadecimal (Base 16)**: Symbols `{0..9, A=10, B=11, C=12, D=13, E=14, F=15}`. Group binary bits in sets of **4** from the radix point.\n4. **Decimal (Base 10)**: Symbols `{0..9}` used for external I/O and human display.",
        keyDetails: [
          "One **hex digit** corresponds exactly to one **4-bit nibble** ($0000_2 = 0_{16}$ through $1111_2 = \text{F}_{16}$).",
          "One **byte** (8 bits) is always represented cleanly by **2 hexadecimal digits** (`0x00` to `0xFF`).",
          "Direct binary $\leftrightarrow$ hex/octal grouping avoids converting through decimal."
        ],
        workedExample: {
          title: "Representing Byte `10110110₂` Across All Four Bases",
          scenario:
            "Express the 8-bit hardware byte `10110110₂` in Decimal, Octal, and Hexadecimal.",
          expectedOutcome:
            "Decimal: $128+32+16+4+2 = 182_{10}$; Octal (3-bit groups `010 110 110`): $266_8$; Hexadecimal (4-bit groups `1011 0110`): $\\text{B6}_{16}$ (`0xB6`)."
        },
        visual: {
          title: "Bit-Grouping Equivalence for 10110110₂",
          caption: "Comparing 4-bit nibble grouping (Hex) and 3-bit grouping (Octal) on the same byte.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Binary", "Hex (4-bit)", "Octal (3-bit)", "Decimal"],
            colHeaders: ["Upper Group", "Middle/Lower", "Result"],
            cells: [
              [{ value: "1011", highlight: "accent" }, { value: "0110", highlight: "success" }, { value: "10110110₂" }],
              [{ value: "1011 → B", highlight: "accent" }, { value: "0110 → 6", highlight: "success" }, { value: "0xB6", highlight: "warn" }],
              [{ value: "(0)10 → 2" }, { value: "110 | 110 → 6 | 6" }, { value: "266₈", highlight: "warn" }],
              [{ value: "128+32+16" }, { value: "4+2" }, { value: "182₁₀", highlight: "success" }]
            ],
            footnote: "Pad leftmost group with leading zeros when bit count is not divisible by 3 or 4."
          },
          components: [
            { label: "Hex Nibbles", desc: "`1011` = 11 (`B`) and `0110` = 6, giving `0xB6`." },
            { label: "Octal Triplets", desc: "Right-to-left 3-bit chunks `110` (6), `110` (6), `010` (2) give `266₈`." },
            { label: "Decimal Sum", desc: "Summing active bit weights yields `182₁₀`." }
          ],
          walkthroughSteps: [
            "Start with the 8-bit register value `10110110₂`.",
            "Split into two 4-bit nibbles (`1011` = B, `0110` = 6) for Hex `0xB6`.",
            "Split from right into 3-bit groups (`010`, `110`, `110`) for Octal `266₈`."
          ]
        },
        examples: [
          {
            title: "C Literal Formats for the Same Byte",
            description: "All four literals compile to identical 8-bit value 182.",
            language: "c",
            code: `unsigned char b = 0b10110110; // Binary
unsigned char d = 182;        // Decimal
unsigned char o = 0266;       // Octal
unsigned char h = 0xB6;       // Hexadecimal`,
            output: `b == d == o == h == 182`
          }
        ],
        complexity: {
          timeAverage: "O(n) linear pass over n bits",
          space: "O(n)",
          notes: "Hex uses 4x fewer characters than binary; Octal uses 3x fewer."
        },
        prosCons: {
          advantages: [
            "Hex aligns seamlessly with 8/16/32/64-bit byte-addressed hardware",
            "Instant bit-level visual decoding without decimal division"
          ],
          disadvantages: [
            "Octal 3-bit groups do not divide 8-bit bytes evenly (8 mod 3 ≠ 0)"
          ],
          useCases: [
            "Memory dumps, MAC/IPv6 addresses, RGB colors (`#FF5733`), Unix `chmod 0755`"
          ]
        },
        examPoints: [
          "To convert Octal directly to Hex, convert Octal → 3-bit Binary → regroup into 4-bit nibbles → Hex.",
          "Remember hex letters: `A=10, B=11, C=12, D=13, E=14, F=15`."
        ],
        relatedConceptIds: ["coa-number-systems", "coa-number-conversion"],
        quickRevision: [
          {
            id: "qr-coa-bdoh-1",
            type: "Output-Based",
            question: "Convert octal `0755` directly to hexadecimal.",
            answer: "`0x1ED`",
            explanation: "`7=111, 5=101, 5=101` → `111101101₂`. Regrouping into 4-bit nibbles from right: `0001 1110 1101` = `1 E D`."
          },
          {
            id: "qr-coa-bdoh-2",
            type: "Technical",
            question: "How many hexadecimal digits are required to represent a 64-bit memory address?",
            answer: "16 hexadecimal digits.",
            explanation: "Each hex digit encodes 4 bits, so 64 / 4 = 16 hex digits."
          }
        ]
      },
      {
        id: "coa-number-conversion",
        title: "Radix Conversion Algorithms (Integer & Fractional)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Number Systems",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Radix conversion** translates numbers between bases using **repeated division-by-$r$** (reading remainders bottom-to-top) for the integer part and **repeated multiplication-by-$r$** (reading carries top-to-bottom) for the fractional part.",
        whyItExists:
          "Compilers, debuggers, and I/O libraries constantly convert human decimal literals (including fractions) into binary representations and back.",
        howItWorks:
          "1. **Decimal Integer → Base $r$**: Repeatedly divide the integer by $r$, record the remainder ($0 \dots r-1$), and stop at quotient $0$. Read remainders from **last to first** (MSB to LSB).\n2. **Decimal Fraction → Base $r$**: Repeatedly multiply the fractional part by $r$, record the integer carry ($0 \dots r-1$), and continue with the new fractional remainder. Read carries from **first to last**.\n3. **Base $r$ → Decimal**: Sum positional terms $\sum d_i r^i$ (powers $r^0, r^1, \dots$ left of point; $r^{-1}, r^{-2}, \dots$ right of point).",
        keyDetails: [
          "Integer remainders are collected **bottom-up** (LSB first, MSB last).",
          "Fractional carries are collected **top-down** ($r^{-1}$ first).",
          "A terminating base-10 fraction only terminates in base-2 if its reduced denominator is a power of $2$ (e.g., $0.625 = 5/8$ terminates; $0.2 = 1/5$ repeats forever)."
        ],
        workedExample: {
          title: "Converting $45.625_{10}$ to Binary",
          scenario:
            "Convert decimal `45.625` into base-2 by handling integer `45` and fraction `0.625` separately.",
          expectedOutcome:
            "Integer `45` → `101101₂`; Fraction `0.625` → `.101₂`; Combined result = `101101.101₂`."
        },
        visual: {
          title: "Stepwise Conversion of 45.625₁₀ → 101101.101₂",
          caption: "Repeated ÷2 (bottom-up remainders) for integer part and ×2 (top-down carries) for fraction.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Integer Part (÷ 2)",
                statusNote: "Read MSB ← LSB",
                cells: [
                  { label: "45÷2=22 r1" },
                  { label: "22÷2=11 r0" },
                  { label: "11÷2=5 r1" },
                  { label: "5÷2=2 r1" },
                  { label: "2÷2=1 r0" },
                  { label: "1÷2=0 r1", highlight: "accent" }
                ]
              },
              {
                stepTitle: "Fraction Part (× 2)",
                statusNote: "Read top → down",
                cells: [
                  { label: "0.625×2 = 1.25 → 1", highlight: "success" },
                  { label: "0.25×2 = 0.50 → 0" },
                  { label: "0.50×2 = 1.00 → 1", highlight: "success" }
                ]
              },
              {
                stepTitle: "Final Binary Result",
                statusNote: "Exact match",
                cells: [
                  { label: "101101", highlight: "accent" },
                  { label: "." },
                  { label: "101", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Integer Division Chain", desc: "6 divisions yield remainders 1,0,1,1,0,1 bottom-to-top (`101101₂`)." },
            { label: "Fraction Multiplication Chain", desc: "3 multiplications hit `.00`, yielding `.101₂` top-to-bottom." },
            { label: "Combined Value", desc: "`32 + 8 + 4 + 1 + 0.5 + 0.125 = 45.625₁₀`." }
          ],
          walkthroughSteps: [
            "Divide `45` repeatedly by `2` until quotient reaches `0`, reading remainders upward: `101101`.",
            "Multiply `0.625` repeatedly by `2`, extracting the integer bit at each step: `1`, `0`, `1`.",
            "Concatenate integer and fractional bits around the binary point to get `101101.101₂`."
          ]
        },
        examples: [
          {
            title: "Binary Fraction Verification",
            description: "Checking `101101.101₂` via positional weights.",
            language: "text",
            code: `1*2^5 + 0*2^4 + 1*2^3 + 1*2^2 + 0*2^1 + 1*2^0 + 1*2^-1 + 0*2^-2 + 1*2^-3
= 32  +   0   +   8   +   4   +   0   +   1   +  0.5   +   0    + 0.125
= 45.625`,
            output: `Verified: 101101.101₂ == 45.625₁₀`
          }
        ],
        complexity: {
          timeAverage: "O(b) steps for b output bits",
          space: "O(b)",
          notes: "Non-terminating fractions are truncated or rounded to target precision."
        },
        prosCons: {
          advantages: [
            "Works identically for converting decimal into any target radix $r$"
          ],
          disadvantages: [
            "Decimal fractions like $0.1_{10}$ never terminate in binary ($0.000110011\dots_2$), causing subtle floating-point rounding error"
          ],
          useCases: [
            "Compiler literal parsing, `printf`/`scanf` base formatting, IEEE 754 encoding"
          ]
        },
        examPoints: [
          "Never reverse the fractional bits! Integer remainders go bottom-to-top, while fractional carries go top-to-bottom.",
          "Convert between arbitrary non-decimal bases (e.g., Base 5 → Base 7) by going Base 5 → Decimal → Base 7."
        ],
        relatedConceptIds: ["coa-number-systems", "coa-bin-dec-oct-hex", "coa-fixed-point"],
        quickRevision: [
          {
            id: "qr-coa-nc-1",
            type: "Output-Based",
            question: "Convert $0.375_{10}$ to binary.",
            answer: "$0.011_2$",
            explanation: "$0.375\times 2 = 0.75$ (bit 0); $0.75\times 2 = 1.50$ (bit 1); $0.50\times 2 = 1.00$ (bit 1). Reading top-down gives `.011₂`."
          },
          {
            id: "qr-coa-nc-2",
            type: "Conceptual",
            question: "Why does `0.1 + 0.2 == 0.3` evaluate to `false` in IEEE 754 floating-point?",
            answer: "Because $0.1_{10}$ and $0.2_{10}$ have denominators divisible by $5$, making them infinite repeating fractions in base-2.",
            explanation: "Both values must be rounded to 53 mantissa bits (in double precision), introducing tiny binary representation error."
          }
        ]
      },
      {
        id: "coa-ones-complement",
        title: "1's Complement Signed Representation",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Signed Binary Representations",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**1's complement** represents a negative $n$-bit integer $-x$ by inverting every bit (bitwise NOT) of $+x$, yielding a symmetric range of $[-(2^{n-1}-1), +(2^{n-1}-1)]$ and two distinct encodings for zero.",
        whyItExists:
          "Early computers used 1's complement so subtraction could reuse adder circuits via simple bit inversion—before 2's complement eliminated the dual-zero and end-around carry overhead.",
        howItWorks:
          "1. **Positive numbers**: MSB = `0`, remaining $n-1$ bits hold standard magnitude.\n2. **Negative numbers**: Flip every bit (`0 → 1`, `1 → 0`) of the positive binary representation.\n3. **Dual Zero**: `00000000₂` represents `+0` and `11111111₂` represents `-0`.\n4. **End-Around Carry Addition**: If adding two $n$-bit 1's complement numbers produces a carry out of the MSB, add that carry `1` back to the LSB.",
        keyDetails: [
          "8-bit 1's complement range is $-127$ to $+127$ ($255$ non-zero states + two zeros).",
          "End-around carry makes hardware addition potentially require two carry-propagation passes.",
          "1's complement arithmetic is still used today in **IPv4, TCP, and UDP header checksums** (RFC 1071) because end-around carry makes checksums byte-order independent."
        ],
        workedExample: {
          title: "Adding (-25) + (+40) in 8-bit 1's Complement",
          scenario:
            "Represent `-25` and `+40` in 8-bit 1's complement and add them using end-around carry.",
          expectedOutcome:
            "`+25 = 00011001₂`, so `-25 = 11100110₂`. Adding `+40 (00101000₂)` gives `(1) 00001110₂`. Adding the end-around carry `+1` yields `00001111₂` = `+15`."
        },
        visual: {
          title: "8-Bit 1's Complement Inversion & End-Around Carry",
          caption: "Bitwise negation produces -25; carry-out wraps back into the LSB.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Encode +25 & Invert",
                statusNote: "Bitwise NOT",
                cells: [
                  { label: "+25: 0001 1001" },
                  { label: "→ invert →", highlight: "warn" },
                  { label: "-25: 1110 0110", highlight: "accent" }
                ]
              },
              {
                stepTitle: "2. Add +40 (0010 1000)",
                statusNote: "Carry-out = 1",
                cells: [
                  { label: "1110 0110 (-25)" },
                  { label: "+ 0010 1000 (+40)" },
                  { label: "Cout=1 | 0000 1110", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. End-Around Carry",
                statusNote: "Exact +15",
                cells: [
                  { label: "0000 1110" },
                  { label: "+ 1 (Cout)", highlight: "accent" },
                  { label: "0000 1111 (+15)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Bitwise Inversion", desc: "Flipping all 8 bits negates the number in 1's complement." },
            { label: "Carry-Out = 1", desc: "Overflowing bit 7 signals end-around carry must be added." },
            { label: "End-Around Carry", desc: "Adding 1 to bit 0 produces the exact signed result `+15`." }
          ],
          walkthroughSteps: [
            "Write `+25` in 8 bits (`0001 1001`) and flip every bit to get `-25` (`1110 0110`).",
            "Add `-25` and `+40` (`0010 1000`) to obtain an 8-bit sum of `0000 1110` with carry-out `1`.",
            "Feed carry-out `1` back into the LSB to produce `0000 1111` (`+15`)."
          ]
        },
        examples: [
          {
            title: "Dual-Zero Check in 4-Bit 1's Complement",
            description: "Demonstrating why 4-bit 1's complement range stops at ±7.",
            language: "text",
            code: `+0 = 0000    +7 = 0111
-0 = 1111    -7 = 1000
Total states = 16 -> 7 positive + 7 negative + 2 zeros (+0 and -0)`,
            output: `Range = [-7, +7] = [-(2^3 - 1), +(2^3 - 1)]`
          }
        ],
        complexity: {
          timeAverage: "O(n) negation; up to 2 addition passes for end-around carry",
          space: "n bits"
        },
        prosCons: {
          advantages: [
            "Negation is a pure single-gate-delay bitwise NOT (`~x`)",
            "Symmetric positive/negative magnitude bounds"
          ],
          disadvantages: [
            "Two representations of zero (`+0` and `-0`) complicate equality comparisons",
            "End-around carry adds extra adder latency"
          ],
          useCases: [
            "Internet checksum (IPv4/TCP/UDP), historical CDC 6600 computers"
          ]
        },
        examPoints: [
          "1's complement of $n$ bits has range $[-(2^{n-1}-1), +(2^{n-1}-1)]$ because two bit patterns are spent on `+0` and `-0`.",
          "In 1's complement, `11111111₂` is `-0`, NOT `-1` (`-1` is `11111110₂`)."
        ],
        relatedConceptIds: ["coa-twos-complement", "coa-binary-add-sub"],
        quickRevision: [
          {
            id: "qr-coa-1c-1",
            type: "Output-Based",
            question: "What decimal value does `11110010₂` represent in 8-bit 1's complement?",
            answer: "$-13_{10}$",
            explanation: "MSB is `1` (negative). Invert all bits: `00001101₂ = 8 + 4 + 1 = 13`, so the value is `-13`."
          },
          {
            id: "qr-coa-1c-2",
            type: "Conceptual",
            question: "Why did CPU designers replace 1's complement with 2's complement?",
            answer: "To eliminate the dual zero (`+0` vs `-0`) and avoid the extra end-around carry addition step.",
            explanation: "A single unique zero makes `BEQ`/`CMP` hardware trivial and allows single-pass binary addition."
          }
        ]
      },
      {
        id: "coa-twos-complement",
        title: "2's Complement Signed Representation",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Signed Binary Representations",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**2's complement** represents negative integers by taking the 1's complement and adding `1` ($\text{2's comp}(x) = \overline{x} + 1$), giving the MSB a negative weight of $-2^{n-1}$, a single unique zero, and an asymmetric range $[-2^{n-1},\, +2^{n-1}-1]$.",
        whyItExists:
          "Almost every modern CPU uses 2's complement because signed addition and subtraction use the exact same hardware adder circuit as unsigned numbers, with zero end-around carry and only one encoding for `0`.",
        howItWorks:
          "1. **Weight Formula**: For an $n$-bit value $b_{n-1}\dots b_0$, value $= -b_{n-1}2^{n-1} + \sum_{i=0}^{n-2} b_i 2^i$.\n2. **Negation Shortcut**: Scan bits from right to left, copy all trailing `0`s and the **first `1`** unchanged, then flip every remaining bit to the left.\n3. **Unique Zero**: `00000000₂` is the sole zero (negating `0` gives `11111111 + 1 = (1)00000000`, discarding carry).\n4. **Sign Extension**: Replicate the MSB (`0` or `1`) leftward when widening from $k$ bits to $n$ bits.",
        keyDetails: [
          "8-bit 2's complement range is **$-128$ to $+127$**; note that `|-128|` has no positive counterpart in 8 bits.",
          "`11111111₂` always represents **$-1$** regardless of word size.",
          "Negating the minimum value ($-2^{n-1}$, e.g. `10000000₂ = -128`) overflows back to itself!"
        ],
        workedExample: {
          title: "Encoding and Verifying -42₁₀ in 8-Bit 2's Complement",
          scenario:
            "Convert `-42` into 8-bit 2's complement and verify using the MSB negative-weight formula.",
          expectedOutcome:
            "`+42 = 00101010₂` → Invert = `11010101₂` → Add 1 = `11010110₂` (`0xD6`). Check: `-128 + 64 + 16 + 4 + 2 = -42`."
        },
        visual: {
          title: "8-Bit 2's Complement Conversion & Weight Check for -42",
          caption: "MSB carries weight -128; all lower bits carry positive powers of 2.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "-128", value: "1", highlight: "accent" },
              { index: "+64", value: "1", highlight: "success" },
              { index: "+32", value: "0", highlight: "dim" },
              { index: "+16", value: "1", highlight: "success" },
              { index: "+8", value: "0", highlight: "dim" },
              { index: "+4", value: "1", highlight: "success" },
              { index: "+2", value: "1", highlight: "success" },
              { index: "+1", value: "0", highlight: "dim" }
            ],
            pointers: [
              { label: "Sign Bit (-2⁷)", cellIndex: 0, color: "accent" },
              { label: "LSB", cellIndex: 7, color: "success" }
            ],
            bracket: { from: 0, to: 7, label: "-128 + 86 = -42₁₀ (0xD6)" }
          },
          components: [
            { label: "Sign Bit (Weight -128)", desc: "MSB = 1 contributes -128." },
            { label: "Positive Magnitude Bits", desc: "64 + 16 + 4 + 2 = +86." },
            { label: "Net Signed Value", desc: "-128 + 86 = -42." }
          ],
          walkthroughSteps: [
            "Start with `+42 = 00101010₂`.",
            "Using the right-to-left shortcut, keep trailing `10` and invert bits left of it → `11010110₂`.",
            "Sum weights `-128 + 64 + 16 + 4 + 2` to confirm `-42`."
          ]
        },
        examples: [
          {
            title: "Sign Extension & Negation Edge Case in C",
            description: "Observing 8-bit `int8_t` wrap-around at `-128`.",
            language: "c",
            code: `#include <stdio.h>
#include <stdint.h>
int main(void) {
    int8_t x = -42;            // 0xD6 = 11010110
    int8_t minv = -128;        // 0x80 = 10000000
    int8_t neg_min = -minv;    // ~0x80 + 1 = 0x80 (-128!)
    printf("x=%d (0x%02X), -(-128)=%d\\n", x, (uint8_t)x, neg_min);
    return 0;
}`,
            output: `x=-42 (0xD6), -(-128)=-128`
          }
        ],
        complexity: {
          timeAverage: "O(n) carry ripple for negation; O(1) sign check via MSB",
          space: "n bits"
        },
        prosCons: {
          advantages: [
            "Single unique zero (`00...0`)",
            "Unified adder circuit handles both unsigned and signed addition/subtraction",
            "Extra negative integer (`-2^(n-1)`) maximizes bit efficiency"
          ],
          disadvantages: [
            "Asymmetric bounds (`|-2^(n-1)|` cannot be negated without overflow)"
          ],
          useCases: [
            "Signed integers (`int8_t`, `int32_t`, `int64_t`) across x86, ARM, RISC-V, and Java"
          ]
        },
        comparisonTable: {
          title: "Sign-Magnitude vs 1's Complement vs 2's Complement (n bits)",
          headers: ["Property", "Sign-Magnitude", "1's Complement", "2's Complement"],
          rows: [
            ["Range", `[-(2^{n-1}-1), +(2^{n-1}-1)]`, `[-(2^{n-1}-1), +(2^{n-1}-1)]`, `[-2^{n-1}, +(2^{n-1}-1)]`],
            ["Zero Representations", "2 (+0, -0)", "2 (+0, -0)", "1 (Unique 0)"],
            ["-1 in 8 bits", "10000001", "11111110", "11111111"]
          ]
        },
        examPoints: [
          "In $n$-bit 2's complement, `1000...0` is $-2^{n-1}$ and `1111...1` is $-1$.",
          "Sign-extending an $n$-bit 2's complement number to $m > n$ bits preserves its exact value by copying the MSB into all new high bits."
        ],
        relatedConceptIds: ["coa-ones-complement", "coa-binary-add-sub"],
        quickRevision: [
          {
            id: "qr-coa-2c-1",
            type: "Output-Based",
            question: "What is the 6-bit 2's complement representation of `-19`?",
            answer: "`101101₂`",
            explanation: "`+19 = 010011₂`. Flip bits: `101100`, add 1: `101101₂`. Check: `-32 + 8 + 4 + 1 = -19`."
          },
          {
            id: "qr-coa-2c-2",
            type: "Technical",
            question: "What happens when you negate `-128` in 8-bit 2's complement arithmetic?",
            answer: "It overflows and produces `-128` (`10000000₂`).",
            explanation: "`~10000000 + 1 = 01111111 + 1 = 10000000`, because `+128` is outside the 8-bit signed range `[-128, +127]`."
          }
        ]
      },
      {
        id: "coa-binary-add-sub",
        title: "2's Complement Binary Addition, Subtraction & Overflow",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Signed Binary Representations",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "In 2's complement hardware, **addition** sums bits directly while discarding carry-out, **subtraction** $A - B$ computes $A + \overline{B} + 1$ using a single adder with $C_{\text{in}} = 1$, and **signed overflow ($V$)** occurs whenever $C_{\text{in}}(\text{MSB}) \oplus C_{\text{out}}(\text{MSB}) = 1$.",
        whyItExists:
          "A single $n$-bit adder combined with XOR inverters handles both `ADD` and `SUB` instructions while accurately distinguishing harmless unsigned carry-out from true signed arithmetic overflow.",
        howItWorks:
          "1. **Adder-Subtractor Hardware**: Feed $B_i \oplus \text{Sub}$ into each full adder and connect $\text{Sub}$ to the initial carry-in $C_0$. When $\text{Sub}=0$, computes $A+B$; when $\text{Sub}=1$, computes $A + \overline{B} + 1 = A - B$.\n2. **Unsigned Carry ($C$ Flag)**: Carry out of MSB ($C_n = 1$) indicates unsigned overflow (or no borrow in subtraction).\n3. **Signed Overflow ($V$ Flag)**: Happens only when adding two same-sign numbers yields the opposite sign, equivalently $V = C_{n-1} \oplus C_n$.\n4. **Zero ($Z$) & Negative ($N$) Flags**: $Z=1$ if all sum bits are `0`; $N = S_{n-1}$.",
        keyDetails: [
          "Adding a positive and a negative number can **never** cause signed overflow.",
          "Carry flag ($C$) and Overflow flag ($V$) are independent: $(-1) + (+1) = 0$ produces $C=1$ (discarded) but $V=0$ (exact!).",
          "Hardware formula $V = C_{\text{in}}(\text{MSB}) \oplus C_{\text{out}}(\text{MSB})$ catches both `+` + `+` → `-` and `-` + `-` → `+`."
        ],
        workedExample: {
          title: "Detecting Signed Overflow in (-70) + (-80) (8-Bit)",
          scenario:
            "Compute `(-70) + (-80)` in 8-bit 2's complement (`-70 = 10111010₂`, `-80 = 10110000₂`) and check $C_{\text{in}}(\text{MSB})$, $C_{\text{out}}(\text{MSB})$, and $V$.",
          expectedOutcome:
            "Sum = `01101010₂` (`+106`), $C_{\text{in}}(\text{MSB}) = 0$, $C_{\text{out}}(\text{MSB}) = 1 \implies V = 0 \oplus 1 = 1$ (Signed Overflow because `-150 < -128`)."
        },
        visual: {
          title: "8-Bit Binary Addition & Overflow Flag Detection",
          caption: "Comparing C_in(MSB) and C_out(MSB) catches signed wrap-around.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Operands (-70 and -80)",
                statusNote: "Both MSBs = 1 (negative)",
                cells: [
                  { label: "A = 1011 1010 (-70)" },
                  { label: "B = 1011 0000 (-80)" }
                ]
              },
              {
                stepTitle: "Lower 7 Bits Sum",
                statusNote: "Cin into bit 7 = 0",
                cells: [
                  { label: "0111010 + 0110000 = 1101010" },
                  { label: "Cin(MSB) = 0", highlight: "warn" }
                ]
              },
              {
                stepTitle: "MSB Sum & Flags",
                statusNote: "Signed Overflow!",
                cells: [
                  { label: "1 + 1 + 0 = 0, Cout = 1", highlight: "accent" },
                  { label: "Sum = 0110 1010 (+106)" },
                  { label: "V = 0 ⊕ 1 = 1", highlight: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Cin(MSB) = 0", desc: "No carry propagated from bit 6 into sign bit 7." },
            { label: "Cout(MSB) = 1", desc: "Adding two negative sign bits generates carry-out 1." },
            { label: "Overflow Flag V = 1", desc: "Cin(MSB) ≠ Cout(MSB) proves result (+106) wrapped around." }
          ],
          walkthroughSteps: [
            "Encode `-70` (`1011 1010`) and `-80` (`1011 0000`) in 8-bit 2's complement.",
            "Add bits 0..6: `0111010 + 0110000 = 1101010` with carry into bit 7 `Cin(MSB) = 0`.",
            "Add bit 7: `1 + 1 + 0 = 0` with `Cout(MSB) = 1`; since `0 ⊕ 1 = 1`, hardware sets Overflow flag `V = 1`."
          ]
        },
        examples: [
          {
            title: "Subtraction via 2's Complement Adder (`50 - 30`)",
            description: "Setting Sub=1 computes `50 + (~30 + 1)`.",
            language: "text",
            code: `  A =  50 = 0011 0010
  B =  30 = 0001 1110 -> ~B = 1110 0001, + Cin(1) = 1110 0010 (-30)
  ---------------------------------------------------------------
  Sum     = 0011 0010 + 1110 0010 = (1) 0001 0100 = +20
  Cin(MSB)= 1, Cout(MSB)= 1 -> V = 1 ^ 1 = 0 (Valid!)`,
            output: `Result = +20, V = 0`
          }
        ],
        complexity: {
          timeAverage: "O(n) Ripple-Carry / O(log n) Carry-Lookahead",
          space: "n Full Adders + n XOR gates"
        },
        prosCons: {
          advantages: [
            "Single Adder-Subtractor unit executes both signed and unsigned ADD/SUB",
            "Constant-time 1-gate XOR overflow detection ($V = C_{n-1} \oplus C_n$)"
          ],
          disadvantages: [
            "Ripple carry limits clock frequency on wide (64-bit) adders unless Carry-Lookahead is used"
          ],
          useCases: [
            "Every CPU ALU status register (`N, Z, C, V` flags in ARM CPSR / x86 RFLAGS)"
          ]
        },
        examPoints: [
          "Always test `V = Cin(MSB) ^ Cout(MSB)` for signed overflow—a bare `Cout = 1` alone does NOT mean signed overflow!",
          "In subtraction $A - B$ implemented as $A + \overline{B} + 1$, signed overflow occurs if $A$ and $B$ have opposite signs and the result sign matches $B$."
        ],
        relatedConceptIds: ["coa-twos-complement", "coa-full-adder", "coa-cpu-alu"],
        quickRevision: [
          {
            id: "qr-coa-bas-1",
            type: "Output-Based",
            question: "In 8-bit 2's complement addition, if `Cin(MSB) = 1` and `Cout(MSB) = 1`, did signed overflow occur?",
            answer: "No ($V = 1 \oplus 1 = 0$).",
            explanation: "Signed overflow occurs only when `Cin(MSB)` and `Cout(MSB)` differ."
          },
          {
            id: "qr-coa-bas-2",
            type: "Technical",
            question: "Can adding a positive 2's complement number and a negative 2's complement number ever overflow?",
            answer: "No, never.",
            explanation: "Their sum always lies strictly between the negative operand and the positive operand, both of which already fit in $n$ bits."
          }
        ]
      },
      {
        id: "coa-fixed-point",
        title: "Fixed-Point Number Representation",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Real Number Formats",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Fixed-point representation** encodes fractional values in an $n$-bit integer word by placing an **implicit radix point** at a fixed position ($Qm.f$ format: $m$ integer bits and $f$ fractional bits), scaling the stored integer by $2^{-f}$.",
        whyItExists:
          "Microcontrollers and DSPs without hardware Floating-Point Units (FPUs) need deterministic, fast fractional arithmetic using ordinary integer ALUs.",
        howItWorks:
          "1. **Bit Layout ($Qm.f$)**: Upper $m$ bits hold integer powers ($2^{m-1}\dots 2^0$, or $-2^{m-1}$ if signed) and lower $f$ bits hold negative powers ($2^{-1}\dots 2^{-f}$).\n2. **Scaling Factor**: Real value $V = \text{RawInt} \times 2^{-f}$.\n3. **Addition/Subtraction**: Two numbers with identical $Qm.f$ scale add/subtract directly using integer ALU instructions.\n4. **Multiplication**: Multiplying two $Qm.f$ integers yields $Q(2m).(2f)$, which must be right-shifted by $f$ bits (`>> f`) to restore the $Qm.f$ scale.",
        keyDetails: [
          "Resolution (smallest step) is constant across the entire range: $\Delta = 2^{-f}$.",
          "Unsigned $Q4.4$ spans `[0, 15.9375]` with step `0.0625` ($1/16$).",
          "Fixed-point trades dynamic range for deterministic precision and zero FPU silicon cost."
        ],
        workedExample: {
          title: "Decoding Unsigned 8-Bit Q4.4 Value `00101010₂`",
          scenario:
            "Interpret the 8-bit register `00101010₂` (`42₁₀`) in unsigned `Q4.4` fixed-point format.",
          expectedOutcome:
            "Split as `0010.1010₂` = $2 + 0.5 + 0.125 = 2.625_{10}$ (equivalently $42 \times 2^{-4} = 42/16 = 2.625$)."
        },
        visual: {
          title: "8-Bit Q4.4 Fixed-Point Bit Partition (0010.1010₂)",
          caption: "Implicit binary point separates 4 integer bits from 4 fractional bits.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "2³", value: "0", highlight: "dim" },
              { index: "2²", value: "0", highlight: "dim" },
              { index: "2¹", value: "1", highlight: "accent" },
              { index: "2⁰", value: "0", highlight: "dim" },
              { index: "2⁻¹", value: "1", highlight: "success" },
              { index: "2⁻²", value: "0", highlight: "dim" },
              { index: "2⁻³", value: "1", highlight: "success" },
              { index: "2⁻⁴", value: "0", highlight: "dim" }
            ],
            pointers: [
              { label: "Implicit Point (Q4.4)", cellIndex: 4, color: "warn" }
            ],
            bracket: { from: 0, to: 3, label: "Integer = 2 | Fraction = 0.625" }
          },
          components: [
            { label: "Integer Nibble (0010)", desc: "Represents 2 × 1 = 2." },
            { label: "Implicit Binary Point", desc: "Not stored in hardware; tracked purely by software/compiler." },
            { label: "Fraction Nibble (1010)", desc: "Represents 0.5 + 0.125 = 0.625." }
          ],
          walkthroughSteps: [
            "Partition the 8-bit word `00101010` at bit 4 into integer (`0010`) and fraction (`1010`).",
            "Evaluate integer bits: `2¹ = 2`; evaluate fraction bits: `2⁻¹ + 2⁻³ = 0.5 + 0.125 = 0.625`.",
            "Alternatively divide raw integer `42` by `2⁴ = 16` to get `2.625`."
          ]
        },
        examples: [
          {
            title: "Q4.4 Fixed-Point Multiply in C",
            description: "Multiplying two Q4.4 numbers requires shifting right by 4 fractional bits.",
            language: "c",
            code: `// Q4.4 scale: 1.0 = 16, 2.625 = 42, 1.5 = 24
int a = 42; // 2.625 in Q4.4
int b = 24; // 1.500 in Q4.4
int prod_q4_4 = (a * b) >> 4; // (1008) >> 4 = 63 -> 63/16 = 3.9375`,
            output: `prod_q4_4 = 63 (3.9375 in Q4.4)`
          }
        ],
        complexity: {
          timeAverage: "O(1) single-cycle integer ALU operations",
          space: "n bits (same as integer)"
        },
        prosCons: {
          advantages: [
            "Runs on pure integer ALUs without an FPU (low power, deterministic latency)",
            "Uniform spacing between representable numbers (exact decimal-cent currency in scaled integer)"
          ],
          disadvantages: [
            "Very narrow dynamic range compared to floating-point",
            "Programmer must manually guard against overflow and shift alignment"
          ],
          useCases: [
            "Audio DSPs, motor control MCUs, GPU shader texel coordinates, financial integer-cents"
          ]
        },
        examPoints: [
          "The binary point is **implicit** (never consumes a bit in memory).",
          "In $Qm.f$, precision/resolution is $2^{-f}$ and multiplying two $Qm.f$ numbers produces $2f$ fractional bits before rescaling."
        ],
        relatedConceptIds: ["coa-number-conversion", "coa-floating-point"],
        quickRevision: [
          {
            id: "qr-coa-fp-1",
            type: "Output-Based",
            question: "What is the resolution (smallest positive non-zero value) of an unsigned `Q8.8` 16-bit fixed-point number?",
            answer: "$2^{-8} = 1/256 = 0.00390625$.",
            explanation: "With 8 fractional bits, the LSB has weight $2^{-8}$."
          },
          {
            id: "qr-coa-fp-2",
            type: "Technical",
            question: "Why must you shift right by $f$ bits after multiplying two $Qm.f$ fixed-point numbers?",
            answer: "Because multiplying two numbers scaled by $2^f$ produces a product scaled by $2^{2f}$.",
            explanation: "Right-shifting by $f$ divides by $2^f$ to return the product to $Qm.f$ scale."
          }
        ]
      },
      {
        id: "coa-floating-point",
        title: "Floating-Point Representation & Normalization",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Real Number Formats",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Floating-point representation** encodes real numbers in binary scientific notation $(-1)^S \times M \times 2^E$, allocating dedicated fields for **Sign ($S$)**, **Exponent ($E$)**, and **Significand/Mantissa ($M$)** so the binary point can float across vast scales.",
        whyItExists:
          "Fixed-point cannot simultaneously represent atomic constants ($10^{-34}$) and astronomical distances ($10^{26}$) within 32 or 64 bits; floating-point solves this by trading uniform precision for exponential dynamic range.",
        howItWorks:
          "1. **Three Fields**: Sign $S \in \{0,1\}$, Exponent $E$ (controls magnitude scale), and Mantissa $M$ (controls significant precision bits).\n2. **Normalization**: Shift the binary point left or right and adjust $E$ until exactly one non-zero bit (`1`) sits left of the binary point: $1.\text{xxxx}_2 \times 2^E$.\n3. **Implicit Leading 1**: Since every normalized non-zero binary number starts with `1.`, hardware omits storing that leading `1`—gaining 1 extra bit of free precision.\n4. **Exponent Biasing**: Stores $E_{\text{biased}} = E + \text{Bias}$ as an unsigned integer so floating-point values compare lexicographically like integers.",
        keyDetails: [
          "Precision is relative: spacing between consecutive floating-point numbers is $2^{E - p}$, so tiny numbers near `0` are tightly packed while huge numbers are sparsely spaced.",
          "**Normalization** guarantees a unique canonical representation for every non-zero real number.",
          "Zero (`0.0`) cannot be normalized (`1.xxx`), so it requires a special reserved exponent (`E_biased = 0`)."
        ],
        workedExample: {
          title: "Normalizing +13.25₁₀ in Binary Scientific Notation",
          scenario:
            "Convert `13.25₁₀` to binary and normalize it to the canonical $1.\text{fraction} \times 2^E$ form.",
          expectedOutcome:
            "`13.25₁₀ = 1101.01₂`. Shifting the binary point 3 places left yields `+1.10101₂ × 2³` (Sign = `0`, Fraction = `10101...`, True Exponent $E = +3$)."
        },
        visual: {
          title: "Normalization Steps for 13.25₁₀ (1101.01₂)",
          caption: "Shifting the binary point left by 3 positions increments the exponent from 0 to +3.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Raw Binary",
                statusNote: "Unnormalized",
                cells: [
                  { label: "1101.01₂ × 2⁰" }
                ]
              },
              {
                stepTitle: "2. Shift Point Left 3×",
                statusNote: "Leading '1.' isolated",
                cells: [
                  { label: "1.", highlight: "accent" },
                  { label: "10101₂", highlight: "success" },
                  { label: "× 2⁺³", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Extracted Components",
                statusNote: "Implicit 1 dropped",
                cells: [
                  { label: "Sign S = 0" },
                  { label: "Exp E = +3", highlight: "warn" },
                  { label: "Stored Fraction = 10101", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Implicit Leading 1", desc: "Always `1` in normalized binary, so it is omitted from storage." },
            { label: "Fraction Bits (10101)", desc: "Represents $2^{-1} + 2^{-3} + 2^{-5} = 0.65625$ added to $1.0$." },
            { label: "Exponent (E = +3)", desc: "Multiplies $1.65625 \times 2^3 = 13.25$." }
          ],
          walkthroughSteps: [
            "Convert `13` (`1101`) and `0.25` (`.01`) to raw binary `1101.01₂`.",
            "Move the binary point 3 positions left to place a single `1` before the point: `1.10101₂ × 2³`.",
            "Drop the implicit leading `1` and record Sign=`0`, Exponent=`+3`, Fraction=`10101`."
          ]
        },
        examples: [
          {
            title: "Normalization of a Small Fraction (`0.1875₁₀`)",
            description: "Shifting the binary point right decrements the exponent.",
            language: "text",
            code: `0.1875_10 = 3/16 = 0.0011_2 * 2^0
Shift binary point RIGHT 3 places -> 1.1000_2 * 2^-3
Sign = 0, Implicit 1, Fraction = 1000..., True Exponent E = -3`,
            output: `1.5 × 2^-3 = 1.5 / 8 = 0.1875`
          }
        ],
        complexity: {
          notes: "Floating-point addition requires exponent alignment (shifter) + mantissa addition + re-normalization, taking multiple cycles in an FPU."
        },
        prosCons: {
          advantages: [
            "Massive dynamic range spanning sub-atomic to astronomical scales in 32/64 bits",
            "Extra precision bit via implicit leading `1`"
          ],
          disadvantages: [
            "Floating-point addition is NOT associative: `(a + b) + c` can differ from `a + (b + c)` due to rounding",
            "FPU hardware consumes significantly more silicon and power than integer ALUs"
          ],
          useCases: [
            "Scientific simulation, 3D graphics, machine learning tensors, physics engines"
          ]
        },
        examPoints: [
          "Every shift of the binary point **left** by $k$ places adds $+k$ to the exponent; shifting **right** by $k$ subtracts $k$.",
          "Increasing mantissa bits improves **precision**, while increasing exponent bits widens **dynamic range**."
        ],
        relatedConceptIds: ["coa-fixed-point", "coa-ieee-754"],
        quickRevision: [
          {
            id: "qr-coa-flp-1",
            type: "Conceptual",
            question: "Why does normalized binary floating-point achieve 24 bits of significand precision while storing only 23 fraction bits?",
            answer: "Because of the implicit (hidden) leading `1` before the binary point.",
            explanation: "In base 2, the only non-zero digit is `1`, so every normalized mantissa is `1.fraction`."
          },
          {
            id: "qr-coa-flp-2",
            type: "Output-Based",
            question: "Normalize `0.000101₂ × 2⁴` into canonical $1.f \times 2^E$ form.",
            answer: "`1.01₂ × 2⁰`",
            explanation: "Shifting the point right 4 places subtracts 4 from the exponent: `4 - 4 = 0`."
          }
        ]
      },
      {
        id: "coa-ieee-754",
        title: "IEEE 754 Single & Double Precision Standard",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Real Number Formats",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "The **IEEE 754 standard** defines portable binary floating-point encodings—**Single Precision (32-bit: 1S + 8E bias 127 + 23M)** and **Double Precision (64-bit: 1S + 11E bias 1023 + 52M)**—plus special values for $\\pm 0$, $\\pm \\infty$, subnormals, and `NaN`.",
        whyItExists:
          "Before IEEE 754 (1985), every computer vendor invented incompatible floating-point formats, causing identical numerical code to give wildly different results across machines.",
        howItWorks:
          "1. **Single Precision (`float`, 32 bits)**: 1 Sign bit ($S$), 8 Biased Exponent bits ($E = e + 127$, valid normal range $1 \le E \le 254$), 23 Fraction bits ($M$). Value $= (-1)^S \times (1.M)_2 \times 2^{E - 127}$.\n2. **Double Precision (`double`, 64 bits)**: 1 Sign bit, 11 Biased Exponent bits ($E = e + 1023$), 52 Fraction bits.\n3. **Special Exponent `E = 0` (`00000000`)**: If $M = 0 \rightarrow \pm 0$; if $M \neq 0 \rightarrow$ **Subnormal (Denormal)** $(-1)^S \times (0.M)_2 \times 2^{-126}$ for gradual underflow.\n4. **Special Exponent `E = 255` (`11111111`)**: If $M = 0 \rightarrow \pm \infty$; if $M \neq 0 \rightarrow$ **`NaN` (Not a Number)**.",
        keyDetails: [
          "Single-precision bias is **$2^{8-1}-1 = 127$**; Double-precision bias is **$2^{11-1}-1 = 1023$**.",
          "Smallest positive normal `float` is $2^{-126}$; largest finite `float` is $(2 - 2^{-23}) \times 2^{127} \approx 3.4 \times 10^{38}$.",
          "`+0.0` (`0x00000000`) and `-0.0` (`0x80000000`) compare equal (`+0.0 == -0.0` is true), whereas `NaN != NaN` is always true."
        ],
        workedExample: {
          title: "Encoding `-13.25₁₀` into IEEE 754 Single Precision (32-bit)",
          scenario:
            "Encode `-13.25` into 32-bit IEEE 754 (`1S + 8E + 23M`) and find its hexadecimal word.",
          expectedOutcome:
            "`13.25 = 1101.01₂ = 1.10101₂ × 2³`. Sign `S = 1`; Biased Exponent `E = 3 + 127 = 130 = 10000010₂`; Fraction `M = 10101000000000000000000₂`. Hex = `0xC1540000`."
        },
        visual: {
          title: "IEEE 754 Single-Precision Layout of -13.25 (0xC1540000)",
          caption: "32-bit field split: 1 Sign bit, 8 Biased Exponent bits (bias 127), and 23 Fraction bits.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["Field", "Binary Bits", "Meaning"],
            colHeaders: ["Sign (1b)", "Exponent (8b)", "Fraction / Mantissa (23b)"],
            cells: [
              [{ value: "S (bit 31)", highlight: "accent" }, { value: "E (bits 30..23)", highlight: "warn" }, { value: "M (bits 22..0)", highlight: "success" }],
              [{ value: "1", highlight: "accent" }, { value: "10000010 (130)", highlight: "warn" }, { value: "10101 000000000000000000", highlight: "success" }],
              [{ value: "Negative (-1)¹" }, { value: "e = 130 - 127 = +3" }, { value: "1.10101₂ × 2³ = 13.25 → 0xC1540000" }]
            ],
            footnote: "Grouping 32 bits into 4-bit nibbles: 1100 0001 0101 0100 0000 0000 0000 0000 = 0xC1540000."
          },
          components: [
            { label: "Sign Bit (S = 1)", desc: "Bit 31 = 1 indicates negative sign." },
            { label: "Biased Exponent (10000010₂ = 130)", desc: "True exponent is 130 - 127 = +3." },
            { label: "Fraction (10101...)", desc: "Bits after the implicit `1.` give `1.10101₂ × 2³ = -13.25`." }
          ],
          walkthroughSteps: [
            "Set Sign bit `S = 1` for negative value `-13.25`.",
            "Normalize `1101.01₂` to `1.10101₂ × 2³` and add bias `127`: `3 + 127 = 130 = 10000010₂`.",
            "Place `10101` left-aligned into the 23-bit Fraction field (padded with 18 zeros) and group nibbles → `0xC1540000`."
          ]
        },
        examples: [
          {
            title: "Inspecting IEEE 754 Bits in C",
            description: "Printing raw 32-bit hex representation of `-13.25f`.",
            language: "c",
            code: `#include <stdio.h>
#include <stdint.h>
#include <string.h>
int main(void) {
    float f = -13.25f;
    uint32_t bits;
    memcpy(&bits, &f, sizeof(bits));
    printf("IEEE 754 hex = 0x%08X\\n", bits);
    return 0;
}`,
            output: `IEEE 754 hex = 0xC1540000`
          }
        ],
        complexity: {
          notes: "Single precision gives ~7 decimal digits of precision; Double precision gives ~15–17 decimal digits."
        },
        prosCons: {
          advantages: [
            "Universal hardware interoperability across Intel, AMD, ARM, RISC-V, and GPUs",
            "Cleanly handles division by zero (`±Inf`), invalid ops (`0/0 → NaN`), and gradual underflow (subnormals)"
          ],
          disadvantages: [
            "Subnormal arithmetic can trigger microcode slowdowns on older CPUs"
          ],
          useCases: [
            "`float` / `double` in C, C++, Java, Python (`float` = IEEE 754 64-bit)"
          ]
        },
        comparisonTable: {
          title: "IEEE 754 Formats Comparison",
          headers: ["Parameter", "Single Precision (32-bit)", "Double Precision (64-bit)"],
          rows: [
            ["Sign / Exponent / Mantissa", "1 / 8 / 23 bits", "1 / 11 / 52 bits"],
            ["Exponent Bias", "127", "1023"],
            ["Normal Exponent Range", "-126 to +127", "-1022 to +1023"],
            ["Decimal Precision", "~7 significant digits", "~15–17 significant digits"]
          ]
        },
        examPoints: [
          "Exam Trap: For **subnormal** numbers (`E = 0, M ≠ 0`), the implicit bit is `0.` (NOT `1.`) and the exponent is `-126` (NOT `-127`)!",
          "To decode an IEEE 754 hex word quickly, convert hex → 32 bits → split `1 | 8 | 23` → subtract `127` from `E`."
        ],
        relatedConceptIds: ["coa-floating-point", "coa-fixed-point"],
        quickRevision: [
          {
            id: "qr-coa-ieee-1",
            type: "Output-Based",
            question: "Decode the IEEE 754 32-bit hex value `0x41200000` to decimal.",
            answer: "`+10.0`",
            explanation: "`0x41200000` = `0 | 10000010 | 0100000...`. `S=0`, `E=130-127=3`, `M=1.01₂ = 1.25`. Value = `+1.25 × 2³ = 10.0`."
          },
          {
            id: "qr-coa-ieee-2",
            type: "Technical",
            question: "In IEEE 754 single precision, what does `E = 255` (`0xFF`) with `M = 0` represent vs `M ≠ 0`?",
            answer: "`M = 0` represents `±Infinity`; `M ≠ 0` represents `NaN` (Not a Number).",
            explanation: "All-ones exponent is reserved exclusively for infinities and NaNs."
          }
        ]
      }
    ]
  },
  {
    id: "coa-t-digital-logic",
    title: "Digital Logic, Combinational & Sequential Circuits",
    moduleId: "coa-mod-logic",
    moduleTitle: "Module 2 · Digital Logic, Combinational & Sequential Circuits",
    summary:
      "Boolean algebra laws, basic and universal gates, combinational building blocks (adders, MUX/DEMUX, encoders, decoders), and clock-driven sequential elements (latches, flip-flops, registers, counters).",
    concepts: [
      {
        id: "coa-boolean-algebra",
        title: "Boolean Algebra Laws & Minimization",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Boolean Logic & Gates",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Boolean algebra** is a two-valued algebraic system over $\{0, 1\}$ governed by `AND` ($\cdot$), `OR` ($+$), and `NOT` ($\overline{A}$) operations, used to prove equivalence and minimize digital logic expressions to fewer gates.",
        whyItExists:
          "Every redundant literal or term in a Boolean expression translates into wasted silicon area, higher power dissipation, and longer propagation delay.",
        howItWorks:
          "1. **Identity & Null**: $A + 0 = A$, $A \cdot 1 = A$; $A + 1 = 1$, $A \cdot 0 = 0$.\n2. **Complement & Idempotence**: $A + \overline{A} = 1$, $A \cdot \overline{A} = 0$; $A + A = A$, $A \cdot A = A$.\n3. **Distributive Laws**: $A(B+C) = AB + AC$, and uniquely in Boolean algebra, **$A + BC = (A+B)(A+C)$**.\n4. **De Morgan's Theorems**: $\overline{A \cdot B} = \overline{A} + \overline{B}$ and $\overline{A + B} = \overline{A} \cdot \overline{B}$ (break the bar, change the operator).\n5. **Absorption & Consensus**: $A + AB = A$ and $AB + \overline{A}C + BC = AB + \overline{A}C$.",
        keyDetails: [
          "Minimizing SOP (Sum of Products) or POS (Product of Sums) reduces gate count and logic depth.",
          "De Morgan's Laws are the foundation for converting `AND-OR` circuits into all-`NAND` or all-`NOR` implementations.",
          "Dual of any valid Boolean theorem (swapping $+$ with $\cdot$ and $0$ with $1$) is also valid."
        ],
        workedExample: {
          title: "Minimizing $F(A,B,C) = AB + A\\overline{B} + \\overline{A}B$",
          scenario:
            "Simplify $F = AB + A\overline{B} + \overline{A}B$ algebraically and verify against its truth table.",
          expectedOutcome:
            "$F = A(B + \overline{B}) + \overline{A}B = A(1) + \overline{A}B = A + \overline{A}B = (A + \overline{A})(A + B) = A + B$ (reduces 5 gates to 1 OR gate)."
        },
        visual: {
          title: "Truth Table Verification: AB + A'B + A'B vs A + B",
          caption: "Every input row matches identically, proving the simplified 1-gate circuit is exact.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["00", "01", "10", "11"],
            colHeaders: ["AB", "AB'", "A'B", "F = A + B"],
            cells: [
              [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0", highlight: "dim" }],
              [{ value: "0" }, { value: "0" }, { value: "1", highlight: "warn" }, { value: "1", highlight: "success" }],
              [{ value: "0" }, { value: "1", highlight: "warn" }, { value: "0" }, { value: "1", highlight: "success" }],
              [{ value: "1", highlight: "warn" }, { value: "0" }, { value: "0" }, { value: "1", highlight: "success" }]
            ],
            footnote: "Rows AB = 01, 10, 11 all evaluate to 1, matching A OR B."
          },
          components: [
            { label: "Minterms (01, 10, 11)", desc: "Three product terms combine to cover every case except (0,0)." },
            { label: "Distributive Absorption", desc: "A + A'B collapses cleanly to A + B." },
            { label: "Gate Savings", desc: "Drops from 3 ANDs + 2 NOTs + 1 OR to a single 2-input OR gate." }
          ],
          walkthroughSteps: [
            "Factor `A` out of `AB + A'B` to get `A(B + B') = A`.",
            "Apply Boolean distribution on `A + A'B = (A + A')(A + B) = 1 · (A + B) = A + B`.",
            "Verify across all 4 input combinations in the truth table."
          ]
        },
        examples: [
          {
            title: "De Morgan's Law Transformation",
            description: "Converting inverted AND/OR expressions cleanly.",
            language: "text",
            code: `F = ~(A * (B + ~C))
  = ~A + ~(B + ~C)      [De Morgan 1: break outer bar, * -> +]
  = ~A + (~B * C)       [De Morgan 2: break inner bar, + -> *]`,
            output: `F = A' + B'C`
          }
        ],
        complexity: {
          notes: "Exact Boolean minimization (Quine-McCluskey) is exponential in variable count; K-maps handle up to 4–5 variables visually."
        },
        prosCons: {
          advantages: [
            "Drastically lowers transistor count, area, power, and gate propagation delay"
          ],
          disadvantages: [
            "Aggressive minimization can occasionally create static timing hazards (glitches) unless redundant prime implicants are retained"
          ],
          useCases: [
            "RTL synthesis optimization, Karnaugh map reduction, ALU control decoding"
          ]
        },
        examPoints: [
          "Remember $A + \overline{A}B = A + B$ (Redundancy/Absorption law) — appears constantly in exam simplifications.",
          "Self-dual check: A function of $n$ variables is self-dual if $f(\overline{x_1},\dots,\overline{x_n}) = \overline{f(x_1,\dots,x_n)}$, meaning minterm $m_i$ and $m_{2^n-1-i}$ always have opposite outputs."
        ],
        relatedConceptIds: ["coa-logic-gates", "coa-universal-gates"],
        quickRevision: [
          {
            id: "qr-coa-ba-1",
            type: "Output-Based",
            question: "Simplify $F = (A + B)(A + \overline{B})$.",
            answer: "$F = A$",
            explanation: "Expand or apply second distributive law: $A + (B \cdot \overline{B}) = A + 0 = A$."
          },
          {
            id: "qr-coa-ba-2",
            type: "Conceptual",
            question: "How many distinct Boolean functions exist for $n$ binary variables?",
            answer: "$2^{2^n}$",
            explanation: "A truth table has $2^n$ rows, and each row can independently output `0` or `1`."
          }
        ]
      },
      {
        id: "coa-logic-gates",
        title: "Basic & Derived Logic Gates (AND, OR, NOT, XOR, XNOR)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Boolean Logic & Gates",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**Logic gates** are physical transistor switches implementing primitive Boolean functions on binary voltage levels: fundamental gates (`AND`, `OR`, `NOT`) and derived gates (`NAND`, `NOR`, `XOR`, `XNOR`).",
        whyItExists:
          "All complex digital hardware—adders, decoders, caches, and ALUs—is built exclusively by wiring these elementary logic gates together.",
        howItWorks:
          "1. **AND ($A \cdot B$)**: Outputs `1` iff *all* inputs are `1`.\n2. **OR ($A + B$)**: Outputs `1` if *at least one* input is `1`.\n3. **NOT ($\overline{A}$)**: Inverts single input (`0 ↔ 1`).\n4. **XOR ($A \oplus B = A\overline{B} + \overline{A}B$)**: Outputs `1` when inputs **differ** (odd-1s detector).\n5. **XNOR ($A \odot B = AB + \overline{A}\overline{B}$)**: Outputs `1` when inputs are **equal** (equivalence gate).",
        keyDetails: [
          "`XOR` acts as a **controlled inverter**: $A \oplus 0 = A$, $A \oplus 1 = \overline{A}$, and $A \oplus A = 0$.",
          "Multi-input `XOR` computes **odd parity** (`1` if odd number of inputs are `1`).",
          "In CMOS technology, inverting gates (`NOT`, `NAND`, `NOR`) require fewer transistors and are faster than non-inverting `AND`/`OR`."
        ],
        workedExample: {
          title: "Evaluating All 7 Gates on `A = 1, B = 0`",
          scenario:
            "Apply binary inputs `A = 1` and `B = 0` to `AND`, `OR`, `NOT(A)`, `NAND`, `NOR`, `XOR`, and `XNOR`.",
          expectedOutcome:
            "`AND=0`, `OR=1`, `NOT(A)=0`, `NAND=1`, `NOR=0`, `XOR=1`, `XNOR=0`."
        },
        visual: {
          title: "Complete 2-Input Gate Truth Matrix (Highlighting A=1, B=0)",
          caption: "Truth table across all seven standard logic gates.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["0, 0", "0, 1", "1, 0 ★", "1, 1"],
            colHeaders: ["AND", "OR", "NAND", "NOR", "XOR", "XNOR"],
            cells: [
              [{ value: "0" }, { value: "0" }, { value: "1" }, { value: "1" }, { value: "0" }, { value: "1" }],
              [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "0" }, { value: "1" }, { value: "0" }],
              [{ value: "0", highlight: "dim" }, { value: "1", highlight: "success" }, { value: "1", highlight: "success" }, { value: "0", highlight: "dim" }, { value: "1", highlight: "accent" }, { value: "0", highlight: "dim" }],
              [{ value: "1" }, { value: "1" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "1" }]
            ],
            footnote: "Row (A=1, B=0) highlights inequality: XOR=1, XNOR=0."
          },
          components: [
            { label: "AND / NAND", desc: "NAND is exact complement of AND (`0` only when all inputs are `1`)." },
            { label: "OR / NOR", desc: "NOR is exact complement of OR (`1` only when all inputs are `0`)." },
            { label: "XOR / XNOR", desc: "Inequality (XOR=1) vs Equality (XNOR=1) detectors." }
          ],
          walkthroughSteps: [
            "Locate input row `A=1, B=0` in the truth matrix.",
            "Observe `AND=0` (needs both 1s) and `OR=1` (needs at least one 1); `NAND`/`NOR` invert them.",
            "Observe `XOR=1` because inputs differ (`1 ≠ 0`), while `XNOR=0`."
          ]
        },
        examples: [
          {
            title: "3-Input XOR vs 3-Input XNOR Odd/Even Parity",
            description: "Note that 3-input XNOR is NOT an even-number-of-1s detector in the naive 2-input sense—check carefully!",
            language: "text",
            code: `Inputs (A,B,C) = (1, 1, 1):
3-input XOR  = (1 ^ 1) ^ 1 = 0 ^ 1 = 1  (Odd number of 1s -> 1)
3-input XNOR = ~(1 ^ 1 ^ 1) = 0? Wait: XNOR(A,B,C) = (A XNOR B) XNOR C = 1 XNOR 1 = 1!
Key identity: For ODD number of inputs, XOR and XNOR give identical outputs!`,
            output: `For n=3 inputs: (1,1,1) -> XOR=1 AND XNOR=1!`
          }
        ],
        complexity: {
          notes: "Each gate introduces 1 gate propagation delay (typically tens of picoseconds in modern FinFET CMOS)."
        },
        prosCons: {
          advantages: [
            "`XOR` enables single-gate binary addition (sum bit), parity checks, and programmable bit inversion"
          ],
          disadvantages: [
            "`XOR` requires more CMOS transistors (typically 8–12) than `NAND` (4)"
          ],
          useCases: [
            "Half/Full adders (`XOR`), bit comparators (`XNOR`), address decoding (`AND`/`NAND`)"
          ]
        },
        examPoints: [
          "Classic GATE Trap: For an **odd** number of inputs ($n=3, 5, \dots$), `XOR` and `XNOR` produce the **same** truth table! They are complements only for an **even** number of inputs ($n=2, 4, \dots$).",
          "`XOR` is associative and commutative, so $(A \oplus B) \oplus C = A \oplus (B \oplus C)$."
        ],
        relatedConceptIds: ["coa-boolean-algebra", "coa-universal-gates", "coa-half-adder"],
        quickRevision: [
          {
            id: "qr-coa-lg-1",
            type: "Output-Based",
            question: "What is the output of a 4-input `XOR` gate when inputs are `1, 0, 1, 1`?",
            answer: "`1`",
            explanation: "There are three `1`s (odd parity), so `XOR` outputs `1`."
          },
          {
            id: "qr-coa-lg-2",
            type: "Technical",
            question: "How is `XOR` used as a controllable inverter in an ALU adder-subtractor?",
            answer: "Feed `B` and control line `Sub` into an `XOR` gate (`B ⊕ Sub`).",
            explanation: "When `Sub=0`, `B ⊕ 0 = B`; when `Sub=1`, `B ⊕ 1 = ~B`."
          }
        ]
      },
      {
        id: "coa-universal-gates",
        title: "Universal Gates (NAND & NOR Realizations)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Boolean Logic & Gates",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "**NAND** and **NOR** are **universal (functionally complete) gates** because every Boolean function—including `NOT`, `AND`, `OR`, `XOR`, and `XNOR`—can be constructed solely from repeated instances of `NAND` alone or `NOR` alone.",
        whyItExists:
          "Fabricating integrated circuits out of a single uniform CMOS gate type (`NAND` or `NOR`) simplifies silicon layout, shrinks transistor count, and reduces propagation delay.",
        howItWorks:
          "1. **NOT via NAND/NOR**: Tie both inputs together: $\overline{A \cdot A} = \overline{A}$ and $\overline{A + A} = \overline{A}$.\n2. **AND via NAND**: `NAND` followed by `NAND-NOT` (2 NANDs). **OR via NOR**: `NOR` followed by `NOR-NOT` (2 NORs).\n3. **OR via NAND**: Invert both inputs with `NAND-NOT`, then `NAND` them: $\overline{\overline{A}\cdot\overline{B}} = A + B$ (3 NANDs).\n4. **Two-Level SOP ↔ NAND-NAND**: Every Sum-of-Products (`AND-OR`) circuit maps 1-to-1 to a two-level `NAND-NAND` circuit with zero extra gates!",
        keyDetails: [
          "Minimum `NAND` (or `NOR`) gates for basic functions: `NOT = 1`, `AND/OR = 2 or 3`, `XOR = 4`, `XNOR = 5` (with NAND) or `4` (with NOR).",
          "In 2-level logic, `AND-OR` $\equiv$ `NAND-NAND` and `OR-AND` $\equiv$ `NOR-NOR`.",
          "`NAND` is preferred in CMOS standard cells and Flash memory because NMOS transistors in series conduct faster than PMOS in series."
        ],
        workedExample: {
          title: "Building a 2-Input `XOR` Gate Using Only 4 `NAND` Gates",
          scenario:
            "Trace the 4-NAND `XOR` circuit on `A = 1, B = 0`: $g_1 = \overline{AB}$, $g_2 = \overline{A g_1}$, $g_3 = \overline{B g_1}$, $Y = \overline{g_2 g_3}$.",
          expectedOutcome:
            "$g_1 = \overline{1\cdot 0} = 1$, $g_2 = \overline{1\cdot 1} = 0$, $g_3 = \overline{0\cdot 1} = 1$, $Y = \overline{0\cdot 1} = 1$ (matches $1 \oplus 0 = 1$)."
        },
        visual: {
          title: "4-NAND Realization of XOR (Tested at A=1, B=0)",
          caption: "Signal flow through four NAND stages producing A ⊕ B.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "in", title: "Inputs", items: ["A = 1", "B = 0"], tone: "neutral" },
              { id: "g1", title: "NAND 1 (g1)", subtitle: "~(A · B)", items: ["~(1 · 0) = 1"], tone: "warn" },
              { id: "g23", title: "NAND 2 & 3", subtitle: "g2=~(A·g1), g3=~(B·g1)", items: ["g2 = ~(1·1) = 0", "g3 = ~(0·1) = 1"], tone: "accent" },
              { id: "g4", title: "NAND 4 (Output)", subtitle: "~(g2 · g3)", items: ["Y = ~(0 · 1) = 1"], tone: "success" }
            ],
            links: [
              { from: "in", to: "g1", label: "A, B" },
              { from: "g1", to: "g23", label: "g1 = 1" },
              { from: "g23", to: "g4", label: "g2=0, g3=1" }
            ]
          },
          components: [
            { label: "NAND 1", desc: "Computes shared term g1 = ~(AB)." },
            { label: "NAND 2 & 3", desc: "Compute A·B' (inverted) and A'·B (inverted)." },
            { label: "NAND 4", desc: "Combines g2 and g3 via De Morgan's Law to output A ⊕ B." }
          ],
          walkthroughSteps: [
            "Gate 1 computes `g1 = ~(1 · 0) = 1`.",
            "Gate 2 computes `g2 = ~(1 · 1) = 0`, while Gate 3 computes `g3 = ~(0 · 1) = 1`.",
            "Gate 4 computes `Y = ~(0 · 1) = 1`, matching `1 ⊕ 0 = 1`."
          ]
        },
        examples: [
          {
            title: "Minimum NAND vs NOR Gate Counts",
            description: "High-yield reference counts for implementing standard 2-input gates.",
            language: "text",
            code: `Function   | Min NANDs | Min NORs
-----------+-----------+---------
NOT        |     1     |    1
AND        |     2     |    3
OR         |     3     |    2
XOR        |     4     |    5
XNOR       |     5     |    4`,
            output: `NAND excels at AND/XOR; NOR excels at OR/XNOR.`
          }
        ],
        complexity: {
          notes: "4-NAND XOR has a critical path depth of 3 gate delays."
        },
        prosCons: {
          advantages: [
            "Standardizes chip manufacturing around a single gate primitive",
            "Two-level `NAND-NAND` matches SOP expressions with zero extra inverters"
          ],
          disadvantages: [
            "Requires more gates per function when implementing non-native forms (e.g., 5 NANDs for XNOR)"
          ],
          useCases: [
            "ASIC standard-cell libraries, NAND Flash arrays, gate-array FPGAs"
          ]
        },
        examPoints: [
          "Memorize the exact symmetry: `XOR` needs **4 NAND** (or **5 NOR**); `XNOR` needs **5 NAND** (or **4 NOR**).",
          "Both `NAND` and `NOR` are NOT associative! $(A ↑ B) ↑ C \neq A ↑ (B ↑ C)$."
        ],
        relatedConceptIds: ["coa-logic-gates", "coa-boolean-algebra"],
        quickRevision: [
          {
            id: "qr-coa-ug-1",
            type: "Technical",
            question: "What is the minimum number of 2-input `NAND` gates required to build a 2-input `XNOR` gate?",
            answer: "5 NAND gates.",
            explanation: "Build `XOR` with 4 NAND gates and append 1 NAND inverter at the output."
          },
          {
            id: "qr-coa-ug-2",
            type: "Conceptual",
            question: "Why is `NAND` not associative?",
            answer: "Because `((A NAND B) NAND C)` simplifies to `AB + C'`, whereas `(A NAND (B NAND C))` simplifies to `A' + BC`.",
            explanation: "Evaluating `(0 NAND 0) NAND 1 = 1 NAND 1 = 0`, whereas `0 NAND (0 NAND 1) = 0 NAND 1 = 1`."
          }
        ]
      },
      {
        id: "coa-combinational-circuits",
        title: "Combinational Circuits & Propagation Delay",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **combinational circuit** is a memoryless digital network whose outputs at any instant depend **solely on the present combination of inputs**, after a finite **propagation delay ($t_{pd}$)** across its longest gate path.",
        whyItExists:
          "Computers need stateless functional blocks—adders, shifters, multiplexers, and decoders—that transform bit vectors instantaneously without relying on clock edges or stored history.",
        howItWorks:
          "1. **Acyclic Topology**: Contains no feedback loops from outputs back to inputs.\n2. **Design Workflow**: Define problem → build $2^n$-row Truth Table → minimize each output using K-Maps/Boolean algebra → draw gate schematic.\n3. **Critical Path ($t_{pd}$)**: Maximum sum of gate delays from any input pin to any output pin; bounds the maximum clock frequency of surrounding synchronous registers.",
        keyDetails: [
          "Zero internal state or clock input: identical inputs *always* yield identical steady-state outputs.",
          "Temporary output spikes called **glitches (static/dynamic hazards)** can occur during unequal-delay path transitions before settling.",
          "Examples: Half/Full Adder, Subtractor, Multiplexer, Demultiplexer, Encoder, Decoder, Magnitude Comparator."
        ],
        workedExample: {
          title: "2-Bit Equality Comparator `E = (A₁ ⊙ B₁) · (A₀ ⊙ B₀)`",
          scenario:
            "Compare 2-bit vectors `A = 10₂` and `B = 10₂` assuming each `XNOR` gate takes `2 ns` and the final `AND` gate takes `1 ns`.",
          expectedOutcome:
            "`A₁ ⊙ B₁ = 1`, `A₀ ⊙ B₀ = 1`, `E = 1 · 1 = 1` (equal). Critical path propagation delay $t_{pd} = 2 + 1 = 3\\text{ ns}$."
        },
        visual: {
          title: "Combinational 2-Bit Comparator Datapath (A=10₂, B=10₂)",
          caption: "Acyclic forward-only gate stages with critical path t_pd = 3 ns.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "in", title: "Inputs (t=0 ns)", items: ["A1=1, B1=1", "A0=0, B0=0"], tone: "neutral" },
              { id: "xnor", title: "2× XNOR Stage", subtitle: "Delay = 2 ns", items: ["1 ⊙ 1 = 1", "0 ⊙ 0 = 1"], tone: "accent" },
              { id: "and", title: "AND Stage", subtitle: "Delay = 1 ns", items: ["E = 1 · 1 = 1"], tone: "success" }
            ],
            links: [
              { from: "in", to: "xnor", label: "Parallel Bitwise" },
              { from: "xnor", to: "and", label: "t = 2 ns" }
            ]
          },
          components: [
            { label: "Parallel XNOR Gates", desc: "Check bit-by-bit equality simultaneously in 2 ns." },
            { label: "Final AND Gate", desc: "Combines bit matches in 1 ns to assert E = 1." },
            { label: "Critical Path (3 ns)", desc: "Longest input-to-output path sets combinational settle time." }
          ],
          walkthroughSteps: [
            "At `t = 0 ns`, present inputs `A = 10` and `B = 10` arrive at the XNOR inputs.",
            "At `t = 2 ns`, both XNOR gates finish computing `1` in parallel.",
            "At `t = 3 ns`, the final AND gate outputs steady-state `E = 1`."
          ]
        },
        examples: [
          {
            title: "Combinational Critical Path Calculation",
            description: "Why parallel stages do not add delays.",
            language: "text",
            code: `Path 1: A1 -> XNOR1 (2 ns) -> AND (1 ns) = 3 ns
Path 2: A0 -> XNOR0 (2 ns) -> AND (1 ns) = 3 ns
Critical Path t_pd = max(Path 1, Path 2) = 3 ns (NOT 5 ns!)`,
            output: `Max delay = 3 ns`
          }
        ],
        complexity: {
          timeAverage: "O(depth) gate propagation delay",
          space: "O(gates)"
        },
        prosCons: {
          advantages: [
            "Predictable input-to-output latency with no clock synchronization overhead",
            "Simple formal verification via truth tables"
          ],
          disadvantages: [
            "Cannot remember past inputs or execute multi-cycle iteration on its own"
          ],
          useCases: [
            "ALU arithmetic blocks, barrel shifters, address decoders, MUX routing"
          ]
        },
        examPoints: [
          "Combinational circuits NEVER have memory elements or feedback loops; any feedback loop turns the circuit into sequential or unstable.",
          "Critical path delay $t_{pd}$ is the **maximum** delay path, not the sum of all gates in the circuit."
        ],
        relatedConceptIds: ["coa-half-adder", "coa-multiplexer", "coa-sequential-circuits"],
        quickRevision: [
          {
            id: "qr-coa-comb-1",
            type: "Conceptual",
            question: "What fundamentally distinguishes a combinational circuit from a sequential circuit?",
            answer: "A combinational circuit depends only on current inputs (no memory/feedback), whereas a sequential circuit depends on both current inputs and stored past state.",
            explanation: "Flip-flops and feedback paths give sequential circuits memory."
          },
          {
            id: "qr-coa-comb-2",
            type: "Output-Based",
            question: "A combinational circuit has two parallel paths of 4 ns and 7 ns feeding a final 2 ns gate. What is its propagation delay $t_{pd}$?",
            answer: "9 ns.",
            explanation: "$t_{pd} = \max(4, 7) + 2 = 9\text{ ns}$."
          }
        ]
      },
      {
        id: "coa-half-adder",
        title: "Half Adder Circuit",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **Half Adder** is a combinational circuit that adds two 1-bit binary operands ($A$ and $B$), producing two outputs: **Sum ($S = A \oplus B$)** and **Carry ($C = A \cdot B$)**.",
        whyItExists:
          "It is the minimal hardware building block for binary addition, capable of adding the least significant bit column (where no carry-in exists) or composing larger Full Adders.",
        howItWorks:
          "1. **Sum Gate (`XOR`)**: Computes $S = A \oplus B$, giving `1` when exactly one operand is `1` (`0+1=1`, `1+0=1`) and `0` when both match (`0+0=0`, `1+1=0`).\n2. **Carry Gate (`AND`)**: Computes $C = A \cdot B$, asserting carry `1` only when both inputs are `1` (`1+1 = 10₂`).\n3. **Limitation**: Lacks a $C_{\text{in}}$ pin, so it cannot directly add bit positions $i \ge 1$ of multi-bit numbers.",
        keyDetails: [
          "Requires just **2 gates**: 1 `XOR` + 1 `AND` (or **5 NAND** gates).",
          "Critical path delay is `1` gate delay (`max(t_XOR, t_AND)`).",
          "Two Half Adders + one `OR` gate construct a complete 1-bit **Full Adder**."
        ],
        workedExample: {
          title: "Adding `A = 1` and `B = 1` in a Half Adder",
          scenario:
            "Apply inputs `A = 1` and `B = 1` to a Half Adder.",
          expectedOutcome:
            "`S = 1 ⊕ 1 = 0`, `C = 1 · 1 = 1`, representing binary `10₂` (`2₁₀`)."
        },
        visual: {
          title: "Half Adder Truth Table & Gate Outputs (A=1, B=1)",
          caption: "XOR produces Sum (S) and AND produces Carry (C) in parallel.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["0 + 0", "0 + 1", "1 + 0", "1 + 1 ★"],
            colHeaders: ["A", "B", "Sum (A ⊕ B)", "Carry (A · B)"],
            cells: [
              [{ value: "0" }, { value: "0" }, { value: "0" }, { value: "0" }],
              [{ value: "0" }, { value: "1" }, { value: "1" }, { value: "0" }],
              [{ value: "1" }, { value: "0" }, { value: "1" }, { value: "0" }],
              [{ value: "1", highlight: "warn" }, { value: "1", highlight: "warn" }, { value: "0", highlight: "accent" }, { value: "1", highlight: "success" }]
            ],
            footnote: "Row (1,1) yields C=1, S=0 -> binary 10₂ (decimal 2)."
          },
          components: [
            { label: "Sum Output (S = A ⊕ B)", desc: "LSB of the 2-bit addition result." },
            { label: "Carry Output (C = A · B)", desc: "MSB carry bit forwarded to next column." }
          ],
          walkthroughSteps: [
            "Drive inputs `A = 1` and `B = 1` simultaneously into the `XOR` and `AND` gates.",
            "The `XOR` gate evaluates `1 ⊕ 1 = 0` for Sum `S`.",
            "The `AND` gate evaluates `1 · 1 = 1` for Carry `C`, representing `10₂`."
          ]
        },
        examples: [
          {
            title: "Half Adder in 5 NAND Gates",
            description: "Minimal universal-gate construction reusing the `~(AB)` term.",
            language: "text",
            code: `g1 = ~(A * B)      // shared NAND
S  = A XOR B       // 4 NANDs total using g1
C  = ~(g1 * g1)    // 1 extra NAND inverter on g1 gives A*B!
Total = 5 NAND gates.`,
            output: `S = A ^ B, C = A & B using 5 NANDs`
          }
        ],
        complexity: {
          timeAverage: "1 gate delay (parallel XOR and AND)",
          space: "2 gates (1 XOR + 1 AND)"
        },
        prosCons: {
          advantages: [
            "Minimal hardware cost for 2-input 1-bit addition"
          ],
          disadvantages: [
            "Cannot accept a carry-in ($C_{\text{in}}$) from a lower bit stage"
          ],
          useCases: [
            "LSB column of ripple-carry adders, building block inside Full Adders"
          ]
        },
        examPoints: [
          "Minimum NAND gates for a Half Adder is **5** (not 6!), because `~(A·B)` is already computed inside the 4-NAND XOR.",
          "Half Subtractor differs only in Borrow: `Diff = A ⊕ B`, `Borrow = (~A) · B`."
        ],
        relatedConceptIds: ["coa-full-adder", "coa-logic-gates"],
        quickRevision: [
          {
            id: "qr-coa-ha-1",
            type: "Technical",
            question: "What are the Boolean equations for a Half Adder's Sum and Carry?",
            answer: "$S = A \oplus B$ and $C = A \cdot B$.",
            explanation: "Sum is `1` when inputs differ; Carry is `1` when both inputs are `1`."
          },
          {
            id: "qr-coa-ha-2",
            type: "Conceptual",
            question: "Why can't a Half Adder add bit 3 of two 8-bit integers directly?",
            answer: "Because it has no Carry-In ($C_{\text{in}}$) input to receive the carry generated by bit 2.",
            explanation: "Multi-bit addition requires Full Adders for all bit positions above bit 0."
          }
        ]
      },
      {
        id: "coa-full-adder",
        title: "Full Adder & Ripple-Carry Multi-Bit Addition",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **Full Adder** adds three 1-bit inputs—$A$, $B$, and carry-in $C_{\text{in}}$—producing **Sum ($S = A \oplus B \oplus C_{\text{in}}$)** and **Carry-Out ($C_{\text{out}} = AB + C_{\text{in}}(A \oplus B)$)**.",
        whyItExists:
          "Chaining $n$ Full Adders in series (carry-out to next carry-in) enables arbitrary $n$-bit binary addition inside every CPU's ALU.",
        howItWorks:
          "1. **Sum Logic**: $S = A \oplus B \oplus C_{\text{in}}$ computes odd parity of all three inputs.\n2. **Carry-Out Logic**: $C_{\text{out}} = AB + BC_{\text{in}} + AC_{\text{in}} = AB + C_{\text{in}}(A \oplus B)$ (majority function: `1` if at least two inputs are `1`).\n3. **Two-Half-Adder Construction**: Half Adder 1 computes $S_1 = A \oplus B$ and $C_1 = AB$; Half Adder 2 adds $S_1$ and $C_{\text{in}}$; an `OR` gate merges $C_1 + C_2$ into $C_{\text{out}}$.\n4. **Ripple-Carry Delay**: In an $n$-bit Ripple-Carry Adder, bit $i$ must wait for $C_{i}$ from bit $i-1$, giving $O(n)$ carry delay.",
        keyDetails: [
          "A Full Adder requires **2 Half Adders + 1 OR gate** (or **9 NAND** gates).",
          "$C_{\text{out}}$ is simply the **3-input Majority function** (`1` when $\ge 2$ of $\{A, B, C_{\text{in}}\}$ are `1`).",
          "Carry-Lookahead Adders (CLA) speed up $O(n)$ ripple delay to $O(\log n)$ by precomputing Generate ($G_i = A_i B_i$) and Propagate ($P_i = A_i \oplus B_i$)."
        ],
        workedExample: {
          title: "Evaluating Full Adder for `A = 1, B = 1, Cin = 1`",
          scenario:
            "Trace the two-Half-Adder Full Adder circuit when all three inputs are `1`.",
          expectedOutcome:
            "HA1: $S_1 = 1 \oplus 1 = 0$, $C_1 = 1\cdot 1 = 1$. HA2: $S = 0 \oplus 1 = 1$, $C_2 = 0\cdot 1 = 0$. OR gate: $C_{\text{out}} = 1 + 0 = 1$. Output = `11₂` (`3₁₀`)."
        },
        visual: {
          title: "Full Adder Built from 2 Half Adders + OR (A=1, B=1, Cin=1)",
          caption: "Internal signal propagation producing Sum = 1 and Cout = 1.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "ha1", title: "Half Adder 1", subtitle: "Inputs: A=1, B=1", items: ["S1 = 1⊕1 = 0", "C1 = 1·1 = 1"], tone: "accent" },
              { id: "ha2", title: "Half Adder 2", subtitle: "Inputs: S1=0, Cin=1", items: ["S = 0⊕1 = 1", "C2 = 0·1 = 0"], tone: "success" },
              { id: "or", title: "OR Gate", subtitle: "C1 + C2", items: ["Cout = 1 + 0 = 1"], tone: "warn" }
            ],
            links: [
              { from: "ha1", to: "ha2", label: "S1 = 0" },
              { from: "ha1", to: "or", label: "C1 = 1" },
              { from: "ha2", to: "or", label: "C2 = 0" }
            ]
          },
          components: [
            { label: "Half Adder 1", desc: "Adds A and B, generating partial sum S1 and local carry C1." },
            { label: "Half Adder 2", desc: "Adds S1 and Cin, producing final Sum S and propagate carry C2." },
            { label: "Final OR Gate", desc: "Combines C1 and C2; at most one of C1, C2 can ever be 1." }
          ],
          walkthroughSteps: [
            "Half Adder 1 computes `S1 = 1 ⊕ 1 = 0` and `C1 = 1 · 1 = 1`.",
            "Half Adder 2 combines `S1 = 0` with `Cin = 1` to output final `S = 1` and `C2 = 0`.",
            "The OR gate merges `C1 = 1` and `C2 = 0` to output `Cout = 1` (total = `11₂ = 3`)."
          ]
        },
        examples: [
          {
            title: "4-Bit Ripple-Carry Addition Trace",
            description: "Chaining 4 Full Adders to add `0101 (5) + 0011 (3)`.",
            language: "text",
            code: `Bit 0: 1 + 1 + Cin(0) -> S0 = 0, C1 = 1
Bit 1: 0 + 1 + C1(1)  -> S1 = 0, C2 = 1
Bit 2: 1 + 0 + C2(1)  -> S2 = 0, C3 = 1
Bit 3: 0 + 0 + C3(1)  -> S3 = 1, C4 = 0
Result = 1000_2 (8)`,
            output: `5 + 3 = 8 (4-bit Ripple-Carry)`
          }
        ],
        complexity: {
          timeAverage: "O(n) Ripple-Carry delay; O(log n) with Carry-Lookahead",
          space: "n Full Adders"
        },
        prosCons: {
          advantages: [
            "Modular bit-slice design scales effortlessly to 32-bit or 64-bit adders"
          ],
          disadvantages: [
            "Ripple-carry propagation is slow for wide CPU words without lookahead logic"
          ],
          useCases: [
            "CPU ALUs, program counter incrementers, address offset calculators"
          ]
        },
        examPoints: [
          "Minimum NAND gates for a Full Adder is **9** (two 4-NAND Half Adders share carry terms cleanly).",
          "In a Full Adder, $C_1$ and $C_2$ can NEVER both be `1` simultaneously, so the final `OR` gate could even be replaced by `XOR`!"
        ],
        relatedConceptIds: ["coa-half-adder", "coa-binary-add-sub", "coa-cpu-alu"],
        quickRevision: [
          {
            id: "qr-coa-fa-1",
            type: "Output-Based",
            question: "What are `(S, Cout)` of a Full Adder when `A = 1, B = 0, Cin = 1`?",
            answer: "`S = 0, Cout = 1`",
            explanation: "`1 + 0 + 1 = 2 = 10₂`, so Sum = `0` and Carry-Out = `1`."
          },
          {
            id: "qr-coa-fa-2",
            type: "Technical",
            question: "How many Half Adders and OR gates are needed to build one Full Adder?",
            answer: "2 Half Adders and 1 OR gate.",
            explanation: "HA1 adds `A, B`; HA2 adds `S1, Cin`; the OR gate combines the two partial carries."
          }
        ]
      },
      {
        id: "coa-multiplexer",
        title: "Multiplexer (MUX — Data Selector)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **$2^n$-to-1 Multiplexer (MUX)** is a combinational data selector with $2^n$ data inputs ($I_0 \dots I_{2^n-1}$), $n$ select lines ($S_{n-1}\dots S_0$), and a single output $Y$ equal to the selected input $I_{\text{select}}$.",
        whyItExists:
          "CPUs constantly choose one source among multiple candidates—such as forwarding an ALU result vs reading a register, or routing PC+4 vs a branch target—over a single shared bus.",
        howItWorks:
          "1. **Boolean Equation (4:1 MUX)**: $Y = \overline{S_1}\overline{S_0}I_0 + \overline{S_1}S_0I_1 + S_1\overline{S_0}I_2 + S_1S_0I_3$.\n2. **Selection Mechanism**: Only the minterm matching the binary value on $(S_1, S_0)$ evaluates to `1`, gating that single input $I_k$ through to the `OR` output.\n3. **Universal Function Generator**: Any $n$-variable Boolean function can be implemented directly by a $2^n:1$ MUX (tying inputs to `0`/`1`) or even a $2^{n-1}:1$ MUX (tying inputs to `{0, 1, V, V'}`).",
        keyDetails: [
          "A $2^n:1$ MUX acts as a **parallel-to-serial** converter and **universal combinational logic block**.",
          "Large MUXes (e.g., 16:1) are built as trees of smaller MUXes (e.g., five 4:1 MUXes).",
          "FPGA Lookup Tables (LUTs) are fundamentally programmable multiplexers."
        ],
        workedExample: {
          title: "4:1 Multiplexer Routing with Select `S₁S₀ = 10₂`",
          scenario:
            "Given data inputs `I₀ = 0, I₁ = 1, I₂ = 1, I₃ = 0` and select lines `S₁ = 1, S₀ = 0`, determine output `Y`.",
          expectedOutcome:
            "Select `10₂ = 2`, so only the third product term $S_1\overline{S_0}I_2 = 1\cdot 1\cdot 1 = 1$ activates; output $Y = I_2 = 1$."
        },
        visual: {
          title: "4:1 Multiplexer Selection at S₁S₀ = 10₂",
          caption: "Select value 2 opens path from input I₂ directly to output Y.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "inputs", title: "Data Inputs", items: ["I0 = 0 (blocked)", "I1 = 1 (blocked)", "I2 = 1 (SELECTED)", "I3 = 0 (blocked)"], tone: "neutral" },
              { id: "mux", title: "4:1 MUX Core", subtitle: "Select S1S0 = 10₂ (2)", items: ["Decode 10₂ -> Gate I2"], tone: "accent" },
              { id: "out", title: "Output Y", items: ["Y = I2 = 1"], tone: "success" }
            ],
            links: [
              { from: "inputs", to: "mux", label: "I0..I3" },
              { from: "mux", to: "out", label: "Y = 1" }
            ]
          },
          components: [
            { label: "Data Inputs (I₀..I₃)", desc: "Four candidate signals; only I₂ passes through." },
            { label: "Select Lines (S₁S₀ = 10₂)", desc: "Binary index 2 picks I₂ and suppresses I₀, I₁, I₃." },
            { label: "Single Output (Y)", desc: "Outputs Y = 1 matching I₂." }
          ],
          walkthroughSteps: [
            "Apply select bits `S₁ = 1, S₀ = 0` (binary `2`).",
            "Internal decoder enables the `AND` gate attached to `I₂` while disabling `I₀, I₁, I₃`.",
            "Output OR gate forwards `I₂ = 1` onto output `Y`."
          ]
        },
        examples: [
          {
            title: "Implementing 3-Variable `XOR(A,B,C)` Using a 4:1 MUX",
            description: "Connect `A, B` to select pins `S₁, S₀` and feed `{C, ~C}` to data pins.",
            language: "text",
            code: `S1=A, S0=B:
AB=00 -> F = 0^0^C = C   -> I0 = C
AB=01 -> F = 0^1^C = ~C  -> I1 = ~C
AB=10 -> F = 1^0^C = ~C  -> I2 = ~C
AB=11 -> F = 1^1^C = C   -> I3 = C`,
            output: `One 4:1 MUX + 1 inverter implements 3-input XOR.`
          }
        ],
        complexity: {
          timeAverage: "2 gate delays (AND-OR) + 1 inverter delay",
          space: "O(2^n) gates for 2^n:1 MUX"
        },
        prosCons: {
          advantages: [
            "Drastically shrinks wiring by sharing one output channel across many sources",
            "Can synthesize arbitrary Boolean functions without designing custom gate networks"
          ],
          disadvantages: [
            "Input count grows exponentially ($2^n$) with select line count"
          ],
          useCases: [
            "CPU datapath forwarding/source selection, FPGA LUTs, time-division multiplexing"
          ]
        },
        examPoints: [
          "To build a $16:1$ MUX using only $4:1$ MUXes, you need $4 + 1 = 5$ four-to-one MUXes (general formula: $\lceil (M-1)/(K-1) \rceil$).",
          "A $2^{n-1}:1$ MUX plus at most one `NOT` gate can implement **any** $n$-variable Boolean function."
        ],
        relatedConceptIds: ["coa-demultiplexer", "coa-decoder", "coa-combinational-circuits"],
        quickRevision: [
          {
            id: "qr-coa-mux-1",
            type: "Output-Based",
            question: "How many `2:1` multiplexers are needed to build a `16:1` multiplexer?",
            answer: "15 `2:1` multiplexers.",
            explanation: "Binary tree of `8 + 4 + 2 + 1 = 15` (or $(16 - 1)/(2 - 1) = 15$)."
          },
          {
            id: "qr-coa-mux-2",
            type: "Technical",
            question: "How many select lines does a `64:1` MUX require?",
            answer: "6 select lines.",
            explanation: "Because $2^6 = 64$."
          }
        ]
      },
      {
        id: "coa-demultiplexer",
        title: "Demultiplexer (DEMUX — Data Distributor)",
        difficulty: "Beginner",
        estimatedReadMins: 4,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **1-to-$2^n$ Demultiplexer (DEMUX)** performs the inverse of a multiplexer: it takes a single data input $D_{\text{in}}$ and $n$ select lines ($S_{n-1}\dots S_0$), routing $D_{\text{in}}$ exclusively to one of $2^n$ output lines ($Y_0 \dots Y_{2^n-1}$) while forcing all unselected outputs to `0`.",
        whyItExists:
          "When a single shared bus or serial stream must deliver data to one specific register, memory bank, or I/O port at a time, a DEMUX distributes that signal cleanly.",
        howItWorks:
          "1. **Boolean Equations (1:4 DEMUX)**: $Y_0 = \overline{S_1}\overline{S_0}D_{\text{in}}$, $Y_1 = \overline{S_1}S_0D_{\text{in}}$, $Y_2 = S_1\overline{S_0}D_{\text{in}}$, $Y_3 = S_1S_0D_{\text{in}}$.\n2. **Routing**: The $n$-bit select code enables exactly one 3-input `AND` gate, passing $D_{\text{in}}$ to $Y_{\text{select}}$.\n3. **Decoder Equivalence**: A $1:2^n$ DEMUX is hardware-identical to an $n$-to-$2^n$ **Decoder with an Enable pin**, where $D_{\text{in}}$ is simply wired to `Enable`!",
        keyDetails: [
          "Acts as a **serial-to-parallel** distributor.",
          "All non-selected outputs remain `0` (in active-high logic).",
          "A DEMUX with $D_{\text{in}} = 1$ behaves identically to an enabled Decoder."
        ],
        workedExample: {
          title: "1:4 DEMUX Routing `Din = 1` with Select `S₁S₀ = 11₂`",
          scenario:
            "Drive `Din = 1` and select lines `S₁ = 1, S₀ = 1` into a 1:4 DEMUX.",
          expectedOutcome:
            "Select `11₂ = 3` enables `Y₃ = 1 · 1 · Din = 1`, while `Y₀ = Y₁ = Y₂ = 0`."
        },
        visual: {
          title: "1:4 Demultiplexer Output Selection (Din=1, S₁S₀=11₂)",
          caption: "Single input Din routes exclusively to Y₃.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "din", title: "Single Input", items: ["Din = 1", "Select S1S0 = 11₂"], tone: "accent" },
              { id: "demux", title: "1:4 DEMUX", subtitle: "Minterm Match", items: ["m3 = S1·S0 = 1"], tone: "warn" },
              { id: "outs", title: "4 Output Lines", items: ["Y0 = 0", "Y1 = 0", "Y2 = 0", "Y3 = Din = 1"], tone: "success" }
            ],
            links: [
              { from: "din", to: "demux", label: "Din, S1, S0" },
              { from: "demux", to: "outs", label: "Route to Y3" }
            ]
          },
          components: [
            { label: "Data Input (Din = 1)", desc: "Forwarded strictly to the selected output line." },
            { label: "Select (S₁S₀ = 11₂)", desc: "Activates output index 3." },
            { label: "Outputs (Y₀..Y₃)", desc: "Y₃ = 1 while Y₀, Y₁, Y₂ remain 0." }
          ],
          walkthroughSteps: [
            "Assert `Din = 1` and select code `S₁S₀ = 11₂` (`3`).",
            "Only the AND gate for `Y₃` (`S₁·S₀·Din`) receives all `1`s.",
            "`Y₃` outputs `1` while `Y₀, Y₁, Y₂` are forced to `0`."
          ]
        },
        examples: [
          {
            title: "DEMUX Truth Table (1:4)",
            description: "Output channels follow `Din` exclusively on the selected line.",
            language: "text",
            code: `S1 S0 | Y3 Y2 Y1 Y0
------+-------------
 0  0 |  0  0  0 Din
 0  1 |  0  0 Din 0
 1  0 |  0 Din 0  0
 1  1 | Din 0  0  0`,
            output: `At S1S0=11, Y3=Din and Y2=Y1=Y0=0`
          }
        ],
        complexity: {
          timeAverage: "2 gate delays (select inverter + output AND)",
          space: "O(2^n) AND gates"
        },
        prosCons: {
          advantages: [
            "Minimal hardware to steer one signal to $2^n$ destinations"
          ],
          disadvantages: [
            "Only one destination can receive data per clock cycle"
          ],
          useCases: [
            "Register-file write-enable steering, serial-to-parallel UART buffers, memory chip-select"
          ]
        },
        examPoints: [
          "A `1:2^n` DEMUX is functionally identical to an `n:2^n` **Decoder with Enable** (`Din` connects to `Enable`).",
          "Unlike a MUX (which has `2^n` inputs and `1` output), a DEMUX has `1` input and `2^n` outputs."
        ],
        relatedConceptIds: ["coa-multiplexer", "coa-decoder"],
        quickRevision: [
          {
            id: "qr-coa-dmux-1",
            type: "Conceptual",
            question: "How can an `n`-to-`2^n` Decoder with an Enable pin be used as a `1`-to-`2^n` Demultiplexer?",
            answer: "Wire the DEMUX data input `Din` to the Decoder's `Enable` pin and the select lines `S` to the Decoder's address inputs.",
            explanation: "When `Din = 0`, Enable disables all outputs (`0`); when `Din = 1`, the addressed output becomes `1`."
          },
          {
            id: "qr-coa-dmux-2",
            type: "Output-Based",
            question: "In a `1:8` DEMUX with `Din = 0` and `S = 101₂`, what are outputs `Y₀..Y₇`?",
            answer: "All outputs `Y₀..Y₇` are `0`.",
            explanation: "Since `Din = 0`, `Y₅ = Din = 0` and all unselected outputs are also `0`."
          }
        ]
      },
      {
        id: "coa-encoder",
        title: "Encoders & Priority Encoders",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **$2^n$-to-$n$ Encoder** compresses $2^n$ input request lines into an $n$-bit binary code identifying the active input; a **Priority Encoder** resolves simultaneous active inputs by outputting the binary index of the **highest-priority** active line plus a **Valid ($V$)** bit.",
        whyItExists:
          "Hardware interrupt lines, keyboards, and cache way-hit detectors frequently raise multiple request signals at once; a Priority Encoder deterministically picks the highest-ranked request in a single combinational cycle.",
        howItWorks:
          "1. **Simple 4:2 Encoder**: Assumes *at most one* input is `1`: $Y_1 = I_2 + I_3$, $Y_0 = I_1 + I_3$. Fails silently if two inputs are `1` simultaneously (e.g., $I_1=I_2=1 \rightarrow Y=11_2 = 3$!).\n2. **4:2 Priority Encoder ($I_3 > I_2 > I_1 > I_0$)**: Masks lower lines whenever a higher line is `1`: $Y_1 = I_2 + I_3$, $Y_0 = I_3 + \overline{I_2}I_1$, and $V = I_0 + I_1 + I_2 + I_3$.\n3. **Valid Bit ($V$)**: Distinguishes `all inputs 0` ($V=0$) from `I₀ = 1` ($Y=00_2, V=1$).",
        keyDetails: [
          "Standard encoders fail when 0 or $\ge 2$ inputs are active; **Priority Encoders** handle all $2^{2^n}$ input combinations safely.",
          "The **Valid ($V$)** output is critical because `00` would otherwise be ambiguous between `I₀=1` and `no input active`.",
          "Used in Programmable Interrupt Controllers (PICs) to pick the highest-priority IRQ."
        ],
        workedExample: {
          title: "4-to-2 Priority Encoder on Simultaneous Requests `I₃I₂I₁I₀ = 0110₂`",
          scenario:
            "Both `I₂` and `I₁` are asserted (`I₃=0, I₂=1, I₁=1, I₀=0`) in a 4:2 Priority Encoder where `I₃` has highest priority.",
          expectedOutcome:
            "`I₂` outranks `I₁`, so `Y₁ = I₂ + I₃ = 1`, `Y₀ = I₃ + (~I₂)·I₁ = 0 + 0·1 = 0`, `V = 1` → binary `10₂` (index 2)."
        },
        visual: {
          title: "4-to-2 Priority Encoder Truth Matrix (I₃ > I₂ > I₁ > I₀)",
          caption: "Don't-care 'X' entries mask lower-priority active lines cleanly.",
          spec: {
            kind: "matrix-dp",
            rowHeaders: ["0 0 0 0", "0 0 0 1", "0 0 1 X", "0 1 X X ★", "1 X X X"],
            colHeaders: ["Priority Match", "Y₁", "Y₀", "Valid (V)"],
            cells: [
              [{ value: "None" }, { value: "X" }, { value: "X" }, { value: "0", highlight: "dim" }],
              [{ value: "I₀" }, { value: "0" }, { value: "0" }, { value: "1", highlight: "success" }],
              [{ value: "I₁" }, { value: "0" }, { value: "1" }, { value: "1", highlight: "success" }],
              [{ value: "I₂ (0110 matches)", highlight: "warn" }, { value: "1", highlight: "accent" }, { value: "0", highlight: "accent" }, { value: "1", highlight: "success" }],
              [{ value: "I₃ (Highest)" }, { value: "1" }, { value: "1" }, { value: "1", highlight: "success" }]
            ],
            footnote: "Input 0110 matches row '0 1 X X', yielding Y1Y0 = 10₂ and V = 1."
          },
          components: [
            { label: "Priority Masking (X)", desc: "When I₂ = 1 and I₃ = 0, I₁ and I₀ are ignored." },
            { label: "Encoded Output (Y₁Y₀)", desc: "Outputs binary index 2 (`10₂`)." },
            { label: "Valid Flag (V)", desc: "Asserts 1 whenever at least one request line is high." }
          ],
          walkthroughSteps: [
            "Present `I₃I₂I₁I₀ = 0110₂` (both `I₂` and `I₁` active).",
            "Highest-priority active bit is `I₂`, matching row `0 1 X X`.",
            "Circuit outputs `Y₁Y₀ = 10₂` and `V = 1`."
          ]
        },
        examples: [
          {
            title: "Simple Encoder Bug vs Priority Encoder Fix",
            description: "Why Priority Encoders are mandatory when multiple inputs can assert.",
            language: "text",
            code: `Inputs I3..I0 = 0110 (I2=1, I1=1):
Simple 4:2 Encoder:   Y1 = I2+I3 = 1, Y0 = I1+I3 = 1 -> outputs 11_2 (I3!) WRONG!
Priority 4:2 Encoder: Y1 = I2+I3 = 1, Y0 = I3 + (~I2)*I1 = 0 -> outputs 10_2 (I2) CORRECT!`,
            output: `Priority encoder safely outputs index 2 (10₂)`
          }
        ],
        complexity: {
          timeAverage: "O(1) 2-to-3 gate delays",
          space: "O(n · 2^n) gate inputs"
        },
        prosCons: {
          advantages: [
            "Compresses $2^n$ parallel wires down to $n$ binary code lines",
            "Deterministic hardware arbitration of simultaneous interrupt requests"
          ],
          disadvantages: [
            "Fixed static priority can starve lower-priority lines under heavy load"
          ],
          useCases: [
            "Interrupt request controllers (IRQs), keyboard scan matrices, floating-point leading-zero counters"
          ]
        },
        examPoints: [
          "An `8:3` Priority Encoder has **8** data inputs and **4** outputs (`Y₂, Y₁, Y₀` plus `Valid V`).",
          "Watch out for the `I₀ = 1` vs `all zeros` case: only the `Valid` output `V` distinguishes them."
        ],
        relatedConceptIds: ["coa-decoder", "coa-cpu-interrupts-dma"],
        quickRevision: [
          {
            id: "qr-coa-enc-1",
            type: "Output-Based",
            question: "In a 4:2 Priority Encoder (`I₃` highest), what are `(Y₁, Y₀, V)` when `I₃I₂I₁I₀ = 1011₂`?",
            answer: "`Y₁ = 1, Y₀ = 1, V = 1`",
            explanation: "`I₃ = 1` overrides all lower bits, outputting binary `11₂` (`3`)."
          },
          {
            id: "qr-coa-enc-2",
            type: "Conceptual",
            question: "Why does a Priority Encoder include a `Valid (V)` output bit?",
            answer: "To distinguish `I₀ = 1` (`Y = 00, V = 1`) from `no active input` (`Y = XX, V = 0`).",
            explanation: "Without `V`, an output of `00` would be ambiguous."
          }
        ]
      },
      {
        id: "coa-decoder",
        title: "Decoders & Minterm Expansion",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Combinational Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "An **$n$-to-$2^n$ Decoder** converts an $n$-bit binary input code into $2^n$ mutually exclusive output lines ($m_0 \dots m_{2^n-1}$), asserting **exactly one** output line corresponding to the input's decimal value (when `Enable = 1`).",
        whyItExists:
          "CPUs need to turn compact binary addresses and opcodes into individual physical control wires—such as selecting one exact RAM row or enabling one specific register.",
        howItWorks:
          "1. **Minterm Generation**: Each output $Y_k$ is an $n$-input `AND` gate (with `Enable`) generating minterm $m_k$.\n2. **Arbitrary Function Implementation**: Because a decoder generates all $2^n$ minterms simultaneously, attaching an `OR` gate to the required minterm pins implements any Boolean function.\n3. **Hierarchical Expansion**: Multiple smaller decoders (e.g., two `2:4` decoders) combine into a larger decoder (`3:8`) by wiring the MSB input to complementary `Enable` pins.",
        keyDetails: [
          "Every $n$-to-$2^n$ decoder is a hardware **minterm generator**.",
          "With an `Enable` input, a decoder doubles as a $1:2^n$ **Demultiplexer**.",
          "An `AND`-gate active-high decoder generates minterms (use `OR` for SOP); a `NAND`-gate active-low decoder generates maxterm complements (use `NAND` for SOP)."
        ],
        workedExample: {
          title: "3-to-8 Decoder Activation on `A₂A₁A₀ = 101₂` (`E = 1`)",
          scenario:
            "Apply `Enable = 1` and 3-bit address `A₂A₁A₀ = 101₂` (`5`) to a 3-to-8 active-high decoder.",
          expectedOutcome:
            "Only `Y₅ = A₂ · (~A₁) · A₀ · E = 1` is asserted; `Y₀..Y₄, Y₆, Y₇` remain `0`."
        },
        visual: {
          title: "3-to-8 Decoder & Minterm Output Selection (A = 101₂)",
          caption: "Binary address 101₂ activates minterm line Y₅ = 1 exclusively.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "addr", title: "3-Bit Address + E", items: ["A2 A1 A0 = 1 0 1 (5)", "Enable E = 1"], tone: "accent" },
              { id: "dec", title: "3-to-8 Decoder", subtitle: "8 Minterm AND Gates", items: ["Y5 = A2 · A1' · A0 · E"], tone: "warn" },
              { id: "lines", title: "Decoded Outputs", items: ["Y0..Y4 = 0", "Y5 = 1 (ACTIVE)", "Y6, Y7 = 0"], tone: "success" }
            ],
            links: [
              { from: "addr", to: "dec", label: "3 Wires + E" },
              { from: "dec", to: "lines", label: "One-Hot Output" }
            ]
          },
          components: [
            { label: "Address Inputs (101₂)", desc: "Compact 3-bit binary code for decimal 5." },
            { label: "Minterm Gates", desc: "Each of 8 AND gates matches a unique 3-bit combination." },
            { label: "One-Hot Output (Y₅=1)", desc: "Selects row 5 in memory or enables control signal #5." }
          ],
          walkthroughSteps: [
            "Assert `Enable = 1` and binary code `101₂`.",
            "Invert `A₁ = 0` to `1` so gate `Y₅` receives `(1, 1, 1, 1)`.",
            "Output `Y₅` goes high (`1`) while all other 7 lines stay `0`."
          ]
        },
        examples: [
          {
            title: "Building a Full Adder from a 3-to-8 Decoder + 2 OR Gates",
            description: "Wiring minterms directly for Sum and Carry-Out.",
            language: "text",
            code: `Inputs: A, B, Cin -> 3-to-8 Decoder outputs Y0..Y7
Sum  (S)    = OR(Y1, Y2, Y4, Y7)   // Σm(1, 2, 4, 7)
Cout (Cout) = OR(Y3, Y5, Y6, Y7)   // Σm(3, 5, 6, 7)`,
            output: `Any multi-output 3-input Boolean function built with 1 decoder + OR gates.`
          }
        ],
        complexity: {
          timeAverage: "2 gate delays",
          space: "2^n n-input AND gates"
        },
        prosCons: {
          advantages: [
            "Shares minterm hardware across multiple output Boolean functions simultaneously",
            "Essential for one-hot memory row selection and instruction opcode decoding"
          ],
          disadvantages: [
            "Output pin count grows exponentially ($2^n$) with input bit width"
          ],
          useCases: [
            "RAM word-line row decoders, CPU opcode decoders, 7-segment display drivers"
          ]
        },
        examPoints: [
          "How many `3:8` decoders (with Enable) are needed to build a `6:64` decoder? $64/8 + 1 = 8 + 1 = 9$ decoders!",
          "General tree formula for building an $M$-output decoder from $K$-output decoders (with Enable): $\lceil (M - 1)/(K - 1) \rceil$ if $K$ divides cleanly across levels—check level by level: `8` leaves + `1` root = `9` for `6:64`."
        ],
        relatedConceptIds: ["coa-encoder", "coa-demultiplexer", "coa-mem-hierarchy"],
        quickRevision: [
          {
            id: "qr-coa-dec-1",
            type: "Output-Based",
            question: "How many `2:4` decoders (with Enable) are required to build a `4:16` decoder?",
            answer: "5 `2:4` decoders.",
            explanation: "1 root `2:4` decoder decodes the top 2 bits to drive the Enable pins of 4 leaf `2:4` decoders ($1 + 4 = 5$)."
          },
          {
            id: "qr-coa-dec-2",
            type: "Conceptual",
            question: "Why is a decoder called a hardware minterm generator?",
            answer: "Because each of its $2^n$ outputs equals one distinct canonical minterm $m_i$ of the $n$ input variables.",
            explanation: "Summing minterms via an OR gate implements any SOP Boolean function."
          }
        ]
      },
      {
        id: "coa-sequential-circuits",
        title: "Sequential Circuits, State & Clock Synchronization",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Sequential Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **sequential circuit** combines combinational logic with **feedback memory elements** (latches or flip-flops) so its outputs depend on both **present inputs** and the **stored internal state** ($Q_t$).",
        whyItExists:
          "To execute loops, count clock cycles, store CPU registers, and implement control unit Finite State Machines (FSMs), hardware must remember prior events across time.",
        howItWorks:
          "1. **Next-State & Output Logic**: Combinational logic computes `NextState = f(Input, CurrentState)` and `Output`.\n2. **Synchronous vs Asynchronous**: **Synchronous** sequential circuits update memory strictly on active transitions of a global **Clock (`CLK`)**; **Asynchronous** circuits react immediately to input changes (risking race conditions).\n3. **Mealy vs Moore FSM**: In a **Moore** machine, outputs depend *only* on Current State; in a **Mealy** machine, outputs depend on *both* Current State and current Inputs (often needing fewer states).",
        keyDetails: [
          "Every CPU Control Unit is physically a Finite State Machine (FSM) driving micro-operations cycle by cycle.",
          "Minimum clock period $T_{\text{clk}} \ge t_{\text{clk-to-Q}} + t_{\text{comb}} + t_{\text{setup}}$ guarantees glitch-free synchronous sampling.",
          "Hold-time violation ($t_{\text{comb}}$ too short) corrupts state regardless of how slow the clock is!"
        ],
        workedExample: {
          title: "2-State Parity FSM Tracing Stream `1, 0, 1, 1`",
          scenario:
            "Trace a synchronous 1-bit Odd-Parity Detector starting in state `S₀ (Even, Out=0)` as it receives bits `1, 0, 1, 1` on consecutive rising clock edges.",
          expectedOutcome:
            "`S₀ (Out=0)` --1→ `S₁ (Out=1)` --0→ `S₁ (Out=1)` --1→ `S₀ (Out=0)` --1→ `S₁ (Out=1)`. Final output = `1` (odd count of 1s: three 1s)."
        },
        visual: {
          title: "Synchronous Sequential FSM Trace for Input Stream 1, 0, 1, 1",
          caption: "Memory state updates strictly at each rising clock edge.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init (t=0)",
                statusNote: "Even 1s",
                cells: [{ label: "State = S0", highlight: "dim" }, { label: "Out = 0" }]
              },
              {
                stepTitle: "Clk 1 (In=1)",
                statusNote: "1st '1' seen",
                cells: [{ label: "State = S1", highlight: "accent" }, { label: "Out = 1" }]
              },
              {
                stepTitle: "Clk 2 (In=0)",
                statusNote: "Hold S1",
                cells: [{ label: "State = S1", highlight: "accent" }, { label: "Out = 1" }]
              },
              {
                stepTitle: "Clk 3 (In=1)",
                statusNote: "2nd '1' seen",
                cells: [{ label: "State = S0", highlight: "dim" }, { label: "Out = 0" }]
              },
              {
                stepTitle: "Clk 4 (In=1)",
                statusNote: "3rd '1' -> Odd!",
                cells: [{ label: "State = S1", highlight: "success" }, { label: "Out = 1", highlight: "success" }]
              }
            ]
          },
          components: [
            { label: "State Register (S0/S1)", desc: "1 flip-flop storing whether count of 1s so far is even or odd." },
            { label: "Next-State Logic (XOR)", desc: "Computes NextState = CurrentState ⊕ Input." },
            { label: "Clock Edges (Clk 1..4)", desc: "Synchronize each state transition cleanly." }
          ],
          walkthroughSteps: [
            "Start at reset state `S0` (0 ones seen, `Out = 0`).",
            "Input `1` toggles state to `S1`; input `0` keeps state at `S1`.",
            "Inputs `1` then `1` toggle `S1 → S0 → S1`, outputting `1` for odd parity."
          ]
        },
        examples: [
          {
            title: "Moore vs Mealy Machine Output Timing",
            description: "Key structural difference in sequential FSMs.",
            language: "text",
            code: `Moore Machine: Output = g(CurrentState)         -> Changes ONLY on clock edge (glitch-free)
Mealy Machine: Output = g(CurrentState, Input)  -> Reacts immediately to Input (1 cycle earlier, fewer states)`,
            output: `Moore = synchronous output; Mealy = combinational input-dependent output`
          }
        ],
        complexity: {
          notes: "An FSM with N states requires at least ceil(log2(N)) flip-flops."
        },
        prosCons: {
          advantages: [
            "Stores history, iterates algorithms over multiple clock cycles, and reuses a single ALU"
          ],
          disadvantages: [
            "Clock distribution network (clock tree) consumes major power; requires strict setup/hold timing closure"
          ],
          useCases: [
            "CPU Control Units, pipeline registers, protocol state machines, counters"
          ]
        },
        examPoints: [
          "To represent $N$ distinct states in binary encoding, you need $\lceil \log_2 N \rceil$ flip-flops; in one-hot encoding, you need $N$ flip-flops.",
          "In a **Moore** machine, an input change cannot alter the output until the next active clock edge."
        ],
        relatedConceptIds: ["coa-combinational-circuits", "coa-latches", "coa-flip-flops"],
        quickRevision: [
          {
            id: "qr-coa-seq-1",
            type: "Comparison",
            question: "How does a Mealy machine differ from a Moore machine?",
            answer: "Mealy outputs depend on both Current State and Current Inputs; Moore outputs depend strictly on Current State.",
            explanation: "Mealy machines often need fewer states and respond 1 cycle faster, whereas Moore machines isolate outputs from input glitches."
          },
          {
            id: "qr-coa-seq-2",
            type: "Output-Based",
            question: "What is the minimum number of flip-flops required to implement a 12-state synchronous FSM?",
            answer: "4 flip-flops.",
            explanation: "$\lceil \log_2 12 \rceil = 4$ (since $2^3 = 8 < 12 \le 16 = 2^4$)."
          }
        ]
      },
      {
        id: "coa-latches",
        title: "Latches (SR Latch & Gated D Latch)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Sequential Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **latch** is a **level-sensitive** bistable 1-bit memory element formed by cross-coupled `NOR` or `NAND` gates whose output $Q$ tracks input changes continuously whenever its **Enable ($E$)** level is active (`1` or `0`).",
        whyItExists:
          "Cross-coupled feedback creates the fundamental 1-bit memory cell capable of holding `0` or `1` indefinitely while powered, forming the internal core of flip-flops and register latches.",
        howItWorks:
          "1. **NOR SR Latch**: Cross-coupled `NOR` gates with Set ($S$) and Reset ($R$). $S=1, R=0 \rightarrow Q=1$; $S=0, R=1 \rightarrow Q=0$; $S=0, R=0 \rightarrow$ **Hold** ($Q_{\text{prev}}$); $S=1, R=1 \rightarrow$ **Forbidden** ($Q=\overline{Q}=0$, metastable race if both drop together).\n2. **Gated D Latch**: Replaces $S=D$ and $R=\overline{D}$ behind an Enable ($E$) gate, eliminating the forbidden $S=R=1$ state.\n3. **Transparent Mode**: When $E = 1$, $Q$ follows $D$ transparently ($Q = D$); when $E = 0$, $Q$ locks and holds the last sampled bit.",
        keyDetails: [
          "Latches are **level-triggered** (`E = 1` transparent window), NOT edge-triggered.",
          "If used directly in feedback loops with `CLK = 1` high for too long, signals race around multiple times (race-around).",
          "In a `NAND` SR latch, inputs are active-low ($\overline{S}, \overline{R}$), so $\overline{S}=\overline{R}=0$ is forbidden and $\overline{S}=\overline{R}=1$ holds."
        ],
        workedExample: {
          title: "Tracing a Gated D Latch Across Enable Windows",
          scenario:
            "Starting at `Q = 0`, apply `(E=1, D=1)` → `(E=0, D=0)` → `(E=1, D=0)`.",
          expectedOutcome:
            "Step 1 (`E=1, D=1`): transparent, `Q` becomes `1`. Step 2 (`E=0, D=0`): latched, `Q` **stays `1`** despite `D=0`! Step 3 (`E=1, D=0`): transparent, `Q` updates to `0`."
        },
        visual: {
          title: "Gated D Latch Transparency vs Hold Behavior",
          caption: "Output Q follows D only while Enable E = 1, and freezes when E = 0.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial State",
                statusNote: "E = 0 (Hold)",
                cells: [{ label: "E = 0" }, { label: "D = 0" }, { label: "Q = 0", highlight: "dim" }]
              },
              {
                stepTitle: "Step 1: E=1, D=1",
                statusNote: "Transparent Window",
                cells: [{ label: "E = 1", highlight: "accent" }, { label: "D = 1" }, { label: "Q → 1", highlight: "success" }]
              },
              {
                stepTitle: "Step 2: E=0, D=0",
                statusNote: "Latched (D ignored!)",
                cells: [{ label: "E = 0", highlight: "warn" }, { label: "D = 0" }, { label: "Q = 1 (HELD)", highlight: "success" }]
              },
              {
                stepTitle: "Step 3: E=1, D=0",
                statusNote: "Transparent Reset",
                cells: [{ label: "E = 1", highlight: "accent" }, { label: "D = 0" }, { label: "Q → 0", highlight: "dim" }]
              }
            ]
          },
          components: [
            { label: "Cross-Coupled Core", desc: "Maintains Q and Q' indefinitely whenever E = 0." },
            { label: "Enable Level (E)", desc: "E = 1 opens the latch; E = 0 seals it." },
            { label: "Eliminated Forbidden State", desc: "Inverter ensures S and R can never both be 1." }
          ],
          walkthroughSteps: [
            "At Step 1 (`E=1`), the latch is transparent so `D=1` drives `Q` to `1`.",
            "At Step 2 (`E=0`), input changes (`D=0`) are blocked and `Q=1` stays stored.",
            "At Step 3 (`E=1`), the latch opens again and `D=0` resets `Q` to `0`."
          ]
        },
        examples: [
          {
            title: "NOR SR Latch vs NAND SR Latch Comparison",
            description: "Watch the active polarity difference!",
            language: "text",
            code: `NOR SR Latch (Active-High):
  S=0, R=0 -> Hold | S=1, R=0 -> Set (Q=1) | S=0, R=1 -> Reset (Q=0) | S=1, R=1 -> Forbidden

NAND S'R' Latch (Active-Low):
  S'=1, R'=1 -> Hold | S'=0, R'=1 -> Set (Q=1) | S'=1, R'=0 -> Reset (Q=0) | S'=0, R'=0 -> Forbidden`,
            output: `Always check whether the SR latch uses NOR (active-high) or NAND (active-low).`
          }
        ],
        complexity: {
          notes: "Only 4 NAND/NOR gates for a Gated D Latch (half the area of an edge-triggered flip-flop)."
        },
        prosCons: {
          advantages: [
            "Smaller and faster than full edge-triggered flip-flops (used inside high-speed pulsed latches and SRAM)"
          ],
          disadvantages: [
            "Transparent window causes timing hazards and race-around if fed directly back into combinational loops"
          ],
          useCases: [
            "Inside Master-Slave flip-flops, high-speed CPU clock-gating, time-borrowing pipelines"
          ]
        },
        examPoints: [
          "In a `NOR` SR Latch, `S=1, R=1` is forbidden (`Q = Q' = 0`); in a `NAND` SR Latch, `S'=0, R'=0` is forbidden (`Q = Q' = 1`).",
          "Latches are **level-triggered**; flip-flops are **edge-triggered**."
        ],
        relatedConceptIds: ["coa-flip-flops", "coa-sequential-circuits", "coa-mem-sram-dram-rom"],
        quickRevision: [
          {
            id: "qr-coa-lat-1",
            type: "Conceptual",
            question: "Why is `S = 1, R = 1` forbidden in a NOR SR latch?",
            answer: "It forces both `Q = 0` and `Q' = 0`, violating complementarity, and causes an unpredictable race/metastable state if `S` and `R` return to `0` simultaneously.",
            explanation: "Both NOR gates output `0` while `S=R=1`, and whichever releases slightly faster wins randomly."
          },
          {
            id: "qr-coa-lat-2",
            type: "Technical",
            question: "How does a Gated D Latch eliminate the forbidden state of an SR latch?",
            answer: "By setting `S = D` and `R = ~D` (via an inverter), making `S = R = 1` impossible.",
            explanation: "Whenever `E = 1`, either Set or Reset is active, never both."
          }
        ]
      },
      {
        id: "coa-flip-flops",
        title: "Flip-Flops (D, JK, SR & T Edge-Triggered Storage)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Sequential Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **flip-flop** is an **edge-triggered** 1-bit sequential storage element (built from two Master-Slave latches or pulse-edge logic) that samples inputs and updates $Q$ strictly at the **rising ($↑$) or falling ($↓$) edge** of the clock.",
        whyItExists:
          "Level-sensitive latches allow outputs to race through multiple stages during a single high clock pulse; edge-triggered flip-flops isolate input sampling from output changes to guarantee deterministic single-step synchronous state updates.",
        howItWorks:
          "1. **D Flip-Flop (Data/Delay)**: $Q_{n+1} = D$ on clock edge. Standard building block for registers and pipelines.\n2. **JK Flip-Flop**: Fixes SR's forbidden `1,1` state into **Toggle** ($Q_{n+1} = \overline{Q_n}$): `00`=Hold, `01`=Reset, `10`=Set, `11`=Toggle. Characteristic equation: $Q_{n+1} = J\overline{Q_n} + \overline{K}Q_n$.\n3. **T Flip-Flop (Toggle)**: Built by tying $J=K=T$: `T=0` Holds, `T=1` Toggles ($Q_{n+1} = T \oplus Q_n$). Ideal for binary counters.\n4. **Master-Slave Isolation**: Master samples while `CLK=1`, Slave updates output when `CLK` falls (`↓`), preventing race-around.",
        keyDetails: [
          "Inputs must remain stable for **Setup Time ($t_{\text{su}}$)** before the clock edge and **Hold Time ($t_h$)** after the clock edge.",
          "Edge triggering completely solves the **race-around condition** ($J=K=1$ toggling uncontrollably during a wide clock pulse).",
          "Every flip-flop type (`D`, `JK`, `T`, `SR`) can be converted into any other using small combinational logic on its inputs."
        ],
        workedExample: {
          title: "JK Flip-Flop Toggle & Hold Sequence (`Q₀ = 0`)",
          scenario:
            "A rising-edge (`↑`) JK flip-flop starts at `Q = 0` and sees `(J=1, K=1)` on edge 1, `(J=0, K=0)` on edge 2, and `(J=0, K=1)` on edge 3.",
          expectedOutcome:
            "Edge 1 (`1,1` Toggle): `Q` flips `0 → 1`. Edge 2 (`0,0` Hold): `Q` remains `1`. Edge 3 (`0,1` Reset): `Q` resets `1 → 0`."
        },
        visual: {
          title: "Rising-Edge JK Flip-Flop State Trace (Q₀ = 0)",
          caption: "State changes happen exclusively on ↑ clock edges, ignoring mid-cycle glitches.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Reset (t=0)",
                statusNote: "Initial Q = 0",
                cells: [{ label: "Q = 0", highlight: "dim" }]
              },
              {
                stepTitle: "Edge 1 ↑ (J=1, K=1)",
                statusNote: "Toggle: Q → ~Q",
                cells: [{ label: "J=1, K=1", highlight: "warn" }, { label: "Q = 1", highlight: "success" }]
              },
              {
                stepTitle: "Edge 2 ↑ (J=0, K=0)",
                statusNote: "Hold: Q unchanged",
                cells: [{ label: "J=0, K=0", highlight: "dim" }, { label: "Q = 1", highlight: "success" }]
              },
              {
                stepTitle: "Edge 3 ↑ (J=0, K=1)",
                statusNote: "Reset: Q → 0",
                cells: [{ label: "J=0, K=1", highlight: "accent" }, { label: "Q = 0", highlight: "dim" }]
              }
            ]
          },
          components: [
            { label: "Rising Clock Edge (↑)", desc: "Tiny instant when inputs are captured." },
            { label: "Toggle Mode (J=1, K=1)", desc: "Turns SR's forbidden state into clean inversion." },
            { label: "Hold & Reset", desc: "(0,0) preserves state; (0,1) clears Q to 0." }
          ],
          walkthroughSteps: [
            "Start with `Q = 0` prior to Clock Edge 1.",
            "On Edge 1 (`↑`), `J=1, K=1` toggles `Q` from `0` to `1`.",
            "On Edge 2 (`↑`), `J=0, K=0` holds `Q = 1`; on Edge 3 (`↑`), `J=0, K=1` resets `Q = 0`."
          ]
        },
        examples: [
          {
            title: "Characteristic Equations of All 4 Flip-Flops",
            description: "Essential equations for sequential circuit analysis and synthesis.",
            language: "text",
            code: `D  Flip-Flop: Q(n+1) = D
T  Flip-Flop: Q(n+1) = T ^ Q(n)
SR Flip-Flop: Q(n+1) = S + (~R)*Q(n)   [with S*R = 0]
JK Flip-Flop: Q(n+1) = J*(~Q(n)) + (~K)*Q(n)`,
            output: `T is obtained from JK by setting J = K = T; D by setting J = D, K = ~D.`
          }
        ],
        complexity: {
          notes: "An edge-triggered D flip-flop uses ~8–10 gates (2 latches + clock inverter)."
        },
        prosCons: {
          advantages: [
            "Eliminates race-around condition and transparency glitches",
            "Clean setup/hold contract enables automated static timing analysis (STA)"
          ],
          disadvantages: [
            "Roughly twice the transistor count and power of a single latch"
          ],
          useCases: [
            "CPU registers, pipeline stage latches, synchronous counters, FPGA flip-flops"
          ]
        },
        comparisonTable: {
          title: "Latch vs Flip-Flop",
          headers: ["Property", "Latch", "Flip-Flop"],
          rows: [
            ["Triggering", "Level-sensitive (Enable high/low)", "Edge-triggered (Rising ↑ or Falling ↓ clock)"],
            ["Transparency", "Transparent whenever Enable is active", "Never transparent; samples only at clock edge"],
            ["Race-Around Risk", "High if fed back during Enable window", "Eliminated by edge isolation"]
          ]
        },
        examPoints: [
          "Converting a `D` flip-flop to a `T` flip-flop takes just one `XOR` gate: `D = T ⊕ Q`.",
          "Excitation table of JK: `0→0` (`0, X`), `0→1` (`1, X`), `1→0` (`X, 1`), `1→1` (`X, 0`)."
        ],
        relatedConceptIds: ["coa-latches", "coa-registers", "coa-counters"],
        quickRevision: [
          {
            id: "qr-coa-ff-1",
            type: "Technical",
            question: "How do you construct a `T` (Toggle) flip-flop from a `D` flip-flop?",
            answer: "Connect `D = T ⊕ Q` (an XOR gate feeding `D` from external input `T` and feedback `Q`).",
            explanation: "When `T=0`, `D = Q` (Hold); when `T=1`, `D = ~Q` (Toggle)."
          },
          {
            id: "qr-coa-ff-2",
            type: "Conceptual",
            question: "What causes the race-around condition in a level-triggered JK latch, and how does edge-triggering fix it?",
            answer: "When `J=K=1` while clock is high longer than propagation delay, `Q` toggles repeatedly within one pulse; edge-triggering restricts sampling to an instantaneous transition.",
            explanation: "Only one toggle can occur per rising (or falling) clock edge."
          }
        ]
      },
      {
        id: "coa-registers",
        title: "Registers & Shift Registers (SISO, SIPO, PISO, PIPO)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Sequential Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "An **$n$-bit register** is a bank of $n$ edge-triggered D flip-flops sharing a common clock to store an $n$-bit word; a **shift register** connects adjacent flip-flops in a chain ($Q_i \to D_{i+1}$) to shift bits one position left or right each clock cycle.",
        whyItExists:
          "CPUs require ultra-fast on-chip word storage (registers) and bit-shifting hardware for serial communication (UART/SPI), multiplication/division by powers of 2, and CRC generation.",
        howItWorks:
          "1. **PIPO (Parallel-In Parallel-Out)**: Loads and reads all $n$ bits simultaneously in 1 clock cycle (used for CPU general-purpose registers).\n2. **SISO (Serial-In Serial-Out)**: Feeds 1 bit per clock; needs $n$ clocks to load and $n-1$ more to shift out.\n3. **SIPO (Serial-In Parallel-Out)**: Converts serial wire data into an $n$-bit parallel byte in $n$ clock cycles.\n4. **PISO (Parallel-In Serial-Out)**: Loads $n$ bits in 1 clock (`Load`), then shifts out 1 bit per clock (`Shift`).\n5. **Universal Shift Register**: Uses 4:1 MUXes before every D flip-flop to support Hold, Shift-Left, Shift-Right, and Parallel Load.",
        keyDetails: [
          "Shifting an unsigned binary number **left by 1 bit** multiplies by $2$ (with `0` shifted into LSB); **logical right shift** divides unsigned numbers by $2$.",
          "**Arithmetic right shift** replicates the sign bit (MSB) into the vacant MSB position to preserve 2's complement sign.",
          "**Ring Counter** ($Q_{n-1} \to D_0$) has $n$ states; **Johnson (Twisted Ring) Counter** ($\overline{Q_{n-1}} \to D_0$) has $2n$ states."
        ],
        workedExample: {
          title: "4-Bit Right Shift Register Tracing `1011₂` with Serial Input `0`",
          scenario:
            "A 4-bit shift-right register initially holds `Q₃Q₂Q₁Q₀ = 1011₂`. Trace its contents over 3 rising clock edges while feeding `Serial_In = 0` into `D₃`.",
          expectedOutcome:
            "Init: `1011` → Clk 1: `0101` (shifted out `1`) → Clk 2: `0010` (shifted out `1`) → Clk 3: `0001` (shifted out `0`)."
        },
        visual: {
          title: "4-Bit Shift-Right Register Trace (Initial 1011₂, Serial_In = 0)",
          caption: "Each clock edge shifts all 4 bits one slot rightward.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Initial (t=0)",
                statusNote: "1011₂ (11)",
                cells: [{ label: "1", highlight: "accent" }, { label: "0" }, { label: "1" }, { label: "1" }]
              },
              {
                stepTitle: "Clock 1 (In=0)",
                statusNote: "Out LSB = 1",
                cells: [{ label: "0", highlight: "success" }, { label: "1", highlight: "accent" }, { label: "0" }, { label: "1" }]
              },
              {
                stepTitle: "Clock 2 (In=0)",
                statusNote: "Out LSB = 1",
                cells: [{ label: "0", highlight: "success" }, { label: "0" }, { label: "1", highlight: "accent" }, { label: "0" }]
              },
              {
                stepTitle: "Clock 3 (In=0)",
                statusNote: "1011 >> 3 = 0001",
                cells: [{ label: "0", highlight: "success" }, { label: "0" }, { label: "0" }, { label: "1", highlight: "accent" }]
              }
            ]
          },
          components: [
            { label: "D Flip-Flops (Q3..Q0)", desc: "Four chained flip-flops sharing one clock line." },
            { label: "Serial Input (0)", desc: "Enters Q3 each clock cycle." },
            { label: "Right Shift = ÷2", desc: "3 shifts divide 11 by 8 (floor(11/8) = 1)." }
          ],
          walkthroughSteps: [
            "Load initial word `1011₂` across `Q3..Q0`.",
            "On Clock 1, `Serial_In = 0` enters `Q3` while `1, 0, 1` move right to `Q2, Q1, Q0` → `0101`.",
            "After Clock 2 (`0010`) and Clock 3 (`0001`), the original MSB `1` reaches `Q0`."
          ]
        },
        examples: [
          {
            title: "Timing Comparison Across Shift Register Modes (n=8 bits)",
            description: "Clock cycles required to load and read an 8-bit byte.",
            language: "text",
            code: `PIPO (Parallel-In, Parallel-Out): 1 clock to load, 0 extra to read
SIPO (Serial-In,   Parallel-Out): 8 clocks to load, 0 extra to read
PISO (Parallel-In, Serial-Out):   1 clock to load, 7 shifts to read all 8 bits
SISO (Serial-In,   Serial-Out):   8 clocks to load, 7 shifts to read all 8 bits`,
            output: `PIPO is O(1) cycle; serial modes trade wire count for n-cycle latency.`
          }
        ],
        complexity: {
          timeAverage: "O(1) parallel load; O(n) serial transfer",
          space: "n D flip-flops"
        },
        prosCons: {
          advantages: [
            "Serial shift registers slash I/O pin count from $n$ wires down to $1$ data wire + clock",
            "Provides ultra-fast $\\times 2^k$ and $\\div 2^k$ operations"
          ],
          disadvantages: [
            "Serial modes take $n$ clock cycles to transfer one $n$-bit word"
          ],
          useCases: [
            "CPU register files (PIPO), SPI/UART serial interfaces (SIPO/PISO), hardware multipliers"
          ]
        },
        examPoints: [
          "An $n$-bit **Johnson Counter** produces $2n$ unique states; an $n$-bit **Ring Counter** produces only $n$ unique states.",
          "To get a clean parallel-to-serial conversion of $n$ bits in a PISO register, it takes 1 load clock + $(n-1)$ shift clocks."
        ],
        relatedConceptIds: ["coa-flip-flops", "coa-counters", "coa-cpu-registers"],
        quickRevision: [
          {
            id: "qr-dld-reg-1",
            type: "Output-Based",
            question: "A 6-bit Johnson (twisted ring) counter starts at `000000`. How many unique states does it cycle through?",
            answer: "12 unique states ($2n = 2 \\times 6 = 12$).",
            explanation: "Feeding `~Q0` back to `D5` walks six `1`s in (`100000..111111`) then six `0`s (`011111..000000`)."
          },
          {
            id: "qr-dld-reg-2",
            type: "Conceptual",
            question: "Which shift register mode converts incoming serial bits from a UART cable into an 8-bit CPU byte?",
            answer: "SIPO (Serial-In Parallel-Out).",
            explanation: "Bits arrive 1 per clock on a single RX wire and are read together as a parallel byte after 8 shifts."
          }
        ]
      },
      {
        id: "coa-counters",
        title: "Synchronous & Asynchronous (Ripple) Counters",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Sequential Circuits",
        syllabusTags: ["Core CS Hardware & Architecture"],
        definition:
          "A **binary counter** is a sequential circuit of $n$ flip-flops that cycles through a predetermined sequence of up to $2^n$ states (MOD-$M$, where $M \le 2^n$) on successive clock pulses—either **synchronously** (all flip-flops share one clock) or **asynchronously** (each stage's output clocks the next).",
        whyItExists:
          "Digital systems rely on counters to increment the Program Counter (PC), divide high-frequency crystal clocks down to slower bus clocks, and track loop or refresh intervals.",
        howItWorks:
          "1. **Asynchronous (Ripple) Counter**: External clock drives only LSB flip-flop $Q_0$; $Q_0$ clocks $Q_1$, $Q_1$ clocks $Q_2$, etc. Simple wiring, but propagation delays accumulate ($n \cdot t_{\text{pd}}$), creating intermediate decoding glitches.\n2. **Synchronous Counter**: All flip-flops receive the **same global clock** simultaneously. Toggle inputs are gated: $T_0 = 1$, $T_1 = Q_0$, $T_2 = Q_1 Q_0$, so higher bits toggle cleanly on the next shared clock edge.\n3. **MOD-$M$ Truncation**: To build a MOD-10 (BCD) counter from 4 flip-flops ($2^4=16$), detect binary `1010₂` (`10`) with a `NAND` gate wired to asynchronous `CLEAR` (or synchronously reset at `1001₂`).",
        keyDetails: [
          "An $n$-bit full-sequence binary counter is a **MOD-$2^n$** counter and divides input clock frequency by $2^n$ at its MSB.",
          "Minimum flip-flops for a **MOD-$M$** counter is $\lceil \log_2 M \rceil$.",
          "Synchronous counters eliminate ripple-delay glitches and run at much higher clock frequencies."
        ],
        workedExample: {
          title: "3-Bit Synchronous Up-Counter (MOD-8) & Frequency Division",
          scenario:
            "Trace a 3-bit synchronous counter ($T_0=1, T_1=Q_0, T_2=Q_1 Q_0$) clocked at `80 MHz` from `000` through `111`.",
          expectedOutcome:
            "States cycle `000 → 001 → 010 → 011 → 100 → 101 → 110 → 111 → 000`. Output frequencies: $Q_0 = 40\\text{ MHz}$, $Q_1 = 20\\text{ MHz}$, $Q_2 = 10\\text{ MHz}$."
        },
        visual: {
          title: "3-Bit Synchronous MOD-8 Counter State Progression",
          caption: "All 3 flip-flops update simultaneously on each rising clock edge.",
          spec: {
            kind: "state-steps",
            steps: [
              { stepTitle: "Clk 0", statusNote: "0", cells: [{ label: "000" }] },
              { stepTitle: "Clk 1", statusNote: "1", cells: [{ label: "001" }] },
              { stepTitle: "Clk 2", statusNote: "2", cells: [{ label: "010" }] },
              { stepTitle: "Clk 3", statusNote: "3", cells: [{ label: "011", highlight: "warn" }] },
              { stepTitle: "Clk 4", statusNote: "Q2 toggles!", cells: [{ label: "100", highlight: "accent" }] },
              { stepTitle: "Clk 7 → 8", statusNote: "Wrap MOD-8", cells: [{ label: "111 → 000", highlight: "success" }] }
            ]
          },
          components: [
            { label: "T0 = 1 (LSB)", desc: "Toggles every clock (f_clk / 2 = 40 MHz)." },
            { label: "T1 = Q0", desc: "Toggles whenever Q0=1 (f_clk / 4 = 20 MHz)." },
            { label: "T2 = Q1·Q0 (MSB)", desc: "Toggles at 011→100 and 111→000 (f_clk / 8 = 10 MHz)." }
          ],
          walkthroughSteps: [
            "Start at `000`; `T0 = 1` toggles `Q0` every clock cycle.",
            "At `011`, both `Q1` and `Q0` are `1`, enabling `T2 = Q1·Q0 = 1` and `T1 = 1`.",
            "On Clock 4, all three flip-flops transition simultaneously to `100` with zero ripple delay."
          ]
        },
        examples: [
          {
            title: "Cascading MOD Counters & Frequency Division",
            description: "Calculating overall modulus and output frequency of chained counters.",
            language: "text",
            code: `Input Clock = 12 MHz -> [MOD-3 Counter] -> [MOD-4 Counter] -> [MOD-5 Counter]
Combined Modulus = 3 * 4 * 5 = MOD-60
Final Output Frequency = 12 MHz / 60 = 200 kHz`,
            output: `Combined MOD = 60, Output = 200 kHz`
          }
        ],
        complexity: {
          timeAverage: "Synchronous: O(1) flip-flop clk-to-Q + 1 AND delay; Ripple: O(n) accumulated delay",
          space: "ceil(log2(M)) flip-flops"
        },
        prosCons: {
          advantages: [
            "Synchronous counters run glitch-free at high GHz clock speeds",
            "Ripple counters use minimal gates and power for slow frequency dividers"
          ],
          disadvantages: [
            "Ripple counters suffer cumulative $n \cdot t_{pd}$ delay and false intermediate decoding spikes"
          ],
          useCases: [
            "Program Counter (PC), PLL clock dividers, hardware watchdog timers, BCD clocks"
          ]
        },
        comparisonTable: {
          title: "Asynchronous (Ripple) vs Synchronous Counter",
          headers: ["Criterion", "Asynchronous (Ripple)", "Synchronous"],
          rows: [
            ["Clock Connection", "Only LSB gets external clock; Q drives next CLK", "All flip-flops share the exact same CLK"],
            ["Propagation Delay", "O(n) cumulative across n stages", "O(1) single flip-flop delay + combinational gate"],
            ["Decoding Glitches", "Prone to transient spikes between bit transitions", "Glitch-free simultaneous bit transitions"]
          ]
        },
        examPoints: [
          "In a ripple counter using **negative-edge (`↓`)** triggered flip-flops, feeding `Q` to the next `CLK` makes an **UP** counter; feeding `Q'` to the next `CLK` makes a **DOWN** counter!",
          "For **positive-edge (`↑`)** flip-flops, it reverses: feeding `Q'` makes an **UP** counter and feeding `Q` makes a **DOWN** counter."
        ],
        relatedConceptIds: ["coa-flip-flops", "coa-registers", "coa-cpu-registers"],
        quickRevision: [
          {
            id: "qr-coa-cnt-1",
            type: "Output-Based",
            question: "A 4-bit ripple counter has flip-flop propagation delay $t_{pd} = 15\\text{ ns}$ each. What is its maximum reliable clock frequency?",
            answer: "$16.67\\text{ MHz}$",
            explanation: "Worst-case ripple delay is $4 \times 15\\text{ ns} = 60\\text{ ns}$, so $f_{\max} = 1 / 60\\text{ ns} \approx 16.67\\text{ MHz}$."
          },
          {
            id: "qr-coa-cnt-2",
            type: "Technical",
            question: "How many flip-flops are needed for a MOD-25 counter, and how many unused states exist?",
            answer: "5 flip-flops, leaving $32 - 25 = 7$ unused states.",
            explanation: "$2^4 = 16 < 25 \le 32 = 2^5$, so 5 flip-flops are required."
          }
        ]
      }
    ]
  }
];
