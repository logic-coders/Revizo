import { CoreCSConcept, CoreCSRevisionQuestion, CoreCSTopic } from "@/types/core-cs";

// Additional Quick Revision questions appended to existing OS, COA & CN concepts (reaching 3+ Qs per concept)
export const SYSTEMS_EXTRA_REVISION_QS: Record<string, CoreCSRevisionQuestion[]> = {
  // ===== OS =====
  "os-intro-kernel-syscalls": [
    {
      id: "qr-os-kern-2",
      type: "Technical",
      question: "When a program calls `fork()` in Linux, how does the kernel avoid copying 4 GB of parent RAM if the child immediately calls `exec()`?",
      answer: "Using **Copy-on-Write (CoW)**: parent and child share the exact same physical RAM frames marked Read-Only; a physical page copy triggers ONLY if either writes to it!",
      explanation: "Makes `fork() + exec()` ultra-fast even for huge memory processes."
    },
    {
      id: "qr-os-kern-3",
      type: "Comparison",
      question: "Why does a faulty GPU/storage driver crash the whole Linux OS (Kernel Panic) whereas a driver crash on a **Microkernel** (like QNX) typically recovers?",
      answer: "In a Monolithic kernel all drivers run inside shared Ring 0 kernel memory; in a Microkernel drivers run in isolated User-Space Ring 3 servers restarted independently on fault.",
      explanation: "Fault isolation trades off IPC context-switch latency."
    }
  ],
  "os-process-pcb-context": [
    {
      id: "qr-os-pcb-2",
      type: "Technical",
      question: "Where are (a) local variables inside a function, (b) `malloc()` buffers, and (c) uninitialized global variables stored inside a C process address space?",
      answer: "(a) **Stack**; (b) **Heap**; (c) **BSS Segment** (auto-zeroed by OS loader!).",
      explanation: "Text holds read-only machine code; initialized globals sit in Data segment."
    },
    {
      id: "qr-os-pcb-3",
      type: "Comparison",
      question: "Differentiate cleanly between a **Suspended** process and a **Blocked (Waiting)** process in the 7-state model.",
      answer: "A **Blocked** process stays in RAM waiting for an I/O/mutex event; a **Suspended** process has been swapped out to secondary disk (`swap`) to free physical RAM frames!",
      explanation: "Mid-term scheduler suspends processes under memory pressure."
    }
  ],
  "os-threads-ipc": [
    {
      id: "qr-os-ipc-2",
      type: "Technical",
      question: "Which components inside a process are **private per Thread** rather than shared across peer threads?",
      answer: "**Thread ID, Program Counter (PC), CPU Registers, and Call Stack** (plus thread-local storage).",
      explanation: "Code (Text), Heap, Globals (Data/BSS), and Open File Descriptors (`fd` table) are shared across all threads in the process."
    },
    {
      id: "qr-os-ipc-3",
      type: "Scenario",
      question: "Why can a single blocking `read()` system call stall an entire **Many-to-One** green-thread application across all 16 CPU cores?",
      answer: "Because the kernel sees only **1 kernel thread**, blocking it parks the whole process until I/O finishes — preventing all other user threads from running on the remaining 15 cores!",
      explanation: "Modern runtimes use 1:1 (Linux pthreads) or M:N async scheduling with non-blocking epoll/kqueue."
    }
  ],
  "os-cpu-scheduling": [
    {
      id: "qr-os-sched-2",
      type: "Technical",
      question: "A Ready queue has P1 (`Burst=24`), P2 (`Burst=3`), P3 (`Burst=3`) all arriving at $t=0$ under **FCFS** in order `P1, P2, P3` vs `P2, P3, P1`. What is the Average Waiting Time difference (**Convoy Effect**)?",
      answer: "`P1,P2,P3`: `(0 + 24 + 27)/3 = 17.0` vs `P2,P3,P1`: `(0 + 3 + 6)/3 = 3.0` (`~5.7x` improvement!).",
      explanation: "Putting short I/O tasks behind one giant batch task destroys responsiveness (**Convoy Effect**)."
    },
    {
      id: "qr-os-sched-3",
      type: "Conceptual",
      question: "Why can't an OS implement true **Shortest Job First (SJF)** strictly in real life, and how does it estimate next CPU burst?",
      answer: "The OS cannot know future CPU burst durations before execution! It predicts $t_{n+1}$ via **Exponential Averaging**: $\\tau_{n+1} = \\alpha t_n + (1 - \\alpha)\\tau_n$.",
      explanation: "Recent observed bursts weigh exponentially via smoothing factor $\\alpha \\in [0, 1]$."
    }
  ],
  "os-sync-mutex-semaphore": [
    {
      id: "qr-os-sync-2",
      type: "Technical",
      question: "What are the **three mandatory properties** every valid Critical Section solution (like Peterson's or Mutexes) must satisfy?",
      answer: "1. **Mutual Exclusion**; 2. **Progress** (outsiders never block empty entry decisions); 3. **Bounded Waiting** (finite wait prevents starvation).",
      explanation: "Peterson's software algorithm works only on sequentially consistent memory without modern CPU store buffers (needing hardware `CAS`/`TAS` memory barriers)."
    },
    {
      id: "qr-os-sync-3",
      type: "Output-Based",
      question: "A Counting Semaphore `S` starts at **`7`**. Over time `20` `wait(P)` operations and `15` `signal(V)` operations complete safely. What is the final value of `S`?",
      answer: "**`2`** (`7 - 20 + 15 = 2`).",
      explanation: "Each `P` decrements by 1; each `V` increments by 1."
    }
  ],
  "os-deadlocks": [
    {
      id: "qr-os-dl-2",
      type: "Conceptual",
      question: "How does enforcing **Total Lock Ordering** (acquire lowest resource ID first) prevent deadlocks among Coffman's 4 conditions?",
      answer: "It **strictly prevents Circular Wait**: no cycle $R_a \\to R_b \\to \\dots \\to R_a$ can close if every edge must step strictly upward in resource ID!",
      explanation: "Simple O(1) runtime prevention used in production banking and kernel mutex hierarchies."
    },
    {
      id: "qr-os-dl-3",
      type: "Technical",
      question: "Does an **Unsafe State** in Banker's Algorithm mean the system is **already deadlocked**?",
      answer: "**No!** Unsafe means the OS can no longer *guarantee* avoiding deadlock if all processes suddenly claim remaining maximum needs simultaneously — whereas Safe guarantees a valid completion path exists unconditionally.",
      explanation: "Deadlock is strictly a subset of Unsafe states."
    }
  ],
  "os-paging-segmentation-tlb": [
    {
      id: "qr-os-pag-2",
      type: "Technical",
      question: "On a 64-bit CPU, why do OSes use **4-Level / 5-Level Hierarchical Page Tables** instead of one flat linear Page Table array?",
      answer: "A single flat table for a 48-bit virtual space ($2^{36}$ pages) would require **512 GB per process**, whereas multi-level radix trees allocate page tables *only* for actively used virtual regions (`KB–MB`).",
      explanation: "Trades 4 memory hops on TLB miss (mitigated by 99%+ TLB hit rates) for massive RAM savings."
    },
    {
      id: "qr-os-pag-3",
      type: "Comparison",
      question: "Why does **Inverted Paging** scale linearly with **Physical RAM** rather than **number of processes**?",
      answer: "An Inverted Page Table holds strictly **one entry per physical RAM Frame** (`Frames = PhysRAM / PageSize`), shared globally across all processes via `(PID, Page#)` lookup!",
      explanation: "Eliminates per-process page table memory growth on systems with thousands of processes."
    }
  ],
  "os-virtual-memory-replacement": [
    {
      id: "qr-os-vm-2",
      type: "Output-Based",
      question: "Trace **LRU Page Replacement** (`3 frames`) on reference string `1, 2, 3, 2, 1, 4, 5` — how many **Page Faults** occur?",
      answer: "**5 Page Faults** (`1*, 2*, 3*, 2(hit), 1(hit), 4*(evicts 3), 5*(evicts 2)`).",
      explanation: "At `4`, recency order is `1 (MRU), 2, 3 (LRU)` -> evicts `3`. At `5`, recency is `4 (MRU), 1, 2 (LRU)` -> evicts `2`."
    },
    {
      id: "qr-os-vm-3",
      type: "Technical",
      question: "Which bit inside a Page Table Entry prevents clean read-only code pages from being unnecessarily written back to swap disk during eviction?",
      answer: "The **Dirty / Modified (`M`) bit**!",
      explanation: "Clean pages (`Dirty = 0`) match disk cleanly and can simply be discarded in `O(1)`; only modified pages (`Dirty = 1`) must flush to swap/file before reuse."
    }
  ],
  "os-filesystems-disk-io": [
    {
      id: "qr-os-fs-2",
      type: "Technical",
      question: "If a UNIX **Inode** has **12 Direct**, **1 Single Indirect**, **1 Double Indirect** pointers (block size `4 KB`, block ptr `4 bytes` = `1024` ptrs/block), roughly what max file size does Double Indirect reach?",
      answer: "**~4 GB** (`(12 + 1024 + 1024^2) × 4 KB ≈ 4.004 GB`, and adding Triple Indirect reaches **4 TB**!).",
      explanation: "Single indirect holds `1024` blocks; Double holds `1024 × 1024 = 1,048,576` blocks × `4 KB` = `4 GB`."
    },
    {
      id: "qr-os-fs-3",
      type: "Comparison",
      question: "Compare **SCAN** vs **C-SCAN** vs **SSTF** disk scheduling on fairness vs throughput.",
      answer: "**SSTF** gives high average throughput yet risks **starving** outer edge tracks; **SCAN** treats edges twice as slowly as middle tracks; **C-SCAN** sweeps 1-way only delivering **uniform wait time** across all cylinders!",
      explanation: "LOOK / C-LOOK optimize SCAN / C-SCAN by reversing at the last queued request instead of touching physical track 0/Max."
    }
  ],
  "os-shell-programming": [
    {
      id: "qr-os-sh-2",
      type: "Output-Based",
      question: "What is the critical difference between `cmd > out.log 2>&1` and `cmd 2>&1 > out.log` in POSIX shells?",
      answer: "`> out.log 2>&1` captures **both** `stdout` and `stderr` into `out.log`; reversing `2>&1 > out.log` points `stderr` to the *screen* first before redirecting `stdout` to the file!",
      explanation: "Shell evaluates I/O redirections strictly **left-to-right**."
    },
    {
      id: "qr-os-sh-3",
      type: "Technical",
      question: "Write an `awk` one-liner to sum the **3rd comma-separated column** in `orders.csv` ONLY for rows where column 2 equals `PAID`.",
      answer: "`awk -F',' '$2 == \"PAID\" { sum += $3 } END { print sum }' orders.csv`",
      explanation: "`-F','` sets comma delimiter; `$2` checks status cleanly without manual loop scripts."
    }
  ],

  // ===== COA =====
  "coa-functional-architectures": [
    {
      id: "qr-coa-arch-2",
      type: "Conceptual",
      question: "Explain the difference between **Computer Architecture** and **Computer Organization** using an x86 upgrade example.",
      answer: "**Architecture** is the visible instruction contract (`ADD`, `MOV`, registers shared by Intel Core i5 and i9 so identical binaries run); **Organization** is how hardware builds them (`cache size`, `pipeline depth`, `out-of-order units`).",
      explanation: "Architecture defines *what* instructions exist; Organization defines *how fast/efficiently* silicon implements them."
    },
    {
      id: "qr-coa-arch-3",
      type: "Technical",
      question: "What are the **five classic Functional Units** inside a computer system?",
      answer: "**Input Unit**, **Memory Unit**, **Arithmetic Logic Unit (ALU)**, **Control Unit (CU)**, and **Output Unit**.",
      explanation: "CU + ALU form the Central Processing Unit (CPU)."
    }
  ],
  "coa-number-systems-arithmetic": [
    {
      id: "qr-coa-num-2",
      type: "Technical",
      question: "Why does **2's Complement** have range **$-128$ to $+127$** for 8 bits (asymmetric negative end) while **1's Complement** has $-127$ to $+127$?",
      answer: "1's complement wastes two patterns on zero (`+0 = 00000000`, `-0 = 11111111`), whereas 2's complement uses `00000000` exclusively for zero and assigns `10000000` cleanly to **$-128$**!",
      explanation: "Eliminates `-0` equality bugs and simplifies hardware subtraction."
    },
    {
      id: "qr-coa-num-3",
      type: "Output-Based",
      question: "Convert decimal **`-13.25`** into **IEEE 754 Single Precision (32-bit)** binary components (`Sign | Exponent | Mantissa`).",
      answer: "Sign = **`1`**; $13.25 = 1101.01_2 = 1.10101 \\times 2^3 \\implies$ Biased Exp = $127 + 3 = 130$ (**`10000010`**); Mantissa = **`10101000...`** (23 bits).",
      explanation: "Drop leading implicit `1.` when packing the 23-bit significand!"
    }
  ],
  "coa-boolean-gates-circuits": [
    {
      id: "qr-coa-seq-2",
      type: "Technical",
      question: "What is the minimum number of **2-input NAND** gates needed to realize `(a) NOT`, `(b) AND`, `(c) OR`, and `(d) XOR`?",
      answer: "`NOT`: **1**; `AND`: **2**; `OR`: **3**; `XOR`: **4 NAND gates**!",
      explanation: "Memorize `1-2-3-4` for NAND (and `1-3-2-5` for NOR)! Very frequent COA exam check."
    },
    {
      id: "qr-coa-seq-3",
      type: "Output-Based",
      question: "How many select lines does a **`16 : 1` Multiplexer** require, and how many `4 : 1` Muxes build one?",
      answer: "**`4` select lines** ($2^4 = 16$); **`5`** (`4` first-level Muxes feeding `1` final `4:1` Mux!).",
      explanation: "Tree fan-in: $16/4 + 4/4 = 4 + 1 = 5$."
    }
  ],
  "coa-cpu-instruction-cycle": [
    {
      id: "qr-coa-cpu-2",
      type: "Technical",
      question: "What is the difference between **Zero-Address**, **One-Address**, and **Three-Address** ISA instructions?",
      answer: "**Zero-Address** (JVM bytecode / Stack machine: `ADD` pops top 2 implicitly), **One-Address** (Accumulator `ADD X`: `AC <- AC + X`), **Three-Address** (RISC `ADD R1, R2, R3` keeps sources unmutated).",
      explanation: "Fewer addresses shorten code size per instruction yet require more instructions per expression."
    },
    {
      id: "qr-coa-cpu-3",
      type: "Comparison",
      question: "Differentiate **Big-Endian** vs **Little-Endian** byte ordering for `0x12345678` at address `0x100`.",
      answer: "**Big-Endian** (Network TCP/IP order) stores MSB `0x12` at lowest address `0x100`; **Little-Endian** (x86/ARM default) stores LSB `0x78` at lowest address `0x100`!",
      explanation: "`htonl()`/`ntohl()` converts host endianness cleanly to network Big-Endian."
    }
  ],
  "coa-isa-addressing-risc-cisc": [
    {
      id: "qr-coa-addr-2",
      type: "Comparison",
      question: "Compare **Hardwired Control Unit** vs **Microprogrammed Control Unit**.",
      answer: "**Hardwired** uses fixed combinational logic circuits (ultra-fast, hard to alter — **RISC**); **Microprogrammed** reads micro-routines from Control Memory ROM (flexible/patchable for complex instructions, slightly slower decode — classic **CISC**).",
      explanation: "Modern x86 decodes simple instructions via hardwired paths and complex ones via microcode ROM!"
    },
    {
      id: "qr-coa-addr-3",
      type: "Scenario",
      question: "In an **Immediate Mode** instruction (`ADD R1, #25`), how many **Memory Reads** occur *after* instruction fetch to obtain operand `25`?",
      answer: "**ZERO** memory reads! Operand `25` is already embedded inside the fetched instruction word itself.",
      explanation: "Indirect Mode takes 1+ extra RAM reads; Register Mode takes 0 RAM reads."
    }
  ],
  "coa-memory-cache-mapping": [
    {
      id: "qr-coa-cache-2",
      type: "Comparison",
      question: "Contrast **SRAM** vs **DRAM** on cell structure, speed, refresh requirement, and role.",
      answer: "**SRAM** uses 6-transistor flip-flops (`fast`, `no refresh`, `low density/expensive` -> **L1/L2/L3 Cache**); **DRAM** uses 1 transistor + 1 leaky capacitor (`needs ms refresh`, `dense/cheap`, `slower` -> **Main RAM**).",
      explanation: "That speed/cost gap is why multi-level SRAM caches sit on the CPU die."
    },
    {
      id: "qr-coa-cache-3",
      type: "Technical",
      question: "What are **ROM**, **PROM**, **EPROM**, and **EEPROM / Flash**?",
      answer: "Non-volatile memories: **ROM** (mask-programmed factory firmware), **PROM** (1-time fuse burn), **EPROM** (UV light erase), **EEPROM / Flash** (electrically erasable byte/block storage powering BIOS/UEFI & SSDs!).",
      explanation: "Flash is block-erased EEPROM offering huge density."
    }
  ],
  "coa-pipelining-hazards": [
    {
      id: "qr-coa-pipe-2",
      type: "Output-Based",
      question: "A non-pipelined processor takes **50 ns** per instruction (`5 stages × 10 ns`), and pipeline latch overhead adds **2 ns** per stage (`12 ns` clock). What is steady-state Speedup for a large instruction stream?",
      answer: "`50 ns / 12 ns =` **`4.17x`** (NOT 5x because of latch overhead!).",
      explanation: "Pipeline cycle time equals `(slowest stage + latch delay)`, capping speedup realistically."
    },
    {
      id: "qr-coa-pipe-3",
      type: "Conceptual",
      question: "What are the **3 classes of Pipeline Hazards** and the standard hardware fix for each?",
      answer: "1. **Structural** -> Duplicate hardware (split I/D L1 caches); 2. **Data (`RAW`)** -> **Operand Forwarding** (+ 1 load-use interlock); 3. **Control (Branch)** -> **Dynamic Branch Prediction**!",
      explanation: "Spectre/Meltdown attacks later exploited speculative branch execution caches."
    }
  ],
  "coa-io-interrupts-dma": [
    {
      id: "qr-coa-dma-2",
      type: "Comparison",
      question: "Differentiate **Memory-Mapped I/O** vs **Isolated (Port-Mapped) I/O**.",
      answer: "**Memory-Mapped I/O** shares the physical memory address bus with device control registers (`MOV`, `LOAD/STORE` access devices directly — ARM/RISC-V/PCIe); **Isolated I/O** keeps a separate I/O address space accessed only via special `IN`/`OUT` x86 instructions.",
      explanation: "Memory-Mapped I/O simplifies ISA cleanly without extra instructions."
    },
    {
      id: "qr-coa-dma-3",
      type: "Technical",
      question: "Why does **Vectored Interrupt** dispatch ISRs faster than Polling Interrupts?",
      answer: "The interrupting device supplies its exact **Interrupt Vector ID** directly on the bus so CPU indexes the Interrupt Vector Table (IVT) in **O(1)** instead of software-polling every device status register sequentially!",
      explanation: "Priority encoders (APIC/GIC) arbitrate simultaneous IRQs cleanly."
    }
  ],

  // ===== CN =====
  "cn-topologies-osi-tcpip": [
    {
      id: "qr-cn-osi-2",
      type: "Technical",
      question: "In a **Full Mesh** network connecting `12` core switches, how many duplex point-to-point links are required, and what happens if 1 link snaps?",
      answer: "$12 \\times 11 / 2 =$ **`66` links**; connectivity stays `100%` intact because alternate paths exist cleanly!",
      explanation: "Mesh offers highest fault tolerance at $O(N^2)$ cable cost."
    },
    {
      id: "qr-cn-osi-3",
      type: "Comparison",
      question: "Why did **Packet Switching** beat **Circuit Switching** for the public Internet?",
      answer: "Web/API traffic is **bursty** (95% idle reading between clicks); Packet Switching **statistically multiplexes** links across millions of users instead of wasting reserved idle circuits!",
      explanation: "Trade-off: packet queuing introduces variable latency/jitter requiring TCP congestion control."
    }
  ],
  "cn-physical-datalink-mac": [
    {
      id: "qr-cn-l2-2",
      type: "Technical",
      question: "According to **Hamming Distance** theory, how many minimum Hamming distance bits ($d_{\\min}$) are needed to (a) **detect** up to $k$ bit errors vs (b) **correct** up to $k$ bit errors?",
      answer: "Detect $k$ errors: $d_{\\min} \\ge k + 1$; Correct $k$ errors: $d_{\\min} \\ge 2k + 1$ (e.g., 1-bit correction needs $d_{\\min} = 3$!).",
      explanation: "Used in ECC Server RAM (`SECDED`) and deep-space coding."
    },
    {
      id: "qr-cn-l2-3",
      type: "Conceptual",
      question: "Why can't **Wi-Fi (802.11)** simply use Ethernet's **CSMA/CD** (Collision Detection) instead of **CSMA/CA**?",
      answer: "Radio transceivers suffer the **Hidden Terminal Problem** and cannot hear remote collisions mid-transmission while their own strong antenna blasts locally — forcing **Collision Avoidance (`RTS/CTS` + `ACK`)**!",
      explanation: "Wired Ethernet hears voltage overlaps directly; wireless relies on ACKs to confirm safe delivery."
    }
  ],
  "cn-ip-subnetting-cidr": [
    {
      id: "qr-cn-cidr-2",
      type: "Technical",
      question: "An organization needs to split `192.168.1.0/24` into **4 equal subnets** cleanly. What is the new CIDR mask and how many usable host IPs does each subnet have?",
      answer: "**`/26`** (`255.255.255.192`), yielding **`62`** usable hosts per subnet ($2^6 - 2 = 62$).",
      explanation: "Borrowing 2 host bits yields $2^2 = 4$ subnets (`.0`, `.64`, `.128`, `.192`)."
    },
    {
      id: "qr-cn-cidr-3",
      type: "Output-Based",
      question: "A router holds routes `10.10.0.0/16`, `10.10.4.0/22`, and `10.10.4.0/24`. Which next hop wins for packet destination **`10.10.4.55`**?",
      answer: "**`10.10.4.0/24`** via **Longest Prefix Match**!",
      explanation: "Routers always pick the most specific (longest `/prefix`) matching mask regardless of routing table entry order."
    }
  ],
  "cn-arp-icmp-routing": [
    {
      id: "qr-cn-arp-2",
      type: "Comparison",
      question: "Contrast **ARP** vs **RARP** vs **DHCP**.",
      answer: "**ARP** maps known IP -> unknown MAC; **RARP** mapped known MAC -> IP (diskless workstations, obsolete because it didn't supply Gateway/DNS and didn't cross routers); **DHCP** replaced RARP completely with full IP + Subnet + Gateway + DNS leases!",
      explanation: "Wait: ARP itself is a broadcast L2 request + unicast L2 reply."
    },
    {
      id: "qr-cn-arp-3",
      type: "Technical",
      question: "What causes **Count-to-Infinity** loops in Distance-Vector (**RIP**), and what limits RIP max hops to **15**?",
      answer: "Because RIP neighbors advertise summaries without full path vectors, a broken link bounces incremented hop counts back and forth until hitting `16 = infinity`! (**BGP** eliminates this using full `AS-PATH` loop checking; **OSPF** avoids it by sharing full link maps).",
      explanation: "Split Horizon + Poison Reverse reduce (though don't completely cure multi-router) RIP loops."
    }
  ],
  "cn-tcp-udp-handshake": [
    {
      id: "qr-cn-tcp-2",
      type: "Technical",
      question: "Why does TCP use **Randomized Initial Sequence Numbers (`ISN`)** in `SYN` instead of always starting at `seq = 0`?",
      answer: "1. Prevents delayed stale packets from a prior closed port reuse from corrupting the new stream; 2. Stops off-path **TCP Spoofing / Sequence Prediction** attacks!",
      explanation: "Predictable ISNs once let attackers inject blind forged TCP packets."
    },
    {
      id: "qr-cn-tcp-3",
      type: "Comparison",
      question: "Why did **HTTP/3** switch from **TCP** to **QUIC over UDP**?",
      answer: "To eliminate **TCP Head-of-Line (HoL) Blocking** (where 1 dropped packet freezes ALL HTTP/2 multiplexed streams sharing that TCP socket!), integrate TLS 1.3 into **1-RTT/0-RTT** setup, and survive Wi-Fi -> 5G IP changes via **Connection IDs**!",
      explanation: "QUIC implements reliable independent per-stream recovery cleanly in user space over UDP."
    }
  ],
  "cn-flow-congestion-control": [
    {
      id: "qr-cn-cc-2",
      type: "Output-Based",
      question: "Given `MSS = 1 KB`, `cwnd = 16 KB`, `ssthresh = 32 KB`, if **no loss** occurs for the next **3 RTTs**, what is `cwnd` (Slow Start -> Congestion Avoidance transition)?",
      answer: "RTT 1: `16 -> 32 KB` (hits `ssthresh`, exits Slow Start!); RTT 2: `33 KB` (`+1 MSS`); RTT 3: **`34 KB`** (`+1 MSS`).",
      explanation: "Doubles exponentially while `< ssthresh`, then adds `+1 MSS` per RTT linearly above `ssthresh`!"
    },
    {
      id: "qr-cn-cc-3",
      type: "Technical",
      question: "What is **Silly Window Syndrome** in TCP Flow Control, and how do **Nagle's Algorithm** + **Clark's Solution** prevent it?",
      answer: "Sending tiny 1-byte TCP payloads wraps `40+` bytes of IP/TCP headers around 1 byte (4000% overhead!). **Clark's** receiver waits to advertise a full MSS/half-buffer window; **Nagle's** sender buffers tiny writes until prior unacked data returns (disable Nagle via `TCP_NODELAY` for low-latency RPC/gaming!).",
      explanation: "Beware combining Nagle + Delayed ACK (`200ms` latency stall without `TCP_NODELAY`)!"
    }
  ],
  "cn-application-protocols": [
    {
      id: "qr-cn-app-2",
      type: "Comparison",
      question: "Why does **FTP** open **two separate TCP connections** (`Port 21 Control` + `Port 20 Data`) instead of one like HTTP, and why is **Active vs Passive FTP** important behind NAT firewalls?",
      answer: "Out-of-band control (`21`) stays responsive for `ABOR`/commands during bulk transfers (`20`). In Active FTP, the server tries opening inbound TCP back to the client (`blocked by NAT/firewall!`); **Passive FTP (`PASV`)** makes the client initiate BOTH sockets outbound cleanly!",
      explanation: "In production, replace cleartext FTP entirely with SSH-encrypted **SFTP (Port 22)**."
    },
    {
      id: "qr-cn-app-3",
      type: "Comparison",
      question: "Contrast **POP3** vs **IMAP** when accessing corporate email from both your phone and laptop.",
      answer: "**POP3** downloads mail locally and commonly deletes it from the server (devices desync!); **IMAP** maintains folders, read flags, and drafts synchronized persistently on the server across all devices.",
      explanation: "SMTP handles sending/relaying (`25`/`587`); IMAP (`993` TLS) handles reading."
    }
  ],
  "cn-firewalls-nat-proxies": [
    {
      id: "qr-cn-nat-2",
      type: "Conceptual",
      question: "Wait — if **NAT** rewrites private internal IP/port headers on outbound packets, why is **NAT NOT a substitute for a Firewall**?",
      answer: "NAT only translates addresses and implicitly blocks unmapped inbound unsolicited connections, yet inspects **zero L7 payloads**, offers no egress malicious-domain controls, and vanishes cleanly once adopting **IPv6** — a real Firewall enforces explicit security policy!",
      explanation: "Security boundaries must enforce explicit allow-lists rather than relying on address translation side-effects."
    },
    {
      id: "qr-cn-nat-3",
      type: "Comparison",
      question: "Compare **Layer 4 Load Balancer** vs **Layer 7 Reverse Proxy** on TLS termination and routing capability.",
      answer: "**L4** forwards raw TCP/UDP packets rapidly using only IP/Port (`5-tuple`, zero HTTP parsing); **L7** (`Nginx`/`Envoy`) terminates TLS cleanly, inspects URL paths (`/api/*`), cookies, and JWT headers, and applies WAF rules.",
      explanation: "Many production edge stacks pair L4 Anycast (`Maglev`/`NLB`) in front of L7 Reverse Proxies."
    }
  ]
};

export const SYSTEMS_EXTRA_TOPICS_CONCEPTS: Record<
  string,
  { addToTopicId?: { topicId: string; concept: CoreCSConcept }[]; newTopics?: CoreCSTopic[] }
> = {
  "operating-systems": {
    newTopics: [
      {
        id: "os-ipc-multithreading-deep",
        title: "6. IPC Pipes, Shared Memory & Message Queues Deep Dive",
        summary: "Zero-copy shared memory vs buffered kernel pipes, signals, and POSIX sockets.",
        concepts: [
          {
            id: "os-ipc-mechanisms-deep",
            title: "IPC Architectures: Pipes, Shared Memory, Message Queues & Signals",
            difficulty: "Intermediate",
            estimatedReadMins: 7,
            definition:
              "**Inter-Process Communication (IPC)** enables isolated processes with separate virtual address spaces to synchronize and exchange data via kernel **Pipes/FIFOs**, **Message Queues**, **Shared Memory (`shm_open` / `mmap`)**, **Unix Domain Sockets**, or **Signals**.",
            whyItExists:
              "OS process isolation forbids Process A from dereferencing Process B's pointers directly, requiring explicit safe channels for shell pipelines, multi-process workers, and local databases.",
            howItWorks:
              "- **Message Passing (Pipes / Queues)**: Kernel copies producer buffer -> Kernel space -> consumer buffer (`2 copies` per transfer, kernel-synchronized automatically).\n\n- **Shared Memory (`mmap` / POSIX `shm`)**: Kernel maps the exact same physical RAM frames into BOTH processes' page tables (`0 copies` afterward! Must pair with Semaphore/Mutex sync!).",
            keyDetails: [
              "**Unix Domain Socket vs TCP `127.0.0.1`**: Unix sockets (`AF_UNIX` `.sock` files) skip full TCP congestion/checksum encapsulation for faster local DB connections (`Postgres`/`Docker`)."
            ],
            examples: [
              {
                title: "Anonymous Pipe Read/Write End Closure Rule (C)",
                description: "Why parent/child must close unused pipe ends.",
                language: "c",
                code: `int fd[2];
pipe(fd);
if (fork() == 0) {
    close(fd[1]); // MUST close write end so read() hits EOF when parent finishes!
    char buf[64];
    read(fd[0], buf, sizeof(buf));
}`,
                output: `Failing to close unused fd[1] leaves reader hanging forever waiting for EOF!`
              }
            ],
            prosCons: {
              advantages: ["Shared memory saturates full RAM bus speed cleanly; pipes give effortless UNIX composability"],
              disadvantages: ["Shared memory corrupts silently without explicit Semaphore/Spinlock synchronization"],
              useCases: ["PostgreSQL shared buffers, Chrome multi-process sandbox IPC, Bash `|` pipelines"]
            },
            quickRevision: [
              {
                id: "qr-os-ipcd-1",
                type: "Scenario",
                question: "Why does a child process calling `read(fd[0], ...)` on a UNIX pipe **hang forever** even after the parent called `close(fd[1])` if the child forgot `close(fd[1])` itself?",
                answer: "Because `fork()` duplicated `fd[1]` into BOTH parent and child! The kernel only delivers `EOF` when **ALL** open write descriptors across every process close!",
                explanation: "Always close unused pipe ends immediately after `fork()`."
              },
              {
                id: "qr-os-ipcd-2",
                type: "Comparison",
                question: "Which IPC mechanism delivers the highest multi-GB/s bandwidth between two local processes, and what extra responsibility does it impose?",
                answer: "**Shared Memory (`mmap`/`shm`)** — zero kernel data copies after page mapping, imposing manual synchronization (Mutex/Semaphore) onto the developers!",
                explanation: "Pipes/Message Queues handle synchronization internally at the cost of kernel buffer copies."
              },
              {
                id: "qr-os-ipcd-3",
                type: "Technical",
                question: "Difference between **`SIGTERM (15)`** and **`SIGKILL (9)`** in POSIX signal handling?",
                answer: "`SIGTERM` asks cleanly so apps can catch it, flush DB connections/logs, and exit gracefully; `SIGKILL` cannot be caught or ignored — kernel terminates immediately (`OOMKiller` / `kill -9`).",
                explanation: "Always try `SIGTERM` before `SIGKILL` to prevent half-written files or leaked locks."
              }
            ]
          }
        ]
      }
    ]
  },
  coa: {
    newTopics: [
      {
        id: "coa-pipelining-risk-deep",
        title: "4. RISC vs CISC, Control Unit & Hazards Deep Dive",
        summary: "Detailed architectural comparison of RISC/CISC and Hardwired vs Microprogrammed Control.",
        concepts: [
          {
            id: "coa-control-unit-deep",
            title: "Control Unit Design: Hardwired vs Microprogrammed & Pipeline Stalls",
            difficulty: "Intermediate",
            estimatedReadMins: 7,
            definition:
              "The **Control Unit (CU)** orchestrates ALU inputs, register writes, and bus multiplexers at each clock sub-step using either fixed **Hardwired** combinational logic or ROM-stored **Microprogrammed** control words.",
            whyItExists:
              "Separating datapath execution hardware from timed control sequencing enables complex multi-cycle operations or streamlined single-cycle RISC pipelines.",
            howItWorks:
              "- **Hardwired CU**: Opcode + Timing Step Counter + Flags feed directly into fast logic gates (`PLA`) emitting control signals in nanoseconds.\n\n- **Microprogrammed CU**: Each machine instruction indexes a micro-routine inside fast **Control Memory (`CM`)** emitting horizontal (raw wide unencoded bits, zero decoder delay) or vertical (compact encoded bits) control lines.",
            keyDetails: [
              "**Horizontal vs Vertical Microprogramming**: Horizontal gives maximum parallel micro-ops and fastest execution at wider ROM cost; Vertical shrinks Control Memory width using extra decoder hardware."
            ],
            comparisonTable: {
              title: "Horizontal vs Vertical Microinstructions",
              headers: ["Aspect", "Horizontal Microinstruction", "Vertical Microinstruction"],
              rows: [
                ["Control Word Width", "Wide (1 bit per control signal directly)", "Narrow (encoded short fields)"],
                ["Parallelism & Speed", "High parallelism; zero decoding delay", "Lower parallelism; needs decoder delay"],
                ["Control ROM Size", "Larger memory footprint", "Compact memory footprint"]
              ]
            },
            examples: [
              {
                title: "Microinstruction Address Sequencing Flow",
                description: "How `uPC` executes FETCH -> DECODE -> EXECUTE micro-steps.",
                language: "text",
                code: `CM[0x00]: MAR <- PC; ReadMem        (Fetch step 1)
CM[0x01]: MDR -> IR; PC <- PC + 4   (Fetch step 2)
CM[0x02]: Jump to CM[Opcode_Map]    (Dispatch micro-routine!)`,
                output: `Allows patching microcode bugs via BIOS/OS updates without changing CPU silicon!`
              }
            ],
            prosCons: {
              advantages: ["Microcode updates even patch CPU errata in the field post-manufacturing"],
              disadvantages: ["Slower than direct hardwired logic for high-frequency simple RISC instructions"],
              useCases: ["Intel/AMD x86 BIOS microcode patches (`Spectre`), complex mainframe ISAs"]
            },
            quickRevision: [
              {
                id: "qr-coa-cu-1",
                type: "Comparison",
                question: "Compare **Horizontal** vs **Vertical** microprogramming on decoding speed and memory size.",
                answer: "Horizontal uses wide unencoded control words with **zero decoding delay** (faster, huge ROM); Vertical compresses signals into encoded fields (**smaller ROM**, slower decode).",
                explanation: "Horizontal maximizes parallel activation of datapath lines per cycle."
              },
              {
                id: "qr-coa-cu-2",
                type: "Conceptual",
                question: "Why can Intel ship **Microcode Updates** through Windows/Linux BIOS updates to patch CPU bugs after chips are sold, whereas purely Hardwired RISC control cannot?",
                answer: "Because complex x86 control sequences reside inside reloadable SRAM microcode patch tables layered over Control Memory rather than permanently etched logic gates!",
                explanation: "Hardwired circuits require literal silicon respins to modify fixed state transitions."
              },
              {
                id: "qr-coa-cu-3",
                type: "Technical",
                question: "Why does **MIPS / RISC-V** favor a **Hardwired Control Unit** over Microprogramming?",
                answer: "Fixed 32-bit uniform opcodes and single-cycle ALU/Load-Store rules fit cleanly inside compact, ultra-fast combinational hardware decoders achieving 1-cycle pipelined issue!",
                explanation: "Microprogramming overhead is unnecessary when instructions are simple and regular."
              }
            ]
          }
        ]
      }
    ]
  },
  "computer-networks": {
    newTopics: [
      {
        id: "cn-routing-switching-deep",
        title: "5. Switching, Routing Algorithms & Error/Flow Details",
        summary: "Cut-through vs Store-and-Forward L2 switches, VLANs, BGP policies, and HTTP/DNS security.",
        concepts: [
          {
            id: "cn-switching-vlans-stp",
            title: "L2 Switching Modes, VLANs (802.1Q) & Spanning Tree Protocol (STP)",
            difficulty: "Intermediate",
            estimatedReadMins: 7,
            syllabusTags: ["Networking Concepts (10%)"],
            definition:
              "**L2 Switches** learn source MAC addresses dynamically into a CAM table to forward Ethernet frames strictly out target ports. **VLANs (`IEEE 802.1Q`)** segment one physical switch cleanly into multiple isolated Broadcast Domains, while **STP (`IEEE 802.1D`)** breaks redundant L2 loops preventing Broadcast Storms.",
            whyItExists:
              "Physical Ethernet switches broadcast ARP/DHCP across every port; looping two switches for redundancy without STP melts the network instantly in an infinite frame storm because Ethernet frames have NO TTL counter!",
            howItWorks:
              "- **Switch MAC Learning**: Frame arrives at Port 3 from `SrcMAC=AA` -> switch maps `AA -> Port 3` in CAM table. Unknown `DstMAC` floods all other ports (`Unknown Unicast`).\n\n- **Why STP is Mandatory (No L2 TTL!)**: Unlike IP (L3) which drops loops when `TTL == 0`, L2 frames lack a hop limit -> one broadcast circulates forever at gigabit speed until **STP** elects a Root Bridge and puts redundant loop ports into **Blocking** state!\n\n- **VLAN Tagging (`802.1Q`)**: Inserts a **4-byte VLAN ID tag** (`1..4094`) over Trunk ports carrying multiple isolated subnets (`Finance VLAN 10` vs `Guest VLAN 20`) safely across one switch uplink.",
            keyDetails: [
              "**Store-and-Forward vs Cut-Through Switch**: Store-and-Forward verifies the 4-byte `FCS/CRC` checksum before forwarding (drops corrupt frames); Cut-Through forwards the instant the 6-byte Dst MAC arrives (ultra-low microsecond latency, propagates corrupt frames!)."
            ],
            examples: [
              {
                title: "Broadcast Storm Mechanics Without STP",
                description: "Why 2 redundant L2 links without STP crash a campus LAN in <1 second.",
                language: "text",
                code: `Host sends ARP Broadcast -> Switch A floods Port 1 & Port 2 -> Switch B receives both & floods back!
Since Ethernet header has NO TTL field, frames amplify exponentially -> 100% CPU/Link saturation!
-> STP blocks Port 2 logically until Port 1 physically unplugs!`,
                output: `Rapid STP (802.1w) fails over blocked redundant trunks in < 1 second.`
              }
            ],
            prosCons: {
              advantages: ["VLANs isolate broadcasts and enforce L3 firewall boundaries without buying separate physical switches"],
              disadvantages: ["Traditional STP wastes 50% redundant link bandwidth in Blocked state (solved via LACP port-channel aggregation!)"],
              useCases: ["Enterprise campus VLAN isolation, cloud VPC overlays (`VXLAN`), data-center ToR switches"]
            },
            quickRevision: [
              {
                id: "qr-cn-stp-1",
                type: "Conceptual",
                question: "Why do Layer 2 switches require **Spanning Tree Protocol (STP)** on redundant loops whereas Layer 3 routers tolerate circular mesh links naturally?",
                answer: "IP packets (L3) carry an 8-bit **`TTL` (Time To Live)** decremented at every router until dropped (`TTL = 0`), whereas Layer 2 Ethernet frames have **ZERO TTL** so loops amplify broadcasts infinitely!",
                explanation: "STP mathematically prunes redundant physical L2 topologies into a loop-free logical tree."
              },
              {
                id: "qr-cn-stp-2",
                type: "Comparison",
                question: "Contrast **Access Port** vs **Trunk Port (`802.1Q`)** on a managed switch.",
                answer: "**Access Port** carries untagged traffic for **one single VLAN** (plugged into PC/printer); **Trunk Port** multiplexes frames across **multiple VLANs** tagged with 4-byte `802.1Q` IDs (switch-to-switch or switch-to-router!).",
                explanation: "Allows a single fiber trunk to link dozens of isolated enterprise VLANs."
              },
              {
                id: "qr-cn-stp-3",
                type: "Technical",
                question: "What does a Switch do when a frame arrives whose destination MAC is **NOT yet in its CAM table** (`Unknown Unicast`), vs when its CAM table is **poisoned/flooded full**?",
                answer: "It **floods** that frame out every other port in the same VLAN except the incoming port (`Switch behaves temporarily like a Hub — exploited by MAC Flooding attacks unless Port Security caps learned MACs per port!`).",
                explanation: "Enforcing `switchport port-security` defends LANs against passive sniffing."
              }
            ]
          }
        ]
      }
    ]
  }
};
