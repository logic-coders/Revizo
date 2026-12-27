import { CoreCSTopic } from "@/types/core-cs";

export const LINUX_PART1_TOPICS: CoreCSTopic[] = [
  // ============================================================================
  // MODULE 1: Architecture, Filesystem & Access Control (Topics 1–6)
  // ============================================================================

  // TOPIC 1: Linux Architecture
  {
    id: "lnx-t-architecture",
    title: "1. Linux Architecture",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "Layered architecture from hardware through kernel, system call interface, GNU C library (glibc), and user-space shell/apps; CPU privilege rings (Ring 0 vs Ring 3); and the full BIOS/UEFI → GRUB → Kernel → init/systemd boot chain.",
    concepts: [
      {
        id: "lnx-architecture",
        title: "Linux Architecture, Privilege Rings & Boot Sequence",
        difficulty: "Beginner",
        estimatedReadMins: 9,
        subtopic: "Architecture & Boot",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "OS Architecture", "Boot Sequence"],
        definition:
          "**Linux** is a layered Unix-like operating system composed of the **Linux kernel** (the privileged core managing hardware, memory, processes, filesystems, and networking) wrapped by **GNU user-space libraries and utilities** (collectively often called GNU/Linux). Every user request travels downward from **User Space (Ring 3)** through the **System Call Interface** into **Kernel Space (Ring 0)** before touching physical hardware.",
        whyItExists:
          "If user applications could directly write to disk controllers, overwrite arbitrary RAM pages, or halt the CPU, a single buggy script could crash the entire server or steal another user's credentials. Separating **Ring 0 (Kernel Space)** from **Ring 3 (User Space)** enforces hardware-backed memory protection, fair multitasking, and portable programming APIs across diverse hardware.",
        howItWorks:
          "### 1. The Five Architectural Layers (Bottom to Top)\n- **Hardware Layer**: CPU, RAM, storage controllers (NVMe/SATA), NICs, and peripheral buses.\n- **Kernel Layer (Ring 0)**: Executes privileged CPU instructions, manages virtual memory, schedules threads, drives devices, and enforces permissions.\n- **System Call Interface (SCI)**: The strict trap/gateway (e.g., `syscall` instruction on x86_64) exposing ~300–450 safe services (`read`, `write`, `openat`, `fork`/`clone`, `execve`, `socket`).\n- **System Libraries (glibc / musl)**: Wrap raw numeric syscalls into portable C/POSIX functions (e.g., `printf()` buffers output in user space before calling `write()`).\n- **Shell & User-Space Applications (Ring 3)**: Shells (`bash`, `zsh`), core utilities (`ls`, `grep`), daemons (`sshd`, `nginx`), and desktop/server apps.\n\n### 2. CPU Privilege Rings (x86 / x86_64 Protection)\nModern x86 CPUs define four hardware rings (0–3), though Linux actively uses only **Ring 0** (Supervisor/Kernel mode — unrestricted instructions and full physical memory mapping) and **Ring 3** (User mode — restricted virtual address space, cannot execute `cli`, `hlt`, or direct I/O port writes). Rings 1 and 2 are unused by standard Linux kernels. A user process enters Ring 0 strictly via **syscalls**, **hardware interrupts** (timer/disk/NIC), or **CPU exceptions** (page fault, divide-by-zero).\n\n### 3. The 6-Stage Linux Boot Sequence\n1. **Power-On & Firmware (BIOS / UEFI)**: Runs POST (Power-On Self-Test), initializes RAM/buses. Legacy **BIOS** reads the first **512-byte MBR** (446-byte bootloader code + 64-byte partition table + 2-byte magic `0x55AA`); modern **UEFI** reads the **FAT32 EFI System Partition (ESP)** and executes an `.efi` binary (supporting GPT disks > 2 TB and Secure Boot).\n2. **Bootloader (GRUB2)**: Presents OS/kernel selection menu, loads the compressed kernel image (`vmlinuz`) and initial RAM disk (`initramfs`/`initrd`) into memory, and passes kernel parameters (`root=`, `ro`, `quiet`).\n3. **Kernel Decompression & Initialization**: Kernel decompresses itself, probes hardware, mounts `initramfs` as a temporary root filesystem containing storage drivers (LVM, RAID, NVMe, ext4) needed to locate the real root disk.\n4. **Pivot to Real Root**: After loading required modules, the kernel mounts the real `/` filesystem (initially read-only for `fsck`, then remounted read-write).\n5. **PID 1 (`init` / `systemd`)**: Kernel executes `/sbin/init` (symlinked to `/lib/systemd/systemd` on modern distros) as **PID 1**, the ancestor of all user-space processes.\n6. **Targets / Runlevels & Login**: `systemd` starts dependencies in parallel up to `default.target` (`multi-user.target` = headless server, equivalent to old SysV runlevel 3; `graphical.target` = GUI, runlevel 5), launching `sshd`, networking, logging, and `getty`/display manager.\n\n### 4. Common Failure Points & Troubleshooting\n- **`No bootable device` / MBR corruption**: Firmware cannot find a valid boot record or UEFI entry — verify boot order, ESP partition, or reinstall GRUB from a Live ISO.\n- **`GRUB rescue>` prompt**: `/boot/grub` was moved, deleted, or disk UUID changed — inspect partitions with `ls` inside GRUB rescue or rebuild `grub.cfg` via `update-grub` / `grub2-mkconfig`.\n- **`Kernel panic - not syncing: VFS: Unable to mount root fs`**: Missing driver inside `initramfs` or wrong `root=UUID=...` kernel arg — regenerate `initramfs` (`update-initramfs -u` or `dracut -f`) or boot the previous kernel entry from GRUB.",
        keyDetails: [
          "**Ring 0 vs Ring 3**: Only the kernel executes in Ring 0; user apps and shells run in Ring 3 and must trap into the kernel via syscalls (or trigger an interrupt/exception) to access hardware.",
          "**BIOS/MBR vs UEFI/GPT**: MBR is capped at 512 bytes total (4 primary partitions, 2 TB max disk), whereas UEFI reads `.efi` binaries from a FAT32 ESP on GPT disks (128 default partitions, zettabyte scale, Secure Boot).",
          "**Why `initramfs` Exists**: Storage drivers (e.g., NVMe, RAID, LUKS decryption, LVM) are often compiled as kernel modules stored inside the root filesystem—`initramfs` breaks the chicken-and-egg cycle by providing those modules in RAM first.",
          "**glibc Is User Space**: Calling `printf()` or `malloc()` does NOT automatically invoke a syscall every time; `glibc` runs in Ring 3 and batches I/O or carves heap blocks before calling `write()` or `brk()`/`mmap()`.",
          "**PID 1 Is Special**: `/sbin/init` (`systemd`) is the first user-space process; if PID 1 dies, the kernel immediately raises a **kernel panic**.",
          "**Systemd Targets vs SysV Runlevels**: `poweroff.target` = 0, `rescue.target` = 1, `multi-user.target` = 3, `graphical.target` = 5, `reboot.target` = 6.",
          "**`vmlinuz` Meaning**: `vm` = virtual memory support, `linux` = Linux kernel, `z` = compressed bootable image stored under `/boot`."
        ],
        workedExample: {
          title: "Tracing `cat /etc/hostname` Across Privilege Rings",
          scenario:
            "A user types `cat /etc/hostname` in a bash terminal on an x86_64 Ubuntu server running systemd.",
          expectedOutcome:
            "1) `bash` (Ring 3) parses the command, calls `glibc` wrappers around `clone()`/`execve()` to spawn `/usr/bin/cat`. 2) `cat` (Ring 3) calls `fopen()`/`open()`, which invokes the `openat` syscall, transitioning CPU Ring 3 → Ring 0. 3) The kernel VFS checks inode permissions, reads the disk block (or page cache) via the storage driver, copies bytes to user buffer, and returns to Ring 3. 4) `cat` invokes `write(1, ...)` to print the hostname to stdout, then `exit_group(0)` releases its resources."
        },
        visual: {
          title: "Linux Layered Architecture & Privilege Boundary",
          caption: "User-space programs cannot touch hardware directly; every privileged request crosses the Ring 3 → Ring 0 syscall gate.",
          spec: {
            kind: "architecture-flow",
            layout: "vertical",
            boxes: [
              {
                id: "apps",
                title: "User Applications & Shells (Ring 3)",
                subtitle: "Restricted Virtual Memory · User Space",
                items: ["bash / zsh / Python / nginx / sshd", "Coreutils: ls, grep, cat, cp"],
                tone: "success"
              },
              {
                id: "glibc",
                title: "Standard Libraries — glibc / musl (Ring 3)",
                subtitle: "POSIX API Wrappers & Buffering",
                items: ["printf(), fopen(), malloc(), pthread_create()", "Reduces raw syscall overhead via buffering"],
                tone: "neutral"
              },
              {
                id: "sci",
                title: "System Call Interface (CPU Trap: syscall / sysret)",
                subtitle: "Ring 3 ↔ Ring 0 Hardware Boundary",
                items: ["openat, read, write, clone, execve, mmap, socket"],
                tone: "warn"
              },
              {
                id: "kernel",
                title: "Linux Kernel (Ring 0)",
                subtitle: "Unrestricted Supervisor Mode · Kernel Space",
                items: ["Scheduler · Memory Manager · VFS · Network Stack · Drivers"],
                tone: "accent"
              },
              {
                id: "hw",
                title: "Physical Hardware",
                subtitle: "CPU · RAM · NVMe/SATA · NIC · Interrupt Controller",
                items: ["Raises IRQ hardware interrupts back to Kernel"],
                tone: "dim"
              }
            ],
            links: [
              { from: "apps", to: "glibc", label: "Library calls", bidirectional: true },
              { from: "glibc", to: "sci", label: "syscall instruction", bidirectional: true },
              { from: "sci", to: "kernel", label: "Dispatch via sys_call_table", bidirectional: true },
              { from: "kernel", to: "hw", label: "MMIO / DMA / IRQs", bidirectional: true }
            ]
          },
          components: [
            { label: "Ring 3 (User Space)", desc: "Applications and glibc run here with isolated virtual memory; a crash kills only that process." },
            { label: "System Call Interface", desc: "Validated gate that switches CPU privilege level from Ring 3 to Ring 0 and checks arguments/permissions." },
            { label: "Ring 0 (Kernel Space)", desc: "Full hardware access; manages drivers, interrupts, page tables, and scheduling across all processes." }
          ],
          walkthroughSteps: [
            "An application calls a high-level library function such as `fopen()` inside `glibc` (still in Ring 3).",
            "`glibc` loads the syscall number into a CPU register (e.g., `rax`) and executes `syscall`, switching to Ring 0.",
            "The kernel validates pointers and permissions, executes the driver or VFS operation, copies results back, and runs `sysret` to return to Ring 3."
          ]
        },
        extraVisuals: [
          {
            title: "Linux Boot Sequence: Power-On to Login Prompt",
            caption: "Each stage loads and hands execution control to the next more capable software layer.",
            spec: {
              kind: "state-steps",
              steps: [
                {
                  stepTitle: "1. BIOS / UEFI",
                  statusNote: "POST & firmware init",
                  cells: [
                    { label: "BIOS: 512B MBR", highlight: "warn" },
                    { label: "UEFI: FAT32 ESP", highlight: "accent" }
                  ]
                },
                {
                  stepTitle: "2. GRUB2",
                  statusNote: "Reads grub.cfg",
                  cells: [
                    { label: "Load vmlinuz", highlight: "accent" },
                    { label: "Load initramfs", highlight: "dim" }
                  ]
                },
                {
                  stepTitle: "3. Kernel Init",
                  statusNote: "Ring 0 active",
                  cells: [
                    { label: "Decompress Kernel", highlight: "accent" },
                    { label: "Temp root + drivers", highlight: "warn" }
                  ]
                },
                {
                  stepTitle: "4. Mount /",
                  statusNote: "Pivot to real disk",
                  cells: [
                    { label: "fsck (ro → rw)", highlight: "success" }
                  ]
                },
                {
                  stepTitle: "5. PID 1 systemd",
                  statusNote: "User space starts",
                  cells: [
                    { label: "default.target", highlight: "success" },
                    { label: "sshd / getty", highlight: "accent" }
                  ]
                }
              ]
            },
            components: [
              { label: "Firmware + GRUB2", desc: "Locate and load the compressed kernel (`vmlinuz`) and initial RAM filesystem (`initramfs`) into memory." },
              { label: "Kernel + initramfs", desc: "Bootstrap storage drivers before mounting the real root partition." },
              { label: "PID 1 (systemd)", desc: "Launches targets, services, networking, and login terminals in parallel." }
            ],
            walkthroughSteps: [
              "POST verifies RAM and basic buses before jumping to MBR (BIOS) or the `.efi` loader on the ESP (UEFI).",
              "GRUB2 loads `vmlinuz` and `initramfs` into RAM, letting the kernel mount encrypted/LVM/RAID root devices.",
              "Once `/` is mounted read-write, the kernel spawns PID 1 (`systemd`), bringing the system to `multi-user.target` or `graphical.target`."
            ]
          }
        ],
        comparisonTable: {
          title: "Legacy BIOS/MBR vs Modern UEFI/GPT & Core Architecture Inspection Commands",
          headers: ["Feature / Command", "Legacy BIOS / MBR", "Modern UEFI / GPT", "Purpose / Notes"],
          rows: [
            ["Boot Record Location", "First 512 bytes (MBR)", "FAT32 EFI System Partition (ESP)", "UEFI directly executes `.efi` binaries"],
            ["Max Disk Size", "2 TB (32-bit LBA)", "> 9 ZB (64-bit LBA)", "GPT stores backup partition table at disk end"],
            ["Primary Partitions", "4 primary (or 3 + extended)", "128 by default", "No extended/logical partition hack needed"],
            ["Security Feature", "No firmware signature check", "Secure Boot (signed binaries)", "Blocks unsigned bootkits/rootkits"],
            ["`uname -a`", "Kernel version & arch", "Same across firmware", "Shows release, build host, CPU arch (`x86_64`)"],
            ["`systemd-analyze blame`", "N/A on SysV init", "Boot time per unit", "Diagnoses slow services delaying startup"]
          ]
        },
        examples: [
          {
            title: "Inspect Kernel, CPU Architecture, Firmware Mode & Boot Timing",
            description: "Run these diagnostic commands on any Linux host to inspect its runtime layer, privilege architecture, and boot performance.",
            language: "bash",
            code: `# 1. Kernel release, version, architecture, OS
uname -srmo

# 2. Check whether system booted via UEFI or legacy BIOS
[ -d /sys/firmware/efi ] && echo "UEFI boot mode" || echo "Legacy BIOS boot mode"

# 3. Verify PID 1 and active systemd default target
ps -p 1 -o pid,ppid,comm
systemctl get-default

# 4. Measure total boot time broken down by firmware, loader, kernel, userspace
systemd-analyze`,
            output: `Linux 6.5.0-44-generic x86_64 GNU/Linux
UEFI boot mode
  PID  PPID COMM
    1     0 systemd
multi-user.target
Startup finished in 4.120s (firmware) + 1.842s (loader) + 1.915s (kernel) + 6.403s (userspace) = 14.280s`
          },
          {
            title: "Inspect Boot Artifacts in `/boot` and Current Kernel Ring Buffer",
            description: "Verify the exact `vmlinuz` kernel image, `initrd`/`initramfs`, and early kernel messages via `dmesg`.",
            language: "bash",
            code: `# List kernel image and initramfs files
ls -lh /boot/vmlinuz-* /boot/initrd.img-* | head -n 4

# View the first 5 kernel boot log lines (requires root/dmesg_restrict=0)
sudo dmesg | head -n 5

# Inspect slow services during boot
systemd-analyze blame | head -n 3`,
            output: `-rw-r--r-- 1 root root  14M Jul 10 08:12 /boot/vmlinuz-6.5.0-44-generic
-rw-r--r-- 1 root root  68M Jul 10 08:14 /boot/initrd.img-6.5.0-44-generic
[    0.000000] Linux version 6.5.0-44-generic (buildd@lcy02-amd64-044)
[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-6.5.0-44-generic root=UUID=a1b2... ro quiet
[    0.000000] BIOS-provided physical RAM map:
[    0.000000] BIOS-e820: [mem 0x0000000000000000-0x000000000009fbff] usable
[    0.000000] NX (Execute Disable) protection: active
2.418s NetworkManager-wait-online.service
1.105s docker.service
0.612s postgresql@16-main.service`
          }
        ],
        prosCons: {
          advantages: [
            "Strict Ring 0 / Ring 3 isolation prevents a buggy user application from crashing the entire OS.",
            "POSIX-compliant `glibc` and syscall APIs keep applications portable across x86_64, ARM64, and RISC-V.",
            "Parallelized `systemd` unit boot and modular `initramfs` deliver fast, resilient server startups."
          ],
          disadvantages: [
            "Crossing the Ring 3 ↔ Ring 0 boundary via syscalls carries context-switch and cache-flush overhead (especially after Spectre/Meltdown mitigations like KPTI).",
            "A bug or panic in a Ring 0 kernel module or driver immediately halts the whole machine.",
            "Bootloader/initramfs misconfigurations require recovery consoles or Live ISOs to repair."
          ],
          useCases: [
            "Diagnosing slow server startups (`systemd-analyze blame`) or kernel panics after patching.",
            "Hardening production servers with UEFI Secure Boot and minimal installed packages.",
            "Understanding why containers share the host Ring 0 kernel while maintaining isolated Ring 3 user spaces."
          ]
        },
        examPoints: [
          "Linux actively uses **Ring 0** (kernel/supervisor mode) and **Ring 3** (user mode) on x86_64; Rings 1 and 2 are normally unused.",
          "**Boot order trap**: `BIOS/UEFI → GRUB2 (bootloader) → vmlinuz + initramfs → mount real / → PID 1 (init/systemd) → targets/services`. Never put `systemd` before kernel initialization!",
          "Legacy MBR is **512 bytes** (446B bootloader + 64B partition table + 2B `0x55AA` signature) with a **2 TB** disk cap.",
          "`initramfs` exists specifically to supply kernel drivers (RAID, LVM, NVMe, encryption) needed to mount the real root filesystem.",
          "`multi-user.target` maps to legacy runlevel **3** (CLI multi-user with networking); `graphical.target` maps to runlevel **5**.",
          "Supporting topic note: Linux architecture reinforces core Operating Systems concepts alongside the official Shell Programming syllabus."
        ],
        quickRevision: [
          {
            id: "lnx-arch-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Privilege Rings",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which x86/x86_64 CPU privilege rings are actively used by the standard Linux kernel and user applications, respectively?",
            options: [
              "Ring 0 for kernel, Ring 3 for user applications",
              "Ring 1 for kernel, Ring 2 for user applications",
              "Ring 3 for kernel, Ring 0 for user applications",
              "Ring 0 for kernel and glibc, Ring 2 for shells"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Linux uses Ring 0 (most privileged / supervisor mode) for the kernel and Ring 3 (least privileged / user mode) for user-space libraries, shells, and applications.",
              "Incorrect. Rings 1 and 2 are unused by standard Linux; they were designed for segmented OS models like OS/2 or paravirtualized Xen guests.",
              "Incorrect. Ring numbers decrease as privilege increases—Ring 0 is the highest privilege, not Ring 3.",
              "Incorrect. `glibc` executes entirely in Ring 3 (user space) and traps into Ring 0 only when invoking a system call."
            ],
            answer: "Ring 0 for kernel, Ring 3 for user applications",
            explanation: "On x86/x86_64, Ring 0 grants unrestricted hardware access (kernel mode), while Ring 3 enforces memory and instruction restrictions (user mode)."
          },
          {
            id: "lnx-arch-q2",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Boot Sequence",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the correct chronological sequence of Linux boot stages on a modern server?",
            options: [
              "UEFI → GRUB2 → Kernel + initramfs → Mount real / → PID 1 (systemd) → default.target",
              "GRUB2 → UEFI → systemd → Kernel + initramfs → Mount real / → default.target",
              "UEFI → Kernel → GRUB2 → Mount real / → initramfs → PID 1 (systemd)",
              "UEFI → GRUB2 → Mount real / → initramfs → Kernel → default.target"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. Firmware (UEFI/BIOS) launches GRUB2, which loads `vmlinuz` and `initramfs`; the kernel loads storage drivers from `initramfs`, mounts the real `/`, starts PID 1 (`systemd`), and reaches `default.target`.",
              "Incorrect. UEFI firmware executes before GRUB2, and the kernel must initialize before PID 1 (`systemd`) can run.",
              "Incorrect. GRUB2 is the bootloader that loads the kernel, not the other way around, and `initramfs` is used before mounting the real `/`.",
              "Incorrect. The kernel cannot mount the real `/` before the kernel itself is loaded and decompressed."
            ],
            answer: "UEFI → GRUB2 → Kernel + initramfs → Mount real / → PID 1 (systemd) → default.target",
            explanation: "Each layer initializes just enough context to load the next layer: firmware → bootloader → kernel/initramfs → real root filesystem → PID 1 (`systemd`)."
          },
          {
            id: "lnx-arch-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "initramfs & Boot Troubleshooting",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "After moving a Linux VM from standard SATA storage to an encrypted NVMe RAID volume, boot fails with `Kernel panic - not syncing: VFS: Unable to mount root fs`. What is the primary reason?",
            options: [
              "`glibc` is missing from `/usr/lib` inside user space",
              "The `initramfs` lacks the required NVMe/RAID/encryption kernel modules to mount `/`",
              "CPU Ring 3 blocked `systemd` from reading `/etc/fstab`",
              "The MBR signature `0x55AA` is missing from `/var/log`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `glibc` is only needed after user space starts; the panic happens earlier when the kernel tries to mount `/`.",
              "Correct. The kernel needs drivers for NVMe, RAID, or LUKS inside `initramfs` to unlock and mount the real root filesystem.",
              "Incorrect. `systemd` has not started yet when the kernel panics trying to mount the root filesystem.",
              "Incorrect. MBR resides in sector 0 of the boot disk, never inside `/var/log`, and a missing MBR fails before the kernel even loads."
            ],
            answer: "The `initramfs` lacks the required NVMe/RAID/encryption kernel modules to mount `/`",
            explanation: "`initramfs` resolves the chicken-and-egg problem by bundling the drivers needed to mount the real `/` filesystem; regenerating it (`dracut -f` or `update-initramfs -u`) fixes missing-driver panics."
          },
          {
            id: "lnx-arch-q4",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "BIOS/MBR vs UEFI/GPT",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately differentiates legacy BIOS/MBR from UEFI/GPT booting?",
            options: [
              "MBR supports disks over 10 TB natively without GPT",
              "UEFI uses a 512-byte sector-0 boot block with a maximum of 4 primary partitions",
              "MBR is limited to 512 bytes and 2 TB disks, while UEFI loads `.efi` binaries from a FAT32 ESP on GPT",
              "BIOS enforces Secure Boot cryptographic signatures by default"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. MBR uses 32-bit LBA entries, capping usable disk size at 2 TB (with 512-byte sectors).",
              "Incorrect. Those are legacy MBR limitations, not UEFI/GPT limitations.",
              "Correct. Legacy MBR fits in 512 bytes (446B code + 64B table + 2B magic) and tops out at 2 TB; UEFI reads `.efi` executables from a FAT32 EFI System Partition and uses GPT for > 2 TB disks.",
              "Incorrect. Secure Boot is a UEFI specification feature, not legacy BIOS."
            ],
            answer: "MBR is limited to 512 bytes and 2 TB disks, while UEFI loads `.efi` binaries from a FAT32 ESP on GPT",
            explanation: "UEFI/GPT overcomes MBR's 512-byte size, 4-primary-partition limit, 2 TB cap, and lack of cryptographic boot verification."
          },
          {
            id: "lnx-arch-q5",
            type: "Assertion-Reasoning",
            difficulty: "Intermediate",
            subtopic: "System Calls & Libraries",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Assertion (A): Every single `printf()` call in a C program triggers a separate `write()` system call into Kernel Space.\nReason (R): User-space programs cannot directly access hardware devices without crossing the Ring 3 → Ring 0 boundary.",
            options: [
              "Both A and R are true, and R is the correct explanation of A",
              "Both A and R are true, but R is NOT the correct explanation of A",
              "A is true, but R is false",
              "A is false, but R is true"
            ],
            correctOptionIndex: 3,
            optionExplanations: [
              "Incorrect. Assertion A is false because `glibc` buffers stdout in user space (line-buffered for terminals, block-buffered for files/pipes).",
              "Incorrect. Assertion A is false even though Reason R is true.",
              "Incorrect. The truth values are reversed: A is false and R is true.",
              "Correct. `glibc` buffers `printf()` output in Ring 3 and only calls `write()` when flushed (e.g., newline on TTY, buffer full, or `fflush`), so A is false. R is true because Ring 3 cannot write directly to hardware."
            ],
            answer: "A is false, but R is true",
            explanation: "A major reason `glibc` sits in Ring 3 is performance: stdio buffering reduces expensive Ring 3 ↔ Ring 0 transitions while still honoring the rule that actual I/O requires a syscall."
          }
        ]
      }
    ]
  },

  // TOPIC 2: Kernel and Shell
  {
    id: "lnx-t-kernel-shell",
    title: "2. Kernel and Shell",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "Inside Linux's monolithic modular kernel subsystems (scheduler, VFS, memory manager, networking, loadable `.ko` drivers), the shell REPL loop, built-ins vs external binaries, and inspecting live syscalls with `strace`.",
    concepts: [
      {
        id: "lnx-kernel-shell",
        title: "Monolithic Modular Kernel, Shell REPL & `strace`",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Kernel & Shell Internals",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Kernel", "Shell", "Syscalls"],
        definition:
          "The **Linux kernel** is a **monolithic yet modular** kernel: all core subsystems share one single Ring 0 address space for high speed, while drivers and filesystems can be dynamically loaded or unloaded at runtime as `.ko` (**Loadable Kernel Modules**). The **Shell** (e.g., `bash`) is a plain Ring 3 **command interpreter** that implements a **Read-Eval-Print Loop (REPL)** to parse user input and launch programs via syscalls.",
        whyItExists:
          "Combining a monolithic address space with loadable modules gives Linux microkernel-like flexibility (no reboot to add a driver, tiny disk footprint for unused hardware) without microkernel IPC overhead. Meanwhile, keeping the **shell in user space** lets users swap shells freely (`sh`, `bash`, `zsh`, `fish`) and keeps parsing bugs out of Ring 0.",
        howItWorks:
          "### 1. Five Core Subsystems of the Linux Kernel\n- **Process Scheduler (CFS / EEVDF)**: Picks which runnable thread gets CPU time, balances across cores, and manages context switches.\n- **Memory Manager (MM)**: Maintains per-process virtual address spaces, page tables, slab allocator, demand paging, page cache, and swap.\n- **Virtual File System (VFS)**: Provides one uniform API (`open`, `read`, `write`, `stat`) across `ext4`, `XFS`, `tmpfs`, `NFS`, and `/proc` — implementing Unix's *\"everything is a file\"* abstraction.\n- **Network Stack**: Implements sockets, TCP/UDP/IP, routing, `netfilter`/`nftables` firewalls, and NIC packet queuing.\n- **Device Drivers & Loadable Modules (`.ko`)**: Hardware/filesystem drivers plugged dynamically into Ring 0 via `modprobe` / `insmod` / `rmmod` (`lsmod` lists loaded modules).\n\n### 2. Monolithic vs Microkernel vs Hybrid\n- **Monolithic (Linux, FreeBSD)**: Scheduler, VFS, MM, network, and drivers all run in Ring 0. Direct C function calls → blazing fast; downside: one buggy driver can crash the kernel.\n- **Microkernel (MINIX 3, QNX, seL4)**: Only IPC, minimal scheduling, and basic address-space control stay in Ring 0; drivers/FS run in isolated Ring 3 servers. Safer fault isolation; higher IPC message overhead.\n\n### 3. The Shell REPL Execution Cycle\n1. **Read**: Print prompt (`PS1`), read command line from stdin/terminal.\n2. **Parse & Expand**: Tokenize quotes, expand aliases, `$VAR`, globs (`*.log`), command substitution (`$(...)`), and wire I/O redirections (`>`, `|`).\n3. **Resolve Command Precedence**: `alias` → `shell keyword` → `function` → **built-in** (`cd`, `export`, `echo`, `pwd`, `exit`) → **external binary** found by scanning `$PATH` left-to-right.\n4. **Execute**:\n   - **Built-in**: Runs *inside the current shell process* — zero `fork`/`exec`, AND able to modify the shell's own state (why `cd` MUST be a built-in!).\n   - **External binary** (e.g., `/usr/bin/ls`): Shell calls `fork()`/`clone()` to duplicate itself, child redirects file descriptors and calls `execve()` to replace its memory image with the binary, while parent calls `wait4()` (unless backgrounded with `&`).\n5. **Print & Loop**: Collect exit status (`$?`, `0` = success, non-zero = failure) and print the next prompt.\n\n### 4. `strace` Intuition & Common Failures\n`strace` uses the `ptrace` syscall to intercept every Ring 3 ↔ Ring 0 syscall made by a command along with arguments, return values, and errors (`ENOENT`, `EACCES`).\n- **`command not found`**: Executable not in any `$PATH` directory (exit status `127`).\n- **`Permission denied`**: File exists in `$PATH` or path, but lacks execute (`+x`) bit (exit status `126`).\n- **`modprobe: FATAL: Module xyz not found`**: `.ko` module not compiled for running `uname -r` kernel version (common after kernel upgrade before reboot).",
        keyDetails: [
          "**Why `cd` Must Be a Built-In**: If `cd` were an external binary, it would change the working directory of the short-lived child process and exit, leaving the parent shell's directory unchanged.",
          "**Command Resolution Order in Bash**: Alias → Shell reserved word (`if`, `for`) → Shell function → Built-in → `$PATH` external binary (inspect with `type -a cmd`).",
          "**Exit Codes `126` vs `127`**: `127` = command not found; `126` = found but not executable (`chmod +x` or wrong CPU arch); `128 + N` = killed by signal `N` (e.g., `137` = `SIGKILL(9)`).",
          "**`modprobe` vs `insmod`**: `insmod` loads a raw `.ko` file without resolving module dependencies; `modprobe` resolves dependencies automatically via `modules.dep` and reads `/etc/modprobe.d/`.",
          "**`strace` Performance Cost**: Tracing halts the target twice per syscall (entry and exit), slowing I/O-heavy apps significantly — use targeted flags like `-e trace=openat,read` or `-f` (follow forks).",
          "**Kernel Space vs User Space**: Only kernel code shares global kernel data structures; each user-space process gets an isolated virtual address space (e.g., 128 TiB canonical user space on 4-level paging x86_64)."
        ],
        workedExample: {
          title: "Why `type echo` vs `/bin/echo` Behaves Differently",
          scenario:
            "A user compares running `cd /tmp`, `echo hi`, and `ls /tmp` in bash, then checks each with `type` and `strace`.",
          expectedOutcome:
            "`type cd` prints `cd is a shell builtin` (runs inside bash via `chdir(\"/tmp\")` without `fork()`/`execve()`). `type echo` prints `echo is a shell builtin` (avoids spawning `/bin/echo`). `type ls` prints `ls is aliased to ...` or `/usr/bin/ls` (external binary launched via `clone()` + `execve()` + `wait4()`)."
        },
        visual: {
          title: "Monolithic Modular Kernel & Shell Fork/Exec Cycle",
          caption: "All five core kernel subsystems share Ring 0 memory; the user-space shell calls built-ins in-process and external binaries via fork/execve.",
          spec: {
            kind: "sequence",
            actors: ["User / TTY", "Bash Shell (Ring 3)", "Child Process (Ring 3)", "Kernel (Ring 0)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "ls -l /etc", note: "Read line & expand $VAR/globs", tone: "neutral" },
              { step: 2, from: 1, to: 3, label: "clone() / fork()", note: "Duplicate shell process", tone: "accent" },
              { step: 3, from: 3, to: 2, label: "Return PID 0 to child", tone: "dim" },
              { step: 4, from: 2, to: 3, label: "execve('/usr/bin/ls', ...)", note: "Replace child memory image", tone: "warn" },
              { step: 5, from: 2, to: 3, label: "openat(), getdents64(), write()", note: "VFS reads dir entries", tone: "accent" },
              { step: 6, from: 3, to: 0, label: "Directory listing on stdout", tone: "success" },
              { step: 7, from: 2, to: 3, label: "exit_group(0)", note: "Child terminates", tone: "dim" },
              { step: 8, from: 3, to: 1, label: "wait4() wakes; $? = 0", note: "Prompt printed again", tone: "success" }
            ]
          },
          components: [
            { label: "Bash Shell (Parent)", desc: "Runs the REPL loop in Ring 3; only invokes `fork()`+`execve()` for external binaries, never for built-ins like `cd`." },
            { label: "Child Process", desc: "Temporary clone of the shell whose image is replaced by `/usr/bin/ls` via `execve()`." },
            { label: "Kernel (Ring 0)", desc: "Executes VFS, Scheduler, Memory Manager, Network Stack, and Loadable Modules (`.ko`) in one shared address space." }
          ],
          walkthroughSteps: [
            "Bash reads `ls -l /etc`, parses tokens, skips built-ins, and locates `/usr/bin/ls` via `$PATH`.",
            "Bash calls `clone()`/`fork()`, then the child replaces itself with `/usr/bin/ls` via `execve()`.",
            "The kernel VFS services `openat()`/`getdents64()`, stdout receives output, and `wait4()` returns exit code `0` to bash."
          ]
        },
        comparisonTable: {
          title: "Built-ins vs External Binaries & Kernel Architecture Styles",
          headers: ["Dimension", "Shell Built-in (`cd`, `export`)", "External Binary (`ls`, `grep`)", "Monolithic Modular (Linux) vs Microkernel"],
          rows: [
            ["Execution Context", "Inside current shell PID", "New child via `fork`/`execve`", "Linux: all subsystems in Ring 0 (.ko dynamic)"],
            ["Can Modify Shell State?", "Yes (CWD, env vars, traps)", "No (child gets a copy only)", "Microkernel: drivers/FS run as Ring 3 servers"],
            ["Speed", "Fast (no process spawn)", "Slower (`fork` + `exec` + load)", "Monolithic: direct C calls (faster than IPC)"],
            ["Fault Isolation", "Bug can crash shell", "Crash affects child only", "Microkernel wins fault isolation"],
            ["Discovery Command", "`type cd` / `help cd`", "`which ls` / `command -v ls`", "`lsmod` / `modinfo ext4` / `uname -r`"]
          ]
        },
        examples: [
          {
            title: "Built-in vs External Resolution & Loadable Kernel Modules",
            description: "Inspect how bash classifies commands and how Linux manages dynamic `.ko` drivers inside Ring 0.",
            language: "bash",
            code: `# Compare shell resolution for cd, echo, and grep
type -a cd echo grep

# List first 5 loaded kernel modules (name, bytes, refcount)
lsmod | head -n 6

# Inspect metadata for the ext4 filesystem module
modinfo ext4 | grep -E "^(filename|description|license|depends):"

# Check exit status codes for missing vs non-executable command
nosuchcmd 2>/dev/null; echo "Missing cmd exit: $?"`,
            output: `cd is a shell builtin
echo is a shell builtin
echo is /usr/bin/echo
grep is /usr/bin/grep
Module                  Size  Used by
overlay               163840  2
ext4                 1011712  1
mbcache                16384  1 ext4
jbd2                  167936  1 ext4
crc16                  16384  1 ext4
filename:       /lib/modules/6.5.0-44-generic/kernel/fs/ext4/ext4.ko
license:        GPL
description:    Fourth Extended Filesystem
depends:        mbcache,jbd2,crc16
Missing cmd exit: 127`
          },
          {
            title: "Debugging Missing Files with `strace`",
            description: "Filter only file-opening syscalls to see the exact kernel error (`ENOENT` or `EACCES`) behind a failing program.",
            language: "bash",
            code: `# Trace only openat() syscalls when cat tries to read a missing file
strace -e trace=openat cat /etc/no_such_config 2>&1 | tail -n 6

# Count total syscalls and time spent per syscall for 'ls /tmp'
strace -c ls /tmp > /dev/null`,
            output: `openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "/etc/no_such_config", O_RDONLY) = -1 ENOENT (No such file or directory)
cat: /etc/no_such_config: No such file or directory
+++ exited with 1 +++
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 42.10    0.000160          20         8           mmap
 21.05    0.000080          16         5         2 openat
 15.79    0.000060          30         2           getdents64
 21.06    0.000080          20         4           close`
          }
        ],
        prosCons: {
          advantages: [
            "Monolithic Ring 0 layout delivers very low latency between scheduler, VFS, memory manager, and network stack.",
            "Loadable `.ko` modules allow hot-plugging drivers and filesystems without recompiling or rebooting.",
            "User-space shells are replaceable, scriptable, and safe from corrupting kernel memory."
          ],
          disadvantages: [
            "A defective third-party `.ko` driver runs in Ring 0 and can trigger a full kernel panic or root compromise.",
            "External binaries incur `clone()`/`execve()` overhead when invoked inside tight shell loops.",
            "`strace` slows down production services significantly if attached globally."
          ],
          useCases: [
            "Writing faster shell scripts by favoring built-ins (`printf`, parameter expansion) inside loops.",
            "Troubleshooting opaque `File not found` / `Permission denied` errors with `strace -e trace=openat`.",
            "Verifying or blacklisting hardware/filesystem modules via `lsmod`, `modinfo`, and `modprobe`."
          ]
        },
        examPoints: [
          "Linux is a **monolithic, modular** kernel (NOT a microkernel); drivers load dynamically as `.ko` files via `modprobe`.",
          "**Built-in trap**: `cd`, `export`, `umask`, `alias`, `exit`, and `source` MUST be shell built-ins because a child process cannot mutate its parent shell's state.",
          "`which` only searches `$PATH` for external binaries and misses aliases/functions/built-ins; prefer `type` or `command -v`.",
          "Exit status **`127`** = command not found; **`126`** = command found but not executable.",
          "`strace` traces **system calls** (user ↔ kernel boundary), whereas `ltrace` traces shared **library calls** (e.g., `glibc`).",
          "Supporting topic note: Shell REPL and syscall boundaries directly underpin official Shell Programming topics."
        ],
        quickRevision: [
          {
            id: "lnx-ks-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Kernel Architecture",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which architecture best classifies the Linux kernel?",
            options: [
              "Pure microkernel with all device drivers isolated in Ring 3",
              "Monolithic kernel with dynamically loadable modules (`.ko`)",
              "Exokernel that delegates scheduling to bash scripts",
              "Interpretive kernel executed inside a JVM"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. MINIX 3 and QNX are microkernels; Linux executes drivers, VFS, scheduler, and networking inside Ring 0.",
              "Correct. Linux keeps core subsystems in one Ring 0 address space for performance while supporting dynamically loadable `.ko` kernel modules.",
              "Incorrect. Exokernels are a research OS design; Linux schedules threads directly inside the kernel.",
              "Incorrect. Linux is written in C (with small amounts of assembly and Rust), compiled directly to machine code."
            ],
            answer: "Monolithic kernel with dynamically loadable modules (`.ko`)",
            explanation: "Linux blends monolithic speed (shared Ring 0 address space) with runtime modularity via `.ko` modules loaded through `modprobe`/`insmod`."
          },
          {
            id: "lnx-ks-q2",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Built-ins vs External Binaries",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why MUST `cd` be implemented as a shell built-in rather than a standalone executable at `/usr/bin/cd`?",
            options: [
              "External binaries do not have permission to read directories",
              "A child process spawned via `fork()`/`execve()` changes only its own working directory, leaving the parent shell unchanged",
              "The Linux VFS allows `chdir()` only inside PID 1",
              "`$PATH` cannot contain commands shorter than 3 characters"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. External binaries like `ls` and `find` read directories routinely using the user's UID/GID permissions.",
              "Correct. Running `/usr/bin/cd` would spawn a child, change the child's CWD, and exit—the parent shell's CWD would stay exactly where it started.",
              "Incorrect. Any process can invoke `chdir()` on directories where it holds execute (`x`) permission.",
              "Incorrect. Commands like `ls`, `cp`, `mv`, `rm`, and `id` are all 2-character external binaries in `$PATH`."
            ],
            answer: "A child process spawned via `fork()`/`execve()` changes only its own working directory, leaving the parent shell unchanged",
            explanation: "Because a process's current working directory is per-process kernel state, `cd` must call `chdir()` inside the shell process itself."
          },
          {
            id: "lnx-ks-q3",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Shell Exit Codes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A script tries to run `./deploy.sh` which exists and is readable (`-rw-r--r--`), followed immediately by `echo $?`. What exit status does bash print?",
            codeSnippet: {
              language: "bash",
              code: `chmod 644 deploy.sh\n./deploy.sh\necho $?`
            },
            options: ["0", "1", "126", "127"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `0` indicates successful execution, whereas `deploy.sh` lacks the execute bit.",
              "Incorrect. `1` is a generic error emitted by a command that actually started running.",
              "Correct. In bash/POSIX shells, `126` specifically means the command was found but could not be executed (e.g., missing `+x` permission or incompatible binary format).",
              "Incorrect. `127` means the command was NOT found at all."
            ],
            answer: "126",
            explanation: "Standard shell convention reserves `126` for 'found but not executable' (`EACCES`/`ENOEXEC`) and `127` for 'command not found' (`ENOENT`)."
          },
          {
            id: "lnx-ks-q4",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "Kernel Modules",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does `modprobe ext4` differ from `insmod ext4.ko`?",
            options: [
              "`modprobe` compiles the module from C source, whereas `insmod` installs prebuilt binaries",
              "`modprobe` automatically resolves and loads dependent modules from `/lib/modules/$(uname -r)`, whereas `insmod` loads only the single specified file",
              "`insmod` runs in Ring 3 while `modprobe` runs in Ring 0",
              "`modprobe` works only on Debian systems; `insmod` works only on RHEL"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Neither command compiles C code; compilation uses `make`/DKMS.",
              "Correct. `modprobe` reads `modules.dep` and `/etc/modprobe.d/` to load dependencies (like `mbcache`, `jbd2`, `crc16` for `ext4`) automatically; `insmod` inserts only one exact `.ko` path and fails if deps are missing.",
              "Incorrect. Both are user-space admin tools that invoke `init_module()`/`finit_module()` to load code into Ring 0.",
              "Incorrect. Both belong to `kmod` and exist across all mainstream Linux distributions."
            ],
            answer: "`modprobe` automatically resolves and loads dependent modules from `/lib/modules/$(uname -r)`, whereas `insmod` loads only the single specified file",
            explanation: "In practice admins prefer `modprobe` (and `modprobe -r` to remove) because it handles dependency ordering and config options automatically."
          },
          {
            id: "lnx-ks-q5",
            type: "Technical",
            difficulty: "Advanced",
            subtopic: "Tracing Tools",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A prebuilt Linux service crashes silently with no log output. You want to see which exact file path failed to open with `ENOENT` or `EACCES`. Which command is MOST targeted?",
            options: [
              "`lsmod | grep ENOENT`",
              "`strace -f -e trace=openat ./service`",
              "`uname -r ./service`",
              "`which -a ENOENT`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `lsmod` only lists currently loaded kernel modules, not process file errors.",
              "Correct. `strace` intercepts system calls via `ptrace`; `-f` follows forked children/threads and `-e trace=openat` prints every file open attempt and its kernel errno (`ENOENT`/`EACCES`).",
              "Incorrect. `uname -r` merely prints the kernel release string and ignores executables.",
              "Incorrect. `which` searches `$PATH` for executable names, not errno codes."
            ],
            answer: "`strace -f -e trace=openat ./service`",
            explanation: "`strace -f -e trace=openat` cleanly isolates file-access syscalls across child processes with minimal noise."
          }
        ]
      }
    ]
  },

  // TOPIC 3: Filesystem Hierarchy Standard (FHS)
  {
    id: "lnx-t-fhs",
    title: "3. Filesystem Hierarchy (FHS)",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "The unified single-root tree starting at `/`, purpose of every essential directory (`/bin`, `/sbin`, `/etc`, `/var`, `/var/log`, `/usr`, `/lib`, `/opt`, `/tmp`, `/home`, `/root`, `/boot`, `/mnt`, `/media`), and kernel virtual/pseudo filesystems (`/proc`, `/sys`, `/dev`).",
    concepts: [
      {
        id: "lnx-fhs",
        title: "Linux Filesystem Hierarchy Standard (FHS) & Virtual Filesystems",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Directory Layout",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "FHS", "Virtual Filesystems"],
        definition:
          "Unlike Windows drive letters (`C:\\`, `D:\\`), Linux organizes every disk, partition, USB stick, network share, device node, and kernel parameter under one **single inverted tree rooted at `/`**, standardized by the **Filesystem Hierarchy Standard (FHS)**. Directories like `/proc`, `/sys`, and `/dev` are **virtual filesystems** generated dynamically in RAM by the kernel — they occupy zero disk blocks.",
        whyItExists:
          "Predictable paths let installers, scripts, security auditors, and monitoring tools locate configs (`/etc`), logs (`/var/log`), binaries (`/usr/bin`), and kernel runtime stats (`/proc`) identically across Ubuntu, Debian, RHEL, Rocky, and Fedora servers — regardless of how many physical disks are mounted underneath.",
        howItWorks:
          "### 1. Essential FHS Directories (Grouped by Role)\n- **`/` (Root)**: Top of the entire tree; mount point for the root partition.\n- **Binaries & Libraries**:\n  - `/bin`: Essential user commands (`ls`, `cp`, `cat`, `bash`). *(On modern systemd distros like Ubuntu/Fedora, **usrmerge** symlinks `/bin → /usr/bin`, `/sbin → /usr/sbin`, `/lib → /usr/lib`.)*\n  - `/sbin`: System admin binaries (`fsck`, `iptables`, `fdisk`, `reboot`).\n  - `/usr`: Read-only shareable user programs, libraries, docs (`/usr/bin`, `/usr/sbin`, `/usr/lib`, `/usr/local` for locally compiled software).\n  - `/lib` (and `/lib64`): Shared libraries (`.so`) and kernel modules (`/lib/modules`).\n  - `/opt`: Optional / third-party self-contained software bundles (e.g., `/opt/oracle`, `/opt/google/chrome`).\n- **Config, Logs & Volatile Data**:\n  - `/etc`: Host-specific **text configuration files** (no binaries!): `/etc/passwd`, `/etc/fstab`, `/etc/ssh/sshd_config`, `/etc/nginx/`.\n  - `/var`: **Variable** growing data — databases (`/var/lib/postgresql`), spools (`/var/spool`), caches (`/var/cache`), web roots (`/var/www`), and **`/var/log`** (`syslog`, `auth.log`, `secure`, `journal/`).\n  - `/tmp`: World-writable temporary files (`1777` sticky bit); typically cleared on reboot or age policy (`systemd-tmpfiles`).\n- **User Homes & Boot**:\n  - `/home`: Regular users' personal directories (`/home/alice`).\n  - `/root`: Root superuser's home directory (deliberately NOT inside `/home` so root can log in even if `/home` fails to mount!).\n  - `/boot`: Kernel (`vmlinuz`), `initramfs`, GRUB config (`/boot/grub`), and EFI mount (`/boot/efi`).\n- **Mount Points**:\n  - `/mnt`: Temporary manual admin mounts (e.g., `mount /dev/sdb1 /mnt/recovery`).\n  - `/media`: Automatic removable-media mounts (USB drives, DVDs).\n\n### 2. Virtual & Device Filesystems (0 Bytes on Disk!)\n- **`/proc` (`procfs`)**: Live view of **processes** (`/proc/<pid>/cmdline`, `fd/`, `status`) and **kernel runtime info** (`/proc/cpuinfo`, `/proc/meminfo`, `/proc/version`, tunable `/proc/sys/` via `sysctl`).\n- **`/sys` (`sysfs`)**: Structured representation of **hardware devices, buses, drivers, and power states** (e.g., `/sys/block/sda/queue/scheduler`, `/sys/class/net/eth0/address`).\n- **`/dev` (`devtmpfs`)**: Special **device files** managed by `udev` — **block devices** (`b`: `/dev/sda`, `/dev/nvme0n1p1`), **character devices** (`c`: `/dev/tty`, `/dev/null`, `/dev/zero`, `/dev/urandom`).\n\n### 3. Common Mistakes & Troubleshooting\n- **Full `/` caused by `/var/log`**: Putting `/var` on the root partition lets runaway logs fill `/` to 100%, breaking logins and package updates. Always check `df -h` and `du -sh /var/log/*`.\n- **Running `du` or `tar` on `/proc` or `/sys`**: Backups/searches can hang or report fake 128 TiB `/proc/kcore`! Always pass `--one-file-system` (`-xdev` in `find`) or explicitly exclude `/proc`, `/sys`, `/dev`.\n- **Confusing `/root` with `/`**: `/` is the filesystem root; `/root` is UID 0's home directory!",
        keyDetails: [
          "**`/` vs `/root` Trap**: `/` is the top of the directory hierarchy; `/root` is the superuser's home directory (placed outside `/home` in case `/home` is unmounted).",
          "**`/proc` & `/sys` Show Size `0` in `ls -l`**: Files inside `procfs`/`sysfs` are synthesized dynamically by the kernel on read; reading `/proc/meminfo` never touches a disk.",
          "**Usrmerge**: Modern Debian/Ubuntu/RHEL/Fedora symlink `/bin → /usr/bin`, `/sbin → /usr/sbin`, and `/lib → /usr/lib`.",
          "**`/dev/null` vs `/dev/zero` vs `/dev/urandom`**: `/dev/null` discards all writes & returns EOF on read; `/dev/zero` emits endless NUL (`0x00`) bytes; `/dev/urandom` emits cryptographically strong pseudo-random bytes.",
          "**`/etc` vs `/var`**: `/etc` holds static host-specific **configuration**; `/var` holds **variable** runtime data (logs, DB files, mail spools, caches).",
          "**`/mnt` vs `/media`**: `/mnt` is for manual temporary admin mounts; `/media` is for OS auto-mounted removable media.",
          "**`/opt` vs `/usr/local`**: `/opt` stores self-contained third-party vendor packages (each app under `/opt/<vendor>`); `/usr/local` mirrors `bin/lib/share` for locally compiled admin tools."
        ],
        workedExample: {
          title: "Triaging a Full Server Disk Without Touching Virtual Filesystems",
          scenario:
            "A production database server stops writing logs with `No space left on device`. You must identify where disk blocks are actually consumed without getting misled by `/proc/kcore`.",
          expectedOutcome:
            "Running `df -h` shows `/` is 100% used while `/proc`, `/sys`, and `/dev` are `tmpfs`/`proc`/`sysfs` (not consuming `/`). Running `du -xh --max-depth=1 / | sort -hr` (`-x` stays on one filesystem, skipping `/proc`, `/sys`, `/dev`) reveals `/var` at 92 GB, and `du -sh /var/log/*` pinpoints a runaway `nginx/access.log`."
        },
        visual: {
          title: "Linux Single-Root FHS Tree (Disk vs Virtual Filesystems)",
          caption: "All disk partitions and virtual kernel interfaces mount seamlessly under the single root `/`.",
          spec: {
            kind: "tree",
            viewBoxWidth: 940,
            viewBoxHeight: 310,
            nodes: [
              { id: "root", x: 470, y: 36, label: "/", sub: "Single Root", highlight: "accent" },
              { id: "bin", x: 65, y: 140, label: "/bin /sbin", sub: "→ /usr/*", highlight: "success" },
              { id: "etc", x: 165, y: 140, label: "/etc", sub: "Configs", highlight: "success" },
              { id: "var", x: 265, y: 140, label: "/var", sub: "Variable", highlight: "warn" },
              { id: "usr", x: 375, y: 140, label: "/usr /opt", sub: "Apps / Libs", highlight: "success" },
              { id: "boot", x: 485, y: 140, label: "/boot /tmp", sub: "Kernel / 1777", highlight: "warn" },
              { id: "home", x: 595, y: 140, label: "/home /root", sub: "Users / UID 0", highlight: "success" },
              { id: "mnt", x: 710, y: 140, label: "/mnt /media", sub: "Mount Points", highlight: "warn" },
              { id: "virt", x: 840, y: 140, label: "/proc /sys /dev", sub: "Virtual RAM", highlight: "accent" },
              { id: "varlog", x: 215, y: 255, label: "/var/log", sub: "auth/syslog" },
              { id: "varlib", x: 315, y: 255, label: "/var/lib", sub: "DB / Docker" },
              { id: "usrlocal", x: 420, y: 255, label: "/usr/local", sub: "Local builds" },
              { id: "procstat", x: 840, y: 255, label: "/proc/<pid>", sub: "Live stats", highlight: "accent" }
            ],
            edges: [
              { from: "root", to: "bin", highlight: true },
              { from: "root", to: "etc" },
              { from: "root", to: "var", highlight: true },
              { from: "root", to: "usr" },
              { from: "root", to: "boot" },
              { from: "root", to: "home" },
              { from: "root", to: "mnt" },
              { from: "root", to: "virt", dashed: true },
              { from: "var", to: "varlog" },
              { from: "var", to: "varlib" },
              { from: "usr", to: "usrlocal" },
              { from: "virt", to: "procstat", dashed: true }
            ]
          },
          components: [
            { label: "Persistent Disk Nodes", desc: "`/etc`, `/var`, `/usr`, `/opt`, `/boot`, `/home`, `/root` map to real block-device filesystems (`ext4`/`XFS`)." },
            { label: "Dashed Virtual Nodes", desc: "`/proc`, `/sys`, and `/dev` are kernel-synthesized in RAM (`procfs`, `sysfs`, `devtmpfs`) with zero disk usage." },
            { label: "`/var/log` Hotspot", desc: "Variable logs grow continuously and are the #1 cause of unexpected 100% root-disk outages." }
          ],
          walkthroughSteps: [
            "Start at `/` — every mounted partition or pseudo-filesystem attaches to a directory beneath `/`.",
            "Static configuration lives in `/etc`, growing runtime state lives in `/var`, and read-only apps/libs live in `/usr` and `/opt`.",
            "Follow dashed branches (`/proc`, `/sys`, `/dev`) to read live kernel data, process metadata, and hardware device nodes directly from RAM."
          ]
        },
        comparisonTable: {
          title: "Quick Reference: Commonly Confused FHS Directory Pairs",
          headers: ["Directory Pair", "First Directory Role", "Second Directory Role", "Key Exam / Ops Trap"],
          rows: [
            ["`/` vs `/root`", "Filesystem root (parent of all paths)", "Home directory of UID 0 (`root` user)", "Never confuse deleting `/root/tmp` with `/tmp`!"],
            ["`/bin` vs `/sbin`", "User binaries (`ls`, `cp`, `grep`)", "Admin/system binaries (`fdisk`, `fsck`, `ip`)", "Modern distros symlink both into `/usr/`"],
            ["`/etc` vs `/var`", "Static host config text files", "Dynamic growing data (logs, DBs, spools)", "`/var/log` fills disks; `/etc` is tiny & backed up"],
            ["`/proc` vs `/sys`", "Processes + kernel params (`sysctl`)", "Structured hardware/driver/bus hierarchy", "Both are virtual (0 bytes on disk)"],
            ["`/mnt` vs `/media`", "Manual temporary admin mounts", "OS auto-mounted USB/CD/removable media", "Both hold mount-point subdirs"],
            ["`/opt` vs `/usr/local`", "Self-contained 3rd-party vendor packages", "Locally compiled software (`bin/lib/man`)", "Uninstall `/opt/app` by removing one folder"]
          ]
        },
        examples: [
          {
            title: "Verify Usrmerge Symlinks, Mount Types & Disk Space",
            description: "Inspect `/` structure, virtual filesystems via `df -T`, and confirm zero-byte kernel files in `/proc`.",
            language: "bash",
            code: `# Check modern usrmerge symlinks in /
ls -ld /bin /sbin /lib /tmp /root

# Display filesystems with their types (note proc/sysfs/devtmpfs/tmpfs vs ext4)
df -hT | grep -E "^(Filesystem|/dev/|tmpfs)"

# Check apparent size of /proc/meminfo vs real /etc/passwd
ls -l /proc/meminfo /etc/passwd
head -n 3 /proc/meminfo`,
            output: `lrwxrwxrwx  1 root root    7 Apr 22 09:00 /bin -> usr/bin
lrwxrwxrwx  1 root root    8 Apr 22 09:00 /sbin -> usr/sbin
lrwxrwxrwx  1 root root    7 Apr 22 09:00 /lib -> usr/lib
drwxrwxrwt 14 root root 4096 Dec 26 10:15 /tmp
drwx------  6 root root 4096 Dec 20 08:40 /root
Filesystem     Type   Size  Used Avail Use% Mounted on
/dev/nvme0n1p2 ext4    49G   14G   33G  30% /
tmpfs          tmpfs  7.8G   12M  7.8G   1% /dev/shm
tmpfs          tmpfs  1.6G  1.9M  1.6G   1% /run
-r--r--r-- 1 root root    0 Dec 26 10:20 /proc/meminfo
-rw-r--r-- 1 root root 2140 Nov 11 14:02 /etc/passwd
MemTotal:       16194520 kB
MemFree:         2048112 kB
MemAvailable:   12410880 kB`
          },
          {
            title: "Inspect `/dev` Block vs Character Devices & `/sys` Hardware Info",
            description: "Distinguish block (`b`) and character (`c`) special files in `/dev`, and safely discard stderr to `/dev/null`.",
            language: "bash",
            code: `# Leading 'b' = block device, 'c' = character device (shows major, minor numbers)
ls -l /dev/null /dev/zero /dev/urandom /dev/sda 2>/dev/null || ls -l /dev/null /dev/zero /dev/nvme0n1

# Read I/O scheduler directly from sysfs virtual file
cat /sys/block/nvme0n1/queue/scheduler

# Measure top-level disk usage on / ONLY (skipping virtual mounts)
sudo du -xh --max-depth=1 / 2>/dev/null | sort -hr | head -n 5`,
            output: `crw-rw-rw- 1 root root   1,   3 Dec 26 09:00 /dev/null
crw-rw-rw- 1 root root   1,   5 Dec 26 09:00 /dev/zero
brw-rw---- 1 root disk 259,   0 Dec 26 09:00 /dev/nvme0n1
[none] mq-deadline
8.4G    /usr
3.9G    /var
1.1G    /opt
240M    /boot
18M     /etc`
          }
        ],
        prosCons: {
          advantages: [
            "Single-root hierarchy allows mounting new disks transparently anywhere (e.g., dedicated partition on `/var/log`) without breaking paths.",
            "Virtual filesystems (`/proc`, `/sys`) let standard text tools (`cat`, `grep`, `awk`) inspect and tune live kernel state.",
            "FHS standardization lets ops teams automate backups (`/etc`, `/var/lib`, `/home`) and ignore transient/virtual paths."
          ],
          disadvantages: [
            "Unpartitioned single-disk installs allow runaway `/var/log` or `/tmp` writes to crash the entire OS.",
            "Careless recursive commands (`du`, `find`, `chmod -R`, `tar`) can traverse `/proc`, `/sys`, or mounted NFS shares unless guarded with `-xdev` / `--one-file-system`.",
            "Small distro differences remain (e.g., `/var/log/syslog` on Debian/Ubuntu vs `/var/log/messages` on RHEL/Fedora)."
          ],
          useCases: [
            "Planning separate disk partitions for `/`, `/var`, `/home`, `/boot`, and `/tmp` with mount flags (`noexec`, `nosuid`).",
            "Quickly locating config files (`/etc`), logs (`/var/log`), or runtime PID info (`/proc/<pid>`).",
            "Writing portable backup scripts that skip `/proc`, `/sys`, `/dev`, and `/tmp`."
          ]
        },
        examPoints: [
          "`/proc` (`procfs`), `/sys` (`sysfs`), and `/dev` (`devtmpfs`) are **virtual filesystems** generated in memory — they occupy **0 bytes** of disk space.",
          "`/root` is the superuser's home directory; `/` is the root of the entire filesystem tree.",
          "`/tmp` has permissions **`1777` (`drwxrwxrwt`)** — the sticky bit stops users from deleting other users' temp files.",
          "`/etc` = static system configuration; `/var/log` = log files; `/boot` = `vmlinuz` + `initramfs` + GRUB.",
          "In `ls -l /dev/...`, **`c`** = character device (byte stream, e.g., `/dev/null`, `/dev/tty`) and **`b`** = block device (buffered random-access storage, e.g., `/dev/sda`, `/dev/nvme0n1`).",
          "Supporting topic note: FHS mastery prevents path bugs in shell scripts (official Shell Programming topic)."
        ],
        quickRevision: [
          {
            id: "lnx-fhs-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Virtual Filesystems",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which trio consists entirely of Linux virtual/pseudo filesystems that consume zero persistent disk blocks?",
            options: [
              "`/etc`, `/var`, `/opt`",
              "`/proc`, `/sys`, `/dev`",
              "`/bin`, `/sbin`, `/lib`",
              "`/boot`, `/home`, `/root`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `/etc`, `/var`, and `/opt` store real persistent files on disk partitions.",
              "Correct. `/proc` (`procfs`), `/sys` (`sysfs`), and `/dev` (`devtmpfs`) are dynamically created by the kernel in RAM.",
              "Incorrect. These hold real executable binaries and shared libraries on disk.",
              "Incorrect. These contain real kernels, user files, and root's dotfiles on persistent storage."
            ],
            answer: "`/proc`, `/sys`, `/dev`",
            explanation: "Linux exposes processes (`/proc`), hardware/driver trees (`/sys`), and device nodes (`/dev`) via kernel-synthesized virtual filesystems."
          },
          {
            id: "lnx-fhs-q2",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "FHS Paths",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An engineer wants to inspect failed SSH login attempts on a Debian/Ubuntu server AND check the SSH daemon's port configuration. Which pair of paths should they open?",
            options: [
              "`/var/log/auth.log` and `/etc/ssh/sshd_config`",
              "`/etc/log/auth.log` and `/var/ssh/sshd_config`",
              "`/proc/auth.log` and `/opt/ssh/sshd_config`",
              "`/tmp/auth.log` and `/boot/sshd_config`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. On Debian/Ubuntu, authentication logs live in `/var/log/auth.log` (RHEL uses `/var/log/secure`), and static daemon configs live in `/etc/ssh/sshd_config`.",
              "Incorrect. `/etc` does not store growing log files, and `/var` does not store main daemon configs.",
              "Incorrect. `/proc` is virtual runtime data and `/opt` is for third-party vendor bundles.",
              "Incorrect. `/tmp` is scratch space and `/boot` holds kernel/bootloader artifacts."
            ],
            answer: "`/var/log/auth.log` and `/etc/ssh/sshd_config`",
            explanation: "Rule of thumb: **variable logs → `/var/log`**, **host configs → `/etc`**."
          },
          {
            id: "lnx-fhs-q3",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Device Files",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In `ls -l /dev/null`, what does the first character `c` signify, and why is `/dev/null` nicknamed the 'bit bucket'?",
            options: [
              "`c` = compressed archive; it zips data written to it",
              "`c` = character device; writes are silently discarded and reads return immediate EOF",
              "`c` = cached block device; it stores data in swap",
              "`c` = contiguous link; it forwards output to `/dev/zero`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. File type indicator `c` has nothing to do with compression.",
              "Correct. `c` denotes a character special file (stream interface); `/dev/null` discards every byte written to it and immediately signals EOF on read.",
              "Incorrect. Block devices use leading `b`, not `c`.",
              "Incorrect. `/dev/zero` emits endless NUL (`0x00`) bytes on read, whereas `/dev/null` returns EOF immediately."
            ],
            answer: "`c` = character device; writes are silently discarded and reads return immediate EOF",
            explanation: "`command 2>/dev/null` works because redirecting fd 2 (stderr) to `/dev/null` discards error text cleanly without touching disk."
          },
          {
            id: "lnx-fhs-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Root Home Design",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why is the superuser's home directory placed at `/root` instead of `/home/root`?",
            options: [
              "`/home` cannot store directories owned by UID 0",
              "So `root` can still log in and perform recovery if a separate `/home` partition fails to mount",
              "Because `/root` is stored inside `/proc` in RAM",
              "Because `root` is denied execute permissions on `/home`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. UID 0 can own files inside `/home` without restriction.",
              "Correct. Enterprise servers often mount `/home` on a separate disk/NFS volume; keeping `/root` on the root filesystem guarantees recovery access if `/home` fails.",
              "Incorrect. `/root` is a normal directory on the persistent `/` partition.",
              "Incorrect. `root` has full privileges across local filesystems."
            ],
            answer: "So `root` can still log in and perform recovery if a separate `/home` partition fails to mount",
            explanation: "FHS isolates `/root` on `/` specifically for single-user and emergency recovery reliability."
          },
          {
            id: "lnx-fhs-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Disk Usage Traversal",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An admin runs `ls -l /proc/meminfo` and sees size `0`, yet `cat /proc/meminfo` prints ~45 lines of RAM statistics. Why?",
            options: [
              "The file is corrupted and needs `fsck`",
              "`/proc` files are generated dynamically by the kernel on read; they have no stored disk block size",
              "It is a broken symbolic link to `/var/log/meminfo`",
              "`ls -l` omits sizes for files readable by non-root users"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Running `fsck` does not apply to virtual filesystems like `procfs`.",
              "Correct. `procfs` callbacks synthesize text on the fly inside the kernel whenever a process calls `read()`, so static file size is reported as `0`.",
              "Incorrect. `/proc/meminfo` is a regular-looking virtual entry (`-r--r--r--`), not a symlink (`l`).",
              "Incorrect. `ls -l` always shows file sizes for regular files regardless of owner."
            ],
            answer: "`/proc` files are generated dynamically by the kernel on read; they have no stored disk block size",
            explanation: "Virtual files in `/proc` and `/sys` report `0` bytes (or `4096` for certain sysfs attributes) because their contents are computed dynamically when opened and read."
          }
        ]
      }
    ]
  },

  // TOPIC 4: File and Directory Management
  {
    id: "lnx-t-file-mgmt",
    title: "4. File and Directory Management",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "Daily navigation and file ops (`ls -la`, `cd`, `pwd`, `mkdir -p`, `cp -rp`, `mv`, `rm -rf`, `touch`, `stat`, `find`, `locate`) plus the critical inode distinction between hard links and symbolic links (`ln` vs `ln -s`) when deleting originals.",
    concepts: [
      {
        id: "lnx-file-mgmt",
        title: "File Operations, `find`/`locate`, Inodes & Hard vs Symbolic Links",
        difficulty: "Beginner",
        estimatedReadMins: 9,
        subtopic: "Files, Inodes & Links",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Inodes", "Hard vs Soft Links", "find"],
        definition:
          "On Linux, a **filename does NOT store file data or metadata** — a directory simply maps `(filename → inode number)`. The **inode** stores type, permissions, UID/GID, size, timestamps (`atime`/`mtime`/`ctime`), link count, and pointers to disk data blocks. Core commands (`ls`, `cp`, `mv`, `rm`, `stat`, `ln`, `find`) manipulate directory entries and inodes directly.",
        whyItExists:
          "Separating human-readable names from numeric **inodes** allows zero-copy renames (`mv` on the same filesystem), multiple names pointing to the same data (**hard links**), flexible cross-filesystem pointers (**symbolic links**), and safe deletion while a running process still holds a file open.",
        howItWorks:
          "### 1. Essential File & Directory Commands (Key Flags)\n- **`pwd` / `cd`**: Print working directory; `cd -` jumps back to `$OLDPWD`, `cd ~` goes home.\n- **`ls -lahi`**: `-l` long format, `-a` include dotfiles (`.`/`..`), `-h` human sizes, `-i` show inode numbers.\n- **`mkdir -p a/b/c`**: Creates missing parent dirs without error if existing.\n- **`cp -rp src dst`**: `-r` recursive directories, `-p` preserve mode/ownership/timestamps (or `-a` archive mode = `-dR --preserve=all`).\n- **`mv src dst`**: Same filesystem = atomic directory-entry rename (inode unchanged, instant even for 100 GB!); cross-filesystem = copy + unlink (new inode!).\n- **`rm -rf target`**: Calls `unlink()`/`rmdir()` — **no Recycle Bin!** On Linux, data blocks are freed only when **`link_count == 0` AND `open_fd_count == 0`**.\n- **`touch file`**: Updates `atime`/`mtime` to now, or creates an empty file if missing.\n- **`stat file`**: Dumps full inode metadata (`Inode`, `Links`, `Access`, `Uid`, `Gid`, `Access/Modify/Change` timestamps).\n- **`find` vs `locate`**: `find` walks the live tree in real time (exact, filter by `-name`, `-type`, `-size`, `-mtime`, `-perm`, `-exec`); `locate` queries a prebuilt `updatedb` index (instant, but misses newly created files until DB refreshes).\n\n### 2. Hard Links (`ln`) vs Symbolic/Soft Links (`ln -s`)\n- **Hard Link (`ln orig hard`)**: Creates a *second directory entry pointing to the exact same inode*. Link count increases (`1 → 2`). Deleting `orig` decrements link count (`2 → 1`) — **`hard` still reads 100% of the data!** Cannot span different filesystems/partitions (inode numbers are unique only per filesystem); cannot normally link directories (prevents directory-graph cycles).\n- **Symbolic Link (`ln -s orig soft`)**: Creates a *brand-new inode* of type `l` whose data payload is literally the **path string** `\"orig\"` (size in `ls -l` = length of target path!). Deleting `orig` leaves `soft` **dangling/broken**. CAN span filesystems AND link directories!\n\n### 3. Common Mistakes & Troubleshooting\n- **Relative symlink breaks from wrong directory**: Target inside `ln -s target link` is resolved **relative to the symlink's directory**, NOT your current working directory! Prefer absolute paths (`ln -s /opt/app/bin /usr/local/bin/app`) for system symlinks.\n- **`Disk still 100% full after rm huge.log`**: A running daemon (`nginx`/`java`) still holds an open file descriptor to the unlinked inode! Check `lsof +L1` (deleted open files) and truncate/reload/restart the daemon.\n- **`rm -rf $DIR/` when `$DIR` is empty**: Expands to `rm -rf /`! Always guard variables (`rm -rf \"${DIR:?}\"/*`).\n- **`find` permission spam**: Append `2>/dev/null` when searching `/` as non-root; quote globs (`-name \"*.log\"`) so bash doesn't expand `*.log` before `find` sees it!",
        keyDetails: [
          "**Deletion Invariant**: File data blocks are reclaimed ONLY when **both** hard-link count reaches `0` **and** zero running processes keep an open file descriptor to that inode.",
          "**Hard Link Limits**: Same filesystem only (because inode numbers collide across partitions) and disallowed for directories (to preserve tree acyclicity).",
          "**Symlink Size Formula**: In `ls -l`, a symlink's byte size equals the character length of its target path string (e.g., `/etc/hosts` = 10 bytes), NOT the target file's size!",
          "**Three Timestamps (`stat`)**: `atime` = last read/access; `mtime` = last **content** modification; `ctime` = last **inode/metadata** change (permissions, owner, hard link count, or content — cannot be directly faked by `touch`).",
          "**`mv` Same-FS vs Cross-FS**: Same filesystem keeps the exact same inode number (instant O(1) rename); cross-filesystem copies bytes to a new inode and unlinks the old one.",
          "**`rm` Is Permanent**: `rm` invokes `unlink()` without any Trash folder; `chmod`/`rm` deletes a file based on **write+execute permission on the parent directory**, NOT write permission on the file itself!"
        ],
        workedExample: {
          title: "Hard Link vs Symlink Behavior When `orig.txt` Is Deleted",
          scenario:
            "Create `orig.txt` (inode `401205`, content `SEBI-IT`, link count `1`). Create hard link `hard.txt` (`ln orig.txt hard.txt`) and symlink `soft.txt` (`ln -s orig.txt soft.txt`). Then run `rm orig.txt`.",
          expectedOutcome:
            "Before `rm`: `orig.txt` & `hard.txt` share inode `401205` (Links: `2`); `soft.txt` has a separate inode `401209` (Links: `1`, size `8` bytes for string `orig.txt`). After `rm orig.txt`: `orig.txt` directory entry disappears, inode `401205` drops to Links `1` — **`cat hard.txt` STILL outputs `SEBI-IT`**! Meanwhile `cat soft.txt` fails with `No such file or directory` (**dangling symlink**)."
        },
        visual: {
          title: "Inode Table Transformation: Hard Link vs Symlink on `rm orig.txt`",
          caption: "Deleting `orig.txt` removes one directory pointer — `hard.txt` survives via shared inode `401205`, while `soft.txt` becomes a dangling path pointer.",
          spec: {
            kind: "table-transform",
            beforeTitle: "BEFORE `rm orig.txt` — Directory Entries & Inodes",
            beforeHeaders: ["Filename", "Type", "Inode #", "Link Count", "Points To / Payload"],
            beforeRows: [
              ["orig.txt", "-", "401205", "2", "Data blocks: 'SEBI-IT'"],
              ["hard.txt", "-", "401205", "2", "Data blocks: 'SEBI-IT'"],
              ["soft.txt", "l", "401209", "1", "Path string: 'orig.txt' (8B)"]
            ],
            afterTitle: "AFTER `rm orig.txt` — Resulting State",
            afterTables: [
              {
                name: "Surviving Directory Entries",
                headers: ["Filename", "Inode #", "Links", "Outcome of `cat`"],
                rows: [
                  ["hard.txt", "401205", "1", "Prints 'SEBI-IT' (DATA SAFE!)"],
                  ["soft.txt", "401209", "1", "ENOENT (BROKEN / DANGLING)"]
                ]
              },
              {
                name: "Deleted Entry",
                headers: ["Filename", "Action", "Data Blocks Freed?"],
                rows: [
                  ["orig.txt", "Unlinked from dir", "NO (Links still 1 via hard.txt)"]
                ]
              }
            ]
          },
          components: [
            { label: "Inode 401205", desc: "Shared by `orig.txt` and `hard.txt`; holds actual data blocks and increments/decrements link count." },
            { label: "Inode 401209", desc: "Separate symlink inode storing only the 8-byte text path `orig.txt` — breaks once `orig.txt` is removed." },
            { label: "Unlink Semantics", desc: "`rm` removes a directory entry and decrements link count; blocks free only when Links=0 AND open FDs=0." }
          ],
          walkthroughSteps: [
            "Creating `hard.txt` binds a second filename directly to inode `401205`, bumping Links from `1` to `2`.",
            "Creating `soft.txt` allocates a distinct inode `401209` containing the literal path string `'orig.txt'`.",
            "Running `rm orig.txt` drops inode `401205`'s link count to `1` (`hard.txt` stays valid) and turns `soft.txt` into a dangling symlink."
          ]
        },
        comparisonTable: {
          title: "Hard Link vs Symbolic Link & `find` vs `locate`",
          headers: ["Property", "Hard Link (`ln`)", "Symbolic Link (`ln -s`)", "Notes"],
          rows: [
            ["Inode Number", "Same as original file", "New distinct inode", "Verify via `ls -li` or `stat`"],
            ["File Type (`ls -l`)", "`-` (regular file)", "`l` (symlink, perms always `lrwxrwxrwx`)", "Effective access comes from target file"],
            ["After Original Deleted", "Still readable (intact data)", "Broken / dangling symlink", "Data lives while link count >= 1 or FD open"],
            ["Across Filesystems?", "No (`EXDEV` error)", "Yes", "Inodes are unique only per filesystem"],
            ["Link to Directories?", "No (root disallowed on Linux)", "Yes", "Prevents cycles in directory tree"],
            ["`find` vs `locate`", "`find` = real-time traversal", "`locate` = prebuilt DB (`updatedb`)", "`locate` is fast; `find` is always fresh"]
          ]
        },
        examples: [
          {
            title: "Hands-On Inode Experiment: Hard Link vs Symbolic Link",
            description: "Watch inode numbers, link counts, and symlink byte sizes before and after deleting `orig.txt`.",
            language: "bash",
            code: `# Create temp sandbox directory and original file
mkdir -p /tmp/linkdemo && cd /tmp/linkdemo
printf "SEBI-IT\\n" > orig.txt
ln orig.txt hard.txt
ln -s orig.txt soft.txt

echo "--- BEFORE rm orig.txt ---"
ls -li
rm orig.txt
echo "--- AFTER rm orig.txt ---"
ls -li
cat hard.txt
cat soft.txt 2>&1 || true`,
            output: `--- BEFORE rm orig.txt ---
total 8
401205 -rw-r--r-- 2 alice alice 8 Dec 26 10:30 hard.txt
401205 -rw-r--r-- 2 alice alice 8 Dec 26 10:30 orig.txt
401209 lrwxrwxrwx 1 alice alice 8 Dec 26 10:30 soft.txt -> orig.txt
--- AFTER rm orig.txt ---
total 4
401205 -rw-r--r-- 1 alice alice 8 Dec 26 10:30 hard.txt
401209 lrwxrwxrwx 1 alice alice 8 Dec 26 10:30 soft.txt -> orig.txt
SEBI-IT
cat: soft.txt: No such file or directory`
          },
          {
            title: "Power-User `find`, `stat` & Reclaiming Deleted Open Files",
            description: "Search logs by size/mtime, inspect all three timestamps with `stat`, and diagnose phantom disk usage.",
            language: "bash",
            code: `# Find .log files > 100 MB modified in last 7 days (quoted glob!)
find /var/log -xdev -type f -name "*.log" -size +100M -mtime -7 2>/dev/null

# Inspect inode metadata & timestamps (atime, mtime, ctime)
stat /etc/hosts

# Check processes holding deleted files open (why df > du!)
sudo lsof +L1 2>/dev/null | head -n 4`,
            output: `/var/log/nginx/access.log
  File: /etc/hosts
  Size: 221             Blocks: 8          IO Block: 4096   regular file
Device: 259,2   Inode: 1310742     Links: 1
Access: (0644/-rw-r--r--)  Uid: (    0/    root)   Gid: (    0/    root)
Access: 2026-12-26 09:10:02.114200000 +0530
Modify: 2026-10-14 16:40:11.003100000 +0530
Change: 2026-10-14 16:40:11.003100000 +0530
COMMAND   PID     USER   FD   TYPE DEVICE    SIZE/OFF NLINK NODE NAME
nginx    1420 www-data    5w   REG  259,2 14829105152     0 9821 /var/log/nginx/error.log (deleted)`
          }
        ],
        prosCons: {
          advantages: [
            "Atomic same-filesystem `mv` renames huge files instantaneously with zero disk copy.",
            "Hard links give zero-extra-space deduplicated snapshots (used by `rsync --link-dest` incremental backups).",
            "`find` supports exact compound filters (`-size`, `-mtime`, `-perm`, `-type`, `-exec ... +`)."
          ],
          disadvantages: [
            "`rm` bypasses any Trash bin — accidental `rm -rf` on an empty variable causes catastrophic data loss.",
            "Unlinking a log file held open by a daemon silently keeps disk blocks occupied until closed/restarted.",
            "Forgetting quotes around `find -name \"*.log\"` lets the shell expand globs prematurely, causing subtle bugs."
          ],
          useCases: [
            "Atomic blue-green app deploys by swapping a symlink (`ln -sfn releases/v2 current`).",
            "Debugging `df` showing 100% full while `du` shows far less used (`lsof +L1`).",
            "Automated log cleanup (`find /var/log/app -type f -name \"*.gz\" -mtime +30 -delete`)."
          ]
        },
        examPoints: [
          "**Hard link vs symlink trap**: After deleting `orig.txt`, a **hard link still reads the full data** (same inode, link count decrements `2 → 1`), while a **symlink breaks** (separate inode storing path string).",
          "Hard links **cannot cross filesystems** and **cannot link directories**; symbolic links can do both.",
          "File data blocks are freed only when **`link_count == 0` AND no process has the file open** (classic `df` vs `du` discrepancy).",
          "`stat` timestamps: `atime` = read, `mtime` = content modified, `ctime` = inode metadata changed (permissions/owner/links/content).",
          "Deleting a file requires **write + execute (`wx`) permission on the parent directory**, NOT write permission on the file itself!",
          "Supporting topic note: Inode/link mechanics explain file redirection and scripting edge cases in Shell Programming."
        ],
        quickRevision: [
          {
            id: "lnx-fm-q1",
            type: "Output-Based",
            difficulty: "Intermediate",
            subtopic: "Hard vs Symbolic Links",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What happens after running the following commands?",
            codeSnippet: {
              language: "bash",
              code: `echo "SEBI" > a.txt\nln a.txt b.txt\nln -s a.txt c.txt\nrm a.txt\ncat b.txt\ncat c.txt`
            },
            options: [
              "Both `cat b.txt` and `cat c.txt` print `SEBI`",
              "`cat b.txt` fails; `cat c.txt` prints `SEBI`",
              "`cat b.txt` prints `SEBI`; `cat c.txt` fails with `No such file or directory`",
              "Both fail because deleting `a.txt` immediately zeroes its data blocks"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `c.txt` is a symbolic link pointing to the path `a.txt`, which no longer exists after `rm a.txt`.",
              "Incorrect. This reverses hard link and symlink behavior.",
              "Correct. `b.txt` is a hard link sharing the same inode as `a.txt` (link count drops from 2 to 1, data intact), while `c.txt` is a symlink whose target path `a.txt` is now dangling.",
              "Incorrect. Data blocks remain allocated as long as link count >= 1 (here `b.txt` keeps it at 1)."
            ],
            answer: "`cat b.txt` prints `SEBI`; `cat c.txt` fails with `No such file or directory`",
            explanation: "Hard links bind directly to the inode; symbolic links bind only to a pathname string."
          },
          {
            id: "lnx-fm-q2",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Inodes & Open File Descriptors",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A 20 GB log file `/var/log/app.log` is deleted with `rm`, yet `df -h` still shows `/var` at 99% full (20 GB missing compared to `du -sh /var`). What is the MOST likely cause and fix?",
            options: [
              "The file moved to `/root/.Trash`; empty `/root/.Trash`",
              "A running process still holds an open file descriptor to the deleted inode; locate it with `lsof +L1` and reload/restart the process",
              "`rm` only works on files smaller than 4 GB; run `rm -f` again",
              "The symlink count on `/var/log/app.log` prevented kernel deletion"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. CLI `rm` never moves files to a Trash folder.",
              "Correct. Linux frees data blocks only when both link count AND open file descriptors reach 0. `lsof +L1` reveals the PID keeping the unlinked file open.",
              "Incorrect. `rm` unlinks files of any size; filesystem limits do not stop `unlink()` at 4 GB.",
              "Incorrect. Symbolic links do NOT increment the target inode's hard-link count and never block reclamation."
            ],
            answer: "A running process still holds an open file descriptor to the deleted inode; locate it with `lsof +L1` and reload/restart the process",
            explanation: "Always truncate live logs (`: > app.log`) or use `logrotate` with `copytruncate`/signal reload instead of `rm`."
          },
          {
            id: "lnx-fm-q3",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "Hard Link Constraints",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why can you NOT create a hard link from `/home/alice/report.pdf` (on `/dev/sda2`) to `/mnt/backup/report.pdf` (on `/dev/sdb1`)?",
            options: [
              "Hard links do not support `.pdf` files",
              "Inode numbers are unique only within a single filesystem, so a directory entry on `/dev/sdb1` cannot reference an inode table entry on `/dev/sda2`",
              "Symbolic links are restricted to same-filesystem operations, not hard links",
              "Only `root` can create hard links on `ext4`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Hard links work on any regular file type regardless of extension.",
              "Correct. Each mounted filesystem owns its own independent inode table; hard links fail with `EXDEV (Invalid cross-device link)` across filesystems.",
              "Incorrect. It is the exact opposite: symlinks cross filesystems freely; hard links cannot.",
              "Incorrect. Regular users can hard-link files they can access within the same filesystem (subject to `protected_hardlinks` sysctl)."
            ],
            answer: "Inode numbers are unique only within a single filesystem, so a directory entry on `/dev/sdb1` cannot reference an inode table entry on `/dev/sda2`",
            explanation: "Use a symbolic link (`ln -s`) whenever linking across separate disks, partitions, or network mounts."
          },
          {
            id: "lnx-fm-q4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "File Metadata & Timestamps",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Running `chmod 600 notes.txt` (without editing its text) updates which inode timestamp shown by `stat`?",
            options: [
              "`atime` (access time) only",
              "`mtime` (modification time) only",
              "`ctime` (metadata change time)",
              "None — timestamps update only on file writes"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `atime` updates when file contents are read.",
              "Incorrect. `mtime` updates only when the file's data contents change.",
              "Correct. `ctime` tracks changes to inode metadata (permissions, ownership, hard-link count, rename) as well as content writes.",
              "Incorrect. `chmod` mutates the mode bits inside the inode, updating `ctime`."
            ],
            answer: "`ctime` (metadata change time)",
            explanation: "Remember: **`a` = read/access, `m` = content modify, `c` = inode metadata change**."
          },
          {
            id: "lnx-fm-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Command Syntax & `find`",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why should you quote the pattern in `find /var/log -name \"*.log\"` rather than writing `find /var/log -name *.log`?",
            options: [
              "`find` rejects unquoted asterisks with a syntax error every time",
              "Without quotes, if the current directory contains `a.log`, bash expands `*.log` before running `find`, causing unexpected matches or errors",
              "Unquoted `*.log` makes `find` run as `root`",
              "Quotes switch `find` to query the `locate` database"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. If no `.log` files exist in the current directory (under default bash), bash passes literal `*.log` through and it accidentally works—making it a classic sneaky bug!",
              "Correct. Shell globbing expands unquoted `*.log` against the current working directory first; quoting passes the literal wildcard to `find`.",
              "Incorrect. Quoting never alters privilege levels.",
              "Incorrect. `find` always traverses the live directory tree."
            ],
            answer: "Without quotes, if the current directory contains `a.log`, bash expands `*.log` before running `find`, causing unexpected matches or errors",
            explanation: "Always single- or double-quote wildcard patterns passed to `find`, `grep`, or `ssh` remote commands."
          }
        ]
      }
    ]
  },

  // TOPIC 5: File Permissions and Ownership
  {
    id: "lnx-t-permissions",
    title: "5. File Permissions and Ownership",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "POSIX discretionary access control: `rwx` bits and octal `4/2/1` math, `chmod`/`chown`/`chgrp`, bitwise `umask` calculations (including the `033` trap!), special bits (`SUID 4000`, `SGID 2000`, `Sticky 1000`), and the execute bit on directories.",
    concepts: [
      {
        id: "lnx-permissions",
        title: "Permissions (`rwx`), Octal `umask`, & SUID/SGID/Sticky Bits",
        difficulty: "Intermediate",
        estimatedReadMins: 10,
        subtopic: "Access Control & Special Bits",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Permissions", "umask", "SUID SGID Sticky"],
        definition:
          "Every Linux inode carries a **12-bit permission mode**: 3 **special bits** (`SUID=4`, `SGID=2`, `Sticky=1`) followed by three 3-bit **UGO triads** — **Owner (`u`)**, **Group (`g`)**, and **Others (`o`)** — each encoding **Read (`r=4`)**, **Write (`w=2`)**, and **Execute (`x=1`)**. Permissions are evaluated **most-specific first** (Owner → Group → Others, NOT combined!).",
        whyItExists:
          "Multi-user Linux servers run dozens of services (`nginx`, `postgres`, SSH users) simultaneously. Fine-grained ownership and mode bits enforce least privilege (so a web server cannot read `/etc/shadow`), while special bits enable controlled exceptions like `/usr/bin/passwd` (SUID), shared team folders (SGID), and safe shared `/tmp` (Sticky Bit).",
        howItWorks:
          "### 1. `rwx` Octal Weights & Meaning (File vs Directory — Crucial Trap!)\nEach triad sums `r=4`, `w=2`, `x=1` (range `0–7`).\n- **On a Regular File**: `r` = read bytes, `w` = modify/truncate contents, `x` = execute as program/script.\n- **On a Directory**: `r` = list entry **names** (`ls`), `w` = create/delete/rename entries (ONLY works if `x` is also set!), `x` = **traverse** (`cd` into it, `stat` or read a known filename inside!).\n\n### 2. Commands: `chmod`, `chown`, `chgrp`\n- `chmod 750 script.sh` (octal) or `chmod u+x,go-w script.sh` (symbolic) or `chmod -R` (recursive; careful — prefer `chmod -R u+rwX,go+rX` so capital **`X`** adds execute only to directories and already-executable files!).\n- `chown alice:devs app.log` (changes owner AND group — requires root).\n- `chgrp devs app.log` (group owner change; non-root owner can switch only to a group they belong to).\n\n### 3. `umask` Formula — ALWAYS Bitwise `base & (~umask)`!\nDefault creation base masks requested by programs: **Files = `666` (`rw-rw-rw-`)**, **Directories = `777` (`rwxrwxrwx`)**. `umask` strips bits — it NEVER adds them!\n- **Common case `umask 022`**:\n  - New File: `666 & ~022 = 644` (`rw-r--r--`)\n  - New Dir:  `777 & ~022 = 755` (`rwxr-xr-x`)\n- **Hard case `umask 027`**: File = `640` (`rw-r-----`), Dir = `750` (`rwxr-x---`).\n- **CLASSIC EXAM TRAP — `umask 033` on a file!**\n  - Naive subtraction gives `666 - 033 = 633` (**WRONG!** That would invent execute bits!).\n  - Real bitwise math: `6` (`110`) AND `~3` (`100`) = `4` (`100`) → **`644` (`rw-r--r--`)**!\n  - New Dir: `7` (`111`) AND `~3` (`100`) = `4` (`100`) → **`744` (`rwxr--r--`)**.\n\n### 4. Special Permission Bits (4-Digit Octal)\n- **SUID (`4000`, `s` in owner `x`)**: Executable runs with the **file owner's EUID** (e.g., `/usr/bin/passwd` is `-rwsr-xr-x root`, allowing normal users to update `/etc/shadow`). Note: Linux **ignores SUID on shell scripts** for security!\n- **SGID (`2000`, `s` in group `x`)**: On executables, runs with file's **group EGID**. On **directories**, newly created files automatically **inherit the directory's group** (great for shared team dirs!).\n- **Sticky Bit (`1000`, `t` in others `x`)**: On directories (e.g., `/tmp` = `1777` `drwxrwxrwt`), only the **file owner, directory owner, or `root`** can delete or rename files inside, even if everyone has `rwx`.\n- **Uppercase `S` / `T` Trap**: `S` or `T` means the special bit IS set, **but the underlying `x` bit is OFF** (e.g., `4644` displays `-rwSr--r--`).\n\n### 5. Common Failures & Troubleshooting\n- **`chmod 777` anti-pattern**: Gives every local user full write/execute access; SSH strictly refuses keys not set to `600` (`~/.ssh/id_ed25519`) or `~/.ssh` not `700`.\n- **Cannot delete own file in directory with `rwx` on file**: Check the **parent directory**! Deleting needs `w+x` on the parent dir (and watch for Sticky Bit).\n- **Group member blocked even though group has `rwx`**: Permission checks stop at the **first matching category** — if you are the file *owner* with `---`, Linux stops at Owner and denies you even if Group is `rwx`!",
        keyDetails: [
          "**Most-Specific Match Wins**: Linux checks `Owner` → `Group` → `Others` and stops at the first match; permissions are NOT OR'd together.",
          "**Bitwise `umask` Law**: `effective = base & (~umask)` with base `666` (files) and `777` (dirs). Never trust arithmetic subtraction when `umask` contains odd digits (`1`, `3`, `5`, `7`) on files!",
          "**Directory `x` Bit**: Without `x`, you cannot `cd` into a directory, create files, delete files, or even read a known file inside it — even if you have `rw`!",
          "**`SUID=4000`, `SGID=2000`, `Sticky=1000`**: Displayed as `s` (owner), `s` (group), `t` (others) when `x` is set, or uppercase **`S` / `T`** when `x` is unset.",
          "**Linux Ignores SUID on Scripts**: `#!`/shebang interpreted scripts ignore SUID/SGID on Linux kernels to prevent race-condition privilege escalation.",
          "**`/tmp` = `1777` (`drwxrwxrwt`)**: Allows every user to create temp files while preventing Alice from deleting Bob's files.",
          "**Capital `X` in `chmod`**: `chmod -R a+rX dir/` safely sets `x` on directories and already-executable binaries without wrongly making `.txt` files executable."
        ],
        workedExample: {
          title: "Calculating Effective Permissions Under `umask 037`",
          scenario:
            "A hardened server sets `umask 037`. A developer creates `notes.txt` (`touch notes.txt`) and `logs/` (`mkdir logs`). Determine exact numeric and symbolic permissions.",
          expectedOutcome:
            "Convert `umask 037` to binary per digit: `0=000`, `3=011`, `7=111`. Complement (`~umask`): `7=111`, `4=100`, `0=000` (`740`).\n- **File (`666 & 740`)**: `110&111=110 (6)`, `110&100=100 (4)`, `110&000=000 (0)` → **`640` (`-rw-r-----`)**! (Notice subtraction `666 - 037 = 629` is completely invalid!)\n- **Directory (`777 & 740`)**: **`740` (`drwxr-----`)**."
        },
        visual: {
          title: "12-Bit Linux Permission Mode Layout (`2750` = SGID `rwxr-s---`)",
          caption: "Three special bits precede Owner (u), Group (g), and Others (o) triads, each weighted 4-2-1.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "SUID(4)", value: "0", address: "4000", highlight: "dim" },
              { index: "SGID(2)", value: "1", address: "2000", highlight: "warn" },
              { index: "STKY(1)", value: "0", address: "1000", highlight: "dim" },
              { index: "u:r(4)", value: "1", highlight: "success" },
              { index: "u:w(2)", value: "1", highlight: "success" },
              { index: "u:x(1)", value: "1", highlight: "success" },
              { index: "g:r(4)", value: "1", highlight: "accent" },
              { index: "g:w(2)", value: "0", highlight: "dim" },
              { index: "g:x(1)", value: "1", highlight: "accent" },
              { index: "o:r(4)", value: "0", highlight: "dim" },
              { index: "o:w(2)", value: "0", highlight: "dim" },
              { index: "o:x(1)", value: "0", highlight: "dim" }
            ],
            pointers: [
              { label: "Special = 2 (s)", cellIndex: 1, color: "warn" },
              { label: "Owner = 7 (rwx)", cellIndex: 4, color: "success" },
              { label: "Group = 5 (r-s)", cellIndex: 7, color: "accent" }
            ],
            bracket: { from: 3, to: 11, label: "Standard 9-bit UGO Triads: 750 → with SGID: 2750 (drwxr-s---)" }
          },
          components: [
            { label: "Special Bits (Bits 11–9)", desc: "SUID (`4`), SGID (`2`), and Sticky (`1`) modify execution, group inheritance, or directory deletion rules." },
            { label: "UGO Triads (Bits 8–0)", desc: "Owner (`u`), Group (`g`), and Others (`o`) each sum `r=4`, `w=2`, `x=1`." },
            { label: "Combined `s` Flag", desc: "Because SGID=1 AND `g:x`=1, `ls -l` displays lowercase `s` in group execute position (`r-s`)." }
          ],
          walkthroughSteps: [
            "Read the 12 bits in four 3-bit octal groups: `010` (2), `111` (7), `101` (5), `000` (0) → octal `2750`.",
            "Map standard triads: Owner = `rwx`, Group = `r-x`, Others = `---`.",
            "Overlay SGID (`2000`) onto the group execute slot: since `g:x` is already `1`, `x` becomes lowercase **`s`** (`drwxr-s---`)."
          ]
        },
        comparisonTable: {
          title: "Common `umask` Results & Special Permission Bits Reference",
          headers: ["Setting", "Value / Octal", "New File / Meaning", "New Directory / Display"],
          rows: [
            ["Default User/Admin `umask`", "`022`", "`644` (`-rw-r--r--`)", "`755` (`drwxr-xr-x`)"],
            ["Tight Team `umask`", "`007`", "`660` (`-rw-rw----`)", "`770` (`drwxrwx---`)"],
            ["Hardened Server `umask`", "`027`", "`640` (`-rw-r-----`)", "`750` (`drwxr-x---`)"],
            ["Odd-Digit Trap `umask`", "`033`", "`644` (NOT `633`!)", "`744` (`drwxr--r--`)"],
            ["SUID (e.g., `/usr/bin/passwd`)", "`4755`", "Runs with owner's EUID", "`-rwsr-xr-x` (`S` if no `u:x`)"],
            ["SGID (e.g., shared project dir)", "`2775`", "Exec: file's EGID; Dir: inherit group", "`drwxrwsr-x` (`S` if no `g:x`)"],
            ["Sticky Bit (e.g., `/tmp`)", "`1777`", "Only owner/dir-owner/root deletes", "`drwxrwxrwt` (`T` if no `o:x`)"]
          ]
        },
        examples: [
          {
            title: "Hands-On `umask 022` vs `umask 033` Trap & Special Bits",
            description: "Verify bitwise `umask` calculation live in bash and inspect SUID (`passwd`), Sticky (`/tmp`), and SGID behavior.",
            language: "bash",
            code: `# Test default umask 022 and odd-digit trap umask 033
( umask 022; rm -f /tmp/f1; touch /tmp/f1; stat -c "%a %A %n" /tmp/f1 )
( umask 033; rm -f /tmp/f2; rm -rf /tmp/d2; touch /tmp/f2; mkdir /tmp/d2; stat -c "%a %A %n" /tmp/f2 /tmp/d2 )

# Inspect real-world SUID (/usr/bin/passwd) and Sticky Bit (/tmp)
stat -c "%a %A %U:%G %n" /usr/bin/passwd /tmp

# Find all SUID root executables (classic security audit!)
find /usr/bin -perm -4000 -type f 2>/dev/null | head -n 5`,
            output: `644 -rw-r--r-- /tmp/f1
644 -rw-r--r-- /tmp/f2
744 drwxr--r-- /tmp/d2
4755 -rwsr-xr-x root:root /usr/bin/passwd
1777 drwxrwxrwt root:root /tmp
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/passwd`
          },
          {
            title: "Configuring a Shared Team Directory with SGID & Sticky Bit",
            description: "Ensure all files created inside `/srv/team` inherit group `devs` while stopping teammates from deleting each other's files.",
            language: "bash",
            code: `# Create shared directory, assign group devs, set SGID (2) + Sticky (1) + rwxrwx--- (770) = 3770
sudo mkdir -p /srv/team
sudo chown root:devs /srv/team
sudo chmod 3770 /srv/team

# Verify mode bits (note 's' for SGID and 'T' for Sticky since o:x is 0!)
ls -ld /srv/team

# Safely apply readable/traversable permissions recursively using capital 'X'
sudo chmod -R g+rwX /srv/team`,
            output: `drwxrws--T 2 root devs 4096 Dec 26 10:45 /srv/team`
          }
        ],
        prosCons: {
          advantages: [
            "Simple, fast, deterministic 12-bit check performed directly inside the kernel VFS inode cache.",
            "SGID directories eliminate manual `chgrp` drift in collaborative multi-developer folders.",
            "Sticky bit makes shared drop-boxes like `/tmp` safe against cross-user deletion."
          ],
          disadvantages: [
            "Classic UGO supports only one owner and one group per file (complex rules require POSIX ACLs: `setfacl`/`getfacl`).",
            "Over-broad SUID binaries expand the local privilege-escalation attack surface.",
            "Misunderstanding directory `x` vs `r` or `chmod -R 777` causes notorious security and SSH failures."
          ],
          useCases: [
            "Locking down SSH private keys (`chmod 600 ~/.ssh/id_ed25519`, `chmod 700 ~/.ssh`).",
            "Auditing unexpected SUID binaries (`find / -perm -4000 -type f`).",
            "Creating shared project directories (`chmod 2770` or `3770`)."
          ]
        },
        examPoints: [
          "**Octal math**: `r=4`, `w=2`, `x=1`; **Special bits**: `SUID=4000`, `SGID=2000`, `Sticky=1000`.",
          "**`umask` trap**: Always compute **`base & (~umask)`** (`666` for files, `777` for dirs)! Under `umask 033`, a new file is **`644`**, NOT `633`!",
          "**`chmod 0755` vs `chmod 755`**: Always watch whether leading zero clears special bits; in `chmod`, symbolic (`u+s`, `g+s`, `+t`) is safer when preserving other flags.",
          "**Uppercase `S` / `T`**: Indicates SUID/SGID/Sticky IS set, **without** the underlying execute (`x`) bit (e.g., `3770` shows `drwxrws--T`).",
          "**Most-specific match**: If Alice owns a file with mode `070` (`----rwx---`) and is also in the file's group, Alice is **DENIED** because the Owner match comes first!",
          "Supporting topic note: Permissions directly govern whether shell scripts can run (`chmod +x`) or read redirected files."
        ],
        quickRevision: [
          {
            id: "lnx-perm-q1",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "umask Calculation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "If a shell has `umask 033`, what are the exact octal permissions of a newly created regular file (`touch report.txt`) and directory (`mkdir data`)?",
            options: [
              "File `633`, Directory `744`",
              "File `644`, Directory `744`",
              "File `633`, Directory `733`",
              "File `644`, Directory `755`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `633` comes from naive subtraction (`666 - 033`), which illegally turns ON execute (`1`) bits that were never present in base `666`!",
              "Correct. Bitwise `base & (~umask)`: `~033` (per 3-bit digit) = `744`. File: `666 & 744 = 644` (`rw-r--r--`). Directory: `777 & 744 = 744` (`rwxr--r--`).",
              "Incorrect. Both digits are wrong because `umask` uses bitwise AND-NOT, not subtraction.",
              "Incorrect. `755` would require `umask 022`, not `033`."
            ],
            answer: "File `644`, Directory `744`",
            explanation: "`umask` only *clears* bits: `6 (110) & ~3 (100) = 4 (100)` for files, and `7 (111) & ~3 (100) = 4 (100)` for dirs."
          },
          {
            id: "lnx-perm-q2",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Special Permission Bits",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which 4-digit octal mode corresponds to `drwxrws--T`?",
            options: ["`1770`", "`2770`", "`3770`", "`7770`"],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. `1770` sets only Sticky (`1`), omitting SGID (`2`).",
              "Incorrect. `2770` sets only SGID (`2`), omitting Sticky (`1`).",
              "Correct. Owner=`rwx` (`7`), Group=`rws` (`7` + SGID `2`), Others=`--T` (`0` + Sticky `1`, uppercase `T` because `o:x` is unset) → `SGID+Sticky = 2+1 = 3` → `3770`.",
              "Incorrect. `7770` would also set SUID (`4`), showing `s` in owner execute (`rws`)."
            ],
            answer: "`3770`",
            explanation: "Special digit = `SUID(4) + SGID(2) + Sticky(1)`. Here SGID (`2`) + Sticky (`1`) = `3`; uppercase `T` confirms `o:x` is off."
          },
          {
            id: "lnx-perm-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Directory Execute Bit",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Alice runs `chmod 644 /home/alice/secretdir` on a directory containing `key.txt` (`-rw-r--r--`). When Bob (in 'others') runs `cat /home/alice/secretdir/key.txt`, what happens?",
            options: [
              "Bob reads `key.txt` normally because `key.txt` is world-readable",
              "Bob gets `Permission denied` because `secretdir` lacks the execute (`x`) traversal bit for others",
              "Bob gets `File is empty`",
              "Bob can read `key.txt` only if he runs `cd /home/alice/secretdir` first"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Even knowing the exact filename, the kernel refuses to traverse a directory lacking `x`.",
              "Correct. Mode `644` gives others only `r--` (list names); without `x` (search/traverse), Bob can neither `cd` into nor access inodes of files inside `secretdir`.",
              "Incorrect. Kernel permission checks return `EACCES (Permission denied)`, not empty content.",
              "Incorrect. `cd` itself also requires the `x` bit on the target directory."
            ],
            answer: "Bob gets `Permission denied` because `secretdir` lacks the execute (`x`) traversal bit for others",
            explanation: "On directories, `r` lets you list filenames, whereas `x` lets you traverse paths and access inode metadata/contents."
          },
          {
            id: "lnx-perm-q4",
            type: "Debugging",
            difficulty: "Advanced",
            subtopic: "Permission Evaluation Order",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "File `audit.log` is owned by `alice:devs` with mode `060` (`----rw----`). Alice is a member of group `devs`. What happens when Alice runs `cat audit.log`?",
            options: [
              "Succeeds, because her group `devs` has read (`r`) permission",
              "Fails with `Permission denied`, because Linux checks ONLY the Owner triad when UID matches the owner",
              "Succeeds only with `sg devs`",
              "Fails only on NFS mounts, succeeds on `ext4`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Linux does NOT combine/OR owner and group permissions.",
              "Correct. Access evaluation stops at the first matching category: Owner UID matches Alice, Owner bits are `---` (0), so the kernel immediately returns `EACCES`.",
              "Incorrect. Even switching active group leaves Alice's EUID matching the file owner.",
              "Incorrect. This is core POSIX VFS semantics on all standard Linux filesystems."
            ],
            answer: "Fails with `Permission denied`, because Linux checks ONLY the Owner triad when UID matches the owner",
            explanation: "The most-specific matching class (Owner > Group > Others) wins exclusively — even if it is *more restrictive* than Group or Others!"
          },
          {
            id: "lnx-perm-q5",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Default File Creation",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "What is the standard default `umask` base used for newly created regular files vs directories before masking?",
            options: [
              "Files `777`, Directories `777`",
              "Files `666`, Directories `777`",
              "Files `644`, Directories `755`",
              "Files `755`, Directories `644`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Standard programs never request execute permission (`x`) by default when creating regular text/data files (compilers explicitly pass `0777` when creating binaries).",
              "Correct. Regular files start from `666` (`rw-rw-rw-`) and directories start from `777` (`rwxrwxrwx`), then `~umask` clears forbidden bits.",
              "Incorrect. `644` and `755` are the *results* after applying `umask 022`, not the base modes.",
              "Incorrect. Reversed and already masked."
            ],
            answer: "Files `666`, Directories `777`",
            explanation: "Remember: `666 & ~022 = 644` (files) and `777 & ~022 = 755` (directories)."
          }
        ]
      }
    ]
  },

  // TOPIC 6: Users and Groups
  {
    id: "lnx-t-users-groups",
    title: "6. Users and Groups",
    moduleId: "lnx-mod-foundations",
    moduleTitle: "Module 1 · Architecture, Filesystem & Access Control",
    summary:
      "Linux identity databases (`/etc/passwd`, `/etc/shadow` hash fields, `/etc/group`), account lifecycle (`useradd`/`adduser`, `usermod -aG`, `userdel`, `groupadd`, `passwd`), privilege switching (`su -` vs `sudo`), and safe sudo editing with `/etc/sudoers` & `visudo`.",
    concepts: [
      {
        id: "lnx-users-groups",
        title: "Users, Groups, `/etc/shadow`, `sudo` & `visudo`",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Identity & Privilege Escalation",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Users & Groups", "sudoers", "Shadow Passwords"],
        definition:
          "Linux tracks identity strictly by numeric **UID** (User ID) and **GID** (Group ID), mapped to names via plain-text databases in `/etc`: **`/etc/passwd`** (public account metadata), **`/etc/shadow`** (root-only salted password hashes and aging policy), and **`/etc/group`** (group names, GIDs, and supplementary members). **`sudo`** grants audited, least-privilege command elevation governed by **`/etc/sudoers`**.",
        whyItExists:
          "Historically password hashes lived in world-readable `/etc/passwd`, allowing any local user to copy and crack hashes offline. Moving hashes to **`0640`/`0000` `/etc/shadow`** closed that leak, while **`sudo`** replaced sharing the single `root` password with individual accountability, command-level rules, and audit logs.",
        howItWorks:
          "### 1. The Three Identity Files (Colon-Delimited)\n- **`/etc/passwd` (7 fields, world-readable `644`)**:\n  `username:x:UID:GID:GECOS:home_dir:login_shell`\n  - `x` = password hash moved to `/etc/shadow`.\n  - `UID 0` = superuser (`root`); `1–999` = system/service accounts (typically `/usr/sbin/nologin`); `1000+` = regular human users.\n- **`/etc/shadow` (9 fields, root-only `640 root:shadow` or `000`)**:\n  `user:$id$salt$hash:lastchg:min:max:warn:inactive:expire:reserved`\n  - Hash algorithm prefixes: **`$1$`** MD5 (legacy/weak), **`$5$`** SHA-256, **`$6$`** SHA-512, **`$y$`** **yescrypt** (modern Debian/Ubuntu/Fedora default).\n  - **`!` / `!!`** or **`*`** in field 2 = locked/no password login (SSH key-only accounts often have `*` or `!`).\n- **`/etc/group` (4 fields, world-readable `644`)**:\n  `group_name:x:GID:user1,user2` (lists **supplementary** members; a user's **primary** group is stored in `/etc/passwd` field 4!).\n\n### 2. Core Account Management Commands\n- **`useradd -m -s /bin/bash alice`**: Low-level portable binary (needs `-m` to create `/home/alice` on Debian/Ubuntu!).\n- **`adduser alice`**: Friendly interactive Perl/Python wrapper on Debian/Ubuntu that creates home dir, copies `/etc/skel`, and sets password.\n- **`usermod -aG docker alice`**: **ALWAYS include `-a` (append) with `-G`!** Omitting `-a` **replaces** ALL existing supplementary groups (locking you out of `sudo`/`wheel`!).\n- **`userdel -r alice`**: Deletes user; `-r` removes home directory and mail spool.\n- **`groupadd devs` / `passwd -l alice` / `passwd -u alice`**: Create group; lock/unlock account (`chage -l alice` inspects aging!).\n\n### 3. `su -` vs `sudo` & `visudo`\n- **`su - bob`** (or `su -` for root): Requires the **target user's password** (e.g., root password). The trailing `-` (or `-l`) starts a **login shell**, resetting `$PATH`, `$HOME`, and environment variables — omitting `-` inherits the caller's environment (security/path bugs!).\n- **`sudo cmd`**: Requires the **caller's own password** (cached briefly, default 15 min), checks `/etc/sudoers`, logs the full command to `/var/log/auth.log` or `journald`!\n- **`visudo`** (and drop-in files in `/etc/sudoers.d/`): Locks `/etc/sudoers` (`0440`) and **parses syntax before saving** — a single typo written with plain `vi`/`nano` breaks `sudo` for every admin on the server! Rule syntax: `user host=(runas_user:runas_group) [NOPASSWD:] /exact/cmd`.",
        keyDetails: [
          "**`usermod -aG` Critical Trap**: Running `usermod -G docker alice` *without `-a`* strips `alice` from `sudo`, `adm`, and every other supplementary group immediately!",
          "**Group Refresh Rule**: After adding yourself to a group (`usermod -aG docker $USER`), existing shells won't see it until you log out/in or run `newgrp docker`.",
          "**`/etc/shadow` Hash IDs**: `$1$` MD5, `$5$` SHA-256, `$6$` SHA-512, `$y$` yescrypt. `!` or `*` locks password authentication.",
          "**`su -` vs `su`**: `su -` gives a clean login environment (`$HOME=/root`, root's `$PATH`); plain `su` retains the previous user's environment.",
          "**Always Edit Sudoers with `visudo`**: Syntax validation prevents locking out all administrators; `/etc/sudoers` must stay mode **`0440`**.",
          "**Primary vs Supplementary Group**: Every user has exactly **1 primary group** (recorded in `/etc/passwd` field 4) and `0+` supplementary groups (listed in `/etc/group` field 4)."
        ],
        workedExample: {
          title: "Parsing a User's Identity Across `/etc/passwd`, `/etc/shadow`, and `/etc/group`",
          scenario:
            "On a Linux server, `alice` runs `id` and an admin verifies her password hash scheme and sudo membership.",
          expectedOutcome:
            "1) `/etc/passwd`: `alice:x:1001:1001:Alice Rao:/home/alice:/bin/bash` (UID 1001, primary GID 1001, login shell bash). 2) `/etc/shadow`: `alice:$y$j9T$SaltHere$HashHere:20010:0:99999:7:::` (`$y$` = yescrypt, warn 7 days before expiry). 3) `/etc/group`: `sudo:x:27:alice` and `devs:x:1005:alice,bob` (supplementary groups!)."
        },
        visual: {
          title: "Relational Link Across `/etc/passwd`, `/etc/shadow`, and `/etc/group`",
          caption: "The kernel authorizes strictly using numeric UID/GID mapped through the three colon-separated `/etc` files.",
          spec: {
            kind: "table-transform",
            beforeTitle: "`/etc/passwd` (7 Colon-Separated Fields · Mode 644)",
            beforeHeaders: ["1.user", "2.pw", "3.UID", "4.GID", "5.GECOS", "6.home", "7.shell"],
            beforeRows: [
              ["root", "x", "0", "0", "root", "/root", "/bin/bash"],
              ["alice", "x", "1001", "1001", "Alice Rao", "/home/alice", "/bin/bash"],
              ["nginx", "x", "998", "998", "nginx user", "/nonexistent", "/usr/sbin/nologin"]
            ],
            afterTitle: "Linked Auth Hash & Group Databases",
            afterTables: [
              {
                name: "`/etc/shadow` (Mode 640 root:shadow · `$y$`=yescrypt, `$6$`=SHA-512)",
                headers: ["user", "hash ($id$salt$hash)", "lastchg", "min/max/warn"],
                rows: [
                  ["alice", "$y$j9T$abc...$xyz...", "20010", "0 / 99999 / 7"],
                  ["nginx", "! (locked)", "19900", "0 / 99999 / 7"]
                ]
              },
              {
                name: "`/etc/group` (Mode 644 · Supplementary Members)",
                headers: ["group", "pw", "GID", "members"],
                rows: [
                  ["alice", "x", "1001", "(primary via passwd)"],
                  ["sudo", "x", "27", "alice"],
                  ["devs", "x", "1005", "alice,bob"]
                ]
              }
            ]
          },
          components: [
            { label: "`/etc/passwd`", desc: "World-readable directory mapping usernames to UIDs, primary GIDs, home dirs, and login shells (`x` hides the hash)." },
            { label: "`/etc/shadow`", desc: "Restricted database storing salted cryptographic password hashes (`$6$`/`$y$`) and password aging policy." },
            { label: "`/etc/group`", desc: "Maps GIDs to group names and tracks supplementary member lists; `sudo`/`wheel` membership grants `sudo` rights." }
          ],
          walkthroughSteps: [
            "Match `alice` in `/etc/passwd` → UID `1001`, primary GID `1001`, hash placeholder `x`.",
            "Look up `alice` in `/etc/shadow` → verify `$y$` salted yescrypt hash and check account expiration fields.",
            "Scan `/etc/group` for `alice` → supplementary memberships `sudo` (GID 27) and `devs` (GID 1005)."
          ]
        },
        comparisonTable: {
          title: "`su` vs `su -` vs `sudo` & Safe Account Commands",
          headers: ["Command / Mechanism", "Password Prompted", "Environment Reset?", "Audit Trail & Best Use"],
          rows: [
            ["`su bob`", "Bob's password", "No (keeps caller env)", "Minimal; avoid for admin tasks"],
            ["`su - bob` / `su -`", "Target's / root password", "Yes (clean login shell)", "Clean `$HOME`/`$PATH`; fallback if `sudo` down"],
            ["`sudo cmd`", "Caller's own password", "Mostly sanitized (`env_reset`)", "Logs user + exact cmd in `auth.log`/`journald`"],
            ["`sudo -i`", "Caller's own password", "Yes (full root login shell)", "Preferred interactive root session"],
            ["`useradd -m` vs `adduser`", "Needs separate `passwd`", "Copies `/etc/skel` with `-m`", "`adduser` is interactive Debian/Ubuntu wrapper"],
            ["`usermod -aG` vs `-G`", "N/A (admin)", "N/A", "`-aG` appends; bare `-G` OVERWRITES all groups!"]
          ]
        },
        examples: [
          {
            title: "Safe User Provisioning, Supplementary Groups & Identity Verification",
            description: "Create a group and developer account, append supplementary groups properly, and inspect account aging.",
            language: "bash",
            code: `# Create group 'devs' and user 'alice' with home dir and bash shell
sudo groupadd devs
sudo useradd -m -s /bin/bash -c "Alice Rao" alice
sudo passwd alice

# Safely APPEND alice to devs and sudo (NEVER drop -a!)
sudo usermod -aG devs,sudo alice

# Verify numeric UID, primary GID, supplementary groups & aging policy
id alice
sudo chage -l alice | head -n 4`,
            output: `New password:
Retype new password:
passwd: password updated successfully
uid=1001(alice) gid=1001(alice) groups=1001(alice),27(sudo),1005(devs)
Last password change                                    : Dec 26, 2026
Password expires                                        : never
Password inactive                                       : never
Account expires                                         : never`
          },
          {
            title: "Inspecting `/etc/passwd`, `/etc/shadow` & Least-Privilege `visudo` Drop-in",
            description: "Check a service account's `nologin` shell, hash algorithm, and validate a drop-in sudoers rule with `visudo -cf`.",
            language: "bash",
            code: `# Show alice & nginx entries in /etc/passwd and group memberships
grep -E "^(alice|nginx):" /etc/passwd
grep -E "^(sudo|devs):" /etc/group

# Inspect alice's hashed shadow entry (requires root)
sudo grep "^alice:" /etc/shadow | cut -d: -f1-2

# Validate a scoped sudoers drop-in file BEFORE activating
echo 'alice ALL=(root) /usr/bin/systemctl restart nginx' | sudo tee /tmp/alice-nginx > /dev/null
sudo visudo -cf /tmp/alice-nginx`,
            output: `alice:x:1001:1001:Alice Rao:/home/alice:/bin/bash
nginx:x:998:998:nginx user:/nonexistent:/usr/sbin/nologin
sudo:x:27:alice
devs:x:1005:alice
alice:$y$j9T$AbCd1234$rT9pQ...
/tmp/alice-nginx: parsed OK`
          }
        ],
        prosCons: {
          advantages: [
            "Shadow passwords + per-user salted hashes (`$6$`/`$y$`) protect credentials from offline cracking by local users.",
            "`sudo` enforces least privilege, individual accountability, and command-level audit trails without sharing root's password.",
            "`visudo -cf` drop-ins under `/etc/sudoers.d/` integrate cleanly with Ansible/Terraform automation."
          ],
          disadvantages: [
            "Forgetting `-a` in `usermod -G` silently revokes `sudo` access for active administrators.",
            "Granting overly broad `sudo` rules (e.g., `ALL=(ALL) /usr/bin/vim` or `less`) allows instant root shell escapes!",
            "Deleting a user with `userdel` leaves orphaned UID-owned files scattered across the filesystem unless audited (`find / -nouser`)."
          ],
          useCases: [
            "Onboarding/offboarding staff cleanly (`useradd -m`, `usermod -aG`, `passwd -l`, `userdel -r`).",
            "Locking service accounts (`nginx`, `postgres`) with `/usr/sbin/nologin` and `!` shadow hashes.",
            "Granting CI/CD deploy accounts narrow `NOPASSWD` access solely to `systemctl reload nginx`."
          ]
        },
        examPoints: [
          "`/etc/passwd` has **7 fields** (`user:x:UID:GID:GECOS:home:shell`), `/etc/shadow` has **9 fields**, and `/etc/group` has **4 fields**.",
          "`/etc/shadow` hash prefixes: **`$1$` = MD5**, **`$5$` = SHA-256**, **`$6$` = SHA-512**, **`$y$` = yescrypt**; **`!`** or **`*`** = locked password.",
          "**Classic trap**: `usermod -G docker alice` (missing **`-a`**) **OVERWRITES** all supplementary groups! Always write **`usermod -aG`**.",
          "`su -` asks for the **target user's** password and loads a fresh login environment; `sudo` asks for the **caller's** password and logs the command.",
          "`visudo` checks syntax and keeps `/etc/sudoers` locked at mode **`0440`** to prevent administrator lockout.",
          "Supporting topic note: UID/GID and `sudo` boundaries matter whenever scheduling cron jobs or writing privileged shell scripts."
        ],
        quickRevision: [
          {
            id: "lnx-ug-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "usermod -aG Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Admin `bob` (currently in groups `bob`, `sudo`, `devs`) runs `sudo usermod -G docker bob` to add Docker access. After re-logging in, `sudo` fails with `bob is not in the sudoers file`. Why?",
            options: [
              "`docker` and `sudo` groups are mutually exclusive on Linux",
              "Omitting `-a` (append) caused `-G` to REPLACE all of `bob`'s supplementary groups with only `docker`",
              "`usermod` automatically locks accounts after adding `docker`",
              "`bob`'s UID changed from 1001 to 0"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. A user can simultaneously belong to `sudo` and `docker`.",
              "Correct. `usermod -G list` sets the exact supplementary group list, removing any unlisted groups like `sudo` and `devs`. Always use `usermod -aG docker bob`!",
              "Incorrect. Locking requires `usermod -L` or `passwd -l`.",
              "Incorrect. `usermod -G` never alters UID."
            ],
            answer: "Omitting `-a` (append) caused `-G` to REPLACE all of `bob`'s supplementary groups with only `docker`",
            explanation: "Rule etched in stone: **never run `usermod -G` without `-a`!**"
          },
          {
            id: "lnx-ug-q2",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "/etc/shadow Hash Format",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An entry in `/etc/shadow` begins with `ravi:$6$k9ZpQ$longhashvalue:20050:0:90:7:::`. What do `$6$` and `90` represent?",
            options: [
              "MD5 hash and minimum 90-character password length",
              "SHA-512 hash and maximum 90 days before password must be changed",
              "SHA-256 hash and 90-day inactivity lock",
              "yescrypt hash and 90 failed login attempts allowed"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. MD5 is `$1$`, and field 5 is max password age in days, not character length.",
              "Correct. `$6$` identifies SHA-512 crypt (salt `k9ZpQ`), field 3 is last change (`20050`), field 4 is min days (`0`), field 5 is **max days (`90`)**, and field 6 is warning days (`7`).",
              "Incorrect. SHA-256 is `$5$`, and inactivity grace period is field 7 (empty here).",
              "Incorrect. yescrypt is `$y$`, and `/etc/shadow` does not track failed login attempts (that uses `faillock`/PAM)."
            ],
            answer: "SHA-512 hash and maximum 90 days before password must be changed",
            explanation: "Memorize shadow hash IDs: `$1$` MD5, `$5$` SHA-256, `$6$` SHA-512, `$y$` yescrypt — and fields `user:hash:last:min:max:warn:inact:expire:res`."
          },
          {
            id: "lnx-ug-q3",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "su - vs sudo",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately contrasts `su -` and `sudo`?",
            options: [
              "`su -` asks for the caller's password; `sudo` asks for root's password",
              "`sudo` asks for the caller's password, checks `/etc/sudoers`, and logs each command; `su -` asks for the target user's password and starts a clean login shell",
              "`su -` preserves the caller's `$PATH` and `$HOME`, whereas `sudo` never sanitizes environment variables",
              "`sudo` works only when `/etc/passwd` stores plaintext passwords"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. The password prompts are exactly reversed.",
              "Correct. `sudo` authenticates the caller against `/etc/sudoers` with fine-grained logging; `su -` authenticates as the target account and resets env vars (`-` = login shell).",
              "Incorrect. `su -` (with hyphen) resets `$PATH`/`$HOME`; bare `su` preserves caller env, and `sudo` enforces `env_reset` by default.",
              "Incorrect. `sudo` validates against PAM and `/etc/shadow` hashes."
            ],
            answer: "`sudo` asks for the caller's password, checks `/etc/sudoers`, and logs each command; `su -` asks for the target user's password and starts a clean login shell",
            explanation: "Use `sudo` (or `sudo -i`) for auditable enterprise administration rather than sharing root credentials."
          },
          {
            id: "lnx-ug-q4",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "visudo & /etc/sudoers",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Why should administrators ALWAYS edit `/etc/sudoers` using `visudo` instead of plain `vi /etc/sudoers`?",
            options: [
              "`visudo` encrypts `/etc/sudoers` using AES-256",
              "`visudo` acquires a file lock and validates syntax before committing, preventing a typo from locking out `sudo` system-wide",
              "`vi` cannot edit files inside `/etc`",
              "`visudo` automatically adds all users to the `wheel` group"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `/etc/sudoers` remains plain text protected by mode `0440`.",
              "Correct. `sudo` refuses to run if `/etc/sudoers` contains a syntax error; `visudo` edits a temp file, locks against concurrent edits, parses it, and saves only when valid.",
              "Incorrect. `vi` can edit any writable `/etc` file (or force-write as root), which is precisely why admins accidentally break sudoers.",
              "Incorrect. `visudo` never modifies group membership."
            ],
            answer: "`visudo` acquires a file lock and validates syntax before committing, preventing a typo from locking out `sudo` system-wide",
            explanation: "For automated scripts, drop snippets into `/etc/sudoers.d/` and verify with `visudo -cf /path/to/file`."
          },
          {
            id: "lnx-ug-q5",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "Service Accounts & `/etc/passwd`",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "In `/etc/passwd`, the `www-data` account ends with `/usr/sbin/nologin`, and its `/etc/shadow` password field is `*`. What does this enforce?",
            options: [
              "Anyone can log in via SSH as `www-data` using a blank password",
              "Interactive shell login and password authentication are disabled, while daemons can still drop privileges to `www-data`'s UID/GID",
              "The account is completely deleted from the kernel",
              "The account automatically gains `root` privileges on reboot"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Empty field `::` allows passwordless login in legacy configs, NOT `*`; `*` matches no cryptographic hash output.",
              "Correct. Service accounts use `/usr/sbin/nologin` (or `/bin/false`) plus `*`/`!` in shadow so attackers cannot SSH in directly, yet services like `nginx` still run under that restricted UID.",
              "Incorrect. The UID still exists and owns web assets cleanly.",
              "Incorrect. Only UID 0 grants root privileges."
            ],
            answer: "Interactive shell login and password authentication are disabled, while daemons can still drop privileges to `www-data`'s UID/GID",
            explanation: "Disabling interactive shell + locking passwords is a baseline hardening control for every Linux daemon account."
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MODULE 2: Processes, Memory & Packages (Topics 7–9)
  // ============================================================================

  // TOPIC 7: Process Management
  {
    id: "lnx-t-processes",
    title: "7. Process Management",
    moduleId: "lnx-mod-sys",
    moduleTitle: "Module 2 · Processes, Memory & Packages",
    summary:
      "Process lifecycle states (`R/S/D/T/Z`), PID/PPID tree, inspection tools (`ps aux`, `ps -ef`, `top`/`htop`), sending signals (`kill`, `pkill`, `SIGTERM 15`, `SIGKILL 9`, `SIGHUP 1`, `SIGINT 2`), CPU priority (`nice`/`renice`), zombies vs orphans, and `/proc/<pid>`.",
    concepts: [
      {
        id: "lnx-processes",
        title: "Process States, Signals, `ps`/`top`, `nice` & Zombies vs Orphans",
        difficulty: "Intermediate",
        estimatedReadMins: 10,
        subtopic: "Processes & Signals",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Processes", "Signals", "Zombies vs Orphans"],
        definition:
          "A **process** is an executing instance of a program tracked by a kernel `task_struct`, uniquely identified by a **PID** (Process ID) with a parent **PPID**, isolated virtual memory, open file descriptors, and a scheduling state (`R`, `S`, `D`, `T`, `Z`). Administrators inspect processes via `ps`/`top`/`/proc/<pid>`, tune priority with `nice`/`renice`, and control lifecycles asynchronously using POSIX **signals**.",
        whyItExists:
          "Hundreds of services, workers, and user commands share limited CPU cores simultaneously. Process states tell the scheduler who is runnable vs sleeping; asynchronous signals let operators reload configs (`SIGHUP`), gracefully drain traffic (`SIGTERM`), or force-halt hung jobs (`SIGKILL`) without rebooting.",
        howItWorks:
          "### 1. The 5 Core Process States (`ps` `STAT` / `top` `S` Column)\n- **`R` (Running / Runnable)**: Actively executing on a CPU core OR sitting in the run queue waiting for its next time slice.\n- **`S` (Interruptible Sleep)**: Waiting for an event/I/O (network read, timer, stdin); wakes up immediately when a signal arrives.\n- **`D` (Uninterruptible Sleep)**: Blocked deep inside kernel I/O (local disk controller, stalled NFS mount). **TRAP: Cannot be killed even by `SIGKILL (9)`** until the I/O returns or hardware/mount unblocks!\n- **`T` (Stopped)**: Frozen by job control (`SIGSTOP` / `SIGTSTP` via `Ctrl+Z`); `t` means stopped by a tracer (`gdb`/`strace`). Resume with `SIGCONT` (`fg`/`bg`).\n- **`Z` (Zombie / Defunct)**: Execution finished and **memory/FDs are already freed**, leaving ONLY a tiny PID/exit-status slot in the kernel process table waiting for the parent to call `wait()`.\n\n### 2. Zombies vs Orphans (Classic Exam Distinction!)\n- **Zombie (`Z`)**: Child died *before* parent called `wait()`. **Killing a zombie with `kill -9 <zombie_pid>` does NOTHING** (it is already dead!). You must signal/fix the **parent (`PPID`)** so it reaps the child or exits (reparenting the zombie to PID 1, which reaps it immediately).\n- **Orphan**: Parent died *while child is still running*. Linux automatically **reparents** the live child to **PID 1 (`systemd`)** (or nearest subreaper), which cleans it up once it finishes. Orphans are healthy and normal (how daemons detach!).\n\n### 3. Essential Signals (Universal POSIX/Linux Numbers)\n- **`SIGHUP (1)`**: Hangup; conventionally tells daemons (`nginx`, `sshd`, `rsyslog`) to **reload configuration** without dropping connections.\n- **`SIGINT (2)`**: Interrupt (`Ctrl+C`), catchable graceful abort.\n- **`SIGKILL (9)`**: Forceful kernel kill — **CANNOT be caught, blocked, or ignored**! Skips cleanup handlers, risking corrupt DB files/temp locks.\n- **`SIGTERM (15)`**: **Default** signal of `kill <pid>`; polite termination request — **catchable** so apps flush buffers and close sockets cleanly.\n- *(Job-control signals on x86_64/ARM64 Linux: `SIGCONT=18`, `SIGSTOP=19` uncatchable pause, `SIGTSTP=20` `Ctrl+Z` catchable pause.)*\n\n### 4. Inspection, Killing & `nice` Priority\n- **`ps aux`** (BSD style: CPU%, MEM%, VSZ, RSS, STAT) vs **`ps -ef`** (SysV style: UID, PID, **PPID**, STIME, CMD). Add `ps -eo pid,ppid,stat,ni,comm` for custom columns.\n- **`top` / `htop`**: Live refresh; watch **Load Average** (1m, 5m, 15m — count of `R` **AND `D`** tasks! High load with low CPU% = disk/I/O bottleneck!).\n- **`kill -15 <pid>` / `pkill -f pattern`**: `kill` targets PIDs; `pkill` matches command names (`-f` matches full cmdline — beware accidentally matching your own shell or editor!).\n- **`nice -n 10 cmd` / `renice -n 5 -p PID`**: Range **`-20` (highest priority)** to **`+19` (lowest priority)**; default **`0`**. Normal users can only *increase* niceness (`0 → +19`); decreasing below `0` requires `root`.\n- **`/proc/<pid>`**: `cmdline`, `environ`, `exe` (symlink to binary), `fd/` (open file descriptors), `status`, `limits`, `oom_score`.",
        keyDetails: [
          "**`kill -9` Fails on Zombies (`Z`) & D-state**: Zombies are already dead (signal/restart the **PPID**); `D`-state tasks are stuck in kernel I/O and ignore signals until I/O finishes.",
          "**Default `kill` Signal = `SIGTERM (15)`**: Always try `kill <pid>` (graceful `15`) before escalating to `kill -9` (`SIGKILL`).",
          "**Load Average Trap**: On Linux, load average counts BOTH runnable (`R`) **and uninterruptible disk-wait (`D`)** threads — high load with 5% CPU signals storage/NFS congestion!",
          "**`nice` Polarity**: **`-20` = highest CPU priority**, **`+19` = lowest CPU priority** (\"nicer\" to other processes). Non-root cannot set negative nice values or lower an existing nice value.",
          "**`SIGKILL (9)` & `SIGSTOP (19)`**: The two signals that user-space processes can **never** catch, block, or ignore (on x86_64/ARM64).",
          "**Zombie vs Orphan**: Zombie = **dead child**, live parent hasn't called `wait()`. Orphan = **live child**, dead parent → reparented to PID 1 (`systemd`).",
          "**PID Exhaustion**: Thousands of leaked zombies do NOT eat RAM, but can exhaust `kernel.pid_max` so no new processes can fork!"
        ],
        workedExample: {
          title: "Gracefully Reloading Nginx & Clearing Leaked Zombies",
          scenario:
            "On a 4-core server, `ps -eo pid,ppid,stat,comm` displays `5120 4800 Z [worker] <defunct>` and an engineer tries `kill -9 5120`, which fails to remove the entry.",
          expectedOutcome:
            "PID `5120` is already terminated (`Z`), holding only a PID table slot until parent PID `4800` invokes `wait()`. Running `kill -HUP 4800` (if the parent supports reload) or `kill -TERM 4800` makes the parent exit/reap; if `4800` terminates, PID `1` (`systemd`) adopts and immediately reaps `5120`, clearing the `<defunct>` row."
        },
        visual: {
          title: "Linux Process Lifecycle States & Signal Transitions",
          caption: "Processes move between `R`, `S`, `D`, and `T` while alive; exiting leaves a temporary `Z` slot until reaped by parent `wait()`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Runnable (R)",
                statusNote: "On CPU or run queue",
                cells: [
                  { label: "clone() / execve()", highlight: "accent" },
                  { label: "Running / Ready", highlight: "success" }
                ]
              },
              {
                stepTitle: "2. Sleep (S / D)",
                statusNote: "Waiting on event / I/O",
                cells: [
                  { label: "S: Interruptible (Net/TTY)", highlight: "accent" },
                  { label: "D: Uninterruptible (Disk/NFS)", highlight: "error" }
                ]
              },
              {
                stepTitle: "3. Stopped (T)",
                statusNote: "Ctrl+Z / SIGSTOP",
                cells: [
                  { label: "Paused (Job Control)", highlight: "warn" },
                  { label: "SIGCONT → R", highlight: "success" }
                ]
              },
              {
                stepTitle: "4. Zombie (Z)",
                statusNote: "Exit done, awaits wait()",
                cells: [
                  { label: "kill -9 ignored!", highlight: "error" },
                  { label: "Parent waits → reaped", highlight: "dim" }
                ]
              }
            ]
          },
          components: [
            { label: "R (Runnable)", desc: "Executing on a core or ready to run; competes for CPU via CFS/EEVDF and `nice` weight." },
            { label: "S vs D Sleep", desc: "`S` wakes immediately on signals; `D` blocks in kernel I/O and cannot be killed until I/O returns." },
            { label: "T (Stopped) & Z (Zombie)", desc: "`T` pauses execution until `SIGCONT`; `Z` is already exited and awaits parent `wait()` (or PID 1 adoption)." }
          ],
          walkthroughSteps: [
            "Every new process enters `R` via `clone()`/`execve()` and yields into `S` (socket/timer wait) or `D` (disk I/O).",
            "Job control sends `SIGTSTP`/`SIGSTOP` to move a task to `T`, and `SIGCONT` resumes it to `R`.",
            "On `exit()`, the process releases memory and becomes `Z` until its parent (or PID 1 if orphaned) calls `wait()`."
          ]
        },
        comparisonTable: {
          title: "Key Signals, `ps` Modes & Zombie vs Orphan Quick Matrix",
          headers: ["Item / Signal", "Number / Flag", "Catchable?", "Behavior / Exam Trap"],
          rows: [
            ["`SIGHUP`", "`1`", "Yes", "Reload config in daemons (`nginx`, `sshd`)"],
            ["`SIGINT`", "`2`", "Yes", "Interrupt from terminal (`Ctrl+C`)"],
            ["`SIGKILL`", "`9`", "**NO**", "Immediate kernel kill; no cleanup! Fails on `Z`/`D`"],
            ["`SIGTERM`", "`15`", "Yes", "Default for `kill`; graceful shutdown"],
            ["`SIGSTOP` / `SIGCONT`", "`19` / `18` (x86_64)", "NO / Yes", "Uncatchable pause / resume job"],
            ["`ps aux` vs `ps -ef`", "BSD vs SysV", "—", "`aux` shows `%CPU/%MEM/RSS/STAT`; `-ef` shows `PPID`"],
            ["Zombie vs Orphan", "`Z` vs `R`/`S`", "—", "Zombie = dead child; Orphan = live child → PID 1"]
          ]
        },
        examples: [
          {
            title: "Inspecting States, PPID Tree, Zombies & `/proc/<pid>`",
            description: "Query custom process columns, find `Z` or `D` tasks, and inspect live kernel metadata under `/proc/<pid>`.",
            language: "bash",
            code: `# Show PID, PPID, state, nice value, CPU%, and command (top 5 CPU consumers)
ps -eo pid,ppid,stat,ni,pcpu,pmem,comm --sort=-pcpu | head -n 6

# Filter specifically for Zombie (Z) or Uninterruptible Sleep (D) processes
ps -eo pid,ppid,stat,comm | awk '$3 ~ /^[ZD]/'

# Inspect nginx/current shell metadata directly from /proc/$$
tr '\\0' ' ' < /proc/$$/cmdline; echo
ls /proc/$$/fd | head -n 5
grep -E "^(Name|State|Pid|PPid|Threads):" /proc/$$/status`,
            output: `  PID  PPID STAT  NI %CPU %MEM COMM
 2314     1 Ssl    0 18.4  4.2 java
 1420     1 S      0  2.1  0.3 nginx
 5120  4800 Z      0  0.0  0.0 worker
    1     0 Ss     0  0.1  0.1 systemd
  214     2 I<   -20  0.0  0.0 kworker/0:1H
 5120  4800 Z      worker
-bash
0 1 2 255
Name:   bash
State:  S (sleeping)
Pid:    3412
PPid:   3401
Threads:        1`
          },
          {
            title: "Graceful Signals, `nice` / `renice` & Safe Termination Sequence",
            description: "Launch a low-priority batch compression job, adjust niceness dynamically, and escalate signals responsibly.",
            language: "bash",
            code: `# Start a CPU-heavy backup script at low priority (nice +15)
nice -n 15 tar -czf /tmp/logs.tar.gz /var/log/nginx &
JOB_PID=$!

# Check its nice value (NI column = 15)
ps -o pid,ni,stat,comm -p "$JOB_PID"

# Make it even nicer (+19, allowed for non-root!)
renice -n 19 -p "$JOB_PID"

# Send graceful SIGTERM (15); wait briefly; only escalate to SIGKILL (9) if hung
kill -15 "$JOB_PID"
sleep 1
kill -0 "$JOB_PID" 2>/dev/null && kill -9 "$JOB_PID" || echo "Terminated cleanly"`,
            output: `  PID  NI STAT COMMAND
 6142  15 RN   tar
6142 (process ID) old priority 15, new priority 19
Terminated cleanly`
          }
        ],
        prosCons: {
          advantages: [
            "Graceful `SIGTERM (15)` and `SIGHUP (1)` allow zero-downtime config reloads and clean database flushes.",
            "`/proc/<pid>` exposes live command lines, environment variables, limits, and open FDs without special debuggers.",
            "`nice`/`renice` protects latency-sensitive web/DB services during heavy batch backups."
          ],
          disadvantages: [
            "Blindly using `kill -9` skips cleanup handlers, leaving corrupt lockfiles, half-written transactions, or orphan sockets.",
            "Stalled NFS/SAN mounts trap workers in uninterruptible `D` state, inflating load average and blocking shutdowns.",
            "`pkill -f pattern` can accidentally terminate your own SSH command or wrapper script matching `pattern`."
          ],
          useCases: [
            "Reloading `nginx` / `sshd` configs safely with `kill -HUP` (or `systemctl reload`).",
            "Diagnosing high load average with low CPU% by filtering `D`-state I/O waiters.",
            "Clearing zombie buildup by inspecting `PPID` and fixing/restarting the parent process."
          ]
        },
        examPoints: [
          "**Signal numbers**: `SIGHUP=1`, `SIGINT=2` (`Ctrl+C`), `SIGKILL=9` (uncatchable), `SIGTERM=15` (default for `kill`, catchable).",
          "**Zombie (`Z`) trap**: Already dead — **`kill -9 <zombie_pid>` does nothing!** Signal or restart its **parent (`PPID`)**.",
          "**`D` state trap**: Uninterruptible sleep (disk/NFS I/O) ignores even **`SIGKILL (9)`** until I/O completes or fails.",
          "**Orphan vs Zombie**: Orphan = running child whose parent died → automatically adopted by **PID 1 (`systemd`)**.",
          "**`nice` range**: **`-20` (highest priority)** to **`+19` (lowest priority)**; default `0`; non-root can only *increase* nice value.",
          "Supporting topic note: Signal traps (`trap 'cleanup' SIGTERM SIGINT`) and `$!`/`$$`/`$?` are core to official Shell Programming."
        ],
        quickRevision: [
          {
            id: "lnx-proc-q1",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Zombie Processes",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You see `5120 4800 Z [report] <defunct>` in `ps -ef` and run `kill -9 5120`, but the entry persists. Why, and what fixes it?",
            options: [
              "Wait 60 seconds; `SIGKILL` runs asynchronously on zombies",
              "A zombie is already dead awaiting parent `wait()`; you must make parent PID `4800` reap it (or terminate/restart `4800` so PID 1 reaps it)",
              "Run `kill -15 5120` because `SIGTERM` overrides `SIGKILL` on zombies",
              "Reboot is mathematically impossible to avoid even if `4800` exits"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Zombies never execute again, so they never receive or process signals.",
              "Correct. Process `5120` has already exited; only its PID table slot remains until parent `4800` calls `wait()` or dies (passing `5120` to PID 1 `systemd` to reap).",
              "Incorrect. No signal—neither `15` nor `9`—can kill an already-dead zombie process.",
              "Incorrect. Reaping occurs cleanly once the parent exits or calls `wait()`; no reboot is needed."
            ],
            answer: "A zombie is already dead awaiting parent `wait()`; you must make parent PID `4800` reap it (or terminate/restart `4800` so PID 1 reaps it)",
            explanation: "Key exam rule: `kill -9` does NOT remove a `Z` process; fix/restart the **parent (`PPID`)**."
          },
          {
            id: "lnx-proc-q2",
            type: "Technical",
            difficulty: "Beginner",
            subtopic: "POSIX Signal Numbers",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which pairing of signal name, numeric ID, and default behavior is 100% correct?",
            options: [
              "`SIGHUP (9)` — uncatchable forced termination",
              "`SIGTERM (15)` — default signal sent by `kill`; catchable graceful termination",
              "`SIGKILL (15)` — catchable reload signal",
              "`SIGINT (1)` — resume stopped process"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `SIGHUP` is `1` (hangup / daemon config reload); `9` is `SIGKILL`.",
              "Correct. Bare `kill <pid>` sends `SIGTERM (15)`, allowing the process to trap it, flush state, and exit cleanly.",
              "Incorrect. `SIGKILL` is `9` and is strictly uncatchable.",
              "Incorrect. `SIGINT` is `2` (`Ctrl+C`), while resuming a stopped process is `SIGCONT` (`18` on x86_64)."
            ],
            answer: "`SIGTERM (15)` — default signal sent by `kill`; catchable graceful termination",
            explanation: "Memorize the Big Four: `SIGHUP=1`, `SIGINT=2`, `SIGKILL=9`, `SIGTERM=15`."
          },
          {
            id: "lnx-proc-q3",
            type: "Scenario",
            difficulty: "Advanced",
            subtopic: "Process States & Load Average",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A 4-core database server reports a 1-minute **load average of 18.5**, yet `top` shows only **6% CPU usage** and `92% wa` (I/O wait). Many workers show state `D`. Which diagnosis is correct?",
            options: [
              "CPU cores are overheated and throttled to 0 MHz",
              "Processes are stuck in **uninterruptible sleep (`D`)** waiting on slow/stalled disk or NFS I/O — Linux counts `D` tasks in load average, and even `kill -9` will wait for I/O to unblock",
              "18 zombie processes are consuming 100% of CPU registers",
              "A user ran `nice -n 19` on `systemd`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Low CPU% with 92% `wa` (iowait) points directly to storage/NFS latency, not CPU saturation.",
              "Correct. On Linux (unlike some Unixes), load average = runnable (`R`) + uninterruptible (`D`) tasks. `D` tasks wait in kernel I/O and cannot be killed immediately by `SIGKILL`.",
              "Incorrect. Zombies (`Z`) consume zero CPU and are not counted as runnable/D load.",
              "Incorrect. `nice` adjusts CPU scheduling priority, not `iowait`."
            ],
            answer: "Processes are stuck in **uninterruptible sleep (`D`)** waiting on slow/stalled disk or NFS I/O — Linux counts `D` tasks in load average, and even `kill -9` will wait for I/O to unblock",
            explanation: "High load + low `%us/%sy` + high `%wa` = I/O bottleneck (`iostat -xz 1`, check NFS mounts / dying disks)."
          },
          {
            id: "lnx-proc-q4",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "`nice` / `renice` Priority",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A regular non-root user launches a job with `nice -n 5 ./job.sh`. Which command will SUCCEED for that same non-root user?",
            options: [
              "`renice -n -5 -p <PID>`",
              "`renice -n 0 -p <PID>`",
              "`renice -n 12 -p <PID>`",
              "`renice -n -20 -p <PID>`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Negative nice values require `root` (`CAP_SYS_NICE`).",
              "Incorrect. Even lowering from `5` back down to `0` increases priority and is forbidden for non-root.",
              "Correct. Non-root users can only **increase** nice value (make a process *lower* priority, up to `+19`). Moving `5 → 12` succeeds.",
              "Incorrect. `-20` is the highest priority on Linux and strictly requires `root`."
            ],
            answer: "`renice -n 12 -p <PID>`",
            explanation: "Remember: `-20` = highest priority, `+19` = lowest priority; unprivileged users can only be *nicer* (increase the number)."
          },
          {
            id: "lnx-proc-q5",
            type: "Comparison",
            difficulty: "Beginner",
            subtopic: "Orphan vs Zombie",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does an **orphan** process differ from a **zombie** process?",
            options: [
              "An orphan is dead waiting for `wait()`; a zombie is still running with no parent",
              "An orphan is still running after its parent exited (and gets adopted by PID 1); a zombie has already exited but its parent has not reaped its exit status",
              "Orphans cannot be killed with `SIGKILL`; zombies run at priority `-20`",
              "Both terms are exact synonyms in Linux"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Reversed definitions.",
              "Correct. Orphans remain alive and are reparented to PID 1 (`systemd`/subreaper), which reaps them on exit. Zombies are already dead, waiting on `wait()` from a living parent.",
              "Incorrect. Live orphans respond to `SIGKILL` normally; zombies have zero execution/priority.",
              "Incorrect. They represent opposite parent/child termination orders."
            ],
            answer: "An orphan is still running after its parent exited (and gets adopted by PID 1); a zombie has already exited but its parent has not reaped its exit status",
            explanation: "Think: **Orphan = living kid, dead parent**. **Zombie = dead kid, oblivious living parent**."
          }
        ]
      }
    ]
  },

  // TOPIC 8: Memory Management
  {
    id: "lnx-t-memory",
    title: "8. Memory Management",
    moduleId: "lnx-mod-sys",
    moduleTitle: "Module 2 · Processes, Memory & Packages",
    summary:
      "Virtual vs physical RAM (VSZ vs RSS), page cache and buffers, swap, the classic `free -h` `'available'` vs `'free'` trap, `vmstat`, `pmap`, the Linux OOM killer & `oom_score`, and tuning `vm.swappiness`.",
    concepts: [
      {
        id: "lnx-memory",
        title: "Virtual vs Physical RAM, Page Cache, `free -h`, OOM Killer & Swap",
        difficulty: "Intermediate",
        estimatedReadMins: 9,
        subtopic: "Memory, Cache & OOM",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Memory Management", "free -h", "OOM Killer"],
        definition:
          "Linux presents every process with its own private **virtual address space** (`VSZ`), backed on demand by **physical RAM frames** (`RSS`), kernel **page cache / buffers**, and optional disk **swap**. Because unused RAM is wasted RAM, Linux aggressively fills idle RAM with reclaimable disk caches — making **`available`** (not `free`!) the true measure of usable memory.",
        whyItExists:
          "Without virtual memory, one process could read/overwrite another's memory and physical RAM fragmentation would halt allocations. Without **page cache**, every repeated read of config files, binaries, or database pages would hit slow disk. Without **swap** and the **OOM killer**, a memory leak would deadlock the entire kernel instead of sacrificing one offending process.",
        howItWorks:
          "### 1. Virtual Memory (`VSZ`) vs Physical Resident Set (`RSS`)\n- **VSZ (Virtual Size)**: Total virtual address space reserved (shared libraries, `mmap()` files, uncommitted `malloc` regions). A Java/Go process may reserve 10 GB `VSZ` while using only 400 MB physical RAM — **do NOT panic at large VSZ!**\n- **RSS (Resident Set Size)**: Actual physical RAM pages currently mapped into the process (includes shared libraries, so summing RSS across all processes slightly double-counts shared `.so` pages; `PSS` splits shared pages proportionally).\n\n### 2. Page Cache, Buffers & The `free -h` Trap\n- **Page Cache**: Copies of recently read/written file contents cached in RAM (speeds up reads massively).\n- **Buffers**: Kernel metadata/raw block-device buffers (e.g., ext4 superblocks, inode blocks).\n- **`free` vs `available` (THE #1 LINUX EXAM TRAP!)**:\n  - `free` = completely untouched zero-use RAM frames.\n  - `available` = estimate of RAM ready for **new applications WITHOUT swapping** = roughly `free` + **reclaimable** page cache + reclaimable slab (`SReclaimable`), minus kernel low-watermarks and non-reclaimable `shared` (`tmpfs`/shmem) pages!\n  - Example (`procps-ng` 3.3.x): `total=16Gi`, `used=3.2Gi`, `free=1.0Gi`, `shared=0.4Gi`, `buff/cache=11.8Gi`, `available=12.0Gi`. *(Note: `used + free + buff/cache = 16.0Gi`, and `available` is `12.0Gi` — slightly below `free + buff/cache = 12.8Gi` due to `shared` tmpfs + safety watermark!)*\n\n### 3. Swap, `vm.swappiness` & Thrashing\n- **Swap** (partition or swapfile): Disk overflow holding rarely used anonymous pages (heap/stack) so RAM stays free for hot data.\n- **`vm.swappiness` (0–200 on modern 5.8+ kernels; classic 0–100, default `60`)**: Controls how aggressively Linux swaps out anonymous memory vs dropping page cache. Databases (`PostgreSQL`, `Redis`, `Elastic`) often lower `vm.swappiness` to `1` or `10` to avoid latency spikes. (Setting `0` tells the kernel to avoid swapping until OOM pressure, though it does not fully disable swap.)\n\n### 4. Inspection Tools: `vmstat` & `pmap`\n- **`vmstat 1`**: Tracks `r` (runnable), `b` (D-state), `swpd`/`free`/`buff`/`cache`, and **`si` / `so`** (**swap-in / swap-out KB/s**!). Sustained non-zero `si`/`so` = **swap thrashing** (severe slowdown!).\n- **`pmap -x <pid>`**: Displays exact per-region virtual (`Kbytes`), resident (`RSS`), and dirty private memory mappings for a single process — essential for hunting memory leaks.\n\n### 5. OOM (Out-Of-Memory) Killer & `oom_score`\nBecause Linux defaults to **memory overcommit** (`malloc()` succeeds before physical pages are faulted in), processes can collectively exhaust RAM + swap. When the kernel cannot reclaim pages, it invokes the **OOM killer**, which scores processes via **`/proc/<pid>/oom_score`** (0–1000+, roughly proportional to `% RAM used` + **`oom_score_adj`** from `-1000` [never kill, e.g., `sshd`] to `+1000` [kill first!]) and fires an uncatchable **`SIGKILL (9)`** (exit code `137`!).\n\n### 6. Common Failures & Troubleshooting\n- **\"Linux ate my RAM!\" false alarm**: Monitoring alerts firing on `free < 10%` instead of `available < 10%`.\n- **Silent container/app crash with exit code `137`**: Almost always OOM-killed (`128 + 9`). Confirm immediately with `dmesg -T | grep -i \"killed process\"` or `journalctl -k | grep -i oom`.\n- **Manual cache drop (`echo 3 > /proc/sys/vm/drop_caches`)**: Safe only for benchmarking — clears page cache temporarily and actually *hurts* production performance because the cache must warm up again from disk.",
        keyDetails: [
          "**`free -h` Golden Rule**: Judge real memory headroom by **`available`**, NEVER by `free`. Linux intentionally keeps `free` small by caching files in RAM and reclaims page cache instantaneously when apps need memory.",
          "**`VSZ` vs `RSS`**: `VSZ` = reserved virtual address space (includes unallocated/shared regions); `RSS` = physical RAM resident right now. Memory leaks show climbing `RSS`/`Dirty`.",
          "**`vmstat` Thrashing Signal**: High sustained **`si` (swap-in)** and **`so` (swap-out)** values indicate active swap thrashing — disk is orders of magnitude slower than RAM.",
          "**OOM Exit Code `137`**: OOM killer sends `SIGKILL (9)` → shell/Docker reports exit status **`128 + 9 = 137`**; verify in `dmesg -T` / `journalctl -k`.",
          "**`oom_score_adj` Range**: **`-1000`** disables OOM killing for critical daemons (like `sshd`); **`+1000`** marks a process as first sacrifice.",
          "**`vm.swappiness`**: Default **`60`**; lowering to `1–10` favors keeping database anonymous pages in RAM instead of swapping them out.",
          "**Memory Overcommit**: `malloc()` reserves virtual pages immediately; physical RAM frames are assigned lazily on first write (**demand paging**)."
        ],
        workedExample: {
          title: "Diagnosing a '94% RAM Used' False Alarm & an OOM-Killed Java Worker",
          scenario:
            "An alert fires because `free -h` reports `total 16Gi, used 3.2Gi, free 1.0Gi, shared 0.4Gi, buff/cache 11.8Gi, available 12.0Gi`. Meanwhile on another node, a JVM exits suddenly with status `137`.",
          expectedOutcome:
            "On node 1, **do NOT reboot or add RAM**: `12.0Gi / 16Gi = 75%` of RAM is actually **available** — the kernel is productively caching disk reads in the `11.8Gi` `buff/cache`. On node 2, exit status `137` = `128 + SIGKILL(9)`; `dmesg -T | grep -i oom` confirms the kernel OOM killer terminated the highest-`oom_score` Java process."
        },
        visual: {
          title: "16 GiB Linux Physical RAM Breakdown (`free -h` View)",
          caption: "Linux fills idle RAM with reclaimable page cache; `available` captures BOTH `free` AND reclaimable cache/slab minus watermarks/shared.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "0–3.2G", value: "Used (Anon/Kern)", address: "20%", highlight: "warn" },
              { index: "3.2–3.6G", value: "Shared (tmpfs)", address: "2.5%", highlight: "dim" },
              { index: "3.6–15.0G", value: "Reclaimable Cache/Slab", address: "71.25%", highlight: "accent" },
              { index: "15.0–16.0G", value: "Free (Unused)", address: "6.25%", highlight: "success" }
            ],
            pointers: [
              { label: "Monitoring trap: only 1G 'free'!", cellIndex: 3, color: "warn" },
              { label: "Actively used: 3.2G", cellIndex: 0, color: "accent" }
            ],
            bracket: { from: 2, to: 3, label: "~12.0 GiB 'available' for new apps (after ~0.4G watermark reserve)" }
          },
          components: [
            { label: "Used (3.2 GiB)", desc: "Anonymous heap/stack pages of running processes plus non-reclaimable kernel structures." },
            { label: "Shared (0.4 GiB)", desc: "`tmpfs` / POSIX shared memory; generally NOT freely droppable like clean file-backed page cache." },
            { label: "Page Cache & Buffers (11.8 GiB total)", desc: "Clean file cache and slab (`SReclaimable`) dropped almost instantaneously if a new process asks for RAM." },
            { label: "Free (1.0 GiB)", desc: "Completely unused RAM — intentionally small on healthy busy Linux servers." }
          ],
          walkthroughSteps: [
            "Ignore the scary-looking `1.0 GiB free` column — Linux leaves RAM empty only when nothing has been read from disk yet.",
            "Combine `free` (`1.0 GiB`) + reclaimable cache/slab minus `shared`/dirty/watermark reserve → **`12.0 GiB available`**.",
            "Only if `available` drops near zero AND `vmstat` shows sustained `si`/`so` swapping is the server truly under memory pressure."
          ]
        },
        comparisonTable: {
          title: "Linux Memory Metrics & Diagnostic Commands Reference",
          headers: ["Metric / Tool", "What It Measures", "Healthy Pattern", "Warning / Failure Sign"],
          rows: [
            ["`free -h` → `free`", "Completely unused RAM", "Often small (5–15%)", "NOT a reliable alert metric by itself!"],
            ["`free -h` → `available`", "RAM ready for new apps w/o swap", "Comfortably > 15–20%", "Approaching 0 → imminent swap/OOM"],
            ["`VSZ` vs `RSS`", "Virtual reserved vs physical RAM", "VSZ >> RSS is normal", "Continuously climbing `RSS` = leak"],
            ["`vmstat 1` → `si` / `so`", "Swap-in / swap-out KB/sec", "`0` / `0` (rare spikes OK)", "Sustained > 0 → **swap thrashing**"],
            ["`pmap -x <pid>`", "Per-mapping RAM/dirty breakdown", "Bounded `[anon]` heap", "Multi-GB growing `[anon]` block"],
            ["`/proc/<pid>/oom_score`", "OOM sacrifice priority", "Low for `sshd`/`systemd`", "Near 1000 → first target for `SIGKILL(9)`"]
          ]
        },
        examples: [
          {
            title: "Reading `free -h`, `vmstat`, & `/proc/meminfo` Accurately",
            description: "Compare `free` vs `available`, check swap-in/out rates, and read the kernel's `vm.swappiness` parameter.",
            language: "bash",
            code: `# Human-readable RAM and swap summary
free -h

# Sample CPU/memory/swap activity every 1 second for 3 intervals
vmstat 1 3

# Inspect current swappiness and top /proc/meminfo fields
sysctl vm.swappiness
grep -E "^(MemTotal|MemFree|MemAvailable|Buffers|Cached|SwapTotal):" /proc/meminfo`,
            output: `               total        used        free      shared  buff/cache   available
Mem:            16Gi       3.2Gi       1.0Gi       400Mi        11Gi        12Gi
Swap:          4.0Gi          0B       4.0Gi
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 1048576 286720 12058624 0    0    12    48  812 1420 14  3 83  0  0
 2  0      0 1047900 286720 12059100 0    0     0    24  790 1395 16  2 82  0  0
 1  0      0 1048120 286720 12059100 0    0     0     0  750 1320 11  2 87  0  0
vm.swappiness = 60
MemTotal:       16777216 kB
MemFree:         1048576 kB
MemAvailable:   12582912 kB
Buffers:          286720 kB
Cached:         11534336 kB
SwapTotal:       4194304 kB`
          },
          {
            title: "Inspecting Per-Process `pmap` & Diagnosing OOM Events",
            description: "Check virtual vs resident allocations of a process, rank highest OOM-score candidates, and inspect kernel OOM logs.",
            language: "bash",
            code: `# Detailed memory map tail (total VSZ, RSS, Dirty in KB) for current shell
pmap -x $$ | tail -n 5

# List top 4 processes most likely to be killed first by OOM killer
for p in /proc/[0-9]*/oom_score; do
  pid=$(echo "$p" | cut -d/ -f3)
  echo "$(cat "$p") $pid $(cat /proc/"$pid"/comm 2>/dev/null)"
done 2>/dev/null | sort -rn | head -n 4

# Search kernel ring buffer for historical OOM kills
sudo dmesg -T | grep -iE "out of memory|killed process" | tail -n 3`,
            output: `00007ffc421e0000     132      28      28 rw---   [ stack ]
00007ffc422a0000      16       8       0 r-x--   [ anon ]
---------------- ------- ------- -------
total kB           11840    5164    1820
820 2314 java
112 1420 nginx
42 982 postgres
0 1 systemd
[Thu Dec 26 03:14:22 2026] Out of memory: Killed process 4412 (java) total-vm:14820120kB, anon-rss:13910400kB, file-rss:0kB`
          }
        ],
        prosCons: {
          advantages: [
            "Automatic page caching dramatically accelerates repeated reads/builds without manual RAM-disk setup.",
            "Demand paging + overcommit maximize server density by allocating physical frames only when actually written.",
            "`oom_score_adj` lets admins shield essential services (`sshd`, `systemd`) from OOM termination."
          ],
          disadvantages: [
            "Unbounded overcommit can trigger sudden `SIGKILL (9)` OOM kills during peak traffic bursts.",
            "Excessive swap activity causes severe latency collapse (thrashing) on HDD or cloud burst-IOPS volumes.",
            "Misreading `free` instead of `available` triggers false paging alerts and wasted cloud RAM upgrades."
          ],
          useCases: [
            "Right-sizing cloud EC2/VM instances using `available` RAM and `vmstat` `si`/`so` baselines.",
            "Tuning `vm.swappiness=1` or `10` for latency-sensitive database servers.",
            "Post-mortem root-cause analysis when a container/service vanishes with exit code `137`."
          ]
        },
        examPoints: [
          "**`free -h` exam trap**: Always use **`available`**, NOT `free`, to check usable memory — Linux intentionally uses spare RAM for reclaimable **page cache & buffers**.",
          "**`VSZ` vs `RSS`**: `VSZ` = virtual address space reserved; `RSS` = physical RAM resident right now.",
          "**Swap thrashing indicator**: Sustained non-zero **`si` / `so`** (swap-in / swap-out) in `vmstat`.",
          "**OOM killer**: Triggered when RAM + swap are exhausted; kills the highest-**`oom_score`** process using **`SIGKILL (9)`** (exit code **`137`**).",
          "**`oom_score_adj`**: `-1000` makes a process virtually immune to OOM killing; `+1000` targets it first.",
          "**`vm.swappiness`**: Classic scale `0–100` (default **`60`**; extended to `0–200` on Linux 5.8+) — lower values reduce swapping pressure for databases."
        ],
        quickRevision: [
          {
            id: "lnx-mem-q1",
            type: "Scenario",
            difficulty: "Beginner",
            subtopic: "`free -h` Trap",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You run `free -h` on a 32 GiB Linux web server and see: `used: 5Gi, free: 1Gi, shared: 0.5Gi, buff/cache: 26Gi, available: 26Gi`. What should you do?",
            options: [
              "Immediately upgrade the server to 64 GiB RAM — only 3% memory is left",
              "Run `echo 3 > /proc/sys/vm/drop_caches` hourly via cron to prevent crashes",
              "Take no emergency action — Linux is using spare RAM productively for reclaimable page cache, leaving ~26 GiB (`81%`) actually available",
              "Disable virtual memory using `swapoff -a`"
            ],
            correctOptionIndex: 2,
            optionExplanations: [
              "Incorrect. Looking only at `free: 1Gi` is the classic Linux monitoring fallacy; `available` is 26 GiB!",
              "Incorrect. Periodically dropping page cache destroys read performance and forces constant disk re-reads.",
              "Correct. Unused RAM is wasted RAM — Linux caches disk pages in `buff/cache` and drops them instantaneously when applications request memory.",
              "Incorrect. Disabling swap removes safety buffer without solving any nonexistent RAM shortage."
            ],
            answer: "Take no emergency action — Linux is using spare RAM productively for reclaimable page cache, leaving ~26 GiB (`81%`) actually available",
            explanation: "Always monitor **`available`**, never raw **`free`**!"
          },
          {
            id: "lnx-mem-q2",
            type: "Numerical",
            difficulty: "Intermediate",
            subtopic: "OOM Killer & Exit Status",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "A Python analytics worker crashes abruptly in a container and reports **exit code `137`**. Which kernel mechanism most likely caused this?",
            options: [
              "Graceful `SIGTERM (15)` shutdown requested by `systemd`",
              "Kernel OOM Killer sending `SIGKILL (9)` (`128 + 9 = 137`) because memory limit was exhausted",
              "`SIGINT (2)` sent from terminal `Ctrl+C`",
              "Unhandled Python `SyntaxError` during startup"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `SIGTERM (15)` produces exit code `128 + 15 = 143`, not `137`.",
              "Correct. Shell exit code `128 + N` denotes termination by signal `N`; `137 - 128 = 9` (`SIGKILL`), the exact signal emitted by the Linux OOM killer (confirm via `dmesg -T`).",
              "Incorrect. `SIGINT (2)` produces exit code `130`.",
              "Incorrect. Python syntax errors return exit code `1`."
            ],
            answer: "Kernel OOM Killer sending `SIGKILL (9)` (`128 + 9 = 137`) because memory limit was exhausted",
            explanation: "Memorize the quick exit-code math: **`137 = SIGKILL(9)`** (OOM / force kill), **`143 = SIGTERM(15)`**, **`130 = SIGINT(2)`**."
          },
          {
            id: "lnx-mem-q3",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "VSZ vs RSS",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which statement accurately differentiates `VSZ` and `RSS` in `ps aux` output?",
            options: [
              "`VSZ` is physical RAM used; `RSS` is swap space reserved",
              "`VSZ` is total reserved virtual address space (including uncommitted pages/mapped files); `RSS` is actual physical RAM currently mapped",
              "`VSZ` is always smaller than `RSS`",
              "`RSS` counts only kernel Slab memory"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Exact definitions are swapped/wrong.",
              "Correct. Virtual size (`VSZ`) includes mapped libs, guard pages, and lazy allocations; Resident Set Size (`RSS`) is the real physical RAM frames held by the process.",
              "Incorrect. `VSZ` is normally equal to or *much larger* than `RSS` (unless swapped/shared oddities).",
              "Incorrect. `RSS` measures a user process's resident pages (anonymous + mapped file/shared pages)."
            ],
            answer: "`VSZ` is total reserved virtual address space (including uncommitted pages/mapped files); `RSS` is actual physical RAM currently mapped",
            explanation: "Track `RSS` (or `PSS` for shared libs) — not `VSZ` — when diagnosing application memory leaks."
          },
          {
            id: "lnx-mem-q4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "`vmstat` & Swap Thrashing",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "While running `vmstat 1`, which pair of columns jumping to large sustained values proves the server is actively **swap thrashing**?",
            options: [
              "`in` and `cs`",
              "`si` and `so`",
              "`bi` and `bo` only",
              "`us` and `id`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `in` = interrupts/sec and `cs` = context switches/sec.",
              "Correct. `si` (memory swapped **in** from disk) and `so` (memory swapped **out** to disk) being continuously non-zero proves active page thrashing between RAM and swap.",
              "Incorrect. `bi`/`bo` reflect *all* block I/O (including normal database reads/writes), not specifically swap.",
              "Incorrect. `us` = user CPU%, `id` = idle CPU%."
            ],
            answer: "`si` and `so`",
            explanation: "Sustained `si`/`so` in `vmstat` indicates the working set exceeds physical RAM — either reduce RSS or add RAM."
          },
          {
            id: "lnx-mem-q5",
            type: "Technical",
            difficulty: "Advanced",
            subtopic: "OOM Protection & Swappiness",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which `/proc/<pid>/oom_score_adj` value shields a critical `sshd` daemon from the Linux OOM killer, and what is the default `vm.swappiness` on typical Linux distributions?",
            options: [
              "`oom_score_adj = +1000`, `vm.swappiness = 10`",
              "`oom_score_adj = -1000`, `vm.swappiness = 60`",
              "`oom_score_adj = 0`, `vm.swappiness = 100`",
              "`oom_score_adj = -100`, `vm.swappiness = 0`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `+1000` makes `sshd` the **very first** process killed by OOM!",
              "Correct. `-1000` effectively disables OOM killing for that PID (lowest possible score), and the Linux kernel default `vm.swappiness` is `60`.",
              "Incorrect. `0` leaves default proportional scoring intact, and `100` is not the default swappiness.",
              "Incorrect. `-100` only reduces the score slightly rather than guaranteeing immunity."
            ],
            answer: "`oom_score_adj = -1000`, `vm.swappiness = 60`",
            explanation: "Note: child processes inherit `oom_score_adj`, so shield `sshd` thoughtfully (don't blindly pass `-1000` to runaway apps)."
          }
        ]
      }
    ]
  },

  // TOPIC 9: Package Management
  {
    id: "lnx-t-packages",
    title: "9. Package Management",
    moduleId: "lnx-mod-sys",
    moduleTitle: "Module 2 · Processes, Memory & Packages",
    summary:
      "Debian (`dpkg` + `apt`) vs RHEL (`rpm` + `dnf`/`yum`) ecosystems, software repositories, automatic dependency resolution, package lockfiles, GPG cryptographic verification, and the classic `apt update` vs `apt upgrade` vs `full-upgrade`/`dist-upgrade` trap.",
    concepts: [
      {
        id: "lnx-packages",
        title: "Package Management: `dpkg`/`apt` vs `rpm`/`dnf`, GPG & Upgrades",
        difficulty: "Beginner",
        estimatedReadMins: 8,
        subtopic: "Packages & Repositories",
        phaseAlignment: "Supporting",
        syllabusTags: ["Linux", "Package Management", "apt vs dnf", "GPG"],
        definition:
          "A **package manager** installs, upgrades, verifies, configures, and removes compiled software bundles (`.deb` on Debian/Ubuntu, `.rpm` on RHEL/Fedora/Rocky). Every major Linux family uses a **two-tier design**: a **low-level tool** (`dpkg` / `rpm`) that unpacks local files and tracks the installed DB, plus a **high-level tool** (`apt` / `dnf`) that talks to remote repositories, verifies **GPG signatures**, and automatically resolves **dependency graphs**.",
        whyItExists:
          "Manually compiling software (`./configure && make && make install`) skips security patches, invites *\"dependency hell\"* (conflicting shared library versions), and leaves orphaned files on uninstall. Package managers give atomic, signed, reproducible installs and one-command security patching across thousands of servers.",
        howItWorks:
          "### 1. Debian/Ubuntu vs RHEL/Fedora/Rocky Ecosystems\n- **Debian / Ubuntu (`.deb`)**:\n  - Low-level: **`dpkg`** (`dpkg -i pkg.deb`, `dpkg -l`, `dpkg -L pkg`, `dpkg -S /path/file`). Does **NOT** fetch dependencies from the internet!\n  - High-level: **`apt`** / **`apt-get`** — reads repo configs in `/etc/apt/sources.list` and `/etc/apt/sources.list.d/*.list|.sources`, resolves deps, pulls `.deb` files, and invokes `dpkg` underneath.\n- **RHEL / CentOS / Rocky / Alma / Fedora (`.rpm`)**:\n  - Low-level: **`rpm`** (`rpm -ivh pkg.rpm`, `rpm -qa`, `rpm -ql pkg`, `rpm -qf /path/file`). Does **NOT** auto-download dependencies!\n  - High-level: **`dnf`** (modern replacement for **`yum`**) — reads `/etc/yum.repos.d/*.repo`, solves deps using libsolv, verifies GPG, and invokes `rpm`.\n\n### 2. `apt update` vs `apt upgrade` vs `apt full-upgrade` (`dist-upgrade`) — Classic Trap!\n1. **`sudo apt update`**: Downloads fresh **package index metadata** (`InRelease`, `Packages.gz`) into `/var/lib/apt/lists/`. **Installs or upgrades ZERO packages!**\n2. **`sudo apt upgrade`**: Upgrades installed packages to the newest versions **without removing** existing packages (may install brand-new deps with `apt`, though `apt-get upgrade` strictly refuses even new deps).\n3. **`sudo apt full-upgrade`** (equivalent to **`apt-get dist-upgrade`**): Intelligently handles major dependency changes — **allowed to remove conflicting/obsolete packages** when required (e.g., kernel ABI transitions or release upgrades).\n- **Bonus**: `apt remove pkg` keeps `/etc` config files; **`apt purge pkg`** deletes config files too; **`apt autoremove`** cleans orphaned auto-installed libraries.\n\n### 3. Security Verification (GPG) & Lockfiles\n- **GPG Cryptographic Verification**: Repositories sign their metadata (`InRelease` / `repomd.xml.asc`) with the vendor's private GPG key. Clients verify signatures against pinned trusted keyrings (`/usr/share/keyrings/` via `signed-by=` on Debian/Ubuntu, or `gpgkey=` + `gpgcheck=1` on RHEL/Fedora) and check **SHA-256 hashes** of every downloaded `.deb`/`.rpm` before unpacking — stopping MITM and tampered-mirror attacks!\n- **Lockfiles (Preventing DB Corruption)**: Only one package transaction may mutate the DB at once. Debian uses `/var/lib/dpkg/lock-frontend`, `/var/lib/dpkg/lock`, `/var/lib/apt/lists/lock`; RHEL uses `/var/lib/rpm/.rpm.lock` or `/var/cache/dnf/`. Never blindly `rm` a lockfile while `unattended-upgrades` is actively writing — check `ps aux` / `lsof` first!\n\n### 4. Common Failures & Troubleshooting\n- **`Could not get lock /var/lib/dpkg/lock-frontend`**: Usually background `unattended-upgrades` is running — wait for it to finish rather than killing mid-unpack!\n- **`dpkg was interrupted, you must manually run 'sudo dpkg --configure -a'`**: Power/SSH dropped during install — run `sudo dpkg --configure -a` followed by `sudo apt -f install` (fixes broken deps after `dpkg -i`).\n- **`NO_PUBKEY` / `GPG error: signatures couldn't be verified`**: Expired or missing repo signing key — re-import official keyring into `/usr/share/keyrings/` (never permanently bypass with `--allow-unauthenticated`!).\n- **`Unable to locate package`**: Forgot to run `sudo apt update` first, typo in name, or missing repository (`universe`/EPEL).",
        keyDetails: [
          "**Two-Tier Design**: Low-level (`dpkg` / `rpm`) installs local files & queries DB *without* resolving remote deps; high-level (`apt` / `dnf`) downloads repos, solves deps, verifies GPG, and calls `dpkg`/`rpm`.",
          "**`apt update` Installs NOTHING**: It only refreshes the local package index catalog. Always run `apt update && apt upgrade` together.",
          "**`upgrade` vs `full-upgrade` / `dist-upgrade`**: `upgrade` refuses to remove conflicting packages; `full-upgrade`/`dist-upgrade` removes obsolete/conflicting packages to satisfy changed dependencies.",
          "**`remove` vs `purge`**: `apt remove` leaves `/etc/` config files behind; `apt purge` removes configs too. `apt autoremove` clears unneeded transitive dependencies.",
          "**Lockfile Rule**: `Could not get lock /var/lib/dpkg/lock-frontend` means another `apt`/`dpkg` (often `unattended-upgrades`) holds a lock — inspect `fuser`/`ps` before ever touching lockfiles!",
          "**GPG + SHA-256 Chain of Trust**: Repo metadata is GPG-signed; individual `.deb`/`.rpm` hashes are checked inside that signed metadata (`gpgcheck=1` on RHEL; `signed-by=` on Debian/Ubuntu)."
        ],
        workedExample: {
          title: "Installing a Third-Party `.deb` With Unmet Dependencies",
          scenario:
            "An admin runs `sudo dpkg -i custom-agent_2.4_amd64.deb`, which fails with `dependency problems: custom-agent depends on libjq1; however: Package libjq1 is not installed.`",
          expectedOutcome:
            "`dpkg` leaves `custom-agent` unpacked in a *half-configured* state because `dpkg` cannot fetch `libjq1` from repos. Running **`sudo apt -f install`** (or next time installing directly via **`sudo apt install ./custom-agent_2.4_amd64.deb`**) resolves and downloads `libjq1`, verifies its GPG/SHA-256 chain, and finishes configuring `custom-agent` cleanly."
        },
        visual: {
          title: "High-Level Package Transaction Pipeline (`apt` / `dnf`)",
          caption: "High-level package managers authenticate metadata, solve dependencies, acquire locks, and delegate unpacking to `dpkg`/`rpm`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              {
                id: "repo",
                title: "Remote Repository",
                subtitle: "HTTPS Mirror",
                items: ["InRelease / repomd.xml", "SHA-256 + .deb / .rpm"],
                tone: "neutral"
              },
              {
                id: "gpg",
                title: "GPG & Hash Check",
                subtitle: "Trust Verification",
                items: ["Verify vendor signature", "Match package SHA-256"],
                tone: "warn"
              },
              {
                id: "solver",
                title: "Dependency Solver",
                subtitle: "apt / dnf (libsolv)",
                items: ["Builds install/upgrade graph", "Acquires lockfile"],
                tone: "accent"
              },
              {
                id: "low",
                title: "Low-Level Unpack",
                subtitle: "dpkg / rpm",
                items: ["Extracts files & configs", "Updates DB & triggers"],
                tone: "success"
              }
            ],
            links: [
              { from: "repo", to: "gpg", label: "Fetch index" },
              { from: "gpg", to: "solver", label: "Trusted graph" },
              { from: "solver", to: "low", label: "Install order" }
            ]
          },
          components: [
            { label: "Remote Repository", desc: "Hosts signed index metadata and compiled `.deb`/`.rpm` archives over HTTPS." },
            { label: "GPG & Hash Check", desc: "Blocks tampered mirrors and MITM attacks by validating metadata signatures and SHA-256 digests." },
            { label: "Dependency Solver & Lockfile", desc: "Calculates required/conflicting library versions and locks the DB so concurrent runs cannot corrupt state." },
            { label: "Low-Level Engine (`dpkg`/`rpm`)", desc: "Extracts files onto disk, preserves `/etc` conffiles, runs post-install scripts, and updates installed DB." }
          ],
          walkthroughSteps: [
            "`apt update` / `dnf check-update` downloads repo metadata and verifies the GPG signature against local trusted keyrings.",
            "The high-level solver calculates every missing dependency and SHA-256-verifies each downloaded `.deb`/`.rpm`.",
            "After acquiring the lockfile, `dpkg` (or `rpm`) extracts files in order, updates the package DB, and releases the lock."
          ]
        },
        comparisonTable: {
          title: "Complete Debian/Ubuntu (`dpkg`/`apt`) vs RHEL/Fedora (`rpm`/`dnf`) Cheat Sheet",
          headers: ["Task", "Debian / Ubuntu (`.deb`)", "RHEL / Rocky / Fedora (`.rpm`)", "Notes"],
          rows: [
            ["Low-level install local file", "`dpkg -i pkg.deb`", "`rpm -ivh pkg.rpm`", "No auto-dependency download!"],
            ["High-level install w/ deps", "`apt install pkg` (or `./pkg.deb`)", "`dnf install pkg`", "Resolves & verifies via GPG"],
            ["Refresh repo metadata", "`apt update`", "`dnf makecache` / `check-update`", "Does NOT upgrade installed packages"],
            ["Upgrade installed pkgs", "`apt upgrade` / `full-upgrade`", "`dnf upgrade`", "`full-upgrade` = `dist-upgrade`"],
            ["Remove vs Purge configs", "`apt remove` / `apt purge`", "`dnf remove pkg`", "Purge deletes `/etc` config files"],
            ["Which pkg owns `/bin/ls`?", "`dpkg -S /usr/bin/ls`", "`rpm -qf /usr/bin/ls`", "Great for auditing mystery files"],
            ["List files inside a pkg", "`dpkg -L nginx`", "`rpm -ql nginx`", "Shows installed binaries/configs"],
            ["Repo configuration path", "`/etc/apt/sources.list(.d/)`", "`/etc/yum.repos.d/*.repo`", "Plain text repo URLs + key config"]
          ]
        },
        examples: [
          {
            title: "Debian/Ubuntu `apt` + `dpkg` Daily Workflow & Package Ownership",
            description: "Refresh indexes, inspect upgradable packages without modifying the system, and trace which package owns `/usr/bin/ls`.",
            language: "bash",
            code: `# 1. Refresh metadata ONLY (safe, installs nothing)
sudo apt update

# 2. Preview packages eligible for upgrade
apt list --upgradable 2>/dev/null | head -n 5

# 3. Query which installed package owns a specific file (dpkg low-level DB)
dpkg -S /usr/bin/ls

# 4. Recover if a previous install broke dependencies
sudo dpkg --configure -a && sudo apt -f install -y`,
            output: `Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease
Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]
Fetched 126 kB in 1s (115 kB/s)
Reading package lists... Done
3 packages can be upgraded. Run 'apt list --upgradable' to see them.
Listing...
coreutils: /usr/bin/ls
0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.`
          },
          {
            title: "RHEL/Rocky `dnf` + `rpm` Equivalent & Checking Lockfiles",
            description: "Verify package ownership, inspect GPG checks, and safely diagnose active `dpkg`/`apt` lock holders before taking action.",
            language: "bash",
            code: `# RHEL / Rocky / Fedora: query owner & verify GPG integrity of installed rpm
rpm -qf /usr/bin/ls
rpm -V coreutils   # Empty output = all files match original checksums/perms!
dnf check-update | head -n 5

# Debian/Ubuntu: check who currently holds the apt/dpkg lockfile (DO NOT rm blindly!)
sudo fuser -v /var/lib/dpkg/lock-frontend /var/lib/apt/lists/lock 2>&1 || echo "No lock held"`,
            output: `coreutils-9.4-6.el9.x86_64
nginx.x86_64      1.24.0-2.el9      appstream
No lock held`
          }
        ],
        prosCons: {
          advantages: [
            "Cryptographic GPG + SHA-256 verification protects against compromised mirrors and supply-chain tampering.",
            "Automatic dependency resolution prevents library conflicts and speeds up security patching.",
            "Database tracking (`dpkg -S` / `rpm -qf` / `rpm -V`) enables instant integrity checks and clean uninstalls."
          ],
          disadvantages: [
            "Single global lockfile serializes concurrent installs (can stall CI scripts when `unattended-upgrades` runs).",
            "Distro repositories sometimes freeze older software versions for stability (e.g., Debian Stable / RHEL).",
            "Mixing third-party PPAs or incompatible repos creates broken dependency graphs ('dependency hell')."
          ],
          useCases: [
            "Automated OS security patching via `unattended-upgrades` or `dnf-automatic`.",
            "Auditing tampered binaries on compromised hosts via `rpm -V` or `debsums`.",
            "Installing local `.deb`/`.rpm` bundles cleanly with `apt install ./file.deb` or `dnf install ./file.rpm`."
          ]
        },
        examPoints: [
          "**`dpkg` vs `apt` & `rpm` vs `dnf`**: Low-level tools (`dpkg`, `rpm`) unpack local packages WITHOUT downloading dependencies; high-level tools (`apt`, `dnf`/`yum`) contact repos, verify GPG, and resolve dependencies.",
          "**Classic `apt` trap**: `apt update` refreshes **index metadata only** (installs nothing!). `apt upgrade` upgrades without removing conflicts; `apt full-upgrade` (`apt-get dist-upgrade`) may add/remove packages to satisfy new dependencies.",
          "**`apt remove` vs `apt purge`**: `remove` keeps `/etc` config files; `purge` deletes config files too.",
          "**Ownership queries**: `dpkg -S /path` (Debian) ↔ `rpm -qf /path` (RHEL).",
          "**Lockfile safety**: Never blindly `rm /var/lib/dpkg/lock-frontend`; inspect running `unattended-upgrades`/`apt` processes first!",
          "**GPG chain**: Signed repo metadata (`InRelease` / `repomd.xml.asc`) authenticates SHA-256 hashes of every downloaded `.deb`/`.rpm`."
        ],
        quickRevision: [
          {
            id: "lnx-pkg-q1",
            type: "Conceptual",
            difficulty: "Beginner",
            subtopic: "apt update vs upgrade",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "An administrator runs `sudo apt update` on an Ubuntu server and immediately reboots, assuming OpenSSL is now patched. Why is OpenSSL STILL vulnerable?",
            options: [
              "`apt update` patches only kernel modules, not OpenSSL",
              "`apt update` only downloads fresh repository metadata indexes; it does NOT upgrade any installed packages",
              "`apt update` requires `dpkg -i` after every run to apply patches",
              "OpenSSL can only be updated using `rpm`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. `apt update` does not upgrade kernels or libraries.",
              "Correct. `apt update` refreshes local package lists under `/var/lib/apt/lists/`. You must follow it with `apt upgrade` (or `apt full-upgrade`) to actually install patched versions.",
              "Incorrect. `apt upgrade` handles downloading and calling `dpkg` automatically.",
              "Incorrect. Ubuntu uses `.deb` (`apt`/`dpkg`), not `.rpm`."
            ],
            answer: "`apt update` only downloads fresh repository metadata indexes; it does NOT upgrade any installed packages",
            explanation: "Always pair `sudo apt update && sudo apt upgrade` — refreshing the menu doesn't serve the meal!"
          },
          {
            id: "lnx-pkg-q2",
            type: "Comparison",
            difficulty: "Intermediate",
            subtopic: "upgrade vs full-upgrade / dist-upgrade",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "How does `apt full-upgrade` (or `apt-get dist-upgrade`) differ from `apt-get upgrade`?",
            options: [
              "`full-upgrade` ignores GPG signatures for faster downloads",
              "`full-upgrade` resolves complex dependency transitions even if it must remove conflicting/obsolete packages or install new ones, whereas `apt-get upgrade` refuses removals",
              "`full-upgrade` erases `/home` and reinstalls Linux from scratch",
              "`upgrade` works on Debian; `full-upgrade` works only on Fedora"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Both enforce full GPG and SHA-256 verification.",
              "Correct. When a new library or kernel meta-package replaces/conflicts with an old one, `apt-get upgrade` holds it back; `full-upgrade`/`dist-upgrade` resolves the conflict including removals.",
              "Incorrect. Neither touches `/home` user data.",
              "Incorrect. Both are Debian/Ubuntu `apt` subcommands; Fedora uses `dnf`."
            ],
            answer: "`full-upgrade` resolves complex dependency transitions even if it must remove conflicting/obsolete packages or install new ones, whereas `apt-get upgrade` refuses removals",
            explanation: "Always review the package removal prompt before confirming `apt full-upgrade` on production systems."
          },
          {
            id: "lnx-pkg-q3",
            type: "Scenario",
            difficulty: "Intermediate",
            subtopic: "Low-Level vs High-Level Tools",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "You run `sudo dpkg -i app.deb`, which fails with missing dependencies (`libssl3`, `libcurl4`). What is the BEST next command?",
            options: [
              "`sudo apt -f install` (to fetch missing dependencies and finish configuring `app`)",
              "`sudo rpm -ivh app.deb`",
              "`sudo rm -f /var/lib/dpkg/status`",
              "`sudo chmod 777 app.deb && ./app.deb`"
            ],
            correctOptionIndex: 0,
            optionExplanations: [
              "Correct. `apt -f install` (`--fix-broken`) computes and downloads the missing dependencies from repos and completes `dpkg` configuration. (Next time, run `sudo apt install ./app.deb` directly!)",
              "Incorrect. `rpm` handles `.rpm` packages on RHEL-family distros, not `.deb` files.",
              "Incorrect. Deleting `/var/lib/dpkg/status` destroys the entire record of installed packages on the OS!",
              "Incorrect. A `.deb` file is an archive, not an executable binary."
            ],
            answer: "`sudo apt -f install` (to fetch missing dependencies and finish configuring `app`)",
            explanation: "`dpkg` is offline/low-level; `apt -f install` bridges the gap by resolving missing dependencies from configured repositories."
          },
          {
            id: "lnx-pkg-q4",
            type: "Technical",
            difficulty: "Intermediate",
            subtopic: "RHEL vs Debian Commands",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Which command pair correctly finds which installed package owns `/usr/sbin/sshd` on (1) Debian/Ubuntu and (2) RHEL/Rocky Linux?",
            options: [
              "(1) `apt update /usr/sbin/sshd` · (2) `dnf remove /usr/sbin/sshd`",
              "(1) `dpkg -S /usr/sbin/sshd` · (2) `rpm -qf /usr/sbin/sshd`",
              "(1) `dpkg -i /usr/sbin/sshd` · (2) `rpm -ivh /usr/sbin/sshd`",
              "(1) `apt purge /usr/sbin/sshd` · (2) `yum clean /usr/sbin/sshd`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Neither command queries file ownership (`dnf remove` would try to uninstall!).",
              "Correct. `dpkg -S` (`--search`) and `rpm -qf` (`--query --file`) map an absolute file path back to its owning package.",
              "Incorrect. `-i` / `-ivh` install package archive files.",
              "Incorrect. `apt purge` removes packages/configs and `yum clean` clears caches."
            ],
            answer: "(1) `dpkg -S /usr/sbin/sshd` · (2) `rpm -qf /usr/sbin/sshd`",
            explanation: "File-to-package reverse lookup (`dpkg -S` / `rpm -qf`) is indispensable during security audits and incident response."
          },
          {
            id: "lnx-pkg-q5",
            type: "Debugging",
            difficulty: "Intermediate",
            subtopic: "Lockfiles & GPG Security",
            sourceLabel: "Practice (Exam-Pattern)",
            question: "Running `sudo apt install jq` right after booting prints `E: Could not get lock /var/lib/dpkg/lock-frontend`. What is the safest first step?",
            options: [
              "Immediately run `sudo rm -rf /var/lib/dpkg/*`",
              "Check which process holds the lock (e.g., `ps`/`fuser` — often background `unattended-upgrades`) and wait for it to finish cleanly",
              "Disable GPG verification using `--allow-unauthenticated`",
              "Change `/etc/apt/sources.list` permissions to `777`"
            ],
            correctOptionIndex: 1,
            optionExplanations: [
              "Incorrect. Deleting `/var/lib/dpkg/*` obliterates the entire package database and bricks OS package management.",
              "Correct. Freshly booted servers often run `apt-daily`/`unattended-upgrades`; deleting lockfiles mid-transaction risks corrupting the installed package DB.",
              "Incorrect. Disabling GPG bypasses security verification and does nothing to release a lockfile.",
              "Incorrect. World-writable repo lists are a severe supply-chain vulnerability and unrelated to lock contention."
            ],
            answer: "Check which process holds the lock (e.g., `ps`/`fuser` — often background `unattended-upgrades`) and wait for it to finish cleanly",
            explanation: "Only ever remove a stale lockfile after confirming zero `apt`/`dpkg`/`unattended-upgrades` processes are running, then run `sudo dpkg --configure -a`."
          }
        ]
      }
    ]
  }
];
