import type { McqUpgrade } from "./types";

export const MCQ_UPGRADES_OS: Record<string, McqUpgrade> = {
  "qr-os-fund-1": {
    options: [
      "Instruction Compiler (translating C code to assembly) and Linker (resolving symbol addresses)",
      "Resource Allocator (sharing CPU, RAM, and I/O fairly) and Control Program (preventing errors and misuse)",
      "Virtual Machine Monitor (emulating guest CPUs) and Database Engine (indexing disk records)",
      "Packet Router (forwarding IP datagrams) and Cache Coherency Unit (syncing L1/L2 lines)",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-fund-2": {
    options: [
      "The BIOS immediately executes the user's shell binary directly in Ring 3",
      "The bootloader swaps the kernel to disk and starts the paging daemon",
      "The CPU runs the graphical display server before setting up page tables",
      "The kernel initializes hardware descriptors (IDT, page tables, drivers) and spawns PID 1 (init or systemd)",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-arch-1": {
    options: [
      "Any module can call exported kernel interfaces directly without strict layer traversal, and drivers can hot-load without recompiling",
      "LKMs move every device driver into isolated user-space processes to eliminate Ring 0 crashes",
      "LKMs enforce strict linear layer ordering so Layer N may only invoke Layer N-1",
      "LKMs replace virtual memory with compile-time static memory partitions per driver",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-arch-2": {
    options: [
      "Priority inversion between user-space shells and the hardware timer interrupt",
      "Belady's anomaly caused by fixed-size interrupt descriptor tables",
      "Circular dependency: the disk driver needs memory buffers for I/O, while virtual memory needs the disk driver to swap pages",
      "External fragmentation inside the CPU register file during context switches",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-kern-1": {
    options: [
      "Swapping the kernel would permanently erase the CPU instruction cache and ALU state",
      "Physical RAM cannot execute instructions unless all code resides in contiguous high addresses",
      "User processes share the kernel's stack pointer, so paging would corrupt heap allocations",
      "The kernel holds the page-fault handler and disk drivers; if paged out, the system could never load them back",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-kern-2": {
    options: [
      "The user stack pointer (RSP) may be invalid or unmapped, which would crash Ring 0 if the kernel pushed frames onto it",
      "User-space stacks are strictly read-only and cannot store local variables during execution",
      "x86-64 CPUs only allow stack operations when paging is disabled in Ring 0",
      "A single global kernel stack is too small unless each thread shares its heap segment with Ring 0",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-sys-1": {
    options: [
      "printf() uses a non-blocking UDP socket, whereas write() blocks on the disk controller",
      "write() runs entirely in user space, whereas printf() always traps immediately on every byte",
      "printf() is a buffered glibc user-space function flushing on newline/full/fflush(), whereas write() traps immediately",
      "printf() executes in Ring 0 kernel mode, whereas write() requires a thread context switch first",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-sys-2": {
    options: [
      "The user wrapper loads an integer syscall number into a CPU register (e.g., RAX on x86-64) to index sys_call_table",
      "The CPU decodes the C function name string directly from the user stack using the MMU",
      "Each system call has its own distinct physical CPU opcode hardwired into the ALU",
      "The compiler embeds the target kernel handler's physical RAM address inside the user binary",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-mode-1": {
    options: [
      "ADD, JMP, and CLI are privileged; HLT and MOV CR3 are non-privileged",
      "Only HLT is privileged; MOV CR3, CLI, ADD, and JMP can run in User Mode",
      "HLT, MOV CR3, and CLI are privileged; ADD and JMP are non-privileged",
      "All five instructions (ADD, JMP, HLT, MOV CR3, CLI) are privileged in Ring 3",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mode-2": {
    options: [
      "The hardware timer fires an IRQ in Kernel Mode after the quantum expires, letting the OS invoke the scheduler",
      "The CPU freezes permanently until the user manually power-cycles the machine",
      "The MMU detects repeated instruction fetches and kills the process with SIGSEGV",
      "The compiler automatically injects a yield() syscall into every while loop at build time",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-mono-1": {
    options: [
      "Yes — any kernel supporting dynamically loaded drivers is classified as a pure microkernel",
      "Yes — .ko modules execute in isolated Ring 3 server processes communicating via IPC",
      "No — Linux is a microkernel only when compiled with SMP disabled",
      "No — Linux stays monolithic because loaded .ko drivers still run in Ring 0 sharing the kernel address space",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-mono-2": {
    options: [
      "Inability to support virtual memory paging or multi-core processors",
      "Heavy IPC overhead from repeatedly crossing user/kernel boundaries between client and server processes",
      "Higher risk of a single faulty device driver crashing the entire Ring 0 kernel",
      "Complete lack of preemptive scheduling for interactive processes",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-proc-1": {
    options: [
      "The Heap, which grows upward toward higher virtual addresses",
      "The Stack, which grows upward toward higher virtual addresses",
      "The Heap, which grows downward toward lower virtual addresses",
      "The BSS segment, which expands dynamically downward on every malloc()",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-proc-2": {
    options: [
      "A program runs in Kernel Mode, whereas a process is strictly confined to User Mode",
      "A program resides in CPU registers, whereas a process is a passive script stored on disk",
      "A program is a passive binary on disk; a process is an active instance with PC, registers, address space, and PCB",
      "A program contains multiple threads, whereas a process can only ever execute a single thread",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-state-1": {
    options: [
      "Long-Term Scheduler (Ready -> Running); Short-Term Scheduler (Ready -> Suspended Ready)",
      "Short-Term Scheduler (Ready -> Running); Medium-Term Scheduler (Ready -> Suspended Ready)",
      "Medium-Term Scheduler (Ready -> Running); Long-Term Scheduler (Ready -> Suspended Ready)",
      "Short-Term Scheduler (Ready -> Running); Long-Term Scheduler (Ready -> Suspended Ready)",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-state-2": {
    options: [
      "Minimum 1 and maximum 20",
      "Minimum 0 and maximum 20",
      "Minimum 1 and maximum 2",
      "Minimum 0 and maximum 2",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-pcb-1": {
    options: [
      "Source code AST, compiler optimization flags, dynamic linker cache, and BIOS vector table",
      "Swap partition layout, RAID parity blocks, disk cylinder map, and NIC MAC firmware",
      "Process state and PID, PC and CPU registers, page-table base (CR3), and open file descriptors/priority",
      "Shared L3 cache lines, GPU shader binaries, DNS resolver table, and bootloader config",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-pcb-2": {
    options: [
      "struct task_struct",
      "struct proc_entry",
      "struct pcb_node",
      "struct vm_area_struct",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-fork-1": {
    options: [
      "4 times",
      "6 times",
      "8 times",
      "5 times",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-fork-2": {
    options: [
      "A Zombie is still executing without a parent; an Orphan has exited and awaits wait()",
      "Both have already terminated, but a Zombie lacks a PID while an Orphan keeps its heap",
      "A Zombie is adopted immediately by PID 1; an Orphan blocks in the disk I/O queue forever",
      "A Zombie has exited but keeps a PCB entry until its living parent calls wait(); an Orphan is alive and adopted by PID 1",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-ctx-1": {
    options: [
      "No — a mode switch only changes CPU privilege (Ring 3 -> Ring 0) for the same process; a context switch replaces the running process",
      "Yes — entering Ring 0 always forces the OS to flush the TLB and schedule a different process",
      "Yes — CPU privilege bits can only change when CR3 is reloaded with a new page table",
      "No — a mode switch happens purely in User Mode without saving any registers",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-ctx-2": {
    options: [
      "Threads share the exact same stack pointer and CPU general-purpose registers",
      "Thread switches always run in Ring 0 while bypassing the CPU hardware scheduler",
      "Peer threads share the same virtual address space (CR3), so switching between them avoids flushing the TLB",
      "Processes cannot use hardware interrupts, whereas threads disable timer preemption",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-thr-1": {
    options: [
      "Private: Heap, open files, Text. Shared: PC, CPU registers, Stack, TID",
      "Private: PC, Stack, Heap. Shared: CPU registers, Text, Data/BSS, CR3",
      "Private: Address space (CR3), open files, TID. Shared: Stack, PC, registers",
      "Private: PC, CPU registers, Stack, TID. Shared: Text, Data/BSS, Heap, open files, CR3",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-thr-2": {
    options: [
      "Only Thread 1 exits; Thread 2 keeps running normally until main returns",
      "The entire process terminates immediately, killing Thread 2 as well",
      "Thread 2 is automatically reparented to PID 1 as an orphan thread",
      "Thread 1 becomes a zombie until Thread 2 invokes pthread_join() on it",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-ult-1": {
    options: [
      "ULTs bypass the CPU instruction cache and execute directly on the GPU",
      "ULT switching happens completely in Ring 3 via library register/stack swaps without trapping into Kernel Mode",
      "ULTs share a single stack pointer, so no register values ever need to be saved",
      "ULTs automatically reload CR3 in hardware faster than kernel threads",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-ult-2": {
    options: [
      "1x (no multi-core speedup, since the kernel schedules only the single process onto one core)",
      "8x (ideal linear speedup across all 8 cores)",
      "4x (half the cores execute user library code while half handle syscalls)",
      "2x (due to hyperthreading limits in pure Many-to-One mapping)",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-klt-1": {
    options: [
      "Under KLT, the entire process blocks; under ULT, only the calling thread blocks",
      "Both ULT and KLT block the entire process until read() returns",
      "Neither blocks because read() automatically converts to asynchronous I/O",
      "Under pure ULT, the entire process blocks; under KLT, only the calling thread blocks while siblings continue",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-klt-2": {
    options: [
      "Linux caps every process at exactly 64 kernel threads due to PID bit-width limits",
      "Kernel threads cannot share heap memory safely beyond a few hundred instances",
      "Each KLT consumes kernel stack and task_struct RAM and causes heavy scheduling/context-switch thrashing",
      "Thread pools eliminate the need for mutexes or condition variables on shared queues",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mt-1": {
    options: [
      "Many-to-One (M:1)",
      "Many-to-Many (M:N)",
      "One-to-One (1:1)",
      "Single-threaded event loop without OS threads",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-mt-2": {
    options: [
      "One-to-One (1:1)",
      "Many-to-One (M:1)",
      "Many-to-Many (M:N)",
      "Two-level pure ULT (N:1)",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-sched-1": {
    options: [
      "Running -> Ready (timer interrupt) and Blocked -> Ready (I/O completion)",
      "Running -> Ready (timer interrupt) and Running -> Terminated",
      "Running -> Blocked (I/O wait) and Running -> Terminated",
      "Blocked -> Ready (I/O completion) and Running -> Blocked (I/O wait)",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-sched-2": {
    options: [
      "Short-Term Scheduler (CPU dispatcher) alone",
      "Hardware interrupt controller (APIC)",
      "I/O disk scheduler (SCAN/LOOK)",
      "Long-Term Scheduler (assisted by the Medium-Term Scheduler when swapping out)",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-met-1": {
    options: [
      "In FCFS a running job never yields until completion so WT = RT; in Round Robin it waits again after each preemption so WT ≥ RT",
      "In FCFS a job waits after every quantum so WT ≥ RT; in Round Robin WT always equals RT",
      "Response Time measures total execution plus waiting (CT - AT), whereas Waiting Time ignores initial queue delay",
      "Round Robin resets Turnaround Time on every context switch, causing RT to exceed WT",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-met-2": {
    options: [
      "TAT = 12 ms; WT = 6 ms; RT = 3 ms",
      "TAT = 9 ms; WT = 3 ms; RT = 0 ms",
      "TAT = 9 ms; WT = 6 ms; RT = 3 ms",
      "TAT = 6 ms; WT = 3 ms; RT = 0 ms",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-fcfs-1": {
    options: [
      "Short processes repeatedly preempt a long process, starving it indefinitely",
      "Equal-priority processes ping-pong between queues on every timer tick",
      "Two processes mutually hold locks needed by each other, halting progress",
      "Many short processes queue up behind one long CPU-bound process, inflating average waiting time",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-fcfs-2": {
    options: [
      "Yes — short interactive jobs can starve indefinitely behind incoming batch jobs",
      "Yes — the FIFO queue periodically evicts processes with the largest burst time",
      "No — every arrival enters the tail of the FIFO queue and every finite burst ahead eventually completes",
      "No — FCFS automatically applies exponential aging after two time quanta",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-sjf-1": {
    options: [
      "α = 1 keeps history frozen (τ_{n+1} = τ_n); α = 0 uses only the latest burst (τ_{n+1} = t_n)",
      "α = 1 uses only the most recent burst (τ_{n+1} = t_n); α = 0 never updates history (τ_{n+1} = τ_n)",
      "α = 1 sets τ_{n+1} = 0 for all jobs; α = 0 averages all past bursts equally",
      "Both α = 1 and α = 0 revert SJF into pure Round Robin with fixed quantum",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-sjf-2": {
    options: [
      "Excessive timer-interrupt context switching and inability to run on single-core CPUs",
      "Guaranteed convoy effect and mandatory fixed time quantum tuning",
      "Circular wait on disk channels and vulnerability to Belady's anomaly",
      "Future CPU burst lengths cannot be known exactly, and long processes risk starvation",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-srtf-1": {
    options: [
      "When all processes arrive simultaneously (e.g., all at AT = 0)",
      "When every process has an identical CPU burst length",
      "When the Round Robin time quantum equals the longest burst",
      "When processes arrive strictly in descending order of burst length",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-srtf-2": {
    options: [
      "Yes — because P2's burst (4) is shorter than P1's original burst (6)",
      "Yes — SRTF always preempts the running process whenever a new job arrives",
      "No — P2's burst (4) exceeds P1's remaining burst (3), even though 4 < 6",
      "No — SRTF only checks preemption after the current process completes an I/O wait",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-pri-1": {
    options: [
      "Aging fixes priority inversion; Priority Inheritance prevents deadlock in Banker's algorithm",
      "Both techniques raise low-priority threads solely to reduce context-switch overhead",
      "Aging kills long-waiting jobs; Priority Inheritance permanently promotes low-priority lock holders",
      "Aging boosts waiting jobs' priority to prevent starvation; Priority Inheritance lends a blocked high-priority job's priority to the lock holder to fix priority inversion",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-pri-2": {
    options: [
      "It sets priority inversely proportional to the predicted next CPU burst (Priority = 1 / τ)",
      "It sets priority equal to the process's arrival time divided by its memory usage",
      "It assigns higher priority to processes with larger remaining burst times",
      "It assigns identical static priority to all ready processes and rotates them FIFO",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-rr-1": {
    options: [
      "CT(P1) = 9, CT(P2) = 7, CT(P3) = 5; Avg WT = 4.00 ms",
      "CT(P1) = 9, CT(P2) = 8, CT(P3) = 5; Avg WT = 4.33 ms",
      "CT(P1) = 8, CT(P2) = 9, CT(P3) = 3; Avg WT = 3.67 ms",
      "CT(P1) = 9, CT(P2) = 8, CT(P3) = 5; Avg WT = 7.33 ms",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-rr-2": {
    options: [
      "Round Robin degenerates directly into FCFS with severe convoy effects",
      "Average waiting time reaches its theoretical minimum matching SRTF",
      "Context-switch overhead consumes 50%+ of CPU time, severely degrading throughput",
      "Processes stop receiving timer interrupts and permanently monopolize the core",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mlq-1": {
    options: [
      "In MLQ processes stay permanently in their initial queue; in MLFQ they migrate dynamically between queues",
      "MLQ runs strictly on multi-core CPUs; MLFQ is limited to single-core systems",
      "MLQ uses dynamic aging across all queues; MLFQ forbids any priority changes after arrival",
      "MLQ allows only Round Robin queues; MLFQ permits only FCFS queues",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-mlq-2": {
    options: [
      "Convert every queue into pure LIFO scheduling",
      "Run the Batch queue with strict non-preemptive priority over Foreground",
      "Eliminate timer interrupts whenever the Batch queue is non-empty",
      "Time-slice CPU bandwidth between queues (e.g., 80% Foreground RR, 20% guaranteed Background FCFS)",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-mlfq-1": {
    options: [
      "The compiler tags each binary header with its exact future CPU burst time",
      "It inspects the process's open socket count before admitting it to the lowest queue",
      "Every job starts in Q0; I/O-bound jobs block before exhausting q0 and stay high, while CPU-bound jobs exhaust q0 and demote",
      "It runs every new job in the lowest queue first and promotes jobs that exhaust their quantum",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mlfq-2": {
    options: [
      "Eliminating page faults and guaranteeing zero context-switch overhead",
      "Preventing starvation of low-queue jobs and letting CPU-bound jobs that turn interactive regain responsiveness",
      "Replacing virtual memory swapping and enforcing mutual exclusion on locks",
      "Guaranteeing FCFS ordering within every queue and eliminating timer interrupts",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-cs-1": {
    options: [
      "Yes — volatile turns every read-modify-write expression into a hardware atomic instruction",
      "No — volatile ensures visibility only, while count++ is a non-atomic three-step read-modify-write sequence",
      "Yes — volatile locks the CPU memory bus for the duration of the entire enclosing loop",
      "No — volatile only applies to reference types and has no effect on primitive int fields",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-cs-2": {
    options: [
      "Mutual Exclusion",
      "Progress",
      "Circular Wait",
      "Bounded Waiting",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-pet-1": {
    options: [
      "Setting turn = j first lets both processes read the other's flag as false and enter the CS together, breaking Mutual Exclusion",
      "Setting turn = j first causes an immediate stack overflow inside the while condition",
      "Setting flag[i] = true second violates Bounded Waiting only when three or more threads exist",
      "Setting turn = j first prevents either thread from ever reading updated memory from L1 cache",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-pet-2": {
    options: [
      "Mutual Exclusion",
      "Progress",
      "Bounded Waiting",
      "Hold and Wait",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mtx-1": {
    options: [
      "A Mutex supports integer counts above 1; a Binary Semaphore is strictly locked to a single owner thread",
      "A Mutex can only synchronize separate processes; a Binary Semaphore works only inside one process",
      "A Mutex never puts waiting threads to sleep; a Binary Semaphore always busy-waits",
      "A Mutex has ownership (only the locker unlocks it); a Binary Semaphore lacks ownership (another thread can signal())",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-mtx-2": {
    options: [
      "If an exception fires inside the CS, unlock() is skipped permanently, deadlocking future threads calling lock()",
      "Without try/finally, the compiler automatically drops the mutex before the CS begins",
      "The JVM converts the mutex into a counting semaphore and leaks kernel file descriptors",
      "Exceptions inside a mutex immediately corrupt the virtual page table of unrelated processes",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-sem-1": {
    options: [
      "S = -2 (2 processes blocked)",
      "S = 12 (0 processes blocked)",
      "S = 2 (0 processes blocked)",
      "S = 0 (2 processes blocked)",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-sem-2": {
    options: [
      "Because positive values store the PID of the next waiting process",
      "Because before incrementing, S.value was strictly negative (< 0), indicating at least one process waiting in S.list",
      "Because S.value == 1 means two processes are simultaneously inside the critical section",
      "Because waking a process when S.value > 0 would trigger a hardware page fault",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-mon-1": {
    options: [
      "Java forbids if statements inside synchronized methods at compile time",
      "if (!ready) wait() permanently disables condition-variable signaling across threads",
      "Under Mesa semantics and spurious wakeups, another thread can falsify ready before the woken thread reacquires the lock",
      "wait() fails to release the monitor lock unless placed inside a while loop",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mon-2": {
    options: [
      "sleep(1000) keeps holding the monitor lock; wait(1000) releases it immediately while sleeping",
      "wait(1000) keeps holding the monitor lock; sleep(1000) releases it immediately",
      "Both release the monitor lock, but sleep(1000) requires notify() to wake up",
      "Both keep holding the monitor lock until the entire synchronized block returns",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-cl-1": {
    options: [
      "The buffer silently overflows and overwrites unread consumer items",
      "Deadlock: the Producer blocks on wait(empty) holding mutex, blocking the Consumer from entering to signal(empty)",
      "Starvation of only the Producer while the Consumer continues draining freely",
      "Priority inversion between the buffer allocator and the timer interrupt",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-cl-2": {
    options: [
      "It forces all philosophers to acquire their right chopstick before their left",
      "It guarantees every philosopher finishes eating in constant O(1) time without blocking",
      "It prevents starvation by replacing chopsticks with non-blocking spinlocks",
      "By the Pigeonhole Principle, 4 philosophers sharing 5 chopsticks ensure at least one can grab 2 and finish",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-pipe-1": {
    options: [
      "The kernel sends EOF only when ALL open write descriptors (fd[1]) close, and the child still holds an inherited fd[1]",
      "Anonymous pipes never send EOF until the filesystem unmounts the pipe inode",
      "Closing fd[0] in the parent is required before read() can ever return bytes",
      "The kernel buffers pipe output permanently until the child invokes fflush(stdin)",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-pipe-2": {
    options: [
      "Anonymous pipes support bidirectional full-duplex traffic; Named Pipes are strictly half-duplex",
      "Anonymous pipes live persistently on disk; Named Pipes exist only inside CPU caches",
      "Anonymous pipes are transient for related (fork()) processes; Named Pipes (mkfifo) have a filesystem path for unrelated processes",
      "Named Pipes require shared physical RAM pages via mmap(), while Anonymous Pipes copy via sockets",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-shm-1": {
    options: [
      "Message Passing runs purely in Ring 3 hardware registers with no kernel involvement",
      "Shared Memory exposes raw RAM to both processes without kernel mediation, while Message Passing serializes via kernel send()/recv()",
      "Shared Memory automatically enforces FIFO ordering on concurrent writes unless overridden",
      "Message Passing allows arbitrary pointer dereferences directly across process address spaces",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-shm-2": {
    options: [
      "The OS disables virtual memory translation exclusively inside shared regions",
      "Processes share the same entire page table and CR3 value once mmap() is called",
      "Hardware memory barriers block all stack and heap reads outside the shared segment",
      "Only the PTEs for the mapped mmap region point to the same physical frames; all other pages map to private frames",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-dl-1": {
    options: [
      "9 units",
      "12 units",
      "10 units",
      "13 units",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-dl-2": {
    options: [
      "No — with multi-instance resources, a cycle is necessary but not sufficient because an outside process may release an instance",
      "Yes — any cycle in a RAG always guarantees deadlock regardless of instance counts",
      "No — cycles never cause deadlocks in multi-instance systems under any condition",
      "Yes — unless Banker's algorithm disables preemptive scheduling on those processes",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-prev-1": {
    options: [
      "Mutual Exclusion",
      "Circular Wait",
      "Hold and Wait",
      "No Preemption",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-prev-2": {
    options: [
      "Deadlock",
      "Priority Inversion",
      "Belady's Anomaly",
      "Livelock",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-bank-1": {
    options: [
      "No — an unsafe state means deadlock might occur if processes later request up to their declared Max",
      "Yes — unsafe state and deadlocked state are mathematically identical",
      "No — Banker's guarantees zero deadlock even in unsafe states once the check completes",
      "Yes — at least two processes are already permanently blocked waiting on each other",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-bank-2": {
    options: [
      "O(n · m)",
      "O(n^2 · log m)",
      "O(m · n^2)",
      "O(m^2 · n)",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-det-1": {
    options: [
      "A WFG supports multiple identical instances per resource, whereas a RAG allows only single instances",
      "A WFG collapses processes into a single node and displays only free resource frames",
      "A WFG tracks CPU scheduling burst lengths instead of resource waiting edges",
      "A WFG drops resource nodes from a single-instance RAG and draws direct edges P_i -> P_j when P_i waits on P_j",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-det-2": {
    options: [
      "It triggers Belady's anomaly inside the paging subsystem",
      "The same process could repeatedly be selected and aborted on restart, causing starvation",
      "It transforms the Wait-For Graph into a multi-instance Resource Allocation Graph",
      "It violates Mutual Exclusion across the remaining unkilled processes",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-cont-1": {
    options: [
      "Eliminates Internal Fragmentation; retains minor External Fragmentation",
      "Eliminates both Internal and External Fragmentation completely",
      "Eliminates External Fragmentation; retains minor Internal Fragmentation (about half a page per process)",
      "Retains large External Fragmentation while shifting Internal Fragmentation to the TLB",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-cont-2": {
    options: [
      "Best Fit tends to leave tiny unusable leftover holes (1–16 bytes) scattered across memory",
      "Best Fit always searches memory faster than First Fit, skipping coalescing",
      "Best Fit allocates strictly from the highest address downward, overflowing the stack",
      "Best Fit refuses to split any free block larger than twice the requested size",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-pg-1": {
    options: [
      "Offset = 12 bits; Page Number = 20 bits; Page Table Size = 4 MB",
      "Offset = 13 bits; Page Number = 19 bits; Page Table Size = 2 MB",
      "Offset = 13 bits; Page Number = 19 bits; Page Table Size = 8 MB",
      "Offset = 19 bits; Page Number = 13 bits; Page Table Size = 32 KB",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-pg-2": {
    options: [
      "Each process copies the executable into its own private write-enabled physical frames",
      "The OS temporarily disables paging whenever two processes run the same binary",
      "Both processes share a single unified heap, stack, and page-table base register (CR3)",
      "Each process marks its text-segment PTEs read-only and maps them to the same physical frame numbers",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-tlb-1": {
    options: [
      "130 ns",
      "140 ns",
      "120 ns",
      "220 ns",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-tlb-2": {
    options: [
      "They allow page-table entries to be compressed directly inside the ALU cache",
      "They automatically convert logical segment offsets into disk sector numbers",
      "They let translations from multiple processes coexist in the TLB, avoiding full TLB flushes on context switches",
      "They bypass the dirty bit check during victim frame eviction",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-mlpt-1": {
    options: [
      "8 MB",
      "32 MB",
      "2 MB",
      "16 MB",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-mlpt-2": {
    options: [
      "It forces a complete TLB flush before every single memory read",
      "Walking a k-level page table requires k sequential DRAM lookups before the final data access (k + 1 total)",
      "Each additional level doubles the physical page size, increasing page-fault latency",
      "Multi-level tables disable hardware caching of PTEs in L1/L2 caches",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-seg-1": {
    options: [
      "Segmentation Fault trap — valid offsets are 0..499, so 500 >= limit (500) is out of bounds",
      "Maps cleanly to physical address 3700",
      "Maps cleanly to physical address 2700",
      "Wraps around modulo limit to physical address 3200",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-seg-2": {
    options: [
      "Paging stores pages contiguously on disk, whereas Segmentation scatters blocks across frames",
      "Segmentation fixes every segment to 4 KB, whereas Paging allows variable-sized pages",
      "Pages are fixed-size so any free frame fits any page; Segments vary in size, leaving mismatched gaps",
      "Paging uses a hardware base/limit pair, whereas Segmentation requires a multi-level hash table",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-dp-1": {
    options: [
      "Flushing the TLB entries associated with the evicted process",
      "Writing an unmodified (clean) victim page back to disk/swap before reusing its frame",
      "Updating the process's program counter after restarting a faulted instruction",
      "Zeroing out read-only code segments before marking them valid in RAM",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-dp-2": {
    options: [
      "p ≈ 2 × 10^-5 (1 fault per 50,000 accesses)",
      "p ≈ 2 × 10^-7 (1 fault per 5,000,000 accesses)",
      "p ≈ 1 × 10^-6 (1 fault per 1,000,000 accesses)",
      "p ≈ 2 × 10^-6 (1 fault per 500,000 accesses)",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-rep-1": {
    options: [
      "FIFO uses a hardware reference bit that occasionally reverses eviction order",
      "LRU and Optimal only evict clean pages, whereas FIFO prioritizes dirty pages",
      "FIFO is not a Stack Algorithm: resident pages with k frames are not always a subset of those with k + 1 frames",
      "FIFO requires global replacement while LRU and Optimal can only run locally",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-rep-2": {
    options: [
      "Hash Map (O(1) key -> node lookup) + Doubly Linked List (O(1) move-to-front and tail eviction)",
      "Balanced Binary Search Tree + FIFO Circular Queue",
      "Min-Heap Priority Queue + Singly Linked List",
      "Trie + Dynamic Array (vector)",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-fs-1": {
    options: [
      "rm only deletes the symbolic link while leaving the hard link active on disk",
      "The ext4 journal delays metadata updates for exactly 24 hours by default",
      "ls hides files over 10 GB unless invoked with elevated root privileges",
      "A running process still holds an open file descriptor to that inode; blocks are freed only when open_fds == 0 too",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-fs-2": {
    options: [
      "A Symbolic Link",
      "A Hard Link",
      "Neither — both always allocate a distinct new inode number",
      "Both always share the exact same inode number as the target",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-alloc-1": {
    options: [
      "Roughly 513 MB",
      "Roughly 256 MB",
      "Roughly 1.0 GB",
      "Roughly 128 MB",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-alloc-2": {
    options: [
      "It suffers severe external fragmentation whenever files grow past one block",
      "It cannot support files larger than a single disk cylinder",
      "Seeking to block k requires sequentially reading k - 1 preceding blocks to follow next pointers",
      "It stores all file bytes inside the inode itself, overflowing metadata partitions",
    ],
    correctOptionIndex: 2,
  },
  "qr-os-disk-1": {
    options: [
      "SCAN = 338; LOOK = 199",
      "SCAN = 338; LOOK = 180",
      "SCAN = 180; LOOK = 338",
      "SCAN = 298; LOOK = 180",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-disk-2": {
    options: [
      "FCFS",
      "C-SCAN",
      "LOOK",
      "SSTF (Shortest Seek Time First)",
    ],
    correctOptionIndex: 3,
  },
  "qr-os-raid-1": {
    options: [
      "8 TB usable; survives 1 drive failure",
      "6 TB usable; survives 2 drive failures",
      "8 TB usable; survives 2 drive failures",
      "10 TB usable; survives 1 drive failure",
    ],
    correctOptionIndex: 0,
  },
  "qr-os-raid-2": {
    options: [
      "RAID 10 uses distributed XOR parity across stripes, eliminating mirror rebuilds",
      "RAID 10 avoids RAID 5's 4-I/O parity read-modify-write penalty on small writes and rebuilds from 1 mirror instead of all drives",
      "RAID 10 provides higher usable storage capacity per dollar than RAID 5 for 5+ drives",
      "RAID 10 survives any three simultaneous drive failures regardless of which disks fail",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-thrash-1": {
    options: [
      "Extra processes cause the scheduler to switch from preemptive Round Robin to non-preemptive FCFS",
      "Admitting more processes shrinks frames per process, violating sum(WSS) <= m and increasing page faults",
      "More processes fill the CPU TLB completely, disabling hardware caching for all instructions",
      "Increasing multiprogramming prevents dirty pages from ever being written back to swap space",
    ],
    correctOptionIndex: 1,
  },
  "qr-os-thrash-2": {
    options: [
      "Local replacement restricts a faulting process to evict only its own frames, isolating thrashing from healthy processes",
      "Local replacement shares one global pool of frames so thrashing processes reclaim memory from idle neighbors",
      "Global replacement freezes all other processes permanently whenever any single process takes a page fault",
      "Local replacement eliminates page faults entirely by pinning every process's working set in RAM",
    ],
    correctOptionIndex: 0,
  },
};
