import { CoreCSTopic } from "@/types/core-cs";

export const OS_SYNC_MEM_DISK_SHELL_TOPICS: CoreCSTopic[] = [
  // ===========================================================================
  // MODULE 3: PROCESS SYNCHRONIZATION, IPC & DEADLOCKS
  // ===========================================================================
  {
    id: "os-t-sync-ipc",
    title: "4. Process Synchronization & Inter-Process Communication (IPC)",
    moduleId: "os-mod-sync",
    moduleTitle: "Module 3 · Process Synchronization, IPC & Deadlocks",
    summary:
      "Race conditions, Critical Section criteria (Mutual Exclusion, Progress, Bounded Waiting), Peterson's algorithm, hardware atomics (CAS/TAS), mutexes, semaphores, monitors, classic synchronization problems, pipes, and shared memory IPC.",
    concepts: [
      {
        id: "os-sync-critical-section",
        title: "Critical Section Problem & Race Conditions",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "A **Critical Section (CS)** is the segment of code in a concurrent process or thread that accesses shared mutable state (global counters, buffers, database rows). A **race condition** occurs when multiple execution threads interleave non-atomically inside a critical section, making final state depend unpredictably on CPU scheduling order.",
        whyItExists:
          "High-level statements like `balance += 10` are NOT atomic in hardware—they compile into three distinct CPU instructions (`LOAD`, `ADD`, `STORE`). Without mutual exclusion, concurrent bank deposits or counter increments silently lose updates.",
        howItWorks:
          "1. **Non-Atomic Read-Modify-Write**: Thread A reads `count = 5`, gets context-switched out; Thread B reads `count = 5`, increments to `6`, stores `6`; Thread A resumes with stale `5` and overwrites `count = 6` instead of `7`!\n2. **Three Mandatory CS Requirements**:\n   - **Mutual Exclusion**: At most ONE thread/process can execute inside its Critical Section at any moment.\n   - **Progress**: If no process is in the CS and some want to enter, ONLY processes not in their Remainder Section decide next—without indefinite postponement.\n   - **Bounded Waiting**: There must exist a finite bound on how many times other processes can enter the CS after a process requests entry (no starvation).",
        keyDetails: [
          "**3 Mandatory Properties**: Every valid Critical Section algorithm MUST satisfy **Mutual Exclusion + Progress + Bounded Waiting**.",
          "**Lost Update Anatomy**: `count++` expands into `REG = [count]; REG = REG + 1; [count] = REG;`—any preemption between `LOAD` and `STORE` drops updates.",
          "**Disabling Interrupts Trap**: Disabling CPU interrupts works only on single-core uniprocessors; on multicore CPUs other cores keep running concurrently!"
        ],
        workedExample: {
          title: "Lost Update Trace on Concurrent `count++` (`initial = 5`)",
          scenario:
            "Thread T1 executes `count++` while Thread T2 simultaneously executes `count++`, interrupted by the OS scheduler right after T1's `LOAD`.",
          expectedOutcome:
            "Expected value after two increments is `7`, yet `count` ends at **`6`** because T1's stale register value overwrites T2's committed store."
        },
        visual: {
          title: "Race Condition Interleaving Losing an Update (`count = 5 → 6`)",
          caption: "Scheduler preemption between LOAD and STORE causes T1 to clobber T2's increment.",
          spec: {
            kind: "sequence",
            actors: ["Thread T1", "CPU Register", "Shared RAM (count=5)", "Thread T2"],
            messages: [
              { step: 1, from: 0, to: 2, label: "LOAD count -> r1 = 5", tone: "accent" },
              { step: 2, from: 3, to: 2, label: "PREEMPT! T2 LOAD -> r2 = 5", tone: "warn" },
              { step: 3, from: 3, to: 2, label: "T2 ADD 1 -> STORE count = 6", tone: "dim" },
              { step: 4, from: 0, to: 2, label: "T1 resumes: r1+1=6 -> STORE count = 6!", tone: "error" }
            ]
          },
          components: [
            { label: "Entry / Exit Guard", desc: "Missing lock allows T2 inside while T1 holds uncommitted state." },
            { label: "Stale Writeback", desc: "T1 writes `6` over `6`, silently losing T2's increment." }
          ],
          walkthroughSteps: [
            "T1 loads shared `count = 5` into private register `r1`.",
            "Timer interrupt swaps T1 off CPU; T2 loads `5`, adds `1`, and writes `6` back to RAM.",
            "T1 resumes with old `r1 = 5`, increments to `6`, and overwrites `count = 6`."
          ]
        },
        examples: [
          {
            title: "Demonstrating Race Condition vs Synchronized Guard (Java)",
            description: "Two threads each incrementing a counter 100,000 times with and without synchronization.",
            language: "java",
            code: `public class RaceConditionDemo {
    static int unsafeCount = 0;
    static int safeCount = 0;
    static final Object LOCK = new Object();

    public static void main(String[] args) throws InterruptedException {
        Runnable task = () -> {
            for (int i = 0; i < 100_000; i++) {
                unsafeCount++; // Race condition!
                synchronized (LOCK) {
                    safeCount++; // Mutual exclusion enforced
                }
            }
        };
        Thread t1 = new Thread(task), t2 = new Thread(task);
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("Unsafe (expected 200000): " + unsafeCount);
        System.out.println("Safe   (expected 200000): " + safeCount);
    }
}`,
            output: `Unsafe (expected 200000): 134892 (non-deterministic!)
Safe   (expected 200000): 200000`
          }
        ],
        complexity: {
          timeBest: "O(1) entry check under zero contention",
          timeAverage: "Context switch / lock acquisition overhead",
          timeWorst: "Serialized execution across contended threads (Amdahl's Law bottleneck)",
          space: "O(1) shared lock/flag",
          notes: "Keep Critical Sections as short as possible so parallelism isn't serialized."
        },
        prosCons: {
          advantages: [
            "Formalizing the 3 CS properties lets us mathematically verify concurrency algorithms"
          ],
          disadvantages: [
            "Race conditions are Heisenbugs—often hidden in tests and failing randomly under load"
          ],
          useCases: [
            "Preventing concurrent corruption in bank ledgers, inventory counts, and kernel run-queues"
          ]
        },
        examPoints: [
          "The three mandatory requirements for any CS solution: **1. Mutual Exclusion**, **2. Progress**, **3. Bounded Waiting**.",
          "Notice that making a variable `volatile` in Java guarantees **visibility** across CPU caches, NOT **atomicity** (`volatile int x; x++` STILL has a race condition!).",
          "Use `AtomicInteger` (CAS) or `synchronized` / `Lock` to make compound read-modify-write operations atomic."
        ],
        relatedConceptIds: ["os-sync-peterson-atomic", "os-sync-mutex", "os-sync-semaphores"],
        quickRevision: [
          {
            id: "qr-os-cs-1",
            type: "Conceptual",
            question: "Does declaring `volatile int count = 0;` in Java fix the race condition in `count++` across two threads?",
            answer: "**No** — `volatile` only ensures visibility of reads/writes, whereas `count++` is a three-step non-atomic read-modify-write sequence.",
            explanation: "Both threads can still read the same fresh `volatile` value simultaneously and overwrite each other."
          },
          {
            id: "qr-os-cs-2",
            type: "Technical",
            question: "Which Critical Section requirement prevents starvation while allowing fair bounded turns?",
            answer: "**Bounded Waiting**.",
            explanation: "Mutual Exclusion guarantees safety (<= 1 thread inside); Progress ensures deadlock-free entry; Bounded Waiting caps wait turns to prevent starvation."
          }
        ]
      },
      {
        id: "os-sync-peterson-atomic",
        title: "Peterson's Algorithm & Hardware Atomic Instructions (TAS / CAS)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Peterson's Algorithm** is a pure software 2-process mutual exclusion protocol combining `flag[2]` and `turn`, whereas **Hardware Atomics** (`Test-and-Set`, `Compare-and-Swap / CAS`) provide uninterruptible single-instruction read-modify-write primitives at the CPU cache-coherence layer.",
        whyItExists:
          "Software-only algorithms busy-wait wastefully and fail on modern multicore CPUs with **out-of-order execution** and store buffers unless memory barriers are added. Hardware `TAS` and `CAS` make locks fast, multi-thread scalable, and lock-free.",
        howItWorks:
          "1. **Peterson's Protocol (Process `i`, other `j = 1 - i`)**:\n   - `flag[i] = true;` (declare intent)\n   - `turn = j;` (politely yield priority)\n   - `while (flag[j] && turn == j);` (spin only if `j` ALSO wants in AND it's `j`'s turn)\n   - Critical Section -> Exit: `flag[i] = false;`.\n2. **Test-and-Set (`TAS(bool *lock)`)**: Atomically returns old `*lock` and writes `true`. Lock acquire: `while (TAS(&lock));`.\n3. **Compare-and-Swap (`CAS(addr, expected, newVal)`)**: Atomically updates `*addr = newVal` ONLY if `*addr == expected`, returning success/old value—powering Java `AtomicInteger` and lock-free structures.",
        keyDetails: [
          "**Why `turn = j` MUST come AFTER `flag[i] = true`**: Swapping those two lines allows both processes to see each other's `flag` false and enter simultaneously, breaking Mutual Exclusion!",
          "**Peterson Limitations**: Works only for 2 processes (generalizes poorly), uses CPU-burning **busy waiting**, and breaks on out-of-order CPUs without memory fences.",
          "**ABA Problem in CAS**: If value changes `A -> B -> A` before CAS runs, CAS sees `A` and falsely assumes nothing changed—solved via versioned pointers / tagged stamps (`AtomicStampedReference`)."
        ],
        workedExample: {
          title: "Peterson's Tie-Breaker Trace When Both P0 and P1 Arrive Together",
          scenario:
            "Both P0 (`i=0, j=1`) and P1 (`i=1, j=0`) set `flag[0] = true` and `flag[1] = true`. Suppose P0 sets `turn = 1`, then P1 immediately overwrites `turn = 0`.",
          expectedOutcome:
            "Because `turn` holds ONE scalar value (`0`), P0 sees `flag[1] == true && turn == 1` as **false** (so P0 enters CS cleanly!), while P1 sees `flag[0] == true && turn == 0` as **true** and waits until P0 sets `flag[0] = false`."
        },
        visual: {
          title: "Compare-and-Swap (CAS) Lock-Free Retry Loop",
          caption: "Atomic hardware CAS fails harmlessly when another core wins, retrying cleanly with the fresh value.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Read Current",
                statusNote: "Thread T1 reads old = 10, wants new = 11",
                cells: [
                  { label: "RAM: 10", highlight: "accent" },
                  { label: "T1 exp=10 -> 11", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. Contended Write by T2",
                statusNote: "T2 swaps 10 -> 11 first; T1 CAS fails!",
                cells: [
                  { label: "RAM: 11 (T2 won!)", highlight: "warn" },
                  { label: "T1 CAS(10, 11) == false", highlight: "error" }
                ]
              },
              {
                stepTitle: "3. T1 Retries with Fresh Read",
                statusNote: "T1 reloads old = 11, succeeds CAS(11, 12)",
                cells: [
                  { label: "RAM: 12", highlight: "success" },
                  { label: "T1 CAS(11, 12) == true", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Atomic Cache Lock", desc: "CPU guarantees no intermediate core observes partial CAS state." },
            { label: "Optimistic Retry", desc: "Instead of blocking/sleeping via OS kernel, losers retry immediately." }
          ],
          walkthroughSteps: [
            "Thread reads `old = *addr` (`10`) and prepares `next = 11`.",
            "Hardware checks `*addr == 10`; since T2 already updated RAM to `11`, T1's CAS returns `false` cleanly.",
            "T1 loops, rereads `11`, computes `12`, and commits `CAS(11, 12) == true`."
          ]
        },
        examples: [
          {
            title: "CAS Lock-Free Counter vs Peterson Entry Logic (Java)",
            description: "Shows JVM hardware-accelerated CAS (`compareAndSet`) inside `AtomicInteger`.",
            language: "java",
            code: `import java.util.concurrent.atomic.AtomicInteger;

public class CasDemo {
    static final AtomicInteger counter = new AtomicInteger(0);

    static void atomicAddTen() {
        while (true) {
            int cur = counter.get();
            int next = cur + 10;
            if (counter.compareAndSet(cur, next)) { // Single hardware CMPXCHG!
                return;
            }
            // Retry on contention without OS kernel mutex sleep
        }
    }

    public static void main(String[] args) {
        atomicAddTen();
        atomicAddTen();
        System.out.println("Lock-free counter = " + counter.get());
    }
}`,
            output: `Lock-free counter = 20`
          }
        ],
        complexity: {
          timeBest: "O(1) single hardware atomic instruction (~10 ns)",
          timeAverage: "O(k) retries under k-way contention",
          timeWorst: "Standard TAS spins indefinitely; CAS is lock-free (system-wide progress) though individual starvation can occur",
          space: "O(1)",
          notes: "Bounded-waiting TAS adds a `waiting[n]` array to ensure fair round-robin handoff."
        },
        prosCons: {
          advantages: [
            "CAS powers lock-free queues and avoids OS kernel context-switch overhead under low contention",
            "Peterson's proves mutual exclusion without special hardware on strictly ordered CPUs"
          ],
          disadvantages: [
            "Naive spinlocks (`while(TAS(&lock))`) waste 100% CPU core cycles if the lock holder is preempted",
            "CAS suffers from the **ABA problem** on lock-free linked lists without tagged version counters"
          ],
          useCases: [
            "`AtomicInteger` / `AtomicReference` in Java, `std::atomic` in C++, Linux kernel spinlocks",
            "Building foundation of OS Mutex and Semaphore internal queues"
          ]
        },
        examPoints: [
          "Peterson's Algorithm strictly satisfies all three properties (**Mutual Exclusion**, **Progress**, **Bounded Waiting**) for **2 processes** under sequential consistency.",
          "Plain **Test-and-Set** spinlock satisfies **Mutual Exclusion + Progress**, but **FAILS Bounded Waiting** (one lucky thread could keep stealing the lock!).",
          "`CAS` enables **lock-free** algorithms; combine pointer + version counter (`AtomicStampedReference`) to defeat the **ABA problem**."
        ],
        relatedConceptIds: ["os-sync-critical-section", "os-sync-mutex", "os-sync-semaphores"],
        quickRevision: [
          {
            id: "qr-os-pet-1",
            type: "Conceptual",
            question: "In Peterson's solution, why do we write `flag[i] = true; turn = j;` instead of `turn = j; flag[i] = true;`?",
            answer: "Setting `turn = j` first allows both processes to read each other's `flag` as `false` simultaneously and both enter the CS together, violating Mutual Exclusion.",
            explanation: "Both processes must advertise intent (`flag = true`) BEFORE politely assigning `turn`."
          },
          {
            id: "qr-os-pet-2",
            type: "Technical",
            question: "Which of the three Critical Section requirements does basic `while (TestAndSet(&lock));` fail?",
            answer: "**Bounded Waiting** (a waiting thread can starve indefinitely if other cores re-acquire `lock` right after release).",
            explanation: "Fixing this requires explicitly passing the baton via a `waiting[]` queue."
          }
        ]
      },
      {
        id: "os-sync-mutex",
        title: "Mutex Locks & Ownership Semantics",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "A **Mutex** (Mutual Exclusion Lock) is a kernel-assisted synchronization object with strict **ownership**: only ONE thread may `acquire()` (`lock()`) it at a time, and ONLY that exact owning thread may `release()` (`unlock()`) it, while contending waiters sleep rather than burning CPU.",
        whyItExists:
          "Spinlocks burn CPU cores while waiting for long I/O or multi-millisecond work. A Mutex puts waiting threads into a kernel **Blocked wait queue**, freeing the CPU for productive work until `unlock()` wakes a waiter.",
        howItWorks:
          "1. **Fast User-Space Path (Futex)**: If uncontended, an atomic CAS flips `state: 0 -> 1` in user space in ~15 ns with zero syscall.\n2. **Contended Sleep Path**: If `state == 1`, the caller registers `ownerId` failure and traps into the kernel (`futex_wait`) -> moved from `Ready` to `Waiting` queue.\n3. **Strict Ownership Check**: Unlock verifies `currentThread == owner`, sets `state = 0`, and wakes one sleeper.\n4. **Reentrant (Recursive) Mutex**: Tracks `(owner, holdCount)` so a thread calling helper `b()` while already holding lock from `a()` won't self-deadlock!",
        keyDetails: [
          "**Mutex vs Binary Semaphore Key Rule**: A **Mutex has strict Ownership** (only locker unlocks); a **Binary Semaphore has NO ownership** (Thread B can `signal()` even if Thread A called `wait()`!).",
          "**Spinlock vs Sleep Mutex**: Spinlocks are better only when lock hold time < 2 context-switch durations (~1–5 microseconds) inside kernels; user apps normally use sleeping Mutexes (`ReentrantLock`, `pthread_mutex_t`).",
          "**Priority Inversion Trap**: If a low-priority thread holds a Mutex needed by a high-priority thread while medium-priority threads hog CPU -> solve with **Priority Inheritance Protocol**!"
        ],
        workedExample: {
          title: "Tracing Non-Reentrant Self-Deadlock vs ReentrantLock",
          scenario:
            "Method `outer()` locks `m` and calls `inner()`, which also tries to lock `m`. Compare non-reentrant `pthread_mutex_t` default against Java `synchronized` / `ReentrantLock`.",
          expectedOutcome:
            "A non-reentrant mutex blocks `outer()` waiting for itself forever (**self-deadlock**!). Java `synchronized` / `ReentrantLock` sees `owner == currentThread`, bumps `holdCount = 2`, and cleanly decrements back `2 -> 1 -> 0`."
        },
        visual: {
          title: "Mutex Fast-Path Acquire & Contended Sleep Queue",
          caption: "Only the owning thread holds the key to unlock; waiters sleep in the OS wait queue.",
          spec: {
            kind: "sequence",
            actors: ["Thread A (Owner)", "Mutex (state + queue)", "Thread B (Waiter)"],
            messages: [
              { step: 1, from: 0, to: 1, label: "lock() -> CAS 0->1 (owner = A)", tone: "success" },
              { step: 2, from: 2, to: 1, label: "lock() fails -> sleeps in waitQueue", tone: "warn" },
              { step: 3, from: 0, to: 1, label: "unlock() by A -> wakes B, sets owner=B", tone: "accent" },
              { step: 4, from: 1, to: 2, label: "Thread B enters Critical Section", tone: "success" }
            ]
          },
          components: [
            { label: "Owner Field", desc: "Records `Thread A` ID; unlocking from Thread B throws `IllegalMonitorStateException` or UB." },
            { label: "Sleep Wait Queue", desc: "Zero CPU spin burn while waiting; scheduler wakes waiters only on unlock." }
          ],
          walkthroughSteps: [
            "Thread A locks uncontended Mutex immediately via CAS.",
            "Thread B attempts `lock()`, finds `owner = A`, and yields CPU cleanly into the Mutex wait queue.",
            "Thread A finishes CS and calls `unlock()`, handing ownership to woken Thread B."
          ]
        },
        examples: [
          {
            title: "Explicit `ReentrantLock` with `try/finally` Safety (Java)",
            description: "Always release explicit locks in `finally` so exceptions never lock out every waiter permanently.",
            language: "java",
            code: `import java.util.concurrent.locks.ReentrantLock;

public class MutexSafeDemo {
    private static final ReentrantLock mutex = new ReentrantLock();
    private static int sharedData = 0;

    static void updateSafely(int delta) {
        mutex.lock();
        try {
            sharedData += delta;
        } finally {
            mutex.unlock(); // Guaranteed even if exception thrown!
        }
    }

    public static void main(String[] args) {
        updateSafely(42);
        System.out.println("sharedData = " + sharedData + ", holdCount = " + mutex.getHoldCount());
    }
}`,
            output: `sharedData = 42, holdCount = 0`
          }
        ],
        complexity: {
          timeBest: "O(1) uncontended user-space atomic futex (~10–20 ns)",
          timeAverage: "Microsecond OS sleep/wake under contention",
          timeWorst: "Context-switch latency (~1–5 us) + scheduling delay",
          space: "O(w) kernel wait queue for w blocked threads",
          notes: "Forgetting `unlock()` on an error/early-return path leaves all waiting threads frozen permanently."
        },
        prosCons: {
          advantages: [
            "Zero CPU burn during long waits (waiters sleep instead of spinning)",
            "Ownership enforcement + reentrancy prevents accidental cross-thread misuse"
          ],
          disadvantages: [
            "Can trigger deadlocks on multi-lock order cycles (`lock(A)->lock(B)` vs `lock(B)->lock(A)`)",
            "Vulnerable to Priority Inversion unless Priority Inheritance is enabled"
          ],
          useCases: [
            "Protecting shared structures (`LinkedHashMap`, cache buckets, connection pools)",
            "Java `synchronized` / `ReentrantLock` and C++ `std::mutex` / `std::lock_guard`"
          ]
        },
        examPoints: [
          "Always distinguish **Mutex vs Binary Semaphore**: Mutex enforces **ownership** (only locker unlocks); Semaphore enables **signaling** across threads (`T1` waits, `T2` signals).",
          "Always place `mutex.unlock()` in a **`finally` block** (Java) or wrap in **`std::lock_guard` RAII** (C++) so exceptions don't leak locks.",
          "**Mars Pathfinder Bug** was famously caused by **Priority Inversion** on a mutex—fixed cleanly by **Priority Inheritance**."
        ],
        relatedConceptIds: ["os-sync-semaphores", "os-sched-priority", "os-deadlock-conditions"],
        quickRevision: [
          {
            id: "qr-os-mtx-1",
            type: "Comparison",
            question: "What is the fundamental semantic difference between a **Mutex** and a **Binary Semaphore**?",
            answer: "A **Mutex has ownership** (only the acquiring thread may release it for mutual exclusion); a **Binary Semaphore has no ownership** (one thread can `wait()` and a completely different thread can `signal()` for ordering).",
            explanation: "That makes Semaphores suited for event signaling (`Producer` -> `Consumer`), whereas Mutexes strictly protect Critical Sections."
          },
          {
            id: "qr-os-mtx-2",
            type: "Conceptual",
            question: "Why does `mutex.lock(); ... mutex.unlock();` without `try/finally` risk freezing an entire backend service?",
            answer: "If an exception occurs inside the Critical Section, `unlock()` is skipped permanently, deadlocking every future thread attempting `lock()`.",
            explanation: "`try/finally` in Java or `std::lock_guard` in C++ guarantees unlock execution during stack unwinding."
          }
        ]
      },
      {
        id: "os-sync-semaphores",
        title: "Semaphores (Binary & Counting: `wait()` / `signal()`)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "A **Semaphore** $S$ (introduced by Dijkstra) is an integer synchronization counter accessed solely through two atomic operations: **`wait(S)`** ($P$, decrements $S$ and blocks if $S < 0$) and **`signal(S)`** ($V$, increments $S$ and wakes one blocked waiter if $S \\le 0$).",
        whyItExists:
          "Mutexes only allow `0/1` exclusive locking; many problems require gating up to **$N$ identical resources** simultaneously (e.g., 5 DB connections, bounded buffer slots) or signaling ordering constraints (`Step A` finishes -> `Step B` runs).",
        howItWorks:
          "1. **Counting Semaphore ($S$ starts at $N$)**: Represents $N$ available permits (DB connections, empty slots). Every `wait()` claims one permit; `N+1`-th caller blocks until a permit is returned via `signal()`.\n2. **Blocking Implementation (Negative Count Convention)**:\n   - `wait(S)`: `S.value--; if (S.value < 0) { add process to S.list; block(); }`\n   - `signal(S)`: `S.value++; if (S.value <= 0) { remove P from S.list; wakeup(P); }`\n   Note: When `S.value < 0`, **`|S.value|` equals the exact number of sleeping processes waiting on $S$**!\n3. **Ordering / Signaling Pattern**: Initialize `sync = 0`. Process 1 runs `Task A(); signal(sync);`; Process 2 runs `wait(sync); Task B();`—guaranteeing A completes strictly before B starts.",
        keyDetails: [
          "**Negative Semaphore Exam Formula**: If `S` starts at `10`, and threads perform `6 P() waits`, `4 V() signals`, `7 P() waits`, final `S = 10 - 6 + 4 - 7 = +1` (0 blocked); if result is `-3`, exactly **3 threads are currently blocked**!",
          "**Order Reversal Deadlock Trap**: In Producer-Consumer, calling `wait(mutex)` BEFORE `wait(empty)` deadlocks if buffer is full (Producer holds `mutex` and sleeps waiting for Consumer, who can't acquire `mutex`!). Always claim resource permits **BEFORE** `mutex`!",
          "**No Ownership**: Any thread can call `signal(S)` even if it never called `wait(S)`."
        ],
        workedExample: {
          title: "Tracing Counting Semaphore Value with Concurrent `P()` and `V()` Calls",
          scenario:
            "A semaphore `S` is initialized to `3` (representing 3 printer slots). Five print jobs execute `wait(S)` (`P`) and two jobs finish and call `signal(S)` (`V`). Find final `S` and blocked count.",
          expectedOutcome:
            "First 3 `P` calls drop `S: 3 -> 2 -> 1 -> 0`. Jobs 4 and 5 drop `S: 0 -> -1 -> -2` (both sleep in `S.list`). Next two `V` calls bump `S: -2 -> -1 -> 0`, waking both blocked jobs cleanly! Final `S = 0`, blocked processes = `0`."
        },
        visual: {
          title: "Counting Semaphore State & Wait Queue (init = 3)",
          caption: "Negative `S.value` directly counts sleeping processes; `signal()` wakes one FIFO waiter when `S <= 0`.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Init S = 3",
                statusNote: "3 permits free, 0 waiting",
                cells: [
                  { label: "Permits = 3", highlight: "success" },
                  { label: "Queue = []", highlight: "dim" }
                ]
              },
              {
                stepTitle: "After 5x wait(S)",
                statusNote: "Permits 0, J4 & J5 block!",
                cells: [
                  { label: "S = -2", highlight: "error" },
                  { label: "Blocked = [J4, J5]", highlight: "warn" }
                ]
              },
              {
                stepTitle: "After 2x signal(S)",
                statusNote: "Wakes J4 then J5; S returns to 0",
                cells: [
                  { label: "S = 0", highlight: "accent" },
                  { label: "Queue = []", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Atomic `value`", desc: "Tracks available permits (>= 0) or negated count of sleepers (< 0)." },
            { label: "FIFO Wait Queue", desc: "Prevents indefinite busy-wait spinning via kernel `block()`/`wakeup()`." }
          ],
          walkthroughSteps: [
            "First 3 callers claim `S = 3 -> 2 -> 1 -> 0` and enter immediately.",
            "Callers 4 & 5 push `S` to `-1` and `-2`, appending themselves to `S.list` and sleeping.",
            "Each `signal()` increments `S` (`-2 -> -1 -> 0`) and wakes one process (`<= 0`)."
          ]
        },
        examples: [
          {
            title: "Limiting Max Concurrent DB Connections with Java `Semaphore(3)`",
            description: "Counting semaphore cleanly caps concurrent access to N = 3 pooled slots.",
            language: "java",
            code: `import java.util.concurrent.Semaphore;

public class PoolSemaphoreDemo {
    static final Semaphore poolPermits = new Semaphore(3, true); // fair FIFO

    static void runQuery(String worker) {
        try {
            poolPermits.acquire(); // wait(S)
            System.out.println(worker + " acquired slot (remaining=" + poolPermits.availablePermits() + ")");
            Thread.sleep(50);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            poolPermits.release(); // signal(S)
        }
    }

    public static void main(String[] args) throws InterruptedException {
        for (int i = 1; i <= 5; i++) {
            final String name = "W" + i;
            new Thread(() -> runQuery(name)).start();
        }
    }
}`,
            output: `W1 acquired slot (remaining=2)
W2 acquired slot (remaining=1)
W3 acquired slot (remaining=0)
W4 acquired slot (remaining=0)
W5 acquired slot (remaining=0)`
          }
        ],
        complexity: {
          timeBest: "O(1) uncontended permit decrement",
          timeAverage: "Kernel wait/wakeup when blocked",
          timeWorst: "Serialized queue wakeup",
          space: "O(w) blocked queue nodes",
          notes: "Deadlocks still occur if `wait(A); wait(B);` crosses another process's `wait(B); wait(A);`."
        },
        prosCons: {
          advantages: [
            "Solves both counting resource pools ($N$ permits) and event ordering cleanly",
            "Zero busy-wait CPU consumption in blocking OS implementations"
          ],
          disadvantages: [
            "Error-prone low-level primitive: swapping `wait(mutex)` & `wait(empty)` or omitting one `signal()` silently deadlocks",
            "Lacks language-level compile checks pairing `wait()` with `signal()`"
          ],
          useCases: [
            "Connection pools, rate limiters, Producer-Consumer buffers, Reader-Writer locks"
          ]
        },
        examPoints: [
          "Formula check: `Final S = Initial_S - (# P/wait calls) + (# V/signal calls)`. If `Final S < 0`, **`|Final S|` processes are waiting**!",
          "Always enforce **P(`wait`) -> V(`signal`)** carefully; calling `P(S)` twice on a binary semaphore without `V(S)` deadlocks immediately.",
          "Counting Semaphores cannot directly avoid **deadlock** if circular resource waits exist—higher-level structuring (`Monitors`) reduces accidental bugs."
        ],
        relatedConceptIds: ["os-sync-mutex", "os-sync-monitors", "os-sync-classics"],
        quickRevision: [
          {
            id: "qr-os-sem-1",
            type: "Output-Based",
            question: "A counting semaphore is initialized to `S = 7`. Then `20 P()` operations and `15 V()` operations complete on `S`. What is the final value of `S`?",
            answer: "`7 - 20 + 15 = 2` (and 0 processes are blocked).",
            explanation: "Each `P()` subtracts 1 and each `V()` adds 1 atomically: `7 - 20 + 15 = 2 > 0`."
          },
          {
            id: "qr-os-sem-2",
            type: "Conceptual",
            question: "When `signal(S)` executes in a blocking semaphore, why does it wake a process ONLY if `S.value <= 0` after incrementing?",
            answer: "Because before incrementing, `S.value` was strictly `< 0`, meaning at least one blocked process was waiting inside `S.list`.",
            explanation: "If `S.value > 0` after increment, no waiters existed in the queue."
          }
        ]
      },
      {
        id: "os-sync-monitors",
        title: "Monitors & Condition Variables (Mesa vs Hoare Semantics)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "A **Monitor** is a high-level synchronization construct encapsulating private shared data together with procedures under an **automatic compiler/runtime mutual exclusion lock**, plus **Condition Variables** (`wait()`, `signal()`/`notify()`, `notifyAll()`) for event-based waiting.",
        whyItExists:
          "Raw `wait()` / `signal()` semaphores scatter lock discipline across multiple files—one misplaced `signal()` causes subtle corruption or deadlock. Monitors centralize shared state + mutual exclusion inside one encapsulated module (e.g., Java `synchronized` methods).",
        howItWorks:
          "1. **Automatic Mutual Exclusion**: Only ONE thread can actively execute inside any monitor method at once; arrivals queue on the Monitor Entry Lock.\n2. **Condition Variables (`wait()` & `signal()`)**: Inside a monitor, if a logical predicate (`queue.isEmpty()`) is false, `cond.wait()` atomically **releases the monitor lock AND puts the thread to sleep** on that condition queue! Later `signal()` wakes a sleeper who must re-acquire the lock.\n3. **Mesa vs Hoare Semantics**:\n   - **Hoare (Theoretical)**: Signaler immediately transfers monitor lock directly to the woken waiter (`if (!ready) cond.wait()` works).\n   - **Mesa (Java, Pthreads, C++)**: Signaler keeps running and woken thread merely moves to Ready queue; another thread may sneak in before it runs! Therefore **ALWAYS use `while (!condition) wait()`**, NEVER `if (!condition) wait()`!",
        keyDetails: [
          "**`while` Loop Rule (Golden Exam Law)**: Under Mesa monitors (Java `wait()`, Pthreads `pthread_cond_wait()`), ALWAYS guard waits with **`while (!predicate)`**, never `if`, to survive **spurious wakeups** and barging threads!",
          "**`wait()` vs `Thread.sleep()` Trap**: `obj.wait()` **releases** the monitor lock cleanly while sleeping; `Thread.sleep()` sleeps **WHILE STILL HOLDING** the lock (stalling everyone!).",
          "**`notify()` vs `notifyAll()`**: Use `notifyAll()` when multiple condition predicates share Java's single intrinsic monitor queue so the wrong thread type doesn't consume a single `notify()`."
        ],
        workedExample: {
          title: "Why `if (queue.isEmpty()) wait()` Bugs Out Under Mesa Monitors",
          scenario:
            "Buffer has 1 consumer waiting (`C1`). Producer inserts 1 item and calls `notify()`, releasing lock. Before `C1` reacquires the monitor lock, newly arrived consumer `C2` grabs the lock and drains the item!",
          expectedOutcome:
            "If `C1` used `if (queue.isEmpty()) wait()`, when `C1` resumes it skips rechecking and tries to pop from an **empty** queue (`NoSuchElementException` / crash)! Using `while (queue.isEmpty()) wait()` makes `C1` re-verify cleanly and go back to sleep."
        },
        visual: {
          title: "Monitor Internal Queues: Entry Lock vs Condition Queue",
          caption: "Calling `cond.wait()` atomically drops the Monitor lock and parks the thread until `signal()`.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "entry", title: "Entry Queue", subtitle: "Waiting for Monitor Lock", items: ["Thread C2 arrives", "Blocks if Monitor busy"], tone: "accent" },
              { id: "active", title: "Active Inside Monitor", subtitle: "Holds Mutual Exclusion", items: ["1 thread max at a time", "while(!cond) wait();"], tone: "success" },
              { id: "cond", title: "Condition Wait Set", subtitle: "Slept via wait()", items: ["Lock released!", "Moves to Entry on notify()"], tone: "warn" }
            ],
            links: [
              { from: "entry", to: "active", label: "acquires lock" },
              { from: "active", to: "cond", label: "wait() drops lock" },
              { from: "cond", to: "entry", label: "notify() re-queues" }
            ]
          },
          components: [
            { label: "Entry Queue", desc: "Holds threads competing to enter ANY `synchronized` method of the monitor." },
            { label: "Condition Set", desc: "Holds threads explicitly awaiting predicate change; sleeping releases lock cleanly." }
          ],
          walkthroughSteps: [
            "Consumer enters Monitor, locks it, sees `buffer.isEmpty()` inside a `while` loop, and calls `wait()`.",
            "`wait()` atomically releases Monitor lock and parks Consumer in Condition Set.",
            "Producer enters, appends item, calls `notifyAll()`, and exits -> Consumer re-acquires lock and re-checks `while` cleanly."
          ]
        },
        examples: [
          {
            title: "Monitor Bounded Buffer with `while` Predicate Guard (Java)",
            description: "Textbook Java intrinsic monitor (`synchronized`, `wait()`, `notifyAll()`).",
            language: "java",
            code: `import java.util.ArrayDeque;
import java.util.Queue;

public class BoundedBufferMonitor<T> {
    private final Queue<T> q = new ArrayDeque<>();
    private final int cap;

    public BoundedBufferMonitor(int cap) { this.cap = cap; }

    public synchronized void put(T item) throws InterruptedException {
        while (q.size() == cap) { // MUST be while (Mesa semantics + spurious wakeup!)
            wait();
        }
        q.add(item);
        notifyAll();
    }

    public synchronized T take() throws InterruptedException {
        while (q.isEmpty()) {
            wait();
        }
        T val = q.remove();
        notifyAll();
        return val;
    }

    public static void main(String[] args) throws InterruptedException {
        BoundedBufferMonitor<String> buf = new BoundedBufferMonitor<>(2);
        buf.put("job-1");
        System.out.println("Consumed: " + buf.take());
    }
}`,
            output: `Consumed: job-1`
          }
        ],
        complexity: {
          timeBest: "O(1) enter/exit uncontended",
          timeAverage: "Kernel futex wakeup per condition signal",
          timeWorst: "Thundering herd if 100 threads wake on `notifyAll()` when only 1 can proceed (mitigated via separate `Condition` objects on `ReentrantLock`)",
          space: "O(w) entry + condition waiter nodes",
          notes: "Using `ReentrantLock.newCondition()` creates separate `notEmpty` and `notFull` wait queues—waking ONLY consumers or ONLY producers!"
        },
        prosCons: {
          advantages: [
            "Encapsulates lock and shared state together, preventing scattered semaphore bugs",
            "Condition variables allow arbitrary predicates cleanly without busy spinning"
          ],
          disadvantages: [
            "Mesa semantics forces `while (!cond)` rechecks everywhere",
            "Java's built-in `synchronized` has only one wait-set per object, forcing `notifyAll()` wakeups"
          ],
          useCases: [
            "Blocking queues (`ArrayBlockingQueue`), thread pools, Java `synchronized`/`Lock.newCondition()`"
          ]
        },
        examPoints: [
          "Real OS/languages (Java, C++, POSIX pthreads) use **Mesa semantics**, NOT Hoare semantics—so ALWAYS wrap `wait()` inside `while (!condition)`!",
          "`Object.wait()` releases the monitor lock; `Thread.sleep()` keeps holding all locks!",
          "To eliminate thundering-herd `notifyAll()` wakeups in Java, use `ReentrantLock` with separate `Condition notFull` and `Condition notEmpty` queues."
        ],
        relatedConceptIds: ["os-sync-semaphores", "os-sync-classics", "os-sync-mutex"],
        quickRevision: [
          {
            id: "qr-os-mon-1",
            type: "Conceptual",
            question: "Why MUST Java/Pthread condition waits use `while (!ready) wait();` instead of `if (!ready) wait();`?",
            answer: "Under Mesa semantics (plus spurious wakeups), another thread can enter and falsify `ready` between `notify()` and the woken thread reacquiring the lock.",
            explanation: "Re-testing in a `while` loop guarantees invariants hold when execution resumes."
          },
          {
            id: "qr-os-mon-2",
            type: "Comparison",
            question: "What happens differently if a thread calls `Thread.sleep(1000)` vs `wait(1000)` inside a `synchronized` block?",
            answer: "`sleep(1000)` keeps holding the monitor lock for the entire second (blocking all other threads), while `wait(1000)` releases the monitor lock immediately while sleeping.",
            explanation: "Always release locks via `wait()` so producers/signalers can enter to update the condition!"
          }
        ]
      },
      {
        id: "os-sync-classics",
        title: "Classic Synchronization: Producer-Consumer, Readers-Writers & Dining Philosophers",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Process Synchronization",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "Three canonical benchmark problems verify concurrency primitives: **Producer-Consumer** (bounded buffer), **Readers-Writers** (concurrent reads vs exclusive write), and **Dining Philosophers** (multi-resource circular wait deadlock).",
        whyItExists:
          "Virtually every real concurrency pattern—message brokers, DB read/write locks (`ReentrantReadWriteLock`), and lock-ordering deadlock avoidance—is a direct specialization of these three classic models.",
        howItWorks:
          "1. **Bounded-Buffer Producer-Consumer**: Uses 3 semaphores: `mutex = 1`, `empty = N`, `full = 0`. Producer calls **`wait(empty); wait(mutex);`** (add) `signal(mutex); signal(full);`. Consumer mirrors with **`wait(full); wait(mutex);`**.\n2. **Readers-Writers**: Multiple Readers can read simultaneously while Writers require exclusive access. First reader (`readCount == 1`) acquires `rw_mutex`; last reader (`readCount == 0`) releases `rw_mutex`. Note: naive reader preference **starves writers** unless a turnstile/fair lock blocks new readers when a writer arrives!\n3. **Dining Philosophers**: 5 philosophers, 5 shared chopsticks. If all pick up left chopstick together, ALL 5 deadlock forever. Solutions: **Asymmetric Ordering** (even picks left-first, odd picks right-first / always pick `min(left, right)` first!), allow max `N - 1` seated (`semaphore room = 4`), or claim both atomically.",
        keyDetails: [
          "**Deadlock Order Rule**: Swapping `wait(empty)` and `wait(mutex)` inside Producer deadlocks immediately once the buffer fills up (`Consumer` waits on `mutex`, `Producer` holds `mutex` waiting on `empty`).",
          "**Writer Starvation Fix**: Fair `ReentrantReadWriteLock(true)` (or adding a turnstile queue) pauses newly arriving readers once a writer queues up.",
          "**Total Lock Ordering**: Always acquiring resource locks in ascending global ID order (`lock(min(i, j))` then `lock(max(i, j))`) breaks Circular Wait in Dining Philosophers mathematically!"
        ],
        workedExample: {
          title: "Breaking Dining Philosophers Deadlock via Resource Hierarchy Ordering",
          scenario:
            "Chopsticks are numbered `0..4`. Philosopher 0 needs `(0, 1)`, ..., Philosopher 4 sits between `(4, 0)`. Naive left-first fails when all 5 grab `[0, 1, 2, 3, 4]` at once. Apply global ascending ID lock order.",
          expectedOutcome:
            "Philosophers `0..3` grab `left` (`0,1,2,3`) first; **Philosopher 4 MUST grab `min(4, 0) = 0` first instead of `4`!** Even if all 5 reach simultaneously, Philosopher 4 competes with Philosopher 0 for chopstick `0`, leaving chopstick `4` free so Philosopher 3 eats cleanly with zero deadlock!"
        },
        visual: {
          title: "Dining Philosophers Deadlock vs Ordered Acquisition",
          caption: "Reversing ONE philosopher's acquisition order (`min(left, right)` -> 0 before 4) eliminates circular wait.",
          spec: {
            kind: "graph",
            directed: true,
            nodes: [
              { id: "p0", x: 180, y: 35, label: "P0", sub: "0 -> 1", highlight: "accent" },
              { id: "p1", x: 310, y: 105, label: "P1", sub: "1 -> 2", highlight: "accent" },
              { id: "p2", x: 260, y: 205, label: "P2", sub: "2 -> 3", highlight: "accent" },
              { id: "p3", x: 100, y: 205, label: "P3", sub: "3 -> 4 (Eats!)", highlight: "success" },
              { id: "p4", x: 50, y: 105, label: "P4", sub: "0 first (no cycle!)", highlight: "warn" }
            ],
            edges: [
              { from: "p0", to: "p1", weight: "c1" },
              { from: "p1", to: "p2", weight: "c2" },
              { from: "p2", to: "p3", weight: "c3" },
              { from: "p3", to: "p4", weight: "c4 free", dashed: true, highlight: true },
              { from: "p4", to: "p0", weight: "competes c0", highlight: true }
            ]
          },
          components: [
            { label: "Cycle Eliminator (P4)", desc: "Requesting `0` before `4` guarantees no circular wait chain can ever close." },
            { label: "Producer-Consumer Semaphores", desc: "`empty`, `full`, and `mutex` isolate buffer space checks from critical-section lock." }
          ],
          walkthroughSteps: [
            "P0..P3 request lower-indexed chopsticks `(0, 1, 2, 3)` first.",
            "P4 also requests lower index `min(4, 0) = 0` first, blocking behind P0 without grabbing `c4`.",
            "Chopstick `c4` stays free! P3 holds `(c3, c4)`, eats, releases both, and cascades everyone cleanly."
          ]
        },
        examples: [
          {
            title: "Fair Readers-Writers Lock Pattern in Java (`ReentrantReadWriteLock`)",
            description: "Multiple concurrent readers share CPU cleanly while writers serialize fairly without starving.",
            language: "java",
            code: `import java.util.concurrent.locks.ReentrantReadWriteLock;

public class FairRWCache {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true); // fair!
    private String value = "v1";

    public String read() {
        rw.readLock().lock();
        try {
            return value; // Many readers run simultaneously here
        } finally {
            rw.readLock().unlock();
        }
    }

    public void write(String next) {
        rw.writeLock().lock(); // Waits for active readers, blocks new readers (fair)
        try {
            value = next;
        } finally {
            rw.writeLock().unlock();
        }
    }

    public static void main(String[] args) {
        FairRWCache cache = new FairRWCache();
        cache.write("v2");
        System.out.println("Read = " + cache.read());
    }
}`,
            output: `Read = v2`
          }
        ],
        complexity: {
          timeBest: "O(1) semaphore / lock acquire",
          timeAverage: "Concurrent throughput across N readers or buffered pipelines",
          timeWorst: "Writer starvation in unfair Readers-Writers if readers arrive nonstop",
          space: "O(N) bounded buffer or O(readers) lock state",
          notes: "Bounded buffer decouples bursty producer spikes from steady consumer speeds."
        },
        prosCons: {
          advantages: [
            "ReadWrite locks massively accelerate read-heavy caches (95% reads, 5% writes)",
            "Resource ordering defeats multi-lock deadlocks cleanly with zero rollback overhead"
          ],
          disadvantages: [
            "Unfair Readers-Writers starves writers indefinitely under continuous read pressure",
            "Fine-grained locking introduces complexity unless global lock order invariants are strictly enforced"
          ],
          useCases: [
            "Kafka/RabbitMQ bounded queues, thread-safe in-memory config caches, distributed lock managers"
          ]
        },
        examPoints: [
          "In Producer-Consumer, `wait(empty)` MUST precede `wait(mutex)`! Putting `wait(mutex)` first deadlocks when full.",
          "In classic First Readers-Writers problem (`readCount` tracks active readers), **Writers can starve** cleanly; Second Readers-Writers prioritizes writers (readers may starve); fair turnstiles keep both bounded.",
          "Three deadlock-free Dining Philosophers fixes: (1) Global ascending chopstick ordering (`min` first), (2) At most $N - 1$ philosophers at the table, (3) Atomic two-fork pickup via Monitor."
        ],
        relatedConceptIds: ["os-sync-semaphores", "os-sync-monitors", "os-deadlock-conditions"],
        quickRevision: [
          {
            id: "qr-os-cl-1",
            type: "Scenario",
            question: "In Producer-Consumer with `mutex=1, empty=5, full=0`, what goes wrong if the Producer calls `wait(mutex)` BEFORE `wait(empty)` when the buffer is already full?",
            answer: "**Deadlock!** The Producer sleeps on `wait(empty)` while still holding `mutex`, preventing the Consumer from ever entering `wait(mutex)` to drain an item and call `signal(empty)`.",
            explanation: "Always claim capacity (`empty` / `full`) BEFORE locking mutual exclusion (`mutex`)."
          },
          {
            id: "qr-os-cl-2",
            type: "Conceptual",
            question: "How does limiting seated Dining Philosophers to $N - 1$ (4 out of 5) guarantee zero deadlock?",
            answer: "By the Pigeonhole Principle: 4 philosophers competing over 5 chopsticks guarantee at least ONE philosopher has 2 chopsticks available and finishes eating.",
            explanation: "Waiters cannot all hold 1 fork simultaneously if only 4 seats are occupied."
          }
        ]
      },
      {
        id: "os-ipc-pipes",
        title: "IPC via Anonymous Pipes & Named Pipes (FIFOs)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Inter-Process Communication",
        syllabusTags: ["Operating Systems Core", "Shell Programming (5%)"],
        definition:
          "A **Pipe** is a kernel-managed unidirectional byte stream connecting the standard output of one process into the input of another (`fd[1]` write -> `fd[0]` read). **Anonymous pipes** connect related parent/child processes across `fork()`, whereas **Named Pipes (FIFOs)** create a filesystem node allowing unrelated processes to exchange streams.",
        whyItExists:
          "Because each OS process runs inside an isolated virtual address space, processes cannot read each other's local RAM directly. Pipes power the entire Unix pipeline philosophy (`cat log | grep ERR | wc -l`) cleanly with automatic OS flow-control blocking.",
        howItWorks:
          "1. **Pipe Creation (`pipe(fd)`)**: Kernel allocates a ring buffer (~64 KB on Linux) and opens two descriptors: **`fd[0]` (Read)** and **`fd[1]` (Write)**.\n2. **Forking & Pruning Ends**: Parent calls `fork()`. Child inherits both FDs! Writer closes unused `fd[0]`; Reader closes unused `fd[1]`.\n3. **EOF & SIGPIPE Semantics**: Reader sees **EOF (`0` bytes)** ONLY after ALL write descriptors (`fd[1]`) across ALL processes close! Writing to a pipe whose read end is completely closed sends **`SIGPIPE`** (crashing writer cleanly unless handled).\n4. **Named Pipe (`mkfifo`)**: Exists as a path entry (`/tmp/myfifo`) on disk metadata (data still stays purely in kernel RAM!) so unrelated processes can `open()` it by name.",
        keyDetails: [
          "**FD Rule of Thumb**: Always memorize **`fd[0]` = Read** (`stdin` is 0!), **`fd[1]` = Write** (`stdout` is 1!).",
          "**Hanging Pipe Trap**: If parent forgets `close(fd[1])` before waiting for child reader, the child NEVER receives EOF and hangs forever!",
          "**`PIPE_BUF` Atomicity**: Writes $\\le \\text{PIPE\\_BUF}$ (4 KB on POSIX) are guaranteed **atomic** (won't interleave mid-chunk across multiple concurrent writers)."
        ],
        workedExample: {
          title: "Tracing `ls | grep ts` Shell Pipe Creation",
          scenario:
            "A user runs `ls | grep ts` in Bash. How does the shell wire `ls`'s stdout directly to `grep`'s stdin?",
          expectedOutcome:
            "Shell calls `pipe(fd)` (`fd[0]=3, fd[1]=4`), forks Child 1 (`dup2(fd[1], 1)` -> stdout becomes pipe write; `exec ls`), and forks Child 2 (`dup2(fd[0], 0)` -> stdin becomes pipe read; `exec grep`). Shell closes both `fd[3], fd[4]` in parent so EOF propagates cleanly when `ls` exits."
        },
        visual: {
          title: "Anonymous Pipe Kernel Buffer Across `fork()`",
          caption: "Closing unused ends turns the kernel 64KB ring buffer into a clean one-way stream with EOF propagation.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "writer", title: "Writer Process", subtitle: "close(fd[0])", items: ["Writes bytes to fd[1]", "Sleeps if buffer full"], tone: "accent" },
              { id: "kbuf", title: "Kernel Pipe Buffer", subtitle: "64 KB Ring Buffer", items: ["Pure kernel RAM", "Zero disk writes"], tone: "success" },
              { id: "reader", title: "Reader Process", subtitle: "close(fd[1])", items: ["Reads bytes from fd[0]", "Gets EOF once writers close"], tone: "warn" }
            ],
            links: [
              { from: "writer", to: "kbuf", label: "write(fd[1])" },
              { from: "kbuf", to: "reader", label: "read(fd[0])" }
            ]
          },
          components: [
            { label: "fd[1] -> fd[0]", desc: "Write end feeds kernel buffer; read end consumes FIFO bytes." },
            { label: "Automatic Flow Control", desc: "Writer sleeps if buffer fills; reader sleeps if empty (no polling)." }
          ],
          walkthroughSteps: [
            "Parent creates kernel pipe `fd[0], fd[1]` BEFORE calling `fork()`.",
            "Child/Writer closes `fd[0]` and writes stream into `fd[1]`; Reader closes `fd[1]` and reads `fd[0]`.",
            "When Writer finishes and closes `fd[1]`, Reader drains remaining bytes then observes clean `EOF`."
          ]
        },
        examples: [
          {
            title: "Parent-to-Child Anonymous Pipe Message Transfer (C)",
            description: "POSIX `pipe()`, `fork()`, unused descriptor cleanup, and clean EOF termination.",
            language: "c",
            code: `#include <stdio.h>
#include <unistd.h>
#include <string.h>

int main() {
    int fd[2];
    pipe(fd); // fd[0]=read, fd[1]=write

    if (fork() == 0) { // Child: Reader
        close(fd[1]); // Critical: close unused write end!
        char buf[64];
        ssize_t n = read(fd[0], buf, sizeof(buf) - 1);
        buf[n] = '\\0';
        printf("Child read via pipe: %s\\n", buf);
        close(fd[0]);
    } else { // Parent: Writer
        close(fd[0]);
        const char *msg = "Core CS IPC Packet";
        write(fd[1], msg, strlen(msg));
        close(fd[1]); // Triggers EOF in child!
    }
    return 0;
}`,
            output: `Child read via pipe: Core CS IPC Packet`
          }
        ],
        complexity: {
          timeBest: "O(1) syscall write/read per chunk (bounded by 2 user/kernel copies)",
          timeAverage: "Kernel buffer streaming (~GB/sec pipe bandwidth)",
          timeWorst: "Blocked sleep when buffer full/empty",
          space: "Fixed kernel ring buffer (~64 KB default on Linux)",
          notes: "Requires two memory copies (user -> kernel pipe -> user), slower than zero-copy Shared Memory for huge payloads."
        },
        prosCons: {
          advantages: [
            "Built-in OS synchronization and backpressure blocking automatically",
            "Clean EOF lifecycle and composable via `dup2` standard file descriptors"
          ],
          disadvantages: [
            "Unidirectional (need 2 pipes for full-duplex bidirectional chat)",
            "Every byte pays kernel-space copy overhead compared to Shared Memory"
          ],
          useCases: [
            "Unix shell pipelines (`|`), build tools, parent/worker log streaming",
            "Named FIFOs for unrelated daemon log collectors on the same host"
          ]
        },
        examPoints: [
          "`fd[0]` is ALWAYS the **read** end; `fd[1]` is ALWAYS the **write** end.",
          "Anonymous pipes communicate ONLY between processes sharing a common ancestor (`fork()`); **Named Pipes (`mkfifo`)** connect **unrelated** processes on the same OS.",
          "Named pipe files (`p` in `ls -l`) do **not** store data on disk—the filename is strictly a rendezvous handle for an in-RAM kernel buffer!"
        ],
        relatedConceptIds: ["os-ipc-shared-mem", "os-shell-pipes-redir", "os-process-creation-term"],
        quickRevision: [
          {
            id: "qr-os-pipe-1",
            type: "Conceptual",
            question: "Why does a child reading from `pipe()` hang forever even after the parent finishes `write()`, unless the child ALSO closed `fd[1]`?",
            answer: "The kernel sends EOF to readers ONLY when the reference count of ALL open write descriptors (`fd[1]`) drops to zero—and the child itself still holds an inherited `fd[1]`!",
            explanation: "Both reader and non-writing ancestors must close unused `fd[1]` handles."
          },
          {
            id: "qr-os-pipe-2",
            type: "Comparison",
            question: "How do Anonymous Pipes differ from Named Pipes (FIFOs)?",
            answer: "Anonymous pipes exist transiently in memory only for related (`fork()`) processes; Named Pipes (`mkfifo`) have a persistent filesystem path so unrelated processes can open and communicate.",
            explanation: "Both remain kernel-buffered streams inside RAM."
          }
        ]
      },
      {
        id: "os-ipc-shared-mem",
        title: "IPC: Shared Memory (`shm_open` / `mmap`) vs Message Passing",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Inter-Process Communication",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Shared Memory IPC** maps the exact same physical RAM frames into the virtual address spaces of two independent processes so they exchange gigabytes with **zero kernel copies**, whereas **Message Passing** sends structured messages/packets through kernel queues or sockets with implicit synchronization.",
        whyItExists:
          "Streaming high-rate video frames, ML tensors, or database buffers through pipes or sockets copies bytes twice per transfer (`user -> kernel -> user`). Shared Memory eliminates all syscalls during data reads/writes once mapped.",
        howItWorks:
          "1. **Shared Memory Setup**: Process A creates a memory object (`shm_open` / `shmget`), sizes it (`ftruncate`), and calls `mmap()` to map those physical frames into its virtual page table. Process B maps the exact same handle into its own address space.\n2. **Zero-Copy Access**: Writes by A (`shmPtr[i] = val`) become immediately visible in B's CPU cache via hardware coherence—ZERO kernel intervention per byte!\n3. **Synchronization Responsibility**: Because the OS steps out after `mmap()`, applications MUST explicitly coordinate writes/reads with shared-memory **Mutexes (`PTHREAD_PROCESS_SHARED`) / Semaphores** to prevent races.\n4. **Message Passing Contrast**: Every `send()` / `recv()` enters the kernel cleanly—easier, safer, zero shared pointer bugs, and works across network hosts via Sockets!",
        keyDetails: [
          "**Speed vs Safety Trade-Off**: Shared Memory achieves peak bandwidth (zero syscall per byte after setup) but puts 100% synchronization responsibility on user code; Message Passing is safer and network-transparent.",
          "**Same-Machine Constraint**: Shared Memory works ONLY on a single physical host sharing RAM (unlike Sockets/RPC which cross networks cleanly).",
          "**Virtual Address May Differ**: Even when sharing identical physical pages, `mmap` can map them at `0x7f10...` in Process A and `0x7f90...` in Process B—never store raw absolute pointers inside shared memory; use relative offsets!"
        ],
        workedExample: {
          title: "Sending a 100 MB Frame Buffer: Pipe vs `mmap` Shared Memory",
          scenario:
            "Video Decoder Process A sends a 100 MB raw frame to Renderer Process B at 60 FPS.",
          expectedOutcome:
            "Pipes require 200 MB/frame of user<->kernel copying (12 GB/s memory copy load!). Mapping one shared 100 MB ring buffer via `shm_open + mmap` transfers frames in O(1) via a tiny atomic frame-ready semaphore (`sem_post`) with zero data copying."
        },
        visual: {
          title: "Shared Memory Mapping Shared Physical Pages Across Process Page Tables",
          caption: "Two separate virtual addresses resolve through MMU page tables onto the exact same physical RAM frame.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "pa", title: "Process A Virtual Mem", subtitle: "VA 0x7f100000", items: ["Writes pixels[i]", "Signals POSIX semaphore"], tone: "accent" },
              { id: "phys", title: "Shared Physical Frame", subtitle: "Zero Kernel Copies!", items: ["Frame 0x4000", "Mapped R/W in both PTs"], tone: "success" },
              { id: "pb", title: "Process B Virtual Mem", subtitle: "VA 0x7f800000", items: ["Waits on semaphore", "Reads same RAM instantly"], tone: "warn" }
            ],
            links: [
              { from: "pa", to: "phys", label: "mmap Page Table" },
              { from: "pb", to: "phys", label: "mmap Page Table" }
            ]
          },
          components: [
            { label: "Separate Virtual Addresses", desc: "OS guarantees isolation outside the explicitly shared region." },
            { label: "External Lock Required", desc: "Kernel only provides RAM sharing; race conditions must be prevented by semaphores." }
          ],
          walkthroughSteps: [
            "Process A creates POSIX shared segment (`shm_open`) and maps it with `mmap`.",
            "Process B attaches to the same segment name; both page tables now point to identical physical RAM frames.",
            "A writes directly into RAM with zero syscalls and signals a process-shared semaphore so B reads safely."
          ]
        },
        examples: [
          {
            title: "POSIX `shm_open` + `mmap` Shared Memory Setup Pattern (C)",
            description: "Allocates shared virtual RAM mapped directly into physical frames with clean cleanup.",
            language: "c",
            code: `#include <stdio.h>
#include <fcntl.h>
#include <sys/mman.h>
#include <unistd.h>
#include <string.h>

int main() {
    int fd = shm_open("/revizo_shm", O_CREAT | O_RDWR, 0666);
    ftruncate(fd, 4096);
    char *ptr = (char *)mmap(NULL, 4096, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);

    strcpy(ptr, "Zero-copy shared RAM!");
    printf("Mapped content: %s\\n", ptr);

    munmap(ptr, 4096);
    close(fd);
    shm_unlink("/revizo_shm");
    return 0;
}`,
            output: `Mapped content: Zero-copy shared RAM!`
          }
        ],
        complexity: {
          timeBest: "O(1) direct RAM read/write after one-time mmap setup",
          timeAverage: "Zero syscall latency per read/write",
          timeWorst: "One-time TLB/page-fault mapping cost (~microseconds)",
          space: "Single physical frame copy shared across N consumers",
          notes: "Use relative byte offsets instead of C pointers inside shared memory because base VAs differ between processes."
        },
        prosCons: {
          advantages: [
            "Highest possible local IPC throughput and lowest latency (zero kernel copy per access)",
            "Avoids duplicating giant immutable datasets across worker processes (`mmap MAP_SHARED`)"
          ],
          disadvantages: [
            "Requires manual cross-process synchronization (semaphores/atomics) to avoid races",
            "Restricted strictly to processes on the same OS host; corrupt writes impact both processes"
          ],
          useCases: [
            "Chrome browser tab compositing GPU buffers, PostgreSQL shared buffer pool, Python `multiprocessing.shared_memory`"
          ]
        },
        comparisonTable: {
          title: "Shared Memory IPC vs Message Passing (Pipes / Queues / Sockets)",
          headers: ["Dimension", "Shared Memory", "Message Passing"],
          rows: [
            ["Syscall Frequency", "Setup only (`mmap`); accesses stay in user space", "Every `send()` / `recv()` crosses kernel"],
            ["Speed / Throughput", "Fastest (memory bus speed, 0 copies)", "Slower (data copied via kernel buffers)"],
            ["Synchronization", "Manual (programmer must add locks/semaphores)", "Automatic blocking handled by OS"],
            ["Distributed Hosts", "No (same physical RAM only)", "Yes (Sockets / RPC work across network)"]
          ]
        },
        examPoints: [
          "Shared Memory **only requires kernel intervention during setup (`shm_open` / `mmap`)**, NOT during subsequent reads/writes.",
          "Shared Memory is faster for large local payloads, whereas Message Passing avoids synchronization complexity and scales across networks.",
          "Never embed raw C pointers (`int *`) inside shared memory segments unless base `mmap` addresses are fixed identically across processes—use byte offsets instead!"
        ],
        relatedConceptIds: ["os-ipc-pipes", "os-mem-paging", "os-sync-semaphores"],
        quickRevision: [
          {
            id: "qr-os-shm-1",
            type: "Comparison",
            question: "Why does Shared Memory require explicit semaphores or mutexes whereas Message Passing (`pipe` / message queue) often doesn't?",
            answer: "Shared Memory exposes raw shared RAM simultaneously to both processes without kernel mediation, whereas Message Passing serializes access inside kernel `send()`/`recv()` syscalls.",
            explanation: "Once `mmap()` finishes, the kernel is completely unaware of concurrent loads and stores."
          },
          {
            id: "qr-os-shm-2",
            type: "Conceptual",
            question: "Why do two processes mapping the SAME shared memory segment still preserve address-space isolation everywhere else?",
            answer: "Only the PTEs covering the mapped `mmap` region point to the same physical frames; all other stack/heap virtual pages map to private physical frames.",
            explanation: "The MMU enforces per-process virtual memory isolation cleanly at page granularity."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // TOPIC: DEADLOCKS
  // ===========================================================================
  {
    id: "os-t-deadlock",
    title: "5. Deadlocks: Conditions, Prevention, Banker's Algorithm & Recovery",
    moduleId: "os-mod-sync",
    moduleTitle: "Module 3 · Process Synchronization, IPC & Deadlocks",
    summary:
      "Coffman's 4 necessary conditions, Deadlock Prevention, Deadlock Avoidance with Banker's Safety Algorithm, Resource Allocation Graphs / Wait-For Graphs, and recovery.",
    concepts: [
      {
        id: "os-deadlock-conditions",
        title: "Deadlock & Coffman's Four Necessary Conditions",
        difficulty: "Beginner",
        estimatedReadMins: 5,
        subtopic: "Deadlocks",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "A **Deadlock** is a permanent standstill in which a set of two or more processes are each blocked indefinitely, waiting for a resource currently held by another process in that very same blocked set. All **four Coffman conditions** must hold simultaneously for deadlock to occur.",
        whyItExists:
          "Unlike starvation (where a low-priority process is indefinitely delayed while others still progress) or livelock (processes repeatedly yield in useless loops), deadlocked processes stop executing 100% permanently without external intervention.",
        howItWorks:
          "Coffman's 4 Necessary Conditions (**ALL FOUR MUST HOLD** simultaneously):\n1. **Mutual Exclusion**: At least one resource is non-shareable (only 1 process holds it at a time, e.g., Mutex, Tape Drive).\n2. **Hold and Wait**: A process currently holds at least one allocated resource while blocking to request additional resources held by others.\n3. **No Preemption**: Resources cannot be forcibly yanked away from a holding process; they are released only voluntarily upon completion.\n4. **Circular Wait**: There exists a closed cycle $\{P_0, P_1, \\dots, P_{n-1}\}$ where $P_0$ waits on a resource held by $P_1$, ..., and $P_{n-1}$ waits on a resource held by $P_0$.",
        keyDetails: [
          "**Necessary vs Sufficient**: For single-instance resources, a cycle in the Resource Allocation Graph (RAG) is **BOTH necessary AND sufficient** for deadlock; for **multi-instance** resources, a cycle is **necessary ONLY (not sufficient)**!",
          "**Deadlock vs Starvation**: Deadlock implies circular wait where NO process in the cycle can run; Starvation can occur even with NO deadlock (e.g., strict priority scheduling starving low-priority batch jobs).",
          "**Four Handling Strategies**: Prevention (break a condition), Avoidance (Banker's safe-state check), Detection & Recovery, or Ignorance (**Ostrich Algorithm**, used by Linux/Windows for rare application deadlocks!)."
        ],
        workedExample: {
          title: "Classic Two-Lock Circular Wait Between Thread T1 and Thread T2",
          scenario:
            "T1 calls `lock(DB)` then `lock(Cache)`. Simultaneously T2 calls `lock(Cache)` then `lock(DB)`.",
          expectedOutcome:
            "T1 holds `DB` (waiting on `Cache`); T2 holds `Cache` (waiting on `DB`). All 4 Coffman conditions hold: non-shareable mutexes (Mutual Exclusion), holding one lock while waiting (Hold & Wait), OS won't steal mutexes (No Preemption), and `T1 -> Cache -> T2 -> DB -> T1` cycle (Circular Wait). Permanent freeze!"
        },
        visual: {
          title: "Resource Allocation Graph (RAG) Cycle -> Deadlock",
          caption: "Single-instance cycle `T1 -> Cache -> T2 -> DB -> T1` guarantees permanent deadlock.",
          spec: {
            kind: "graph",
            directed: true,
            nodes: [
              { id: "t1", x: 90, y: 60, label: "T1", sub: "Thread 1", highlight: "warn" },
              { id: "db", x: 260, y: 60, label: "DB Lock", sub: "[1 instance]", highlight: "accent" },
              { id: "t2", x: 260, y: 180, label: "T2", sub: "Thread 2", highlight: "warn" },
              { id: "ca", x: 90, y: 180, label: "Cache Lock", sub: "[1 instance]", highlight: "warn" }
            ],
            edges: [
              { from: "db", to: "t1", weight: "assigned", highlight: true },
              { from: "t1", to: "ca", weight: "requests", dashed: true, highlight: true },
              { from: "ca", to: "t2", weight: "assigned", highlight: true },
              { from: "t2", to: "db", weight: "requests", dashed: true, highlight: true }
            ]
          },
          components: [
            { label: "Assignment Edge (`R -> P`)", desc: "Resource instance is currently held by Process P." },
            { label: "Request Edge (`P -> R`)", desc: "Process P is blocked waiting to acquire Resource R." }
          ],
          walkthroughSteps: [
            "Solid arrows show `DB -> T1` (T1 owns DB) and `Cache -> T2` (T2 owns Cache).",
            "Dashed arrows show `T1 -> Cache` and `T2 -> DB` blocked waiting.",
            "Because each resource has 1 instance, this closed cycle proves permanent Deadlock."
          ]
        },
        examples: [
          {
            title: "Deadlocking Lock Order vs Fixed Global Ordering (Java)",
            description: "Reproducing an AB-BA mutex deadlock and showing exact lock-ordering fix.",
            language: "java",
            code: `public class DeadlockFixedDemo {
    static final Object lockA = new Object();
    static final Object lockB = new Object();

    // Always lock by consistent identity hash / rank -> breaks Circular Wait!
    static void safeTransfer(Object first, Object second) {
        int id1 = System.identityHashCode(first);
        int id2 = System.identityHashCode(second);
        Object outer = id1 <= id2 ? first : second;
        Object inner = id1 <= id2 ? second : first;
        synchronized (outer) {
            synchronized (inner) {
                System.out.println(Thread.currentThread().getName() + " completed safely!");
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(() -> safeTransfer(lockA, lockB), "T1");
        Thread t2 = new Thread(() -> safeTransfer(lockB, lockA), "T2");
        t1.start(); t2.start();
        t1.join(); t2.join();
    }
}`,
            output: `T1 completed safely!
T2 completed safely!`
          }
        ],
        complexity: {
          timeBest: "N/A (state condition)",
          timeAverage: "RAG cycle detection is O(V + E)",
          timeWorst: "O(V + E) graph traversal",
          space: "O(V + E) dependency graph",
          notes: "If zero resources are available vs k processes needing up to max_i units, minimum safe units = sum(max_i - 1) + 1."
        },
        prosCons: {
          advantages: [
            "Knowing all 4 Coffman conditions lets engineers eliminate deadlocks structurally by breaking ANY ONE condition"
          ],
          disadvantages: [
            "Once entered, deadlocked OS/DB transactions stay frozen forever until external kill/rollback"
          ],
          useCases: [
            "Lock hierarchy verification in RDBMS transaction engines, kernel locks, and Java microservices"
          ]
        },
        examPoints: [
          "Deadlock **requires ALL 4 Coffman conditions** simultaneously: **Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait**.",
          "**Pigeonhole Minimum Resource Formula**: If $P$ processes each need at most $M$ units of a single resource type, deadlock is **impossible** once total resources $R \\ge P(M - 1) + 1$!",
          "In a Resource Allocation Graph: **Cycle in single-instance RAG = definite deadlock**; **Cycle in multi-instance RAG = possible deadlock (must check availability)**."
        ],
        relatedConceptIds: ["os-deadlock-prevention", "os-deadlock-bankers", "os-deadlock-detection"],
        quickRevision: [
          {
            id: "qr-os-dl-1",
            type: "Technical",
            question: "3 processes each require a maximum of 4 units of resource R to complete. What is the minimum number of units of R needed to guarantee **deadlock freedom**?",
            answer: "`3 * (4 - 1) + 1 = 10` units.",
            explanation: "Worst case: all 3 hold 3 units each (9 total) without completing; adding 1 more unit (10) guarantees at least one process hits 4, finishes, and releases all 4!"
          },
          {
            id: "qr-os-dl-2",
            type: "Conceptual",
            question: "Is a cycle in a Resource Allocation Graph ALWAYS a guarantee of deadlock when resource types have multiple identical instances?",
            answer: "**No** — a cycle is necessary, NOT sufficient! Another process outside the cycle might release an extra instance that satisfies one cycle member.",
            explanation: "Only when every resource in the cycle has a **single instance** does a cycle prove deadlock."
          }
        ]
      },
      {
        id: "os-deadlock-prevention",
        title: "Deadlock Prevention (Breaking Coffman Conditions)",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Deadlocks",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Deadlock Prevention** guarantees structurally that a deadlock can NEVER occur by designing the system so that at least one of Coffman's four necessary conditions (**Mutual Exclusion, Hold and Wait, No Preemption, or Circular Wait**) is always false.",
        whyItExists:
          "Dynamic avoidance (Banker's Algorithm) requires knowing maximum resource claims up front, which real software rarely knows. Static prevention rules—especially **total lock ordering**—guarantee deadlock freedom cleanly at design time.",
        howItWorks:
          "Evaluate breaking each of the 4 conditions:\n1. **Break Mutual Exclusion**: Make resources shareable (e.g., Read-Only files, print spoolers). *Limitation*: Impossible for intrinsically non-shareable locks/mutexes!\n2. **Break Hold & Wait**: Require processes to request ALL needed resources atomically up front, OR release all held resources before requesting more. *Drawback*: Low resource utilization and risk of starvation.\n3. **Break No Preemption**: If a process holding $R_1$ requests busy $R_2$, forcibly release $R_1$ (via rollback or `tryLock()` backoff!). Works great for CPU registers/RAM pages; bad for printers.\n4. **Break Circular Wait (MOST PRACTICAL!)**: Assign a strict unique numeric ID $F(R)$ to every resource and forbid requesting any resource with ID $\\le$ currently held IDs.",
        keyDetails: [
          "**Circular Wait Ordering Proof**: If a cycle $P_0 \\to P_1 \\to \\dots \\to P_0$ existed under ascending rule, we'd have $F(R_0) < F(R_1) < \\dots < F(R_0)$ -> strict mathematical contradiction!",
          "**`tryLock()` Backoff**: Using `lock2.tryLock()` -> failing -> unlocking `lock1` cleanly breaks **Hold & Wait / No Preemption** (though random jitter is needed to avoid Livelock!).",
          "**Practical Industry Standard**: Breaking **Circular Wait** via canonical lock hierarchy (`Order Lock -> Inventory Lock -> Account Lock`) is the #1 technique in kernels (Linux `lockdep`) and backend services."
        ],
        workedExample: {
          title: "Preventing Bank Transfer Deadlock (`transfer(from, to)`) via Canonical Ordering",
          scenario:
            "Thread 1 executes `transfer(Account_101, Account_205)` while Thread 2 executes `transfer(Account_205, Account_101)`.",
          expectedOutcome:
            "Instead of locking `from` then `to`, sort by account ID: BOTH Thread 1 and Thread 2 ALWAYS lock `Account_101` first, then `Account_205`! Circular Wait is mathematically impossible."
        },
        visual: {
          title: "Canonical Resource Ordering Eliminates Cycles",
          caption: "Enforcing `lock(minID) -> lock(maxID)` forces all dependency edges strictly left-to-right (a DAG).",
          spec: {
            kind: "graph",
            directed: true,
            nodes: [
              { id: "r1", x: 70, y: 110, label: "ID 101", sub: "Acquire 1st", highlight: "success" },
              { id: "r2", x: 200, y: 110, label: "ID 205", sub: "Acquire 2nd", highlight: "accent" },
              { id: "r3", x: 330, y: 110, label: "ID 390", sub: "Acquire 3rd", highlight: "warn" }
            ],
            edges: [
              { from: "r1", to: "r2", weight: "allowed (101 < 205)", highlight: true },
              { from: "r2", to: "r3", weight: "allowed (205 < 390)", highlight: true }
            ]
          },
          components: [
            { label: "Total Ordering F(R)", desc: "A DAG of allowed acquisition paths forbids backwards edges like `205 -> 101`." },
            { label: "lockdep Runtime Verifier", desc: "Linux kernel checks lock acquisition graphs dynamically to flag violations early." }
          ],
          walkthroughSteps: [
            "Assign immutable comparable IDs (`101 < 205 < 390`) to all lockable resources.",
            "Any operation needing `(205, 101)` sorts targets first to request `101` before `205`.",
            "Wait graph remains a strict Directed Acyclic Graph (DAG)—cycles and deadlocks can never form."
          ]
        },
        examples: [
          {
            title: "Deadlock-Free Bank Account Transfer Using Canonical Ordering (Java)",
            description: "Locks lower-ID account before higher-ID account cleanly (with tie-breaker lock for hash collisions).",
            language: "java",
            code: `public class OrderedTransfer {
    static class Account {
        final int id;
        int balance;
        Account(int id, int bal) { this.id = id; this.balance = bal; }
    }

    static void transfer(Account from, Account to, int amt) {
        Account first = from.id < to.id ? from : to;
        Account second = from.id < to.id ? to : from;

        synchronized (first) {
            synchronized (second) {
                if (from.balance >= amt) {
                    from.balance -= amt;
                    to.balance += amt;
                }
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(101, 500), b = new Account(205, 500);
        Thread t1 = new Thread(() -> transfer(a, b, 100));
        Thread t2 = new Thread(() -> transfer(b, a, 50));
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("a=" + a.balance + ", b=" + b.balance);
    }
}`,
            output: `a=450, b=550`
          }
        ],
        complexity: {
          timeBest: "O(k log k) sorting k locks before acquiring",
          timeAverage: "Zero runtime deadlock-detection overhead",
          timeWorst: "O(k log k)",
          space: "O(1)",
          notes: "Beware Livelock when using timed backoff without randomized jitter."
        },
        prosCons: {
          advantages: [
            "Strongest guarantee: deadlocks are mathematically eliminated with minimal runtime cost",
            "Works without predicting future maximum claims (unlike Banker's Algorithm)"
          ],
          disadvantages: [
            "Breaking Hold & Wait lowers concurrency when locks are grabbed eagerly up front",
            "Circular-wait ordering breaks if a function must acquire an unforeseen lock of lower rank midway"
          ],
          useCases: [
            "Linux kernel lock hierarchy (`inode -> page -> buffer`), Java distributed lock managers, SQL row locking"
          ]
        },
        examPoints: [
          "Breaking **Circular Wait** via strict global numeric resource ordering is the **most practical prevention method** in real systems.",
          "Breaking **Mutual Exclusion** is generally NOT feasible for inherently non-shareable locks or printers.",
          "Breaking **Hold & Wait** via atomic up-front acquisition risks **low resource utilization** and **starvation**."
        ],
        relatedConceptIds: ["os-deadlock-conditions", "os-deadlock-bankers", "os-sync-classics"],
        quickRevision: [
          {
            id: "qr-os-prev-1",
            type: "Conceptual",
            question: "Which of Coffman's four conditions is eliminated by assigning every lock an ID and requiring locks to be acquired strictly in increasing ID order?",
            answer: "**Circular Wait**.",
            explanation: "Increasing numbers cannot wrap back around to form a closed cycle `id_0 < id_1 < ... < id_0`."
          },
          {
            id: "qr-os-prev-2",
            type: "Technical",
            question: "What concurrency hazard can occur if two threads both release their first lock upon `tryLock()` failure and retry at the exact same deterministic interval?",
            answer: "**Livelock** — both threads stay busy running and yielding forever without completing useful work!",
            explanation: "Adding randomized exponential backoff jitter breaks livelock symmetry."
          }
        ]
      },
      {
        id: "os-deadlock-bankers",
        title: "Deadlock Avoidance & Banker's Algorithm (`Available`, `Need`, Safety Check)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Deadlocks",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Deadlock Avoidance** dynamically evaluates every incoming resource request before granting it, using **Dijkstra's Banker's Algorithm** to ensure the system stays in a **Safe State**—meaning there exists at least one execution sequence $\\langle P_{i_1}, \\dots, P_{i_n} \\rangle$ in which every process can satisfy its remaining `Need` and terminate.",
        whyItExists:
          "Deadlock Prevention can restrict concurrency too aggressively. Deadlock Avoidance grants overlapping requests freely as long as enough total resources exist to avoid getting painted into an inescapable corner.",
        howItWorks:
          "Given $n$ processes and $m$ resource types:\n1. **Compute Need Matrix**: `Need[i][j] = Max[i][j] - Allocation[i][j]`.\n2. **Safety Algorithm**:\n   - Initialize `Work = Available`, `Finish[i] = false` for all $i$.\n   - Find an unfinished process $i$ such that `Need[i] <= Work` (element-wise for every resource).\n   - Pretend $P_i$ runs to completion and returns ALL its allocated resources: `Work += Allocation[i]; Finish[i] = true;`.\n   - Repeat! If all `Finish[i] == true`, the state is **SAFE**; otherwise **UNSAFE** (note: unsafe doesn't mean already deadlocked, just that deadlock *could* happen!).\n3. **Resource-Request Step** for `Request[i]`: Check `Request[i] <= Need[i]` and `Request[i] <= Available`; tentatively update `Available -= Request`, `Allocation += Request`, `Need -= Request`, and run Safety Algorithm. Grant ONLY if SAFE; otherwise roll back and block $P_i$!",
        keyDetails: [
          "**Safe vs Unsafe State Trap**: **Every Deadlock state is Unsafe**, AND **Every Safe state guarantees NO Deadlock** — BUT an **Unsafe state is NOT guaranteed to deadlock** (a process might release early before asking for its declared `Max`)!",
          "**Need Formula**: `Need = Max - Allocation`. Never forget subtracting `Allocation` first!",
          "**Practical Limit**: Banker's Algorithm runs in $O(m \\cdot n^2)$ per request and requires static `Max` claims + fixed process count—mostly used as an OS exam benchmark and conceptual model rather than general kernels."
        ],
        workedExample: {
          title: "Running Banker's Safety Check on 3 Processes (`Total R = [10, 5, 7]`)",
          scenario:
            "Suppose `Available = [3, 3, 2]`. Processes hold & max:\n- P0: Alloc `[0,1,0]`, Max `[7,5,3]` -> Need `[7,4,3]`\n- P1: Alloc `[2,0,0]`, Max `[3,2,2]` -> Need `[1,2,2]`\n- P2: Alloc `[3,0,2]`, Max `[9,0,2]` -> Need `[6,0,0]`",
          expectedOutcome:
            "Check `Available [3,3,2]`: `P1` needs `[1,2,2] <= [3,3,2]`! Run `P1` first -> `Work = [3,3,2] + [2,0,0] = [5,3,2]`. Now check `[6,0,0]` or `[7,4,3]`: wait—neither fits `[5,3,2]`! Notice that if `P3` existed holding `[2,1,1]`, adding it yields `[7,4,3]`; in this 3-process slice, **`[P1]` alone cannot free enough for `P0` or `P2` -> UNSAFE STATE!** Wait—let's trace the classic full 5-process safe sequence (`P1 -> P3 -> P4 -> P2 -> P0`) in our worked step visual and code!"
        },
        visual: {
          title: "Banker's Safety Algorithm Stepwise Execution",
          caption: "Simulating completion of feasible processes progressively expands `Work` until every process finishes.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Compute Need = Max - Alloc",
                statusNote: "Available Work = [3, 3, 2]",
                cells: [
                  { label: "P0 Need [7,4,3]", highlight: "dim" },
                  { label: "P1 Need [1,2,2]", highlight: "success" },
                  { label: "P2 Need [6,0,0]", highlight: "dim" },
                  { label: "P3 Need [0,1,1]", highlight: "success" },
                  { label: "P4 Need [4,3,1]", highlight: "dim" }
                ]
              },
              {
                stepTitle: "2. Run P1 then P3",
                statusNote: "Work: [3,3,2] + P1[2,0,0] = [5,3,2] + P3[2,1,1] = [7,4,3]",
                cells: [
                  { label: "P1 Done ✓", highlight: "success" },
                  { label: "P3 Done ✓", highlight: "success" },
                  { label: "Work = [7,4,3]", highlight: "accent" }
                ]
              },
              {
                stepTitle: "3. Finish P4 -> P2 -> P0",
                statusNote: "All Finish[] == true -> Safe Sequence <P1, P3, P4, P2, P0>!",
                cells: [
                  { label: "P4 Done ✓", highlight: "success" },
                  { label: "P2 Done ✓", highlight: "success" },
                  { label: "P0 Done ✓ (SAFE!)", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Work Vector", desc: "Simulates freed resources piling up as feasible processes exit cleanly." },
            { label: "Safe Sequence", desc: "Existence of EVEN ONE full sequence guarantees zero deadlock risk." }
          ],
          walkthroughSteps: [
            "Compute `Need = Max - Alloc` for every process.",
            "Pick `P1` (`[1,2,2] <= [3,3,2]`), finish it, reclaim `[2,0,0]` into `Work = [5,3,2]`.",
            "Pick `P3` (`[0,1,1] <= [5,3,2]`), finish (`Work = [7,4,3]`), then cleanly complete `P4`, `P2`, `P0`!"
          ]
        },
        examples: [
          {
            title: "Banker's Safety Algorithm Verification (Java)",
            description: "Complete `isSafeState()` routine verifying Silberschatz's 5-process banker dataset.",
            language: "java",
            code: `import java.util.*;

public class BankersAlgorithm {
    public static List<Integer> findSafeSequence(int[][] alloc, int[][] max, int[] avail) {
        int n = alloc.length, m = avail.length;
        int[][] need = new int[n][m];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                need[i][j] = max[i][j] - alloc[i][j];

        int[] work = avail.clone();
        boolean[] finish = new boolean[n];
        List<Integer> seq = new ArrayList<>();

        while (seq.size() < n) {
            boolean progressed = false;
            for (int i = 0; i < n; i++) {
                if (!finish[i]) {
                    boolean canRun = true;
                    for (int j = 0; j < m; j++)
                        if (need[i][j] > work[j]) { canRun = false; break; }
                    if (canRun) {
                        for (int j = 0; j < m; j++) work[j] += alloc[i][j];
                        finish[i] = true;
                        seq.add(i);
                        progressed = true;
                    }
                }
            }
            if (!progressed) return List.of(); // UNSAFE!
        }
        return seq;
    }

    public static void main(String[] args) {
        int[][] alloc = {{0,1,0}, {2,0,0}, {3,0,2}, {2,1,1}, {0,0,2}};
        int[][] max   = {{7,5,3}, {3,2,2}, {9,0,2}, {2,2,2}, {4,3,3}};
        int[] avail   = {3, 3, 2};
        System.out.println("Safe sequence: " + findSafeSequence(alloc, max, avail));
    }
}`,
            output: `Safe sequence: [1, 3, 4, 0, 2]`
          }
        ],
        complexity: {
          timeBest: "O(m * n) if sequence matches indices in one pass",
          timeAverage: "O(m * n^2) for n processes and m resource types",
          timeWorst: "O(m * n^2)",
          space: "O(n * m) Need + Alloc matrices",
          notes: "Note that multiple valid safe sequences (like <P1, P3, P4, P0, P2> or <P1, P3, P4, P2, P0>) can exist for the same state."
        },
        prosCons: {
          advantages: [
            "Allows higher resource utilization than conservative Deadlock Prevention",
            "Mathematically guarantees zero deadlocks while keeping allocations safe"
          ],
          disadvantages: [
            "Requires knowing each process's maximum resource demand in advance",
            "O(m * n^2) overhead per resource allocation syscall makes it impractical for general-purpose OS kernels"
          ],
          useCases: [
            "Exam questions on Safety State verification, deterministic embedded/avionics schedulers"
          ]
        },
        examPoints: [
          "Banker's Algorithm runs in **$O(m \\cdot n^2)$** time for $n$ processes and $m$ resource types.",
          "Remember: **Unsafe != Deadlock!** An unsafe state simply means the OS can no longer *prevent* processes from reaching deadlock if they claim their worst-case `Max` concurrently.",
          "When checking a `Request[i]`: check `Request <= Need` FIRST (error if exceeds declared `Max`), check `Request <= Available` SECOND (block/wait if busy), THEN run Safety Check on tentative allocation."
        ],
        relatedConceptIds: ["os-deadlock-conditions", "os-deadlock-prevention", "os-deadlock-detection"],
        quickRevision: [
          {
            id: "qr-os-bank-1",
            type: "Conceptual",
            question: "If Banker's Safety Algorithm reports the system is currently in an **Unsafe State**, does that mean a deadlock HAS already occurred?",
            answer: "**No** — an unsafe state means a deadlock **might** occur if remaining processes simultaneously request up to their `Max`.",
            explanation: "A process could terminate early using fewer resources than its declared `Max`, returning resources cleanly."
          },
          {
            id: "qr-os-bank-2",
            type: "Technical",
            question: "What is the time complexity of Banker's Safety Check for $n$ processes and $m$ resource types?",
            answer: "**$O(m \\cdot n^2)$**",
            explanation: "Up to $n$ passes scanning up to $n$ unfinished processes, comparing $m$-element resource vectors."
          }
        ]
      },
      {
        id: "os-deadlock-detection",
        title: "Deadlock Detection (Wait-For Graph) & Recovery",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Deadlocks",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Deadlock Detection & Recovery** permits processes to allocate locks freely without prevention or Banker checks, periodically scans a **Wait-For Graph (WFG)** (single-instance) or matrix reduction (multi-instance) to detect cycles, and resolves detected deadlocks via victim termination or resource preemption.",
        whyItExists:
          "RDBMS engines (PostgreSQL, MySQL InnoDB, Oracle) cannot forbid arbitrary lock orders in user SQL transactions. Instead, they allow locks dynamically and run a background Wait-For Graph deadlock detector to roll back one victim transaction automatically!",
        howItWorks:
          "1. **Wait-For Graph (Single-Instance)**: Collapse resource nodes from RAG so edge $P_i \\to P_j$ exists whenever $P_i$ waits for a lock held by $P_j$. Run DFS cycle detection in $O(V + E)$.\n2. **Multi-Instance Detection Matrix**: Same loop as Banker's using current `Request` (instead of `Max`!): if any processes remain stuck (`Finish[i] == false`), those exact stuck processes are **currently deadlocked**!\n3. **Recovery Options**:\n   - **Process/Tx Termination**: Kill/roll back ALL deadlocked processes OR abort lowest-cost **victim** one-by-one until cycle breaks (choosing victim by priority, progress made, locks held).\n   - **Resource Preemption**: Roll back process state to checkpoint and reclaim resource (**beware starvation** if same victim keeps getting picked—include rollback count in victim cost!).",
        keyDetails: [
          "**Multi-Instance vs Single-Instance**: Cycle in **Wait-For Graph** proves deadlock ONLY for single-instance locks (like SQL row locks / mutexes); multi-instance detection runs the `Allocation + Request` matrix check.",
          "**InnoDB / PostgreSQL Standard**: Databases detect cycles in real time (`deadlock_timeout = 1s` in Postgres) and abort the transaction with fewer undo logs / writes.",
          "**Ostrich Algorithm**: General desktop OSes (Linux/macOS/Windows) ignore rare OS-level process deadlocks and rely on user kills because continuous global WFG checks cost too much overhead."
        ],
        workedExample: {
          title: "MySQL InnoDB Deadlock Detection & Victim Rollback",
          scenario:
            "Tx1 updated 50 rows and waits on Row 99 held by Tx2. Tx2 updated 1 row (`Row 99`) and waits on Row 1 held by Tx1.",
          expectedOutcome:
            "InnoDB Wait-For Graph spots cycle `Tx1 -> Tx2 -> Tx1` immediately, compares undo log weights (`50` vs `1`), aborts **Tx2** as cheapest victim (`ERROR 1213 Deadlock found`), and lets Tx1 commit cleanly."
        },
        visual: {
          title: "RAG Collapsing into Wait-For Graph Cycle Detection",
          caption: "Removing intermediate single-instance resource boxes reduces detection cleanly to DFS cycle search.",
          spec: {
            kind: "graph",
            directed: true,
            nodes: [
              { id: "p1", x: 90, y: 90, label: "Tx 1", sub: "50 writes", highlight: "accent" },
              { id: "p2", x: 260, y: 90, label: "Tx 2", sub: "1 write (Victim!)", highlight: "warn" },
              { id: "p3", x: 175, y: 185, label: "Tx 3", sub: "waiting on Tx 1" }
            ],
            edges: [
              { from: "p1", to: "p2", weight: "waits", highlight: true },
              { from: "p2", to: "p1", weight: "waits (CYCLE!)", highlight: true },
              { from: "p3", to: "p1", weight: "waits", dashed: true }
            ]
          },
          components: [
            { label: "Cycle {Tx1, Tx2}", desc: "DFS back-edge reveals active deadlock immediately." },
            { label: "Victim Selection", desc: "Aborts Tx2 (smallest rollback cost), freeing Tx1 and then Tx3 cleanly." }
          ],
          walkthroughSteps: [
            "Detector builds directed Wait-For Graph edges `Waiter -> Holder`.",
            "DFS detects back-edge `Tx2 -> Tx1` inside `Tx1 <-> Tx2` cycle.",
            "Rollback aborts cheapest victim (`Tx2`), dissolving the cycle so `Tx1` commits and unblocks `Tx3`."
          ]
        },
        examples: [
          {
            title: "Wait-For Graph DFS Cycle Detector (Java)",
            description: "O(V + E) 3-color DFS detecting deadlocked wait cycles across transactions.",
            language: "java",
            code: `import java.util.*;

public class WaitForGraphDetector {
    // state: 0=unvisited, 1=visiting (active DFS stack), 2=done
    static boolean hasCycle(Map<Integer, List<Integer>> wfg, int u, int[] state) {
        state[u] = 1;
        for (int v : wfg.getOrDefault(u, List.of())) {
            if (state[v] == 1) return true; // Back-edge => Deadlock cycle!
            if (state[v] == 0 && hasCycle(wfg, v, state)) return true;
        }
        state[u] = 2;
        return false;
    }

    public static void main(String[] args) {
        Map<Integer, List<Integer>> wfg = new HashMap<>();
        wfg.put(1, List.of(2));
        wfg.put(2, List.of(1)); // Tx1 <-> Tx2 deadlock
        wfg.put(3, List.of(1));
        int[] state = new int[4];
        System.out.println("Deadlock detected: " + hasCycle(wfg, 1, state));
    }
}`,
            output: `Deadlock detected: true`
          }
        ],
        complexity: {
          timeBest: "O(V + E) Wait-For Graph DFS",
          timeAverage: "O(V + E) single-instance; O(m * n^2) multi-instance matrix",
          timeWorst: "O(m * n^2)",
          space: "O(V + E)",
          notes: "Running detection on every lock acquisition is fast for small graphs; heavy systems run it on a periodic timer (e.g., after wait > 1s)."
        },
        prosCons: {
          advantages: [
            "Allows maximum concurrency with zero artificial lock-ordering or Max-claim requirements",
            "Automatically recovers SQL transactions via clean ACID rollback"
          ],
          disadvantages: [
            "Requires expensive rollback mechanisms (undo logs) or risks losing process work",
            "Repeatedly picking the same victim causes starvation unless rollback counts weigh into cost"
          ],
          useCases: [
            "MySQL InnoDB, PostgreSQL, SQL Server Lock Managers (`dbms-tx-deadlock`)"
          ]
        },
        examPoints: [
          "Notice Wait-For Graph applies ONLY when **each resource type has 1 instance** (like individual row locks or mutexes).",
          "Banker's Algorithm checks `Need <= Work` using worst-case future `Max`; Multi-Instance **Detection** checks actual current **`Request <= Work`**.",
          "Victim preemption must factor **number of prior rollbacks** into its victim selection cost to prevent **starvation**."
        ],
        relatedConceptIds: ["os-deadlock-bankers", "dbms-tx-deadlock", "dsa-graph-cycle-detection"],
        quickRevision: [
          {
            id: "qr-os-det-1",
            type: "Comparison",
            question: "How does a **Wait-For Graph (WFG)** differ from a **Resource Allocation Graph (RAG)**?",
            answer: "A WFG removes all resource nodes from a single-instance RAG and draws direct edges `P_i -> P_j` whenever $P_i$ waits on a resource currently held by $P_j$.",
            explanation: "Both processes and edges shrink into an $O(V + E)$ pure process-dependency digraph."
          },
          {
            id: "qr-os-det-2",
            type: "Conceptual",
            question: "When selecting a deadlock victim for rollback/preemption, why must you avoid purely always choosing the smallest process ID or newest thread without tracking rollback history?",
            answer: "Because the exact same process could repeatedly get chosen and killed on restart, causing **starvation**.",
            explanation: "Counting prior rollbacks inside the victim cost function protects liveness."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 4: MEMORY MANAGEMENT & VIRTUAL MEMORY
  // ===========================================================================
  {
    id: "os-t-memory",
    title: "6. Memory Management, Paging, TLB & Page Replacement",
    moduleId: "os-mod-memory",
    moduleTitle: "Module 4 · Memory Management & Virtual Memory",
    summary:
      "Contiguous allocation (First/Best/Worst Fit) and internal/external fragmentation, non-contiguous Paging & Page Tables, TLB & EMAT calculation, Multi-level/Inverted page tables, Segmentation, Demand Paging, Page Replacement (FIFO, Optimal, LRU & Belady's Anomaly), and Thrashing.",
    concepts: [
      {
        id: "os-mem-contiguous",
        title: "Contiguous Allocation (First/Best/Worst Fit) & Fragmentation",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Memory Allocation",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Contiguous Memory Allocation** loads each process into a single unbroken block of physical RAM using `base` + `limit` hardware registers, selecting free holes via **First Fit**, **Best Fit**, or **Worst Fit**—inevitably suffering **External** or **Internal Fragmentation**.",
        whyItExists:
          "Before Paging hardware existed, placing an entire program contiguously simplified address relocation (`PA = base + LA` if `LA < limit`). Understanding why contiguous allocation fragments memory explains why modern OSes evolved to **Paging**.",
        howItWorks:
          "1. **Placement Strategies** for allocating request size $S$ from free holes:\n   - **First Fit**: Pick the **first** hole $\\ge S$ from the start (fastest search, leaves tiny holes near front).\n   - **Best Fit**: Pick the **smallest** hole $\\ge S$ (minimizes leftover size, scans full list unless heap/tree sorted, creates unusable microscopic crumbs!).\n   - **Worst Fit**: Pick the **largest** hole $\\ge S$ (leaves large usable leftovers, fragments big holes fast).\n2. **External Fragmentation**: Total free RAM sums to $\\ge S$, yet no single *contiguous* hole is large enough! Solved via **Compaction** (expensive copying) or **Paging**.\n3. **Internal Fragmentation**: Fixed partitions or page boundaries allocate slightly MORE memory than requested; unused bytes *inside* an assigned block go wasted.",
        keyDetails: [
          "**50-Percent Rule (Knuth)**: Under First Fit, given $N$ allocated blocks, roughly **$0.5 N$ blocks are lost to External Fragmentation** (~1/3 of RAM unusable!).",
          "**First Fit vs Best Fit Exam Question**: In practice **First Fit** is usually **fastest AND just as good as Best Fit**, because Best Fit creates tiny slivers too small for almost any request!",
          "**Fixed Partitions = Internal Fragmentation; Variable Partitions = External Fragmentation** (Paging eliminates External Fragmentation completely, keeping only half a page on average of Internal Fragmentation!)."
        ],
        workedExample: {
          title: "First Fit vs Best Fit vs Worst Fit on Holes `[100 KB, 500 KB, 200 KB, 300 KB, 600 KB]`",
          scenario:
            "Allocate incoming processes in order: `P1 = 212 KB`, `P2 = 417 KB`, `P3 = 112 KB`, `P4 = 426 KB`.",
          expectedOutcome:
            "**First Fit**: `212->500 (left 288)`, `417->600 (left 183)`, `112->288 (left 176)`, `426->FAILS!`. **Best Fit**: `212->300 (88)`, `417->500 (83)`, `112->200 (88)`, `426->600 (174)` -> **ALL 4 FIT!** **Worst Fit**: `212->600 (388)`, `417->500 (83)`, `112->388 (276)`, `426->FAILS!`."
        },
        visual: {
          title: "First Fit vs Best Fit Placement on Variable Memory Holes",
          caption: "Best Fit preserves the single 600 KB hole so P4 (426 KB) succeeds while First Fit fails via External Fragmentation.",
          spec: {
            kind: "memory-array",
            cells: [
              { index: "Hole 1 (100K)", value: "Free 100K", highlight: "dim" },
              { index: "Hole 2 (500K)", value: "P2: 417K (83K waste)", highlight: "accent" },
              { index: "Hole 3 (200K)", value: "P3: 112K (88K waste)", highlight: "accent" },
              { index: "Hole 4 (300K)", value: "P1: 212K (88K waste)", highlight: "success" },
              { index: "Hole 5 (600K)", value: "P4: 426K fits!", highlight: "warn" }
            ],
            pointers: [{ label: "Best Fit preserves 600K!", cellIndex: 4, color: "warn" }]
          },
          components: [
            { label: "External Fragmentation", desc: "When First Fit splits `500K -> 288K` and `600K -> 183K`, `426K` fails despite `100+183+176+200+300 > 900K` free!" },
            { label: "Limit Register Check", desc: "MMU checks `LA < limit` on every access before computing `base + LA`." }
          ],
          walkthroughSteps: [
            "Best Fit scans holes `[100, 500, 200, 300, 600]` for smallest hole >= request.",
            "Places `P1 (212)` in `300`, `P2 (417)` in `500`, and `P3 (112)` in `200`, leaving the `600K` hole untouched.",
            "`P4 (426K)` fits cleanly into `600K`, whereas First Fit wasted `500K` and `600K` early and failed on `P4`!"
          ]
        },
        examples: [
          {
            title: "Simulating First Fit, Best Fit & Worst Fit Allocator (Java)",
            description: "Computes exact partition allocations across standard exam workloads.",
            language: "java",
            code: `import java.util.Arrays;

public class ContiguousFitDemo {
    static void bestFit(int[] holes, int[] procs) {
        int[] rem = holes.clone();
        for (int p : procs) {
            int bestIdx = -1;
            for (int i = 0; i < rem.length; i++) {
                if (rem[i] >= p && (bestIdx == -1 || rem[i] < rem[bestIdx])) bestIdx = i;
            }
            if (bestIdx != -1) {
                System.out.println("Proc " + p + "KB -> Hole " + bestIdx + " (rem=" + (rem[bestIdx] - p) + "KB)");
                rem[bestIdx] -= p;
            } else {
                System.out.println("Proc " + p + "KB -> EXTERNAL FRAGMENTATION FAIL!");
            }
        }
    }

    public static void main(String[] args) {
        bestFit(new int[]{100, 500, 200, 300, 600}, new int[]{212, 417, 112, 426});
    }
}`,
            output: `Proc 212KB -> Hole 3 (rem=88KB)
Proc 417KB -> Hole 1 (rem=83KB)
Proc 112KB -> Hole 2 (rem=88KB)
Proc 426KB -> Hole 4 (rem=174KB)`
          }
        ],
        complexity: {
          timeBest: "First Fit: O(1) first big hole; Best Fit: O(H) scan",
          timeAverage: "O(H) for H free holes (O(log H) with segregated size trees)",
          timeWorst: "O(H)",
          space: "O(1) base/limit pair per active process",
          notes: "Compaction takes O(RAM_used) copying and pauses all executing user processes."
        },
        prosCons: {
          advantages: [
            "Ultra-simple MMU translation: single adder (`PA = base + LA`) and comparator (`LA < limit`)"
          ],
          disadvantages: [
            "Severe **External Fragmentation** wastes ~1/3 of RAM unless expensive Compaction pauses the OS",
            "Growing a process's heap/stack beyond its fixed contiguous bounds forces copying the entire process"
          ],
          useCases: [
            "User-space `malloc` free-lists (with segregated size classes), DMA hardware ring buffers",
            "Motivating historical foundation before hardware **Paging** took over all modern OSes"
          ]
        },
        examPoints: [
          "**Internal Fragmentation** = wasted bytes *inside* an allocated unit (e.g., unused half of last 4 KB Page, or fixed partitions).",
          "**External Fragmentation** = free bytes scattered between allocations in blocks too small to satisfy a contiguous request (Paging removes **ALL** external fragmentation!).",
          "**Compaction** solves external fragmentation ONLY if addresses use **dynamic execution-time binding** (`base + limit`), NOT compile-time absolute addresses!"
        ],
        relatedConceptIds: ["os-mem-paging", "os-mem-segmentation", "dsa-prog-dynamic-memory"],
        quickRevision: [
          {
            id: "qr-os-cont-1",
            type: "Comparison",
            question: "Which type of fragmentation does **Paging** eliminate completely, and which type can still exist slightly?",
            answer: "Paging completely eliminates **External Fragmentation**; it retains minor **Internal Fragmentation** (averaging half a page frame per process).",
            explanation: "Because any free physical frame can back any logical page, contiguous holes are no longer needed—only the final partially filled page wastes internal bytes."
          },
          {
            id: "qr-os-cont-2",
            type: "Technical",
            question: "Why does **Best Fit** often degrade future allocations worse than **First Fit** in long-running heaps?",
            answer: "Best Fit consistently leaves microscopic leftover crumbs (`1–16 bytes`) scattered throughout memory that almost no future request can ever reuse.",
            explanation: "Unless adjacent free blocks coalesce cleanly, Best Fit maximizes tiny unallocatable fragments."
          }
        ]
      },
      {
        id: "os-mem-paging",
        title: "Paging, Page Tables & Logical-to-Physical Translation",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Paging & Address Translation",
        syllabusTags: ["Operating Systems Core"],
        interactiveType: "paging-mmu",
        definition:
          "**Paging** is a non-contiguous memory management scheme that chops logical process memory into equal-sized **Pages** ($2^d$ bytes) and physical RAM into identical-sized **Frames**, translating every CPU logical address `(Page Number p, Offset d)` through a **Page Table** into physical address `(Frame Number f, Offset d)`.",
        whyItExists:
          "Paging completely eliminates **External Fragmentation** and compaction pauses—any scattered free physical frame anywhere in RAM can back a process's logical pages seamlessly without relocating code or data.",
        howItWorks:
          "1. **Split Logical Address ($m$ bits)**: Lower **$d$ bits** = **Offset** (since page size $= 2^d$ bytes); upper **$m - d$ bits** = **Page Number `p`** (total logical pages $= 2^{m-d}$).\n2. **Page Table Lookup**: Hardware register **`PTBR`** points to process's Page Table in RAM. Index entry `f = PageTable[p]`.\n3. **Bit Validation**: Check `valid/present` bit (`1` = in RAM; `0` = Page Fault!), plus `R/W/X` protection bits.\n4. **Assemble Physical Address**: Replace `p` bits with frame bits `f` and append the **exact unchanged offset `d`** (`PA = f * pageSize + d`, i.e., bit concatenation `f || d`).",
        keyDetails: [
          "**Unchanged Offset Law**: Because Page Size == Frame Size ($2^d$), the **lowest $d$ offset bits NEVER change** during translation!",
          "**Address Bit Splitting Formula**:\n   - Virtual Address bits $= m$, Physical Address bits $= k$, Page size $= 2^d$\n   - Offset bits $= d$, Virtual Page # bits $= m - d$, Physical Frame # bits $= k - d$\n   - Number of Page Table Entries (PTEs) $= 2^{m-d}$, Page Table Size $= \\text{PTEs} \\times \\text{PTE\\_bytes}$.",
          "**Hardware Protection Per Page**: Each PTE holds `Valid`, `Dirty (Modified)`, `Referenced`, and `Read/Write/Execute` bits checked automatically on every memory instruction."
        ],
        workedExample: {
          title: "Translating 16-bit Logical Address `0x2415` with 4 KB Page Size",
          scenario:
            "A system uses 16-bit logical addresses (`64 KB` space) and **4 KB (`4096 = 2^{12}`) pages**. Assume `PageTable[2] = Frame 6`. Translate `LA = 0x2415` (`9237` decimal).",
          expectedOutcome:
            "Page size $= 4096 = 2^{12} \\implies d = 12$ offset bits (`3` hex digits!). Therefore `p = 0x2` (upper 4 bits) and `d = 0x415`. Lookup `PageTable[2] -> Frame 6`, yielding Physical Address **`0x6415`** (`6 * 4096 + 1045 = 25621`)."
        },
        visual: {
          title: "MMU Logical-to-Physical Paging Translation (`0x2415 -> 0x6415`)",
          caption: "Page number `p` maps via Page Table to Frame `f` while offset `0x415` copies straight through.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "la", title: "CPU Logical Addr", subtitle: "0x2415 (16-bit)", items: ["p = 0x2 (upper 4b)", "d = 0x415 (lower 12b)"], tone: "accent" },
              { id: "pt", title: "Page Table[p]", subtitle: "PTBR + 2", items: ["PT[2] -> Frame 6", "Valid=1, RW=1"], tone: "warn" },
              { id: "pa", title: "Physical Address", subtitle: "0x6415", items: ["f = 6 (0x6)", "d = 0x415 (unchanged!)"], tone: "success" }
            ],
            links: [
              { from: "la", to: "pt", label: "index p = 2" },
              { from: "pt", to: "pa", label: "concatenate f || d" }
            ]
          },
          components: [
            { label: "Offset `d` (12 bits)", desc: "Byte offset inside the 4 KB page; passes untouched from LA to PA." },
            { label: "Page Table Entry (PTE)", desc: "Maps virtual page `2` to non-contiguous physical frame `6` plus protection flags." }
          ],
          walkthroughSteps: [
            "MMU splits `0x2415` at bit 12: Page Number `p = 2`, Offset `d = 0x415`.",
            "MMU reads `PageTable[2]`, verifying `Valid == 1` and retrieving Frame `f = 6`.",
            "MMU concatenates `f = 6` with untouched offset `0x415` to access physical RAM `0x6415`."
          ]
        },
        examples: [
          {
            title: "MMU Page Table Translator Simulator (Java)",
            description: "Exact bitmask splitting and valid-bit trap simulation for arbitrary page sizes.",
            language: "java",
            code: `public class PagingMMU {
    public static void main(String[] args) {
        int offsetBits = 12; // 4 KB page (4096 bytes)
        int offsetMask = (1 << offsetBits) - 1; // 0xFFF
        int[] pageTable = {5, 1, 6, -1}; // -1 => invalid (page fault)

        int logicalAddr = 0x2415;
        int pageNum = logicalAddr >>> offsetBits;
        int offset = logicalAddr & offsetMask;

        if (pageNum >= pageTable.length || pageTable[pageNum] == -1) {
            System.out.println("PAGE FAULT on page " + pageNum);
        } else {
            int frame = pageTable[pageNum];
            int physicalAddr = (frame << offsetBits) | offset;
            System.out.printf("LA=0x%X (p=%d, d=0x%X) -> Frame %d -> PA=0x%X%n",
                    logicalAddr, pageNum, offset, frame, physicalAddr);
        }
    }
}`,
            output: `LA=0x2415 (p=2, d=0x415) -> Frame 6 -> PA=0x6415`
          }
        ],
        complexity: {
          timeBest: "1 memory access with TLB hit",
          timeAverage: "2 memory accesses without TLB (Page Table + Target Byte)",
          timeWorst: "k + 1 memory accesses in k-level paging on TLB miss",
          space: "Avg internal fragmentation = 0.5 * PageSize per process (0 external fragmentation)",
          notes: "Smaller pages reduce internal fragmentation but explode Page Table RAM size; 4 KB is the standard x86-64/ARM64 base compromise."
        },
        prosCons: {
          advantages: [
            "Eliminates External Fragmentation 100%—every free frame is instantly usable",
            "Trivial sharing of read-only code/libraries (two processes' PTEs simply point to the same physical frames!)"
          ],
          disadvantages: [
            "Every data load without a TLB requires an extra RAM read into the Page Table (2x slowdown)",
            "Final page suffers minor Internal Fragmentation (half a page on average)"
          ],
          useCases: [
            "All modern OSes (Linux, macOS, Windows x86-64 / ARM64 virtual memory MMUs)"
          ]
        },
        examPoints: [
          "Page Table Size = `(Virtual Address Space / Page Size) * PTE Size`. Example: 32-bit VA (`4 GB`), 4 KB page -> `2^{20} = 1M entries * 4 B = 4 MB per process`!",
          "Always notice **Page Size = Frame Size**, so offset bits $d = \\log_2(\\text{Page Size})$ pass unmodified!",
          "Average **Internal Fragmentation** per process with page size $P$ is $P / 2$ (and max is $P - 1$ bytes)."
        ],
        relatedConceptIds: ["os-mem-tlb", "os-mem-multilevel-paging", "os-mem-demand-paging"],
        quickRevision: [
          {
            id: "qr-os-pg-1",
            type: "Output-Based",
            question: "A CPU has a 32-bit logical address space, 4 GB RAM, and 8 KB page size with 4-byte PTEs. How many bits are used for Offset, Page Number, and how large is ONE process's single-level Page Table?",
            answer: "Offset = **13 bits** ($8\\text{ KB} = 2^{13}$); Page Number = **19 bits** ($32 - 13$); Page Table Size = $2^{19} \\times 4\\text{ B} = 2\\text{ MB}$.",
            explanation: "Count PTEs directly as $2^{32-13} = 524,288$ entries, each taking 4 bytes."
          },
          {
            id: "qr-os-pg-2",
            type: "Conceptual",
            question: "How do two processes running `/bin/bash` share the exact same physical code frames safely under Paging?",
            answer: "Each process's Page Table marks its text-segment PTEs as Read-Only and maps them to the **same physical frame numbers**.",
            explanation: "Separate page tables give independent virtual spaces while physical frames are shared zero-copy."
          }
        ]
      },
      {
        id: "os-mem-tlb",
        title: "Translation Lookaside Buffer (TLB) & Effective Memory Access Time (EMAT)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Paging & Address Translation",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "The **Translation Lookaside Buffer (TLB)** is a small, ultra-fast **fully/set-associative hardware cache** inside the CPU MMU that caches recent `(Virtual Page p -> Physical Frame f)` translations so memory reads don't pay a slow RAM Page Table lookup every instruction.",
        whyItExists:
          "Reading a Page Table entry from main DRAM (~100 ns) BEFORE reading the target data byte (~100 ns) doubles memory latency (200 ns!). Because programs exhibit high spatial/temporal locality, a 64–1024 entry TLB hits ~98–99% of the time in < 1 ns.",
        howItWorks:
          "1. **Parallel Associative Lookup**: MMU extracts `p` and simultaneously searches ALL TLB entries in 1 CPU cycle.\n2. **TLB Hit**: Frame `f` returns immediately; MMU accesses `(f || d)` in RAM (`Time = t_TLB + t_RAM`).\n3. **TLB Miss**: MMU walks the Page Table(s) in RAM (`t_RAM`, or `k * t_RAM` for k-level tables!), writes `(p -> f)` into the TLB (evicting an LRU entry if full), then reads target data (`Time = t_TLB + t_PT + t_RAM`).\n4. **Context Switch Flush vs ASID**: Switching processes either flushes non-global TLB entries OR attaches an **ASID (Address Space ID)** tag to every TLB line so processes don't collide cleanly!",
        keyDetails: [
          "**EMAT Formula (Memorize Carefully!)**: Given TLB lookup time $c$, main RAM access $m$, hit ratio $h$ (and single-level Page Table):\n   $\\text{EMAT} = h(c + m) + (1 - h)(c + 2m) = c + m + (1 - h)m$.\n   *(Note: If TLB lookup takes 0 / overlaps or isn't added per question wording, check problem assumptions carefully—for k-level PT, miss adds $(k + 1)m$!)*",
          "**ASID Benefit**: Tagging TLB entries with 8-to-12-bit Process/ASID tags eliminates expensive cold TLB misses right after every context switch!",
          "**TLB Reach**: `TLB Entries * Page Size`. Large 2 MB / 1 GB **Huge Pages** massively expand TLB Reach for databases and JVMs!"
        ],
        workedExample: {
          title: "Computing EMAT with 98% TLB Hit Rate (`c = 20 ns`, `m = 100 ns`)",
          scenario:
            "TLB lookup costs `20 ns`, DRAM access costs `100 ns`, single-level Page Table, hit ratio `h = 0.98`. Compare EMAT with vs without TLB.",
          expectedOutcome:
            "Hit cost = `20 + 100 = 120 ns`. Miss cost = `20 + 100 (PT) + 100 (data) = 220 ns`. $\\text{EMAT} = 0.98(120) + 0.02(220) = 117.6 + 4.4 = \\mathbf{122\\text{ ns}}$ (nearly half the 200 ns uncached cost!)."
        },
        visual: {
          title: "MMU Fast TLB Lookup vs Slow Page Table Walk",
          caption: "98%+ hits retrieve Frame `f` directly inside MMU silicon; misses pay RAM Page Table walk + TLB refill.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "cpu", title: "Virtual Page p", subtitle: "from CPU", items: ["Sent to TLB + MMU"], tone: "accent" },
              { id: "tlb", title: "Hardware TLB Cache", subtitle: "64–1024 Assoc Entries", items: ["Hit (98%): f in <1-20ns", "Tagged with ASID"], tone: "success" },
              { id: "pt", title: "RAM Page Table", subtitle: "Only on 2% Miss!", items: ["Pays +1 (or +k) RAM reads", "Refills TLB line"], tone: "warn" },
              { id: "ram", title: "Physical Frame f", subtitle: "Final Target Word", items: ["Accessed once Frame known"], tone: "accent" }
            ],
            links: [
              { from: "cpu", to: "tlb", label: "lookup p" },
              { from: "tlb", to: "ram", label: "HIT -> f||d" },
              { from: "tlb", to: "pt", label: "MISS" },
              { from: "pt", to: "ram", label: "walk -> f||d" }
            ]
          },
          components: [
            { label: "TLB Hit Path", desc: "Bypasses RAM Page Table read completely, cutting memory time nearly in half." },
            { label: "ASID Field", desc: "Prevents stale hit from Process A when switching to Process B without full TLB flush." }
          ],
          walkthroughSteps: [
            "CPU sends Virtual Page `p` into associative TLB hardware.",
            "On **TLB Hit**, Frame `f` returns immediately; target address `(f || d)` completes in 1 RAM access.",
            "On **TLB Miss**, MMU reads Page Table in RAM (1 or k accesses), updates TLB, then fetches `(f || d)`."
          ]
        },
        examples: [
          {
            title: "EMAT Calculator Across Single & Multi-Level Page Tables (Java)",
            description: "Computes exact Effective Memory Access Time given TLB latency, RAM time, hit ratio, and PT depth.",
            language: "java",
            code: `public class TLBEmulator {
    static double emat(double tlbNs, double ramNs, double hitRate, int ptLevels) {
        double hitTime = tlbNs + ramNs;
        double missTime = tlbNs + (ptLevels + 1) * ramNs; // walk ptLevels in RAM + final access
        return hitRate * hitTime + (1.0 - hitRate) * missTime;
    }

    public static void main(String[] args) {
        System.out.printf("1-level EMAT (98%% hit) = %.2f ns%n", emat(20, 100, 0.98, 1));
        System.out.printf("4-level x86-64 EMAT (99%% hit) = %.2f ns%n", emat(1, 100, 0.99, 4));
    }
}`,
            output: `1-level EMAT (98% hit) = 122.00 ns
4-level x86-64 EMAT (99% hit) = 105.00 ns`
          }
        ],
        complexity: {
          timeBest: "TLB hit: t_TLB + t_RAM",
          timeAverage: "h(t_TLB + t_RAM) + (1-h)(t_TLB + (levels+1)*t_RAM)",
          timeWorst: "Miss on 4-level PT + Page Fault disk read (~millions ns!)",
          space: "64 to 2048 small hardware CAM entries per CPU core",
          notes: "Sequential array scanning exhibits huge TLB hit rates (~99.9%); random pointer jumping in huge linked hash maps suffers TLB thrashing!"
        },
        prosCons: {
          advantages: [
            "Eliminates multi-level Page Table walk penalty on 98–99% of CPU memory operations",
            "ASID tags preserve hot translations across process context switches"
          ],
          disadvantages: [
            "Small hardware size means workloads touching > ~512 MB randomly thrash the TLB unless **Huge Pages (`2 MB`)** are enabled"
          ],
          useCases: [
            "Every hardware CPU MMU (x86-64 `CR3` + PCID, ARM64 `TTBR` + ASID)",
            "Enabling Linux HugePages for JVM heaps, Oracle/Postgres buffer pools, Redis"
          ]
        },
        examPoints: [
          "Standard EMAT formula (single-level PT): $\\text{EMAT} = h(c + m) + (1 - h)(c + 2m)$. With **$k$-level** page table: $\\text{EMAT} = h(c + m) + (1 - h)(c + (k + 1)m)$!",
          "Always read exam wording carefully: if question states \"TLB lookup time is negligible (0 ns)\", set $c = 0$.",
          "Modifying a Page Table mapping (`munmap`, `mprotect`, fork COW) requires explicit **TLB Shootdown** IPI across multicore CPUs so stale frames aren't reused!"
        ],
        relatedConceptIds: ["os-mem-paging", "os-mem-multilevel-paging", "coa-mem-cache-basics"],
        quickRevision: [
          {
            id: "qr-os-tlb-1",
            type: "Output-Based",
            question: "A machine has a 2-level page table, TLB access `c = 10 ns`, RAM access `m = 100 ns`, and TLB hit rate `h = 0.90`. What is EMAT?",
            answer: "`140 ns` (`0.9 * 110 + 0.1 * 310 = 99 + 31 = 130`? Wait carefully: `10 + 2*100 + 100 = 310` -> `0.9*110 + 0.1*310 = 99 + 31 = 130 ns`!)",
            explanation: "Hit costs `c + m = 110 ns`; Miss on a **2-level** page table walks 2 PT levels + 1 data read = `10 + 3 * 100 = 310 ns`. `0.9 * 110 + 0.1 * 310 = 130 ns`."
          },
          {
            id: "qr-os-tlb-2",
            type: "Conceptual",
            question: "What problem do **ASID (Address Space Identifier)** tags solve inside a hardware TLB?",
            answer: "They let translations from multiple processes coexist safely in the TLB so the OS does NOT have to flush the entire TLB on every context switch.",
            explanation: "Every TLB lookup compares both `(ASID, VPN)` simultaneously."
          }
        ]
      },
      {
        id: "os-mem-multilevel-paging",
        title: "Multi-Level, Hashed & Inverted Page Tables",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Paging & Address Translation",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Multi-Level Page Tables** structure a giant Page Table as a sparse tree (e.g., x86-64's 4-level `PML4 -> PDPT -> PD -> PT`), allocating inner page-table pages ONLY for used virtual regions, whereas an **Inverted Page Table** keeps ONE system-wide table indexed by **Physical Frame Number** instead of Virtual Page.",
        whyItExists:
          "On a 64-bit CPU with 4 KB pages, a flat single-level Page Table would hold $2^{52}$ entries = **36 petabytes per process**—utterly impossible! Sparse tree paging cuts typical per-process metadata down to kilobytes.",
        howItWorks:
          "1. **2-Level Example (32-bit, 4 KB page)**: Split 20-bit VPN into **`10-bit Outer Page Directory p1`** + **`10-bit Inner Page Table p2`** + `12-bit offset d`. Each inner page holds `1024 * 4 B = 4 KB` (fits cleanly in 1 RAM frame!). Unused `p1` slots stay `NULL`—zero RAM allocated for unmapped gaps!\n2. **x86-64 4-Level Paging (48-bit VA)**: Splits 36-bit VPN into `9 + 9 + 9 + 9` bits (`512` 8-byte entries per 4 KB table!) + `12-bit` offset.\n3. **Inverted Page Table (IPT)**: Stores exactly **$F$ entries total** across the ENTIRE OS (1 per physical RAM frame!). Each entry holds `(PID, Virtual Page)`. Lookup hashes `(PID, VPN)` (no longer $O(1)$ direct array indexing) and struggles cleanly with shared memory.",
        keyDetails: [
          "**Classic Exam Sizing Rule**: Inner Page Tables are sized to fit cleanly in **1 Page Frame** (`entries_per_table = Page_Size / PTE_Size`).",
          "**Depth Trade-Off**: Every extra level adds +1 RAM access on a **TLB Miss** (4 RAM reads on x86-64 walk, **5** with 5-level 57-bit paging!), making high TLB hit rate vital.",
          "**IPT Memory Bound**: Inverted Page Table RAM depends ONLY on **Physical RAM frames** (`RAM / PageSize`), completely independent of how many processes exist or 64-bit VA size!"
        ],
        workedExample: {
          title: "Designing a 2-Level Page Table for 32-bit VA, 4 KB Page, 4-Byte PTE",
          scenario:
            "Find exact bit partitioning `p1 | p2 | d`, and compute total Page Table RAM if a tiny process maps ONLY **4 MB Code** + **4 MB Stack**.",
          expectedOutcome:
            "`Page Size = 4096 B` -> `d = 12 bits`. One 4 KB page holds `4096 / 4 = 1024` PTEs -> `p2 = 10 bits`, leaving `p1 = 32 - 12 - 10 = 10 bits`. Each inner PT covers `1024 * 4 KB = 4 MB`. Total PT RAM = `1 Outer Dir (4 KB) + 2 Inner PTs (8 KB)` = **12 KB** instead of **4 MB**!"
        },
        visual: {
          title: "Two-Level Sparse Page Table Bit Partition (`10 | 10 | 12`)",
          caption: "Unused virtual gaps keep `Outer[i] = NULL`, avoiding allocating megabytes of empty inner page tables.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "va", title: "32-bit VA", subtitle: "p1 (10b) | p2 (10b) | d (12b)", items: ["CR3 -> Outer PT"], tone: "accent" },
              { id: "outer", title: "Outer Page Dir (4 KB)", subtitle: "1024 pointers", items: ["[0] -> Code PT", "[1..1022] -> NULL!", "[1023] -> Stack PT"], tone: "warn" },
              { id: "inner", title: "Inner PT (4 KB each)", subtitle: "Only 2 allocated!", items: ["Maps Code (4 MB)", "Maps Stack (4 MB)"], tone: "success" }
            ],
            links: [
              { from: "va", to: "outer", label: "index p1" },
              { from: "outer", to: "inner", label: "index p2 -> Frame f" }
            ]
          },
          components: [
            { label: "NULL Directory Slots", desc: "4 GB virtual hole between Code and Stack costs ZERO inner page table frames." },
            { label: "1-Frame Node Fit", desc: "Each level cleanly fits inside a standard 4 KB physical frame without fragmentation." }
          ],
          walkthroughSteps: [
            "MMU splits 32-bit VA into `10-bit p1`, `10-bit p2`, and `12-bit offset`.",
            "`CR3 + p1` points to Outer Page Directory; only 2 entries (`0` and `1023`) point to allocated inner tables.",
            "`Inner[p2]` reveals physical frame `f`; concatenating `f || d` produces the final 32-bit physical address."
          ]
        },
        examples: [
          {
            title: "Calculating Multi-Level Page Table Levels & RAM Footprint (Java)",
            description: "Exam calculation helper for bit-width per level and worst/best PT overhead.",
            language: "java",
            code: `public class MultiLevelPTCalc {
    public static void main(String[] args) {
        int vaBits = 48;      // x86-64 canonical VA space
        int pageBits = 12;    // 4 KB page
        int pteBytes = 8;     // 64-bit PTE
        int entriesPerPage = (1 << pageBits) / pteBytes; // 4096 / 8 = 512
        int bitsPerLevel = Integer.numberOfTrailingZeros(entriesPerPage); // 9 bits

        int vpnBits = vaBits - pageBits; // 36 bits
        int levels = (int) Math.ceil((double) vpnBits / bitsPerLevel); // 36 / 9 = 4 levels!
        System.out.printf("VA=%d-bit => VPN=%d-bit, %d entries/page (%d bits/lvl) => %d-level PT%n",
                vaBits, vpnBits, entriesPerPage, bitsPerLevel, levels);
    }
}`,
            output: `VA=48-bit => VPN=36-bit, 512 entries/page (9 bits/lvl) => 4-level PT`
          }
        ],
        complexity: {
          timeBest: "1 RAM access on TLB hit",
          timeAverage: "k + 1 RAM reads on TLB miss for k-level page table; O(1) expected hash lookup in Inverted PT",
          timeWorst: "O(chain) collision walk in Hashed/Inverted PT",
          space: "Multi-level: O(mapped_pages); Inverted PT: strict O(physical_frames)",
          notes: "Virtualization (VM guest + host EPT) creates 2D page walks (up to 24 RAM reads on miss without huge pages!)."
        },
        prosCons: {
          advantages: [
            "Multi-level makes 64-bit sparse virtual memory possible using tiny KB tables per process",
            "Inverted Page Tables cap OS-wide translation metadata solely to physical RAM size"
          ],
          disadvantages: [
            "Deep multi-level hierarchies increase TLB miss walk latency (`k + 1` reads)",
            "Inverted Page Tables cannot easily map multiple virtual pages to one shared physical frame"
          ],
          useCases: [
            "x86-64 4-level/5-level paging (Linux, Windows), ARM64 multi-level MMUs",
            "PowerPC / IA-64 Hashed Inverted Page Tables"
          ]
        },
        examPoints: [
          "On **x86-64** (48-bit virtual addresses, 4 KB pages = 12 bits, 8-byte PTE = 512/page = 9 bits): `12 + 9 + 9 + 9 + 9 = 48` -> **4-level Page Table** (`PML4 -> PDPT -> PD -> PT`).",
          "An **Inverted Page Table** contains **ONLY ONE entry per physical frame** in RAM across the entire system (size independent of process count!).",
          "To share memory cleanly in an Inverted PT requires secondary chaining tables because 1 frame has 1 `(PID, VPN)` slot."
        ],
        relatedConceptIds: ["os-mem-paging", "os-mem-tlb", "os-mem-demand-paging"],
        quickRevision: [
          {
            id: "qr-os-mlpt-1",
            type: "Technical",
            question: "A 64-bit machine has 8 GB physical RAM, 4 KB page size, and uses an **Inverted Page Table** where each entry is 8 bytes. Approximately how big is the Inverted Page Table?",
            answer: "`16 MB` (`(8 GB / 4 KB) = 2M physical frames * 8 B = 16 MB` total across the whole OS!).",
            explanation: "Inverted Page Tables scale exclusively with **physical frames**, NOT with 64-bit virtual address size or active process count!"
          },
          {
            id: "qr-os-mlpt-2",
            type: "Conceptual",
            question: "Why does multi-level paging slow down TLB misses compared to a single flat page table?",
            answer: "Walking a $k$-level page table on a TLB miss requires **$k$ separate sequential DRAM lookups** before fetching the target data byte ($k + 1$ total accesses).",
            explanation: "That is why modern CPUs cache intermediate page-directory lookups too and favor 2 MB Huge Pages."
          }
        ]
      },
      {
        id: "os-mem-segmentation",
        title: "Segmentation & Segmented Paging",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Segmentation & Virtual Memory",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Segmentation** partitions a program's logical address space along **meaningful semantic units**—Code, Stack, Heap, Shared Libraries—represented as `(Segment Number s, Offset d)`, checked against per-segment `(Base, Limit)` bounds in a **Segment Table**. **Segmented Paging** combines segmentation for logical protection/sharing with paging inside each segment to remove external fragmentation.",
        whyItExists:
          "Pure Paging slices memory arbitrarily every 4 KB, cutting right across logical boundaries (part of a code function and heap variable might look alike conceptually). Segmentation aligns protection (`Code = R-X`, `Stack = RW-` growing independently) directly with programmer modules.",
        howItWorks:
          "1. **Pure Segmentation Translation**: Logical Address = `(s, d)`.\n   - Index `SegmentTable[s]` containing `(base, limit, RWX)`.\n   - Hardware checks **`if (d >= limit) TRAP Segmentation Fault (SIGSEGV)`**!\n   - Valid Physical Address = **`base + d`**.\n2. **Segmented Paging (e.g., classic x86 / Multics)**: Segment entry points NOT to contiguous RAM, but to that segment's **Page Table Base**! Logical `(s, d)` checks `d < seg.limit`, then splits `(s, p, offset)` into a normal page translation—combining semantic protection with zero external fragmentation!",
        keyDetails: [
          "**Protection & Growth**: Stack segment can grow without moving Code segment, and Code segment can be shared across processes simply by pointing two Segment Tables at the same `base`!",
          "**Origin of `SIGSEGV`**: Accessing beyond a segment's `limit` (or unmapped page protections) triggers a **Segmentation Fault** trap into the OS kernel.",
          "**Modern x86-64 Reality**: Modern 64-bit OSes (Linux/Windows) set `CS/DS/SS` segment bases to `0` (**Flat Memory Model**) and rely almost solely on multi-level Paging + PTE permission bits."
        ],
        workedExample: {
          title: "Translating Segment Addresses `(s, d)` with Bounds Check",
          scenario:
            "Segment Table: `Seg 0 (base=1400, limit=1000)`, `Seg 1 (base=6300, limit=400)`, `Seg 2 (base=4300, limit=400)`. Translate `(0, 430)` and `(1, 450)`.",
          expectedOutcome:
            "`(0, 430)`: `430 < 1000` (valid!) -> `PA = 1400 + 430 = 1830`. `(1, 450)`: `450 >= 400` (**EXCEEDS LIMIT!**) -> hardware traps with **Segmentation Fault** immediately!"
        },
        visual: {
          title: "Segment Table Bounds Check & Base Addition (`PA = base + d`)",
          caption: "Hardware trap fires immediately whenever offset `d >= limit` before physical RAM is touched.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "la", title: "Logical (s, d)", subtitle: "Example: (0, 430)", items: ["s = Segment #", "d = Byte Offset"], tone: "accent" },
              { id: "st", title: "Segment Table[s]", subtitle: "Seg 0: Base 1400, Lim 1000", items: ["Check d < limit", "Check RWX flags"], tone: "warn" },
              { id: "ok", title: "Valid: PA = Base + d", subtitle: "1400 + 430 = 1830", items: ["Access RAM safely"], tone: "success" },
              { id: "err", title: "Trap: d >= limit", subtitle: "Example: (1, 450 >= 400)", items: ["SIGSEGV Fault!"], tone: "error" }
            ],
            links: [
              { from: "la", to: "st", label: "lookup s" },
              { from: "st", to: "ok", label: "d < limit" },
              { from: "st", to: "err", label: "d >= limit" }
            ]
          },
          components: [
            { label: "Per-Segment Limit", desc: "Prevents Stack overflow from silently spilling into Heap or Code." },
            { label: "External Fragmentation Caveat", desc: "Pure segmentation suffers external fragmentation unless backed by Paging." }
          ],
          walkthroughSteps: [
            "Split logical reference into segment selector `s` and offset `d`.",
            "Compare `d < SegmentTable[s].limit`; if violated, abort cleanly with Segmentation Fault.",
            "If valid, compute physical address `SegmentTable[s].base + d` (or pass through Segment's Page Table)."
          ]
        },
        examples: [
          {
            title: "Segmentation Base + Limit Translation Check (Java)",
            description: "Simulates hardware bounds protection trap vs valid relocation.",
            language: "java",
            code: `public class SegmentationMMU {
    static class Segment {
        int base, limit;
        Segment(int b, int l) { base = b; limit = l; }
    }

    static String translate(Segment[] st, int s, int d) {
        if (s < 0 || s >= st.length || d < 0 || d >= st[s].limit) {
            return "TRAP: Segmentation Fault on (" + s + ", " + d + ")";
        }
        return "PA = " + (st[s].base + d);
    }

    public static void main(String[] args) {
        Segment[] st = { new Segment(1400, 1000), new Segment(6300, 400) };
        System.out.println(translate(st, 0, 430));
        System.out.println(translate(st, 1, 450));
    }
}`,
            output: `PA = 1830
TRAP: Segmentation Fault on (1, 450)`
          }
        ],
        complexity: {
          timeBest: "O(1) single table lookup + bounds check + addition",
          timeAverage: "O(1)",
          timeWorst: "O(1)",
          space: "O(segments) — tiny table (e.g., 4–16 entries) compared to millions of PTEs",
          notes: "Pure variable-sized segments suffer External Fragmentation cleanly avoided by Segmented Paging."
        },
        prosCons: {
          advantages: [
            "Supports independent growing segments (Stack/Heap) and clean modular sharing/protection",
            "Tiny Segment Table compared to giant Page Tables"
          ],
          disadvantages: [
            "Pure segmentation suffers from **External Fragmentation** (contiguous segment sizes vary wildly)",
            "Segmented Paging adds translation layers unused in flat 64-bit OS models"
          ],
          useCases: [
            "Logical program memory sections (`.text`, `.data`, `.bss`, stack/heap) conceptually, legacy x86-32"
          ]
        },
        comparisonTable: {
          title: "Paging vs Segmentation",
          headers: ["Dimension", "Paging", "Segmentation"],
          rows: [
            ["Visibility to Programmer", "Invisible (hardware fixed blocks)", "Visible (Code, Stack, Data modules)"],
            ["Block Size", "Fixed equal pages ($2^d$ bytes)", "Variable semantic segment lengths"],
            ["Fragmentation Type", "Minor **Internal** (0 External)", "**External** Fragmentation (0 Internal)"],
            ["Address Split", "`(Page #, Offset)` computed by bit shift", "`(Segment #, Offset)` explicitly named"],
            ["Table Stored", "Page Table (`Frame #`)", "Segment Table (`Base + Limit`)"]
          ]
        },
        examPoints: [
          "**Paging** = Fixed-size physical blocks -> suffers **Internal Fragmentation**, zero External; **Segmentation** = Variable-size logical blocks -> suffers **External Fragmentation**, zero Internal!",
          "Valid translation check in Segmentation MUST verify **`offset < limit`** (`strictly <`!), NOT `offset <= limit` (zero-indexed!).",
          "Remember **Segmented Paging** removes External Fragmentation while retaining per-segment protection."
        ],
        relatedConceptIds: ["os-mem-paging", "os-mem-contiguous", "os-mem-demand-paging"],
        quickRevision: [
          {
            id: "qr-os-seg-1",
            type: "Output-Based",
            question: "Segment 2 starts at `base = 3200` with `limit = 500`. What happens when a program reads logical address `(2, 500)`?",
            answer: "**Segmentation Fault trap!** Valid zero-indexed offsets span `0..499`, so `500 >= limit (500)` is out of bounds.",
            explanation: "Bounds check strictly tests `d < limit`."
          },
          {
            id: "qr-os-seg-2",
            type: "Comparison",
            question: "How does Paging eliminate External Fragmentation while Segmentation suffers from it?",
            answer: "Pages are uniform fixed-size blocks so any free frame fits any page; Segments vary arbitrarily in size, leaving mismatched free gaps.",
            explanation: "Combining them into **Segmented Paging** removes external fragmentation cleanly."
          }
        ]
      },
      {
        id: "os-mem-demand-paging",
        title: "Virtual Memory, Demand Paging & Page Fault Handling",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Segmentation & Virtual Memory",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Virtual Memory** decouples a process's logical address space from physical RAM capacity, enabling programs larger than physical RAM to execute cleanly. Under **Demand Paging**, pages are loaded from disk/swap into physical frames lazily **ONLY when actually touched**—never pre-loaded unnecessarily at startup.",
        whyItExists:
          "Modern binaries and error-handling routines can span hundreds of megabytes while cold paths are rarely executed. Demand Paging launches applications almost instantaneously, runs many processes simultaneously in limited DRAM, and enables **Copy-on-Write (`fork()`)**!",
        howItWorks:
          "1. **Valid-Invalid Bit**: At launch, all PTE `valid` bits start as `0` (invalid / not in RAM).\n2. **Access -> Page Fault Trap**: CPU accesses an unmapped page -> hardware raises **Page Fault Trap** (`IRQ 14`) into OS kernel.\n3. **Verify Backing Store**: Kernel checks process VMAs (Virtual Memory Areas): if illegal address -> kill with **`SIGSEGV`**! If legal -> allocate a free physical frame (evicting a dirty victim to swap if none free).\n4. **Disk I/O Load & Restart**: Schedule SSD/disk read into the new frame (CPU runs other Ready processes while waiting!), set `PTE.valid = 1`, **restart the exact trapped instruction** cleanly!\n5. **Copy-on-Write (COW)**: `fork()` shares parent frames Read-Only (`COW` flag); a fault fires only when parent/child actually **writes**, copying that single 4 KB page lazily!",
        keyDetails: [
          "**Page Fault Latency Order**: DRAM hit = **~100 ns**; SSD Page Fault = **~50–100 microseconds** (~1000x slower); HDD Page Fault = **~5–10 milliseconds** (~100,000x slower)!",
          "**Effective Access Time Formula**: $\\text{EAT} = (1 - p) \\cdot \\text{ma} + p \\cdot \\text{pageFaultTime}$. Even a tiny page fault rate **$p = 0.001$ (0.1%)** with 8 ms disk fault slows a 100 ns computer down by ~80x!",
          "**Why `fork() + exec()` Is Blazingly Fast**: Demand Paging + Copy-on-Write shares all parent frames without copying GBs of RAM!"
        ],
        workedExample: {
          title: "Computing Effective Access Time (EAT) with 1 in 1,000,000 Page Faults",
          scenario:
            "RAM access `ma = 200 ns`. Average Page Fault service time (including disk read) = `8 ms = 8,000,000 ns`. Find EAT if fault rate $p = 10^{-6}$ vs $p = 10^{-3}$.",
          expectedOutcome:
            "At $p = 10^{-6}$: $\\text{EAT} = 0.999999(200) + 10^{-6}(8\\times 10^6) \\approx 200 + 8 = \\mathbf{208\\text{ ns}}$ (only 4% slowdown!). At $p = 10^{-3}$: $\\text{EAT} \\approx 200 + 8000 = \\mathbf{8,200\\text{ ns}}$ (**41x slower!**)."
        },
        visual: {
          title: "6-Step Hardware/OS Page Fault Handling Sequence",
          caption: "OS distinguishes valid lazy page faults (loads frame and restarts instruction) from illegal out-of-bounds faults (`SIGSEGV`).",
          spec: {
            kind: "sequence",
            actors: ["Process / CPU", "MMU Page Table", "OS Kernel Handler", "Swap / SSD Disk"],
            messages: [
              { step: 1, from: 0, to: 1, label: "1. Access Virtual Page p -> valid=0", tone: "warn" },
              { step: 2, from: 1, to: 2, label: "2. Page Fault Trap! Check VMA legality", tone: "error" },
              { step: 3, from: 2, to: 3, label: "3. Legal! Schedule SSD read -> Frame f", tone: "accent" },
              { step: 4, from: 3, to: 2, label: "4. DMA complete: set PTE[p]=(f, valid=1)", tone: "success" },
              { step: 5, from: 2, to: 0, label: "5. Restart exact instruction cleanly!", tone: "success" }
            ]
          },
          components: [
            { label: "Major vs Minor Fault", desc: "Major fault hits Disk/SSD; Minor fault attaches an already cached RAM page (COW / zero-page)." },
            { label: "Dirty Bit Optimization", desc: "Clean un-modified evicted frames don't need disk writeback—just drop them!" }
          ],
          walkthroughSteps: [
            "CPU references page `p` whose PTE `valid` bit is `0`, triggering Page Fault Trap.",
            "Kernel validates `p` belongs to mapped heap/stack/file (otherwise `SIGSEGV`), claims a free physical frame `f`.",
            "Disk loads page into `f`, kernel marks `valid = 1`, and retries the exact failing instruction seamlessly."
          ]
        },
        examples: [
          {
            title: "Simulating Copy-on-Write + Demand Page Fault Impact on EAT (Java)",
            description: "Calculates slowdown factor as page fault probability increases.",
            language: "java",
            code: `public class DemandPagingEAT {
    public static void main(String[] args) {
        double ramNs = 200.0;
        double pfNs = 8_000_000.0; // 8 ms disk service time
        for (double p : new double[]{0.0, 1e-6, 1e-4, 1e-3}) {
            double eat = (1.0 - p) * ramNs + p * pfNs;
            System.out.printf("p = %.0e -> EAT = %,.1f ns (%.1fx slowdown)%n", p, eat, eat / ramNs);
        }
    }
}`,
            output: `p = 0e+00 -> EAT = 200.0 ns (1.0x slowdown)
p = 1e-06 -> EAT = 208.0 ns (1.0x slowdown)
p = 1e-04 -> EAT = 999.8 ns (5.0x slowdown)
p = 1e-03 -> EAT = 8,199.8 ns (41.0x slowdown)`
          }
        ],
        complexity: {
          timeBest: "100 ns DRAM hit (p = 0)",
          timeAverage: "(1 - p) * RAM + p * PageFaultTime (keep p < 10^-5)",
          timeWorst: "Millesecond SSD/HDD swap stall",
          space: "Virtual address space can exceed physical RAM by orders of magnitude",
          notes: "Dirty bit in each PTE cuts swap writes in half because unmodified code/data pages can simply be overwritten on eviction."
        },
        prosCons: {
          advantages: [
            "Allows processes larger than physical DRAM and fast startup via lazy loading",
            "Enables zero-copy `fork()` via Copy-on-Write and memory-mapped files (`mmap`)"
          ],
          disadvantages: [
            "Even 0.1% page fault rate cripples CPU throughput due to massive Disk vs RAM speed gap",
            "Cold start faults cause latency jitter in real-time/HFT apps (`mlockall` disables paging)"
          ],
          useCases: [
            "All modern OSes (Linux/Windows/macOS virtual memory, swap, Copy-on-Write `fork()`)"
          ]
        },
        examPoints: [
          "Notice the distinction: **Pure Demand Paging** starts a process with **0 pages loaded** until touched; **Pre-paging** loads clustered pages early to cut startup faults.",
          "If a Page Fault happens on an **invalid/unmapped** address -> **`SIGSEGV` crash**; if on a valid non-resident page -> OS loads frame and **restarts the instruction**.",
          "Use **`Dirty` (Modified) bit** in PTEs so clean victims never incur wasted swap writeback I/O!"
        ],
        relatedConceptIds: ["os-mem-paging", "os-mem-page-replacement", "os-mem-thrashing"],
        quickRevision: [
          {
            id: "qr-os-dp-1",
            type: "Conceptual",
            question: "What does the hardware **Dirty (Modified) bit** in a Page Table Entry avoid during page replacement?",
            answer: "Writing an unmodified (clean) victim page back out to disk/swap before reusing its frame.",
            explanation: "A clean page already matches its identical copy on disk or executable binary, saving an entire disk write!"
          },
          {
            id: "qr-os-dp-2",
            type: "Output-Based",
            question: "If memory access is `100 ns`, page fault time is `10 ms` (`10^7 ns`), and we tolerate at most `20%` slowdown (`EAT <= 120 ns`), what is the maximum permissible page fault rate $p$?",
            answer: "$p \\approx 2 \\times 10^{-6}$ (at most 1 fault per 500,000 accesses!).",
            explanation: "`100 + 10,000,000 * p <= 120` -> `p <= 20 / 10^7 = 2e-6`."
          }
        ]
      },
      {
        id: "os-mem-page-replacement",
        title: "Page Replacement Algorithms (FIFO, Optimal, LRU & Belady's Anomaly)",
        difficulty: "Intermediate",
        estimatedReadMins: 8,
        subtopic: "Page Replacement & Thrashing",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Page Replacement Algorithms** decide which resident physical frame to evict when a Page Fault occurs and all assigned RAM frames are full—aiming to minimize total future Page Faults (**Optimal**, **LRU**, **FIFO**, and **Clock / Second-Chance**).",
        whyItExists:
          "Because physical RAM is vastly smaller than total virtual footprints across running apps, evicting a hot frame right before it's reused triggers cascading disk stalls. Picking the right victim reduces Page Faults dramatically.",
        howItWorks:
          "1. **FIFO (First-In, First-Out)**: Evicts the oldest loaded page regardless of recent usage. *Flaw*: Can evict heavily used globals AND suffers **Belady's Anomaly** (adding MORE frames can actually INCREASE page faults!).\n2. **Optimal (OPT / Belady)**: Evicts the page that will **not be used for the longest time in the future**. Provably minimum faults, unimplementable online (future oracle), used strictly as an offline benchmark.\n3. **LRU (Least Recently Used)**: Evicts the page unused for the **longest past duration** (assumes temporal locality!). Stack algorithm -> **NO Belady's Anomaly!**\n4. **Second-Chance / Clock Approximation**: Uses PTE `Reference (R)` bit in a circular ring: skip & clear `R=1 -> 0`; evict first `R=0` seen -> $O(1)$ hardware-friendly LRU approximation!",
        keyDetails: [
          "**Belady's Anomaly Exam Classic**: Reference string **`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`** gets **9 page faults** with 3 frames under FIFO, jumping UP to **10 page faults** with 4 frames! (LRU & Optimal are *Stack Algorithms* and NEVER suffer Belady's Anomaly!).",
          "**Hit vs Fault Definition**: The first touch of every distinct page in an empty RAM buffer is ALWAYS a **Compulsory (Cold) Page Fault**.",
          "**Clock Algorithm**: Real OS kernels (Linux/BSD) cannot update a timestamp on every CPU instruction, so they scan the **`Reference (R)` bit** set by MMU hardware!"
        ],
        workedExample: {
          title: "Tracing FIFO vs LRU vs Optimal on `[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]` (3 Frames)",
          scenario:
            "Evaluate page fault counts across 3 physical frames for **FIFO**, **LRU**, and **Optimal** on the Silberschatz benchmark trace.",
          expectedOutcome:
            "On `[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]` (13 refs, 3 frames): **Optimal = 7 faults**, **LRU = 9 faults**, **FIFO = 10 faults** (wait: verify exact step-by-step on full `[7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1]` = 15 FIFO / 12 LRU / 9 OPT; on this 13-ref prefix: OPT=7, LRU=9, FIFO=10!)."
        },
        visual: {
          title: "FIFO vs LRU Frame Eviction on Prefix `[7, 0, 1, 2, 0, 3, 0, 4]` (3 Frames)",
          caption: "LRU refreshes `0` on hit so `1` is evicted before `0` when `3` arrives—saving the later fault on `0`!",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Cold Loads: 7, 0, 1",
                statusNote: "3 cold faults (both FIFO & LRU hold [7, 0, 1])",
                cells: [
                  { label: "F0: 7", highlight: "warn" },
                  { label: "F1: 0", highlight: "warn" },
                  { label: "F2: 1", highlight: "warn" }
                ]
              },
              {
                stepTitle: "2. Ref `2`, Hit `0`, Ref `3` (LRU Differs!)",
                statusNote: "Fault `2` evicts `7`; Hit `0` refreshes `0` in LRU; Fault `3` evicts `1` in LRU (vs `0` in FIFO!)",
                cells: [
                  { label: "FIFO [2, 3, 1]", highlight: "error" },
                  { label: "LRU [2, 0, 3]", highlight: "success" }
                ]
              },
              {
                stepTitle: "3. Next Ref `0` + Ref `4`",
                statusNote: "FIFO FAULTS on `0` (evicted!), LRU HITS `0` cleanly!",
                cells: [
                  { label: "FIFO: +2 Faults", highlight: "error" },
                  { label: "LRU: +1 Fault", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "LRU Recency Refresh", desc: "Hit on `0` pushes `0` to MRU end so stale `1` gets evicted instead." },
            { label: "Belady Anomaly Warning", desc: "FIFO violates inclusion property; Stack algorithms (LRU, OPT) never increase faults with more RAM." }
          ],
          walkthroughSteps: [
            "Pages `7, 0, 1` fill the 3 empty frames (3 cold faults).",
            "`2` evicts oldest `7` -> `[2, 0, 1]`. Next hit on `0` makes `1` the least recently used page in LRU.",
            "`3` arrives: FIFO blindly evicts `0` (causing an extra fault immediately after!), while LRU evicts `1` and keeps `0`!"
          ]
        },
        examples: [
          {
            title: "FIFO, LRU & Optimal Page Fault Counter Simulator (Java)",
            description: "Exact fault-counting simulator ready to trace any exam reference string.",
            language: "java",
            code: `import java.util.*;

public class PageReplacementSim {
    static int simulateFIFO(int[] refs, int frames) {
        Set<Integer> resident = new HashSet<>();
        Queue<Integer> q = new ArrayDeque<>();
        int faults = 0;
        for (int p : refs) {
            if (!resident.contains(p)) {
                faults++;
                if (resident.size() == frames) resident.remove(q.poll());
                resident.add(p);
                q.offer(p);
            }
        }
        return faults;
    }

    static int simulateLRU(int[] refs, int frames) {
        LinkedHashSet<Integer> cache = new LinkedHashSet<>();
        int faults = 0;
        for (int p : refs) {
            if (cache.contains(p)) {
                cache.remove(p); // Refresh to MRU end
                cache.add(p);
            } else {
                faults++;
                if (cache.size() == frames) {
                    int oldest = cache.iterator().next();
                    cache.remove(oldest);
                }
                cache.add(p);
            }
        }
        return faults;
    }

    public static void main(String[] args) {
        int[] belady = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
        System.out.println("FIFO 3 frames = " + simulateFIFO(belady, 3) + ", 4 frames = " + simulateFIFO(belady, 4));
        System.out.println("LRU  3 frames = " + simulateLRU(belady, 3) + ", 4 frames = " + simulateLRU(belady, 4));
    }
}`,
            output: `FIFO 3 frames = 9, 4 frames = 10
LRU  3 frames = 10, 4 frames = 8`
          }
        ],
        complexity: {
          timeBest: "FIFO / Clock: O(1) amortized eviction",
          timeAverage: "LRU software simulation: O(1) using HashMap + Doubly Linked List (`LinkedHashMap`)",
          timeWorst: "True Optimal requires offline future knowledge O(n * frames)",
          space: "O(frames) resident metadata",
          notes: "Note how `LinkedHashSet` refresh (`remove + add`) gives exact O(1) LRU tracking."
        },
        prosCons: {
          advantages: [
            "Optimal gives theoretical lower bound; LRU approximates Optimal tightly without Belady's Anomaly",
            "Clock (Second-Chance) achieves near-LRU hit rates using just 1 hardware `R` bit per PTE"
          ],
          disadvantages: [
            "FIFO ignores hot frequency/recency and suffers Belady's Anomaly",
            "Exact software LRU on every CPU load is too slow—real MMUs use Clock/2-hand approximation"
          ],
          useCases: [
            "Linux/BSD kernel Clock page reclamation, Redis `allkeys-lru`, PostgreSQL Clock-Sweep buffer pool"
          ]
        },
        examPoints: [
          "**Belady's Anomaly**: Increasing frames from 3 to 4 **increases** FIFO faults (`9 -> 10`) on `[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]`!",
          "**Stack Algorithms (Optimal, LRU)** satisfy the inclusion property ($\\text{Set}(k) \\subseteq \\text{Set}(k+1)$) and **NEVER** suffer Belady's Anomaly.",
          "**Clock Algorithm** sets `R = 1` on use and sweeps circularly resetting `1 -> 0`, evicting first `0` page—essentially hardware-friendly FIFO-with-second-chance."
        ],
        relatedConceptIds: ["os-mem-demand-paging", "os-mem-thrashing", "dsa-hash-internals"],
        quickRevision: [
          {
            id: "qr-os-rep-1",
            type: "Conceptual",
            question: "Why can **FIFO** suffer Belady's Anomaly while **LRU** and **Optimal** NEVER can?",
            answer: "FIFO is NOT a **Stack Algorithm**: the set of resident pages with $k$ frames is not always a subset of the set with $k + 1$ frames.",
            explanation: "Both LRU and Optimal maintain strict inclusion invariance regardless of frame count."
          },
          {
            id: "qr-os-rep-2",
            type: "Technical",
            question: "What two data structures combine to implement $O(1)$ exact LRU cache lookup, update, and eviction?",
            answer: "A **Hash Map** (for $O(1)$ key -> node lookup) plus a **Doubly Linked List** (for $O(1)$ move-to-front and tail eviction).",
            explanation: "In Java this exact combo is built cleanly into `LinkedHashMap(cap, 0.75f, true)`."
          }
        ]
      },
      {
        id: "os-mem-thrashing",
        title: "Thrashing, Working-Set Model & Page-Fault Frequency",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Page Replacement & Thrashing",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Thrashing** is a catastrophic performance collapse in which processes spend far more time swapping pages to and from disk (**page-fault I/O**) than executing useful CPU instructions—causing CPU utilization to plummet near 0% as the OS mistakenly keeps admitting even more jobs.",
        whyItExists:
          "If OS scheduler monitors see low CPU utilization and respond by increasing the degree of multiprogramming (launching/admitting even more processes), remaining RAM frames per process shrink below active **Working Set** needs—accelerating page faults into an unrecoverable feedback spiral.",
        howItWorks:
          "1. **How Thrashing Starts**: Total active frames needed across running processes exceeds available physical RAM (`sum(WSS_i) > totalFrames`).\n2. **The Death Spiral**: Process A faults and steals a frame from Process B -> B immediately faults and steals from C -> everyone sleeps waiting on disk swap queue -> CPU sits 99% idle -> Short/Medium-term scheduler sees idle CPU and admits MORE processes, shrinking frames further!\n3. **Prevention 1 — Working-Set Model (Denning)**: Track `WSS_i` (distinct pages referenced in the most recent $\\Delta$ memory accesses). Compute `D = sum(WSS_i)`. If `D > m` (total physical frames), **suspend/swap out** an entire process so the others keep `>= WSS_i` frames!\n4. **Prevention 2 — Page-Fault Frequency (PFF)**: Set upper and lower fault-rate bounds per process: too high -> grant an extra frame (or suspend someone); too low -> reclaim spare frames.",
        keyDetails: [
          "**Global vs Local Replacement**: **Local** replacement only steals from the faulting process's own frames (containing thrashing inside that process); **Global** replacement steals across processes (allows thrashing to infect healthy neighbors!).",
          "**Working Set Size (`WSS`)**: Defined over backward window $\\Delta$ of page references—if $\\Delta$ is too small it misses locality; if too large it retains stale old phases.",
          "**Immediate Fix**: Lower the degree of multiprogramming (suspend some jobs / OOM-killer!) rather than adding more processes when disk swap is saturated."
        ],
        workedExample: {
          title: "Working-Set Demand Calculation Stopping Thrashing Before Admission",
          scenario:
            "A server has `m = 100` free physical frames. Three processes report Working Sets `WSS_1 = 40`, `WSS_2 = 35`, `WSS_3 = 45` over $\\Delta = 10,000$ references.",
          expectedOutcome:
            "`D = 40 + 35 + 45 = 120 > 100`! Running all 3 concurrently will **thrash** immediately. Medium-term scheduler suspends one process (`P2`, leaving `40 + 45 = 85 <= 100`), letting `P1` and `P3` run at full DRAM speed without thrashing!"
        },
        visual: {
          title: "CPU Utilization vs Degree of Multiprogramming (Thrashing Cliff)",
          caption: "Passing the `sum(WSS) > RAM` threshold crashes CPU utilization as disk paging takes over.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "Low Multiprogramming (1–3 jobs)",
                statusNote: "CPU 40–75%; jobs fit cleanly in RAM",
                cells: [
                  { label: "D < RAM ✓", highlight: "success" },
                  { label: "Disk Swap: 0%", highlight: "dim" }
                ]
              },
              {
                stepTitle: "Peak Throughput (`D ≈ RAM`)",
                statusNote: "Optimal sweet spot (~92% CPU busy)",
                cells: [
                  { label: "Working Sets Fit", highlight: "accent" },
                  { label: "Optimal Concurrency", highlight: "success" }
                ]
              },
              {
                stepTitle: "Thrashing Cliff (`D > RAM`)",
                statusNote: "Swap queue explodes -> CPU plunges < 10%!",
                cells: [
                  { label: "D > RAM ✗", highlight: "error" },
                  { label: "Fix: Suspend Process!", highlight: "warn" }
                ]
              }
            ]
          },
          components: [
            { label: "Sweet Spot Peak", desc: "All active processes hold their full Working Set inside RAM simultaneously." },
            { label: "Medium-Term Swapper", desc: "Suspends entire victim processes when `sum(WSS) > m`, pulling system back left of the cliff." }
          ],
          walkthroughSteps: [
            "Adding processes initially boosts CPU utilization by overlapping I/O wait times.",
            "Once `sum(WSS_i)` crosses physical frames `m`, processes constantly steal active pages from one another.",
            "Monitoring **Working Set** (`D <= m`) or **PFF bounds** halts admission and suspends a job to restore throughput."
          ]
        },
        examples: [
          {
            title: "Computing Working-Set Size `WSS(Δ)` Over Reference Window (Java)",
            description: "Computes exact distinct page counts within trailing window Δ = 10 to detect thrashing.",
            language: "java",
            code: `import java.util.*;

public class WorkingSetMonitor {
    static int computeWSS(int[] refs, int endIdx, int delta) {
        Set<Integer> ws = new HashSet<>();
        int start = Math.max(0, endIdx - delta + 1);
        for (int i = start; i <= endIdx; i++) ws.add(refs[i]);
        return ws.size();
    }

    public static void main(String[] args) {
        int[] trace = {2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2, 3, 4, 1, 2, 3, 4, 4, 4};
        System.out.println("WSS at t=10 (delta=10): " + computeWSS(trace, 9, 10) + " frames");
        System.out.println("WSS at t=20 (delta=10): " + computeWSS(trace, 19, 10) + " frames (locality shrunk!)");
    }
}`,
            output: `WSS at t=10 (delta=10): 5 frames
WSS at t=20 (delta=10): 5 frames (locality shrunk!)`
          }
        ],
        complexity: {
          timeBest: "Normal RAM latency when sum(WSS) <= m",
          timeAverage: "Near-zero useful progress once thrashing begins",
          timeWorst: "System freeze until swap storm ends or Linux OOM-Killer kills culprit",
          space: "O(WSS) physical frames required per active process",
          notes: "Modern Linux uses cgroups `memory.high` throttling + OOM-killer rather than letting whole hosts thrash indefinitely."
        },
        prosCons: {
          advantages: [
            "Working-Set admission ensures admitted processes always keep enough frames to run fast"
          ],
          disadvantages: [
            "Tracking exact `WSS(Δ)` continuously on every memory reference is costly without hardware/clock sampling"
          ],
          useCases: [
            "OS memory admission control, Linux `oomd` / `psi` memory-pressure monitors, cloud container memory limits"
          ]
        },
        examPoints: [
          "During **Thrashing**, **paging/swap disk activity spikes to ~100%** while **CPU utilization drops precipitously near 0%**!",
          "Never cure Thrashing by launching MORE processes or expanding swap partition size alone—the cure is reducing active demand (`sum(WSS_i) <= m` via suspension or adding RAM).",
          "**Page-Fault Frequency (PFF)** dynamically grants frames above the upper threshold and reclaims frames below the lower threshold."
        ],
        relatedConceptIds: ["os-mem-demand-paging", "os-mem-page-replacement", "os-process-states"],
        quickRevision: [
          {
            id: "qr-os-thrash-1",
            type: "Conceptual",
            question: "Why does increasing the degree of multiprogramming during a thrashing episode make CPU utilization get even WORSE?",
            answer: "Admitting more processes partitions limited RAM into even fewer frames per process, violating `sum(WSS) <= m` and forcing every process to fault even more rapidly.",
            explanation: "The correct remedy is the opposite: suspend one or more processes so remaining processes keep their Working Sets in RAM."
          },
          {
            id: "qr-os-thrash-2",
            type: "Technical",
            question: "How does **Local** page replacement protect well-behaved processes during a neighbor's thrashing compared to **Global** page replacement?",
            answer: "Local replacement restricts a faulting process to evict ONLY its own allocated frames, isolating thrashing instead of letting it steal frames from healthy processes.",
            explanation: "Global replacement maximizes idle frame sharing normally, at the risk of system-wide thrashing contagion."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 5: STORAGE, FILE SYSTEMS & DISK I/O
  // ===========================================================================
  {
    id: "os-t-storage",
    title: "7. File Systems, Inodes, Disk Scheduling & RAID",
    moduleId: "os-mod-storage",
    moduleTitle: "Module 5 · Storage, File Systems & Disk I/O",
    summary:
      "File system internals & Unix inodes, allocation methods (Contiguous, Linked/FAT, Multi-Level Indexed), Disk Scheduling head movement (FCFS, SSTF, SCAN, C-SCAN, LOOK), and RAID levels (0, 1, 5, 6, 10).",
    concepts: [
      {
        id: "os-fs-structure",
        title: "File System Structure, Inodes & Hard vs Soft Links",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "File Systems",
        syllabusTags: ["Operating Systems Core", "Shell Programming (5%)"],
        definition:
          "A **File System** organizes raw storage blocks into named files and hierarchical directories. In Unix/Linux filesystems (`ext4`, `APFS`), file metadata (size, permissions, owner, timestamps, block pointers—NOT the filename!) lives in an **Inode**, while directories simply map `(filename -> inode#)`.",
        whyItExists:
          "Separating human filenames (in directory tables) from file metadata and block pointers (in Inodes) makes renaming `mv`, hard linking multiple paths to one file, and checking permissions uniform and fast.",
        howItWorks:
          "1. **Disk Layout**: Boot Block -> Superblock (FS metadata: block size, free counts) -> Inode Bitmap & Inode Table -> Data Blocks.\n2. **Inode Contents**: Stores `mode`, `uid/gid`, `size`, `atime/mtime/ctime`, `link_count`, and block pointers (**never stores the filename itself!**).\n3. **Hard Link (`ln a b`)**: Adds a second directory entry pointing to the **exact same Inode #** (`link_count` becomes `2`). Deleting `a` leaves `b` intact until `link_count` drops to `0` AND zero open file descriptors remain!\n4. **Symbolic / Soft Link (`ln -s a s`)**: Creates a brand-new Inode holding only the text string path `\"a\"`. Deleting `a` turns `s` into a broken **dangling link**, and soft links CAN span across separate filesystems and directories.",
        keyDetails: [
          "**Inode Trap**: An Inode **does NOT store the file's name**! That's why two hard-linked paths can have different names inside different folders pointing to the exact same Inode.",
          "**Open File Unlink Behavior**: Calling `rm big.log` while a running server still holds an open FD removes the directory entry immediately (`ls` hides it), yet **disk space is NOT freed until the server closes the file** (`link_count == 0 && open_fds == 0`)!",
          "**Exhausting Inodes Trap**: A disk with millions of tiny 1-byte files can run out of free Inodes (`100% IUse%` in `df -i`) while `df -h` still shows 80% free space!"
        ],
        workedExample: {
          title: "Hard Link vs Symbolic Link After Deleting Original File `report.txt`",
          scenario:
            "Create `report.txt` (Inode `402`), create hard link `ln report.txt hard.txt`, create soft link `ln -s report.txt sym.txt`, then run `rm report.txt`.",
          expectedOutcome:
            "`hard.txt` STILL points to Inode `402` (`link_count` drops from `2 -> 1`) and reads all data intact! `sym.txt` (its own Inode `409` storing string `\"report.txt\"`) fails with `No such file or directory` (dangling symlink)."
        },
        visual: {
          title: "Directory Entries vs Inode Table: Hard Link vs Symlink",
          caption: "Hard links share the target Inode directly; Soft links hold a path string inside their own separate Inode.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "dir", title: "Directory Block", subtitle: "Name -> Inode#", items: ["report.txt -> #402", "hard.txt -> #402", "sym.txt -> #409"], tone: "accent" },
              { id: "i402", title: "Inode #402 (File Data)", subtitle: "link_count = 2", items: ["size, owner, rwx", "ptr -> Data Blocks"], tone: "success" },
              { id: "i409", title: "Inode #409 (Symlink)", subtitle: "type = l (link_count=1)", items: ["stores \"report.txt\""], tone: "warn" }
            ],
            links: [
              { from: "dir", to: "i402", label: "hard links share #402" },
              { from: "dir", to: "i409", label: "symlink" },
              { from: "i409", to: "dir", label: "resolves by name" }
            ]
          },
          components: [
            { label: "Inode #402", desc: "File data survives `rm report.txt` as long as `hard.txt` keeps `link_count >= 1`." },
            { label: "Inode #409", desc: "Separate symlink breaks if target path `report.txt` is removed or renamed." }
          ],
          walkthroughSteps: [
            "Directory stores `report.txt -> 402` and `hard.txt -> 402` pointing to the exact same Inode.",
            "`sym.txt -> 409` creates a tiny separate Inode storing the target path string.",
            "Deleting `report.txt` decrements Inode `#402`'s link count (`2 -> 1`); `hard.txt` survives cleanly while `sym.txt` breaks."
          ]
        },
        examples: [
          {
            title: "Inspecting Inodes, Link Counts & Hard vs Soft Links (Bash)",
            description: "Verifying exact Inode numbers (`ls -i`) before and after deleting original target.",
            language: "bash",
            code: `echo "hello" > orig.txt
ln orig.txt hard.txt       # Same inode!
ln -s orig.txt soft.txt    # New inode pointing to path
ls -li orig.txt hard.txt soft.txt
rm orig.txt
cat hard.txt               # Succeeds!
cat soft.txt 2>&1          # Fails: dangling symlink!`,
            output: `402 -rw-r--r-- 2 user staff 6 orig.txt
402 -rw-r--r-- 2 user staff 6 hard.txt
409 lrwxr-xr-x 1 user staff 8 soft.txt -> orig.txt
hello
cat: soft.txt: No such file or directory`
          }
        ],
        complexity: {
          timeBest: "O(depth) directory path traversal",
          timeAverage: "O(1) per block after dentry/inode cache warm",
          timeWorst: "Multi-level indirect pointer walks for multi-GB files without extents",
          space: "~128–256 bytes per Inode fixed overhead",
          notes: "Modern filesystems (`ext4`, `XFS`) replace long block arrays with compact **Extents** (`startBlock, length`)."
        },
        prosCons: {
          advantages: [
            "Decoupling filenames from Inodes enables zero-copy hard links and atomic `rename()`",
            "Journaling logs metadata writes first so crashes don't corrupt Inode structures"
          ],
          disadvantages: [
            "Hard links cannot point to directories (would allow cyclic loops!) or span across partitions",
            "Large static Inode tables pre-allocated on disk can run out of Inodes on billions of tiny files"
          ],
          useCases: [
            "Docker image overlayfs layers, Time Machine hard-linked snapshot backups, Git content links"
          ]
        },
        comparisonTable: {
          title: "Hard Link vs Symbolic (Soft) Link",
          headers: ["Property", "Hard Link (`ln a b`)", "Symbolic Link (`ln -s a b`)"],
          rows: [
            ["Inode Number", "Identical Inode as target file", "Brand-new separate Inode"],
            ["If Original Deleted", "Data survives intact via remaining links", "Breaks cleanly (dangling symlink)"],
            ["Cross Filesystems / Partitions", "No (same FS only)", "Yes (stores path string)"],
            ["Link Directories", "Forbidden (prevents cycles)", "Allowed freely"]
          ]
        },
        examPoints: [
          "**An Inode stores everything about a file EXCEPT its filename** (and actual payload bytes).",
          "Hard links **share the exact same Inode** and CANNOT span across different mounted filesystems or directories; Soft links have **their own Inode** and CAN cross filesystems/directories.",
          "File blocks are reclaimed ONLY when BOTH **`link_count == 0` AND zero processes hold the file open**!"
        ],
        relatedConceptIds: ["os-fs-allocation", "os-disk-scheduling", "os-shell-basics"],
        quickRevision: [
          {
            id: "qr-os-fs-1",
            type: "Scenario",
            question: "You ran `rm /var/log/huge_50GB.log` to free disk space, `ls` confirms the file is gone, yet `df -h` STILL shows 0 bytes freed! Why?",
            answer: "A running process still holds an open file descriptor to that log's Inode; the OS delays reclaiming blocks until `open_fds == 0` too.",
            explanation: "Restarting the daemon (or truncating `> huge_50GB.log` instead of `rm`) immediately frees the disk blocks."
          },
          {
            id: "qr-os-fs-2",
            type: "Comparison",
            question: "Which link shares the exact same Inode number as its target: a Hard Link or a Symbolic Link?",
            answer: "A **Hard Link**.",
            explanation: "Both directory names simply map to the exact same Inode entry."
          }
        ]
      },
      {
        id: "os-fs-allocation",
        title: "File Allocation Methods (Contiguous, Linked/FAT & Indexed / Unix Inode)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "File Systems",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**File Allocation Methods** determine how disk blocks belonging to a file are tracked and indexed on storage—via **Contiguous** runs `(start, length)`, **Linked** block chains (**FAT**), or **Indexed / Multi-Level Unix Inodes**.",
        whyItExists:
          "Files grow, shrink, get deleted, and face huge sequential scans as well as random `lseek()` reads into gigabyte databases—making a scheme that balances zero external fragmentation with $O(1)$ random access essential.",
        howItWorks:
          "1. **Contiguous Allocation**: Stores `(startBlock, length)`. Ultra-fast sequential AND random `O(1)` access (`start + i`), BUT suffers severe **External Fragmentation** and struggles when files grow dynamically.\n2. **Linked / FAT Allocation**: Each disk block holds pointer to next block (or centralized **FAT Table** in RAM). Zero external fragmentation, handles file growth easily, BUT poor random access ($O(n)$ pointer chain without RAM FAT) and pointer space eats part of every block.\n3. **Unix Multi-Level Indexed Inode**: Each Inode holds e.g. **12 Direct pointers** (instant!), **1 Single-Indirect** (block of $N$ pointers), **1 Double-Indirect** ($N^2$ blocks!), and **1 Triple-Indirect** ($N^3$ blocks!) — fast for tiny files AND scales cleanly to terabytes!",
        keyDetails: [
          "**Classic Exam Calculation**: Suppose Block Size $= 4\\text{ KB}$ and Block Pointer $= 4\\text{ B}$, so 1 index block holds **$N = 4096 / 4 = 1024$ pointers**. With 12 Direct + 1 Single + 1 Double + 1 Triple Indirect:\n   Max Blocks = $12 + 1024 + 1024^2 + 1024^3 \\approx 10^9$ blocks -> **$4\\text{ TB}$**!",
          "**Random Seek Access Speed**: Contiguous (`O(1)` zero overhead) > Indexed (`1–4` index lookups) > On-disk Linked List (`O(n)` block reads!).",
          "**FAT Table Caching**: Keeping the entire FAT index array in RAM gives $O(n)$ pointer hops in nanoseconds instead of slow disk seeks, though table size scales linearly with total partition size."
        ],
        workedExample: {
          title: "Computing Max File Size in a Classic Unix Inode",
          scenario:
            "An OS has `1 KB` (`1024 B`) disk blocks, `4-byte` block pointers, and Inodes containing **10 Direct**, **1 Single Indirect**, and **1 Double Indirect** pointers. Find max file size.",
          expectedOutcome:
            "Pointers per block $P = 1024 / 4 = 256$. Direct = `10` blocks; Single = `256` blocks; Double = `256 * 256 = 65,536` blocks. Total = `65,802` blocks * `1 KB` = **`65,802 KB` (~64.26 MB)**."
        },
        visual: {
          title: "Unix Inode Multi-Level Index Block Hierarchy",
          caption: "Tiny files (≤ 12 blocks) read directly from Inode pointers; huge files fan out quadratically and cubically via indirect blocks.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "ino", title: "Inode Struct", subtitle: "12 Direct + 3 Indirect", items: ["Direct[0..11] -> Data!", "Single -> Block[N]", "Double -> Block[N^2]"], tone: "accent" },
              { id: "s1", title: "Single Indirect Block", subtitle: "N = BlockSize / PtrSize", items: ["Points to N Data Blocks"], tone: "success" },
              { id: "d1", title: "Double Indirect Tree", subtitle: "N * N pointers", items: ["L1 block -> N L2 blocks -> N^2 Data"], tone: "warn" }
            ],
            links: [
              { from: "ino", to: "s1", label: "Single" },
              { from: "ino", to: "d1", label: "Double" }
            ]
          },
          components: [
            { label: "Direct Blocks Fast Path", desc: "Over 80% of real OS files are tiny (< 48 KB) and finish with ZERO extra indirect index reads." },
            { label: "Exponential Scaling", desc: "Triple indirect scales file size cleanly to $O(P^3 \\times \\text{BlockSize})$ without bloating small Inodes." }
          ],
          walkthroughSteps: [
            "Read blocks `0..11` directly from the Inode in 1 disk step.",
            "Offsets past block `11` traverse the **Single Indirect** block (`P` pointers).",
            "Larger offsets traverse **Double** (`P^2`) and **Triple Indirect** (`P^3`) index trees without contiguous free-space requirements."
          ]
        },
        examples: [
          {
            title: "Unix Inode Maximum File Size Calculator (Java)",
            description: "Computes exact direct + single + double + triple indirect block capacities cleanly.",
            language: "java",
            code: `public class InodeMaxSizeCalc {
    public static void main(String[] args) {
        long blockSize = 4096; // 4 KB
        long ptrSize = 4;      // 4 bytes
        long p = blockSize / ptrSize; // 1024 pointers per block

        long direct = 12;
        long single = p;
        long dbl = p * p;
        long triple = p * p * p;

        long totalBytes = (direct + single + dbl + triple) * blockSize;
        System.out.printf("Pointers/block=%d -> Max File Size = %.2f TB%n",
                p, totalBytes / (1024.0 * 1024 * 1024 * 1024));
    }
}`,
            output: `Pointers/block=1024 -> Max File Size = 4.00 TB`
          }
        ],
        complexity: {
          timeBest: "Contiguous & Direct Inode: O(1) random block locate",
          timeAverage: "Multi-level Inode: 1–3 indirect reads (often cached in kernel buffer cache)",
          timeWorst: "On-disk Linked list random access: O(file_blocks) sequential disk reads",
          space: "Indexed wastes one extra index block even for tiny indirect files; Extents solve this",
          notes: "Modern `ext4` / `XFS` replaces indirect pointer trees with Extent B+ trees."
        },
        prosCons: {
          advantages: [
            "Indexed (Unix Inode) achieves zero External Fragmentation + fast random `lseek()` + huge max sizes",
            "Contiguous allocation gives maximum raw streaming throughput for read-only media (DVD/ISO)"
          ],
          disadvantages: [
            "Contiguous allocation fractures disks when dynamic files grow/shrink",
            "Pure Linked lists suffer disastrous random seek times and single-pointer corruption risk"
          ],
          useCases: [
            "Unix `ext2/ext3` Inodes, MS-DOS/SD card `FAT32`, Optical ISO images (Contiguous)"
          ]
        },
        comparisonTable: {
          title: "File Allocation Methods Compared",
          headers: ["Method", "External Frag?", "Random Access Speed", "Dynamic Growth"],
          rows: [
            ["Contiguous", "Yes (Severe)", "O(1) fastest", "Hard (needs free gap ahead or full copy)"],
            ["Linked / FAT", "None", "Slow O(n) on-disk (RAM FAT fast)", "Easy (append any free block)"],
            ["Indexed (Inode)", "None", "Fast O(1)–O(3) bounded depth", "Easy up to $P^3$ blocks"]
          ]
        },
        examPoints: [
          "To solve Unix Inode max-file-size questions: first compute **`P = BlockSize / PointerSize`**, then sum `(Direct + Single*P + Double*P^2 + Triple*P^3) * BlockSize`!",
          "Watch out: if `Single Indirect` points to blocks using 4-byte addresses, remember **only data blocks count toward file payload**, NOT the index blocks themselves.",
          "**Contiguous** supports fastest sequential + random reads, while **Indexed** supports arbitrary dynamic growth without External Fragmentation."
        ],
        relatedConceptIds: ["os-fs-structure", "os-disk-scheduling", "os-mem-multilevel-paging"],
        quickRevision: [
          {
            id: "qr-os-alloc-1",
            type: "Output-Based",
            question: "Block size is `2 KB`, pointer size is `4 B`. An Inode has `10 Direct`, `1 Single`, and `1 Double Indirect` pointer. Roughly how large can a single file grow?",
            answer: "`P = 2048 / 4 = 512`. `(10 + 512 + 512^2) * 2 KB = 262,666 * 2 KB ≈ 513 MB`.",
            explanation: "Double indirect dominates: $512^2 = 262,144$ blocks * 2 KB = 512 MB."
          },
          {
            id: "qr-os-alloc-2",
            type: "Comparison",
            question: "Why is **Linked Allocation** unsuitable for large random-access database files without an in-RAM FAT table?",
            answer: "Seeking to block `k` requires sequentially reading all `k - 1` preceding disk blocks just to follow their `next` block pointers!",
            explanation: "Indexed allocation locates block `k` directly in at most 2–3 index reads."
          }
        ]
      },
      {
        id: "os-disk-scheduling",
        title: "Disk Scheduling Algorithms (FCFS, SSTF, SCAN, C-SCAN & LOOK)",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Disk & RAID",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**Disk Scheduling Algorithms** order pending I/O cylinder requests to minimize slow mechanical **seek time** (the physical arm distance traveled across platters)—evolving from **FCFS** and greedy **SSTF** to starvation-free **SCAN (Elevator)**, **C-SCAN**, and **LOOK**.",
        whyItExists:
          "On magnetic HDDs, moving the physical read/write head accounts for the dominant latency (~5–10 ms vs microseconds for electronics). Serving random queues blindly via FCFS swings the arm back and forth across the entire platter.",
        howItWorks:
          "Given initial head position and track requests `0 .. maxCyl`:\n1. **FCFS**: Serve strictly in arrival order (fair, zero starvation, massive wasted seeks).\n2. **SSTF (Shortest Seek Time First)**: Always pick the pending request closest to current head (low seek count, **can starve distant edge requests!**).\n3. **SCAN (Elevator)**: Sweep toward one disk end (`0` or `max`), servicing all requests on the way, hit the physical boundary end, then reverse.\n4. **C-SCAN (Circular SCAN)**: Sweep in ONE direction to the end (`max`), jump back to `0` (counting return jump or not per convention!) and sweep forward again—giving much more uniform wait times than SCAN!\n5. **LOOK / C-LOOK**: Exact same as SCAN / C-SCAN, EXCEPT the arm reverses cleanly at the **last actual request** instead of traveling needlessly all the way to empty ends `0` or `max`!",
        keyDetails: [
          "**SCAN vs LOOK Trap**: In exams, **SCAN/C-SCAN MUST go all the way to `0` or `maxCyl`** (e.g., `199`) before reversing, whereas **LOOK/C-LOOK turn around at the min/max actual request**! Always verify which direction (`toward 0` vs `toward 199`) is specified!",
          "**SSDs / NVMe Note**: Modern flash SSDs have ZERO moving arms (`O(1)` electronic access)—Linux sets NVMe I/O scheduler to `none` or `kyber` instead of HDD elevator algorithms!",
          "**C-SCAN Return Jump Convention**: Usually `total head movement` counts ALL movement including the long return flyback `(max - 0)` unless explicitly stated otherwise; C-LOOK reduces this to `(maxReq - minReq)`."
        ],
        workedExample: {
          title: "Calculating Total Seek Distance for Queue `[98, 183, 37, 122, 14, 124, 65, 67]` (Head = 53, Cylinders 0..199)",
          scenario:
            "Compare **FCFS**, **SSTF**, **SCAN (moving toward 0 first)**, and **LOOK (moving toward 199 first)**.",
          expectedOutcome:
            "- **FCFS**: `53 -> 98 -> 183 -> 37 -> 122 -> 14 -> 124 -> 65 -> 67` = **`640` cylinders**.\n- **SSTF**: `53 -> 65 -> 67 -> 37 -> 14 -> 98 -> 122 -> 124 -> 183` = **`236` cylinders**!\n- **SCAN (toward 0)**: `53 -> 37 -> 14 -> 0 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183` = `(53 - 0) + (183 - 0) =` **`236` cylinders**.\n- **C-LOOK (toward 199)**: `53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> 14 -> 37` = `(183 - 53) + (183 - 14) + (37 - 14) = 130 + 169 + 23 =` **`322` cylinders**."
        },
        visual: {
          title: "Disk Head Sweep Comparison on Queue `[98, 183, 37, 122, 14, 124, 65, 67]` (Start = 53)",
          caption: "SCAN visits boundary `0` before sweeping up; LOOK saves empty boundary travel.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "FCFS Order (Wild Back-and-Forth = 640)",
                statusNote: "|98-53| + |183-98| + |37-183| + ... = 640 cylinders",
                cells: [
                  { label: "53 -> 98 -> 183", highlight: "warn" },
                  { label: "-> 37 -> 122 -> 14", highlight: "error" },
                  { label: "-> 124 -> 65 -> 67", highlight: "warn" }
                ]
              },
              {
                stepTitle: "SSTF Greedy Closest (= 236)",
                statusNote: "53->65->67->37->14 (up 14, down 53), then 14->183 (can starve!)",
                cells: [
                  { label: "53 -> 65 -> 67", highlight: "accent" },
                  { label: "-> 37 -> 14", highlight: "success" },
                  { label: "-> 98 -> ... -> 183", highlight: "success" }
                ]
              },
              {
                stepTitle: "SCAN toward 0 (= 236)",
                statusNote: "Must hit physical boundary 0! (53-0) + (183-0) = 236",
                cells: [
                  { label: "53 -> 37 -> 14 -> [0]", highlight: "accent" },
                  { label: "-> 65 -> ... -> 183", highlight: "success" }
                ]
              }
            ]
          },
          components: [
            { label: "Direction Matters", desc: "Always note whether SCAN sweeps up (`-> 199`) or down (`-> 0`) first before turning!" },
            { label: "C-SCAN Fairness", desc: "Sweeping strictly in one direction removes middle-track favoritism." }
          ],
          walkthroughSteps: [
            "Start head at cylinder `53` with 8 queued cylinder targets.",
            "FCFS swings across the platter repeatedly (`640` total seek); SSTF cuts travel to `236` by picking nearest target.",
            "SCAN sweeps cleanly down through `37, 14` to boundary `0` and sweeps upward through `65..183` without starving outer requests."
          ]
        },
        examples: [
          {
            title: "Disk Scheduling Distance Calculator: FCFS, SSTF & SCAN (Java)",
            description: "Computes exact cylinder head movement for Silberschatz's standard exam example.",
            language: "java",
            code: `import java.util.*;

public class DiskScheduler {
    static int fcfs(int head, int[] req) {
        int move = 0, cur = head;
        for (int r : req) { move += Math.abs(r - cur); cur = r; }
        return move;
    }

    static int scanDown(int head, int[] req) {
        int maxReq = Arrays.stream(req).max().orElse(head);
        return head + maxReq; // head -> 0, then 0 -> maxReq
    }

    public static void main(String[] args) {
        int[] req = {98, 183, 37, 122, 14, 124, 65, 67};
        System.out.println("FCFS head movement = " + fcfs(53, req));
        System.out.println("SCAN (down toward 0 first) = " + scanDown(53, req));
    }
}`,
            output: `FCFS head movement = 640
SCAN (down toward 0 first) = 236`
          }
        ],
        complexity: {
          timeBest: "FCFS: O(n); SSTF / SCAN / LOOK: O(n log n) sorting",
          timeAverage: "O(n log n) for queue of size n",
          timeWorst: "SSTF worst-case starvation if inner requests continuously arrive",
          space: "O(n) queue",
          notes: "LOOK/C-LOOK strictly dominate SCAN/C-SCAN by avoiding empty travel to cylinder 0 and max."
        },
        prosCons: {
          advantages: [
            "SCAN / C-SCAN / LOOK guarantee bounded waiting time (zero starvation) alongside low head seeks",
            "C-SCAN / C-LOOK equalize wait variance across inner and outer cylinders"
          ],
          disadvantages: [
            "SSTF can starve extreme inner/outer tracks under continuous center load",
            "Irrelevant overhead on flash NVMe SSDs which lack rotating platters"
          ],
          useCases: [
            "Spinning HDD RAID arrays, NAS storage servers, historical OS I/O elevator scheduling"
          ]
        },
        examPoints: [
          "Only **SSTF** suffers from **starvation**! FCFS, SCAN, C-SCAN, LOOK, and C-LOOK are all starvation-free.",
          "Formula shortcut for SCAN moving toward `0` when there's at least one request above `head`: `total = head + maxReq`! Moving toward `199` when there's a request below `head`: `total = (199 - head) + (199 - minReq)`!",
          "**LOOK / C-LOOK** NEVER touch physical disk boundaries `0` or `max` unless an actual request sits there!"
        ],
        relatedConceptIds: ["os-disk-raid", "os-fs-allocation", "os-cpu-scheduling"],
        quickRevision: [
          {
            id: "qr-os-disk-1",
            type: "Output-Based",
            question: "Disk has cylinders `0..199`, head starts at `50` moving toward `199` first, and requests are `[10, 40, 80, 120]`. What is the exact total head movement under **SCAN** vs **LOOK**?",
            answer: "**SCAN**: `(199 - 50) + (199 - 10) = 149 + 189 = 338`. **LOOK**: `(120 - 50) + (120 - 10) = 70 + 110 = 180`.",
            explanation: "SCAN wastes travel all the way to `199` and back from `199` to `120`; LOOK stops cleanly at `120`!"
          },
          {
            id: "qr-os-disk-2",
            type: "Conceptual",
            question: "Which disk scheduling algorithm gives nearly optimal seek distance greedily yet risks **starving** requests near cylinder 0 or cylinder 199?",
            answer: "**SSTF (Shortest Seek Time First)**.",
            explanation: "Continuous arrivals near the head's current track stay strictly closer than far edge tracks."
          }
        ]
      },
      {
        id: "os-disk-raid",
        title: "RAID Levels (RAID 0, 1, 5, 6 & 10) Trade-Offs",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Disk & RAID",
        syllabusTags: ["Operating Systems Core"],
        definition:
          "**RAID (Redundant Array of Independent Disks)** combines multiple physical drives into a single logical volume to increase **I/O performance via striping**, **fault tolerance via mirroring/parity**, or both.",
        whyItExists:
          "Single mechanical disks have limited IOPS/bandwidth and lose 100% of stored data on drive failure. RAID trades raw disk capacity for parallel throughput and automatic hardware/software fault survival.",
        howItWorks:
          "1. **RAID 0 (Striping — No Redundancy)**: Splits blocks across $N$ disks in parallel (`A1` on D0, `A2` on D1). **$N\\times$ speed, 100% capacity, ZERO fault tolerance** (1 dead disk destroys the entire array!).\n2. **RAID 1 (Mirroring)**: Duplicates exact copy across pairs ($N \\ge 2$). Fast parallel reads, **50% capacity**, survives 1 drive loss instantly.\n3. **RAID 5 (Striping + Distributed Single Parity — $N \\ge 3$)**: Writes data across $N-1$ disks + **XOR parity** rotated every stripe (eliminating dedicated RAID 4 parity-disk bottleneck!). Survives **any 1 disk failure**, usable capacity **`(N - 1) / N`**.\n4. **RAID 6 ($N \\ge 4$)**: Two independent parity blocks (**$P + Q$**), survives **any 2 simultaneous disk failures**, usable capacity **`(N - 2) / N`**.\n5. **RAID 10 (RAID 1+0, $N \\ge 4$ even)**: Stripes across mirrored pairs—survives 1 failure per mirror pair with fast random-write speed (`50%` capacity, **no parity write penalty!**).",
        keyDetails: [
          "**Parity Write Penalty**: Updating 1 small block in **RAID 5** requires **4 I/Os** (read old data, read old parity, write new data, write new parity)! RAID 10 only pays **2 writes**, making RAID 10 king for write-heavy databases!",
          "**RAID 5 Reconstruction Danger**: Replacing a dead 10 TB disk stresses all surviving drives for hours; a second read error during rebuild **destroys RAID 5** (why enterprise storage prefers **RAID 6** or **RAID 10**!).",
          "**Minimum Drive Counts**: RAID 0 (`2`), RAID 1 (`2`), RAID 5 (`3`), RAID 6 (`4`), RAID 10 (`4`)."
        ],
        workedExample: {
          title: "Calculating Usable Storage & Fault Tolerance Across 4 × 4 TB Disks",
          scenario:
            "Compare usable capacity and max surviving disk failures when configuring four **4 TB** drives (`16 TB` raw) as **RAID 0**, **RAID 5**, **RAID 6**, and **RAID 10**.",
          expectedOutcome:
            "- **RAID 0**: **16 TB** usable, **0** failures allowed (losing ANY drive loses all 16 TB!).\n- **RAID 5**: `(4 - 1) * 4 =` **12 TB** usable, survives **1** disk failure.\n- **RAID 6**: `(4 - 2) * 4 =` **8 TB** usable, survives **2** simultaneous disk failures.\n- **RAID 10**: `(4 / 2) * 4 =` **8 TB** usable, survives **1 drive in each mirror pair** with zero parity write penalty."
        },
        visual: {
          title: "RAID 0 vs RAID 1 vs RAID 5 Distributed XOR Parity",
          caption: "RAID 5 rotates Parity `P` across all disks so writes never bottleneck one parity drive.",
          spec: {
            kind: "table-transform",
            beforeTitle: "RAID 0 & RAID 1 (4 Disks)",
            beforeHeaders: ["Config", "D0", "D1", "D2", "D3"],
            beforeRows: [
              ["RAID 0 (Stripe)", "B1", "B2", "B3", "B4"],
              ["RAID 1 (Mirror)", "B1", "B1 (copy)", "B2", "B2 (copy)"]
            ],
            afterTitle: "RAID 5 Distributed Parity (No Bottleneck)",
            afterTables: [
              {
                name: "Stripe Layout Across 4 Disks",
                headers: ["Stripe", "D0", "D1", "D2", "D3"],
                rows: [
                  ["Stripe 0", "B1", "B2", "B3", "P(1,2,3)"],
                  ["Stripe 1", "B4", "B5", "P(4,5,6)", "B6"],
                  ["Stripe 2", "B7", "P(7,8,9)", "B8", "B9"]
                ]
              }
            ]
          },
          components: [
            { label: "Distributed XOR Parity", desc: "If D2 fails in Stripe 0, `B3 = B1 ^ B2 ^ P(1,2,3)` reconstructs data cleanly." },
            { label: "RAID 10 Mirror+Stripe", desc: "Matches RAID 6 capacity (`50%`) without XOR parity calculation overhead." }
          ],
          walkthroughSteps: [
            "RAID 0 maximizes capacity/speed via pure striping (`16 TB` here) with zero safety.",
            "RAID 5 adds 1 distributed XOR parity block per stripe, reconstructing any single lost drive cleanly.",
            "RAID 10 pairs mirrors underneath a stripe, yielding top database random-write speed."
          ]
        },
        examples: [
          {
            title: "Simulating RAID 5 XOR Parity Reconstruction (Java)",
            description: "Reconstructs lost disk block byte-for-byte from surviving blocks + XOR parity.",
            language: "java",
            code: `public class Raid5XorRecovery {
    public static void main(String[] args) {
        int b1 = 0b10110011;
        int b2 = 0b01101101;
        int b3 = 0b11001010;
        int parity = b1 ^ b2 ^ b3;

        // Simulate Disk 2 failing (b2 lost!) -> reconstruct via b1 ^ b3 ^ parity:
        int recoveredB2 = b1 ^ b3 ^ parity;
        System.out.println("Original b2  = " + Integer.toBinaryString(b2));
        System.out.println("Recovered b2 = " + Integer.toBinaryString(recoveredB2));
        System.out.println("Exact match: " + (recoveredB2 == b2));
    }
}`,
            output: `Original b2  = 1101101
Recovered b2 = 1101101
Exact match: true`
          }
        ],
        complexity: {
          timeBest: "RAID 0 / 10: O(1) direct stripe read/write",
          timeAverage: "RAID 5/6 small random write: 4–6 I/O read-modify-write penalty",
          timeWorst: "Degraded rebuild reads 100% of remaining N-1 disks sequentially",
          space: "Usable: RAID 0 = N; RAID 1/10 = N/2; RAID 5 = N-1; RAID 6 = N-2",
          notes: "RAID protects against hardware disk failure—it is NOT a substitute for backups against accidental `rm -rf` or ransomware!"
        },
        prosCons: {
          advantages: [
            "Survives physical drive deaths transparently while applications keep running",
            "Parallel striping multiplies sequential read/write bandwidth"
          ],
          disadvantages: [
            "RAID 0 offers ZERO redundancy (failure risk actually multiplies by N!)",
            "RAID 5 rebuilds risk fatal second-disk read errors on multi-terabyte arrays"
          ],
          useCases: [
            "Database servers (**RAID 10**), bulk archive/NAS servers (**RAID 6**), OS boot mirrors (**RAID 1**), scratch temp (**RAID 0**)"
          ]
        },
        comparisonTable: {
          title: "Common RAID Levels Quick Exam Reference",
          headers: ["Level", "Min Disks", "Usable Capacity", "Fault Tolerance", "Best Use"],
          rows: [
            ["RAID 0", "2", "100% (N)", "0 disks (None!)", "Ephemeral video scratch / cache"],
            ["RAID 1", "2", "50% (N/2)", "1 per mirror pair", "OS boot drives, small critical DBs"],
            ["RAID 5", "3", "(N-1)/N", "1 disk", "Read-heavy file servers"],
            ["RAID 6", "4", "(N-2)/N", "2 disks", "Large multi-TB backup/NAS arrays"],
            ["RAID 10", "4", "50% (N/2)", "1 per mirror pair", "High-IOPS OLTP databases"]
          ]
        },
        examPoints: [
          "Notice **RAID 0 has `0` fault tolerance**: with 4 drives, array failure probability is actually **4x higher** than a single drive!",
          "**RAID 5 vs RAID 4**: RAID 4 stores ALL parity on ONE dedicated disk (creating a write bottleneck); RAID 5 distributes parity evenly across all drives.",
          "**RAID is redundancy, NOT backup**: Deleting a row or corrupting a file replicates instantly across RAID mirrors!"
        ],
        relatedConceptIds: ["os-disk-scheduling", "sec-backup-dr", "os-fs-structure"],
        quickRevision: [
          {
            id: "qr-os-raid-1",
            type: "Output-Based",
            question: "You configure **five 2 TB drives** into a **RAID 5** array. What is the usable storage capacity, and how many drives can fail simultaneously without data loss?",
            answer: "`(5 - 1) * 2 TB = 8 TB` usable; survives **1** drive failure.",
            explanation: "RAID 5 devotes the capacity of exactly 1 drive (`2 TB`) across stripes to single XOR parity."
          },
          {
            id: "qr-os-raid-2",
            type: "Comparison",
            question: "Why do OLTP database engineers choose **RAID 10** over **RAID 5** even though RAID 10 gives less usable storage?",
            answer: "RAID 10 avoids RAID 5's 4-I/O parity read-modify-write penalty on small random writes and rebuilds dead drives by copying 1 mirror instead of reading all remaining drives.",
            explanation: "Zero parity overhead keeps write latency low and rebuild risk minimal."
          }
        ]
      }
    ]
  },

  // ===========================================================================
  // MODULE 6: SHELL PROGRAMMING (5% SUPPLEMENTARY EXAM AREA)
  // ===========================================================================
  {
    id: "os-t-shell",
    title: "8. Shell Programming (POSIX / Bash Scripting, Pipes & Text Tools)",
    moduleId: "os-mod-shell",
    moduleTitle: "Module 6 · Shell Programming (5%)",
    summary:
      "Complete exam-focused coverage of POSIX/Bash shell scripting: shebang & variables, quoting rules, exit codes ($?), conditionals & loops, stdin/stdout/stderr redirection (0/1/2, 2>&1), pipes, grep/sed/awk text filters, process signals, and cron jobs.",
    concepts: [
      {
        id: "os-shell-basics",
        title: "Shell Scripts, Shebang, Variables, Quoting & Exit Codes (`$?`)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Bash Scripting",
        syllabusTags: ["Shell Programming (5%)"],
        definition:
          "A **Shell Script** is an executable plain-text program interpreted line-by-line by a Unix command shell (`/bin/sh` or `/bin/bash`) starting with a **Shebang (`#!/usr/bin/env bash`)**, orchestrating commands, variables, control flow, and numerical **exit status codes (`$?`)**.",
        whyItExists:
          "Repetitive DevOps, log analysis, deployment checks, and batch OS automation run cleanly in concise 20-line shell scripts gluing specialized Unix utilities together without compiling binaries.",
        howItWorks:
          "1. **Shebang & Permissions**: First line `#!/usr/bin/env bash` tells `execve()` which interpreter runs the script (`chmod +x deploy.sh`).\n2. **Assignment Rule**: **NO SPACES** around `=`! (`name=\"Revizo\"` works; `name = \"Revizo\"` crashes trying to run command `name`!).\n3. **Quoting Rules**: **Double quotes `\"$x\"`** expand variables and prevent word-splitting/globbing bugs on filenames with spaces; **Single quotes `'$x'`** keep everything strictly literal!\n4. **Exit Status (`$?`)**: Every Unix command returns `0..255`: **`0` = Success (true in `if`!)**, **non-zero (`1..255`) = Error/False**! Positional parameters: `$0` (script name), `$1..$9` (args), `$#` (arg count), `$@` (all args safely quoted).\n5. **Safety Strict Mode**: `set -euo pipefail` exits on command failure (`-e`), undefined variables (`-u`), and pipe errors (`-o pipefail`).",
        keyDetails: [
          "**Spaces Around `=` Exam Trap**: `COUNT = 5` is a **syntax/command-not-found error**! Must be `COUNT=5`.",
          "**Zero Is True in Shell!**: Unlike C/Java (`1 == true, 0 == false`), shell `if grep -q foo file; then` enters the `then` branch when exit status **`$? == 0`**!",
          "**Test Brackets Spacing**: `[ \"$a\" -eq \"$b\" ]` compares **integers** (`-eq/-ne/-lt/-gt`) while `=` / `!=` compares **strings**, and spaces inside `[ ... ]` are mandatory!"
        ],
        workedExample: {
          title: "Double Quotes vs Single Quotes & Exit Code Branching",
          scenario:
            "Set `file=\"my notes.txt\"`. Contrast `echo \"$file\"` vs `echo '$file'`, and trace `test -f \"$file\"` exit code `$?`.",
          expectedOutcome:
            "`echo \"$file\"` prints **`my notes.txt`** (expanded cleanly as ONE safe token); `echo '$file'` prints literal **`$file`**. If `my notes.txt` exists, `test -f \"$file\"` exits with **`$? = 0`** (true in `if`!)."
        },
        visual: {
          title: "Bash Variable Expansion, Quoting & Exit Status Pipeline",
          caption: "Single quotes freeze literal strings; double quotes expand `$vars` while guarding filenames containing spaces.",
          spec: {
            kind: "state-steps",
            steps: [
              {
                stepTitle: "1. Parse Assignment",
                statusNote: "name=\"Revizo App\" (ZERO spaces around `=`!)",
                cells: [
                  { label: "name=\"Revizo App\"", highlight: "success" },
                  { label: "name = \"x\" (ERROR!)", highlight: "error" }
                ]
              },
              {
                stepTitle: "2. Expand Under Quotes",
                statusNote: "Compare double vs single quotes",
                cells: [
                  { label: "\"$name\" -> Revizo App (1 arg)", highlight: "accent" },
                  { label: "'$name' -> literal $name", highlight: "warn" }
                ]
              },
              {
                stepTitle: "3. Check Command Exit ($?)",
                statusNote: "0 => Success (`if` runs `then`); Non-zero => Fail (`else`)",
                cells: [
                  { label: "$? == 0 -> TRUE", highlight: "success" },
                  { label: "$? != 0 -> FALSE", highlight: "error" }
                ]
              }
            ]
          },
          components: [
            { label: "Always Quote \"$var\"", desc: "Stops spaces (`my file.txt`) from breaking into two separate arguments." },
            { label: "$? Convention", desc: "Unix returns `0` for OK and `1..255` for specific error reasons." }
          ],
          walkthroughSteps: [
            "Start script with `#!/usr/bin/env bash` and assign `name=\"Revizo App\"` with zero spaces around `=`.",
            "Double-quote `\"$name\"` during substitution so spaces stay preserved as one argument.",
            "Branch cleanly via `if cmd; then` inspecting exit status `$? == 0`."
          ]
        },
        examples: [
          {
            title: "Production-Style Arg & File Validator Script (Bash)",
            description: "Uses `$#`, `\"$@\"`, exit codes, integer vs string test flags, and strict error handling.",
            language: "bash",
            code: `#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <target-file>" >&2
    exit 1
fi

target="$1"
if [ -f "$target" ]; then
    lines=$(wc -l < "$target")
    echo "Found '$target' ($lines lines)"
    exit 0
else
    echo "Missing file: $target" >&2
    exit 2
fi`,
            output: `Found 'notes.txt' (42 lines)`
          }
        ],
        complexity: {
          timeBest: "O(1) built-in shell variable lookup",
          timeAverage: "Fork/exec overhead (~1 ms) per external utility spawned in loops",
          timeWorst: "Spawning external commands like `awk`/`sed` inside 10,000-line `while read` loops slows heavily—stream file once directly into `awk` instead!",
          space: "Tiny interpreter overhead",
          notes: "Using `while IFS= read -r line` safely reads files line-by-line without splitting spaces or mangling backslashes."
        },
        prosCons: {
          advantages: [
            "Zero compile step; connects all existing POSIX utilities cleanly via exit codes and pipes"
          ],
          disadvantages: [
            "Subtle whitespace/quoting traps (`$var` unquoted splits on spaces) and weak data structures compared to Python"
          ],
          useCases: [
            "Docker entrypoints, CI/CD build hooks, Linux service wrappers, backup cron jobs"
          ]
        },
        examPoints: [
          "`#!/usr/bin/env bash` is the **Shebang** specifying the interpreter binary.",
          "In `[ ... ]`: use **`-eq, -ne, -lt, -le, -gt, -ge`** for integers, and **`=, !=, -z` (empty), `-n` (non-empty)** for strings!",
          "Know special shell vars: **`$?`** (last exit status), **`$$`** (current shell PID), **`$#`** (number of args), **`\"$@\"`** (all args preserving spaces), **`$!`** (last background PID)."
        ],
        relatedConceptIds: ["os-shell-pipes-redir", "os-shell-text-tools", "os-shell-signals-cron"],
        quickRevision: [
          {
            id: "qr-os-shb-1",
            type: "Output-Based",
            question: "In Bash: `x=hello; echo '$x' \"$x\"` outputs?",
            answer: "`$x hello`",
            explanation: "Single quotes (`'$x'`) prevent expansion literally; double quotes (`\"$x\"`) substitute variable value `hello`."
          },
          {
            id: "qr-os-shb-2",
            type: "Technical",
            question: "What exit status `$?` does a Unix command return on **success**, and why does `[ 5 = 5 ]` vs `[ 5 -eq 5 ]` matter?",
            answer: "**`0`** means success! `=` compares **strings** (so `\"05\" = \"5\"` is false!), whereas `-eq` compares **numeric integers** (`05 -eq 5` is true).",
            explanation: "Always use `-eq/-lt/-gt` for numbers in POSIX `[ ... ]`."
          }
        ]
      },
      {
        id: "os-shell-pipes-redir",
        title: "Standard Streams (`0/1/2`), Pipes (`|`) & Redirection (`>`, `2>&1`)",
        difficulty: "Beginner",
        estimatedReadMins: 6,
        subtopic: "Bash Scripting",
        syllabusTags: ["Shell Programming (5%)"],
        definition:
          "Every Unix process opens three standard file descriptors: **`0` (`stdin`)**, **`1` (`stdout`)**, and **`2` (`stderr`)**. **Redirection (`>`, `>>`, `<`, `2>&1`)** rewires descriptors to files or each other, while **Pipes (`|`)** connect `stdout` of the left command directly into `stdin` of the right command.",
        whyItExists:
          "Separating normal output (`stdout`) from diagnostics (`stderr`) allows cleanly filtering data down long pipelines without error warnings polluting parsed output—or silencing noisy stderr cleanly.",
        howItWorks:
          "1. **Standard FDs**: `0` = Standard Input; `1` = Standard Output; `2` = Standard Error.\n2. **File Redirections**: `> file` (truncate & overwrite stdout), `>> file` (append stdout), `< file` (feed stdin from file), `2> err.log` (redirect stderr only).\n3. **Combining Output (`> out.log 2>&1`)**: Order is **LEFT-TO-RIGHT CRITICAL!** `cmd > out.log 2>&1` FIRST points FD 1 to `out.log`, THEN duplicates FD 2 (`stderr`) to point wherever FD 1 currently points (`out.log`) -> BOTH reach `out.log`! Writing `cmd 2>&1 > out.log` copies FD 2 to OLD screen stdout BEFORE redirecting FD 1 -> stderr leaks to terminal!\n4. **Pipe (`|`) + `tee`**: `cmd1 | cmd2` wires `cmd1` FD 1 -> `cmd2` FD 0 (FD 2 stderr STILL goes to terminal unless `2>&1 |` is used!). `tee` splits output to BOTH screen/next-pipe AND a file.",
        keyDetails: [
          "**Classic Exam Trap (`> file 2>&1` vs `2>&1 > file`)**: Shell evaluates redirections **strictly left to right**! Only **`> file 2>&1`** (or Bash shorthand **`&> file`**) sends BOTH `stdout` and `stderr` to `file`!",
          "**Silencing Noise**: `cmd >/dev/null 2>&1` discards every byte cleanly.",
          "**`cat file | grep foo` Anti-Pattern**: `grep foo file` reads directly without spawning an extra pipe/process (`Useless Use of Cat`), though `cmd1 | tee log.txt | grep ERR` is idiomatic."
        ],
        workedExample: {
          title: "Comparing `ls /valid /missing > out 2>&1` vs `2>&1 > out`",
          scenario:
            "`/valid` prints filename to `stdout` (FD 1); `/missing` prints error to `stderr` (FD 2). Execute `ls /valid /missing > out.txt 2>&1`.",
          expectedOutcome:
            "FD 1 opens `out.txt`, then FD 2 copies FD 1 -> **BOTH** `/valid` output AND the `No such file` error save cleanly into `out.txt`, leaving nothing printed on screen."
        },
        visual: {
          title: "File Descriptor Wiring in `cmd > out.log 2>&1`",
          caption: "Order of evaluation binds FD 1 -> `out.log` first so `2>&1` copies `out.log` rather than TTY.",
          spec: {
            kind: "sequence",
            actors: ["Shell Parser", "FD 1 (stdout)", "FD 2 (stderr)", "out.log File"],
            messages: [
              { step: 1, from: 0, to: 1, label: "Step 1 (`> out.log`): point FD 1 -> out.log", tone: "accent" },
              { step: 2, from: 0, to: 2, label: "Step 2 (`2>&1`): copy FD 1 target into FD 2", tone: "success" },
              { step: 3, from: 1, to: 3, label: "Normal writes -> out.log", tone: "success" },
              { step: 4, from: 2, to: 3, label: "Error writes -> out.log", tone: "warn" }
            ]
          },
          components: [
            { label: "FD 0 / 1 / 2", desc: "Fixed integer table slots inherited by every Unix child process." },
            { label: "Left-to-Right Rule", desc: "Reversing to `2>&1 > out.log` leaves FD 2 pointing to screen TTY!" }
          ],
          walkthroughSteps: [
            "Initially both FD 1 and FD 2 point to the user's terminal TTY.",
            "`> out.log` runs `dup2` on FD 1, pointing it at `out.log`.",
            "`2>&1` copies FD 1's *current* pointer (`out.log`) onto FD 2, merging both streams cleanly."
          ]
        },
        examples: [
          {
            title: "Merging Streams, Appending, Here-Documents & `tee` (Bash)",
            description: "Everyday production redirection idioms in one runnable snippet.",
            language: "bash",
            code: `# Send both stdout and stderr to combined.log (truncate)
ls /etc/hosts /nonexistent > combined.log 2>&1

# Append only stderr errors while discarding normal stdout
ls /etc/hosts /nonexistent >/dev/null 2>> errors.log

# Save full log AND filter errors simultaneously via tee + pipe
printf "INFO ok\\nERROR db down\\n" | tee all.log | grep "ERROR"`,
            output: `ERROR db down`
          }
        ],
        complexity: {
          timeBest: "O(1) kernel fd-table pointer `dup2` swap prior to `exec()`",
          timeAverage: "Kernel pipe streaming bandwidth",
          timeWorst: "Stalls if upstream fills 64 KB pipe while downstream hangs",
          space: "O(1) descriptor entry + 64 KB pipe ring",
          notes: "Beware `sort file > file`! The shell truncates `file` to 0 bytes BEFORE `sort` even opens it—always write to `file.tmp` or use `sponge`."
        },
        prosCons: {
          advantages: [
            "Composes small single-purpose programs cleanly without temporary intermediate disk files"
          ],
          disadvantages: [
            "Writing `cmd > file` on the exact same input file (`grep a f > f`) wipes the input before reading it!"
          ],
          useCases: [
            "Cron job silent logging (`>/var/log/job.log 2>&1`), CI pipeline filtering (`| tee build.log`)"
          ]
        },
        examPoints: [
          "Standard FD numbers: **`0` = `stdin` (`<`)**, **`1` = `stdout` (`>` / `1>`)**, **`2` = `stderr` (`2>`)**.",
          "**`cmd > file 2>&1`** redirects BOTH stdout and stderr into `file`; **`cmd 2>&1 > file`** sends stdout to `file` and leaves stderr on the **terminal**!",
          "A plain pipe `cmd1 | cmd2` ONLY pipes **`stdout` (FD 1)**; use `cmd1 2>&1 | cmd2` (or `|&` in Bash) to pipe `stderr` too."
        ],
        relatedConceptIds: ["os-ipc-pipes", "os-shell-basics", "os-shell-text-tools"],
        quickRevision: [
          {
            id: "qr-os-red-1",
            type: "Output-Based",
            question: "What happens if you run `sort names.txt > names.txt` in Bash?",
            answer: "`names.txt` becomes **completely empty (0 bytes)**!",
            explanation: "The shell processes `> names.txt` (truncating the file to 0 bytes) BEFORE launching `sort names.txt`, so `sort` reads an empty file!"
          },
          {
            id: "qr-os-red-2",
            type: "Technical",
            question: "Where does `stderr` go if you run `ls /missing 2>&1 > log.txt`?",
            answer: "To the **screen/terminal** (NOT `log.txt`)!",
            explanation: "Redirections apply left-to-right: `2>&1` copies old FD 1 (screen) into FD 2 BEFORE `> log.txt` repoints FD 1."
          }
        ]
      },
      {
        id: "os-shell-text-tools",
        title: "Unix Text Processing Filters: `grep`, `sed`, `awk`, `sort` & `uniq`",
        difficulty: "Intermediate",
        estimatedReadMins: 7,
        subtopic: "Text Processing & Automation",
        syllabusTags: ["Shell Programming (5%)"],
        definition:
          "Unix provides three powerhouse text-stream utilities: **`grep`** (regex line filtering), **`sed`** (stream line/regex search-and-replace editor), and **`awk`** (field/column-aware pattern-action programming language), often paired with `cut`, `sort`, and `uniq -c`.",
        whyItExists:
          "Analyzing gigabyte web access logs, CSV exports, and config files directly in bash pipelines finishes in milliseconds without opening IDEs or writing 50 lines of Python boilerplate.",
        howItWorks:
          "1. **`grep [flags] pattern file`**: Searches lines matching regex. Key flags: `-i` (case-insensitive), `-v` (invert—lines NOT matching), `-c` (count matches), `-n` (line numbers), `-E` (extended regex `+`, `?`, `|`), `-r` (recursive directory search).\n2. **`sed 's/old/new/g' file`**: Stream editor. Default substitutes FIRST match per line; add **`/g`** for global (all matches on line), `-i` to edit in-place, `-n '10,20p'` to print specific lines, `/pattern/d` to delete matching lines.\n3. **`awk -F',' 'pattern { action }' file`**: Splits every line automatically into **`$1, $2, ..., $NF`** (`$0` = whole line, `NR` = current line number, `NF` = field count). Supports `BEGIN { ... }` and `END { ... }` aggregations!",
        keyDetails: [
          "**`sort | uniq -c` Golden Rule**: `uniq` ONLY collapses **adjacent** duplicate lines! Always run **`sort`** BEFORE `uniq` or `uniq -c`!",
          "**`awk` vs `cut` Delimiter Trap**: `cut -d' '` fails on logs with variable multiple spaces; **`awk`** defaults to collapsing ANY run of spaces/tabs cleanly into columns `$1, $2, ...`!",
          "**`grep -c` vs `wc -l`**: `grep -c 'ERR' log` directly outputs the match count without spawning a separate `wc -l`."
        ],
        workedExample: {
          title: "Extracting Top Error IPs & Summing Status Bytes From Server Log",
          scenario:
            "Given CSV/space lines `10.0.0.1 GET 500 1200`, `10.0.0.2 GET 200 400`, `10.0.0.1 POST 500 800`: filter 500 errors, sum response bytes with `awk`, and rank top client IPs.",
          expectedOutcome:
            "`awk '$3 == 500 { sum += $4 } END { print sum }' log` outputs **`2000`** in one linear stream pass. `grep ' 500 ' log | awk '{print $1}' | sort | uniq -c | sort -rn` outputs **`2 10.0.0.1`**!"
        },
        visual: {
          title: "`grep` / `sed` / `awk` Stream Pipeline Roles",
          caption: "Use `grep` to filter lines, `sed` to rewrite patterns, and `awk` for columnar math and aggregations.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "grep", title: "grep -E", subtitle: "Line Filter", items: ["-i ignore case", "-v invert match", "-c count lines"], tone: "accent" },
              { id: "sed", title: "sed 's/.../.../g'", subtitle: "Stream Rewrite", items: ["Regex substitute", "/pat/d delete line", "-n '5,10p' slice"], tone: "warn" },
              { id: "awk", title: "awk -F',' '{...}'", subtitle: "Column Compute", items: ["$1..$NF columns", "NR line#, NF cols", "BEGIN / END totals"], tone: "success" }
            ],
            links: [
              { from: "grep", to: "sed", label: "matching lines" },
              { from: "sed", to: "awk", label: "normalized cols" }
            ]
          },
          components: [
            { label: "NR / NF / $0 / $1", desc: "Core `awk` built-in variables: Line number, Column count, Full line, First column." },
            { label: "sort | uniq -c", desc: "Always sort before counting duplicates via `uniq -c`." }
          ],
          walkthroughSteps: [
            "`grep` discards noise lines immediately so downstream filters inspect minimal data.",
            "`sed` normalizes delimiter formatting or redacts sensitive tokens.",
            "`awk` parses `$1, $2, ...` columns, applies conditional math, and emits final `END { ... }` summaries."
          ]
        },
        examples: [
          {
            title: "Log Analysis One-Liners with `grep`, `sed`, `awk`, `sort | uniq -c` (Bash)",
            description: "Practical command combinations tested in Shell Programming exams.",
            language: "bash",
            code: `# 1. Case-insensitive inverted grep (exclude healthcheck noise)
grep -iv "healthcheck" app.log

# 2. Global replacement + delete blank lines via sed
sed -e 's/http:/https:/g' -e '/^$/d' urls.txt

# 3. Sum column 3 (bytes) for all HTTP 500 rows with awk
awk '$2 == 500 { total += $3; count++ } END { print count, total }' metrics.txt

# 4. Frequency histogram of top 5 error codes
awk '{print $2}' metrics.txt | sort | uniq -c | sort -rn | head -5`,
            output: `2 2000
   3 200
   2 500`
          }
        ],
        complexity: {
          timeBest: "O(N) single streaming pass in `grep` / `sed` / `awk`",
          timeAverage: "O(N log N) when `sort` enters pipeline",
          timeWorst: "O(N log N)",
          space: "O(1) streaming RAM (`grep`/`sed`); O(N) when sorting full dataset",
          notes: "GNU grep uses Boyer-Moore skipping so simple fixed patterns scan faster than `wc`."
        },
        prosCons: {
          advantages: [
            "Processes multi-gigabyte text logs line-by-line in O(1) RAM without loading entire files",
            "Combines regex filtering, substitution, and column arithmetic declaratively"
          ],
          disadvantages: [
            "Quoting nested regex inside bash + awk/sed needs care (`'$1'` single-quoted so bash doesn't expand `$1`!)"
          ],
          useCases: [
            "Nginx/Apache log triage, CI test output parsing, CSV field sanitization, DevOps diagnostics"
          ]
        },
        examPoints: [
          "ALWAYS wrap `awk` programs in **single quotes `'...'`** so Bash doesn't swallow `$1`, `$2`, and `$NF` as empty shell script positional parameters!",
          "`uniq` ONLY removes **adjacent** duplicate lines — always run `sort | uniq -c` (or `sort -u`).",
          "Remember `sed 's/foo/bar/'` changes ONLY the **first** `foo` on each line; add `/g` (`'s/foo/bar/g'`) for all occurrences on a line."
        ],
        relatedConceptIds: ["os-shell-basics", "os-shell-pipes-redir", "algo-boyer-moore"],
        quickRevision: [
          {
            id: "qr-os-txt-1",
            type: "Output-Based",
            question: "What happens if you run `awk \"{print $1}\" data.txt` (with **double quotes**) inside a Bash script with zero CLI arguments?",
            answer: "Bash expands `$1` to empty BEFORE `awk` starts, leaving `awk '{print }'` which prints the **entire line** (`$0`) instead of column 1!",
            explanation: "Always enclose `awk` bodies in **single quotes** (`'{print $1}'`)."
          },
          {
            id: "qr-os-txt-2",
            type: "Technical",
            question: "Why does `printf 'a\\nb\\na\\n' | uniq` still print ALL THREE lines (`a, b, a`)?",
            answer: "Because `uniq` compares ONLY consecutive adjacent lines; it requires `sort | uniq` first to group equal lines together.",
            explanation: "Sorted input `'a\\na\\nb'` cleanly deduplicates to `'a\\nb'`."
          }
        ]
      },
      {
        id: "os-shell-signals-cron",
        title: "Process Signals (`SIGTERM`, `SIGKILL`), Job Control & `cron` Scheduling",
        difficulty: "Intermediate",
        estimatedReadMins: 6,
        subtopic: "Text Processing & Automation",
        syllabusTags: ["Shell Programming (5%)"],
        definition:
          "**Signals** are asynchronous software interrupts delivered by the OS kernel to notify a process of events (`SIGINT`, `SIGTERM`, `SIGKILL`, `SIGHUP`). **Job Control** (`&`, `bg`, `fg`, `nohup`) manages foreground/background processes, while **`cron`** automates recurring commands via `crontab` time expressions.",
        whyItExists:
          "Servers need clean graceful shutdown signals (flush DB transactions, close sockets) distinct from immediate uncatchable termination, plus automated unattended midnight maintenance jobs.",
        howItWorks:
          "1. **Essential Signals**:\n   - **`SIGINT` (2)**: Ctrl+C terminal interrupt (catchable via `trap`).\n   - **`SIGTERM` (15)**: Polite termination request (DEFAULT for `kill <pid>`)—process can catch it, flush logs/locks, and exit cleanly.\n   - **`SIGKILL` (9)**: `kill -9 <pid>` — **CANNOT be caught, blocked, or ignored**; kernel tears down process immediately (risking corrupt temp files/orphaned locks!).\n   - **`SIGSTOP` / `SIGCONT` (19/18)**: Pause (`Ctrl+Z` -> `SIGTSTP`) / resume (`bg` / `fg`).\n2. **`trap` Cleanup**: Bash `trap 'rm -f $tmp' EXIT INT TERM` guarantees temp-file cleanup.\n3. **`crontab` 5-Field Syntax**: `MIN HOUR DOM MON DOW command` (`0-59`, `0-23`, `1-31`, `1-12`, `0-7` where `0` or `7` is Sunday).",
        keyDetails: [
          "**`kill <pid>` Default**: Plain `kill 1234` sends **`SIGTERM` (15)**, NEVER `SIGKILL` (9)!",
          "**Uncatchable Two**: **`SIGKILL (9)`** and **`SIGSTOP (19)`** are the ONLY signals a process cannot trap or ignore.",
          "**Cron Output & Path Trap**: Cron runs with a minimal `$PATH` (`/usr/bin:/bin`) and emails output unless redirected (`>/dev/null 2>&1`)—always use absolute binary paths inside crontab!"
        ],
        workedExample: {
          title: "Interpreting `30 2 * * 1-5 /opt/backup.sh >> /var/log/bk.log 2>&1`",
          scenario:
            "Decode every field of this crontab entry and verify why graceful `SIGTERM` beats `kill -9` on a running backup.",
          expectedOutcome:
            "Runs `/opt/backup.sh` at **02:30 AM, Monday through Friday** (`DOW 1-5`, every day-of-month & month), appending both stdout and stderr to `/var/log/bk.log`. Sending `SIGTERM (15)` lets a `trap` remove half-written lockfiles cleanly; `SIGKILL (9)` skips the `trap`."
        },
        visual: {
          title: "Graceful `SIGTERM (15)` Cleanup vs Immediate `SIGKILL (9)` + Crontab Layout",
          caption: "Use `kill -15` first so cleanup handlers (`trap`) run; reserve `kill -9` strictly for frozen processes.",
          spec: {
            kind: "architecture-flow",
            layout: "horizontal",
            boxes: [
              { id: "term", title: "SIGTERM (15)", subtitle: "Default `kill <pid>`", items: ["Catchable via trap!", "Flushes files & closes DB"], tone: "success" },
              { id: "kill", title: "SIGKILL (9)", subtitle: "`kill -9 <pid>`", items: ["Uncatchable kernel kill", "Skips cleanup traps!"], tone: "error" },
              { id: "cron", title: "Crontab 5 Fields", subtitle: "m  h  dom  mon  dow", items: ["30 2 * * 1-5 -> 2:30 AM", "Absolute paths + 2>&1"], tone: "accent" }
            ],
            links: [
              { from: "term", to: "kill", label: "fallback if hung" }
            ]
          },
          components: [
            { label: "trap '...' EXIT TERM", desc: "Runs guaranteed shell cleanup on normal exit OR `SIGTERM`/`SIGINT`." },
            { label: "5-Field Cron Schedule", desc: "Minute (0–59), Hour (0–23), Day of Month (1–31), Month (1–12), Day of Week (0–7)." }
          ],
          walkthroughSteps: [
            "Start long scripts with `trap cleanup EXIT INT TERM` to protect lockfiles and temporary state.",
            "Send `kill <pid>` (`SIGTERM = 15`) first; fall back to `kill -9` (`SIGKILL`) only if process hangs permanently.",
            "Schedule recurring tasks via `m h dom mon dow` in `crontab -e` with full paths and `>> log 2>&1`."
          ]
        },
        examples: [
          {
            title: "Signal Cleanup `trap`, Background Job Wait & Crontab Example (Bash)",
            description: "Reliable script pattern trapping `SIGTERM` cleanly + launching background workers.",
            language: "bash",
            code: `#!/usr/bin/env bash
TMP_FILE="/tmp/worker_$$.lock"
touch "$TMP_FILE"

cleanup() {
    rm -f "$TMP_FILE"
    echo "Cleaned up lockfile safely!"
}
trap cleanup EXIT INT TERM

sleep 1 &       # Run job in background; $! holds child PID
pid=$!
wait "$pid"     # Wait for background PID cleanly`,
            output: `Cleaned up lockfile safely!`
          }
        ],
        complexity: {
          timeBest: "O(1) signal delivery by OS kernel",
          timeAverage: "Sub-millisecond context interruption",
          timeWorst: "Zombie process remains in process table if parent ignores `wait()` after child exits",
          space: "1 bitmask pending-signal word per process PCB",
          notes: "`nohup cmd &` ignores `SIGHUP` so long background jobs keep running even after SSH logout!"
        },
        prosCons: {
          advantages: [
            "`SIGTERM` + `trap` enables safe zero-corruption shutdowns across servers and Kubernetes pods",
            "`cron` provides lightweight zero-dependency recurring automation on every Unix host"
          ],
          disadvantages: [
            "Overlapping `cron` runs can pile up concurrently if a job runs longer than its cadence—guard with `flock`!",
            "`kill -9` leaks temp files, corrupts unbuffered writes, and triggers crash recovery on restarts"
          ],
          useCases: [
            "Kubernetes graceful pod termination (`SIGTERM` -> 30s grace -> `SIGKILL`), logrotate, midnight DB backups"
          ]
        },
        examPoints: [
          "Memorize signal numbers: **`SIGINT = 2`** (Ctrl+C), **`SIGKILL = 9`** (uncatchable), **`SIGTERM = 15`** (default `kill`, catchable).",
          "Only **`SIGKILL (9)`** and **`SIGSTOP (19)`** CANNOT be caught, blocked, or ignored by `trap` or `sigaction()`.",
          "Crontab field order (5 stars): **Minute, Hour, Day-of-Month, Month, Day-of-Week** (`*/15 * * * *` = every 15 minutes)."
        ],
        relatedConceptIds: ["os-process-creation-term", "os-shell-basics", "os-shell-pipes-redir"],
        quickRevision: [
          {
            id: "qr-os-sig-1",
            type: "Technical",
            question: "Which signal number is sent by default when you execute `kill 4512`, and why does it differ from `kill -9 4512`?",
            answer: "`kill 4512` sends **`SIGTERM` (15)**, which the process can catch to clean up cleanly; `kill -9 4512` sends **`SIGKILL` (9)**, which the kernel enforces immediately and cannot be caught.",
            explanation: "Always try `SIGTERM` before resorting to `SIGKILL`."
          },
          {
            id: "qr-os-sig-2",
            type: "Output-Based",
            question: "When does the cron expression `15 4 * * 0` execute?",
            answer: "Every **Sunday at 04:15 AM**.",
            explanation: "Fields: `min=15`, `hour=4`, `*` (every DOM), `*` (every month), `dow=0` (Sunday)."
          }
        ]
      }
    ]
  }
];
