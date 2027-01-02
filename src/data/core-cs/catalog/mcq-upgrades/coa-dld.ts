import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_COA_DLD: Record<string, McqUpgrade> = {
  "qr-coa-reg-1": {
    options: [
      "PC holds the instruction; IR holds the next address",
      "MAR holds the instruction; MDR holds the next address",
      "IR holds the instruction; PC holds the next address",
      "ACC holds the instruction; SP holds the next address",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-reg-2": {
    options: [
      "MAR = 16 bits, MDR = 16 bits",
      "MAR = 16 bits, MDR = 8 bits",
      "MAR = 15 bits, MDR = 16 bits",
      "MAR = 20 bits, MDR = 16 bits",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-alu-1": {
    options: ["(0, 0)", "(0, 1)", "(1, 1)", "(1, 0)"],
    correctOptionIndex: 3,
  },
  "qr-coa-alu-2": {
    options: [
      "In 1's complement, B is shifted right by 1 with Cin = 0",
      "In 2's complement, A − B = A + (~B) + 1 via XOR inverters and Cin = 1",
      "In sign-magnitude, only the MSB of A is toggled with Cin = 1",
      "In 2's complement, A − B = (~A) + B with Cin = 0",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-cu-1": {
    options: [
      "Vertical microprogramming",
      "Horizontal microprogramming",
      "Hardwired control unit",
      "Two-level pipeline decoding",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-cu-2": {
    options: [
      "Hardwired combinational gates can be rewritten electrically at boot",
      "BIOS updates reprogram the CPU's L1 instruction cache permanently",
      "Updatable microcode is stored in patchable Control SRAM loaded at boot",
      "The OS replaces x86 ALU silicon paths using virtual memory paging",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-ic-1": {
    options: [
      "2 memory accesses",
      "3 memory accesses",
      "4 memory accesses",
      "1 memory access",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-ic-2": {
    options: [
      "The IRQ pin is physically powered down during the Decode stage",
      "The ALU cannot receive interrupts while driving the system bus",
      "Interrupts are only valid for I/O instructions, which run in Decode",
      "Finishing Execute leaves registers and PC in a clean state for IRET",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-addr-1": {
    options: [
      "Direct (Absolute) addressing",
      "PC-Relative addressing",
      "Register Indirect addressing",
      "Immediate addressing",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-addr-2": {
    options: ["1014", "988", "1000", "990"],
    correctOptionIndex: 3,
  },
  "qr-coa-isa-1": {
    options: [
      "ALU ops act strictly on registers; only LOAD and STORE access RAM",
      "Every arithmetic instruction can read one operand directly from RAM",
      "LOAD and STORE operate only on the stack segment, not registers",
      "All instructions must fit into fixed 1-byte micro-ops inside cache",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-isa-2": {
    options: [
      "CPU A is 1.5× faster (2.0 ms vs 3.0 ms)",
      "Both CPUs tie at 2.0 ms execution time",
      "CPU B is 1.33× faster (1.5 ms vs 2.0 ms)",
      "CPU A is 1.33× faster (1.5 ms vs 2.0 ms)",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-dma-1": {
    options: [
      "The CPU cannot use DRAM while any I/O device is powered on",
      "DMA controllers always run at a higher clock frequency than the CPU",
      "CPU cache misses automatically disable memory access for the CPU",
      "Fast devices risk data overrun, while pausing the CPU 1 cycle is safe",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-dma-2": {
    options: [
      "25,600 interrupts vs 1 interrupt",
      "102,400 interrupts vs 1 interrupt",
      "25,000 interrupts vs 4 interrupts",
      "6,400 interrupts vs 1 interrupt",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-mh-1": {
    options: [
      "Temporal locality",
      "Branch locality",
      "Spatial locality",
      "Associative locality",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-mh-2": {
    options: [
      "SRAM is non-volatile and cheaper per bit, while DRAM uses 6 transistors",
      "SRAM uses fast 6T latches (no refresh); DRAM uses dense, cheap 1T1C cells",
      "DRAM has lower access latency, while SRAM is used to cut standby power",
      "SRAM uses capacitors with slow refresh, while DRAM uses static latches",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-sram-1": {
    options: [
      "Yes; static RAM retains data indefinitely without power",
      "Yes; SRAM acts like ROM once written by the L1 cache controller",
      "No; both SRAM and DRAM are volatile (static means no refresh needed)",
      "No; only DRAM is volatile while SRAM persists across soft reboots",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-sram-2": {
    options: [
      "SRAM requires constant refresh cycles that bottleneck 64 GB buses",
      "DRAM capacitors store 4 bits per cell natively without decoders",
      "SRAM cannot be fabricated above 16 MB due to latch volatility",
      "6T SRAM takes ~6×–10× more area and cost per bit than 1T1C DRAM",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-cb-1": {
    options: ["4.0 ns", "2.0 ns", "2.08 ns", "52.0 ns"],
    correctOptionIndex: 0,
  },
  "qr-coa-cb-2": {
    options: [
      "Compulsory (cold) misses",
      "Conflict (collision) misses",
      "Capacity misses",
      "Coherence misses",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-cmap-1": {
    options: [
      "Offset: 5 bits, Index: 8 bits, Tag: 19 bits",
      "Offset: 6 bits, Index: 7 bits, Tag: 19 bits",
      "Offset: 5 bits, Index: 6 bits, Tag: 21 bits",
      "Offset: 5 bits, Index: 7 bits, Tag: 20 bits",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-cmap-2": {
    options: [
      "Both map to slot 0 in Direct-Mapped; 2-way lets both coexist in set 0",
      "2-way doubles total cache capacity from 4 blocks to 8 blocks automatically",
      "2-way uses a smaller block size so addresses 0 and 4 do not collide",
      "Direct-Mapped forbids even block addresses from sharing cache tags",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-cw-1": {
    options: [
      "Write-Through — to verify data reached main memory on every write",
      "No-Write-Allocate — to skip updating main memory on store misses",
      "Write-Back — to mark modified blocks to flush on eviction",
      "Write-Combine — to coalesce consecutive read misses into one burst",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-cw-2": {
    options: [
      "The block is loaded into cache, modified there, and flushed later",
      "The write goes straight to main memory without caching the block",
      "The store stalls until the dirty block is evicted from L1 to L2",
      "The store updates only the cache line tag and discards the word",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-crep-1": {
    options: [
      "Direct-Mapped caches are write-through so lines are never evicted",
      "Each memory block maps to one fixed slot, leaving one eviction choice",
      "Direct-Mapped caches track LRU order inside the address decoder",
      "Direct-Mapped caches double as victim buffers for evicted blocks",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-crep-2": {
    options: [
      "Tree-PLRU: 7 bits; True LRU: 16 bits",
      "Tree-PLRU: 8 bits; True LRU: 24 bits",
      "Tree-PLRU: 3 bits; True LRU: 8 bits",
      "Tree-PLRU: 7 bits; True LRU: 15 bits",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-pi-1": {
    options: ["100.0 MHz", "31.25 MHz", "90.9 MHz", "142.9 MHz"],
    correctOptionIndex: 2,
  },
  "qr-coa-pi-2": {
    options: [
      "Yes, latency drops by exactly 5× for every single instruction",
      "Yes, because latch delays cancel out imbalances between stages",
      "No, latency stays identical to the unpipelined critical path delay",
      "No, a single instruction takes slightly longer; throughput increases",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-5s-1": {
    options: [
      "ID (decode) and WB (write-back)",
      "EX (execute) and WB (write-back)",
      "IF (instruction fetch) and MEM (data access)",
      "ID (decode) and EX (execute)",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-5s-2": {
    options: [
      "Stage 3 (EX)",
      "Stage 2 (ID)",
      "Stage 4 (MEM)",
      "Stage 1 (IF)",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-haz-1": {
    options: [
      "RAW uses the ALU whereas WAR and WAW occur only in the IF stage",
      "Register renaming reorders store buffers, which only affects RAW",
      "WAR and WAW only occur on branch instructions, not arithmetic ops",
      "WAR and WAW are false name dependencies; RAW is true value flow",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-haz-2": {
    options: [
      "RAW on R1 only",
      "RAW on R1 and WAR on R2",
      "WAW on R1 and WAR on R2",
      "RAW on R2 and WAR on R1",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-fwd-1": {
    options: [
      "1 stall cycle",
      "2 stall cycles",
      "3 stall cycles",
      "0 stall cycles",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-fwd-2": {
    options: [
      "LW bypasses the EX stage and skips writing to the register file",
      "LW produces data at end of MEM, while ADD needs it at start of EX",
      "ADD reads operands during WB, before LW completes instruction decode",
      "Full forwarding paths exist only between ALU ops and branches",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-bp-1": {
    options: [
      "1-bit: 50 misses; 2-bit: 50 misses",
      "1-bit: 100 misses; 2-bit: 50 misses",
      "1-bit: 99 misses; 2-bit: 50 misses",
      "1-bit: 99 misses; 2-bit: 99 misses",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-bp-2": {
    options: [
      "Branch Target Buffer (BTB)",
      "Reorder Buffer (ROB)",
      "Translation Lookaside Buffer (TLB)",
      "Instruction Prefetch Queue (IPQ)",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-perf-1": {
    options: ["3.20×", "2.67×", "2.00×", "3.50×"],
    correctOptionIndex: 1,
  },
  "qr-coa-perf-2": {
    options: [
      "It halts the OS kernel and overwrites architectural registers",
      "It forwards the fault to the branch predictor to undo cache hits",
      "Out-of-order CPUs disallow speculative writes before branches resolve",
      "Younger writes stay in the ROB and flush cleanly on in-order commit",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-fund-1": {
    options: [
      "Computer Organization",
      "Instruction Set Architecture (ISA)",
      "Operating System ABI",
      "Assembly Language Layer",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-fund-2": {
    options: [
      "Removing DRAM entirely in favor of a single unified L1 cache",
      "Executing only fixed-length ALU ops without load instructions",
      "Modified Harvard Architecture with separate L1 I-Cache and D-Cache",
      "Using separate external DRAM sticks for code and heap variables",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-fu-1": {
    options: [
      "ALU and Main Memory (RAM)",
      "Control Unit and DMA Controller",
      "ALU and Control Unit (CU)",
      "Cache Controller and System Bus",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-fu-2": {
    options: [
      "Arithmetic Logic Unit (ALU)",
      "Memory Management Unit (MMU)",
      "Program Counter (PC)",
      "Control Unit (CU)",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-ns-1": {
    options: [
      "r = 5, value = 79₁₀",
      "r = 4, value = 52₁₀",
      "r = 5, value = 74₁₀",
      "r = 6, value = 112₁₀",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-ns-2": {
    options: [
      "2ⁿ − 1 distinct values, from 0 to 2ⁿ − 2",
      "2ⁿ distinct values, from 0 to 2ⁿ − 1",
      "2ⁿ distinct values, from −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1",
      "2ⁿ⁺¹ distinct values, from 0 to 2ⁿ",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-bdoh-1": {
    options: ["0x755", "0x1ED", "0x1DC", "0x3D5"],
    correctOptionIndex: 1,
  },
  "qr-coa-bdoh-2": {
    options: [
      "8 hexadecimal digits",
      "12 hexadecimal digits",
      "32 hexadecimal digits",
      "16 hexadecimal digits",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-nc-1": {
    options: ["0.011₂", "0.101₂", "0.0101₂", "0.110₂"],
    correctOptionIndex: 0,
  },
  "qr-coa-nc-2": {
    options: [
      "IEEE 754 truncates all numbers smaller than 1.0 to zero",
      "Binary floating-point cannot add two positive numbers below 0.5",
      "Denominators divisible by 5 repeat infinitely in base-2",
      "0.1 and 0.2 exceed the 8-bit exponent bias of double precision",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-1c-1": {
    options: ["−14₁₀", "−12₁₀", "−13₁₀", "+242₁₀"],
    correctOptionIndex: 2,
  },
  "qr-coa-1c-2": {
    options: [
      "To eliminate dual zero (+0 and −0) and the end-around carry step",
      "To double the count of representable positive integers",
      "To allow hardware multiplication without shifting bits",
      "To make sign extension identical to zero extension for negatives",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-2c-1": {
    options: ["101100₂", "110011₂", "010011₂", "101101₂"],
    correctOptionIndex: 3,
  },
  "qr-coa-2c-2": {
    options: [
      "Produces +128 (10000000₂) with no overflow",
      "Overflows and produces −128 (10000000₂)",
      "Produces +127 (01111111₂) via saturation",
      "Produces 0 (00000000₂) with carry set",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-bas-1": {
    options: [
      "Yes (V = 1 because Cout = 1)",
      "Yes (V = 1 because both carries match)",
      "No, only if operands have opposite signs",
      "No (V = 1 ⊕ 1 = 0)",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-bas-2": {
    options: [
      "No, never",
      "Yes, whenever the result equals zero",
      "Yes, if the negative magnitude is larger",
      "Only in 8-bit registers, not 32-bit",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-fp-1": {
    options: [
      "2⁻⁷ = 1/128 = 0.0078125",
      "2⁻⁹ = 1/512 = 0.001953125",
      "2⁻⁸ = 1/256 = 0.00390625",
      "2⁻¹⁶ = 1/65536 ≈ 0.000015",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-fp-2": {
    options: [
      "The hardware multiplier discards the lowest f integer bits",
      "Multiplying two values scaled by 2^f yields a product scaled by 2^(2f)",
      "Multiplication halves the scaling factor from 2^f to 2^(f/2)",
      "Shifting right converts signed Qm.f values into unsigned values",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-flp-1": {
    options: [
      "The sign bit is reused as the 24th significand bit",
      "The LSB of the exponent doubles as the MSB of the mantissa",
      "The implicit (hidden) leading 1 before the binary point",
      "Subnormal padding appends an extra trailing 1 to every value",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-flp-2": {
    options: ["1.01₂ × 2⁰", "1.01₂ × 2⁸", "1.01₂ × 2⁻⁴", "1.01₂ × 2¹"],
    correctOptionIndex: 0,
  },
  "qr-coa-ieee-1": {
    options: ["+5.0", "+12.0", "−10.0", "+10.0"],
    correctOptionIndex: 3,
  },
  "qr-coa-ieee-2": {
    options: [
      "M = 0 → ±0; M ≠ 0 → Subnormal",
      "M = 0 → ±Infinity; M ≠ 0 → NaN",
      "M = 0 → NaN; M ≠ 0 → ±Infinity",
      "M = 0 → Max normal; M ≠ 0 → Overflow flag",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-ba-1": {
    options: ["F = A + B", "F = A", "F = B", "F = A · B'"],
    correctOptionIndex: 1,
  },
  "qr-coa-ba-2": {
    options: ["2ⁿ", "n²", "2ⁿ − 1", "2^(2ⁿ)"],
    correctOptionIndex: 3,
  },
  "qr-coa-lg-1": {
    options: ["1", "0", "Undefined (even input count)", "High-Z"],
    correctOptionIndex: 0,
  },
  "qr-coa-lg-2": {
    options: [
      "Feed B and Sub into an AND gate so Sub = 0 clears B",
      "Connect B and Sub to a NAND gate feeding the carry-out",
      "Feed B and control line Sub into an XOR gate (B ⊕ Sub)",
      "Pass A and B through an XOR gate and tie Cin = 0",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-ug-1": {
    options: [
      "4 NAND gates",
      "6 NAND gates",
      "5 NAND gates",
      "3 NAND gates",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-ug-2": {
    options: [
      "((A NAND B) NAND C) = AB + C', while (A NAND (B NAND C)) = A' + BC",
      "NAND is only defined for exactly two Boolean inputs",
      "NAND violates De Morgan's law on complemented literals",
      "NAND fails commutativity whenever A ≠ B",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-comb-1": {
    options: [
      "Combinational uses clocks; sequential has no feedback paths",
      "Sequential circuits cannot implement Boolean logic functions",
      "Combinational stores state in latches rather than flip-flops",
      "Combinational uses current inputs only; sequential also uses past state",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-comb-2": {
    options: ["13 ns", "9 ns", "6 ns", "7 ns"],
    correctOptionIndex: 1,
  },
  "qr-coa-ha-1": {
    options: [
      "S = A + B, C = A · B",
      "S = A ⊕ B, C = A + B",
      "S = (A ⊕ B)', C = A · B",
      "S = A ⊕ B, C = A · B",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-ha-2": {
    options: [
      "It has no Carry-In (Cin) input from bit 2",
      "Its Sum output is inverted for bits above index 0",
      "It can only add signed 2's complement numbers",
      "It produces only a 1-bit result without a Carry-Out",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-fa-1": {
    options: [
      "S = 1, Cout = 0",
      "S = 1, Cout = 1",
      "S = 0, Cout = 1",
      "S = 0, Cout = 0",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-fa-2": {
    options: [
      "2 Half Adders and 1 AND gate",
      "2 Half Adders and 1 OR gate",
      "1 Half Adder and 2 OR gates",
      "3 Half Adders and 1 XOR gate",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-mux-1": {
    options: ["15", "8", "16", "14"],
    correctOptionIndex: 0,
  },
  "qr-coa-mux-2": {
    options: [
      "5 select lines",
      "6 select lines",
      "8 select lines",
      "7 select lines",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-dmux-1": {
    options: [
      "Wire Din to the LSB address pin and tie Enable to logic 0",
      "Invert all Decoder outputs and connect Enable to the clock",
      "Tie Din to VCC and feed select lines into the Enable pin",
      "Wire Din to Decoder Enable and select lines S to address inputs",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-dmux-2": {
    options: [
      "Y₅ = 1 and all other outputs are 0",
      "Y₅ = 0 and all other outputs are 1",
      "All outputs Y₀..Y₇ are 0",
      "All outputs Y₀..Y₇ are 1",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-enc-1": {
    options: [
      "Y₁ = 0, Y₀ = 1, V = 1",
      "Y₁ = 1, Y₀ = 0, V = 1",
      "Y₁ = 1, Y₀ = 1, V = 1",
      "Y₁ = 1, Y₀ = 1, V = 0",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-enc-2": {
    options: [
      "To flag when two or more input lines are high simultaneously",
      "To invert output bits whenever active-low logic is enabled",
      "To convert binary output into Gray code for clock domains",
      "To distinguish I₀ = 1 (Y = 00, V = 1) from no active input (V = 0)",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-dec-1": {
    options: ["5", "4", "6", "8"],
    correctOptionIndex: 0,
  },
  "qr-coa-dec-2": {
    options: [
      "It reduces any Boolean expression to minimal SOP form automatically",
      "Each of its 2ⁿ outputs equals one distinct canonical minterm mᵢ",
      "It latches the previous minterm across rising clock edges",
      "Each output equals the XOR of all n input variables",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-seq-1": {
    options: [
      "Moore outputs depend on state + inputs; Mealy outputs depend on state",
      "Mealy outputs depend on state + inputs; Moore outputs depend on state",
      "Mealy machines are combinational; Moore machines require flip-flops",
      "Moore machines always use fewer states than equivalent Mealy machines",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-seq-2": {
    options: [
      "3 flip-flops",
      "6 flip-flops",
      "12 flip-flops",
      "4 flip-flops",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-lat-1": {
    options: [
      "It forces Q = Q' = 0 and races when S and R return to 0 together",
      "It permanently damages NOR gates by shorting VDD to GND",
      "It toggles Q continuously at the maximum gate propagation rate",
      "It freezes Q = 1 and ignores all subsequent R = 1 resets",
    ],
    correctOptionIndex: 0,
  },
  "qr-coa-lat-2": {
    options: [
      "By adding a clock-enable AND gate without changing S or R",
      "By tying S and R together to the same input line D",
      "By setting S = D and R = ~D via an inverter, preventing S = R = 1",
      "By replacing cross-coupled NOR gates with XOR gates",
    ],
    correctOptionIndex: 2,
  },
  "qr-coa-ff-1": {
    options: [
      "Connect D = T · Q'",
      "Connect D = T + Q",
      "Connect D = (T ⊕ Q)'",
      "Connect D = T ⊕ Q",
    ],
    correctOptionIndex: 3,
  },
  "qr-coa-ff-2": {
    options: [
      "Setup-time violation freezes Q; edge-triggering stretches the clock",
      "J = K = 1 toggles repeatedly while high; edge-triggering samples once",
      "J = K = 0 oscillates at high voltage; edge-triggering clamps to 0",
      "Delay exceeds clock period; edge-triggering removes feedback paths",
    ],
    correctOptionIndex: 1,
  },
  "qr-coa-cnt-1": {
    options: ["16.67 MHz", "66.67 MHz", "33.33 MHz", "12.50 MHz"],
    correctOptionIndex: 0,
  },
  "qr-coa-cnt-2": {
    options: [
      "5 flip-flops, 6 unused states",
      "4 flip-flops, 9 unused states",
      "5 flip-flops, 7 unused states",
      "6 flip-flops, 39 unused states",
    ],
    correctOptionIndex: 2,
  },
  "qr-dld-reg-1": {
    options: [
      "12 unique states",
      "6 unique states",
      "64 unique states",
      "63 unique states",
    ],
    correctOptionIndex: 0,
  },
  "qr-dld-reg-2": {
    options: [
      "PISO (Parallel-In Serial-Out)",
      "SISO (Serial-In Serial-Out)",
      "SIPO (Serial-In Parallel-Out)",
      "PIPO (Parallel-In Parallel-Out)",
    ],
    correctOptionIndex: 2,
  },
};
