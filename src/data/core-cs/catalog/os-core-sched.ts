import { CoreCSTopic } from "@/types/core-cs";

export const OS_CORE_SCHED_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // TOPIC 1: OS Architecture, Kernel & System Calls (6 concepts)
  // ============================================================================
  {
    id: "os-t-fundamentals",
    title: "1. OS Architecture, Kernel & System Calls",
    moduleId: "os-mod-arch",
    moduleTitle: "Module 1 · OS Architecture & Kernel",
    summary:
      "Core OS responsibilities, architectural structures, kernel internals, system call traps, dual-mode CPU privilege rings, and monolithic vs microkernel trade-offs.",
    concepts: [
      {
        id: "os-fundamentals",
        title: "Operating System Fundamentals & Core Functions",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "OS Core Role",
        syllabusTags: ["Core CS Systems"],
        definition:
          "An **Operating System (OS)** is systems software that acts as an intermediary between user applications and physical hardware, functioning simultaneously as a **Resource Allocator** (arbitrating CPU, RAM, and I/O) and a **Control Program** (preventing unauthorized hardware access).",
        whyItExists:
          "Without an OS, every application would need custom device drivers for every SSD, NIC, and display controller, and one misbehaving program could overwrite another's memory or monopolize the CPU indefinitely.",
        howItWorks:
          "- **Bootstrapping**: Firmware (BIOS/UEFI) runs POST, loads the bootloader (e.g., GRUB), which loads the OS kernel into RAM and initializes interrupt tables and `PID 1` (`init`/`systemd`).\n\n- **Virtualization**: The OS turns one physical CPU into many virtual CPUs (processes/threads) and physical DRAM into isolated virtual address spaces.\n\n- **5 Core Management Pillars**: Process Management, Memory Management, File System Management, I/O Device Management, and Protection & Security.",
        keyDetails: [
          "**Two Views**: User view emphasizes convenience and responsiveness; System view emphasizes throughput, fairness, and hardware utilization.",
          "**Interrupt-Driven**: Modern OS kernels sleep until triggered by hardware interrupts (timer tick, disk IRQ) or software traps (system calls, page faults)."
        ],
        workedExample: {
          title: "Launching `ls -la` from a Shell",
          scenario:
            "A user types `ls -la` in a terminal. Identify which OS pillars collaborate to display directory contents safely.",
          expectedOutcome:
            "Process Management (`fork`+`execve`) creates `ls`, Memory Management maps its pages, File System Management reads directory inodes, I/O Management writes stdout to the terminal driver, and Security checks read permissions on the directory."
        },
        visual: {
          title: "OS as Resource Allocator & Hardware Virtualizer",
          caption: "The OS mediates all requests from user applications down to physical CPU, memory, and I/O controllers.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "apps",
                title: "User Applications",
                subtitle: "Shell · Browser · Database · Compiler",
                items: ["Invoke POSIX/Win32 APIs", "Isolated per virtual address space"],
                tone: "accent"
              },
              {
                id: "os-core",
                title: "Operating System Services",
                subtitle: "5 Core Subsystems",
                items: [
                  "Process & CPU Scheduling",
                  "Virtual Memory & Paging",
                  "File Systems (VFS) & I/O Drivers",
                  "Protection & Access Control"
                ],
                tone: "success"
              },
              {
                id: "hw",
                title: "Physical Hardware",
                subtitle: "Multi-core CPU · DRAM · NVMe Disk · NIC",
                items: ["Managed via interrupts, DMA, and privileged registers"],
                tone: "warn"
              }
            ],
            links: [
              { from: "apps", to: "os-core", label: "System Calls / Traps" },
              { from: "os-core", to: "hw", label: "Privileged Instructions & IRQs", bidirectional: true }
            ]
          },
          components: [
            { label: "Applications Layer", desc: "Unprivileged programs requesting CPU time, heap allocation, and file I/O." },
            { label: "OS Subsystems", desc: "Enforce isolation, fairness, and hardware-independent abstractions." },
            { label: "Hardware Layer", desc: "Physical silicon exposed safely only through kernel drivers." }
          ],
          walkthroughSteps: [
            "User runs `ls -la`; the shell requests a new process and virtual address space from Process & Memory subsystems.",
            "The `ls` binary invokes `openat()`/`getdents64()`, which enter the VFS and storage driver layers.",
            "Hardware disk controller transfers metadata via DMA and raises an IRQ; the OS checks permissions and writes formatted output to the terminal."
          ]
        },
        examples: [
          {
            title: "Inspecting Core OS Subsystems in Linux via C",
            description: "Querying OS name, release, process ID, and page size directly from kernel-exposed interfaces.",
            language: "c",
            code: `#include <stdio.h>
#include <sys/utsname.h>
#include <unistd.h>

int main(void) {
    struct utsname info;
    uname(&info);
    printf("OS: %s %s\\n", info.sysname, info.release);
    printf("PID: %d, Page Size: %ld bytes\\n", getpid(), sysconf(_SC_PAGESIZE));
    return 0;
}`,
            output: `OS: Linux 6.8.0-generic
PID: 4120, Page Size: 4096 bytes`
          }
        ],
        complexity: {
          notes: "Bootstrapping is $O(1)$ one-time startup; ongoing OS overhead depends on interrupt frequency (typically 100–1000 Hz timer ticks) and syscall rate."
        },
        prosCons: {
          advantages: [
            "Hardware abstraction lets one compiled binary run across diverse CPU/storage vendors",
            "Fault and security isolation prevent single-app crashes from halting the host"
          ],
          disadvantages: [
            "OS kernel consumes dedicated RAM and CPU cycles for scheduling and bookkeeping",
            "Abstraction layers add slight latency compared to bare-metal firmware"
          ],
          useCases: [
            "General-purpose desktop/server OS (Linux, Windows, macOS)",
            "Real-time embedded RTOS (FreeRTOS, VxWorks) and cloud hypervisors"
          ]
        },
        examPoints: [
          "The **OS** is broader than the **Kernel**: an OS includes the kernel plus user-space utilities (shell, compilers, system daemons, GUI).",
          "In an **interrupt-driven** OS, CPU idle time runs a low-power `HLT` loop until a hardware IRQ or timer fires."
        ],
        relatedConceptIds: ["os-architecture", "os-kernel", "os-user-vs-kernel-mode"],
        quickRevision: [
          {
            id: "qr-os-fund-1",
            type: "Conceptual",
            question: "What are the two primary system-level roles of an Operating System?",
            answer: "**Resource Allocator** (deciding fairly how CPU time, RAM, and I/O bandwidth are shared) and **Control Program** (preventing errors and unauthorized hardware use).",
            explanation: "Both roles work together so concurrent processes neither starve nor corrupt each other."
          },
          {
            id: "qr-os-fund-2",
            type: "Technical",
            question: "What starts executing immediately after the bootloader loads the OS kernel into RAM?",
            answer: "The kernel initializes hardware descriptors (IDT, page tables, drivers) and spawns the first user-space process (`PID 1`, e.g., `init` or `systemd`).",
            explanation: "All subsequent user processes descend from `PID 1` via `fork()` / `clone()`."
          }
        ]
      },
      {
        id: "os-architecture",
        title: "Operating System Architectures",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "OS Structure",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**OS Architecture** defines how kernel components (scheduler, memory manager, file systems, device drivers) are decomposed, layered, and interconnected to balance performance, maintainability, and fault isolation.",
        whyItExists:
          "Early systems like MS-DOS had no separation between apps and drivers—any pointer bug crashed the machine. Structuring an OS into clean layers or modules prevents spaghetti dependencies and isolates failures.",
        howItWorks:
          "- **Simple / Unstructured (MS-DOS)**: Flat address space; applications call ROM BIOS routines directly with minimal protection.\n\n- **Layered Approach (THE OS)**: Strictly stacked layers $0..N$, where layer $k$ only calls services in layer $k-1$. Easy to debug, but hard to avoid circular dependencies (e.g., virtual memory needing disk driver, disk driver needing memory buffer).\n\n- **Loadable Kernel Modules (LKM)**: Core kernel stays compact while drivers/filesystems (`.ko` on Linux) load dynamically at runtime via object-oriented interfaces.\n\n- **Hybrid / Exokernel**: Hybrid (macOS XNU, Windows NT) mixes microkernel IPC ideas with in-kernel drivers for speed; Exokernel exposes raw hardware safely to library OSes.",
        keyDetails: [
          "**LKM Advantage**: Combines layered modularity with monolithic speed—once loaded, a `.ko` module calls kernel functions directly with zero IPC overhead.",
          "**Strict Layering Bottleneck**: Crossing many strict layers per I/O request adds function-call overhead and design rigidity."
        ],
        workedExample: {
          title: "Mounting an NTFS USB Drive via Loadable Kernel Module",
          scenario:
            "A Linux system running a core ext4 kernel detects a newly plugged NTFS-formatted USB flash drive.",
          expectedOutcome:
            "Instead of rebooting with a recompiled kernel, `udev` invokes `modprobe ntfs3`, dynamically linking `ntfs3.ko` into the kernel VFS interface so the drive mounts immediately."
        },
        visual: {
          title: "Modular Layered OS Architecture",
          caption: "Modern OSes combine clean subsystem boundaries with dynamic Loadable Kernel Modules (LKMs).",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "l1",
                title: "1. Syscall & VFS API",
                subtitle: "Uniform Interface",
                items: ["POSIX `read/write`", "Virtual File System"],
                tone: "accent"
              },
              {
                id: "l2",
                title: "2. Core Kernel",
                subtitle: "Always Resident",
                items: ["Scheduler & IPC", "Page Allocator & MMU"],
                tone: "success"
              },
              {
                id: "l3",
                title: "3. Loadable Modules",
                subtitle: "Plug-in `.ko` Drivers",
                items: ["NVMe / USB Drivers", "ext4 / ntfs3 / TCP"],
                tone: "warn"
              }
            ],
            links: [
              { from: "l1", to: "l2", label: "Dispatch" },
              { from: "l2", to: "l3", label: "Direct Function Call", bidirectional: true }
            ]
          },
          components: [
            { label: "Syscall & VFS API", desc: "Exposes hardware-agnostic file and process abstractions to user apps." },
            { label: "Core Kernel", desc: "Handles scheduling, virtual memory, and synchronization primitives." },
            { label: "Loadable Modules", desc: "Hot-plugged drivers registered dynamically into VFS/device tables." }
          ],
          walkthroughSteps: [
            "User calls `read()` on a file residing on a newly attached USB NTFS drive.",
            "VFS resolves the mount point and dispatches to the dynamically loaded `ntfs3.ko` module.",
            "The `ntfs3` module invokes the USB mass-storage module directly in kernel space without IPC serialization."
          ]
        },
        comparisonTable: {
          title: "OS Architectural Paradigms",
          headers: ["Architecture", "Structure", "Key Strength", "Key Weakness"],
          rows: [
            ["Layered", "Strict stack $L_0 \\dots L_n$", "Clean debugging & separation", "Rigid ordering; slower layer traversal"],
            ["Modular (LKM)", "Core + dynamic `.ko` plugins", "Monolithic speed + runtime extensibility", "Buggy module still crashes kernel"],
            ["Hybrid (NT / XNU)", "Microkernel + in-kernel subsystems", "Balances performance & subsystem boundaries", "Complex internal architecture"]
          ]
        },
        examples: [
          {
            title: "Inspecting Loaded Kernel Modules in Bash",
            description: "Listing active Loadable Kernel Modules (LKMs) and inspecting module dependencies.",
            language: "bash",
            code: `lsmod | head -n 5
modinfo -F description,depends ext4`,
            output: `Module                  Size  Used by
nvme                   57344  4
ext4                  991232  2
mbcache                16384  1 ext4
jbd2                  167936  1 ext4
description:    Fourth Extended Filesystem
depends:        mbcache,jbd2,crc16`
          }
        ],
        complexity: {
          notes: "Modular kernel calls execute in $O(1)$ direct pointer indirection via VFS/driver dispatch tables, avoiding message-passing serialization."
        },
        prosCons: {
          advantages: [
            "Loadable modules keep base kernel boot images small",
            "Clear subsystem interfaces simplify driver development by third-party vendors"
          ],
          disadvantages: [
            "Strict layering often suffers from circular dependency headaches",
            "In-kernel modules share one address space, so an unchecked pointer dereference triggers a kernel panic"
          ],
          useCases: [
            "Linux (`*.ko` modules), FreeBSD, Windows NT Driver Model (WDM), macOS XNU (Mach + BSD)"
          ]
        },
        examPoints: [
          "In a **strictly layered OS**, layer $i$ can invoke operations ONLY in layer $i-1$, never $i+1$.",
          "**macOS (XNU)** and **Windows NT** are **Hybrid** kernels, not pure microkernels, because graphics/drivers/file systems run in kernel space for speed."
        ],
        relatedConceptIds: ["os-fundamentals", "os-kernel", "os-monolithic-vs-microkernel"],
        quickRevision: [
          {
            id: "qr-os-arch-1",
            type: "Comparison",
            question: "Why are **Loadable Kernel Modules (LKMs)** preferred over classic **strictly layered** OS designs?",
            answer: "LKMs allow any module to call any exported kernel interface directly without strict linear layer traversal and support hot-loading drivers without recompiling the kernel.",
            explanation: "This avoids both circular dependency bottlenecks and multi-layer call overhead."
          },
          {
            id: "qr-os-arch-2",
            type: "Conceptual",
            question: "What problem occurs if the virtual memory manager and disk driver are placed in strict separate layers?",
            answer: "Circular dependency: the disk driver needs memory buffers to perform I/O, while virtual memory needs the disk driver to swap pages.",
            explanation: "Real kernels relax strict layering to resolve this mutual dependency."
          }
        ]
      },
      {
        id: "os-kernel",
        title: "The Kernel: Resident Core & Subsystems",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Kernel Internals",
        syllabusTags: ["Core CS Systems"],
        definition:
          "The **Kernel** is the single central program of an Operating System that remains permanently resident in protected physical RAM from boot until shutdown, owning the CPU's highest privilege level (`Ring 0`).",
        whyItExists:
          "User utilities like shells and browsers can be swapped out or terminated freely, but hardware interrupts, page faults, and scheduling decisions can arrive every microsecond and require an always-available, trusted supervisor.",
        howItWorks:
          "- **Pinned Memory Footprint**: Kernel code and critical tables (IDT, page directories, `task_struct` runqueues) are wired into physical RAM and never swapped to disk.\n\n- **4 Core Responsibilities**: (1) **Interrupt & Trap Handling** via the Interrupt Descriptor Table (IDT); (2) **Process & Thread Scheduling** across cores; (3) **Physical & Virtual Memory Management**; (4) **VFS & Device I/O Control**.\n\n- **Upper vs Lower Half**: Top-half IRQ handlers acknowledge hardware quickly with interrupts masked; deferred bottom-half work (softirqs/workqueues) completes heavier packet or disk processing.",
        keyDetails: [
          "**Always Resident**: Unlike user apps that demand-page from disk, core kernel text/data stays locked in RAM.",
          "**Kernel Stack per Thread**: Every user thread has a small dedicated kernel stack (e.g., 8–16 KB on x86-64 Linux) used whenever it traps into Ring 0."
        ],
        workedExample: {
          title: "Handling a Network Packet Arrival While User Code Runs",
          scenario:
            "A user process is computing matrix multiplication on Core 0 when the NIC receives a TCP segment.",
          expectedOutcome:
            "NIC asserts an IRQ -> CPU suspends user loop, saves registers onto that thread's kernel stack, jumps via IDT to the NIC driver's top-half handler, queues a softirq to parse TCP/IP, wakes the waiting socket process, and resumes execution."
        },
        visual: {
          title: "Resident Kernel Subsystems & Interrupt Path",
          caption: "Kernel subsystems stay pinned in protected RAM and react to both user syscalls and hardware IRQs.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "entry",
                title: "Entry Gates",
                subtitle: "IDT & Syscall Table",
                items: ["IRQ Vectors (NIC, Timer)", "SYSCALL / Page Fault"],
                tone: "warn"
              },
              {
                id: "core",
                title: "Resident Kernel Core",
                subtitle: "Pinned Physical RAM",
                items: ["CFS Scheduler", "MMU / Page Allocator", "VFS & Network Stack"],
                tone: "success"
              },
              {
                id: "stacks",
                title: "Per-Task Context",
                subtitle: "Kernel Bookkeeping",
                items: ["PCBs (`task_struct`)", "8–16 KB Kernel Stacks"],
                tone: "accent"
              }
            ],
            links: [
              { from: "entry", to: "core", label: "Vector Dispatch" },
              { from: "core", to: "stacks", label: "Save / Restore", bidirectional: true }
            ]
          },
          components: [
            { label: "Entry Gates (IDT / Syscall)", desc: "Hardware-enforced jump tables mapping interrupt numbers to kernel handlers." },
            { label: "Resident Kernel Core", desc: "Unpageable code managing CPU, RAM, and I/O devices." },
            { label: "Per-Task Context", desc: "Isolated kernel stacks and PCBs tracking each active thread." }
          ],
          walkthroughSteps: [
            "A NIC hardware IRQ or user `SYSCALL` arrives at the CPU Entry Gate.",
            "CPU switches to the thread's kernel stack and jumps to the registered handler in the IDT/Syscall Table.",
            "The resident kernel updates PCB/socket state and schedules the target task cleanly."
          ]
        },
        examples: [
          {
            title: "Inspecting Kernel Resident Memory (`Slab` & `KernelStack`) in Linux",
            description: "Reading `/proc/meminfo` shows how much physical RAM the kernel reserves for itself.",
            language: "bash",
            code: `grep -E 'Slab|SReclaimable|KernelStack|PageTables' /proc/meminfo`,
            output: `Slab:             348120 kB
SReclaimable:     210400 kB
KernelStack:       18432 kB
PageTables:        42100 kB`
          }
        ],
        complexity: {
          notes: "IDT interrupt dispatch is $O(1)$ indexed lookup; top-half ISR execution must remain bounded (microseconds) to avoid dropping subsequent interrupts."
        },
        prosCons: {
          advantages: [
            "Zero paging latency for critical interrupt handlers and schedulers",
            "Centralized authority enforces uniform security and concurrency rules"
          ],
          disadvantages: [
            "Kernel memory leaks or deadlocks cannot be reclaimed without rebooting",
            "A single unhandled kernel panic halts the entire system"
          ],
          useCases: [
            "Linux (`vmlinuz`), Windows (`ntoskrnl.exe`), FreeRTOS core"
          ]
        },
        examPoints: [
          "The kernel is the **one program running at all times** on the computer; shells, compilers, and GUI servers are ordinary user-space processes.",
          "Kernel code is **non-preemptible during critical ISR top-halves** and uses dedicated per-thread **kernel stacks**, never trusting user-space stack pointers."
        ],
        relatedConceptIds: ["os-fundamentals", "os-system-calls", "os-user-vs-kernel-mode"],
        quickRevision: [
          {
            id: "qr-os-kern-1",
            type: "Conceptual",
            question: "Why must the OS kernel remain pinned in physical RAM rather than being swapped out like user processes?",
            answer: "Because the kernel itself contains the page-fault handler and disk drivers—if those routines were paged out to disk, the system could never load them back in.",
            explanation: "Swapping out the swapper would cause an unrecoverable double fault."
          },
          {
            id: "qr-os-kern-2",
            type: "Technical",
            question: "Why does the kernel maintain a separate **kernel stack** for each thread instead of reusing its user-space stack during a system call?",
            answer: "A malicious or buggy user thread could set its user stack pointer (`RSP`) to an invalid or unmapped address, crashing Ring 0 if the kernel pushed return frames onto it.",
            explanation: "Switching to a trusted kernel stack isolates Ring 0 execution."
          }
        ]
      },
      {
        id: "os-system-calls",
        title: "System Calls & POSIX Trap Interface",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "System Call Interface",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **System Call** is the programmatic interface through which a user-space process requests privileged services (process control, file I/O, device access, IPC) from the OS kernel via a hardware **trap instruction**.",
        whyItExists:
          "User programs cannot directly invoke kernel C functions via ordinary `CALL` instructions because kernel memory pages are marked supervisor-only. System calls provide a narrow, validated gate into Ring 0.",
        howItWorks:
          "- **1. API Wrapper**: App calls a library function (e.g., POSIX `read(fd, buf, n)` in `glibc`), which hides raw assembly ABI details.\n\n- **2. Register Marshaling**: The wrapper places the **syscall number** (e.g., `0` for `sys_read` on x86-64) in `RAX` and arguments in `RDI`, `RSI`, `RDX`.\n\n- **3. Hardware Trap (`SYSCALL`)**: CPU saves user `RIP`/`RFLAGS`, flips mode bit to Kernel Mode (`Ring 0`), and jumps to `LSTAR` (the kernel syscall dispatcher).\n\n- **4. Validation & Execution**: Kernel indexes `sys_call_table[RAX]`, verifies `buf` is a legal user-space pointer (`copy_to_user`), runs driver I/O, places return value (or `-errno`) in `RAX`, and executes `SYSRET`.",
        keyDetails: [
          "**5 Syscall Categories**: Process Control (`fork`, `execve`, `exit`), File Management (`open`, `read`, `write`, `close`), Device Management (`ioctl`), Information Maintenance (`getpid`, `clock_gettime`), and Communication (`pipe`, `socket`, `shmget`).",
          "**Library Call vs Syscall**: `strlen()` or `malloc()` (when reusing free-list) stays in User Mode; `printf()` buffers in User Mode and calls `write()` syscall only on flush."
        ],
        workedExample: {
          title: "Tracing `write(1, \"Hi\\n\", 3)` Across User and Kernel Space",
          scenario:
            "A C program invokes `write(1, \"Hi\\n\", 3)` to print 3 bytes to standard output (file descriptor 1).",
          expectedOutcome:
            "`glibc` sets `RAX=1` (`sys_write`), `RDI=1`, `RSI=ptr`, `RDX=3`, executes `SYSCALL` -> kernel validates `fd=1` and `ptr`, writes 3 bytes to the TTY driver, returns `3` in `RAX` via `SYSRET`."
        },
        visual: {
          title: "System Call Execution Sequence (`write()`)",
          caption: "Every syscall crosses the Ring 3 <-> Ring 0 boundary via a controlled trap and returns status in RAX.",
          spec: {
            kind: "sequence",
            actors: ["User App", "glibc Wrapper", "Kernel Dispatcher", "VFS / TTY Driver"],
            messages: [
              { step: 1, from: 0, to: 1, label: "write(1, buf, 3)", note: "User Mode (Ring 3)", tone: "accent" },
              { step: 2, from: 1, to: 2, label: "RAX=1; SYSCALL trap", note: "Mode bit 1 -> 0", tone: "warn" },
              { step: 3, from: 2, to: 3, label: "sys_write(fd, buf, 3)", note: "Pointer & FD check", tone: "success" },
              { step: 4, from: 3, to: 2, label: "bytes_written = 3", note: "Driver completes", tone: "success" },
              { step: 5, from: 2, to: 1, label: "SYSRET (RAX=3)", note: "Mode bit 0 -> 1", tone: "accent" },
              { step: 6, from: 1, to: 0, label: "return 3", note: "Negative sets errno", tone: "accent" }
            ]
          },
          components: [
            { label: "glibc Wrapper", desc: "Standard C library stub setting ABI registers and converting `-errno` return codes." },
            { label: "Kernel Dispatcher", desc: "Validates syscall index and user pointers before invoking kernel handlers." },
            { label: "VFS / Driver", desc: "Performs privileged hardware/terminal output safely in Ring 0." }
          ],
          walkthroughSteps: [
            "User app calls `write(1, buf, 3)` in `glibc`, remaining in unprivileged Ring 3.",
            "`glibc` loads syscall ID `1` into `RAX` and executes `SYSCALL`, flipping CPU privilege to Ring 0.",
            "Kernel verifies `fd=1` and `buf`, dispatches to the TTY driver, and executes `SYSRET` returning `3`."
          ]
        },
        examples: [
          {
            title: "Direct Syscall Invocation vs Standard Wrapper in C",
            description: "Using `syscall(SYS_write, ...)` bypasses the `write()` wrapper to invoke the kernel trap interface directly.",
            language: "c",
            code: `#include <sys/syscall.h>
#include <unistd.h>

int main(void) {
    const char msg[] = "Direct syscall\\n";
    long n = syscall(SYS_write, STDOUT_FILENO, msg, sizeof(msg) - 1);
    return (n < 0) ? 1 : 0;
}`,
            output: `Direct syscall`
          }
        ],
        complexity: {
          notes: "A single syscall costs ~50–300 ns (much slower than a ~1 ns user function call) due to privilege switch, stack swap, and Spectre/Meltdown page-table isolation (KPTI) overhead."
        },
        prosCons: {
          advantages: [
            "Enforces strict parameter validation before touching hardware",
            "Portable POSIX API shields apps from CPU-specific trap instructions"
          ],
          disadvantages: [
            "Frequent tiny syscalls (e.g., 1-byte `read()`) severely degrade throughput",
            "Mode switches disrupt CPU branch predictors and caches"
          ],
          useCases: [
            "Buffered I/O (`stdio` batches many small `printf` calls into one `write` syscall)",
            "High-throughput servers (`io_uring` batches syscalls via shared ring buffers)"
          ]
        },
        examPoints: [
          "A **system call** is triggered by a **synchronous software trap** (`SYSCALL`/`SVC`), NOT an asynchronous external hardware interrupt.",
          "`fork()` is a single syscall that **returns twice**: `0` to the child and `child_pid (> 0)` to the parent (or `-1` on error)."
        ],
        relatedConceptIds: ["os-kernel", "os-user-vs-kernel-mode", "os-process-creation-term"],
        quickRevision: [
          {
            id: "qr-os-sys-1",
            type: "Comparison",
            question: "Why does `printf(\"a\")` not always trigger a `write()` system call immediately, whereas `write(1, \"a\", 1)` does?",
            answer: "`printf()` is a buffered user-space library function in `glibc` that accumulates characters until a newline, buffer-full, or `fflush()`; `write()` is a direct syscall wrapper that traps immediately.",
            explanation: "User-space buffering amortizes expensive Ring 3 -> Ring 0 mode switches."
          },
          {
            id: "qr-os-sys-2",
            type: "Technical",
            question: "How does the kernel know which system call a user program wants when entering through a single `SYSCALL` instruction?",
            answer: "The user wrapper places an integer **syscall number** into a designated CPU register (e.g., `RAX` on x86-64), which the kernel uses to index its `sys_call_table`.",
            explanation: "Bounds-checking `RAX` prevents arbitrary jumps into kernel memory."
          }
        ]
      },
      {
        id: "os-user-vs-kernel-mode",
        title: "Dual-Mode Operation: User Mode vs Kernel Mode",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Dual-Mode Execution",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Dual-Mode Operation** is a CPU hardware protection mechanism controlled by a **mode bit** (`1` = **User Mode / Ring 3**, `0` = **Kernel Mode / Ring 0**) that restricts privileged instructions strictly to OS kernel code.",
        whyItExists:
          "Software-only checks can be bypassed by buggy or malicious binaries. Hardware-enforced privilege rings guarantee that user programs cannot disable interrupts, alter page tables, or execute `HLT` to freeze the CPU.",
        howItWorks:
          "- **User Mode (`mode bit = 1`)**: Executes ordinary ALU/control-flow instructions (`ADD`, `CMP`, `JMP`). Attempting any **privileged instruction** (`HLT`, `MOV CR3`, `LGDT`, `CLI/STI`, `IN/OUT`) raises a hardware **General Protection Fault (`#GP`)** trap.\n\n- **Mode Transition (`1 -> 0`)**: Only hardware events—external IRQs, CPU exceptions (divide-by-zero, page fault), or `SYSCALL` traps—can clear the mode bit to `0` and force jump to a kernel-owned vector.\n\n- **Return Transition (`0 -> 1`)**: Before returning to the application via `SYSRET`/`IRET`, the kernel explicitly restores the mode bit back to `1`.",
        keyDetails: [
          "**Boot State**: Hardware starts in Kernel Mode (`mode bit = 0`) at boot so the kernel can configure page tables and timers before dropping to User Mode.",
          "**Timer Protection**: Only Kernel Mode can reprogram the hardware preemption timer, preventing a user process from hogging the CPU forever."
        ],
        workedExample: {
          title: "Privileged Instruction Trap vs Authorized Syscall",
          scenario:
            "Program A attempts `CLI` (disable interrupts) directly in Ring 3, while Program B requests disk I/O via `read()`.",
          expectedOutcome:
            "Program A triggers an immediate CPU `#GP` fault at `mode=1`, and the OS terminates it with `SIGSEGV`/`SIGILL`. Program B traps safely via `SYSCALL` (`mode: 1 -> 0`), runs the kernel driver, and resumes with `mode: 0 -> 1`."
        },
        visual: {
          title: "CPU Mode Bit Transitions (Ring 3 vs Ring 0)",
          caption: "Only traps and interrupts can transition mode bit from 1 to 0; direct privileged instructions in User Mode fault.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Normal App Execution",
                statusNote: "mode=1 (Ring 3)",
                cells: [
                  { label: "ADD RAX, RBX", highlight: "accent" },
                  { label: "User Stack", highlight: "dim" },
                  { label: "Timer Running", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. Rogue Privileged Op",
                statusNote: "mode=1 -> Trap #GP!",
                cells: [
                  { label: "User executes HLT/CLI", highlight: "warn" },
                  { label: "CPU Blocks Op", highlight: "warn" },
                  { label: "OS kills process", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Authorized SYSCALL",
                statusNote: "mode: 1 -> 0 (Ring 0)",
                cells: [
                  { label: "SYSCALL Trap", highlight: "accent" },
                  { label: "Kernel Stack", highlight: "success" },
                  { label: "Driver I/O Allowed", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. SYSRET to App",
                statusNote: "mode: 0 -> 1 (Ring 3)",
                cells: [
                  { label: "Restore RIP/RSP", highlight: "accent" },
                  { label: "mode bit = 1", highlight: "dim" },
                  { label: "App Resumes", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Mode Bit (`1` vs `0`)", desc: "Hardware flag in CPU privilege register (`CS.CPL` on x86) checked on every instruction." },
            { label: "Trap Gate (`#GP` / `SYSCALL`)", desc: "Hardware-verified entry points ensuring user code cannot jump to arbitrary kernel addresses." }
          ],
          walkthroughSteps: [
            "User program runs normal arithmetic (`ADD`) safely with hardware mode bit set to `1`.",
            "Executing `HLT` or `CLI` while `mode=1` triggers a hardware exception (`#GP`), letting the OS kill the offending process.",
            "Calling `SYSCALL` cleanly transitions `mode: 1 -> 0`, runs privileged kernel code, and restores `mode = 1` via `SYSRET`."
          ]
        },
        comparisonTable: {
          title: "User Mode vs Kernel Mode",
          headers: ["Property", "User Mode (Ring 3)", "Kernel Mode (Ring 0)"],
          rows: [
            ["Mode Bit", "`1`", "`0`"],
            ["Privileged Instructions (`HLT`, `CLI`, `CR3`)", "Forbidden (triggers CPU trap)", "Allowed"],
            ["Memory Access", "Own virtual address space only", "All physical & kernel memory"],
            ["Crash Impact", "Only that process terminates", "Kernel Panic / BSOD halts entire OS"]
          ]
        },
        examples: [
          {
            title: "Triggering a Hardware Privilege Fault from User Space",
            description: "Executing privileged `cli` (clear interrupts) in Ring 3 causes the CPU to trap and Linux to deliver SIGSEGV.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    printf("Attempting privileged instruction in Ring 3...\\n");
    /* On x86-64 User Mode, 'cli' triggers #GP -> kernel delivers SIGSEGV */
    __asm__ volatile("cli");
    return 0;
}`,
            output: `Attempting privileged instruction in Ring 3...
Segmentation fault (core dumped)`
          }
        ],
        complexity: {
          notes: "Hardware privilege checking happens in $O(1)$ combinational CPU decode logic at zero extra clock-cycle cost for normal instructions."
        },
        prosCons: {
          advantages: [
            "Hardware guarantees no unprivileged app can hijack interrupts or memory mappings",
            "Timer preemption prevents infinite-loop programs from locking the CPU"
          ],
          disadvantages: [
            "Mode switches carry pipeline flush and TLB/cache isolation penalties",
            "Virtualization historically required extra rings or hardware extensions (VT-x / AMD-V)"
          ],
          useCases: [
            "Every modern multitasking CPU architecture (x86-64 Ring 0/3, ARM EL0/EL1, RISC-V U/S/M modes)"
          ]
        },
        examPoints: [
          "Changing the **mode bit from User (`1`) to Kernel (`0`)** can ONLY be done by hardware upon trap/interrupt—never by a user instruction.",
          "Examples of **privileged instructions**: `HLT`, modifying base/limit or page-table (`CR3`) registers, disabling interrupts (`CLI`), and direct I/O port writes."
        ],
        relatedConceptIds: ["os-kernel", "os-system-calls", "os-mem-paging"],
        quickRevision: [
          {
            id: "qr-os-mode-1",
            type: "Conceptual",
            question: "Which of the following are privileged instructions: `ADD`, `JMP`, `HLT`, `MOV CR3`, `CLI`?",
            answer: "`HLT`, `MOV CR3` (modifying page-table base), and `CLI` (disabling interrupts) are privileged; `ADD` and `JMP` are non-privileged.",
            explanation: "Any instruction that halts the CPU, alters protection/memory maps, or masks interrupts must require Kernel Mode."
          },
          {
            id: "qr-os-mode-2",
            type: "Scenario",
            question: "What happens if a buggy C program executes an infinite `while(1);` loop in User Mode?",
            answer: "The OS still regains control because the programmable hardware timer fires an IRQ in Kernel Mode (`mode=0`) after the time quantum expires, invoking the scheduler.",
            explanation: "Because user code cannot mask timer interrupts, multitasking remains preemptive."
          }
        ]
      },
      {
        id: "os-monolithic-vs-microkernel",
        title: "Monolithic Kernel vs Microkernel",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Kernel Design Models",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **Monolithic Kernel** runs all core OS services (scheduler, VFS, network stack, device drivers) inside a single privileged Ring 0 address space, whereas a **Microkernel** minimizes Ring 0 to basic IPC, scheduling, and address-space primitives while pushing drivers and file systems into isolated Ring 3 user servers.",
        whyItExists:
          "Systems architects face a fundamental trade-off between raw **throughput** (zero-copy function calls in a single kernel) and **fault isolation** (surviving a buggy GPU or USB driver crash without panicking the whole machine).",
        howItWorks:
          "- **Monolithic Flow**: App issues `read()` -> traps to Ring 0 -> VFS calls `ext4` -> `ext4` calls `nvme` driver via direct C function calls inside the same kernel memory space -> returns.\n\n- **Microkernel Flow**: App sends IPC message (`read`) -> minimal Kernel routes IPC to User-Space `FS Server` -> `FS Server` sends IPC to User-Space `Disk Driver` -> driver accesses mapped I/O ports -> replies back via IPC.\n\n- **Failure Behavior**: In a monolithic kernel, a null-pointer dereference in a sound driver crashes the entire OS; in a microkernel, only the sound-driver user process crashes and can be restarted cleanly.",
        keyDetails: [
          "**Performance Gap**: Monolithic kernels avoid extra context switches and IPC copying between servers; modern microkernels (L4/seL4) optimize IPC heavily via register passing.",
          "**Real-World Adoption**: Linux and classic UNIX are monolithic (with LKMs); QNX, MINIX 3, and seL4 are microkernels; Windows NT and macOS XNU are hybrids."
        ],
        workedExample: {
          title: "USB Driver Null-Pointer Crash Comparison",
          scenario:
            "A third-party USB printer driver dereferences an invalid pointer while parsing a malformed descriptor.",
          expectedOutcome:
            "On **Monolithic Linux**, the Ring 0 fault triggers a **Kernel Panic** requiring a full system reboot. On **Microkernel MINIX 3 / QNX**, the driver runs in Ring 3—only that server process crashes, and the OS Reincarnation Server restarts it automatically."
        },
        visual: {
          title: "Monolithic vs Microkernel Execution Path",
          caption: "Monolithic uses direct in-kernel calls; Microkernel isolates services as user-space servers linked via kernel IPC.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "mono",
                title: "Monolithic (Linux)",
                subtitle: "All Services in Ring 0",
                items: ["VFS + ext4 + TCP/IP", "Device Drivers in same space", "Fast direct calls; panic risk"],
                tone: "accent"
              },
              {
                id: "micro-user",
                title: "Microkernel User Servers",
                subtitle: "Isolated Ring 3",
                items: ["File Server (Ring 3)", "Driver Server (Ring 3)", "Crash restarts server only"],
                tone: "success"
              },
              {
                id: "micro-kern",
                title: "Microkernel Core",
                subtitle: "Minimal Ring 0",
                items: ["IPC Message Router", "Basic Threads & MMU"],
                tone: "warn"
              }
            ],
            links: [
              { from: "micro-user", to: "micro-kern", label: "IPC Traps (Extra Context Switches)", bidirectional: true }
            ]
          },
          components: [
            { label: "Monolithic Ring 0", desc: "Scheduler, file systems, network stack, and drivers share one fast address space." },
            { label: "Microkernel User Servers", desc: "Independent unprivileged processes for FS, network, and drivers." },
            { label: "Microkernel Core", desc: "Tiny trusted base (~10K LOC in seL4) routing IPC messages." }
          ],
          walkthroughSteps: [
            "In Monolithic Linux, `read()` traps once into Ring 0 and calls VFS -> filesystem -> driver via direct pointers.",
            "In a Microkernel, the app sends an IPC message through the tiny Ring 0 core to the File Server in Ring 3.",
            "If the Driver Server crashes in a Microkernel, the core kernel remains unaffected and restarts that server."
          ]
        },
        comparisonTable: {
          title: "Monolithic Kernel vs Microkernel",
          headers: ["Dimension", "Monolithic Kernel", "Microkernel"],
          rows: [
            ["Services in Kernel Space", "Scheduler, MMU, VFS, Network, Drivers", "Only IPC, minimal threads, basic MMU"],
            ["Communication Mechanism", "Direct function calls & shared structs", "Message passing (IPC) via kernel"],
            ["Performance", "High (few mode/context switches)", "Lower (more user<->kernel IPC hops)"],
            ["Reliability / Security", "Lower (large trusted computing base)", "High (crash isolated; formal verification possible)"],
            ["Examples", "Linux, FreeBSD, Solaris", "QNX, MINIX 3, L4 / seL4"]
          ]
        },
        examples: [
          {
            title: "Simulating Microkernel User-Server Restart Policy",
            description: "Illustrating how a supervisor restarts an isolated user-space driver server without rebooting.",
            language: "bash",
            code: `# Conceptual user-space service restart loop (Microkernel Reincarnation Server)
while true; do
    echo "[Supervisor] Starting isolated usb_driver_server..."
    # Simulate server exit code 139 (SIGSEGV crash)
    bash -c 'exit 139'
    status=$?
    echo "[Supervisor] Driver crashed (exit $status); kernel unaffected. Restarting..."
    break
done`,
            output: `[Supervisor] Starting isolated usb_driver_server...
[Supervisor] Driver crashed (exit 139); kernel unaffected. Restarting...`
          }
        ],
        complexity: {
          notes: "Monolithic I/O incurs 1 syscall trap round-trip; Microkernel I/O incurs $2k$ IPC context switches across $k$ user-space servers."
        },
        prosCons: {
          advantages: [
            "Monolithic: Maximum raw I/O and networking throughput with minimal IPC copying",
            "Microkernel: Tiny Trusted Computing Base (TCB), high fault tolerance, easier security auditing"
          ],
          disadvantages: [
            "Monolithic: Single driver bug can panic the entire host",
            "Microkernel: Frequent address-space/IPC switches add latency"
          ],
          useCases: [
            "Monolithic: Cloud Linux servers, Android, high-throughput routers",
            "Microkernel: Automotive/avionics safety RTOS (QNX, seL4), hypervisor control planes"
          ]
        },
        examPoints: [
          "The defining difference is **where device drivers and file systems execute**: Ring 0 (Monolithic) vs Ring 3 user servers (Microkernel).",
          "Adding **Loadable Kernel Modules (LKMs)** to Linux does NOT make it a microkernel—loaded `.ko` modules still run inside Ring 0 kernel space."
        ],
        relatedConceptIds: ["os-architecture", "os-kernel", "os-ipc-shared-mem"],
        quickRevision: [
          {
            id: "qr-os-mono-1",
            type: "Comparison",
            question: "Does Linux's support for Loadable Kernel Modules (`.ko`) make it a microkernel?",
            answer: "No. Linux remains a **monolithic kernel** because dynamically loaded `.ko` drivers still execute in privileged Ring 0 sharing the kernel address space.",
            explanation: "A microkernel moves drivers into separate unprivileged Ring 3 processes."
          },
          {
            id: "qr-os-mono-2",
            type: "Technical",
            question: "What is the primary performance bottleneck in pure microkernel architectures?",
            answer: "Heavy **Inter-Process Communication (IPC)** overhead—crossing user/kernel boundaries multiple times as requests hop between client, file server, and driver server.",
            explanation: "Each server hop typically requires copying/mapping messages and switching address spaces."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 2: Processes, Threads & Context Switching (9 concepts)
  // ============================================================================
  {
    id: "os-t-processes-threads",
    title: "2. Processes, Threads & Context Switching",
    moduleId: "os-mod-process",
    moduleTitle: "Module 2 · Processes, Threads & Scheduling",
    summary:
      "Process abstraction, lifecycle state transitions, PCB structure, fork/exec/wait lifecycle, context-switch mechanics, and user/kernel multithreading models.",
    concepts: [
      {
        id: "os-process-management",
        title: "Process Abstraction & Virtual Memory Layout",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Process Abstraction",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **Process** is a program in execution—an active kernel-managed entity possessing its own virtual address space (**Text, Data, BSS, Heap, Stack**), execution state, and OS resources, as opposed to a passive executable file stored on disk.",
        whyItExists:
          "Multiple users or tabs often run the same binary (e.g., two `bash` shells or two `python3` workers). Giving each execution instance an isolated address space and private stack/heap ensures variables in one instance never corrupt the other.",
        howItWorks:
          "- **Text (Code) Segment**: Read-only machine instructions (often shared across instances of the same binary).\n\n- **Initialized Data & BSS**: Global/static variables (Data = initialized, BSS = zero-initialized).\n\n- **Heap**: Dynamically allocated memory (`malloc`/`new`) growing upward toward higher addresses.\n\n- **Stack**: Local variables, function parameters, and return addresses growing downward toward lower addresses.",
        keyDetails: [
          "**Program vs Process**: A program is passive (disk file); a process is active (PC, registers, RAM, open files).",
          "**Stack vs Heap Collision**: An unmapped guard gap separates Heap (growing up) and Stack (growing down); exhausting stack space triggers Stack Overflow."
        ],
        workedExample: {
          title: "Mapping Variables of a C Program to Process Segments",
          scenario:
            "A process defines `const int c = 5`, `int g = 10;`, `static int z;`, `int *p = malloc(64);`, and local `int x = 1;`.",
          expectedOutcome:
            "Machine code resides in **Text**; `g=10` in **Data**; `z` in **BSS** (zeroed); the 64-byte block `*p` in **Heap**; and pointer `p` plus `x=1` on the **Stack**."
        },
        visual: {
          title: "Standard Process Virtual Address Space (Low -> High)",
          caption: "Heap grows upward while Stack grows downward across a shared unmapped virtual gap.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0x0040..", value: "Text (Code)", address: "R-X", highlight: "accent" },
              { index: "0x0060..", value: "Data + BSS", address: "RW-", highlight: "dim" },
              { index: "0x0080..", value: "Heap ->", address: "malloc", highlight: "success" },
              { index: "...", value: "Free / Unmapped", address: "Guard", highlight: "dim" },
              { index: "0x7fff..", value: "<- Stack", address: "Locals", highlight: "warn" },
              { index: "0xffff..", value: "Kernel Space", address: "Ring 0", highlight: "dim" }
            ],
            pointers: [
              { label: "PC (RIP)", cellIndex: 0, color: "accent" },
              { label: "brk", cellIndex: 2, color: "success" },
              { label: "RSP", cellIndex: 4, color: "warn" }
            ]
          },
          components: [
            { label: "Text & Data/BSS", desc: "Executable instructions (R-X) plus global/static variables loaded from ELF binary." },
            { label: "Heap (`brk`/`mmap`)", desc: "Dynamic allocations growing upward (`malloc`/`new`)." },
            { label: "Stack (`RSP`)", desc: "Per-call activation frames growing downward." }
          ],
          walkthroughSteps: [
            "CPU fetches instructions via `RIP` from the read-only **Text** segment.",
            "Global `g=10` and `z=0` reside in **Data** and **BSS**; `malloc(64)` advances the **Heap** `brk` pointer upward.",
            "Calling a function pushes parameters and local `int x` onto the **Stack**, decrementing `RSP` downward."
          ]
        },
        examples: [
          {
            title: "Printing Memory Segment Addresses of a Running Process",
            description: "Inspecting virtual addresses of Text, Data, BSS, Heap, and Stack in C.",
            language: "c",
            code: `#include <stdio.h>
#include <stdlib.h>

int g_init = 42;       /* Data */
int g_zero;            /* BSS  */

int main(void) {
    int local = 7;     /* Stack */
    void *heap = malloc(16);
    printf("Text:  %p\\nData:  %p\\nBSS:   %p\\nHeap:  %p\\nStack: %p\\n",
           (void *)main, (void *)&g_init, (void *)&g_zero, heap, (void *)&local);
    free(heap);
    return 0;
}`,
            output: `Text:  0x55a1b2c01189
Data:  0x55a1b2c04010
BSS:   0x55a1b2c04018
Heap:  0x55a1b34122a0
Stack: 0x7ffc91a3b8dc`
          }
        ],
        complexity: {
          notes: "Stack frame push/pop is $O(1)$ (`SUB/ADD RSP`); `malloc` amortized cost is $O(1)$–$O(\\log N)$ depending on allocator bins."
        },
        prosCons: {
          advantages: [
            "Strong isolation: one process crashing does not corrupt sibling processes",
            "Read-only Text pages can be shared cleanly across instances"
          ],
          disadvantages: [
            "Full address-space creation and IPC carry higher overhead than threads"
          ],
          useCases: [
            "Browser site-isolation tabs, containerized microservices, UNIX shell pipelines"
          ]
        },
        examPoints: [
          "Two processes running the **same program** share read-only **Text** frames in RAM via paging, but have separate **Data, Heap, and Stack**.",
          "Uninitialized global/static variables go in **BSS** (not Data), saving disk space inside the executable binary."
        ],
        relatedConceptIds: ["os-process-states", "os-pcb", "os-threads"],
        quickRevision: [
          {
            id: "qr-os-proc-1",
            type: "Technical",
            question: "Which memory segment stores dynamically allocated objects created by `malloc()` or `new`, and which direction does it grow?",
            answer: "The **Heap**, which grows **upward** toward higher virtual addresses (opposite the Stack, which grows downward).",
            explanation: "Growing toward each other maximizes utilization of the virtual gap between them."
          },
          {
            id: "qr-os-proc-2",
            type: "Comparison",
            question: "How does a **Program** differ from a **Process**?",
            answer: "A program is a passive binary file on disk; a process is an active executing instance with a PC, CPU registers, virtual address space, and PCB.",
            explanation: "Ten terminals running `vim` correspond to 1 program on disk and 10 distinct processes in RAM."
          }
        ]
      },
      {
        id: "os-process-states",
        title: "Process Lifecycle & State Transitions",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Process Lifecycle",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **Process State** reflects the current activity of a process inside the OS scheduler (**New, Ready, Running, Waiting/Blocked, Terminated**), extended in swapping systems with **Suspended Ready** and **Suspended Blocked**.",
        whyItExists:
          "Because a CPU core can execute only one instruction stream at a time while dozens of apps wait on keyboard, disk, or network I/O, the OS classifies processes by readiness so the scheduler never wastes CPU cycles polling blocked jobs.",
        howItWorks:
          "- **New -> Ready**: Long-term scheduler admits the newly created PCB into main memory.\n\n- **Ready -> Running**: Short-term scheduler (dispatcher) assigns an available CPU core.\n\n- **Running -> Ready**: Preemption (timer quantum expires or higher-priority job arrives).\n\n- **Running -> Waiting (Blocked)**: Process issues a blocking I/O syscall (`read()`, `sleep()`, `wait()`) or blocks on a mutex.\n\n- **Waiting -> Ready**: Disk/NIC IRQ signals I/O completion; process re-enters Ready Queue (never jumps directly to Running!).\n\n- **Running -> Terminated**: Process calls `exit()` or receives a fatal signal; resources are freed while exit status stays in PCB until parent `wait()`s.",
        keyDetails: [
          "**Illegal Direct Edges**: A **Waiting** process NEVER transitions directly to **Running**—it always returns to **Ready** first.",
          "**7-State Swap States**: Medium-term scheduler swaps **Blocked -> Suspended Blocked** (or **Ready -> Suspended Ready**) to disk when physical RAM is overcommitted."
        ],
        workedExample: {
          title: "State Trajectory of a File-Reading Process",
          scenario:
            "Process `P1` is spawned (`fork`), dispatched to Core 0, calls `read(fd, buf, 4096)` on a slow HDD, finishes reading, runs out its timer slice, and finally exits.",
          expectedOutcome:
            "`New` -> `Ready` -> `Running` -> `Blocked` (on `read`) -> `Ready` (on disk IRQ) -> `Running` -> `Ready` (timer preemption) -> `Running` -> `Terminated`."
        },
        visual: {
          title: "5-State Process Transition Graph",
          caption: "Blocked processes always return to Ready upon I/O completion—never directly to Running.",
          spec: {
            kind: "graph",
            directed: true,
            viewBoxWidth: 540,
            viewBoxHeight: 210,
            nodes: [
              { id: "new", x: 60, y: 85, label: "New" },
              { id: "ready", x: 185, y: 85, label: "Ready", sub: "In RAM Queue", highlight: "accent" },
              { id: "run", x: 350, y: 85, label: "Running", sub: "On CPU", highlight: "success" },
              { id: "wait", x: 268, y: 175, label: "Blocked", sub: "I/O Wait", highlight: "warn" },
              { id: "term", x: 480, y: 85, label: "Exit" }
            ],
            edges: [
              { from: "new", to: "ready", weight: "Admit" },
              { from: "ready", to: "run", weight: "Dispatch", highlight: true },
              { from: "run", to: "ready", weight: "Quantum" },
              { from: "run", to: "wait", weight: "I/O Req" },
              { from: "wait", to: "ready", weight: "IRQ Done", highlight: true },
              { from: "run", to: "term", weight: "exit()" }
            ]
          },
          components: [
            { label: "Ready Queue", desc: "Runnable processes resident in RAM awaiting a CPU core." },
            { label: "Blocked / Waiting Queue", desc: "Processes asleep on specific I/O devices or synchronization objects." },
            { label: "Scheduler Edges", desc: "Dispatch moves Ready->Running; Quantum expiry returns Running->Ready." }
          ],
          walkthroughSteps: [
            "`P1` is admitted from **New** to **Ready** and dispatched onto CPU (**Running**).",
            "`P1` calls `read()`, moving **Running -> Blocked** so another Ready job can use the CPU immediately.",
            "Disk IRQ moves `P1` **Blocked -> Ready**; later the dispatcher schedules `P1` again until `exit()` moves it to **Exit**."
          ]
        },
        examples: [
          {
            title: "Observing Linux Process States (`R`, `S`, `Z`) in Bash",
            description: "Inspecting live process state codes (`R` running/runnable, `S` interruptible sleep/blocked, `Z` zombie) via `ps`.",
            language: "bash",
            code: `sleep 2 &
ps -o pid,stat,comm -p $!
wait $!`,
            output: `  PID STAT COMMAND
 8412 S    sleep`
          }
        ],
        complexity: {
          notes: "State transitions are $O(1)$ queue pointer relinking between Ready, Device Wait, and Zombie lists."
        },
        prosCons: {
          advantages: [
            "Separating Ready vs Blocked avoids busy-waiting and maximizes CPU utilization",
            "Medium-term suspend states keep multiprogramming stable under RAM pressure"
          ],
          disadvantages: [
            "Frequent swapping between Ready and Suspended Ready degrades throughput (thrashing risk)"
          ],
          useCases: [
            "Every preemptive multitasking kernel (Linux `TASK_RUNNING`, `TASK_INTERRUPTIBLE`, `TASK_UNINTERRUPTIBLE`)"
          ]
        },
        examPoints: [
          "**Exam Trap**: Can a process transition directly from `Waiting/Blocked` to `Running`? **No**—it must enter `Ready` first and wait for the short-term scheduler.",
          "With $N$ CPU cores, at most **$N$** processes can be in the **Running** state simultaneously, while arbitrarily many can be Ready or Blocked."
        ],
        relatedConceptIds: ["os-process-management", "os-pcb", "os-context-switching"],
        quickRevision: [
          {
            id: "qr-os-state-1",
            type: "Technical",
            question: "Which scheduler moves a process from **Ready** to **Running**, and which moves it to **Suspended Ready**?",
            answer: "The **Short-Term Scheduler (CPU dispatcher)** moves Ready -> Running; the **Medium-Term Scheduler (swapper)** swaps Ready -> Suspended Ready.",
            explanation: "The Long-Term Scheduler only handles initial New -> Ready admission."
          },
          {
            id: "qr-os-state-2",
            type: "Scenario",
            question: "On a dual-core CPU with 20 active processes, what are the bounds on processes in the **Running** state?",
            answer: "Minimum **0** (all blocked/idle) and maximum **2** (one per physical/hardware core).",
            explanation: "All other runnable processes sit in the Ready queue."
          }
        ]
      },
      {
        id: "os-pcb",
        title: "Process Control Block (PCB)",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Kernel Bookkeeping",
        syllabusTags: ["Core CS Systems"],
        definition:
          "The **Process Control Block (PCB)** (called `task_struct` in Linux) is the kernel's per-process data structure storing every piece of state needed to pause, resume, schedule, and account for a process.",
        whyItExists:
          "When the CPU preempts Process A to run Process B, Process A's registers, instruction pointer, page-table root, and open files would be overwritten unless saved in a dedicated kernel record.",
        howItWorks:
          "- **Identity & State**: PID, PPID, UID/GID, and current state (`Ready`, `Running`, `Blocked`).\n\n- **CPU Context**: Saved **Program Counter (`RIP`)**, Stack Pointer (`RSP`), general-purpose registers, and condition flags (`RFLAGS`).\n\n- **Memory & Scheduling**: Page-table base register (`CR3`), memory limits, scheduling priority, CPU time used.\n\n- **I/O & Accounting**: Open File Descriptor table (`0=stdin, 1=stdout, 2=stderr...`), pending signals mask.",
        keyDetails: [
          "**Queue Nodes**: Ready and I/O wait queues link **PCB pointers** rather than copying entire process memories.",
          "**Kernel-Only Access**: PCBs reside in protected Ring 0 memory; user code accesses them indirectly via syscalls (`getpid()`, `/proc/<pid>`)."
        ],
        workedExample: {
          title: "Tracking `P1` Across a Timer Interrupt via Its PCB",
          scenario:
            "`P1` (`PID=104`) is executing instruction `0x4012a8` with `RAX=42`, `fd[3]=report.txt` when its 10 ms time slice expires.",
          expectedOutcome:
            "The kernel writes `RIP=0x4012a8`, `RAX=42`, and `state=READY` into `PCB[104]`, links `PCB[104]` onto the Ready Queue tail, and loads `PCB[108]` onto the CPU."
        },
        visual: {
          title: "Anatomy of a Process Control Block (PCB)",
          caption: "Scheduler queues simply chain pointers to PCBs stored in kernel RAM.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "id",
                title: "Identity & State",
                subtitle: "PID = 104 · PPID = 88",
                items: ["State: READY", "Priority / Nice = 0", "Exit Code"],
                tone: "accent"
              },
              {
                id: "cpu",
                title: "Saved CPU Context",
                subtitle: "Restored on Dispatch",
                items: ["PC (RIP) = 0x4012a8", "SP (RSP) = 0x7ffc..10", "RAX=42, RBX, RFLAGS"],
                tone: "success"
              },
              {
                id: "res",
                title: "Memory & I/O Tables",
                subtitle: "Address & Device State",
                items: ["CR3 -> Page Table", "FD[0..3] -> TTY/Files", "Signal Mask"],
                tone: "warn"
              }
            ],
            links: [
              { from: "id", to: "cpu", label: "Context Slot" },
              { from: "cpu", to: "res", label: "Resource Links" }
            ]
          },
          components: [
            { label: "Identity & State", desc: "PID, parent PID, scheduling state, and priority metadata." },
            { label: "Saved CPU Context", desc: "Exact register snapshot enabling seamless resumption after preemption." },
            { label: "Memory & I/O Tables", desc: "CR3 page directory pointer and open file descriptors." }
          ],
          walkthroughSteps: [
            "Timer interrupt fires while `PID 104` is at `RIP=0x4012a8`.",
            "Kernel saves `RIP`, `RSP`, and general registers into `PCB[104]`'s Saved CPU Context block.",
            "Kernel flips `PCB[104]` state to `READY` and preserves its `CR3` and `FD` links untouched until next dispatch."
          ]
        },
        examples: [
          {
            title: "Reading Kernel PCB Fields via `/proc/self/status`",
            description: "Linux exposes safe read-only summaries of a process's `task_struct` through `/proc`.",
            language: "bash",
            code: `grep -E '^(Name|State|Pid|PPid|Threads|voluntary_ctxt_switches):' /proc/$$/status`,
            output: `Name:	bash
State:	S (sleeping)
Pid:	5312
PPid:	5301
Threads:	1
voluntary_ctxt_switches:	48`
          }
        ],
        complexity: {
          notes: "PCB allocation/deallocation is $O(1)$ via kernel slab caches; Linux `task_struct` is typically ~6–9 KB per task."
        },
        prosCons: {
          advantages: [
            "Enables transparent preemption and time-sharing across arbitrary processes",
            "Queue operations relink lightweight pointers instead of moving process memory"
          ],
          disadvantages: [
            "Very large thread/process counts consume megabytes of pinned kernel slab RAM"
          ],
          useCases: [
            "Linux `task_struct`, Windows `EPROCESS`/`ETHREAD`, xv6 `struct proc`"
          ]
        },
        examPoints: [
          "The **PCB** is the single data structure that **uniquely represents a process** in the OS—two threads in the same process share memory/FDs but have distinct register/stack contexts (TCBs).",
          "Does the PCB contain the process's actual Heap/Stack arrays? **No**—it stores pointers/page-table bases (`CR3`, `RSP`) pointing to them."
        ],
        relatedConceptIds: ["os-process-states", "os-context-switching", "os-threads"],
        quickRevision: [
          {
            id: "qr-os-pcb-1",
            type: "Conceptual",
            question: "Name four critical fields stored inside every Process Control Block (PCB).",
            answer: "1. Process State & PID, 2. Program Counter & CPU Registers, 3. Memory-management info (Page Table base `CR3`), 4. Open File Descriptors & Scheduling Priority.",
            explanation: "These allow the OS to freeze and later resume the process seamlessly."
          },
          {
            id: "qr-os-pcb-2",
            type: "Technical",
            question: "In Linux, what is the kernel C struct implementing the PCB called?",
            answer: "`struct task_struct` (defined in `<linux/sched.h>`).",
            explanation: "Linux unifies processes and kernel threads as tasks, each represented by a `task_struct`."
          }
        ]
      },
      {
        id: "os-process-creation-term",
        title: "Process Creation & Termination (`fork`, `exec`, Zombies)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Fork, Exec & Zombies",
        syllabusTags: ["Core CS Systems"],
        definition:
          "POSIX creates new processes using **`fork()`** (cloning the caller via Copy-on-Write) and **`execve()`** (replacing the process image with a new program), while termination uses **`exit()`** and parent **`wait()`** to reap exit status and avoid **Zombie** processes.",
        whyItExists:
          "Separating `fork()` from `exec()` lets a shell set up I/O redirection (`dup2`), pipes, and environment variables in the child *before* loading the target executable.",
        howItWorks:
          "- **`fork()`**: Creates a child PCB and shares parent's RAM frames read-only using **Copy-on-Write (CoW)**—a frame is duplicated only when either process writes to it. Returns `0` in child, `child_pid` in parent.\n\n- **`execve()`**: Wipes old Text/Data/Heap/Stack and loads the new ELF binary into the same PID.\n\n- **Termination & Reaping**: When child calls `exit(code)`, its memory/FDs are freed, but its PCB stays in **Zombie (`Z`)** state holding `code` until the parent calls `wait()`/`waitpid()`.\n\n- **Orphan Process**: If the parent exits *first*, `PID 1` (`init`/`systemd`) adopts the child and automatically reaps it on exit.",
        keyDetails: [
          "**$2^n$ Formula**: $n$ consecutive unconditional `fork()` calls produce $2^n$ total processes ($2^n - 1$ new children).",
          "**Zombie vs Orphan**: A **Zombie** has already exited (`Z`) waiting to be reaped by a living parent; an **Orphan** is still running after its parent died."
        ],
        workedExample: {
          title: "Shell Spawning `/bin/date` via `fork()` -> `execvp()` -> `waitpid()`",
          scenario:
            "Parent shell (`PID 200`) forks a child (`PID 201`) to execute `/bin/date` and prints its exit code.",
          expectedOutcome:
            "`fork()` returns `201` to parent (which blocks in `waitpid`) and `0` to child. Child calls `execvp(\"date\", ...)` replacing its image, prints the date, calls `exit(0)`, enters brief `Z` state, sends `SIGCHLD`, and `waitpid` reaps `PID 201`."
        },
        visual: {
          title: "POSIX `fork()` -> `exec()` -> `wait()` Lifecycle",
          caption: "Copy-on-Write makes `fork()` fast; `waitpid()` prevents Zombie PCB accumulation.",
          spec: {
            kind: "sequence",
            actors: ["Parent (PID 200)", "Kernel", "Child (PID 201)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "fork()", note: "Clone PCB + CoW pages", tone: "accent" },
              { step: 2, from: 1, to: 0, label: "return 201", note: "Calls waitpid(201)", tone: "accent" },
              { step: 3, from: 1, to: 2, label: "return 0", note: "Child runs", tone: "success" },
              { step: 4, from: 2, to: 1, label: "execvp('/bin/date')", note: "Replace ELF image", tone: "warn" },
              { step: 5, from: 2, to: 1, label: "exit(0)", note: "Becomes Zombie (Z)", tone: "warn" },
              { step: 6, from: 1, to: 0, label: "SIGCHLD -> Reap PCB", note: "Returns status 0", tone: "success" }
            ]
          },
          components: [
            { label: "Copy-on-Write (`fork`)", desc: "Shares parent pages read-only until modified or replaced by `exec`." },
            { label: "Image Swap (`execvp`)", desc: "Loads new binary under the exact same `PID 201`." },
            { label: "Reaping (`waitpid`)", desc: "Reads child exit status and frees the Zombie PCB slot." }
          ],
          walkthroughSteps: [
            "Parent calls `fork()`; Kernel creates `PID 201` with CoW page references and returns `201` to parent, `0` to child.",
            "Parent blocks in `waitpid(201)` while Child replaces its memory image via `execvp('/bin/date')`.",
            "Child finishes with `exit(0)`, momentarily enters Zombie (`Z`) state, and is cleanly reaped when Kernel wakes `waitpid()`."
          ]
        },
        examples: [
          {
            title: "Fork-Exec-Wait Pattern in C",
            description: "Spawning a child process cleanly without creating persistent zombies.",
            language: "c",
            code: `#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        char *args[] = {"echo", "Hello from child", NULL};
        execvp("echo", args);
        _exit(127); /* only reached if exec fails */
    }
    int status = 0;
    waitpid(pid, &status, 0);
    printf("Parent reaped %d, exit=%d\\n", pid, WEXITSTATUS(status));
    return 0;
}`,
            output: `Hello from child
Parent reaped 9142, exit=0`
          }
        ],
        complexity: {
          notes: "With Copy-on-Write, `fork()` copies only page tables ($O(\\text{num\\_pte})$), not physical RAM frames, avoiding wasted copies right before `exec()`."
        },
        prosCons: {
          advantages: [
            "Allows clean pre-`exec` setup of file descriptors, pipes, and user IDs in the child",
            "Copy-on-Write makes process spawning fast even for large parent heaps"
          ],
          disadvantages: [
            "Forgetting `wait()` leaks Zombie PIDs until the system PID table fills up",
            "Even CoW page-table duplication can stall ultra-large multi-GB processes (`vfork`/`posix_spawn` help)"
          ],
          useCases: [
            "UNIX shells (`bash`/`zsh`), pre-fork worker pools (`nginx`, `gunicorn`), container runtimes"
          ]
        },
        examPoints: [
          "If a process runs `fork(); fork(); fork();` (3 sequential forks), how many **total processes** and **new child processes** are created? **8 total**, **7 children**.",
          "Calling `kill -9` on a **Zombie (`Z`)** process does nothing because it is already dead—you must make its **parent** call `wait()` (or kill the parent so `init` adopts and reaps it)."
        ],
        relatedConceptIds: ["os-process-states", "os-pcb", "os-system-calls"],
        quickRevision: [
          {
            id: "qr-os-fork-1",
            type: "Output-Based",
            question: "How many times does `Hello` print in: `fork(); if (fork() == 0) fork(); printf(\"Hello\\n\");`?",
            codeSnippet: {
              language: "c",
              code: `fork();
if (fork() == 0)
    fork();
printf("Hello\\n");`
            },
            answer: "**6 times**.",
            explanation: "First `fork()` yields 2 processes. Second `fork()` runs in both -> 4 processes (2 parents receive >0, 2 children receive 0). Only the 2 children enter `if` and call the third `fork()` -> +2 new processes = 6 total."
          },
          {
            id: "qr-os-fork-2",
            type: "Comparison",
            question: "What is the exact difference between a **Zombie** process and an **Orphan** process?",
            answer: "A **Zombie** has already terminated (`exit()`) but still holds a PCB entry because its living parent has not called `wait()`; an **Orphan** is still alive whose parent exited first, so `PID 1` adopts it.",
            explanation: "Zombies occupy a PID table slot with zero RAM; orphans continue executing normally."
          }
        ]
      },
      {
        id: "os-context-switching",
        title: "Context Switching & Dispatcher Overhead",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Dispatcher Overhead",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **Context Switch** is the kernel operation of saving the CPU register state of the currently running process into its PCB, updating scheduler queues, and restoring the saved state and memory context of the next selected process onto the CPU.",
        whyItExists:
          "Multitasking requires sharing limited CPU cores among many processes. Without context switching, a single CPU-bound or blocked program would monopolize the core until completion.",
        howItWorks:
          "- **1. Trap / Interrupt Entry**: Timer IRQ or blocking syscall suspends `P1` and enters Ring 0.\n\n- **2. Save `P1` Context**: Kernel pushes `P1`'s `RIP`, `RSP`, `RFLAGS`, and general/SIMD registers into `PCB_1`, and marks `P1` Ready or Blocked.\n\n- **3. Scheduler Pick**: Short-term scheduler picks `P2` from the Ready Queue.\n\n- **4. Restore `P2` Context**: Kernel switches `CR3` (page-table base, flushing non-PCID TLB entries), loads `P2`'s registers from `PCB_2`, and executes `IRET`/`SYSRET`.",
        keyDetails: [
          "**Pure Overhead**: During the switch window (typically 1–10 microseconds direct + cold cache/TLB miss penalty afterward), the CPU performs **zero useful user computation**.",
          "**Process vs Thread Switch**: Switching threads within the **same process** keeps `CR3` unchanged (preserving TLB entries!), making it significantly faster than switching processes."
        ],
        workedExample: {
          title: "Calculating Effective CPU Utilization with Context-Switch Overhead",
          scenario:
            "A Round-Robin system uses quantum $q = 19\\text{ ms}$ and every context switch takes $s = 1\\text{ ms}$.",
          expectedOutcome:
            "Out of every $20\\text{ ms}$ cycle, $19\\text{ ms}$ is useful work and $1\\text{ ms}$ is overhead, yielding $\\frac{19}{20} = 95\\%$ useful CPU efficiency (5% lost to switching)."
        },
        visual: {
          title: "Dispatcher Context Switch Sequence (`P1 -> P2`)",
          caption: "The OS spends pure overhead time saving PCB_1, swapping CR3, and restoring PCB_2.",
          spec: {
            kind: "sequence",
            actors: ["Process P1", "OS Kernel / Dispatcher", "Process P2"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Timer IRQ / I/O Trap", note: "P1 pauses", tone: "warn" },
              { step: 2, from: 1, to: 1, label: "Save regs + PC -> PCB_1", note: "Overhead starts", tone: "error" },
              { step: 3, from: 1, to: 1, label: "Switch CR3 & load PCB_2", note: "TLB/cache impact", tone: "error" },
              { step: 4, from: 1, to: 2, label: "IRET -> Dispatch P2", note: "P2 resumes", tone: "success" },
              { step: 5, from: 2, to: 1, label: "P2 runs until next trap", note: "Useful work", tone: "accent" }
            ]
          },
          components: [
            { label: "Save (`PCB_1`)", desc: "Stores registers, stack pointer, and PC before another process overwrites CPU state." },
            { label: "Address Space Switch (`CR3`)", desc: "Updates MMU page directory; may trigger cold TLB and L1/L2 cache misses." },
            { label: "Restore (`PCB_2`)", desc: "Restores next job's registers and resumes execution at its saved PC." }
          ],
          walkthroughSteps: [
            "`P1` is interrupted by the timer tick and enters the kernel dispatcher.",
            "Dispatcher writes `P1`'s active registers into `PCB_1`, moves `PCB_1` to Ready, and switches `CR3` to `P2`'s page table.",
            "Dispatcher loads `P2`'s saved registers from `PCB_2` and jumps to `P2`'s saved instruction pointer."
          ]
        },
        examples: [
          {
            title: "Measuring Voluntary vs Involuntary Context Switches on Linux",
            description: "Using `getrusage()` in C to inspect how many times the OS switched our process off the CPU.",
            language: "c",
            code: `#include <stdio.h>
#include <sys/resource.h>
#include <unistd.h>

int main(void) {
    struct rusage ru;
    usleep(1000); /* Forces a voluntary context switch while sleeping */
    getrusage(RUSAGE_SELF, &ru);
    printf("Voluntary switches: %ld\\nInvoluntary switches: %ld\\n",
           ru.ru_nvcsw, ru.ru_nivcsw);
    return 0;
}`,
            output: `Voluntary switches: 1
Involuntary switches: 0`
          }
        ],
        complexity: {
          notes: "Direct register save/restore is $O(1)$ (~1–5 $\\mu$s); indirect working-set cache refill overhead can reach tens of microseconds depending on cache footprint."
        },
        prosCons: {
          advantages: [
            "Enables responsive multitasking and fair time-slicing across processes"
          ],
          disadvantages: [
            "Pure overhead: excessive switching (too small a quantum) destroys throughput",
            "Evicts warm L1/L2 cache lines and TLB translations (indirect penalty)"
          ],
          useCases: [
            "CPU scheduling quantum tuning, kernel thread pools, hardware-assisted PCID TLB tagging"
          ]
        },
        examPoints: [
          "**Direct vs Indirect Cost**: Direct cost = saving/restoring registers in PCB; Indirect cost = **cold CPU caches and TLB misses** when the new process begins executing.",
          "A **mode switch** (User -> Kernel during a fast syscall like `getpid()`) does **NOT** automatically force a full **context switch** to another process."
        ],
        relatedConceptIds: ["os-pcb", "os-process-states", "os-sched-round-robin"],
        quickRevision: [
          {
            id: "qr-os-ctx-1",
            type: "Comparison",
            question: "Does every **mode switch** (User -> Kernel) cause a **context switch**?",
            answer: "No. A mode switch simply changes CPU privilege (`Ring 3 -> Ring 0`) to service a syscall or interrupt for the *same* process; a context switch swaps the entire running process on the CPU.",
            explanation: "A context switch requires a mode switch first, but a fast non-blocking syscall returns to the same process without switching contexts."
          },
          {
            id: "qr-os-ctx-2",
            type: "Technical",
            question: "Why is switching between two **threads of the same process** faster than switching between two separate **processes**?",
            answer: "Peer threads share the same virtual address space (`CR3`), so the MMU does **not** flush the TLB on a same-process thread switch.",
            explanation: "Only general registers, PC, and stack pointer need to be swapped."
          }
        ]
      },
      {
        id: "os-threads",
        title: "Threads: Shared Address Space vs Private Context",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Thread Abstraction",
        syllabusTags: ["Core CS Systems"],
        definition:
          "A **Thread** (lightweight process) is the smallest unit of CPU scheduling within a process, possessing its own **Thread ID (TID), Program Counter, Register Set, and Stack**, while sharing the parent process's **Text, Data, Heap, and Open Files**.",
        whyItExists:
          "Spawning a full process for every incoming HTTP request or UI render task duplicates page tables and forces expensive IPC. Threads let concurrent tasks share in-memory data structures at pointer speed.",
        howItWorks:
          "- **Shared Resources**: Code (Text), globals/statics (Data/BSS), dynamic allocations (`malloc` Heap), open file descriptors, and signal handlers belong to the whole process.\n\n- **Per-Thread Private State (TCB)**: Each thread holds its own execution stack (local variables/call frames), `RIP`, `RSP`, CPU registers, and thread-local storage (`__thread`).\n\n- **4 Benefits**: (1) **Responsiveness** (UI stays responsive while worker blocks); (2) **Resource Sharing** (zero-copy heap access); (3) **Economy** (~10x–30x faster creation/switch than `fork`); (4) **Scalability** across multi-core CPUs.",
        keyDetails: [
          "**Failure Propagation**: Because threads share one address space, a segfault or unhandled `exit()` in *one* thread terminates the **entire process**.",
          "**Synchronization Need**: Shared Heap/Data creates **race conditions** unless guarded by mutexes or atomic operations."
        ],
        workedExample: {
          title: "Web Server Worker Threads Accessing Shared Cache",
          scenario:
            "A multi-threaded server spawns `T1` and `T2` inside one process holding an in-memory `cache` hash table on the Heap.",
          expectedOutcome:
            "`T1` and `T2` read `cache` directly via pointers without pipes or sockets, while `T1`'s local variable `req_id` lives safely on `T1`'s private stack and `T2`'s `req_id` on `T2`'s stack."
        },
        visual: {
          title: "Multi-Threaded Process Memory Model",
          caption: "Peer threads share Code, Data, Heap, and Files while keeping private Stacks, Registers, and PCs.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "shared",
                title: "Shared Process Resources (Identical CR3)",
                subtitle: "Accessible by all threads in the process",
                items: ["Text (Code)", "Data & BSS (Globals)", "Heap (`malloc`/`new`) & Open FDs"],
                tone: "success"
              },
              {
                id: "t1",
                title: "Thread 1 (TCB 1)",
                subtitle: "Private Execution Context",
                items: ["PC_1 · Registers_1", "Private Stack 1"],
                tone: "accent"
              },
              {
                id: "t2",
                title: "Thread 2 (TCB 2)",
                subtitle: "Private Execution Context",
                items: ["PC_2 · Registers_2", "Private Stack 2"],
                tone: "warn"
              }
            ],
            links: [
              { from: "t1", to: "shared", label: "Direct Heap/Code Access", bidirectional: true },
              { from: "t2", to: "shared", label: "Direct Heap/Code Access", bidirectional: true }
            ]
          },
          components: [
            { label: "Shared Process Space", desc: "All threads read/write the exact same virtual Data, Heap, and FD table." },
            { label: "Private TCB & Stack", desc: "Each thread runs independently with its own call frames, PC, and registers." }
          ],
          walkthroughSteps: [
            "Process loads Text, Data, and a shared Heap cache under a single virtual address space (`CR3`).",
            "`Thread 1` and `Thread 2` maintain separate Stacks and Program Counters so they can execute different functions simultaneously on different CPU cores.",
            "Both threads dereference pointers into the shared Heap without kernel IPC, requiring mutexes for concurrent writes."
          ]
        },
        examples: [
          {
            title: "POSIX `pthread` Sharing Heap Data with Private Stacks",
            description: "Two threads run concurrently, sharing global memory while maintaining distinct local variables.",
            language: "c",
            code: `#include <pthread.h>
#include <stdio.h>

int shared_val = 100; /* Shared Data segment */

void *worker(void *arg) {
    int local_id = *(int *)arg; /* Private per-thread stack */
    printf("Thread %d sees shared_val=%d at %p\\n",
           local_id, shared_val, (void *)&shared_val);
    return NULL;
}

int main(void) {
    pthread_t t1, t2;
    int id1 = 1, id2 = 2;
    pthread_create(&t1, NULL, worker, &id1);
    pthread_create(&t2, NULL, worker, &id2);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    return 0;
}`,
            output: `Thread 1 sees shared_val=100 at 0x55d8a1204010
Thread 2 sees shared_val=100 at 0x55d8a1204010`
          }
        ],
        complexity: {
          notes: "Thread creation allocates only a small stack + TCB (~10–30 $\\mu$s), far faster than full process page-table setup."
        },
        prosCons: {
          advantages: [
            "Zero-copy communication through shared Heap and Data segments",
            "Fast creation, termination, and same-process context switching",
            "True parallel speedup on multi-core processors"
          ],
          disadvantages: [
            "Shared state introduces race conditions and deadlocks",
            "No memory isolation between peer threads—one bad pointer crashes all threads"
          ],
          useCases: [
            "Web servers, parallel numerical computing, responsive GUI event + background worker threads"
          ]
        },
        examPoints: [
          "**Shared across threads**: Code (Text), Data, Heap, Open Files, Global Variables. **Private per thread**: Stack, Registers, Program Counter (PC), Thread ID, `errno`.",
          "In a **single-core** machine, multithreading improves **responsiveness** when one thread blocks on I/O, though CPU-bound speed does not exceed 1 core."
        ],
        relatedConceptIds: ["os-user-level-threads", "os-kernel-level-threads", "os-multithreading-models"],
        quickRevision: [
          {
            id: "qr-os-thr-1",
            type: "Technical",
            question: "Which components are **private** to each thread, and which are **shared** across threads of the same process?",
            answer: "**Private**: Program Counter, CPU Registers, Stack, TID. **Shared**: Text (Code), Data/BSS, Heap, Open File Descriptors, Address Space (`CR3`).",
            explanation: "Private stacks prevent function calls in one thread from overwriting another thread's local variables."
          },
          {
            id: "qr-os-thr-2",
            type: "Scenario",
            question: "If Thread 1 inside a process executes `exit(0)` (not `pthread_exit`), what happens to Thread 2?",
            answer: "The **entire process** terminates immediately, killing Thread 2 as well.",
            explanation: "`exit()` tears down the shared process; `pthread_exit()` terminates only the calling thread."
          }
        ]
      },
      {
        id: "os-user-level-threads",
        title: "User-Level Threads (ULT)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Thread Implementation",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**User-Level Threads (ULTs)** are managed entirely by a user-space runtime library (without kernel knowledge), allowing ultra-fast thread creation and switching in Ring 3 while appearing to the OS kernel as a single schedulable process.",
        whyItExists:
          "Invoking a kernel trap (`SYSCALL`) for every tiny coroutine or fiber switch wastes thousands of CPU cycles. User-space schedulers switch between thousands of lightweight tasks in a few nanoseconds.",
        howItWorks:
          "- **User-Space Runqueue**: The thread library (e.g., POSIX user threads, fibers, early green threads) maintains TCBs and stacks inside user Heap memory.\n\n- **Zero-Trap Switching**: `yield()` saves callee-saved registers and swaps the stack pointer (`RSP`) purely in Ring 3—no kernel transition.\n\n- **Fatal Limitation (Blocking Syscall)**: Because the kernel only sees **one** process/KLT, if any ULT executes a blocking `read()`, the kernel puts the **entire process** to sleep, stalling every other ready ULT.\n\n- **No Multi-Core Parallelism**: The OS kernel can schedule that single kernel entity on only **one CPU core** at a time.",
        keyDetails: [
          "**Speed**: ULT switching can be 10x–100x faster than KLT switching (nanoseconds vs microseconds).",
          "**Cooperative Scheduling**: Without OS timer preemption per ULT, a CPU-bound ULT must yield voluntarily (or rely on non-blocking I/O + user signals)."
        ],
        workedExample: {
          title: "Blocking `read()` Stalling 4 User-Level Threads",
          scenario:
            "A process runs 4 ULTs (`T1..T4`) mapped onto 1 Kernel Thread. `T1` calls a blocking disk `read()`, while `T2, T3, T4` have CPU work ready.",
          expectedOutcome:
            "The OS kernel sees only 1 kernel task and marks the entire process `Blocked`, starving `T2, T3, T4` until `T1`'s disk I/O finishes."
        },
        visual: {
          title: "User-Level Threads (ULT) Over Single Kernel Entity",
          caption: "All ULTs multiplex in Ring 3 over one kernel thread; one blocking syscall freezes the whole process.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "ults",
                title: "User-Space Thread Library (Ring 3)",
                subtitle: "T1 · T2 · T3 · T4",
                items: ["Fast Ring 3 context switch (ns)", "Library scheduler unseen by OS"],
                tone: "accent"
              },
              {
                id: "klt",
                title: "Single Kernel Execution Entity (Ring 0)",
                subtitle: "1 PCB / 1 Kernel Thread",
                items: ["Runs on max 1 CPU core", "Blocking syscall freezes ALL ULTs"],
                tone: "warn"
              }
            ],
            links: [
              { from: "ults", to: "klt", label: "Multiplexed 4 -> 1" }
            ]
          },
          components: [
            { label: "User-Space Thread Library", desc: "Creates, switches, and schedules ULT stacks purely inside user memory." },
            { label: "Single Kernel Entity", desc: "Kernel schedules only one task; unaware of T1..T4." }
          ],
          walkthroughSteps: [
            "User library creates `T1..T4` in nanoseconds without any `SYSCALL` trap.",
            "Switching `T1 -> T2` swaps registers and stack pointer entirely inside Ring 3.",
            "When `T1` invokes a blocking `read()`, the OS blocks the single Kernel Entity—stalling `T2..T4` too."
          ]
        },
        examples: [
          {
            title: "Cooperative User-Space Context Switch Concept (`ucontext`)",
            description: "POSIX `swapcontext` switches execution stacks in user space (shown conceptually without kernel thread creation).",
            language: "c",
            code: `#include <stdio.h>
#include <ucontext.h>

ucontext_t ctx_main, ctx_ult;
char ult_stack[8192];

void ult_fn(void) {
    printf("Inside User-Level Thread!\\n");
    setcontext(&ctx_main);
}

int main(void) {
    getcontext(&ctx_ult);
    ctx_ult.uc_stack.ss_sp = ult_stack;
    ctx_ult.uc_stack.ss_size = sizeof(ult_stack);
    makecontext(&ctx_ult, ult_fn, 0);
    swapcontext(&ctx_main, &ctx_ult);
    printf("Back in main ULT.\\n");
    return 0;
}`,
            output: `Inside User-Level Thread!
Back in main ULT.`
          }
        ],
        complexity: {
          notes: "ULT creation and switch are $O(1)$ purely in user space (~10–50 ns), but parallelism is capped at 1 core under pure M:1 ULT."
        },
        prosCons: {
          advantages: [
            "Ultra-fast thread creation and switching without kernel traps",
            "OS-independent: works even on kernels without native thread support",
            "Customizable application-specific scheduling policy"
          ],
          disadvantages: [
            "One blocking system call blocks every thread in the process",
            "Cannot exploit multi-core CPUs in pure Many-to-One mode"
          ],
          useCases: [
            "Modern async coroutines / fibers combined with non-blocking `epoll`/`io_uring` (Node/Tokio/Kotlin coroutines)"
          ]
        },
        examPoints: [
          "Pure **User-Level Threads** cannot achieve **true multi-core parallelism** because the OS kernel sees only a single process/thread.",
          "If a ULT takes a **page fault**, the OS blocks the entire process just like a blocking syscall."
        ],
        relatedConceptIds: ["os-threads", "os-kernel-level-threads", "os-multithreading-models"],
        quickRevision: [
          {
            id: "qr-os-ult-1",
            type: "Technical",
            question: "Why is a context switch between two **User-Level Threads** much faster than between two **Kernel-Level Threads**?",
            answer: "ULT switching occurs completely in **Ring 3 (User Mode)** via library register/stack swaps without trapping into Ring 0 Kernel Mode.",
            explanation: "Zero `SYSCALL` overhead and zero kernel scheduler locks."
          },
          {
            id: "qr-os-ult-2",
            type: "Scenario",
            question: "You run 8 CPU-bound User-Level Threads (pure Many-to-One) on an 8-core CPU. What is the maximum speedup?",
            answer: "**1x** (no multi-core speedup), because the kernel only schedules the single underlying process onto one core at a time.",
            explanation: "True multi-core execution requires Kernel-Level Threads (1:1 or M:N)."
          }
        ]
      },
      {
        id: "os-kernel-level-threads",
        title: "Kernel-Level Threads (KLT)",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Thread Implementation",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Kernel-Level Threads (KLTs)** are threads directly created, tracked, and scheduled by the OS kernel (`clone()` on Linux NPTL, Win32 threads on Windows), enabling true multi-core parallelism and independent blocking.",
        whyItExists:
          "Modern CPUs scale through multiple cores rather than clock frequency. Applications need kernel-visible threads so the OS scheduler can dispatch different threads of the same process onto separate cores simultaneously.",
        howItWorks:
          "- **Kernel TCB**: Each KLT gets its own kernel `task_struct` (with shared `mm_struct` virtual memory and `files_struct` FD table via `CLONE_VM | CLONE_FILES`).\n\n- **Multi-Core Dispatch**: The OS short-term scheduler places independent KLTs onto Core 0, Core 1, Core 2 concurrently.\n\n- **Isolated Blocking**: If `KLT-1` blocks on a disk `read()` or page fault, the kernel simply puts `KLT-1` in `Blocked` while `KLT-2` keeps running.\n\n- **Cost**: Every thread creation, join, and switch requires a Ring 3 <-> Ring 0 transition.",
        keyDetails: [
          "**Linux NPTL**: POSIX `pthread_create()` maps 1:1 to a kernel `clone()` task sharing memory and file tables.",
          "**Preemption**: Kernel timer ticks preempt individual KLTs fairly without needing cooperative `yield()`."
        ],
        workedExample: {
          title: "4-Thread Parallel Image Filter on a Quad-Core CPU",
          scenario:
            "A C program spawns 4 `pthread` KLTs (`T0..T3`), where `T0` encounters a slow disk read while `T1..T3` filter image quadrants.",
          expectedOutcome:
            "The OS schedules `T1, T2, T3` concurrently onto Cores 1, 2, 3 while only `T0` waits on Core 0's disk IRQ—achieving near-3x active parallel work even during `T0`'s block."
        },
        visual: {
          title: "Kernel-Level Threads (1:1) Across Multi-Core CPUs",
          caption: "Each thread has kernel visibility, so blocking T0 never stalls T1 or T2 on other CPU cores.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "t0",
                title: "KLT 0 (Blocked)",
                subtitle: "Disk read() Wait",
                items: ["Kernel marks T0 Blocked", "Other threads unaffected"],
                tone: "warn"
              },
              {
                id: "t1",
                title: "KLT 1 (Running)",
                subtitle: "Dispatched to Core 1",
                items: ["True parallel execution", "Preempted by kernel timer"],
                tone: "success"
              },
              {
                id: "t2",
                title: "KLT 2 (Running)",
                subtitle: "Dispatched to Core 2",
                items: ["Shares Heap/FDs with T0, T1", "Separate kernel stack"],
                tone: "accent"
              }
            ],
            links: [
              { from: "t0", to: "t1", label: "Shared Process Memory", bidirectional: true },
              { from: "t1", to: "t2", label: "Shared Process Memory", bidirectional: true }
            ]
          },
          components: [
            { label: "KLT 0 (Blocked)", desc: "Blocked on kernel I/O queue without freezing peer threads." },
            { label: "KLT 1 & KLT 2 (Running)", desc: "Scheduled independently by OS across separate hardware cores." }
          ],
          walkthroughSteps: [
            "App calls `pthread_create()`, invoking `clone()` syscall to register 3 KLTs in the kernel.",
            "`KLT 0` blocks on `read()`; the kernel puts only `KLT 0` to sleep.",
            "Kernel scheduler dispatches `KLT 1` and `KLT 2` simultaneously onto Core 1 and Core 2."
          ]
        },
        examples: [
          {
            title: "Inspecting Kernel Thread IDs (`LWP` / `SPID`) on Linux",
            description: "Using `ps -L` to verify that a multithreaded process has multiple kernel-scheduled LWPs.",
            language: "bash",
            code: `# Show Kernel Lightweight Processes (LWP) for a multi-threaded PID
ps -L -o pid,lwp,psr,stat,comm -p 1`,
            output: `  PID   LWP PSR STAT COMMAND
    1     1   0 Ss   systemd`
          }
        ],
        complexity: {
          notes: "KLT creation/switch requires Ring 0 traps (~10–30 $\\mu$s creation, ~1–3 $\\mu$s switch) and ~8–16 KB kernel stack per thread."
        },
        prosCons: {
          advantages: [
            "True multi-core parallelism for CPU-bound workloads",
            "Blocking syscall or page fault in one thread does not stall peer threads"
          ],
          disadvantages: [
            "Higher creation and context-switch overhead than ULTs due to Ring 0 traps",
            "Spawning 100,000+ KLTs consumes gigabytes of stack and kernel memory"
          ],
          useCases: [
            "Linux `pthreads`, Windows Win32 Threads, Java Platform Threads, CPU-parallel C++/Rust workloads"
          ]
        },
        examPoints: [
          "On modern Linux (NPTL) and Windows, **1:1 Kernel-Level Threads** are the standard OS thread implementation.",
          "If a process has 1,000 KLTs, the kernel maintains 1,000 kernel stacks and scheduling entries—one reason **thread pools** bound KLT counts."
        ],
        relatedConceptIds: ["os-user-level-threads", "os-multithreading-models", "os-threads"],
        quickRevision: [
          {
            id: "qr-os-klt-1",
            type: "Comparison",
            question: "Compare **ULT** vs **KLT** when one thread invokes a blocking `read()` syscall.",
            answer: "Under pure **ULT**, the entire process blocks; under **KLT**, only the calling thread blocks while sibling KLTs continue executing.",
            explanation: "The kernel tracks each KLT individually in its wait/ready queues."
          },
          {
            id: "qr-os-klt-2",
            type: "Technical",
            question: "Why do high-concurrency servers often limit KLT counts with a **Thread Pool** instead of spawning 50,000 KLTs?",
            answer: "Each KLT consumes kernel stack memory + `task_struct` RAM and causes heavy kernel scheduling/context-switch thrashing at 50,000 threads.",
            explanation: "Bounding KLTs to ~$N_{\\text{cores}}$ or using M:N goroutines avoids scheduler overhead."
          }
        ]
      },
      {
        id: "os-multithreading-models",
        title: "Multithreading Models (M:1, 1:1, M:N)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Thread Mapping Models",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Multithreading Models** define how **User-Level Threads (ULTs)** are mapped onto **Kernel-Level Threads (KLTs)**: **Many-to-One ($M:1$)**, **One-to-One ($1:1$)**, and **Many-to-Many ($M:N$)**.",
        whyItExists:
          "Apps want both the lightweight scalability of thousands of user tasks (ULTs) and the multi-core non-blocking power of kernel threads (KLTs). Different mappings trade simplicity against scalability.",
        howItWorks:
          "- **Many-to-One ($M:1$)**: $M$ user threads share 1 KLT. Ultra-fast user switching, zero multi-core parallelism, one blocking syscall freezes all.\n\n- **One-to-One ($1:1$)**: Every user thread binds to 1 dedicated KLT (Linux `pthreads`, Windows, Java platform threads). Full multi-core parallelism and isolated blocking, bounded by KLT memory/trap cost.\n\n- **Many-to-Many ($M:N$)**: $M$ user tasks (e.g., 100,000 Go goroutines or Java Virtual Threads) multiplex over $N$ KLTs ($N \\le M$, typically $N = \\text{cores}$). Combines lightweight Ring 3 switching with multi-core execution.",
        keyDetails: [
          "**Two-Level Variant**: $M:N$ plus the ability to pin critical user threads directly $1:1$ to a dedicated KLT.",
          "**Modern Dominance**: OS kernels settled on **$1:1$** for simplicity/hardware speed, while language runtimes (Go, Erlang, Java Project Loom) build **$M:N$** schedulers on top of $1:1$ OS threads."
        ],
        workedExample: {
          title: "Running 10,000 Concurrent Connections Across 4 CPU Cores",
          scenario:
            "Compare handling 10,000 lightweight tasks on a 4-core CPU under $M:1$, $1:1$, and $M:N$ ($M=10000, N=4$).",
          expectedOutcome:
            "$M:1$ uses only 1 core and stalls on blocking I/O; $1:1$ runs on all 4 cores but allocates 10,000 kernel stacks (~80 MB+); $M:N$ maps 10,000 tiny 2 KB goroutines onto 4 KLTs across all 4 cores with minimal kernel overhead."
        },
        visual: {
          title: "Thread Mapping Models: M:1 vs 1:1 vs M:N",
          caption: "M:N multiplexes many lightweight user tasks across a bounded pool of kernel threads.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "m1",
                title: "Many-to-One (M:1)",
                subtitle: "M ULTs -> 1 KLT",
                items: ["1 core max", "1 syscall blocks all", "Fast Ring 3 switch"],
                tone: "warn"
              },
              {
                id: "oneone",
                title: "One-to-One (1:1)",
                subtitle: "1 ULT <-> 1 KLT",
                items: ["Linux NPTL / Win32", "Full multi-core speed", "Higher KLT memory cost"],
                tone: "accent"
              },
              {
                id: "mn",
                title: "Many-to-Many (M:N)",
                subtitle: "M ULTs -> N KLTs",
                items: ["Go Goroutines / Loom", "Multi-core + cheap tasks", "Complex runtime scheduler"],
                tone: "success"
              }
            ]
          },
          components: [
            { label: "Many-to-One", desc: "Pure user-space threading; simple but cannot parallelize across cores." },
            { label: "One-to-One", desc: "OS standard; straightforward kernel scheduling per thread." },
            { label: "Many-to-Many", desc: "Language runtimes schedule huge task counts over $N \\approx \\text{CPU cores}$ KLTs." }
          ],
          walkthroughSteps: [
            "In **M:1**, 10,000 ULTs funnel into 1 KLT—any blocking I/O halts all 10,000.",
            "In **1:1**, each thread gets its own KLT—runs on all cores, though 10,000 KLTs strain kernel RAM.",
            "In **M:N**, 10,000 user tasks run across $N=4$ KLTs; if one task blocks in a syscall, the runtime hands off or spawns another KLT."
          ]
        },
        comparisonTable: {
          title: "M:1 vs 1:1 vs M:N Thread Models",
          headers: ["Model", "Multi-Core Parallelism", "Blocking Behavior", "Creation / Switch Cost", "Real Examples"],
          rows: [
            ["Many-to-One (M:1)", "No (1 core max)", "Blocks entire process", "Very Low (Ring 3)", "GNU Pth, early Green Threads"],
            ["One-to-One (1:1)", "Yes", "Only calling thread blocks", "Moderate (Ring 0)", "Linux `pthreads`, Windows"],
            ["Many-to-Many (M:N)", "Yes", "Runtime parks task, KLT stays active", "Low (User runtime)", "Go Goroutines, Java Virtual Threads"]
          ]
        },
        examples: [
          {
            title: "Checking System Thread Limit (`threads-max`) on Linux (1:1 Model)",
            description: "Because Linux uses 1:1 KLTs, the kernel enforces a system-wide cap on concurrent threads.",
            language: "bash",
            code: `cat /proc/sys/kernel/threads-max
ulimit -u`,
            output: `127430
63715`
          }
        ],
        complexity: {
          notes: "$1:1$ memory footprint scales as $O(M)$ kernel stacks; $M:N$ scales kernel resources as $O(N)$ where $N \\ll M$."
        },
        prosCons: {
          advantages: [
            "1:1 gives straightforward, preemptive OS multi-core scaling",
            "M:N supports hundreds of thousands of concurrent tasks cleanly"
          ],
          disadvantages: [
            "M:N user+kernel scheduler coordination is complex (Scheduler Activations)"
          ],
          useCases: [
            "1:1 for OS-level C/C++ engines; M:N for high-concurrency network services (Go, Tokio, Erlang)"
          ]
        },
        examPoints: [
          "Linux (`NPTL`) and Windows implement the **One-to-One (1:1)** model natively in the OS kernel.",
          "In **Many-to-Many ($M:N$)**, $N$ can be less than or equal to $M$ ($N \\le M$); if $N=1$ it degenerates to $M:1$."
        ],
        relatedConceptIds: ["os-user-level-threads", "os-kernel-level-threads", "os-threads"],
        quickRevision: [
          {
            id: "qr-os-mt-1",
            type: "Comparison",
            question: "Which multithreading model gives **both** multi-core parallelism and millions of lightweight tasks without allocating millions of kernel stacks?",
            answer: "**Many-to-Many ($M:N$)** (e.g., Go goroutines or Java Virtual Threads multiplexed over $N$ kernel threads).",
            explanation: "User tasks use tiny growable stacks in Ring 3 while $N$ KLTs keep all CPU cores busy."
          },
          {
            id: "qr-os-mt-2",
            type: "Technical",
            question: "Which multithreading model is natively used by Linux `pthreads` (NPTL) and Windows?",
            answer: "**One-to-One (1:1)**.",
            explanation: "Every `pthread_create` creates one kernel-scheduled task via `clone()`."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // TOPIC 3: CPU Scheduling Algorithms (9 concepts)
  // ============================================================================
  {
    id: "os-t-cpu-scheduling",
    title: "3. CPU Scheduling Algorithms",
    moduleId: "os-mod-process",
    moduleTitle: "Module 2 · Processes, Threads & Scheduling",
    summary:
      "CPU scheduling architecture, completion/turnaround/waiting/response formulas, FCFS, SJF, SRTF, Priority with Aging, Round Robin, MLQ, and MLFQ.",
    concepts: [
      {
        id: "os-cpu-scheduling",
        title: "CPU Scheduling Overview & Preemption",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Scheduler Architecture",
        syllabusTags: ["Core CS Systems"],
        interactiveType: "cpu-scheduling",
        definition:
          "**CPU Scheduling** is the OS subsystem that selects which process or thread in the **Ready Queue** receives a CPU core next, maximizing utilization and responsiveness across alternating **CPU bursts** and **I/O bursts**.",
        whyItExists:
          "Processes alternate between short bursts of CPU math and long waits for disk/network I/O. Without intelligent scheduling, CPU cores sit idle during I/O waits or interactive apps stutter behind batch jobs.",
        howItWorks:
          "- **Three Scheduler Tiers**: **Long-Term** (admits jobs from disk pool -> RAM, controls degree of multiprogramming); **Medium-Term** (swaps suspended processes out/in); **Short-Term (CPU Dispatcher)** (picks Ready -> Running in microseconds).\n\n- **4 Scheduling Decision Points**: (1) Running -> Blocked (I/O); (2) Running -> Ready (timer interrupt); (3) Blocked -> Ready (I/O IRQ); (4) Running -> Terminated.\n\n- **Non-Preemptive vs Preemptive**: Scheduling only at (1) and (4) is **Non-Preemptive** (process keeps CPU until exit or I/O block); scheduling at (2) and (3) as well is **Preemptive** (OS can forcibly pause a running task).",
        keyDetails: [
          "**I/O-Bound vs CPU-Bound**: I/O-bound processes have many short CPU bursts (e.g., 1–5 ms); CPU-bound processes have few long CPU bursts.",
          "**Dispatch Latency**: Time taken by the dispatcher to stop one process and start another."
        ],
        workedExample: {
          title: "Classifying Decision Points as Preemptive vs Non-Preemptive",
          scenario:
            "A process `P1` is Running when high-priority `P2` finishes disk I/O (transitioning `Blocked -> Ready`).",
          expectedOutcome:
            "In a **Non-Preemptive** scheduler, `P1` keeps the CPU until it blocks or finishes; in a **Preemptive** scheduler, the OS can preempt `P1` at decision point (3) and dispatch `P2` immediately."
        },
        visual: {
          title: "Three-Tier OS Scheduling Pipeline",
          caption: "Long-term controls RAM admission; Medium-term handles swap; Short-term dispatches CPU every few milliseconds.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "lt",
                title: "Long-Term",
                subtitle: "Job Pool -> RAM",
                items: ["Controls multiprogramming", "Balances CPU & I/O mix"],
                tone: "neutral"
              },
              {
                id: "st",
                title: "Ready Queue + Short-Term",
                subtitle: "Microseconds Dispatcher",
                items: ["FCFS / SJF / RR / CFS", "Assigns Ready -> CPU"],
                tone: "accent"
              },
              {
                id: "cpu",
                title: "CPU & I/O Wait",
                subtitle: "Preempt or Block",
                items: ["Timer IRQ -> Ready", "I/O Req -> Wait Queue"],
                tone: "success"
              }
            ],
            links: [
              { from: "lt", to: "st", label: "Admit" },
              { from: "st", to: "cpu", label: "Dispatch", bidirectional: true }
            ]
          },
          components: [
            { label: "Long-Term Scheduler", desc: "Infrequent job admission regulating total active processes in RAM." },
            { label: "Short-Term Dispatcher", desc: "Ultra-fast algorithm selecting the next Ready task onto a CPU core." },
            { label: "Preemption Loop", desc: "Timer IRQ forces Running tasks back to Ready for fair time-sharing." }
          ],
          walkthroughSteps: [
            "Long-Term scheduler admits a balanced mix of CPU-bound and I/O-bound jobs into the Ready Queue.",
            "Short-Term dispatcher picks the highest-priority or next-in-queue task and loads its PCB onto the CPU.",
            "If the task requests I/O it enters Wait Queue; if its quantum expires under preemption, it returns to Ready."
          ]
        },
        examples: [
          {
            title: "Querying Linux Scheduling Policy (`SCHED_OTHER`, `SCHED_FIFO`, `SCHED_RR`)",
            description: "Inspecting and checking real-time vs normal scheduler policies using `chrt`.",
            language: "bash",
            code: `chrt -p $$`,
            output: `pid 5312's current scheduling policy: SCHED_OTHER
pid 5312's current scheduling priority: 0`
          }
        ],
        complexity: {
          notes: "Short-term dispatch runs millions of times per minute and must remain $O(1)$ or $O(\\log N)$ (e.g., Linux CFS red-black tree)."
        },
        prosCons: {
          advantages: [
            "Preemptive scheduling guarantees interactive responsiveness and prevents CPU hogging",
            "Mixing I/O-bound and CPU-bound jobs keeps both CPU and disks busy"
          ],
          disadvantages: [
            "Preemption requires careful kernel synchronization (locks/atomic ops) on shared kernel data"
          ],
          useCases: [
            "Desktop/server time-sharing (Preemptive), batch supercomputers (Non-Preemptive/gang scheduling)"
          ]
        },
        examPoints: [
          "The **Short-Term Scheduler** executes most frequently (every few milliseconds); the **Long-Term Scheduler** executes least frequently (seconds/minutes).",
          "Preemptive scheduling introduces **race conditions** on shared kernel structures if a process is interrupted mid-update."
        ],
        relatedConceptIds: ["os-scheduling-metrics", "os-sched-fcfs", "os-sched-round-robin"],
        quickRevision: [
          {
            id: "qr-os-sched-1",
            type: "Conceptual",
            question: "Which of the 4 scheduling events are **strictly non-preemptive**?",
            answer: "Events (1) **Running -> Blocked (I/O wait)** and (4) **Running -> Terminated**, because the process itself gives up the CPU.",
            explanation: "Events (2) Running -> Ready and (3) Blocked -> Ready require preemption."
          },
          {
            id: "qr-os-sched-2",
            type: "Technical",
            question: "Which scheduler controls the **degree of multiprogramming**?",
            answer: "The **Long-Term Scheduler** (and Medium-Term Scheduler when swapping out under memory pressure).",
            explanation: "Degree of multiprogramming is the number of processes resident in memory."
          }
        ]
      },
      {
        id: "os-scheduling-metrics",
        title: "Scheduling Metrics: AT, BT, CT, TAT, WT & RT",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Performance Formulas",
        syllabusTags: ["Core CS Systems"],
        definition:
          "CPU scheduling algorithms are evaluated quantitatively using per-process **Arrival Time ($AT$)**, **Burst Time ($BT$)**, **Completion Time ($CT$)**, **Turnaround Time ($TAT = CT - AT$)**, **Waiting Time ($WT = TAT - BT$)**, and **Response Time ($RT = \\text{FirstCPU} - AT$)**.",
        whyItExists:
          "Without standardized formulas, comparing FCFS, SJF, and Round Robin would be subjective. Optimizing **Throughput** and **Average WT** fits batch jobs, whereas minimizing **Response Time** fits interactive apps.",
        howItWorks:
          "- **Turnaround Time ($TAT$)**: Total wall-clock time from arrival until completion: $TAT = CT - AT$.\n\n- **Waiting Time ($WT$)**: Total time spent sitting idle in the **Ready Queue** (excludes CPU execution and I/O waits): $WT = TAT - BT$.\n\n- **Response Time ($RT$)**: Time from arrival until the process gets the CPU **for the very first time**: $RT = t_{\\text{first\\_run}} - AT$.\n\n- **Note on Non-Preemptive Algorithms**: When a job runs uninterrupted once started, $WT = RT$ always holds; under preemption (SRTF/RR), $RT \\le WT$.",
        keyDetails: [
          "**Maximize**: CPU Utilization ($\\frac{\\text{Busy Time}}{\\text{Total Time}}$) and Throughput ($\\frac{\\text{Jobs Completed}}{\\text{Total Time}}$).",
          "**Minimize**: Turnaround Time ($TAT$), Waiting Time ($WT$), and Response Time ($RT$)."
        ],
        workedExample: {
          title: "Computing CT, TAT, WT, and RT for 3 Processes",
          scenario:
            "Given `P1(AT=0, BT=4)`, `P2(AT=1, BT=3)`, `P3(AT=2, BT=2)` executed sequentially in order `P1 -> P2 -> P3`.",
          expectedOutcome:
            "`P1`: $CT=4, TAT=4, WT=0, RT=0$. `P2`: $CT=7, TAT=6, WT=3, RT=3$. `P3`: $CT=9, TAT=7, WT=5, RT=5$. **Avg TAT = 5.67 ms**, **Avg WT = 2.67 ms**, **CPU Util = 100%**."
        },
        visual: {
          title: "Gantt Timeline & Metric Derivation (P1 -> P2 -> P3)",
          caption: "Visualizing CT, TAT = CT - AT, WT = TAT - BT, and RT = FirstCPU - AT across [0..9].",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 9 (Total Busy = 9 ms, Idle = 0 ms)",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..4) CT=4", startPct: 0, widthPct: 44.4, tone: "accent" },
                  { label: "P2 (4..7) CT=7", startPct: 44.4, widthPct: 33.3, tone: "success" },
                  { label: "P3 (7..9) CT=9", startPct: 77.7, widthPct: 22.3, tone: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Completion Time (CT)", desc: "Right edge of the process's final Gantt bar." },
            { label: "Turnaround (CT - AT)", desc: "Total span from arrival until final completion." },
            { label: "Waiting (TAT - BT)", desc: "Time spent waiting in Ready Queue; equals RT here since non-preemptive." }
          ],
          walkthroughSteps: [
            "`P1` arrives at 0 and finishes at 4: $TAT = 4 - 0 = 4$, $WT = 4 - 4 = 0$, $RT = 0 - 0 = 0$.",
            "`P2` arrives at 1, first runs at 4, finishes at 7: $TAT = 7 - 1 = 6$, $WT = 6 - 3 = 3$, $RT = 4 - 1 = 3$.",
            "`P3` arrives at 2, first runs at 7, finishes at 9: $TAT = 9 - 2 = 7$, $WT = 7 - 2 = 5$, $RT = 7 - 2 = 5$."
          ]
        },
        examples: [
          {
            title: "Computing Scheduling Metrics Table in C",
            description: "Deterministic calculation of CT, TAT, WT, and RT from a process array.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    int at[] = {0, 1, 2}, bt[] = {4, 3, 2}, n = 3;
    int t = 0; double sum_tat = 0, sum_wt = 0;
    printf("PID AT BT CT TAT WT RT\\n");
    for (int i = 0; i < n; i++) {
        if (t < at[i]) t = at[i];
        int rt = t - at[i];
        t += bt[i];
        int ct = t, tat = ct - at[i], wt = tat - bt[i];
        sum_tat += tat; sum_wt += wt;
        printf("P%d  %2d %2d %2d  %2d %2d %2d\\n", i+1, at[i], bt[i], ct, tat, wt, rt);
    }
    printf("Avg TAT = %.2f, Avg WT = %.2f\\n", sum_tat/n, sum_wt/n);
    return 0;
}`,
            output: `PID AT BT CT TAT WT RT
P1   0  4  4   4  0  0
P2   1  3  7   6  3  3
P3   2  2  9   7  5  5
Avg TAT = 5.67, Avg WT = 2.67`
          }
        ],
        complexity: {
          notes: "Computing metrics from a completed Gantt schedule of $M$ slices takes $O(M)$ time and $O(N)$ space for $N$ processes."
        },
        prosCons: {
          advantages: [
            "Provides unambiguous mathematical criteria for comparing any scheduler",
            "Separates total latency (TAT) from interactive first-response latency (RT)"
          ],
          disadvantages: [
            "Averages can hide bad tail latency (99th-percentile starvation of one process)"
          ],
          useCases: [
            "Benchmarking OS schedulers, solving competitive CS scheduling problems"
          ]
        },
        examPoints: [
          "Always verify $WT = TAT - BT$ rather than assuming $WT = t_{\\text{start}} - AT$—in **preemptive** schedules, a job waits again after each preemption!",
          "Watch for **CPU idle gaps** when $t_{\\text{now}} < AT_{\\text{next}}$: Throughput and CPU Utilization drop when the CPU sits idle."
        ],
        relatedConceptIds: ["os-cpu-scheduling", "os-sched-fcfs", "os-sched-round-robin"],
        quickRevision: [
          {
            id: "qr-os-met-1",
            type: "Technical",
            question: "Why does **Response Time ($RT$)** differ from **Waiting Time ($WT$)** in Round Robin, while $RT = WT$ in FCFS?",
            answer: "In FCFS (non-preemptive), once a process starts running it never waits again, so total waiting equals first-start delay ($WT = RT$). In Round Robin, a job waits **again** after each quantum preemption, making $WT \\ge RT$.",
            explanation: "$RT$ only measures delay until the *very first* CPU slice."
          },
          {
            id: "qr-os-met-2",
            type: "Output-Based",
            question: "A process arrives at $AT=3\\text{ ms}$, has burst $BT=6\\text{ ms}$, runs $3..5$, is preempted until $8$, and finishes at $CT=12\\text{ ms}$. Find $TAT, WT, RT$.",
            answer: "$TAT = 12 - 3 = 9\\text{ ms}$; $WT = 9 - 6 = 3\\text{ ms}$; $RT = 3 - 3 = 0\\text{ ms}$.",
            explanation: "Notice $WT=3$ (the gap $5..8$) while $RT=0$ because it started immediately at $t=3$."
          }
        ]
      },
      {
        id: "os-sched-fcfs",
        title: "First-Come, First-Served (FCFS) Scheduling",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Non-Preemptive Scheduling",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**First-Come, First-Served (FCFS)** is the simplest **non-preemptive** scheduling algorithm: processes are dispatched strictly in the order they enter the **FIFO Ready Queue**, running until completion or blocking.",
        whyItExists:
          "FCFS requires zero burst-time prediction and minimal queue logic (a single FIFO linked list), making it ideal as a baseline or for long background batch queues.",
        howItWorks:
          "- **FIFO Enqueue**: Arriving jobs append to the tail of the Ready Queue (ties broken by lower PID).\n\n- **Dispatch**: When the CPU becomes free, the head of the queue runs uninterrupted until its CPU burst ends.\n\n- **Convoy Effect**: If a long CPU-bound job (`BT=10`) arrives just before several short jobs (`BT=1`), all short jobs pile up behind it, inflating Average Waiting Time dramatically.",
        keyDetails: [
          "**Starvation-Free**: Every job eventually reaches the head of the FIFO queue—no indefinite blocking.",
          "**Terrible for Time-Sharing**: Interactive keystrokes or short jobs can stall for seconds behind one heavy calculation."
        ],
        workedExample: {
          title: "Demonstrating the Convoy Effect in FCFS",
          scenario:
            "Processes arrive at $t=0$ in order `P1(AT=0, BT=10)`, `P2(AT=0, BT=1)`, `P3(AT=0, BT=1)`.",
          expectedOutcome:
            "`P1` runs `0..10` ($WT=0$), `P2` runs `10..11` ($WT=10$), `P3` runs `11..12` ($WT=11$). **Avg WT = $(0+10+11)/3 = 7.00\\text{ ms}$**, **Avg TAT = $11.00\\text{ ms}$** (whereas running `P2, P3, P1` yields Avg WT = $1.00\\text{ ms}$!)."
        },
        visual: {
          title: "FCFS Convoy Effect Gantt Chart (`P1 -> P2 -> P3`)",
          caption: "Two tiny 1 ms jobs wait 10–11 ms trapped behind one 10 ms CPU-bound job.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 12 | Avg WT = 7.00 ms",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..10) BT=10", startPct: 0, widthPct: 83.3, tone: "warn" },
                  { label: "P2 (10..11)", startPct: 83.3, widthPct: 8.3, tone: "accent" },
                  { label: "P3 (11..12)", startPct: 91.6, widthPct: 8.4, tone: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Long Head Job (P1)", desc: "Holds CPU non-preemptively for 10 ms while short jobs queue behind it." },
            { label: "Convoyed Short Jobs (P2, P3)", desc: "Incur 10 ms and 11 ms wait despite needing only 1 ms each." }
          ],
          walkthroughSteps: [
            "At $t=0$, Ready Queue holds `[P1(10), P2(1), P3(1)]`; FCFS dispatches `P1`.",
            "`P1` runs uninterrupted from `0..10`, forcing `P2` and `P3` to wait.",
            "`P2` executes `10..11` ($WT=10$) and `P3` executes `11..12` ($WT=11$), giving high Avg WT = `7.00 ms`."
          ]
        },
        examples: [
          {
            title: "FCFS Scheduler Simulation with Idle Gap Handling in C",
            description: "Simulates arrival-ordered FCFS including CPU idle jumps when `time < arrival[i]`.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    int at[] = {0, 0, 0}, bt[] = {10, 1, 1}, n = 3;
    int t = 0; double wt_sum = 0;
    for (int i = 0; i < n; i++) {
        if (t < at[i]) t = at[i];
        int wt = t - at[i];
        t += bt[i];
        wt_sum += wt;
        printf("P%d: CT=%d, WT=%d\\n", i + 1, t, wt);
    }
    printf("Avg WT = %.2f ms\\n", wt_sum / n);
    return 0;
}`,
            output: `P1: CT=10, WT=0
P2: CT=11, WT=10
P3: CT=12, WT=11
Avg WT = 7.00 ms`
          }
        ],
        complexity: {
          timeAverage: "O(N log N) if sorting by AT; O(1) per dispatch on FIFO queue",
          space: "O(N)",
          notes: "Simple pointer queue operations; suffers poor average waiting time when burst variances are high."
        },
        prosCons: {
          advantages: [
            "Trivial to implement with $O(1)$ FIFO enqueue/dequeue",
            "Completely free from starvation"
          ],
          disadvantages: [
            "Severe **Convoy Effect** hurts short and I/O-bound processes",
            "High Average Waiting Time and Response Time"
          ],
          useCases: [
            "Background batch queues, print spoolers, lowest-priority fallback queue in MLQ/MLFQ"
          ]
        },
        examPoints: [
          "The signature flaw of FCFS is the **Convoy Effect** (short I/O-bound jobs waiting behind one long CPU-bound job).",
          "FCFS is **non-preemptive** and **starvation-free**, yet produces higher average waiting time than SJF."
        ],
        relatedConceptIds: ["os-scheduling-metrics", "os-sched-sjf", "os-sched-round-robin"],
        quickRevision: [
          {
            id: "qr-os-fcfs-1",
            type: "Conceptual",
            question: "What is the **Convoy Effect** in FCFS scheduling?",
            answer: "A phenomenon where many short CPU/I/O-bound processes pile up waiting behind one long CPU-bound process, inflating average waiting time and lowering device utilization.",
            explanation: "Reordering shorter bursts first (SJF) or time-slicing (RR) eliminates this bottleneck."
          },
          {
            id: "qr-os-fcfs-2",
            type: "Technical",
            question: "Can a process ever experience **starvation** under pure FCFS scheduling?",
            answer: "**No**, because every new arrival joins the tail of the FIFO queue and every finite burst ahead of it eventually completes.",
            explanation: "Wait times can be very large, but never infinite (assuming finite bursts)."
          }
        ]
      },
      {
        id: "os-sched-sjf",
        title: "Shortest Job First (SJF — Non-Preemptive)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Optimal Non-Preemptive",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Shortest Job First (SJF)** (Shortest Next CPU Burst First) is a **non-preemptive** algorithm that dispatches whichever **currently arrived** process has the smallest next CPU burst, provably achieving the **minimum possible Average Waiting Time** among all non-preemptive policies.",
        whyItExists:
          "Eliminating the FCFS Convoy Effect requires prioritizing brief CPU bursts ahead of long computations so total queued waiting shrinks dramatically.",
        howItWorks:
          "- **Selection Rule**: Whenever the CPU becomes idle, inspect only processes with $AT \\le t_{\\text{now}}$ and pick minimum $BT$ (tie-break: earlier $AT$, then lower PID).\n\n- **Burst Prediction**: Because future CPU bursts are unknown in real kernels, OSes estimate them via **exponential averaging**: $\\tau_{n+1} = \\alpha t_n + (1 - \\alpha)\\tau_n$ ($0 \\le \\alpha \\le 1$).\n\n- **Starvation Risk**: Continuous arrivals of short jobs can keep a long CPU-bound job waiting indefinitely.",
        keyDetails: [
          "**Optimality**: Moving a shorter job before a longer job always decreases total waiting time: $\\Delta WT = BT_{\\text{short}} - BT_{\\text{long}} < 0$.",
          "**Arrival Constraint**: Never pick an unarrived short job! Only jobs with $AT \\le t_{\\text{now}}$ compete."
        ],
        workedExample: {
          title: "Non-Preemptive SJF with Staggered Arrivals",
          scenario:
            "Processes: `P1(AT=0, BT=6)`, `P2(AT=2, BT=2)`, `P3(AT=3, BT=1)`, `P4(AT=4, BT=3)`.",
          expectedOutcome:
            "At $t=0$, only `P1` is present -> `P1` runs `0..6` ($CT=6, WT=0$). At $t=6$, `{P2(2), P3(1), P4(3)}` are ready -> order is `P3(6..7, WT=3)` -> `P2(7..9, WT=5)` -> `P4(9..12, WT=5)`. **Avg WT = $(0+5+3+5)/4 = 3.25\\text{ ms}$**, **Avg TAT = $6.25\\text{ ms}$**."
        },
        visual: {
          title: "SJF Non-Preemptive Gantt Chart (0..12 ms)",
          caption: "At t=0 only P1 has arrived; once P1 finishes at t=6, SJF picks shortest ready job P3 -> P2 -> P4.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 12 | Avg WT = 3.25 ms, Avg TAT = 6.25 ms",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..6) Only Ready", startPct: 0, widthPct: 50, tone: "muted" },
                  { label: "P3 (6..7)", startPct: 50, widthPct: 8.3, tone: "success" },
                  { label: "P2 (7..9)", startPct: 58.3, widthPct: 16.7, tone: "accent" },
                  { label: "P4 (9..12)", startPct: 75, widthPct: 25, tone: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "P1 (0..6)", desc: "Even though P2/P3 arrive at t=2,3 with shorter bursts, non-preemptive SJF lets P1 finish." },
            { label: "Min-Heap Choice at t=6", desc: "P3(1) < P2(2) < P4(3) minimizes remaining cumulative wait." }
          ],
          walkthroughSteps: [
            "At $t=0$, only `P1(6)` has arrived, so `P1` runs `0..6` without preemption.",
            "At $t=6$, all of `P2(2), P3(1), P4(3)` are ready; SJF selects smallest burst `P3(1)` (`6..7`).",
            "Next `P2(2)` runs `7..9` and `P4(3)` runs `9..12`, yielding Avg WT = `3.25 ms`."
          ]
        },
        examples: [
          {
            title: "Exponential Averaging Burst Predictor in C",
            description: "Estimating the next CPU burst $\\tau_{n+1} = \\alpha t_n + (1-\\alpha)\\tau_n$ used by practical SJF.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    double alpha = 0.5, tau = 10.0;
    double actual_bursts[] = {6.0, 4.0, 6.0, 4.0};
    for (int i = 0; i < 4; i++) {
        tau = alpha * actual_bursts[i] + (1.0 - alpha) * tau;
        printf("After t_%d=%.1f -> next estimate tau=%.2f\\n", i+1, actual_bursts[i], tau);
    }
    return 0;
}`,
            output: `After t_1=6.0 -> next estimate tau=8.00
After t_2=4.0 -> next estimate tau=6.00
After t_3=6.0 -> next estimate tau=6.00
After t_4=4.0 -> next estimate tau=5.00`
          }
        ],
        complexity: {
          timeAverage: "O(N log N) using a min-heap keyed by burst time",
          space: "O(N)",
          notes: "Optimal average WT for non-preemptive scheduling, but requires knowing or predicting CPU burst lengths."
        },
        prosCons: {
          advantages: [
            "Provably minimum Average Waiting Time for non-preemptive scheduling",
            "Drastically improves throughput for short interactive bursts"
          ],
          disadvantages: [
            "Cannot know exact future CPU burst length in advance (must approximate)",
            "Long CPU-bound processes can suffer **starvation**"
          ],
          useCases: [
            "Batch compute clusters where users declare max runtime estimates"
          ]
        },
        examPoints: [
          "In $\\tau_{n+1} = \\alpha t_n + (1-\\alpha)\\tau_n$: setting $\\alpha = 0$ ignores recent bursts (static history); $\\alpha = 1$ uses only the last burst $t_n$.",
          "Wait-time trap: at $t=0$, do NOT pick the smallest burst across the whole table if that job hasn't arrived yet ($AT > 0$)."
        ],
        relatedConceptIds: ["os-sched-fcfs", "os-sched-srtf", "os-sched-priority"],
        quickRevision: [
          {
            id: "qr-os-sjf-1",
            type: "Technical",
            question: "In the SJF burst predictor $\\tau_{n+1} = \\alpha t_n + (1-\\alpha)\\tau_n$, what happens when $\\alpha = 1$ vs $\\alpha = 0$?",
            answer: "When $\\alpha = 1$, $\\tau_{n+1} = t_n$ (only the most recent burst counts); when $\\alpha = 0$, $\\tau_{n+1} = \\tau_n$ (history never updates).",
            explanation: "Typical systems use $\\alpha = 0.5$ to weight recent bursts and long-term history equally."
          },
          {
            id: "qr-os-sjf-2",
            type: "Conceptual",
            question: "What are the two major practical drawbacks of SJF?",
            answer: "1. Future CPU burst lengths cannot be known exactly without prediction; 2. Long processes risk **starvation** if short jobs keep arriving.",
            explanation: "Aging or feedback queues solve starvation in general-purpose OSes."
          }
        ]
      },
      {
        id: "os-sched-srtf",
        title: "Shortest Remaining Time First (SRTF — Preemptive SJF)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Preemptive Optimal WT",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Shortest Remaining Time First (SRTF)** is the **preemptive** counterpart of SJF: whenever a new process arrives whose CPU burst is strictly less than the **remaining burst time** of the currently running process, the OS preempts the running process immediately.",
        whyItExists:
          "If a long job starts alone at $t=0$ (`BT=8`) and a short job (`BT=2`) arrives at $t=1$, non-preemptive SJF forces the short job to wait 7 ms. SRTF preempts the long job at $t=1$, achieving the **global minimum Average Waiting Time** across all schedulers.",
        howItWorks:
          "- **Preemption Check**: Only needed when a new process **arrives** in the Ready Queue or when the running job **completes**.\n\n- **Comparison**: Compare `new.BT` against `running.remaining_BT`. If `new.BT < running.remaining_BT`, preempt `running` back to Ready Queue and dispatch `new`.\n\n- **Tie-Break**: If `new.BT == running.remaining_BT`, keep the currently running process to avoid needless context-switch overhead.",
        keyDetails: [
          "**Global Optimality**: SRTF gives the lowest possible Average WT and Average TAT (ignoring context-switch overhead).",
          "**More Preemptions**: Higher context-switch overhead and stronger starvation risk for long jobs than SJF."
        ],
        workedExample: {
          title: "SRTF Trace with Multiple Preemptions",
          scenario:
            "Processes: `P1(AT=0, BT=8)`, `P2(AT=1, BT=4)`, `P3(AT=2, BT=2)`, `P4(AT=3, BT=1)`.",
          expectedOutcome:
            "`0..1`: `P1` (rem=7). At $t=1$, `P2(4 < 7)` preempts -> `1..2`: `P2` (rem=3). At $t=2$, `P3(2 < 3)` preempts -> `2..4`: `P3` finishes (`CT=4`; at $t=3$, `P3` rem=1 ties `P4(1)`, keep `P3`). At $t=4$, `P4(1)` runs `4..5` (`CT=5`). Then `P2` rem=3 runs `5..8` (`CT=8`), `P1` rem=7 runs `8..15` (`CT=15`). **Avg WT = $(7+3+0+1)/4 = 2.75\\text{ ms}$**, **Avg TAT = $6.50\\text{ ms}$**."
        },
        visual: {
          title: "SRTF Preemptive Timeline (0..15 ms)",
          caption: "Arriving short bursts preempt longer active jobs whenever new_BT < remaining_BT.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 15 | Avg WT = 2.75 ms, Avg TAT = 6.50 ms",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..1)", startPct: 0, widthPct: 6.7, tone: "muted" },
                  { label: "P2 (1..2)", startPct: 6.7, widthPct: 6.7, tone: "accent" },
                  { label: "P3 (2..4)", startPct: 13.4, widthPct: 13.3, tone: "success" },
                  { label: "P4 (4..5)", startPct: 26.7, widthPct: 6.7, tone: "warn" },
                  { label: "P2 (5..8)", startPct: 33.4, widthPct: 20.0, tone: "accent" },
                  { label: "P1 (8..15)", startPct: 53.4, widthPct: 46.6, tone: "muted" }
                ]
              }
            ]
          },
          components: [
            { label: "Preemptions at t=1, t=2", desc: "P2(4) < P1(rem 7) at t=1; P3(2) < P2(rem 3) at t=2." },
            { label: "Tie at t=3", desc: "At t=3, P3 has rem=1 == P4(1); keeping P3 avoids an extra switch." },
            { label: "Completion Order", desc: "P3(4) -> P4(5) -> P2(8) -> P1(15)." }
          ],
          walkthroughSteps: [
            "`P1` starts at $t=0$, runs 1 ms (`rem=7`), and is preempted by `P2(4)` at $t=1$.",
            "`P2` runs 1 ms (`rem=3`) until `P3(2)` arrives at $t=2$; `P3` finishes completely at $t=4$ (`WT=0`).",
            "`P4(1)` finishes `4..5`, `P2` finishes remaining 3 ms `5..8`, and `P1` finishes remaining 7 ms `8..15`."
          ]
        },
        examples: [
          {
            title: "SRTF Simulation at 1-ms Tick Granularity in C",
            description: "Simulating preemptive SRTF and outputting Avg WT and Avg TAT.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    int at[] = {0, 1, 2, 3}, bt[] = {8, 4, 2, 1}, rem[] = {8, 4, 2, 1};
    int ct[4] = {0}, n = 4, done = 0, t = 0;
    while (done < n) {
        int best = -1;
        for (int i = 0; i < n; i++)
            if (at[i] <= t && rem[i] > 0 && (best == -1 || rem[i] < rem[best]))
                best = i;
        if (best == -1) { t++; continue; }
        rem[best]--; t++;
        if (rem[best] == 0) { ct[best] = t; done++; }
    }
    double wt_sum = 0, tat_sum = 0;
    for (int i = 0; i < n; i++) {
        int tat = ct[i] - at[i], wt = tat - bt[i];
        tat_sum += tat; wt_sum += wt;
        printf("P%d: CT=%2d TAT=%2d WT=%d\\n", i+1, ct[i], tat, wt);
    }
    printf("Avg TAT=%.2f, Avg WT=%.2f\\n", tat_sum/n, wt_sum/n);
    return 0;
}`,
            output: `P1: CT=15 TAT=15 WT=7
P2: CT= 8 TAT= 7 WT=3
P3: CT= 4 TAT= 2 WT=0
P4: CT= 5 TAT= 2 WT=1
Avg TAT=6.50, Avg WT=2.75`
          }
        ],
        complexity: {
          timeAverage: "O(N log N) using event-driven arrival/completion checks + min-heap",
          space: "O(N)",
          notes: "At most $N - 1$ preemptions can occur across $N$ process arrivals."
        },
        prosCons: {
          advantages: [
            "Provably minimum Average Waiting Time and Turnaround Time across all algorithms",
            "Fast response for newly arriving short tasks"
          ],
          disadvantages: [
            "Severe **starvation** risk for long jobs",
            "Impossible to know exact remaining bursts without prediction; extra context switches"
          ],
          useCases: [
            "Theoretical optimality benchmark; short-burst-biased interactive estimators"
          ]
        },
        examPoints: [
          "If all processes arrive at **$t = 0$**, **SRTF produces the exact same schedule as SJF** (no later arrival can preempt).",
          "Always compare against **remaining** burst time (`rem[running]`), NOT the original burst time!"
        ],
        relatedConceptIds: ["os-sched-sjf", "os-sched-round-robin", "os-scheduling-metrics"],
        quickRevision: [
          {
            id: "qr-os-srtf-1",
            type: "Comparison",
            question: "When does **SRTF** reduce identically to **non-preemptive SJF**?",
            answer: "When all processes arrive simultaneously (e.g., all at $AT = 0$), because no new process ever arrives mid-execution to trigger preemption.",
            explanation: "SRTF only preempts on new arrivals with smaller burst than current remaining time."
          },
          {
            id: "qr-os-srtf-2",
            type: "Output-Based",
            question: "At $t=3$, `P1` started at $t=0$ with `BT=6` (so remaining=3), and `P2` arrives with `BT=4`. Does `P2` preempt `P1`?",
            answer: "**No**, because `P2.BT` ($4$) is greater than `P1`'s **remaining** burst ($3$), even though $4 < 6$.",
            explanation: "SRTF compares new burst strictly against *remaining* time."
          }
        ]
      },
      {
        id: "os-sched-priority",
        title: "Priority Scheduling, Aging & Priority Inversion",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Priority & Starvation",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Priority Scheduling** assigns each process a numeric priority (note: in exams, check whether lower or higher number means higher priority) and always dispatches the highest-priority Ready process, using **Aging** to prevent indefinite **Starvation**.",
        whyItExists:
          "Kernel watchdog tasks, audio buffers, and emergency telemetry are far more urgent than background log compression; equal treatment would miss critical deadlines.",
        howItWorks:
          "- **Preemptive vs Non-Preemptive**: Preemptive immediately switches if a higher-priority process arrives; non-preemptive waits for current burst completion.\n\n- **Starvation & Aging**: A steady stream of high-priority jobs can starve a low-priority job forever. **Aging** periodically increments the priority of waiting processes (e.g., $+1$ every few seconds) so every job eventually reaches the top.\n\n- **Priority Inversion**: Low-priority `L` holds mutex `M` needed by high-priority `H`; medium-priority `M2` keeps preempting `L`, indirectly stalling `H`! Solved by **Priority Inheritance** (temporarily elevating `L` to `H`'s priority while holding `M`).",
        keyDetails: [
          "**SJF as Special Case**: SJF is simply Priority Scheduling where priority $= \\frac{1}{\\text{predicted next CPU burst}}$.",
          "**Mars Pathfinder Bug (1997)**: Classic real-world Priority Inversion caused repeated spacecraft resets until VxWorks Priority Inheritance was enabled."
        ],
        workedExample: {
          title: "Preemptive Priority Scheduling (Lower Number = Higher Priority)",
          scenario:
            "`P1(AT=0, BT=4, Pri=2)`, `P2(AT=1, BT=3, Pri=1 [Highest])`, `P3(AT=2, BT=2, Pri=3)`.",
          expectedOutcome:
            "`0..1`: `P1` runs. At $t=1$, `P2(Pri=1)` preempts `P1` -> `1..4`: `P2` finishes (`CT=4, WT=0`). `4..7`: `P1` finishes remaining 3 ms (`CT=7, WT=3`). `7..9`: `P3` runs (`CT=9, WT=5`). **Avg WT = $(3+0+5)/3 = 2.67\\text{ ms}$**."
        },
        visual: {
          title: "Preemptive Priority Gantt Chart (1 = Highest)",
          caption: "Higher-priority P2 (Pri=1) preempts P1 (Pri=2) immediately at t=1.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 9 | Avg WT = 2.67 ms",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..1) Pri=2", startPct: 0, widthPct: 11.1, tone: "accent" },
                  { label: "P2 (1..4) Pri=1", startPct: 11.1, widthPct: 33.3, tone: "success" },
                  { label: "P1 (4..7) Pri=2", startPct: 44.4, widthPct: 33.3, tone: "accent" },
                  { label: "P3 (7..9) Pri=3", startPct: 77.7, widthPct: 22.3, tone: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Preemption at t=1", desc: "P2 arrives with Pri=1 < P1's Pri=2, seizing the CPU." },
            { label: "Resumption at t=4", desc: "Among Ready {P1(Pri=2), P3(Pri=3)}, P1 outranks P3." }
          ],
          walkthroughSteps: [
            "`P1(Pri=2)` runs `0..1` as the sole Ready job.",
            "`P2(Pri=1)` arrives at $t=1$, preempts `P1`, and completes `1..4` ($WT=0$).",
            "`P1` resumes `4..7` ($WT=3$) ahead of `P3(Pri=3)`, which runs `7..9` ($WT=5$)."
          ]
        },
        examples: [
          {
            title: "Adjusting Process Priority (`nice` / `renice`) in Linux",
            description: "Nice values range from `-20` (highest priority) to `+19` (lowest priority).",
            language: "bash",
            code: `# Launch a background CPU task at lower priority (nice +10)
nice -n 10 echo "Low-priority batch job"`,
            output: `Low-priority batch job`
          }
        ],
        complexity: {
          timeAverage: "O(log N) via priority heap or O(1) via fixed priority bitmasks",
          space: "O(N)",
          notes: "Bounded priority levels (e.g., 0..139 in Linux) allow $O(1)$ bitmask lookup."
        },
        prosCons: {
          advantages: [
            "Meets urgency/SLA requirements for real-time and interactive tasks",
            "Flexible: models SJF, static RT priorities, or `nice` weights"
          ],
          disadvantages: [
            "Causes **Starvation** without Aging",
            "Susceptible to **Priority Inversion** across shared mutexes"
          ],
          useCases: [
            "Real-time OS (`SCHED_FIFO`, `SCHED_RR`), UNIX `nice`, audio/video pipelines"
          ]
        },
        examPoints: [
          "**Always read the exam convention!** In some textbooks/Linux `nice`, smaller number = higher priority (`-20` > `+19`), while others use larger number = higher priority.",
          "**Priority Inversion** is fixed by **Priority Inheritance Protocol (PIP)**, whereas **Starvation** is fixed by **Aging**."
        ],
        relatedConceptIds: ["os-sched-sjf", "os-sched-mlfq", "os-sync-mutex"],
        quickRevision: [
          {
            id: "qr-os-pri-1",
            type: "Conceptual",
            question: "Explain **Aging** and **Priority Inheritance**—which problem does each solve?",
            answer: "**Aging** gradually boosts the priority of long-waiting jobs to prevent **Starvation**; **Priority Inheritance** temporarily lends a blocked high-priority job's priority to the low-priority lock-holder to fix **Priority Inversion**.",
            explanation: "Both adjust priorities dynamically, but for completely different hazards."
          },
          {
            id: "qr-os-pri-2",
            type: "Technical",
            question: "How is **SJF** a special case of **Priority Scheduling**?",
            answer: "SJF assigns priority inversely proportional to the predicted next CPU burst ($\\text{Priority} = 1 / \\tau$).",
            explanation: "Shorter predicted burst yields higher scheduling priority."
          }
        ]
      },
      {
        id: "os-sched-round-robin",
        title: "Round Robin (RR) Time-Quantum Scheduling",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Time-Sharing Preemptive",
        syllabusTags: ["Core CS Systems"],
        interactiveType: "cpu-scheduling",
        definition:
          "**Round Robin (RR)** is a **preemptive**, time-sharing scheduling algorithm designed for interactive systems: every Ready process receives at most one fixed **time quantum ($q$)** per turn in a circular FIFO Ready Queue before being preempted to the queue tail.",
        whyItExists:
          "FCFS stalls interactive tasks behind long CPU jobs, while SJF/Priority can starve long jobs. Round Robin guarantees bounded **Response Time** and zero starvation by giving every Ready process regular CPU slices.",
        howItWorks:
          "- **Dispatch & Quantum Timer**: Pick the head of the FIFO Ready Queue and arm a hardware countdown timer for $q$ ms.\n\n- **Case 1 (Burst $\\le q$)**: Process finishes early, releases CPU voluntarily, and leaves the system.\n\n- **Case 2 (Burst $> q$)**: Timer expires after $q$ ms; dispatcher preempts the process, decrements its remaining burst by $q$, and appends it to the **tail** of the Ready Queue.\n\n- **Quantum Tuning**: Very large $q$ ($q \\to \\infty$) degrades RR into **FCFS**; very small $q$ causes massive **context-switch overhead** (rule of thumb: ~80% of CPU bursts should be $< q$, typically 10–100 ms).",
        keyDetails: [
          "**Bounded Response Time**: With $n$ Ready processes and quantum $q$, no process waits longer than $(n - 1)q$ ms for its next CPU slice.",
          "**Tie-Break Rule**: When a running process's quantum expires at the exact same instant a new process arrives, standard convention enqueues the **new arrival first** (or check problem wording)."
        ],
        workedExample: {
          title: "Round Robin Trace: `P1(0,5), P2(0,3), P3(0,1)` with `q = 2`",
          scenario:
            "Three processes arrive at $AT=0$: `P1(BT=5)`, `P2(BT=3)`, `P3(BT=1)` with time quantum $q = 2\\text{ ms}$. Trace Gantt `[0..9]` and the Ready Queue + remaining burst slices.",
          expectedOutcome:
            "Gantt: `P1(0..2) -> P2(2..4) -> P3(4..5) -> P1(5..7) -> P2(7..8) -> P1(8..9)`. Completion: `CT(P1)=9, CT(P2)=8, CT(P3)=5`. `TAT`: `P1=9, P2=8, P3=5` (**Avg TAT = 7.33 ms**). `WT`: `P1=9-5=4, P2=8-3=5, P3=5-1=4` (**Avg WT = 4.33 ms**). `RT`: `P1=0, P2=2, P3=4`."
        },
        visual: {
          title: "Round Robin Gantt Chart [0..9] (`P1(0,5), P2(0,3), P3(0,1), q=2`)",
          caption: "Total CPU = 9 ms; CT: P3=5, P2=8, P1=9 | Avg WT = (4+5+4)/3 = 4.33 ms | Avg TAT = (9+8+5)/3 = 7.33 ms.",
          spec: {
            kind: "gantt-timeline",
            axisLabel: "Time (ms): 0 -> 9 | q = 2 ms | Avg WT = 4.33 ms | Avg TAT = 7.33 ms",
            rows: [
              {
                lane: "CPU",
                segments: [
                  { label: "P1 (0..2)", startPct: 0, widthPct: 22.2, tone: "accent" },
                  { label: "P2 (2..4)", startPct: 22.2, widthPct: 22.2, tone: "success" },
                  { label: "P3 (4..5)", startPct: 44.4, widthPct: 11.1, tone: "warn" },
                  { label: "P1 (5..7)", startPct: 55.5, widthPct: 22.2, tone: "accent" },
                  { label: "P2 (7..8)", startPct: 77.7, widthPct: 11.1, tone: "success" },
                  { label: "P1 (8..9)", startPct: 88.8, widthPct: 11.2, tone: "accent" }
                ]
              }
            ]
          },
          components: [
            { label: "Slices 1–3 (`0..5`)", desc: "P1 uses 2 (rem 3), P2 uses 2 (rem 1), P3 finishes 1 (CT=5)." },
            { label: "Slices 4–6 (`5..9`)", desc: "P1 uses 2 (rem 1), P2 finishes 1 (CT=8), P1 finishes final 1 (CT=9)." }
          ],
          walkthroughSteps: [
            "`t=0..2`: Ready Queue `[P1(5), P2(3), P3(1)]`. `P1` runs 2 ms (rem 3) and re-queues -> `[P2(3), P3(1), P1(3)]`.",
            "`t=2..5`: `P2` runs `2..4` (rem 1) -> `[P3(1), P1(3), P2(1)]`; `P3` finishes `4..5` (`CT=5, TAT=5, WT=4`).",
            "`t=5..9`: `P1` runs `5..7` (rem 1), `P2` finishes `7..8` (`CT=8, TAT=8, WT=5`), `P1` finishes `8..9` (`CT=9, TAT=9, WT=4`). Avg WT = `4.33 ms`, Avg TAT = `7.33 ms`."
          ]
        },
        extraVisuals: [
          {
            title: "Ready Queue & Remaining Burst Evolution (`q = 2`)",
            caption: "Step-by-step FIFO Ready Queue state and remaining burst slices at every scheduling boundary.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "t = 0 (Initial)",
                  statusNote: "Dispatch P1 [0..2]",
                  cells: [
                    { label: "P1 (rem:5)", highlight: "accent" },
                    { label: "P2 (rem:3)", highlight: "dim" },
                    { label: "P3 (rem:1)", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "t = 2 (P1 sliced)",
                  statusNote: "Dispatch P2 [2..4]",
                  cells: [
                    { label: "P2 (rem:3)", highlight: "success" },
                    { label: "P3 (rem:1)", highlight: "dim" },
                    { label: "P1 (rem:3)", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "t = 4 (P2 sliced)",
                  statusNote: "P3 finishes [4..5]",
                  cells: [
                    { label: "P3 (rem:1)", highlight: "warn" },
                    { label: "P1 (rem:3)", highlight: "dim" },
                    { label: "P2 (rem:1)", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "t = 5 (P3 CT=5)",
                  statusNote: "Dispatch P1 [5..7]",
                  cells: [
                    { label: "P1 (rem:3)", highlight: "accent" },
                    { label: "P2 (rem:1)", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "t = 7 (P1 sliced)",
                  statusNote: "P2 finishes [7..8]",
                  cells: [
                    { label: "P2 (rem:1)", highlight: "success" },
                    { label: "P1 (rem:1)", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "t = 8 (P2 CT=8)",
                  statusNote: "P1 finishes [8..9] CT=9",
                  cells: [
                    { label: "P1 (rem:1)", highlight: "accent" }
                  ]
                }
              ]
            },
            components: [
              { label: "Head of Queue", desc: "Leftmost cell is dispatched for up to q = 2 ms." },
              { label: "Remaining Burst", desc: "Decremented by min(rem, q) after each slice; >0 returns to queue tail." }
            ],
            walkthroughSteps: [
              "At t=0, P1(5) is at the front, runs 2 ms, and moves to the back with rem=3.",
              "At t=4, P3(1) needs less than q=2 so it finishes at t=5 without re-queuing.",
              "At t=7 and t=8, P2(1) and P1(1) drain cleanly, yielding Avg WT = 4.33 ms and Avg TAT = 7.33 ms."
            ]
          }
        ],
        examples: [
          {
            title: "Round Robin Queue Simulation (`P1(0,5), P2(0,3), P3(0,1), q=2`) in C",
            description: "Exact FIFO Ready Queue trace producing Gantt slices and `Avg WT = 4.33 ms, Avg TAT = 7.33 ms`.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    int bt[3] = {5, 3, 1}, rem[3] = {5, 3, 1}, ct[3] = {0};
    int q = 2, t = 0, qbuf[32], front = 0, rear = 0;
    for (int i = 0; i < 3; i++) qbuf[rear++] = i;

    while (front < rear) {
        int p = qbuf[front++];
        int slice = rem[p] < q ? rem[p] : q;
        printf("[%d..%d] P%d (rem %d -> %d)\\n", t, t + slice, p + 1, rem[p], rem[p] - slice);
        t += slice;
        rem[p] -= slice;
        if (rem[p] > 0) qbuf[rear++] = p;
        else ct[p] = t;
    }
    double wt = 0, tat = 0;
    for (int i = 0; i < 3; i++) {
        tat += ct[i]; wt += (ct[i] - bt[i]);
    }
    printf("Avg WT = %.2f ms, Avg TAT = %.2f ms\\n", wt / 3.0, tat / 3.0);
    return 0;
}`,
            output: `[0..2] P1 (rem 5 -> 3)
[2..4] P2 (rem 3 -> 1)
[4..5] P3 (rem 1 -> 0)
[5..7] P1 (rem 3 -> 1)
[7..8] P2 (rem 1 -> 0)
[8..9] P1 (rem 1 -> 0)
Avg WT = 4.33 ms, Avg TAT = 7.33 ms`
          }
        ],
        complexity: {
          timeAverage: "O(1) per dispatch on circular FIFO queue",
          space: "O(N)",
          notes: "Total context switches grow inversely with $q$: $\\sum \\lceil BT_i / q \\rceil$."
        },
        prosCons: {
          advantages: [
            "Guaranteed starvation-free fairness across all Ready processes",
            "Excellent **Response Time** for interactive shells, editors, and GUIs"
          ],
          disadvantages: [
            "Usually higher Average Waiting Time / Turnaround Time than SJF/SRTF",
            "Too small a $q$ causes severe context-switch thrashing; too large degrades to FCFS"
          ],
          useCases: [
            "Time-sharing interactive OSes, real-time `SCHED_RR`, network fair-queuing"
          ]
        },
        examPoints: [
          "As $q \\to \\infty$, Round Robin behaves identically to **FCFS**.",
          "In RR, **80% of CPU bursts should be shorter than the quantum $q$** to avoid excess context switches without harming interactivity."
        ],
        relatedConceptIds: ["os-scheduling-metrics", "os-context-switching", "os-sched-mlfq"],
        quickRevision: [
          {
            id: "qr-os-rr-1",
            type: "Output-Based",
            question: "For `P1(0,5), P2(0,3), P3(0,1)` with `q = 2`, what are the Completion Times and Average Waiting Time?",
            answer: "`CT(P1) = 9`, `CT(P2) = 8`, `CT(P3) = 5`; `Avg TAT = 7.33 ms` and `Avg WT = 4.33 ms`.",
            explanation: "Waiting times are $WT_1=4, WT_2=5, WT_3=4$, summing to $13/3 = 4.33\\text{ ms}$."
          },
          {
            id: "qr-os-rr-2",
            type: "Conceptual",
            question: "What happens if time quantum $q$ is chosen **too small** (e.g., $q = 0.01\\text{ ms}$ when context switch takes $0.01\\text{ ms}$)?",
            answer: "Context-switch overhead consumes 50%+ of total CPU time, severely degrading throughput (processor sharing illusion fails).",
            explanation: "Rule of thumb: $q$ should be at least 10–100x larger than the context-switch time."
          }
        ]
      },
      {
        id: "os-sched-mlq",
        title: "Multilevel Queue (MLQ) Scheduling",
        difficulty: "Intermediate",
        estimatedReadMins: 5,
        subtopic: "Partitioned Queues",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Multilevel Queue (MLQ) Scheduling** permanently partitions the Ready Queue into multiple separate priority queues (e.g., System, Interactive, Batch), where each queue runs its own internal algorithm (such as RR or FCFS) and processes **never move between queues**.",
        whyItExists:
          "Interactive editors and overnight database backups have incompatible scheduling needs; MLQ lets each workload class use a tailored policy (RR for foreground, FCFS for batch) with strict foreground priority.",
        howItWorks:
          "- **Permanent Assignment**: Upon creation, a process is classified permanently into one queue (`Q0`, `Q1`, or `Q2`) based on memory/type/user privilege.\n\n- **Intra-Queue Policy**: `Q0` (System) uses Priority/RR; `Q1` (Interactive) uses RR; `Q2` (Batch) uses FCFS.\n\n- **Inter-Queue Scheduling**: Either **Fixed-Priority** (`Q2` runs only when `Q0` and `Q1` are empty -> starvation risk) or **Time-Sliced** (`Q0/Q1` get 80% of CPU time, `Q2` gets 20%).",
        keyDetails: [
          "**Static Boundary**: Processes **cannot migrate** from `Q2` to `Q1` even if starved or behavior changes—that upgrade is MLFQ.",
          "**Low Overhead**: Queue selection is fast $O(1)$ bit-scan across $k$ queues."
        ],
        workedExample: {
          title: "80/20 Time-Sliced MLQ Across Foreground (RR) and Background (FCFS)",
          scenario:
            "A server has Foreground Queue `Q0` (RR, 80% CPU share) holding `I1(BT=4)` and Background Queue `Q1` (FCFS, 20% share) holding `B1(BT=10)`.",
          expectedOutcome:
            "In every 10 ms epoch, `Q0` gets 8 ms so `I1` finishes immediately in 4 ms, while `B1` still guarantees 2 ms progress per epoch instead of starving forever under fixed priority."
        },
        visual: {
          title: "Multilevel Queue (MLQ) Fixed Partition Architecture",
          caption: "Processes stay permanently assigned to one queue; inter-queue policy decides CPU allocation.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "q0",
                title: "Q0: System & Real-Time (Highest)",
                subtitle: "Policy: Preemptive Priority / RR q=4",
                items: ["Kernel workers · Watchdogs"],
                tone: "error"
              },
              {
                id: "q1",
                title: "Q1: Interactive Foreground",
                subtitle: "Policy: Round Robin q=8",
                items: ["Shell · IDE · Browser UI"],
                tone: "accent"
              },
              {
                id: "q2",
                title: "Q2: Background Batch (Lowest)",
                subtitle: "Policy: FCFS",
                items: ["Backups · Log compression (No migration!)"],
                tone: "success"
              }
            ],
            links: [
              { from: "q0", to: "q1", label: "Fixed Priority or 80/20 Slice" },
              { from: "q1", to: "q2", label: "Runs when higher empty / time-share" }
            ]
          },
          components: [
            { label: "Q0 System Queue", desc: "Always serviced first for critical OS responsiveness." },
            { label: "Q1 Interactive Queue", desc: "Uses Round Robin to keep user interfaces snappy." },
            { label: "Q2 Batch Queue", desc: "Low-overhead FCFS; starves under strict fixed priority unless time-sliced." }
          ],
          walkthroughSteps: [
            "New processes are permanently placed into Q0, Q1, or Q2 based on job type.",
            "Dispatcher checks Q0 first; only when Q0 is empty (or its slice ends) does Q1 run.",
            "Q2 runs only when Q0 and Q1 are empty (fixed priority) or during its reserved 20% slice."
          ]
        },
        examples: [
          {
            title: "Assigning Batch vs Real-Time Queue Policies in Linux",
            description: "Inspecting `SCHED_BATCH` / `SCHED_IDLE` vs `SCHED_RR` classifications conceptually aligned with MLQ.",
            language: "bash",
            code: `# Run a background batch job under low-priority SCHED_BATCH
chrt -b 0 echo "Queued in batch class"`,
            output: `Queued in batch class`
          }
        ],
        complexity: {
          timeAverage: "O(1) queue lookup across k fixed queues",
          space: "O(N)",
          notes: "Zero migration tracking keeps scheduling overhead minimal."
        },
        prosCons: {
          advantages: [
            "Low scheduling overhead with tailored policies per process class",
            "Protects critical system/interactive jobs from heavy batch workloads"
          ],
          disadvantages: [
            "Inflexible: processes cannot move between queues if their behavior shifts",
            "Strict fixed-priority MLQ causes starvation in lower queues"
          ],
          useCases: [
            "OS class separation (Real-Time vs Normal vs Idle queues)"
          ]
        },
        examPoints: [
          "**MLQ vs MLFQ**: In **MLQ**, processes are **permanently** bound to one queue; in **MLFQ**, processes **migrate dynamically** between queues based on CPU burst behavior.",
          "Under **strict fixed-priority MLQ**, a Batch process in `Q2` is preempted immediately if a job arrives in `Q0` or `Q1`."
        ],
        relatedConceptIds: ["os-sched-mlfq", "os-sched-priority", "os-sched-round-robin"],
        quickRevision: [
          {
            id: "qr-os-mlq-1",
            type: "Comparison",
            question: "What is the key structural difference between **MLQ** and **MLFQ**?",
            answer: "In **MLQ**, a process stays permanently in its initial queue; in **MLFQ**, processes dynamically move between queues (demotion on CPU exhaustion, boost on aging).",
            explanation: "MLFQ removes the need to know job behavior beforehand."
          },
          {
            id: "qr-os-mlq-2",
            type: "Scenario",
            question: "How can an MLQ scheduler avoid starving its lowest-priority Batch queue without enabling queue migration?",
            answer: "Use **time-slicing between queues** (e.g., 80% of CPU time to Foreground RR queue, 20% guaranteed to Background FCFS queue).",
            explanation: "Time-slicing bounds worst-case wait even under heavy foreground load."
          }
        ]
      },
      {
        id: "os-sched-mlfq",
        title: "Multilevel Feedback Queue (MLFQ) Scheduling",
        difficulty: "Advanced",
        estimatedReadMins: 6,
        subtopic: "Adaptive Feedback Scheduling",
        syllabusTags: ["Core CS Systems"],
        definition:
          "**Multilevel Feedback Queue (MLFQ)** is an adaptive multi-queue scheduler that learns process behavior automatically—starting new jobs in the highest-priority queue, **demoting** CPU-bound jobs that exhaust their quantum, keeping I/O-bound jobs near the top, and using periodic **Priority Boosts** to prevent starvation.",
        whyItExists:
          "Real OSes do not know in advance whether a newly launched program is short/interactive or long/CPU-bound. MLFQ achieves SJF-like turnaround and RR-like responsiveness *without* knowing future burst lengths.",
        howItWorks:
          "- **Rule 1 & 2**: Higher queue $Q_0$ preempts $Q_1$, which preempts $Q_2$. Within a queue, jobs run Round Robin (often with exponentially larger quanta down the hierarchy: $q_0=4, q_1=8, q_2=\\text{FCFS}$).\n\n- **Rule 3 (Optimistic Entry)**: Every new process enters $Q_0$ (assuming it might be interactive/short).\n\n- **Rule 4 (Demotion)**: If a job uses up its entire time allotment at $Q_i$, it is demoted to $Q_{i+1}$. If it yields early for I/O, it stays at $Q_i$.\n\n- **Rule 5 (Priority Boost)**: Every $S$ ms, move **all** jobs back to $Q_0$—preventing starvation and allowing batch jobs that turn interactive to regain speed.",
        keyDetails: [
          "**5 Tuning Parameters**: Number of queues, per-queue algorithm, demotion rule, promotion/boost rule, and entry queue.",
          "**Gaming Prevention**: Modern MLFQ tracks *total* CPU time used at a level (not just single slice) so apps cannot game the scheduler by sleeping right before $q$ expires."
        ],
        workedExample: {
          title: "Tracing a 25 ms CPU-Bound Job Through `Q0(q=4) -> Q1(q=8) -> Q2(FCFS)`",
          scenario:
            "A CPU-bound job `J` (25 ms total) and an interactive shell `I` (2 ms bursts before I/O) enter an MLFQ with `Q0(q=4), Q1(q=8), Q2(FCFS)`, boost every 50 ms.",
          expectedOutcome:
            "`J` starts in `Q0`, exhausts 4 ms -> demoted to `Q1` (rem=21); runs 8 ms -> demoted to `Q2` (rem=13) where it runs in background. Meanwhile `I` uses 2 ms < 4 ms before blocking on I/O, staying permanently in `Q0` for instant response."
        },
        visual: {
          title: "MLFQ Demotion & Periodic Aging Boost",
          caption: "CPU hogs sink into Q2 with longer quanta; short I/O bursts stay in Q0; periodic boost prevents starvation.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "q0",
                title: "Q0: Highest Priority (RR, q = 4 ms)",
                subtitle: "New Jobs + I/O-Bound Interactive Tasks",
                items: ["Finishes/blocks < 4 ms -> stays in Q0", "Exhausts 4 ms -> demote to Q1"],
                tone: "success"
              },
              {
                id: "q1",
                title: "Q1: Medium Priority (RR, q = 8 ms)",
                subtitle: "Moderate CPU Bursts",
                items: ["Exhausts 8 ms -> demote to Q2"],
                tone: "accent"
              },
              {
                id: "q2",
                title: "Q2: Lowest Priority (FCFS / Long Slice)",
                subtitle: "Heavy CPU-Bound Batch Jobs",
                items: ["Runs when Q0 & Q1 empty", "Every S ms: Priority Boost -> Q0"],
                tone: "warn"
              }
            ],
            links: [
              { from: "q0", to: "q1", label: "Used full q=4" },
              { from: "q1", to: "q2", label: "Used full q=8" },
              { from: "q2", to: "q0", label: "Periodic Boost (Anti-Starvation)" }
            ]
          },
          components: [
            { label: "Q0 (q=4 ms)", desc: "Minimizes response time for newly arrived and interactive jobs." },
            { label: "Demotion Path (Q0 -> Q1 -> Q2)", desc: "Automatically isolates heavy CPU hogs into lower-priority queues." },
            { label: "Priority Boost", desc: "Resets all waiting jobs to Q0 periodically so Q2 jobs never starve." }
          ],
          walkthroughSteps: [
            "Both `J` (25 ms CPU) and `I` (2 ms I/O) enter at `Q0 (q=4)`.",
            "`I` blocks at 2 ms and stays in `Q0`; `J` consumes all 4 ms and sinks to `Q1 (q=8)` then `Q2`.",
            "Every `S` ms, Priority Boost lifts `J` back to `Q0` so it never starves under continuous `Q0` arrivals."
          ]
        },
        examples: [
          {
            title: "Simulating MLFQ Queue Migration in C",
            description: "Tracking a 25 ms job sinking through `Q0(q=4) -> Q1(q=8) -> Q2(FCFS)`.",
            language: "c",
            code: `#include <stdio.h>

int main(void) {
    int rem = 25, q[3] = {4, 8, 100}, lvl = 0, t = 0;
    while (rem > 0) {
        int run = rem < q[lvl] ? rem : q[lvl];
        printf("Q%d: runs %d..%d (%d ms), rem=%d\\n", lvl, t, t + run, run, rem - run);
        t += run; rem -= run;
        if (rem > 0 && lvl < 2) lvl++; /* Demote on full quantum */
    }
    return 0;
}`,
            output: `Q0: runs 0..4 (4 ms), rem=21
Q1: runs 4..12 (8 ms), rem=13
Q2: runs 12..25 (13 ms), rem=0`
          }
        ],
        complexity: {
          timeAverage: "O(1) queue selection across fixed k levels",
          space: "O(N)",
          notes: "Most general-purpose OSes (FreeBSD, Windows, Solaris, macOS) derive from MLFQ variants."
        },
        prosCons: {
          advantages: [
            "Achieves low Response Time for interactive tasks *and* SJF-like efficiency without burst prediction",
            "Periodic Priority Boost eliminates starvation"
          ],
          disadvantages: [
            "Most complex classic scheduler to tune ($k$, quanta, boost interval $S$)",
            "Susceptible to quantum-gaming unless total allotment per level is tracked"
          ],
          useCases: [
            "Windows NT scheduler, FreeBSD 4BSD/ULE, Solaris TS, macOS Mach scheduler"
          ]
        },
        examPoints: [
          "Why do quanta **increase** in lower MLFQ queues ($4, 8, 16\\dots$)? Because CPU-bound jobs in lower queues need fewer, longer runs to amortize context-switch overhead.",
          "Without a **Priority Boost (Aging)** edge from `Q2 -> Q0`, MLFQ still suffers starvation."
        ],
        relatedConceptIds: ["os-sched-mlq", "os-sched-round-robin", "os-sched-priority"],
        quickRevision: [
          {
            id: "qr-os-mlfq-1",
            type: "Conceptual",
            question: "How does MLFQ distinguish an **interactive/I/O-bound** job from a **CPU-bound** job without prior knowledge?",
            answer: "Every job starts in the top queue (`Q0`). I/O-bound jobs block before exhausting `q0` and stay in `Q0`; CPU-bound jobs consume the full quantum and get demoted to lower queues.",
            explanation: "Past CPU consumption acts as a proxy for future burst behavior."
          },
          {
            id: "qr-os-mlfq-2",
            type: "Technical",
            question: "What two problems does the **Priority Boost** rule solve in MLFQ?",
            answer: "1. Prevents **starvation** of low-queue jobs; 2. Allows a CPU-bound job that later becomes interactive to regain high-priority responsiveness.",
            explanation: "Resetting all jobs to `Q0` every $S$ ms handles both."
          }
        ]
      }
    ]
  }
];
