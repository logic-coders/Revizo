import { CoreCSInteractiveType, CoreCSVisualDiagram } from "@/types/core-cs";

export const OS_COA_VISUALS: Record<
  string,
  { visual: CoreCSVisualDiagram; extraVisuals?: CoreCSVisualDiagram[]; interactiveType?: CoreCSInteractiveType }
> = {
  // ================= OPERATING SYSTEMS (11) =================
  "os-intro-kernel-syscalls": {
    visual: {
      title: "Dual-Mode OS Architecture: User Mode (Ring 3) -> Kernel Mode (Ring 0) -> Hardware",
      caption: "System Calls trigger controlled CPU traps enforcing safe isolation over raw hardware.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          {
            id: "user",
            title: "User Mode (Ring 3 · mode=1)",
            subtitle: "Browser, JVM, C/C++ Apps",
            items: ["Runs app logic in isolated virtual space", "Calls wrapper e.g. `read()` / `write()`"],
            tone: "accent",
          },
          {
            id: "kernel",
            title: "Kernel Space (Ring 0 · mode=0)",
            subtitle: "System Call Interface + Scheduler + MMU + VFS + Drivers",
            items: ["Validates pointers/permissions via SYSCALL table", "Executes privileged I/O & returns via SYSRET"],
            tone: "success",
          },
          {
            id: "hw",
            title: "Physical Hardware Layer",
            subtitle: "CPU Cores · DRAM · NVMe SSD · NIC",
            items: ["Direct register & interrupt access controlled strictly by Kernel"],
            tone: "warn",
          },
        ],
      },
      components: [
        { label: "Ring 3 User Space", desc: "Unprivileged apps cannot execute `HLT`, touch page tables, or write raw disk." },
        { label: "SYSCALL Trap Gate", desc: "Flips hardware privilege bit to `0`, validates inputs, runs driver safely." },
      ],
      walkthroughSteps: [
        "Application invokes POSIX wrapper `write(fd, buf, len)` in Ring 3.",
        "CPU executes `SYSCALL` trap switching to Ring 0 and indexing Kernel System Call Table.",
        "Kernel checks `fd` ownership, dispatches storage/terminal driver, and resumes User Mode via `SYSRET`.",
      ],
    },
  },
  "os-process-pcb-context": {
    visual: {
      title: "7-State Process Lifecycle & Context Switching",
      caption: "Scheduler saves CPU registers + PC into PCB_1 and restores PCB_2 cleanly across Ready/Running/Blocked transitions.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 540,
        viewBoxHeight: 205,
        nodes: [
          { id: "new", x: 65, y: 80, label: "New" },
          { id: "ready", x: 195, y: 80, label: "Ready", sub: "RunQueue", highlight: "accent" },
          { id: "run", x: 355, y: 80, label: "Running", sub: "On CPU", highlight: "success" },
          { id: "wait", x: 275, y: 170, label: "Blocked", sub: "I/O Wait", highlight: "warn" },
          { id: "term", x: 480, y: 80, label: "Exit" },
        ],
        edges: [
          { from: "new", to: "ready", weight: "Admit" },
          { from: "ready", to: "run", weight: "Dispatch", highlight: true },
          { from: "run", to: "ready", weight: "Quantum" },
          { from: "run", to: "wait", weight: "I/O Req" },
          { from: "wait", to: "ready", weight: "IRQ Done", highlight: true },
          { from: "run", to: "term", weight: "exit()" },
        ],
      },
      components: [
        { label: "PCB (Process Control Block)", desc: "Kernel struct holding PID, state, PC, CPU registers & CR3 page-table base." },
        { label: "I/O Blocking Edge", desc: "Yields CPU immediately during slow disk waits so other Ready tasks execute." },
      ],
      walkthroughSteps: [
        "Forked processes enter `Ready` queue after PCB & CoW address space allocation.",
        "Dispatcher loads `PC` and registers from `PCB` onto CPU entering `Running`.",
        "Timer quantum expiry returns process cleanly to `Ready`; `read()` puts it in `Blocked` until IRQ completion.",
      ],
    },
  },
  "os-threads-ipc": {
    visual: {
      title: "Multi-Threaded Process Architecture (Shared Heap vs Private Stacks)",
      caption: "Peer threads share Code, Data, and Heap instantaneously while maintaining isolated execution stacks & registers.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          {
            id: "shared",
            title: "Shared Process Resources",
            subtitle: "Identical Virtual Page Table (CR3) & File Descriptors",
            items: ["Text (Code)", "Data & BSS (Globals)", "Dynamic Heap (`malloc`/`new`) & Open Sockets"],
            tone: "success",
          },
          {
            id: "t1",
            title: "Thread 1 (Private Execution Context)",
            items: ["Stack_1 · Registers_1 · PC_1"],
            tone: "accent",
          },
          {
            id: "t2",
            title: "Thread 2 (Private Execution Context)",
            items: ["Stack_2 · Registers_2 · PC_2"],
            tone: "accent",
          },
        ],
        links: [
          { from: "t1", to: "shared", label: "Zero-Copy Heap Read/Write (Needs Mutex!)" },
          { from: "t2", to: "shared", label: "Keeps TLB warm across thread switches!" },
        ],
      },
      components: [
        { label: "Shared Address Space", desc: "Switching T1 <-> T2 skips CR3 page-table swap, cutting switch cost ~10x." },
        { label: "Private Stack + PC", desc: "Each thread runs independent function calls without colliding local variables." },
      ],
      walkthroughSteps: [
        "Spawning a thread skips copying page tables (`CLONE_VM`) and allocates only a private stack + kernel task struct.",
        "Both threads dereference identical Heap pointers — requiring Mutexes/Atomics on shared writes.",
        "Between *separate* processes, IPC uses Kernel Pipes or `mmap` Shared Memory.",
      ],
    },
  },
  "os-cpu-scheduling": {
    interactiveType: "cpu-scheduling",
    visual: {
      title: "Round Robin (Quantum = 2 ms) Gantt Chart: `P1(0,5), P2(0,3), P3(0,1)`",
      caption: "Total execution = 9 ms (`P1: WT=4, TAT=9` | `P2: WT=5, TAT=8` | `P3: WT=4, TAT=5`).",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "Time [0 .. 9 ms] (Quantum q = 2 ms)",
        rows: [
          {
            lane: "CPU Gantt",
            segments: [
              { label: "P1 (0..2)", startPct: 0, widthPct: 22.2, tone: "accent" },
              { label: "P2 (2..4)", startPct: 22.2, widthPct: 22.2, tone: "success" },
              { label: "P3 (4..5)", startPct: 44.4, widthPct: 11.1, tone: "warn" },
              { label: "P1 (5..7)", startPct: 55.5, widthPct: 22.2, tone: "accent" },
              { label: "P2 (7..8)", startPct: 77.7, widthPct: 11.1, tone: "success" },
              { label: "P1 (8..9)", startPct: 88.8, widthPct: 11.2, tone: "accent" },
            ],
          },
        ],
      },
      components: [
        { label: "Turnaround Time (TAT)", desc: "`CT - AT`: P1=9, P2=8, P3=5 -> **Avg TAT = 22/3 = 7.33 ms**." },
        { label: "Waiting Time (WT)", desc: "`TAT - BT`: P1=9-5=4, P2=8-3=5, P3=5-1=4 -> **Avg WT = 13/3 = 4.33 ms**." },
      ],
      walkthroughSteps: [
        "**t=0 Ready Q=[P1, P2, P3]**: `P1` runs 2 ms (`rem=3`) -> preempted & re-queued `[P2, P3, P1]`.",
        "**t=2**: `P2` runs 2 ms (`rem=1`) -> preempted & re-queued `[P3, P1, P2]`.",
        "**t=4**: `P3` only needs 1 ms -> **FINISHES at CT=5** (`rem=0`)!",
        "**t=5..7**: `P1` runs 2 ms (`rem=1`) -> re-queues `[P2, P1]`. **t=7..8**: `P2` finishes (`CT=8`). **t=8..9**: `P1` finishes (`CT=9`).",
      ],
    },
    extraVisuals: [
      {
        title: "Round Robin Ready Queue & Remaining Burst Time at Each Slice",
        caption: "Exact slice-by-slice queue transitions and remaining bursts for P1(5), P2(3), P3(1).",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "t = 0 ms",
              statusNote: "Ready Q: [P1, P2, P3] -> Dispatch P1 for 2ms",
              cells: [
                { label: "P1 rem: 5 -> 3", highlight: "accent" },
                { label: "P2 rem: 3" },
                { label: "P3 rem: 1" },
              ],
            },
            {
              stepTitle: "t = 2 ms",
              statusNote: "Ready Q: [P2, P3, P1] -> Dispatch P2 for 2ms",
              cells: [
                { label: "P2 rem: 3 -> 1", highlight: "success" },
                { label: "P3 rem: 1" },
                { label: "P1 rem: 3" },
              ],
            },
            {
              stepTitle: "t = 4 ms",
              statusNote: "Ready Q: [P3, P1, P2] -> P3 needs 1ms (< q) -> DONE CT=5!",
              cells: [
                { label: "P3 rem: 1 -> 0 ✓", highlight: "warn" },
                { label: "P1 rem: 3" },
                { label: "P2 rem: 1" },
              ],
            },
            {
              stepTitle: "t = 5..9 ms",
              statusNote: "P1 runs 2ms (rem=1) -> P2 finishes CT=8 -> P1 finishes CT=9!",
              cells: [
                { label: "P3: CT=5 WT=4", highlight: "success" },
                { label: "P2: CT=8 WT=5", highlight: "success" },
                { label: "P1: CT=9 WT=4", highlight: "success" },
              ],
            },
          ],
        },
        components: [],
        walkthroughSteps: [],
      },
    ],
  },
  "os-sync-mutex-semaphore": {
    visual: {
      title: "Producer–Consumer Synchronization Using Counting Semaphores + Mutex",
      caption: "Acquiring `empty`/`full` permit BEFORE exclusive `mutex` prevents buffer deadlock.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "prod",
            title: "Producer Thread",
            items: ["1. wait(empty)  [slots free?]", "2. wait(mutex)  [enter CS]", "3. append(item)", "4. signal(mutex)", "5. signal(full)"],
            tone: "success",
          },
          {
            id: "buf",
            title: "Bounded Buffer [Cap = N]",
            subtitle: "Shared Critical Section",
            items: ["empty init = N", "full init = 0", "mutex init = 1"],
            tone: "accent",
          },
          {
            id: "cons",
            title: "Consumer Thread",
            items: ["1. wait(full)   [items ready?]", "2. wait(mutex)  [enter CS]", "3. take(item)", "4. signal(mutex)", "5. signal(empty)"],
            tone: "warn",
          },
        ],
      },
      components: [
        { label: "Counting Semaphores", desc: "`empty` & `full` block gracefully when full/empty without busy-spinning." },
        { label: "Binary Mutex", desc: "Ensures strictly one thread mutates head/tail pointers inside Critical Section." },
      ],
      walkthroughSteps: [
        "Producer ALWAYS calls `wait(empty)` *before* `wait(mutex)`.",
        "If buffer is full (`empty = 0`), Producer sleeps cleanly without holding `mutex`, letting Consumer drain cleanly!",
        "Consumer consumes item and calls `signal(empty)` waking sleeping Producer.",
      ],
    },
  },
  "os-deadlocks": {
    visual: {
      title: "Deadlock Resource Allocation Graph (Circular Hold-and-Wait Cycle)",
      caption: "Process P1 holds R1 and requests R2; P2 holds R2 and requests R1 -> permanent cyclic freeze.",
      spec: {
        kind: "graph",
        directed: true,
        viewBoxWidth: 500,
        viewBoxHeight: 200,
        nodes: [
          { id: "P1", x: 130, y: 100, label: "P1", sub: "Blocked", highlight: "warn" },
          { id: "R1", x: 250, y: 40, label: "R1", sub: "Lock A", highlight: "accent" },
          { id: "P2", x: 370, y: 100, label: "P2", sub: "Blocked", highlight: "warn" },
          { id: "R2", x: 250, y: 165, label: "R2", sub: "Lock B", highlight: "accent" },
        ],
        edges: [
          { from: "R1", to: "P1", weight: "Held By", highlight: true },
          { from: "P1", to: "R2", weight: "Waits For", dashed: true },
          { from: "R2", to: "P2", weight: "Held By", highlight: true },
          { from: "P2", to: "R1", weight: "Waits For", dashed: true },
        ],
      },
      components: [
        { label: "Assignment Edge (R -> P)", desc: "Solid green edge shows `R1` currently owned by `P1`." },
        { label: "Request Edge (P -> R)", desc: "Dashed edge shows `P1` sleeping forever waiting for `R2`." },
      ],
      walkthroughSteps: [
        "All 4 Coffman conditions hold simultaneously: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
        "With 1 instance per resource (`R1`, `R2`), this directed cycle guarantees immediate Deadlock.",
        "Enforcing strict Lock Ordering (`always acquire R1 before R2`) breaks the cycle structurally.",
      ],
    },
  },
  "os-paging-segmentation-tlb": {
    interactiveType: "paging-mmu",
    visual: {
      title: "MMU Address Translation: Virtual `(p, d)` -> TLB -> Page Table -> Physical Frame `(f, d)`",
      caption: "TLB hardware hit resolves physical frame in 1 cycle; Offset `d` passes straight through unchanged.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "va", title: "Logical Addr (CPU)", subtitle: "Page # (p) | Offset (d)", items: ["e.g., Page 2 | +48"], tone: "accent" },
          { id: "tlb", title: "TLB Hardware Cache", subtitle: "Parallel Associative", items: ["Hit? -> Frame f instantly!", "Miss? -> Walk RAM Page Table"], tone: "success" },
          { id: "pa", title: "Physical RAM Addr", subtitle: "Frame # (f) | Offset (d)", items: ["Page 2 -> Frame 9 -> `9*4KB + 48`"], tone: "warn" },
        ],
      },
      components: [
        { label: "Page Offset (d)", desc: "Lower 12 bits (for 4 KB page) copy verbatim into physical RAM address." },
        { label: "TLB Cache", desc: "99%+ hit rate eliminates extra RAM Page Table latency." },
      ],
      walkthroughSteps: [
        "CPU splits 32-bit virtual address into `20-bit Page #` and `12-bit Offset`.",
        "MMU checks hardware TLB first; on hit, swaps `p -> Frame f` immediately in 1 cycle.",
        "Use the interactive Paging Address Translator below to compute exact Physical Addresses dynamically!",
      ],
    },
  },
  "os-virtual-memory-replacement": {
    visual: {
      title: "Page Fault Handling & LRU Frame Replacement Trace (3 RAM Frames)",
      caption: "Valid/Invalid bit `0` traps OS to load missing disk page; LRU evicts least-recently touched frame.",
      spec: {
        kind: "matrix-dp",
        rowHeaders: ["Frame 0", "Frame 1", "Frame 2", "Fault?"],
        colHeaders: ["Ref 7", "Ref 0", "Ref 1", "Ref 2", "Ref 0 (Hit)", "Ref 3 (LRU)"],
        cells: [
          [{ value: "7" }, { value: "7" }, { value: "7" }, { value: "2", highlight: "warn" }, { value: "2" }, { value: "2" }],
          [{ value: "-" }, { value: "0" }, { value: "0" }, { value: "0" }, { value: "0", highlight: "success" }, { value: "0" }],
          [{ value: "-" }, { value: "-" }, { value: "1" }, { value: "1" }, { value: "1" }, { value: "3", highlight: "warn" }],
          [
            { value: "MISS", highlight: "warn" },
            { value: "MISS", highlight: "warn" },
            { value: "MISS", highlight: "warn" },
            { value: "MISS", highlight: "warn" },
            { value: "HIT!", highlight: "success" },
            { value: "MISS", highlight: "warn" },
          ],
        ],
        footnote: "At Ref 0 hit, Frame 1 moves to MRU so Ref 3 evicts older Page 1 (LRU), NOT Page 0!",
      },
      components: [
        { label: "Page Fault Trap", desc: "Occurs when PTE valid bit = `0`; OS swaps page from SSD into free/evicted frame." },
        { label: "LRU Victim Selection", desc: "Respects temporal locality cleanly without Belady's Anomaly." },
      ],
      walkthroughSteps: [
        "First 3 misses (`7, 0, 1`) populate cold RAM frames.",
        "Ref `2` evicts `7` (oldest untouched); Ref `0` hits cleanly updating `0` to MRU.",
        "Ref `3` evicts `1` cleanly instead of `0`, avoiding redundant future fault storms.",
      ],
    },
  },
  "os-filesystems-disk-io": {
    visual: {
      title: "UNIX Inode Structure (12 Direct + Single / Double / Triple Indirect Blocks)",
      caption: "Gives O(1) instant reads for tiny files while scaling cleanly to multi-terabyte files.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          {
            id: "dir",
            title: "Directory Entry",
            items: ["'report.pdf' -> Inode #408"],
            tone: "neutral",
          },
          {
            id: "inode",
            title: "Inode #408 Metadata",
            items: ["Mode, Size, UID, LinkCount", "12 Direct Block Pointers", "1 Single Indirect Ptr", "1 Double / Triple Indirect Ptr"],
            tone: "accent",
          },
          {
            id: "blk",
            title: "Disk Data Blocks (4 KB)",
            items: ["Direct -> Fast 1-hop data", "Indirect -> 1024 BlockPtr block -> Data"],
            tone: "success",
          },
        ],
      },
      components: [
        { label: "Directory Map", desc: "Decouples human filename from physical disk blocks, enabling Hard Links." },
        { label: "Indirect Pointer Tree", desc: "Adds deep pointer levels dynamically only when file size grows past 48 KB." },
      ],
      walkthroughSteps: [
        "Lookup resolves path string to numeric Inode ID via directory entries.",
        "Reading byte offset `< 48 KB` jumps straight through Direct Pointers (`12 × 4 KB`) in 1 disk hop.",
        "Giant files spill automatically into Single (`4 MB`), Double (`4 GB`), and Triple (`4 TB`) indirect pointer trees.",
      ],
    },
  },
  "os-shell-programming": {
    visual: {
      title: "UNIX Shell Pipeline: Standard Streams (`0 stdin`, `1 stdout`, `2 stderr`) & `|` Pipes",
      caption: "Commands chain cleanly via anonymous kernel pipes filtering text without temporary files.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "cat", title: "grep ERROR app.log", subtitle: "Writes stdout (fd=1)", items: ["2>err.log captures stderr"], tone: "accent" },
          { id: "awk", title: "awk '{print $3}'", subtitle: "Reads stdin (fd=0)", items: ["Extracts endpoint col 3"], tone: "success" },
          { id: "sort", title: "sort | uniq -c", subtitle: "Aggregates counts", items: ["Exit code $? = 0 (Success)"], tone: "warn" },
        ],
      },
      components: [
        { label: "Pipe (`|`)", desc: "Connects left command's `stdout (1)` directly into right command's `stdin (0)` in kernel RAM." },
        { label: "`set -euo pipefail`", desc: "Aborts script immediately if ANY stage in the pipe returns non-zero `$?`." },
      ],
      walkthroughSteps: [
        "`grep` streams matching lines out of `fd 1` directly into `awk` reading `fd 0` concurrently.",
        "Errors written to `fd 2 (stderr)` bypass the pipe cleanly so diagnostics don't corrupt data pipelines.",
        "Always check exit status `$? == 0` and double-quote variables (`\"$file\"`) against whitespace splitting.",
      ],
    },
  },
  "os-ipc-mechanisms-deep": {
    visual: {
      title: "Kernel-Copied Pipes vs Zero-Copy `mmap` Shared Memory IPC",
      caption: "Shared memory skips intermediate kernel copies after mapping identical physical RAM frames.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "pa", title: "Process A (Virtual Space)", items: ["App Buffer -> Pipe write()", "OR Shared `mmap` Page 0x7F00"], tone: "accent" },
          { id: "ram", title: "Shared Physical Frame (0x900)", subtitle: "Zero-Copy Kernel Map", items: ["Directly R/W by both A & B!", "Guarded by Named Semaphore"], tone: "success" },
          { id: "pb", title: "Process B (Virtual Space)", items: ["Pipe read() (2 Kernel Copies)", "OR Shared `mmap` Page 0x8B00"], tone: "warn" },
        ],
      },
      components: [
        { label: "Pipe (`2` Copies)", desc: "Copies `User A -> Kernel Pipe Buffer -> User B` (safe built-in FIFO blocking)." },
        { label: "Shared Memory (`0` Copies)", desc: "Both Virtual Page Tables map identical physical frame `0x900` for GB/s speed." },
      ],
      walkthroughSteps: [
        "Processes A & B open shared region via `shm_open()` + `mmap()`.",
        "OS maps both processes' distinct virtual pages straight onto physical frame `0x900`.",
        "Process A writes bytes directly into RAM, signaling a Semaphore/Mutex so Process B reads immediately.",
      ],
    },
  },

  // ================= COA (9) =================
  "coa-functional-architectures": {
    visual: {
      title: "Von Neumann (Unified Bus) vs Modified Harvard (Split L1 I-Cache / D-Cache)",
      caption: "Splitting L1 Instruction & Data caches resolves the Von Neumann Bus Bottleneck at the CPU core.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "ic", title: "L1 Instruction Cache", subtitle: "Harvard Fetch Path", items: ["Feeds Instruction Fetch (IF)"], tone: "accent" },
          { id: "cpu", title: "CPU Core (CU + ALU + Regs)", subtitle: "Parallel Instruction + Data", items: ["CU orchestrates timing", "ALU executes arithmetic/logic"], tone: "success" },
          { id: "dc", title: "L1 Data Cache", subtitle: "Harvard Load/Store Path", items: ["Feeds Data Execution (MEM)", "Backs onto Unified DDR5 RAM"], tone: "warn" },
        ],
      },
      components: [
        { label: "5 Functional Units", desc: "Input, Memory, ALU, Control Unit (CU), and Output collaborate via system buses." },
        { label: "Modified Harvard", desc: "Split L1 caches internally + unified Von Neumann external RAM." },
      ],
      walkthroughSteps: [
        "Pure Von Neumann shares 1 bus, forcing Instruction Fetch and Data Load to wait turns.",
        "Split L1 I-Cache and D-Cache supply both an opcode AND data operand simultaneously in 1 clock cycle.",
        "Unified L2/L3 and external DRAM retain flexible stored-program OS loading.",
      ],
    },
  },
  "coa-number-systems-arithmetic": {
    visual: {
      title: "IEEE 754 Single-Precision (32-Bit) Bit Layout vs 2's Complement Signed Integers",
      caption: "1 Sign Bit + 8-bit Biased Exponent (Bias 127) + 23-bit Normalized Mantissa.",
      spec: {
        kind: "memory-array",
        cells: [
          { index: "Bit 31 (1b)", value: "Sign (0/1)", highlight: "warn" },
          { index: "Bits 30..23 (8b)", value: "Exp + 127", highlight: "accent" },
          { index: "Bits 22..0 (23b)", value: "Mantissa (.M)", highlight: "success" },
        ],
        pointers: [
          { label: "-1 => neg", cellIndex: 0, color: "warn" },
          { label: "Dynamic range", cellIndex: 1 },
          { label: "Implicit 1.M", cellIndex: 2, color: "success" },
        ],
      },
      components: [
        { label: "Sign Bit", desc: "`0` = non-negative, `1` = negative (`-1^S`)." },
        { label: "Biased Exponent", desc: "Adding `127` stores negative exponents (`2^-126..2^+127`) cleanly as unsigned ints." },
        { label: "2's Complement Int", desc: "Flips bits + adds `1` so `-X + X == 0` with one unique zero." },
      ],
      walkthroughSteps: [
        "Normalize binary scientific value cleanly to `1.xxxx × 2^E`.",
        "Add Bias `127` to true exponent `E` and pack into 8 exponent bits.",
        "Drop the guaranteed leading `1.` and store fractional `xxxx` into the 23 mantissa bits.",
      ],
    },
  },
  "coa-boolean-gates-circuits": {
    visual: {
      title: "1-Bit Full Adder Logic & Clocked D Flip-Flop Memory Cell",
      caption: "Combinational gates (`Sum = A ^ B ^ Cin`) compute instantly; D Flip-Flop latches state cleanly on CLK edge.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "in", title: "Inputs (A, B, Cin)", items: ["Unclocked combinational signals"], tone: "neutral" },
          { id: "fa", title: "Full Adder (XOR + NAND)", items: ["Sum = A XOR B XOR Cin", "Cout = AB + Cin(A XOR B)"], tone: "accent" },
          { id: "dff", title: "D Flip-Flop Register", items: ["Captures `Q_next = D` ONLY on rising CLK ↑ edge!"], tone: "success" },
        ],
      },
      components: [
        { label: "Combinational (Full Adder)", desc: "Stateless gate chain; output updates purely from current inputs." },
        { label: "Sequential (D Flip-Flop)", desc: "Edge-triggered 1-bit storage preventing combinatorial race corruption." },
      ],
      walkthroughSteps: [
        "Full Adder sums bit `A`, bit `B`, and incoming carry `Cin` producing `Sum` and `Cout`.",
        "Chaining 64 Full Adders (or Carry-Lookahead prefix trees) forms a 64-bit CPU ALU Adder.",
        "CPU Registers array 64 D Flip-Flops on a shared `CLK` signal to snapshot stable sums cleanly each cycle.",
      ],
    },
  },
  "coa-cpu-instruction-cycle": {
    visual: {
      title: "4-Phase CPU Instruction Cycle & Register Transfer Flow",
      caption: "PC -> MAR -> MDR -> IR fetches instruction, Decode reads opcode, ALU executes, Interrupts poll before next PC.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "f", title: "1. Fetch", items: ["MAR <- PC", "IR <- M[MAR]", "PC <- PC + 4"], tone: "accent" },
          { id: "d", title: "2. Decode", items: ["CU reads IR opcode", "(Indirect mem read if needed)"], tone: "neutral" },
          { id: "e", title: "3. Execute & WB", items: ["ALU computes result", "Writeback to Reg / Mem"], tone: "success" },
          { id: "i", title: "4. IRQ Check", items: ["Sample INTR flag", "Save PC if trap active"], tone: "warn" },
        ],
      },
      components: [
        { label: "MAR / MDR", desc: "Address and Data bus interface registers connecting CPU core to RAM." },
        { label: "PC (Program Counter)", desc: "Points automatically to next sequential instruction unless JMP/CALL overwrites it." },
      ],
      walkthroughSteps: [
        "**Fetch**: Copies `PC` into `MAR`, reads instruction word via `MDR` into `IR`, increments `PC`.",
        "**Decode**: Control Unit activates ALU opcode selectors and source register read ports.",
        "**Execute & Writeback**: Writes ALU sum into destination register + updates `PSW` status flags (`Z, C, V, N`).",
      ],
    },
  },
  "coa-isa-addressing-risc-cisc": {
    visual: {
      title: "Addressing Modes: Immediate vs Direct vs Indirect vs Indexed",
      caption: "Hardware trades memory-lookup hops for expressive pointer & array indexing.",
      spec: {
        kind: "architecture-flow",
        layout: "vertical",
        boxes: [
          { id: "imm", title: "Immediate Mode (`MOV R1, #42`)", items: ["Operand `42` inside Instruction Word -> 0 extra RAM reads"], tone: "success" },
          { id: "regind", title: "Register Indirect (`LOAD R1, [R2]`)", items: ["R2 holds pointer -> 1 RAM lookup (`*ptr`)"], tone: "accent" },
          { id: "idx", title: "Indexed / Base-Offset (`LOAD R1, 100(R2)`)", items: ["EA = Base + Index -> powers `arr[i]` and struct fields!"], tone: "warn" },
        ],
      },
      components: [
        { label: "Effective Address (EA)", desc: "Exact final RAM address computed by CPU address-generation unit." },
        { label: "PC-Relative (`PC + off`)", desc: "Enables relocatable shared libraries without patching jump targets." },
      ],
      walkthroughSteps: [
        "Immediate operands bypass cache/RAM reads completely.",
        "Indexed mode computes `EA = R_base + offset` in ALU before fetching `arr[i]`.",
        "RISC restricts RAM reads exclusively to `LOAD`/`STORE` using fixed 32-bit uniform words.",
      ],
    },
  },
  "coa-memory-cache-mapping": {
    visual: {
      title: "Scenario 1 — Cache HIT Flow (`CPU requests 0x104 -> Served Directly by L1 Cache in ~1 ns`)",
      caption: "Tag matches inside Cache Set -> word returns immediately without touching slow external DRAM.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "cpu", title: "CPU Core", subtitle: "Requests Addr `0x104`", items: ["Sends Tag | Index | Offset"], tone: "accent" },
          { id: "cache", title: "L1 SRAM Cache (~1 ns)", subtitle: "Tag Match = HIT! ✓", items: ["Line present & Valid=1", "Streams word directly to CPU!"], tone: "success" },
          { id: "ram", title: "Main Memory DRAM (~80 ns)", subtitle: "IDLE (Bypassed!)", items: ["Not accessed on Cache Hit"], tone: "neutral" },
        ],
        links: [
          { from: "cpu", to: "cache", label: "Lookup 0x104 -> HIT! Return Data (~1 ns)", bidirectional: true },
        ],
      },
      components: [
        { label: "Cache Hit Path", desc: "Tag comparator matches valid cache line -> avoids 80x slower DRAM stall." },
        { label: "Cache Miss Path (Diagram 2)", desc: "On Tag mismatch, Cache fetches an entire 64B spatial block from Main RAM." },
      ],
      walkthroughSteps: [
        "**Cache Hit**: CPU emits address `0x104`; Cache extracts `Set Index` and compares `Tag` bits.",
        "Valid bit = `1` and Tag matches -> Cache returns data straight to CPU register in ~1 ns.",
        "**Cache Miss (Diagram 2 below)**: CPU requests uncached `0x208` -> Cache Miss -> pauses CPU (~80 ns) -> reads full 64-byte block from Main Memory -> installs line in Cache -> supplies `0x208` to CPU.",
      ],
    },
    extraVisuals: [
      {
        title: "Scenario 2 — Cache MISS Flow (`CPU requests 0x208 -> Fetch 64B Block from Main Memory`)",
        caption: "Missing block triggers full cache-line fetch from DRAM, warming neighbors `[0x200..0x23F]` cleanly.",
        spec: {
          kind: "architecture-flow",
          layout: "horizontal",
          boxes: [
            { id: "cpu2", title: "CPU Core (Stalls ~80 ns)", items: ["Requests `0x208`", "Receives word after fill"], tone: "warn" },
            { id: "cache2", title: "L1 Cache (Tag Miss ✕)", items: ["Valid=0 or Tag != 0x208", "Allocates victim line & stores block"], tone: "error" },
            { id: "ram2", title: "Main Memory DRAM", items: ["Reads entire 64-byte block `0x200..0x23F`", "Transfers up to Cache"], tone: "accent" },
          ],
          links: [
            { from: "cpu2", to: "cache2", label: "Request 0x208 -> MISS!" },
            { from: "ram2", to: "cache2", label: "Load 64B Block into Cache Line" },
            { from: "cache2", to: "cpu2", label: "Deliver requested word 0x208!" },
          ],
        },
        components: [],
        walkthroughSteps: [],
      },
    ],
  },
  "coa-pipelining-hazards": {
    visual: {
      title: "5-Stage Instruction Pipeline Overlap & Load-Use Data Hazard Stall",
      caption: "Operand forwarding resolves ALU->ALU RAW dependencies with 0 bubbles; Load->Use still costs 1 bubble.",
      spec: {
        kind: "gantt-timeline",
        axisLabel: "CPU Clock Cycles [C1..C8]",
        rows: [
          {
            lane: "I1: LW R1, 0(R2)",
            segments: [
              { label: "IF", startPct: 0, widthPct: 12, tone: "accent" },
              { label: "ID", startPct: 12, widthPct: 12, tone: "accent" },
              { label: "EX", startPct: 24, widthPct: 12, tone: "accent" },
              { label: "MEM*", startPct: 36, widthPct: 12, tone: "success" },
              { label: "WB", startPct: 48, widthPct: 12, tone: "accent" },
            ],
          },
          {
            lane: "I2: ADD R3, R1",
            segments: [
              { label: "IF", startPct: 12, widthPct: 12, tone: "accent" },
              { label: "ID", startPct: 24, widthPct: 12, tone: "accent" },
              { label: "STALL", startPct: 36, widthPct: 12, tone: "error" },
              { label: "EX (Fwd)", startPct: 48, widthPct: 12, tone: "success" },
              { label: "WB", startPct: 60, widthPct: 12, tone: "accent" },
            ],
          },
        ],
      },
      components: [
        { label: "MEM* Data Ready", desc: "`LW` reads RAM data only at end of Cycle 4 (`MEM`)." },
        { label: "STALL Bubble -> Forward", desc: "Hazard unit stalls `ADD` 1 cycle, then wires `MEM->EX` bypass directly!" },
      ],
      walkthroughSteps: [
        "Five stages (`IF -> ID -> EX -> MEM -> WB`) overlap targeting steady 1 instruction completed per clock.",
        "When `ADD` depends on prior `LW`'s `R1`, data isn't ready until end of Cycle 4 (`MEM`).",
        "Hardware injects 1 NOP bubble stall cleanly, then forwards `R1` straight into `ADD`'s EX stage.",
      ],
    },
  },
  "coa-io-interrupts-dma": {
    visual: {
      title: "Direct Memory Access (DMA) Bypassing CPU Registers via Cycle Stealing",
      caption: "CPU configures DMA once and runs other tasks while DMA streams entire 64 KB disk blocks directly to RAM.",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "cpu", title: "CPU Core", items: ["1. Setup DMA Regs (Addr/Count)", "Runs user code freely!", "Receives ONLY 1 IRQ at end"], tone: "accent" },
          { id: "dma", title: "DMA Controller", subtitle: "Bus Master", items: ["2. Streams I/O <-> RAM directly", "Via Cycle Stealing on System Bus"], tone: "success" },
          { id: "dev", title: "NVMe Disk / NIC + RAM", items: ["Moves 64 KB without CPU register loops"], tone: "warn" },
        ],
        links: [
          { from: "cpu", to: "dma", label: "Program BaseAddr & Len" },
          { from: "dma", to: "dev", label: "Direct Bulk Bus Transfer", bidirectional: true },
          { from: "dma", to: "cpu", label: "1 Completion Interrupt!" },
        ],
      },
      components: [
        { label: "Cycle Stealing", desc: "DMA pauses CPU bus access briefly 1 cycle per word without flushing CPU registers." },
        { label: "1 Interrupt / Block", desc: "Replaces 16,384 word interrupts on a 64 KB transfer with a single completion trap." },
      ],
      walkthroughSteps: [
        "OS device driver writes destination RAM address, byte count, and direction into DMA Controller.",
        "CPU immediately context-switches or runs other apps cleanly.",
        "DMA transfers all sectors straight into RAM across the bus and fires 1 completion IRQ upon finishing.",
      ],
    },
  },
  "coa-control-unit-deep": {
    visual: {
      title: "Hardwired Gate Decoder vs Microprogrammed Control Memory (ROM)",
      caption: "Hardwired maximizes clock speed cleanly (RISC); Microcode ROM stores complex multi-step micro-routines (CISC).",
      spec: {
        kind: "architecture-flow",
        layout: "horizontal",
        boxes: [
          { id: "ir", title: "Instruction Register (IR)", items: ["Opcode + Flags + Step Counter"], tone: "neutral" },
          { id: "hw", title: "Hardwired CU (Combinational)", items: ["Direct Gate Array -> Zero ROM lookup delay", "Fastest RISC execution"], tone: "success" },
          { id: "mp", title: "Microprogrammed CU (Control ROM)", items: ["uPC -> Control Memory Word", "Supports field microcode BIOS patches!"], tone: "accent" },
        ],
      },
      components: [
        { label: "Hardwired Logic", desc: "Fixed Boolean decoder network outputting datapath mux controls every tick." },
        { label: "Microprogrammed CM", desc: "Control Memory emitting Horizontal or Vertical microinstructions sequentially." },
      ],
      walkthroughSteps: [
        "Opcode bits from `IR` select either fixed combinational logic (Hardwired) or a starting `uPC` ROM address.",
        "Each clock tick outputs active register-transfer control signals (`MAR<-PC`, `ALU_ADD`, `RegWrite`).",
        "Horizontal microcode fires parallel control bits with zero decoder lag; Vertical shrinks ROM size.",
      ],
    },
  },
};
