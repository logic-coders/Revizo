import { CoreCSSubject } from "@/types/core-cs";

export const osSubject: CoreCSSubject = {
  id: "core-cs-os",
  slug: "operating-systems",
  title: "Operating Systems (OS)",
  shortTitle: "Operating Systems",
  icon: "⚙️",
  color: "#10b981",
  gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  tagline: "Kernel architecture, processes, CPU scheduling, synchronization, deadlocks, virtual memory, storage & Shell programming.",
  description:
    "Understand how an Operating System virtualizes CPU, memory, and I/O devices across competing programs safely—plus master POSIX/Bash Shell Programming pipelines.",
  examWeightage: null,
  topics: [
    {
      id: "os-architecture-kernel",
      title: "1. OS Architecture, Kernel & System Calls",
      summary: "OS responsibilities, dual-mode execution (User vs Kernel), monolithic vs microkernel, and syscall transitions.",
      concepts: [
        {
          id: "os-intro-kernel-syscalls",
          title: "OS Functions, Dual-Mode Kernel & System Calls",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          definition:
            "An **Operating System (OS)** is systems software managing computer hardware and providing common abstractions to applications. The **Kernel** is its permanently resident privileged core running in hardware **Kernel Mode (Ring 0)**, accessed strictly by User Mode programs (**Ring 3**) via controlled gates called **System Calls**.",
          whyItExists:
            "If user applications could write directly to disk sectors, network cards, or other processes' RAM, a single buggy browser tab could crash or spy on the entire machine. Dual-mode CPU isolation + syscalls guarantee hardware safety, fairness, and device abstraction.",
          howItWorks:
            "- **CPU Privilege Rings**: User code executes unprivileged instructions in **User Mode (`mode bit = 1`)**; privileged ops (`HLT`, page-table updates, `IN`/`OUT`) fault immediately.\n\n- **System Call Trap Flow**: User program invokes C wrapper (`read()`/`write()`) -> puts syscall number in CPU register (`rax`) -> executes hardware `SYSCALL` / software interrupt trap -> CPU flips to Kernel Mode, switches stack, jumps to Kernel System Call Table handler -> executes hardware I/O safely -> `SYSRET` restores User Mode.\n\n- **Kernel Designs**: **Monolithic Kernel** (Linux: scheduler, VFS, drivers inside single address space -> ultra-fast function calls); **Microkernel** (MINIX/QNX: IPC + minimal scheduling in kernel, drivers in user space -> higher fault isolation, higher IPC overhead); **Hybrid** (Windows NT/macOS XNU).",
          keyDetails: [
            "**5 Core OS Functions**: Process Management, Memory Management, File System Management, I/O Device Management, and Security/Protection.",
            "**Fork & Exec Pattern**: UNIX creates processes via `fork()` (clones PCB/address space with Copy-on-Write) followed by `exec()` (replaces process image cleanly)."
          ],
          diagram: {
            title: "User Mode -> Kernel Mode System Call Transition",
            ascii: `[User App (Ring 3)] -- printf() -> glibc write() -- SYSCALL Trap -->
====================================================================== Mode Switch
[Kernel Space (Ring 0)] sys_write() -> VFS -> Disk Driver -> SYSRET -->`,
            caption: "Traps enforce controlled entry points into privileged hardware instructions."
          },
          comparisonTable: {
            title: "Monolithic Kernel vs Microkernel",
            headers: ["Criterion", "Monolithic Kernel (Linux)", "Microkernel (QNX / L4)"],
            rows: [
              ["Services in Kernel Space", "Scheduler, MMU, VFS, Network, Drivers", "Only minimal IPC, threads, basic MMU"],
              ["Performance", "High (direct in-kernel function calls)", "Lower due to frequent user<->kernel IPC switches"],
              ["Fault Isolation", "Driver crash panics whole kernel", "Driver crash restarts user server cleanly"]
            ]
          },
          examples: [
            {
              title: "POSIX `fork()` & Syscall Return Trace in C",
              description: "`fork()` is called once yet returns twice: PID (>0) to parent, and 0 to child.",
              language: "c",
              code: `#include <stdio.h>
#include <unistd.h>

int main() {
    pid_t pid = fork();
    if (pid == 0) {
        printf("Child process running! PID=%d\\n", getpid());
    } else if (pid > 0) {
        printf("Parent spawned child %d\\n", pid);
    }
    return 0;
}`,
              output: `Both parent and child execute concurrently after fork().`
            }
          ],
          prosCons: {
            advantages: [
              "Hardware memory protection prevents rogue user code from corrupting OS or peer apps",
              "Uniform POSIX/Win32 syscall interface makes binaries hardware-agnostic"
            ],
            disadvantages: [
              "User <-> Kernel mode switches flush CPU pipelines/TLB context slightly (Meltdown mitigation overhead)"
            ],
            useCases: [
              "Linux/Windows servers, embedded RTOS, containerized cloud runtimes (`namespaces`/`cgroups`)"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-kern-1",
              type: "Comparison",
              question: "How does a **System Call** fundamentally differ from calling an ordinary library function like `strlen()` or `Math.max()`?",
              answer: "`strlen()` runs completely inside unprivileged User Mode without traps; a System Call (`read()`, `fork()`, `mmap()`) triggers a CPU hardware trap switching into Kernel Mode (Ring 0) so the OS can safely access protected resources.",
              explanation:
                "Note that `printf()` runs in User Mode for formatting buffer text, then internally invokes the `write()` system call only when flushing to the kernel stdout descriptor."
            }
          ]
        }
      ]
    },
    {
      id: "os-process-cpu",
      title: "2. Processes, Threads, IPC & CPU Scheduling",
      summary: "Process states, PCB, context switching, threads, IPC mechanisms, and CPU scheduling algorithms.",
      concepts: [
        {
          id: "os-process-pcb-context",
          title: "Process States, PCB & Context Switching",
          difficulty: "Beginner",
          estimatedReadMins: 7,
          definition:
            "A **Process** is an active program in execution owning an isolated virtual address space (`Text`, `Data`, `Heap`, `Stack`), open files, and execution state. The OS tracks every process via its **Process Control Block (PCB)** and shares CPUs across processes via **Context Switching**.",
          whyItExists:
            "A disk executable is passive bytes; running multiple isolated instances of `gcc` or `chrome` simultaneously requires separate memory spaces and state bookkeeping so pausing one process lets another resume seamlessly.",
          howItWorks:
            "- **Process Address Layout**: `Text` (compiled code, read-only), `Data/BSS` (globals/statics), `Heap` (grows upward via `malloc`/`new`), `Stack` (local vars/return frames growing downward).\n\n- **5/7-State Lifecycle**: `New -> Ready -> Running -> Terminated` (plus `Waiting/Blocked` for slow disk/network I/O, and `Suspended Ready/Blocked` when swapped out to disk).\n\n- **PCB Fields**: PID, Process State, Program Counter (`PC`), CPU Registers, Memory Page Table base (`CR3`), open file descriptors, scheduling priority.\n\n- **Context Switch Cost**: Saves current `Regs + PC` into old PCB, updates page table register (causing TLB cache misses), loads new PCB state — pure **overhead** doing zero useful app computation.",
          keyDetails: [
            "**Zombie vs Orphan Process**: A **Zombie** (`Z`) has terminated yet remains in the process table until its parent reads its exit status via `wait()`/`waitpid()`. An **Orphan** has a living child whose parent died first (re-parented cleanly to `PID 1 / init`)."
          ],
          diagram: {
            title: "7-State Process Lifecycle Diagram",
            ascii: `[New] -> [Ready] <==== dispatch / quantum expire ====> [Running] -> [Terminated]
            ^                                              |
            | I/O Complete                          I/O / Event Wait
            +--------- [Waiting / Blocked] <---------------+`,
            caption: "Processes blocked on I/O leave the Ready queue so other tasks keep CPU busy."
          },
          examples: [
            {
              title: "Memory Segments Output Check in C",
              description: "Visualizing stack vs heap vs static memory regions cleanly.",
              language: "c",
              code: `int global_init = 10;       // Stored in Data Segment
int global_uninit;          // Stored in BSS Segment (zero-initialized)

void demo() {
    int local_var = 5;      // Stack (auto-freed on return)
    int *dyn = malloc(16);  // Heap (persists until free(dyn))
    free(dyn);
}`,
              output: `Four distinct process segments isolate lifetimes safely.`
            }
          ],
          prosCons: {
            advantages: [
              "Strict process memory isolation crashes one app cleanly without crashing peers"
            ],
            disadvantages: [
              "Context switching processes flushes TLB caches (~microseconds overhead) and process creation (`fork`) is heavier than threads"
            ],
            useCases: [
              "Browser multi-tab sandboxing, Nginx worker processes, OS service isolation"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-pcb-1",
              type: "Conceptual",
              question: "Can thousands of **Zombie processes** degrade a Linux server even though they consume ZERO CPU and almost zero RAM?",
              answer: "Yes! Every Zombie still occupies a slot in the finite OS process table and holds a PID; accumulating zombies exhausts available PIDs (`fork: Resource temporarily unavailable`), blocking new commands or logins.",
              explanation:
                "Prevent zombies cleanly by having parent processes call `waitpid()` (or handle `SIGCHLD`), or re-parenting cleanly to PID 1 which automatically reaps orphans."
            }
          ]
        },
        {
          id: "os-threads-ipc",
          title: "Threads, Multithreading Models & Inter-Process Communication (IPC)",
          difficulty: "Intermediate",
          estimatedReadMins: 7,
          definition:
            "A **Thread** is the smallest unit of CPU execution inside a process; peer threads **share** code, heap, globals, and open files while keeping private **Registers**, **Program Counter**, and **Stack**. **IPC** provides explicit kernel-mediated channels so isolated processes can exchange data cleanly.",
          whyItExists:
            "Creating separate OS processes per web request wastes memory cloning page tables and slows inter-worker sharing. Threads share heap memory instantaneously; when isolation across distinct processes *is* wanted (microservices/pipelines), IPC bridges process walls safely.",
          howItWorks:
            "- **Shared vs Private in Threads**: **Shared**: Text, Data/Globals, Heap, Open Files (`FD` table). **Private**: Thread ID, CPU Registers, Program Counter (`PC`), Call Stack (`errno`).\n\n- **Thread Mapping Models**: **Many-to-One** (User threads: fast switch, 1 blocking syscall freezes whole process!), **One-to-One** (Linux NPTL/Java platform threads: true multi-core parallelism), **Many-to-Many** (Go goroutines / Java Virtual Threads M:N).\n\n- **Core IPC Mechanisms**: **Anonymous/Named Pipes** (unidirectional byte streams `ls | grep`), **Message Queues** (structured asynchronous msgs), **Shared Memory (`shm_open`/`mmap`)** (fastest — zero kernel copy after setup, needs mutex sync!), **Sockets** (cross-machine network IPC), **Signals** (`SIGKILL`/`SIGTERM`).",
          keyDetails: [
            "**Fastest IPC**: **Shared Memory** is fastest after creation because producer writes go straight to shared physical RAM pages mapped into both processes without copying bytes into and out of kernel buffers like Pipes/Message Queues!"
          ],
          comparisonTable: {
            title: "Threads vs Processes & IPC Mechanisms",
            headers: ["Mechanism", "Speed / Copies", "Synchronization Required?", "Scope"],
            rows: [
              ["Threads (Same Process)", "Instant (Shared Heap)", "Yes (Mutex/Atomic)", "Multi-core within 1 process"],
              ["Shared Memory (`mmap`)", "Fastest IPC (Zero kernel copies)", "Yes (Named Semaphore/Mutex)", "Same machine processes"],
              ["Pipes / FIFO / Sockets", "Moderate (Kernel buffer copy)", "Built-in kernel buffering", "Same host (Pipes) or Network (Sockets)"]
            ]
          },
          examples: [
            {
              title: "POSIX Pipe IPC Parent-to-Child Communication (C)",
              description: "pipe(fd) opens fd[0] for reading and fd[1] for writing.",
              language: "c",
              code: `int fd[2];
pipe(fd); // fd[0]=read end, fd[1]=write end
if (fork() == 0) {
    close(fd[1]); // child closes unused write end
    char buf[32];
    int n = read(fd[0], buf, sizeof(buf) - 1);
    buf[n] = '\\0';
} else {
    close(fd[0]);
    write(fd[1], "ping", 4);
    close(fd[1]);
}`,
              output: `Child receives 'ping' atomically through kernel pipe buffer.`
            }
          ],
          prosCons: {
            advantages: [
              "Threads make context switching ~10x faster than processes (same page table / TLB kept warm!)",
              "Shared memory IPC reaches memory-bus bandwidth without kernel-space copies"
            ],
            disadvantages: [
              "One unguarded race/segfault in a single thread brings down the entire host process",
              "Shared memory requires manual lock coordination"
            ],
            useCases: [
              "Multi-threaded servers, database shared-memory pools (`Postgres`), shell pipelines"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-ipc-1",
              type: "Conceptual",
              question: "Why does switching between two threads of the **same process** cost significantly less CPU time than switching between threads of **two different processes**?",
              answer: "Same-process threads share the exact same Virtual Memory Page Table (`CR3`), preserving CPU TLB entries and L1/L2 caches cleanly without invalidating address translations.",
              explanation:
                "Switching across different processes forces a page-table base swap, causing cold TLB misses on immediate memory accesses."
            }
          ]
        },
        {
          id: "os-cpu-scheduling",
          title: "CPU Scheduling Algorithms & Metrics",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "**CPU Scheduling** decides which Ready-queue process receives a CPU core next. Schedulers can be **Non-Preemptive** (runs until yield/I/O/exit) or **Preemptive** (interrupts running task on timer tick or higher-priority arrival) to balance throughput, latency, and fairness.",
          whyItExists:
            "Without smart scheduling, one long CPU batch task blocks interactive UI clicks for minutes (Convoy Effect), or high-priority background tasks starve low-priority ones indefinitely.",
          howItWorks:
            "- **Key Formulas**:\n  - `Turnaround Time (TAT) = Completion Time (CT) - Arrival Time (AT)`\n  - `Waiting Time (WT) = Turnaround Time - Burst Time (BT)`\n  - `Response Time = First CPU Dispatch - Arrival Time`\n\n- **Core Algorithms**:\n  - **FCFS (Non-Preemptive)**: Runs strictly in arrival FIFO order. Simple, zero starvation, **Convoy Effect** if long batch precedes short tasks.\n  - **SJF / SRTF (Shortest Job / Remaining Time First)**: Minimizes **provably minimum average Waiting Time**; risks **starvation** for huge batch jobs.\n  - **Round Robin (RR)**: Preemptive fixed **Time Quantum ($q$)**; guarantees bounded Response Time ($\\le (N-1)q$) for interactive systems. Small $q$ = frequent context-switch overhead; huge $q$ degrades to FCFS.\n  - **Multi-Level Feedback Queue (MLFQ)**: Starts tasks in high-priority short-quantum queues and demotes CPU-bound hogs gradually while applying **Aging** (promoting starving waits upward)!",
          keyDetails: [
            "**Aging Solution**: Gradually increments priority of long-waiting Ready processes (`priority += waitTime / threshold`), eliminating Priority Scheduling starvation cleanly.",
            "**Linux CFS (Completely Fair Scheduler) / EEVDF**: Uses a Red-Black Tree keyed by virtual runtime (`vruntime`) so the task with least accumulated CPU time always runs next."
          ],
          comparisonTable: {
            title: "CPU Scheduling Algorithms Comparison",
            headers: ["Algorithm", "Preemptive?", "Optimal Metric", "Starvation Risk?"],
            rows: [
              ["FCFS", "No", "Simple implementation", "No (suffers Convoy Effect)"],
              ["SJF / SRTF", "SJF No / SRTF Yes", "Minimum Average Waiting Time", "Yes (long jobs starve)"],
              ["Priority Scheduling", "Optional", "Real-time / SLA prioritization", "Yes (mitigated via Aging)"],
              ["Round Robin (RR)", "Yes (Quantum q)", "Bounded interactive Response Time", "No"]
            ]
          },
          examples: [
            {
              title: "Round Robin (q = 2) Worked Calculation Trace",
              description: "Step-by-step Gantt trace for P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=1).",
              language: "text",
              code: `Ready Queue trace (q=2):
0..2 : P1 runs 2 (rem=3). Meanwhile P2(AT=1), P3(AT=2) arrive -> Q: [P2, P3, P1]
2..4 : P2 runs 2 (rem=1) -> Q: [P3, P1, P2]
4..5 : P3 runs 1 (DONE CT=5) -> Q: [P1, P2]
5..7 : P1 runs 2 (rem=1) -> Q: [P2, P1]
7..8 : P2 runs 1 (DONE CT=8)
8..9 : P1 runs 1 (DONE CT=9)
Average TAT = ((9-0) + (8-1) + (5-2)) / 3 = (9 + 7 + 3)/3 = 6.33`,
              output: `Trace proves how arrival timing merges before P1 re-queues at t=2.`
            }
          ],
          prosCons: {
            advantages: [
              "Preemptive RR & MLFQ keep interactive UIs responsive even under heavy batch compute",
              "SRTF achieves mathematically minimal average waiting time"
            ],
            disadvantages: [
              "True SRTF is unrealizable directly in OS because future CPU burst lengths are unknown (estimated via exponential averaging!)"
            ],
            useCases: [
              "Linux EEVDF/CFS desktop/server workloads, RTOS fixed-priority Rate Monotonic scheduling"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-sched-1",
              type: "Scenario",
              question: "In **Priority Scheduling**, if low-priority telemetry jobs never get CPU during peak traffic, how does an OS prevent permanent **starvation**?",
              answer: "By implementing **Aging** — periodically boosting the priority of Ready-queue processes the longer they stay unscheduled.",
              explanation:
                "Even the lowest-priority batch job eventually crosses the priority threshold above incoming steady medium-priority work and runs cleanly."
            }
          ]
        }
      ]
    },
    {
      id: "os-sync-deadlocks",
      title: "3. Process Synchronization & Deadlocks",
      summary: "Critical section rules, race conditions, mutexes vs semaphores, Coffman deadlock conditions, and Banker's Algorithm.",
      concepts: [
        {
          id: "os-sync-mutex-semaphore",
          title: "Critical Section, Mutexes, Semaphores & Classic Sync Problems",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "A **Critical Section** is a code segment accessing shared mutable state where concurrent interleaving causes a **Race Condition**. A **Mutex** is a binary ownership lock ensuring only the locking thread unlocks it; a **Semaphore** is an atomic integer counter (`wait()/P()` decrements, `signal()/V()` increments) supporting signaling and bounded resource counting.",
          whyItExists:
            "On multi-core CPUs, non-atomic read-modify-write ops (`balance -= 100`) interleave across cores and silently drop updates or corrupt bank ledgers.",
          howItWorks:
            "- **3 Critical Section Requirements**: (1) **Mutual Exclusion** (at most one thread inside), (2) **Progress** (if empty, waiting threads aren't blocked by outsiders), (3) **Bounded Waiting** (no infinite starvation).\n\n- **Binary Semaphore vs Mutex**: A **Mutex has strict Ownership** (Thread A locks -> ONLY Thread A unlocks, enabling Priority Inheritance against Priority Inversion); a **Semaphore has zero ownership** (Producer can `signal(full)` while Consumer waits via `wait(full)`!).\n\n- **Monitors**: High-level OOP construct wrapping shared data + implicit lock + Condition Variables (`wait()`/`notify()`) inside one class.",
          keyDetails: [
            "**Spinlock vs Mutex**: A **Spinlock** busy-waits in a CPU loop (`while (TAS(&lock))`) — fast for tiny nanosecond kernel locks on multi-core CPUs (no sleep/context switch!), disastrous on single-core or long waits.",
            "**Classic Bounded-Buffer Order Pitfall**: Always run `wait(empty)` *BEFORE* `wait(mutex)` in Producer! Acquiring `mutex` first when buffer is full causes instant deadlock!"
          ],
          comparisonTable: {
            title: "Mutex vs Counting Semaphore vs Spinlock",
            headers: ["Primitive", "Ownership?", "Waiting Behavior", "Best Use Case"],
            rows: [
              ["Mutex", "Yes (Locking thread must unlock)", "Sleeps / parks OS thread cleanly", "Protecting shared objects & long critical sections"],
              ["Counting Semaphore", "No (Any thread may `post()`)", "Sleeps when count == 0", "Resource pooling (N DB slots) & cross-thread signaling"],
              ["Spinlock", "Usually Yes (atomic flag)", "Busy-waits burning 100% CPU", "Microsecond kernel interrupt handlers on multi-core"]
            ]
          },
          examples: [
            {
              title: "Producer-Consumer Semaphore Order (Deadlock-Free)",
              description: "Acquire slot permission (`empty`/`full`) BEFORE acquiring exclusive `mutex`.",
              language: "c",
              code: `// Semaphore init: mutex = 1, empty = BUFFER_SIZE, full = 0
void producer(Item item) {
    wait(&empty);    // 1. Wait for free buffer slot FIRST!
    wait(&mutex);    // 2. Lock buffer exclusively
    insertItem(item);
    signal(&mutex);
    signal(&full);   // 3. Notify waiting consumer
}`,
              output: `Zero deadlock even when buffer fills or drains completely.`
            }
          ],
          prosCons: {
            advantages: [
              "Hardware CAS/atomic instructions + OS futex sleep queues protect invariants with low overhead"
            ],
            disadvantages: [
              "Misordered semaphore waits or forgotten unlocks cause deadlocks or Priority Inversion bugs"
            ],
            useCases: [
              "Producer-Consumer pipelines, Readers-Writers DB locks, thread-safe connection pools"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-sync-1",
              type: "Scenario",
              question: "Why did NASA's Mars Pathfinder reboot repeatedly due to **Priority Inversion**, and why can a **Mutex** fix it when a Binary Semaphore cannot?",
              answer: "Low-priority task held lock while preempted by medium-priority tasks, starving the high-priority bus task waiting on that lock. A Mutex tracks **lock ownership** so the OS can temporarily apply **Priority Inheritance** (boosting the low-priority owner to high until unlock), whereas an unowned Semaphore doesn't know *who* to boost!",
              explanation:
                "Ownership enables the scheduler to inherit priority onto the exact blocking holder automatically."
            }
          ]
        },
        {
          id: "os-deadlocks",
          title: "Deadlocks: Coffman Conditions, Prevention, Banker's Algorithm & Recovery",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "A **Deadlock** is a permanent standstill where a set of processes each holds a resource while blocking forever waiting for a resource held by another process in the same cyclic chain.",
          whyItExists:
            "Concurrent threads acquiring multiple locks (`Account A` & `Account B`, or Printer & Tape Drive) in opposite orders freeze permanently without throwing errors unless prevented, avoided, or broken systematically.",
          howItWorks:
            "- **4 Necessary Coffman Conditions (ALL 4 must hold simultaneously for deadlock)**:\n  1. **Mutual Exclusion** (non-shareable resource)\n  2. **Hold and Wait** (holds >= 1 resource while requesting another)\n  3. **No Preemption** (OS cannot forcibly strip a held lock)\n  4. **Circular Wait** ($P_0 \\to P_1 \\to \\dots \\to P_0$)\n\n- **Deadlock Handling Strategies**:\n  - **Prevention**: Break any 1 Coffman condition statically — most practically **Lock Ordering** (break Circular Wait by forcing everyone to lock `min(id)` before `max(id)`!).\n  - **Avoidance (Banker's Algorithm)**: Before granting a resource request, simulate pretending to grant it and verify a **Safe Sequence** exists where all processes can still finish within `Available + Allocation <= Need`. Runs in $O(m \\cdot n^2)$.\n  - **Detection & Recovery**: Inspect **Resource Allocation Graph** (cycle = deadlock for single-instance resources!) or terminate/roll back victim process (`PostgreSQL` deadlock detector).",
          keyDetails: [
            "**Single vs Multi-Instance Cycle Rule**: A cycle in a Resource Allocation Graph guarantees deadlock ONLY if every resource type has **1 instance**. With multiple instances, a cycle is *necessary* yet *not sufficient* (Banker's / matrix reduction needed).",
            "**Livelock Distinction**: Unlike deadlocked sleeping threads, **livelocked** threads burn 100% CPU endlessly retrying & yielding politely without forward progress."
          ],
          examples: [
            {
              title: "Deadlock-Free Bank Transfer via Global Resource Ordering (Java)",
              description: "Breaks Circular Wait statically without needing Banker's runtime overhead.",
              language: "java",
              code: `void transfer(Account from, Account to, double amt) {
    Account first = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.debit(amt);
            to.credit(amt);
        }
    }
}`,
              output: `Always acquires lower Account ID first -> impossible to form a circular cycle.`
            }
          ],
          prosCons: {
            advantages: [
              "Global lock ordering guarantees zero deadlock at O(1) runtime cost",
              "Banker's algorithm prevents unsafe allocations dynamically"
            ],
            disadvantages: [
              "Banker's requires processes to declare fixed `Max Need` upfront (unrealistic for general interactive OS apps, so Linux/Windows use the Ostrich Algorithm + DB detectors instead)"
            ],
            useCases: [
              "RDBMS transaction lock-wait graphs (`InnoDB`/`Postgres`), distributed lock ordering, embedded resource allocators"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-dl-1",
              type: "Technical",
              question: "Suppose a system has 3 identical processes, each requiring at most **4** instances of resource $R$. What is the **minimum** number of instances of $R$ that guarantees the system is **deadlock-free**?",
              answer: "10 instances.",
              explanation:
                "Worst-case pre-deadlock state gives every process `max - 1 = 3` resources (`3 × 3 = 9`), leaving 0 free. Adding just 1 more resource (`9 + 1 = 10`) guarantees at least one process finishes and releases all 4 back cleanly!"
            }
          ]
        }
      ]
    },
    {
      id: "os-memory-virtual",
      title: "4. Memory Management & Virtual Memory",
      summary: "Fragmentation, Paging, TLB, Segmentation, Demand Paging, Page Faults, and Page Replacement.",
      concepts: [
        {
          id: "os-paging-segmentation-tlb",
          title: "Paging, TLB & Segmentation",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "**Paging** divides a process's logical address space into fixed-size **Pages** mapped to arbitrary non-contiguous physical RAM **Frames**, eliminating external fragmentation. The **Translation Lookaside Buffer (TLB)** is a tiny ultra-fast CPU hardware associative cache storing recent `Page -> Frame` translations. **Segmentation** partitions memory logically (`Code`, `Stack`, `Heap`) into variable-sized bounds.",
          whyItExists:
            "Contiguous allocation leaves useless scattered gaps (**External Fragmentation**) between processes. Paging allows any scattered physical 4 KB frames to back contiguous virtual arrays safely.",
          howItWorks:
            "- **Virtual Address Split (`4 KB = 2^12` Page Size on 32-bit)**: Top `20` bits = Page Number `p`; Bottom `12` bits = Page Offset `d` (unchanged in physical address!).\n\n- **MMU Translation Flow with TLB**: CPU emits `(p, d)` -> Check TLB in parallel (1 cycle!). On **TLB Hit**: read RAM in **1 memory access**. On **TLB Miss**: read Page Table in RAM (multi-level radix walk: x64 uses 4-level/5-level paging so huge empty spaces don't waste GBs of page tables!) -> load entry into TLB -> read target RAM.\n\n- **Effective Access Time Formula**: $$\\text{EAT} = h \\cdot (t_{\\text{tlb}} + t_{\\text{mem}}) + (1 - h) \\cdot (t_{\\text{tlb}} + 2 \\cdot t_{\\text{mem}})$$ (for single-level page table).",
          keyDetails: [
            "**Internal vs External Fragmentation**: Paging has **ZERO External Fragmentation** (every frame fits any page), only tiny **Internal Fragmentation** inside the last partially filled page (avg `PageSize / 2`). Contiguous partitioning & pure Segmentation suffer External Fragmentation.",
            "**Multi-Level Page Tables**: Why doesn't a 64-bit OS allocate a flat $2^{52}$-entry page table per process? Because it would consume petabytes of RAM! 4-level hierarchical paging (`PML4 -> PDPT -> PD -> PT`) allocates tables *only* for actively mapped virtual regions."
          ],
          diagram: {
            title: "MMU Translation with Hardware TLB",
            ascii: `CPU Virtual Addr: [ Page # (p) | Offset (d) ]
                        │              │
                        ▼              │
                 ┌──────────────┐      │
                 │  TLB Cache   │      │
                 └──────┬───────┘      │
            Hit?        │ Miss         │
             │          ▼              │
             │   [Page Table in RAM]   │
             │          │              │
             └────► Frame # (f) ◄──────┘
                        ▼
           Physical Addr: [ Frame # (f) | Offset (d) ]`,
            caption: "Over 99% TLB hit rates prevent doubling RAM latency."
          },
          comparisonTable: {
            title: "Paging vs Segmentation",
            headers: ["Aspect", "Paging", "Segmentation"],
            rows: [
              ["Block Size", "Fixed (e.g., 4 KB, 2 MB HugePages)", "Variable (matches logical module size)"],
              ["Programmer Visibility", "Transparent to programmer", "Logical Code/Stack/Data boundaries"],
              ["Fragmentation", "Small Internal; ZERO External", "External Fragmentation; Compaction needed"]
            ]
          },
          examples: [
            {
              title: "TLB Effective Memory Access Time Calculation",
              description: "98% TLB hit rate, 1ns TLB lookup, 100ns RAM access, 1-level page table.",
              language: "text",
              code: `TLB Hit  (0.98): 1ns (TLB) + 100ns (Data RAM)                 = 101ns
TLB Miss (0.02): 1ns (TLB) + 100ns (Page Table) + 100ns (Data) = 201ns
EAT = 0.98 * 101 + 0.02 * 201 = 103 ns (only 3% overhead over raw RAM!)`,
              output: `103 ns average vs 200 ns without TLB caching.`
            }
          ],
          prosCons: {
            advantages: [
              "Zero external fragmentation and clean per-page protection bits (`R/W/X`)",
              "Copy-on-Write (`fork()`) shares frames cleanly until mutation"
            ],
            disadvantages: [
              "Large workloads exceeding TLB reach incur multi-level page-walk penalties (mitigated by 2MB HugePages)"
            ],
            useCases: [
              "Every modern general-purpose OS MMU (Linux x86-64/ARM64, Windows, JVM HugePages)"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-pag-1",
              type: "Technical",
              question: "A 32-bit system uses **4 KB pages** ($4096$ bytes) and each page table entry takes **4 bytes**. How many bits form the Page Offset, and how large is a full single-level page table per process?",
              answer: "12 offset bits; 4 MB per process.",
              explanation:
                "$4096 = 2^{12}$ -> 12 offset bits. Remaining $32 - 12 = 20$ bits give $2^{20} = 1\\text{M}$ entries $\\times 4\\text{ bytes} = 4\\text{ MB}$."
            }
          ]
        },
        {
          id: "os-virtual-memory-replacement",
          title: "Virtual Memory, Demand Paging & Page Replacement Algorithms",
          difficulty: "Advanced",
          estimatedReadMins: 8,
          syllabusTags: ["Core CS Foundation"],
          definition:
            "**Virtual Memory** creates the illusion of a huge unified memory space larger than physical RAM by keeping only actively used pages in RAM frames while storing inactive pages on backing disk swap (**Demand Paging**). When RAM frames fill up, **Page Replacement Algorithms** select which victim page to evict.",
          whyItExists:
            "Programs exhibit strong **Locality of Reference** (Temporal & Spatial): typically < 20% of code executes 80% of the time. Virtual memory lets ten 4 GB apps share a 16 GB machine safely while enforcing memory isolation.",
          howItWorks:
            "- **Page Fault Handling Steps**: Valid/Invalid bit in Page Table = `0` triggers CPU Page Fault Trap -> OS checks legal VMA bounds (`Segfault` if invalid!) -> locates free frame (or evicts dirty victim to disk if `Modified/Dirty bit = 1`) -> schedules async disk read -> updates Page Table + restarts faulted instruction!\n\n- **4 Page Replacement Algorithms**:\n  - **Optimal (Belady's MIN)**: Evicts page unused longest in the future — theoretical lowest fault bound (unimplementable online).\n  - **FIFO**: Evicts oldest loaded page — suffers **Belady's Anomaly** (adding *more* RAM frames can paradoxically *increase* page faults!).\n  - **LRU (Least Recently Used)**: Evicts page unused longest in the past (approximates locality without Belady's anomaly).\n  - **Clock (Second-Chance)**: Hardware uses a single `Reference bit (R)` in circular frame sweep — clears `R=1->0` and skips once, evicting first `R=0` frame cleanly in $O(1)$ hardware overhead!\n\n- **Thrashing**: When sum of process **Working Sets** exceeds physical RAM, processes spend > 90% of time swapping pages endlessly instead of executing instructions; fixed by **Working-Set Model** or **Page-Fault Frequency (PFF)** suspending processes.",
          keyDetails: [
            "**Stack Algorithms (No Belady's Anomaly)**: Optimal and LRU maintain inclusion property -> strictly non-increasing faults as frames grow; FIFO & Random lack it.",
            "**Effective Access Time with Page Fault Rate $p$**: Keep $p < 10^{-6}$! Since disk/NVMe swap takes ~milliseconds ($10^6\\times$ slower than RAM's ~100ns), even `p = 0.001` makes the system crawl!"
          ],
          examples: [
            {
              title: "FIFO vs LRU Page Fault Trace (`3 Frames`: `7, 0, 1, 2, 0, 3, 0, 4`)",
              description: "Comparing eviction choices on the classic OS exam trace.",
              language: "text",
              code: `Ref:  7   0   1   2   0   3   0   4
FIFO: 7   0   1  [2] (0) [3]  0  [4]   -> Faults: 7 (evicts oldest loaded!)
LRU : 7   0   1  [2] (0) [3]  0  [4]   -> 0 becomes MRU at step 5, saving fault if 1/7 differs later
Bellady Anomaly Ref: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] -> 3 frames = 9 FIFO faults, 4 frames = 10 FIFO faults!`,
              output: `LRU preserves recently hit pages via recency update cleanly.`
            }
          ],
          prosCons: {
            advantages: [
              "Enables running apps larger than physical RAM and eliminates manual memory overlays",
              "Clock algorithm approximates LRU cheaply with 1 reference bit per PTE"
            ],
            disadvantages: [
              "Overcommitting working sets triggers catastrophic Thrashing collapse"
            ],
            useCases: [
              "Linux `kswapd` two-list Clock/LRU reclamation, memory-mapped database files (`mmap`)"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-vm-1",
              type: "Conceptual",
              question: "What is **Thrashing**, and what paradoxical mistake makes an administrator worsen thrashing in CPU-scheduling-based systems?",
              answer: "Thrashing occurs when active working sets exceed physical RAM so the system swaps pages continuously (`CPU utilization drops near 0%` while disk hits 100%). The OS/admin sees idle CPU and foolishly spawns *more* concurrent processes (increasing multiprogramming degree), adding even more memory demand and crashing throughput to zero!",
              explanation:
                "Fix thrashing by *lowering* active multiprogramming (suspending processes) via Working-Set or Page-Fault Frequency monitoring, or adding RAM."
            }
          ]
        }
      ]
    },
    {
      id: "os-storage-shell",
      title: "5. File Systems, Disk I/O & Shell Programming (5%)",
      summary: "Inodes, Journaling, Disk Scheduling (SCAN/C-SCAN), I/O architecture, and Bash/Shell scripting.",
      concepts: [
        {
          id: "os-filesystems-disk-io",
          title: "File Systems (Inodes/Journaling), Disk Scheduling & I/O Management",
          difficulty: "Intermediate",
          estimatedReadMins: 8,
          definition:
            "A **File System** organizes persistent storage blocks into named hierarchical directories and metadata descriptors (**Inodes** in UNIX, **FAT** tables). **Disk Scheduling** (`FCFS`, `SSTF`, `SCAN`, `C-SCAN`) orders pending platter head seeks to minimize mechanical latency, while **Journaling** (`ext4`, `NTFS`) uses Write-Ahead Logging to survive power loss.",
          whyItExists:
            "Deleting a file or updating a directory touches multiple disk blocks (inode bitmap + directory entry + data block). Crashing halfway corrupts filesystem metadata unless atomic Journaling and organized block pointers (`inodes`) guard updates.",
          howItWorks:
            "- **UNIX Inode Architecture**: Directories store strictly `(filename -> inode #)`. Each Inode holds owner, permissions, timestamps, size, link count, **12 Direct pointers**, **Single Indirect** (`1024` block ptrs), **Double Indirect** (`1024^2`), and **Triple Indirect** (`1024^3`) — fast $O(1)$ access for tiny configs yet scaling smoothly to multi-TB files!\n\n- **Hard Link vs Soft (Symbolic) Link**: A **Hard Link** points another name directly to the same `inode #` (increments link count; file survives deleting original name!); a **Symbolic Link** is a small special file containing a path string (breaks -> dangling link if target deleted; works across mounted partitions).\n\n- **Disk Arm Scheduling**: **SSTF** picks nearest cylinder (fast, risks edge starvation); **SCAN (Elevator)** sweeps 0 -> Max -> 0 cleanly; **C-SCAN** serves only in one direction (e.g., 0 -> Max, jumps back without servicing on return) giving **uniform wait times** across inner and outer tracks!",
          keyDetails: [
            "**Buffered vs Direct I/O**: OS Page Cache buffers file writes in RAM cleanly (`fsync()` forces physical disk flush for databases!).",
            "**SSD Wear-Leveling Note**: Modern NVMe SSDs have zero moving heads (`NOOP`/`mq-deadline` schedulers bypass arm-seek reordering!)."
          ],
          comparisonTable: {
            title: "Hard Link vs Symbolic (Soft) Link",
            headers: ["Feature", "Hard Link (`ln a b`)", "Symbolic Link (`ln -s a b`)"],
            rows: [
              ["Points To", "Identical Inode Number & Data Blocks", "Pathname string pointing to original path"],
              ["Delete Original `a`", "`b` keeps data intact seamlessly", "`b` becomes broken/dangling symlink"],
              ["Cross-Filesystem / Directories?", "No (same partition; files only)", "Yes (spans partitions & folders freely)"]
            ]
          },
          examples: [
            {
              title: "Disk Scheduling Seek Distance Worked Comparison (Head at 50, Queue `[82, 170, 43, 140, 24, 16, 190]`, Max 199)",
              description: "Comparing SCAN (going UP first) vs SSTF seek distances.",
              language: "text",
              code: `SCAN (moving up toward 199): 50 -> 82 -> 140 -> 170 -> 190 -> 199 -> 43 -> 24 -> 16
Total head movement = (199 - 50) + (199 - 16) = 149 + 183 = 332 cylinders.
C-SCAN (up 50 -> 199 -> jump 0 -> 43): (199 - 50) + 199 + 43 = 391 (includes jump, uniform response!).`,
              output: `Always verify whether disk edge (0 or Max) is touched in SCAN/C-SCAN vs LOOK/C-LOOK!`
            }
          ],
          prosCons: {
            advantages: [
              "Inode indirection optimizes small files cleanly without wasting FAT space",
              "Journaling avoids slow full-disk `fsck` checks on reboot after crashes"
            ],
            disadvantages: [
              "Metadata journaling protects structure cleanly yet requires `data=journal` or `fsync` to protect payload bytes"
            ],
            useCases: [
              "Linux `ext4`/`XFS`, enterprise SAN/HDD arrays (SCAN/C-SCAN), NVMe multiqueue I/O"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-fs-1",
              type: "Scenario",
              question: "A 4 TB filesystem still shows `30% Free Disk Space` in `df -h`, yet creating a tiny 1-byte file fails with `No space left on device`. How can a filesystem run out of space with free gigabytes remaining?",
              answer: "Inode exhaustion (`df -i` at 100%)!",
              explanation:
                "Creating millions of tiny empty log/cache files consumes every pre-allocated Inode slot in the filesystem table before filling data blocks."
            }
          ]
        },
        {
          id: "os-shell-programming",
          title: "Shell Programming: Pipes, Redirection, Exit Codes & grep/sed/awk (Exam: 5%)",
          difficulty: "Beginner",
          estimatedReadMins: 8,
          syllabusTags: ["Shell Programming (5% · 5 Marks)"],
          definition:
            "**Shell Programming** automates OS tasks cleanly inside a command interpreter (`bash` / POSIX `sh`) by composing small specialized utilities using **standard streams (`stdin=0`, `stdout=1`, `stderr=2`)**, **pipes (`|`)**, **redirection (`>`, `2>&1`)**, **exit statuses (`$?`)**, and text processors (`grep`, `sed`, `awk`).",
          whyItExists:
            "Every deployment script, log triage command, Docker entrypoint, and cron backup automates system maintenance in seconds without compiling custom Java or C binaries.",
          howItWorks:
            "- **File Descriptors & Redirection Order**: `cmd > out.txt 2>&1` redirects `stdout(1)` to `out.txt` first, then binds `stderr(2)` to `1`'s destination (**order matters**: reversing `2>&1 > out.txt` sends `stderr` to old terminal before `stdout` moves!).\n\n- **Exit Status (`$?`) & Short-Circuit**: `0` means **Success**, `1..255` means **Failure**. `cmd1 && cmd2` runs `cmd2` ONLY if `cmd1` exited `0`; `cmd1 || cmd2` runs `cmd2` ONLY if `cmd1` failed!\n\n- **Safe Script Header (`set -euo pipefail`)**: `-e` aborts on command failure, `-u` errors on undefined variables (`$TYPO`), `-o pipefail` catches failures inside upstream pipe stages (`false | true` normally masks failure!).\n\n- **Core Text Triad**: **`grep`** filters lines by regex; **`sed`** edits text streams (`s/old/new/g`); **`awk`** parses structured whitespace/CSV columns cleanly (`$1, $NF`, `BEGIN`/`END` aggregations).",
          keyDetails: [
            "**Single vs Double Quotes in Bash**: `'...'` preserves every character literally (`'$USER'` stays `$USER`); `\"...\"` expands variables and command substitutions (`\"$USER\"` / `\"$(date)\"`). Always quote variables `\"$file\"` to survive filenames containing spaces!",
            "**`[ ... ]` Integer vs String Operators**: Use `-eq`, `-lt`, `-gt` for **numbers** and `=`, `!=` for **strings** (`[ \"$a\" -gt 5 ]` vs `[[ $s == *.log ]]`)."
          ],
          comparisonTable: {
            title: "Unix Text Processing Triad",
            headers: ["Tool", "Primary Role", "Classic 1-Liner Example"],
            rows: [
              ["`grep`", "Pattern search & line filtering", "`grep -i 'ERROR' app.log | wc -l`"],
              ["`sed`", "Stream find-and-replace / line delete", "`sed -i 's/http:/https:/g' config.yml`"],
              ["`awk`", "Column parsing, math, & reports", "`awk -F',' '$3 > 500 {sum += $3} END {print sum}' sales.csv`"]
            ]
          },
          examples: [
            {
              title: "Production-Safe Log Rotation & Health Check Script (Bash)",
              description: "Demonstrates `set -euo pipefail`, functions, loops, conditionals, and `awk` cleanly.",
              language: "bash",
              code: `#!/usr/bin/env bash
set -euo pipefail

LOG_DIR="/var/log/app"
MAX_MB=100

for f in "$LOG_DIR"/*.log; do
    [ -e "$f" ] || continue
    size_mb=$(du -m "$f" | awk '{print $1}')
    if [ "$size_mb" -gt "$MAX_MB" ]; then
        echo "Archiving oversized log: $f ($size_mb MB)"
        gzip -c "$f" > "$f.gz" && : > "$f"
    fi
done`,
              output: `Safely compresses logs > 100 MB while handling empty directories without crashing.`
            }
          ],
          prosCons: {
            advantages: [
              "Zero compilation; leverages battle-tested OS tools directly on live files & pipelines",
              "`awk` & `grep` process gigabyte log files smoothly in streaming O(1) memory"
            ],
            disadvantages: [
              "Unquoted variables with spaces and brittle error-swallowing without `pipefail` cause subtle sysadmin bugs"
            ],
            useCases: [
              "Server cron automation, CI/CD pipelines, production incident log slicing, container healthchecks"
            ]
          },
          quickRevision: [
            {
              id: "qr-os-sh-1",
              type: "Output-Based",
              question: "Given `name=\"Revizo Lab\"` in Bash, what happens when executing `echo '$name'` vs `ls $name` vs `ls \"$name\"`?",
              answer: "`echo '$name'` prints literal `$name`; `ls $name` breaks into TWO arguments (`Revizo` and `Lab`, failing with No such file!); `ls \"$name\"` passes a single safe argument `'Revizo Lab'` cleanly.",
              explanation:
                "Word splitting splits unquoted `$name` at whitespace; double-quoting variables prevents path-splitting bugs and injection hazards."
            }
          ]
        }
      ]
    }
  ]
};
