import { CoreCSSubject } from "@/types/core-cs";

export const coaSubject: CoreCSSubject = {
  id: "core-cs-coa",
  slug: "coa",
  title: "Computer Organization & Architecture (COA)",
  shortTitle: "COA",
  icon: "🖥️",
  color: "#f59e0b",
  gradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
  tagline: "Functional hardware units, digital logic, CPU instruction cycle, addressing modes, cache mapping, pipelining & DMA.",
  description:
    "Explore how silicon executes instructions from the ground up: binary & floating-point representation, Boolean gates, flip-flops, ALU/Control Unit design, cache associativity, pipeline hazards, and interrupt/DMA I/O.",
  examWeightage: null,
  topics: [
    {
      id: "coa-digital-binary",
      title: "1. Computer Architecture, Number Systems & Digital Logic",
      summary: "Functional units, Von Neumann vs Harvard, number conversions, 2's complement, Boolean algebra, and circuits.",
      concepts: [
        {
          id: "coa-functional-architectures",
          title: "Computer Functional Units, Von Neumann vs Harvard Architecture",
          difficulty: "Beginner",
          estimatedReadMins: 6,
          definition:
            "**Computer Architecture** defines the programmer-visible specification (ISA, registers, data types), while **Computer Organization** defines internal hardware implementation (buses, ALU, control signals). A computer comprises five **Functional Units**: Input, Memory, Arithmetic Logic Unit (ALU), Control Unit (CU), and Output.",
          whyItExists:
            "Hardware designers and systems programmers need a clean boundary between binary compatibility (Architecture) and microarchitectural optimization (Organization) so newer CPUs run old binaries far faster.",
          howItWorks:
            "- **Von Neumann (Stored-Program) Architecture**: Places both **Instructions** and **Data** inside ONE unified main memory sharing a single bus. Suffers the **Von Neumann Bottleneck** because CPU cannot fetch an instruction and load operand data on the exact same external bus cycle.\n\n- **Harvard Architecture**: Physically separates **Instruction Memory** and **Data Memory** with independent buses — allowing simultaneous instruction fetch and data read (used inside modern CPU **L1 I-Cache vs L1 D-Cache**, DSPs, and microcontrollers!).",
          keyDetails: [
            "**Modified Harvard (Modern x86/ARM)**: Uses unified external DRAM (Von Neumann outside) paired with **split L1 Instruction Cache & L1 Data Cache** inside the chip for zero fetch/load bus stalls!"
          ],
          comparisonTable: {
            title: "Von Neumann vs Harvard Architecture",
            headers: ["Criterion", "Von Neumann", "Harvard"],
            rows: [
              ["Memory & Buses", "Single shared memory & data/instruction bus", "Separate Instruction & Data memories + buses"],
              ["Parallel Fetch + Data Access", "Sequential (Von Neumann Bottleneck)", "Simultaneous in 1 clock cycle"],
              ["Where Used", "General-purpose system DRAM", "Embedded MCUs (AVR), DSPs, L1 Split CPU Caches"]
            ]
          },
          examples: [
            {
              title: "Five Functional Units Interaction Flow",
              description: "How a single statement `c = a + b` maps across hardware blocks.",
              language: "text",
              code: `Input Unit -> stores program & inputs in Main Memory
Control Unit -> fetches 'ADD R1, R2' -> sends control signals
ALU -> reads R1 & R2 from registers -> computes sum -> writes R3
Output Unit -> flushes result to screen/disk`,
              output: `CU coordinates timing while ALU performs pure arithmetic/logic.`
            }
          ],
          prosCons: {
            advantages: [
              "Von Neumann lets programs treat machine instructions cleanly as data (compilers, JIT, OS loaders)"
            ],
            disadvantages: [
              "Single shared bus creates memory bandwidth saturation without split L1 caches"
            ],
            useCases: [
              "Modified Harvard inside modern Intel/AMD/Apple Silicon processors"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-arch-1",
              type: "Conceptual",
              question: "Why do modern Intel/ARM processors use **split L1 I-Cache and L1 D-Cache** internally even though their external DDR5 RAM follows a unified Von Neumann address space?",
              answer: "To break the Von Neumann Bottleneck at the CPU pipeline core, letting Instruction Fetch (Stage 1) and Memory Load/Store (Stage 4) access L1 concurrently every single clock cycle.",
              explanation:
                "At L2/L3 and external RAM, unified memory simplifies OS program loading and JIT compilation cleanly."
            }
          ]
        },
        {
          id: "coa-number-systems-arithmetic",
          title: "Number Systems, 2's Complement Binary Arithmetic & IEEE 754",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          definition:
            "Digital hardware operates purely in base-2 **Binary**, grouped compactly in **Octal** (3 bits/digit) and **Hexadecimal** (4 bits/digit). Signed integers use **2's Complement** representation, while fractional real numbers follow **IEEE 754 Floating-Point** encoding (`Sign | Exponent (biased) | Mantissa`).",
          whyItExists:
            "Sign-Magnitude representation creates clumsy `+0` and `-0` duplicates and complex subtraction hardware. 2's Complement gives one unique zero (`0000`) and lets the exact same binary Adder circuit perform both addition and subtraction seamlessly!",
          howItWorks:
            "- **2's Complement Conversion (`-X`)**: Invert every bit (1's complement) and add `1`. Range for $n$ bits: **$-2^{n-1}$ to $+2^{n-1} - 1$** (e.g., 8-bit `-128` to `+127`).\n\n- **Subtraction & Overflow Detection**: Compute `A - B = A + (~B + 1)`. Signed **Overflow** occurs iff adding two positives yields negative OR adding two negatives yields positive (equivalently `CarryIn_MSB != CarryOut_MSB`!).\n\n- **IEEE 754 Single Precision (32-bit `float`)**: `1 sign bit | 8-bit Exponent (Bias 127) | 23-bit Mantissa` ($Value = (-1)^S \\times 1.M \\times 2^{E - 127}$).",
          keyDetails: [
            "**Hex Shortcut**: Group binary bits in 4s from right: `1101 1010_2 = DA_16` (`D=13, A=10`).",
            "**IEEE 754 Special Exponents**: `E = 0` represents `0` or subnormals; `E = 255` (`11111111`) represents `±Infinity` (`M = 0`) or `NaN` (`M != 0`)."
          ],
          examples: [
            {
              title: "Representing -18 in 8-Bit 2's Complement",
              description: "Step-by-step bit inversion and +1 addition.",
              language: "text",
              code: `+18 in 8-bit binary = 0001 0010
1's Complement (~)  = 1110 1101
Add +1              = 1110 1110  (= -128 + 64 + 32 + 8 + 4 + 2 = -18!)`,
              output: `11101110 represents -18 cleanly; 00010010 + 11101110 = 1 00000000 (0!).`
            }
          ],
          prosCons: {
            advantages: [
              "Single adder hardware executes signed & unsigned addition/subtraction uniformly in 2's complement",
              "IEEE 754 provides huge dynamic range cleanly (10^-38 to 10^+38 in 32 bits)"
            ],
            disadvantages: [
              "Decimal fractions like `0.1` are infinite repeating binary strings -> never test exact `==` on floats for currency!"
            ],
            useCases: [
              "ALUs, FPUs, GPU tensor units (FP16/BF16), bitwise permissions"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-num-1",
              type: "Output-Based",
              question: "In 8-bit signed 2's complement arithmetic, you add `0111 1111` ($+127$) + `0000 0001` ($+1$). What 8-bit pattern results, and did **Signed Overflow** occur?",
              answer: "`1000 0000` ($-128$); **YES**, Signed Overflow occurred!",
              explanation:
                "Adding two positive numbers produced a negative MSB (`1`). Carry into MSB was `1` while carry out of MSB was `0` (`1 != 0 => Overflow`)."
            }
          ]
        },
        {
          id: "coa-boolean-gates-circuits",
          title: "Boolean Algebra, Logic Gates, Combinational & Sequential Circuits (Flip-Flops & Registers)",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "**Boolean Algebra** manipulates binary truth values (`0`/`1`) using **Logic Gates** (`AND`, `OR`, `NOT`, `XOR`, universal `NAND`/`NOR`). **Combinational Circuits** depend *purely on current inputs* (`Mux`, `Adder`, `Decoder`), whereas **Sequential Circuits** depend on *current inputs AND stored clock state* (`Flip-Flops`, `Registers`, `Counters`).",
          whyItExists:
            "Every CPU instruction reduces down to Boolean circuits combining stateless computation paths (ALUs) with clocked memory elements (Registers) synchronizing state safely.",
          howItWorks:
            "- **De Morgan's Laws & Universal Gates**: $\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$ and $\\overline{A + B} = \\overline{A} \\cdot \\overline{B}$. Either **NAND** alone or **NOR** alone can synthesize *every* Boolean function cleanly!\n\n- **Key Combinational Units**: **Half Adder** (`Sum = A ^ B`, `Carry = A & B`); **Full Adder** (adds 3 bits `A, B, Cin`); **$N:1$ Multiplexer** (`n` data inputs, $\\log_2 n$ select lines); **Decoder** ($n$ inputs -> $2^n$ one-hot outputs).\n\n- **Latches vs Edge-Triggered Flip-Flops**: A **Latch** is level-sensitive (transparent whenever Clock=1, risky for feedback races); a **Flip-Flop** (`D`, `JK`, `T`, `SR`) updates state strictly on rising/falling **Clock Edge**!\n  - **D Flip-Flop** (`Q_next = D`): 1-bit memory cell forming CPU **Registers**.\n  - **JK Flip-Flop**: Fixes SR's invalid `S=1, R=1` state -> toggles (`Q_next = ~Q`) when `J=1, K=1`.",
          keyDetails: [
            "**Minimum Gates for 2-Input XOR**: Takes **4 NAND** gates (or 5 NOR gates).",
            "**Setup & Hold Time**: Data input `D` must stabilize slightly before (`t_setup`) and stay steady slightly after (`t_hold`) the clock edge to avoid metastability."
          ],
          comparisonTable: {
            title: "Combinational vs Sequential Circuits",
            headers: ["Property", "Combinational Circuit", "Sequential Circuit"],
            rows: [
              ["Memory / State", "None (stateless)", "Has Flip-Flops storing prior state"],
              ["Output Depends On", "Present inputs only", "Present inputs + previous stored state"],
              ["Clock Signal", "Not required", "Synchronized via periodic Clock pulses"],
              ["Examples", "ALU, Multiplexer, Full Adder, Decoder", "Registers, Program Counter, Counters, SRAM"]
            ]
          },
          examples: [
            {
              title: "Full Adder & Register Timing Summary",
              description: "Boolean formulas powering multi-bit Ripple Carry Adders and D-FF Registers.",
              language: "text",
              code: `Full Adder Sum  = A XOR B XOR Cin
Full Adder Cout = (A AND B) OR (Cin AND (A XOR B))
4-bit Register  = 4 parallel D Flip-Flops sharing a common CLK line`,
              output: `Chaining N Full Adders yields an N-bit CPU Adder.`
            }
          ],
          prosCons: {
            advantages: [
              "Universal NAND uniformity lowers CMOS silicon manufacturing cost",
              "Clocked Flip-Flops prevent combinatorial race glitches from corrupting state"
            ],
            disadvantages: [
              "Ripple Carry Adders delay linearly O(N) due to carry propagation (fixed by **Carry Lookahead Adder**!)"
            ],
            useCases: [
              "ALU adders, register files, state-machine controllers, hardware counters"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-seq-1",
              type: "Conceptual",
              question: "How does a **JK Flip-Flop** eliminate the forbidden state problem of an **SR Flip-Flop** when both inputs equal `1`?",
              answer: "In an SR Flip-Flop, `S=1, R=1` forces indeterminate outputs (`0`/`0` race). In a JK Flip-Flop, feeding `Q` and `~Q` back cleanly turns `J=1, K=1` into a deterministic **Toggle** (`Q_next = ~Q`)!",
              explanation:
                "Tying `J` and `K` together into one input creates a **T (Toggle) Flip-Flop** used directly inside binary ripple counters and frequency dividers."
            }
          ]
        }
      ]
    },
    {
      id: "coa-cpu-isa-control",
      title: "2. CPU Execution, ISA, Addressing Modes & Control Unit",
      summary: "ALU, registers, instruction cycle, addressing modes, hardwired vs microprogrammed control, and RISC vs CISC.",
      concepts: [
        {
          id: "coa-cpu-instruction-cycle",
          title: "CPU Organization, ALU & Instruction Cycle (Fetch–Decode–Execute)",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          definition:
            "The **CPU** executes machine instructions using its **Registers**, **ALU**, and **Control Unit (CU)** across a repeating **Instruction Cycle**: **Fetch** instruction bytes from memory, **Decode** opcode & operands, **Execute** ALU/branch operation, and **Writeback** result.",
          whyItExists:
            "Understanding `PC`, `IR`, `MAR`, `MDR`, and CPU flags (`Zero`, `Carry`, `Overflow`, `Sign`) explains exactly how loops, conditional jumps, and interrupts execute at the hardware register level.",
          howItWorks:
            "- **Special CPU Registers**:\n  - `PC` (Program Counter): Holds address of *next* instruction.\n  - `MAR` (Memory Address Register) & `MDR` (Memory Data Register): Interface CPU bus to RAM.\n  - `IR` (Instruction Register): Holds currently fetched instruction opcode.\n  - `PSW / FLAGS`: Status bits (`Z`, `N`, `C`, `V`) set by ALU.\n\n- **4-Stage Execution Trace (`ADD R1, [100]`)**: (1) **Fetch**: `MAR <- PC`, read RAM into `IR`, `PC <- PC + 4`; (2) **Decode**: CU reads opcode `ADD`; (3) **Execute**: read RAM address `100` -> ALU adds to `R1`; (4) **Writeback**: store sum into `R1` (plus handle any pending hardware interrupts between cycles).",
          keyDetails: [
            "**Indirect Sub-Cycle**: When an instruction uses **Indirect Addressing**, an extra memory read (`EA = M[Addr]`) occurs between Decode and Execute."
          ],
          diagram: {
            title: "CPU Instruction Cycle Loop",
            ascii: `[Fetch (MAR<-PC -> IR)] -> [Decode Opcode] -> [Indirect Mem Read?] -> [ALU Execute] -> [Interrupt Check?]
        ▲                                                                                        │
        └─────────────────────────────────── Next Instruction ───────────────────────────────────┘`,
            caption: "Interrupt signals are sampled cleanly at the end of every instruction cycle."
          },
          examples: [
            {
              title: "Register Transfer Notation (RTL) of Instruction Fetch",
              description: "Exact micro-operations inside T1, T2, T3 clock ticks.",
              language: "text",
              code: `T1: MAR <- PC
T2: MDR <- M[MAR], PC <- PC + 4
T3: IR  <- MDR`,
              output: `PC advances sequentially unless Execute updates PC (JMP / CALL).`
            }
          ],
          prosCons: {
            advantages: [
              "Determinism of clocked RTL micro-operations allows accurate cycle timing & pipelining"
            ],
            disadvantages: [
              "Non-pipelined CPUs sit idle on ALU/Memory units during every other cycle phase"
            ],
            useCases: [
              "CPU datapath verification, embedded firmware debugging, assembly tracing"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-cpu-1",
              type: "Technical",
              question: "Which CPU register **always** receives the physical address before RAM can perform a read or write, and what happens to `PC` during a `CALL func` instruction?",
              answer: "`MAR` receives the address; during `CALL`, `PC` (return address of next instruction) is saved onto the Stack (or Link Register `LR`) before overwriting `PC` with `func`'s entry address.",
              explanation:
                "Saving return `PC` ensures `RET` resumes cleanly at the exact instruction following `CALL`."
            }
          ]
        },
        {
          id: "coa-isa-addressing-risc-cisc",
          title: "Instruction Set Architecture, Addressing Modes & RISC vs CISC",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "An **Instruction Set Architecture (ISA)** specifies available opcodes, registers, and **Addressing Modes** (rules computing an operand's **Effective Address (EA)**). **CISC** (`x86`) uses rich multi-cycle variable-length instructions operating directly on memory, whereas **RISC** (`ARM`, `RISC-V`) enforces fixed-length load/store instructions completing ideally in 1 cycle.",
          whyItExists:
            "High-level language features (`pointers`, `arrays[i]`, `constants`, `PC-relative loops`) require different hardware operand lookups without exploding instruction count.",
          howItWorks:
            "- **7 Essential Addressing Modes**:\n  1. **Immediate (`MOV R1, #5`)**: Operand embedded directly in instruction bits (**0 extra memory lookups**, zero pointer deref).\n  2. **Register (`ADD R1, R2`)**: Fast internal register bank.\n  3. **Direct (`LOAD R1, [500]`)**: Address `500` embedded (`EA = A`).\n  4. **Indirect (`LOAD R1, [[500]]`)**: `EA = M[A]` (**C pointer dereference!**).\n  5. **Register Indirect (`[R2]`)**: `EA = R2`.\n  6. **Indexed / Displacement (`LOAD R1, 100(R2)`)**: `EA = Base + Index` (**array `a[i]` & struct field offset!**).\n  7. **PC-Relative (`BEQ +16`)**: `EA = PC + offset` (**position-independent code & loops!**).\n\n- **Hardwired vs Microprogrammed Control Unit**: **Hardwired** uses fixed combinational logic gates (blazing fast, rigid -> **RISC**); **Microprogrammed** stores micro-instructions in fast Control Memory (`ROM/PROM`, slower decode yet easy to add/patch complex multi-step ops -> classic **CISC**).",
          keyDetails: [
            "**RISC Golden Rule**: Only `LOAD` and `STORE` touch RAM; ALL ALU arithmetic runs strictly register-to-register!"
          ],
          comparisonTable: {
            title: "RISC vs CISC & Control Unit Architecture",
            headers: ["Feature", "RISC (ARM / RISC-V)", "CISC (x86 / x86-64)"],
            rows: [
              ["Instruction Length", "Fixed (e.g., 32-bit uniform)", "Variable (1 to 15 bytes)"],
              ["Memory Access", "Strictly Load/Store only", "Memory-to-Memory & Reg-Mem allowed"],
              ["Control Unit", "Hardwired (ultra-fast single cycle)", "Microprogrammed (or hybrid u-op decoded)"],
              ["Code Density vs Pipelining", "Larger binary; trivial deep pipelining", "Compact binary; complex variable decode"]
            ]
          },
          examples: [
            {
              title: "Mapping C Expressions to Addressing Modes",
              description: "How compilers lower C constructs directly into hardware addressing modes.",
              language: "text",
              code: `x = 42;        -> Immediate Mode (value 42 encoded inside instruction)
y = *ptr;      -> Register Indirect Mode (EA stored inside register holding ptr)
z = arr[i];    -> Indexed / Base-Displacement Mode (EA = base_arr + i * 4)`,
              output: `Modern compilers pick the fewest-cycle addressing mode automatically.`
            }
          ],
          prosCons: {
            advantages: [
              "Fixed RISC instructions trivialize parallel fetch/decode & high clock pipelining",
              "PC-relative addressing lets OS shared libraries (`.so`/`.dll`) load at any RAM base cleanly"
            ],
            disadvantages: [
              "Classic CISC complex instructions stall uneven pipeline lengths (solved inside modern x86 by translating CISC instructions dynamically into internal RISC-like `micro-ops`!)"
            ],
            useCases: [
              "ARM/RISC-V mobile, Apple Silicon, & cloud servers; x86-64 workstation & data-center CPUs"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-addr-1",
              type: "Comparison",
              question: "Why is **PC-Relative Addressing** critical for compiling shared libraries (`.so` / `.dll`) and `if/for` branches cleanly?",
              answer: "Because jumps specify an offset relative to the current `PC` (`PC + 24`) instead of hardcoded physical RAM addresses, allowing the OS loader to relocate the binary anywhere in memory via **ASLR** without patching branch targets!",
              explanation:
                "Without PC-relative jumps, loading two shared libraries at random virtual addresses would require rewriting every jump instruction in code."
            }
          ]
        }
      ]
    },
    {
      id: "coa-memory-pipelining-io",
      title: "3. Memory Hierarchy, Cache Mapping, Pipelining & I/O",
      summary: "RAM vs ROM, Direct/Associative/Set-Associative cache mapping, pipeline hazards, and Interrupt/DMA I/O.",
      concepts: [
        {
          id: "coa-memory-cache-mapping",
          title: "Memory Hierarchy, RAM/ROM & Cache Mapping Techniques",
          difficulty: "Intermediate",
          estimatedReadMins: 9,
          definition:
            "The **Memory Hierarchy** balances speed vs cost per bit: `Registers (<1ns) -> L1/L2/L3 SRAM Cache (1–15ns) -> Main DRAM (~80ns) -> NVMe SSD (~50us)`. **Cache Mapping** (`Direct`, `Fully Associative`, `K-Way Set Associative`) dictates which cache lines a physical RAM block is allowed to occupy.",
          whyItExists:
            "CPU cores execute instructions ~100× faster than DRAM responds (**Memory Wall**). High hit-rate SRAM caches bridge that gap, while non-volatile **ROM** (`PROM`, `EPROM`, `EEPROM`/Flash) retains boot firmware (`BIOS/UEFI`) across power loss.",
          howItWorks:
            "- **RAM Types**: **SRAM** (6-transistor flip-flop, zero refresh, ultra-fast -> **CPU Cache**); **DRAM** (1 transistor + leaking capacitor needing millisecond refresh, dense/cheap -> **Main RAM**).\n\n- **Address Bit Split (`Tag | Set/Line Index | Block Offset`)**: `Block Offset = log2(CacheLineBytes)`.\n\n- **3 Cache Mapping Schemes**:\n  1. **Direct-Mapped ($K=1$)**: Block `B` maps strictly to ONE cache line `B mod N`. Simple, fastest hit check (`Tag | Line | Offset`), yet suffers **Conflict Misses** if two hot arrays collide on the same index!\n  2. **Fully Associative**: Any block can reside in *any* cache slot (`Tag | Offset`, zero index bits). Zero conflict misses, **prohibitively expensive** parallel comparators across every slot (used in tiny TLBs!).\n  3. **K-Way Set Associative**: Divides $S$ sets of $K$ lines each (`Tag | Set Index | Offset`). Checks $K$ tags simultaneously per set — sweet spot (`4-way` / `8-way` L1/L2 caches!).\n\n- **Write Policies**: **Write-Through** updates Cache + RAM immediately (simple, high bus traffic); **Write-Back** sets a **Dirty bit** and flushes to RAM only upon eviction (ultra-fast writes!).",
          keyDetails: [
            "**3 Cs of Cache Misses**: **Compulsory** (cold first access), **Capacity** (working set > cache size), **Conflict** (line collision inside Direct/Set-Associative mapping).",
            "**Effective Latency with Write-Back vs Write-Through**: Multi-core CPUs use Cache Coherence protocols (**MESI**: Modified, Exclusive, Shared, Invalid) to keep L1 caches consistent!"
          ],
          comparisonTable: {
            title: "Cache Mapping Techniques Comparison (M Cache Lines, K Ways)",
            headers: ["Scheme", "Allowed Slots per Block", "Address Split", "Conflict Misses vs Hardware Cost"],
            rows: [
              ["Direct Mapped", "Exactly 1 (`B mod M`)", "`Tag | Index(log2 M) | Offset`", "Highest conflict misses; 1 comparator"],
              ["K-Way Set Associative", "`K` slots inside Set `B mod (M/K)`", "`Tag | SetIdx(log2(M/K)) | Offset`", "Best practical balance; `K` comparators"],
              ["Fully Associative", "Any of all `M` lines", "`Tag | Offset` (0 Index bits)", "Zero conflict misses; `M` comparators (expensive)"]
            ]
          },
          examples: [
            {
              title: "Exact Cache Address Bit Split Worked Example",
              description: "32-bit physical addr, 64 KB 4-way set-associative cache, 64-byte blocks.",
              language: "text",
              code: `Block Offset = log2(64 bytes)          = 6 bits
Total Lines  = 64 KB / 64 B            = 1024 lines
Num Sets     = 1024 lines / 4 ways     = 256 sets -> Set Index = log2(256) = 8 bits
Tag Bits     = 32 - 8 - 6              = 18 bits!  ([18 Tag | 8 Set | 6 Offset])`,
              output: `Exam pattern: always find Block Offset first -> Total Lines -> Sets -> Tag!`
            }
          ],
          prosCons: {
            advantages: [
              "Set-Associative mapping crushes direct-mapped conflict misses cleanly with modest comparator silicon"
            ],
            disadvantages: [
              "Write-Back risks stale RAM until evicted unless cache coherence snooping runs accurately"
            ],
            useCases: [
              "Modern CPU L1/L2/L3 caches, TLB (fully associative), BIOS/UEFI SPI Flash (EEPROM)"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-cache-1",
              type: "Technical",
              question: "A 32-bit byte-addressable CPU has a **Direct-Mapped** cache of **16 KB** with **32-byte** cache blocks. How many bits are used for **Tag**, **Line Index**, and **Block Offset**?",
              answer: "Tag = 18 bits, Line Index = 9 bits, Block Offset = 5 bits.",
              explanation:
                "`32 bytes = 2^5 -> 5 offset bits`. Total lines = `16 KB / 32 B = 512 = 2^9 -> 9 index bits`. Remaining `32 - (9 + 5) = 18 tag bits`."
            }
          ]
        },
        {
          id: "coa-pipelining-hazards",
          title: "Instruction Pipelining & Pipeline Hazards",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          definition:
            "**Instruction Pipelining** overlaps execution of sequential instructions across distinct hardware stages (`IF -> ID -> EX -> MEM -> WB`) like an assembly line, targeting **1 instruction completed per clock cycle (IPC = 1)** even though each instruction still spans 5 stages. **Pipeline Hazards** are structural, data, or branch stalls that disrupt steady cycle flow.",
          whyItExists:
            "Without pipelining, each instruction waits 5 cycles sequentially (`Speedup = 1x`). Overlapping $K$ balanced stages boosts steady-state **Instruction Throughput by up to $K\\times$**!",
          howItWorks:
            "- **Speedup Formula**: Ideal Speedup $= \\frac{k \\cdot n}{k + n - 1} \\xrightarrow{n \\to \\infty} k$ (with zero hazards and balanced stage delays; actual clock cycle period = $\\max(\\text{stage latencies}) + \\text{latch overhead}$).\n\n- **3 Pipeline Hazards & Fixes**:\n  1. **Structural Hazard**: Two instructions need the same hardware unit simultaneously (e.g., IF and MEM sharing 1 memory -> **Fix**: separate L1 I-Cache & D-Cache!).\n  2. **Data Hazard** (`RAW` True Dependence, `WAR`, `WAW`): `ADD R1, R2, R3` followed by `SUB R4, R1, R5` needs `R1` before WB finishes -> **Fix**: **Operand Forwarding / Bypassing** wires ALU output straight back into next EX input (plus 1-cycle stall only on Load-Use `LW -> ADD`!).\n  3. **Control Hazard (Branches)**: `BEQ` changes `PC` only after EX/ID, wasting already-fetched pipeline instructions -> **Fix**: **Branch Prediction** (`BTB`, 2-bit saturating counters) + Delayed Branch / Speculative Execution!",
          keyDetails: [
            "**False vs True Data Hazards**: **RAW** (Read-After-Write) is a true dependency; **WAR** and **WAW** are pure *name* hazards eliminated completely in Out-of-Order CPUs via **Register Renaming**!"
          ],
          diagram: {
            title: "5-Stage Classic RISC Pipeline Overlap",
            ascii: `Cycle:    1    2    3    4    5    6    7
Inst 1: [IF] [ID] [EX] [MEM][WB]
Inst 2:      [IF] [ID] [EX] [MEM][WB]
Inst 3:           [IF] [ID] [EX] [MEM][WB]  <-- 1 instruction finishes EVERY cycle after fill!`,
            caption: "Overlapping stages increases throughput cleanly without shrinking individual instruction latency."
          },
          examples: [
            {
              title: "RAW Data Hazard Solved via Operand Forwarding",
              description: "Why `ADD` -> `SUB` incurs 0 stalls while `LW` -> `ADD` still needs 1 stall.",
              language: "text",
              code: `I1: ADD R1, R2, R3   ; computes R1 at end of Cycle 3 (EX stage) -> forwarded!
I2: SUB R4, R1, R5   ; needs R1 at start of Cycle 4 (EX stage) -> 0 STALLS!

J1: LW  R1, 0(R2)    ; loads R1 only at end of Cycle 4 (MEM stage)!
J2: ADD R4, R1, R5   ; needs R1 at EX -> 1 mandatory bubble stall even WITH forwarding!`,
              output: `Compiler instruction scheduling fills that 1 Load-Use slot with an unrelated op!`
            }
          ],
          prosCons: {
            advantages: [
              "Multiplies CPU instruction throughput nearly linearly with pipeline depth"
            ],
            disadvantages: [
              "Branch mispredictions flush deep pipelines (`14–20` wasted cycles on modern desktop CPUs!)"
            ],
            useCases: [
              "Every modern x86, ARM, and RISC-V superscalar microprocessor"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-pipe-1",
              type: "Comparison",
              question: "In an out-of-order CPU, which data hazard (`RAW`, `WAR`, or `WAW`) is a **true data dependency** that Register Renaming CANNOT eliminate?",
              answer: "**RAW (Read-After-Write)**.",
              explanation:
                "WAR and WAW exist only because two instructions reuse the same register name (`R1`), so renaming to hidden physical registers eliminates them completely; RAW depends genuinely on the computed value itself."
            }
          ]
        },
        {
          id: "coa-io-interrupts-dma",
          title: "I/O Organization: Programmed I/O, Interrupts & Direct Memory Access (DMA)",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          definition:
            "**I/O Management** bridges fast CPUs with millisecond-slow peripherals via three modes: **Programmed I/O** (CPU loops polling device status register endlessly), **Interrupt-Driven I/O** (device triggers CPU IRQ only when ready), and **DMA (Direct Memory Access)** (a dedicated DMA Controller transfers entire bulk blocks directly between Device and RAM without CPU instruction per byte!).",
          whyItExists:
            "If the CPU copied every single byte of a 1 GB NVMe disk transfer or 10 Gbps network packet via registers, the core would be 100% consumed moving data instead of running application threads.",
          howItWorks:
            "- **Interrupt Handling Flow**: Device asserts `INTR` line -> CPU finishes current instruction, pushes `PC` & `PSW` onto kernel stack -> **Vectored Interrupt** checks IRQ table to jump straight to device **ISR (Interrupt Service Routine)** -> saves/restores registers -> executes `IRET`.\n\n- **DMA 3-Step Transfer**: (1) CPU programs DMA registers cleanly (`Source`, `RAM Dest Addr`, `Byte Count`, `Read/Write`); (2) DMA Controller borrows the memory bus via **Cycle Stealing** (briefly pausing CPU RAM bus 1 cycle per word without interrupting CPU computation!) or **Burst Mode**; (3) DMA fires **1 single Interrupt** to CPU only after ALL 64 KB finish moving!",
          keyDetails: [
            "**Cycle Stealing Trade-off**: DMA steals memory bus bandwidth temporarily rather than saving/restoring CPU registers like an interrupt — giving **orders of magnitude higher bulk throughput**!",
            "**Memory-Mapped I/O vs Isolated I/O**: **Memory-Mapped I/O** shares physical address space with RAM (`LOAD/STORE` works directly on device registers); **Isolated I/O** uses special `IN/OUT` instructions (`x86` ports)."
          ],
          comparisonTable: {
            title: "I/O Transfer Modes Comparison",
            headers: ["Mode", "CPU Role Per Byte", "Best For", "CPU Overhead"],
            rows: [
              ["Programmed I/O (Polling)", "Spins checking busy flag + copies every word", "Tiny simple sensors / sub-microsecond poll", "Highest (wastes CPU cycles)"],
              ["Interrupt-Driven I/O", "Copies word ONLY inside ISR on hardware alert", "Keyboard, mouse, serial UART bytes", "Moderate (IRQ overhead per byte/chunk)"],
              ["DMA", "Zero per byte! Only start config + 1 completion IRQ", "NVMe disk blocks, 10GbE NIC packets, GPU buffers", "Lowest (< 1% CPU!)"]
            ]
          },
          examples: [
            {
              title: "Byte vs Block Interrupt Count: Interrupt I/O vs DMA on 64 KB Disk Read",
              description: "Comparing interrupt trap frequency for 64 KB = 65,536 bytes.",
              language: "text",
              code: `Interrupt-Driven (4-byte word): 65,536 / 4 = 16,384 CPU Interrupt Traps!
DMA Controller (64 KB block)  : ONLY 1 Interrupt Trap upon completion!`,
              output: `DMA reduces interrupt storm overhead by > 16,000x.`
            }
          ],
          prosCons: {
            advantages: [
              "DMA unlocks multi-GB/s disk and NIC throughput while freeing CPU cores cleanly"
            ],
            disadvantages: [
              "DMA modifying RAM directly can leave stale CPU Cache lines unless IOMMU / cache-coherent snooping runs!"
            ],
            useCases: [
              "NVMe storage controllers, Network Cards (NIC ring buffers), Audio/GPU framebuffers"
            ]
          },
          quickRevision: [
            {
              id: "qr-coa-dma-1",
              type: "Conceptual",
              question: "Wait — if both the CPU and the DMA Controller need Main Memory simultaneously during **DMA Cycle Stealing**, who gets immediate bus priority and what happens to CPU registers?",
              answer: "The **DMA Controller** takes priority for 1 memory bus cycle (preventing slow I/O device buffer overrun), while CPU registers are **NOT** context-switched or flushed!",
              explanation:
                "Unlike an Interrupt, Cycle Stealing only delays a CPU RAM access for ~1 cycle cleanly without disrupting CPU execution pipeline state."
            }
          ]
        }
      ]
    }
  ]
};
