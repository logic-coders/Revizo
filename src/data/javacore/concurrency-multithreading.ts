import { Category } from "@/types";

export const concurrencyMultithreadingCategory: Category = {
  id: "jc-concurrency",
  title: "Concurrency & Multithreading",
  icon: "🔄",
  subTopics: [
    {
      id: "synchronization-primitives",
      title: "Synchronization Primitives & Deadlocks",
      questions: [
        {
          id: "jc-con-1",
          question: "What is the difference between synchronized and volatile in Java?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`synchronized` locks a block so only one thread runs it at a time, protecting both safety and visibility. `volatile` does not lock anything—it only ensures every thread reads the latest value from main memory instead of a stale CPU cache.",
            mentalModel: "`synchronized` is a locked bathroom with one key: only one person enters, reads the whiteboard, updates it, and hands the key off cleanly. `volatile` is a glass bulletin board in the hallway: everyone sees the newest number posted right away, but two people erasing and adding `1` at the same time will still overwrite each other.",
            whatItIs: "1. **How `volatile` works (Visibility without locking)**:\n  - Each CPU core has fast local memory caches (L1/L2). Normally, Thread A can update a boolean in its local cache while Thread B keeps reading the old value.\n  - Marking a field `volatile` forces writes straight to main memory and forces reads to bypass stale caches.\n  - Great for a single writer updating a flag (`volatile boolean running = false`), because threads never block or deadlock.\n  - **Why `volatile` fails for `count++`**: Incrementing a counter is three separate steps (read `count`, add `1`, write back). Without a lock, two threads can both read `5` and both write `6`, losing an update.\n\n2. **How `synchronized` works (Locking + Visibility)**:\n  - Every Java object has a built-in monitor lock (like a private key attached to that object).\n  - When a thread enters a `synchronized` method or block, it acquires that lock, so other threads must wait in line.\n  - Entering the lock clears stale local caches, and exiting flushes changes to main memory—making multi-step updates like `balance -= amount` completely safe.",
            whyItExists: "Modern multi-core CPUs cache variables locally for speed. Without `volatile` or `synchronized`, a background worker thread can spin forever reading an old `running = true` value from its CPU cache even after another thread stopped it.",
            internalWorking: "1. **`volatile` barriers**: The JVM inserts memory barrier instructions around `volatile` reads and writes so the CPU and compiler cannot reorder instructions across them and must sync with main memory.\n2. **`synchronized` monitor**: Compiles to `monitorenter` and `monitorexit` bytecode instructions. Uncontended locks start as fast lightweight CAS locks and only inflate to OS-level mutexes when threads actually contend.",
            comparisonTable: {
              title: "synchronized vs volatile",
              headers: ["Feature", "synchronized", "volatile"],
              rows: [
                ["Mutual Exclusion (Locking)", "Yes (1 thread at a time)", "No (lock-free)"],
                ["Memory Visibility", "Yes", "Yes"],
                ["Compound Operations (`i++`)", "Safe (Atomic block)", "UNSAFE (race condition!)"],
                ["Can Block / Deadlock Threads?", "Yes", "Never blocks"],
                ["Best Use Case", "Multi-step state / invariants", "Shutdown flags, status fields, DCL"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public class SyncVsVolatile {\n    private volatile boolean running = true; // Visibility only -> great for stop flag!\n    private volatile int brokenCount = 0;\n    private int safeCount = 0;\n\n    public void stop() { running = false; }  // Seen immediately by worker threads\n\n    public void unsafeIncrement() { brokenCount++; } // NOT atomic (read-add-write races!)\n    public synchronized void safeIncrement() { safeCount++; } // Mutual exclusion + visibility\n}",
              explanation: "`volatile` works cleanly for independent flags like `running`, while `safeIncrement()` needs `synchronized` (or `AtomicInteger`) because incrementing reads and modifies the previous value."
            },
            tradeoffs: "• **Advantages of `volatile`**: Zero thread blocking, cannot deadlock, and much faster than locking for simple status flags.\n• **Limitations of `volatile`**: Only protects single reads or writes—never use it for counters or invariants across multiple fields.\n• **Limitations of `synchronized`**: Contended locks force threads to wait and risk deadlock if multiple locks are acquired in inconsistent order.",
            importantTakeaways: [
              "`volatile` guarantees visibility and ordering, never atomicity for compound operations like `count++`.",
              "`synchronized` guarantees both mutual exclusion (one thread at a time) and memory visibility.",
              "For a thread-safe counter without full `synchronized` overhead, prefer `AtomicInteger` or `LongAdder`."
            ],
            followUpQuestions: [
              {
                "question": "How does Double-Checked Locking rely on `volatile`?",
                "answer": "Creating an object (`INSTANCE = new Singleton()`) takes three steps: allocate memory, run the constructor, and assign the reference. Without `volatile`, the JVM can reorder steps 2 and 3, letting another thread see a non-null `INSTANCE` before its fields are initialized. `volatile` forbids that reordering."
              },
              {
                "question": "Does marking an object reference `volatile` (`volatile List<String> list`) make `list.add(x)` thread-safe?",
                "answer": "No. `volatile` only guarantees visibility when you reassign the reference itself (`list = newList`). Mutating elements inside that list remains completely unsynchronized."
              }
            ],
            usedInProduction: "Graceful worker shutdown flags (`volatile`), circuit-breaker state transitions in Resilience4j, and synchronized state guards inside legacy pools.",
            relatedTopics: ["Java Memory Model", "ReentrantLock", "Atomic Classes"]
          }
        },
        {
          id: "jc-con-2",
          question: "How do you prevent deadlocks in Java?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A deadlock happens when two or more threads wait forever in a cycle for locks held by each other. Prevent it by locking resources in a consistent global order, using `ReentrantLock.tryLock(timeout)` to back off safely, or keeping locks short without calling external code inside them.",
            mentalModel: "Two polite drivers meet from opposite ends on a one-lane bridge, and neither will back up—traffic freezes forever. Adding a rule that northbound cars always go first (**lock ordering**) or a 3-second backup rule (**`tryLock` with timeout**) eliminates the gridlock.",
            whatItIs: "A deadlock only occurs when **all four Coffman conditions** hold at once: mutual exclusion, hold-and-wait, no preemption (locks can't be forcibly stolen), and circular wait (`Thread 1` holds `A` waiting for `B`, while `Thread 2` holds `B` waiting for `A`). Breaking just one condition prevents deadlocks completely.\n\n1. **Global Lock Ordering (Best for known lock pairs)**:\n  - Always acquire multiple locks in a deterministic order, such as ascending account ID (`min(id1, id2)` then `max(id1, id2)`).\n  - Example: Both `transfer(A -> B)` and `transfer(B -> A)` lock Account `A` first, then Account `B`, making a cycle impossible.\n\n2. **Timed Lock Acquisition (`ReentrantLock.tryLock(timeout)`)**:\n  - Unlike `synchronized`, `ReentrantLock` lets a thread try to grab the second lock for a few milliseconds.\n  - If it times out, the thread releases the first lock, sleeps a tiny random jitter, and retries.\n\n3. **Minimize Lock Scope & Avoid Alien Calls**:\n  - Never make HTTP calls, database queries, or invoke unknown listener callbacks while holding a lock—they might acquire other locks in reverse order.",
            whyItExists: "Production deadlocks do not throw exceptions or write error logs. Affected request threads silently freeze until container health checks fail or an engineer captures a thread dump.",
            flowDiagram: {
              title: "Breaking Circular Wait via Lock Ordering vs tryLock()",
              subtitle: "How lock acquisition avoids mutual freeze during two-account transfers",
              steps: [
                {
                  step: 1,
                  icon: "💸",
                  title: "Two Concurrent Transfers: (A -> B) and (B -> A)",
                  desc: "Naive locking grabs fromAccount then toAccount -> classic deadlock cycle!"
                }
              ],
              branches: {
                condition: "Choose Deadlock-Free Strategy",
                options: [
                  {
                    label: "Global Lock Ordering",
                    color: "green",
                    badgeText: "✓ BREAKS CIRCULAR WAIT",
                    description: "Sort lock keys deterministically first",
                    steps: [
                      {
                        step: "O1",
                        icon: "🔢",
                        title: "Acquire Lock(minId), Then Lock(maxId)",
                        desc: "Both threads request Account A first -> zero circular dependency possible!"
                      }
                    ]
                  },
                  {
                    label: "tryLock(timeout) Backoff",
                    color: "amber",
                    badgeText: "⚡ BREAKS NO-PREEMPTION",
                    description: "Timeout + release held lock cleanly",
                    steps: [
                      {
                        step: "T1",
                        icon: "⏱️",
                        title: "Lock2 Timed Out -> Release Lock1 & Retry",
                        desc: "Uses ReentrantLock.tryLock(50, ms) + small jitter to avoid livelock"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "NEVER CALL EXTERNAL CALLBACKS INSIDE synchronized",
              terminalDesc: "Detect deadlocks immediately via jcmd <pid> Thread.print or jstack <pid>"
            },
            codeDemo: {
              language: "java",
              code: "// Global lock ordering prevents A->B vs B->A deadlocks with zero runtime cost!\npublic static void transfer(Account from, Account to, int amount) {\n    Account first  = from.id() < to.id() ? from : to;\n    Account second = from.id() < to.id() ? to   : from;\n\n    synchronized (first) {\n        synchronized (second) {\n            from.debit(amount);\n            to.credit(amount);\n        }\n    }\n}",
              explanation: "Sorting `first` and `second` by unique account `id` ensures Thread 1 and Thread 2 always acquire locks in ascending order, eliminating circular wait with zero runtime overhead."
            },
            tradeoffs: "• **Global lock ordering**: Zero runtime overhead and mathematically deadlock-free, but requires discipline across teams and a tie-breaker (like `System.identityHashCode`) if IDs can collide.\n• **`tryLock` with timeout**: Handles arbitrary dynamic lock graphs, but needs randomized backoff so two threads don't repeatedly back off in lockstep (livelock).",
            importantTakeaways: [
              "Break Circular Wait by always locking resources in a consistent global order (e.g., sorted IDs).",
              "Use `ReentrantLock.tryLock(timeout)` with random backoff when lock ordering isn't possible.",
              "Diagnose live deadlocks immediately with `jcmd <pid> Thread.print` or `jstack <pid>`."
            ],
            followUpQuestions: [
              {
                "question": "What is the difference between Deadlock, Livelock, and Starvation?",
                "answer": "In **Deadlock**, threads are frozen (`BLOCKED`/`WAITING`) using 0% CPU. In **Livelock**, threads stay `RUNNABLE` and burn CPU repeatedly acquiring and releasing locks in lockstep without progressing. In **Starvation**, a lower-priority or unlucky thread stays ready indefinitely while other threads keep jumping ahead."
              },
              {
                "question": "How do you detect a live Deadlock quickly in a running production Java service without restarting it?",
                "answer": "Capture a thread dump with `jcmd <pid> Thread.print` or `jstack <pid>`. The JVM automatically inspects monitor and `ReentrantLock` cycles and prints `Found 1 Java-level deadlock:` at the bottom with the exact blocking lines and stack traces."
              }
            ],
            usedInProduction: "Banking ledger transfers, SQL row-lock ordering (`ORDER BY id` before `SELECT FOR UPDATE`), and distributed Redis lock timeouts.",
            relatedTopics: ["ReentrantLock", "jstack Deadlock Detection", "Java Memory Model"]
          }
        }
      ]
    },
    {
      id: "thread-executors",
      title: "Threads, ExecutorService & Coordination",
      questions: [
        {
          id: "jc-con-3",
          question: "Thread vs Runnable vs Callable — what are the differences?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`Thread` is a worker class that runs code, while `Runnable` and `Callable` represent the task itself. `Runnable` runs fire-and-forget work with no return value, whereas `Callable<V>` returns a typed result via `Future<V>` and can throw checked exceptions.",
            mentalModel: "Extending `Thread` is like hiring a dedicated employee whose badge has the task glued onto it—rigid and hard to reuse. `Runnable` is handing a sticky-note instruction to a pool of workers (do this, no reply needed). `Callable` is handing over an instruction with a return-receipt envelope (`Future<V>`) for the answer or error.",
            whatItIs: "1. **`Thread` (The Worker Class)**:\n  - Represents an actual OS-backed execution thread. Subclassing `Thread` tightly couples your business task to thread lifecycle management and uses up Java's single inheritance slot.\n  - Always start a thread with `.start()`. Calling `.run()` directly just executes the method synchronously on the caller's thread.\n\n2. **`Runnable` (Task with No Return Value)**:\n  - Functional interface with `void run()`. Because it is just a task description, you can pass the same `Runnable` (or lambda) to `new Thread(task)`, `ExecutorService`, or Virtual Threads.\n  - Cannot return a value directly or throw checked exceptions.\n\n3. **`Callable<V>` (Task Returning a Result or Exception)**:\n  - Functional interface with `V call() throws Exception`.\n  - Submitting a `Callable` to `executor.submit(task)` returns a `Future<V>` handle immediately. Calling `future.get()` waits for the result or rethrows any failure wrapped inside `ExecutionException`.",
            whyItExists: "Separating what work needs to run (`Runnable` or `Callable`) from who runs it (`ExecutorService` or Virtual Threads) lets applications reuse pooled threads instead of spawning expensive new OS threads for every task.",
            comparisonTable: {
              title: "Thread vs Runnable vs Callable<V>",
              headers: ["Attribute", "Thread", "Runnable", "Callable<V>"],
              rows: [
                ["Type", "Concrete class", "Functional Interface", "Functional Interface"],
                ["Return Value", "None (`void`)", "None (`void`)", "Typed `V` via `Future<V>`"],
                ["Checked Exceptions", "No", "No", "Yes (`throws Exception`)"],
                ["Lambda Friendly?", "No", "Yes `() -> ...`", "Yes `() -> result`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "ExecutorService pool = Executors.newFixedThreadPool(2);\n\n// Runnable: void return, fire-and-forget\npool.execute(() -> System.out.println(\"Email queued\"));\n\n// Callable: returns typed value & propagates checked exceptions\nFuture<Integer> resultFuture = pool.submit(() -> {\n    Thread.sleep(50);\n    return 42;\n});\nSystem.out.println(\"Result: \" + resultFuture.get()); // 42\npool.shutdown();",
              explanation: "Passing lambdas for `Runnable` and `Callable` to an `ExecutorService` keeps business tasks clean and decoupled from thread creation."
            },
            tradeoffs: "• **Advantages of `Runnable`/`Callable`**: Lambda-friendly, decouples task logic from thread pools, and supports composition.\n• **Pitfall with `submit()`**: Uncaught exceptions in `pool.execute(Runnable)` kill the worker and hit logs right away, whereas `pool.submit()` stores exceptions inside `Future`—if you never call `future.get()`, errors disappear silently.",
            importantTakeaways: [
              "Prefer implementing `Runnable` or `Callable` (or lambdas) over extending `Thread`.",
              "Use `Runnable` for fire-and-forget work and `Callable<V>` when you need a return value or checked exception propagation.",
              "Always check or handle `Future.get()` results from `submit()` so exceptions are never silently swallowed."
            ],
            followUpQuestions: [
              {
                "question": "Why prefer `CompletableFuture.supplyAsync()` over `ExecutorService.submit(Callable)` in modern Java?",
                "answer": "`Future.get()` blocks the calling thread while waiting for the result. `CompletableFuture` supports non-blocking chaining (`.thenApply()`, `.thenCompose()`, `.orTimeout()`, `.exceptionally()`) on custom executors without tying up waiting threads."
              },
              {
                "question": "What happens if you call `thread.run()` instead of `thread.start()`?",
                "answer": "`thread.start()` asks the JVM to allocate a new thread and invoke `run()` asynchronously. Calling `thread.run()` directly executes the method synchronously on the current thread (like `main`), creating no new thread at all."
              }
            ],
            usedInProduction: "Spring `@Async` background tasks, Kafka async producer callbacks, and parallel `ExecutorService` or Virtual Thread task dispatch.",
            relatedTopics: ["ExecutorService", "CompletableFuture", "Virtual Threads"]
          }
        },
        {
          id: "jc-con-4",
          question: "How does ExecutorService work internals and what are the thread pool types?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`ThreadPoolExecutor` routes tasks in 4 steps: fill core threads first, buffer extras in a queue, scale to max threads only when the queue is full, and then reject overflow. Avoid unbounded `Executors` pools in production to prevent `OutOfMemoryError`.",
            mentalModel: "Imagine a restaurant kitchen:\n• **4 full-time cooks** (`corePoolSize`)\n• **A ticket rail holding 100 orders** (`workQueue`)\n• **Up to 8 total cooks** (`maximumPoolSize`)\n\nOrders 1–4 go straight to the 4 cooks. Order #5 waits on the ticket rail—temp cooks are NOT called in yet. Temp cooks only arrive after all 100 ticket hooks fill up (up to 8 cooks total). If both the rail and all 8 cooks are busy, the kitchen turns orders away (`AbortPolicy`) or asks the waiter to cook (`CallerRunsPolicy`).",
            whatItIs: "1. **Exact 4-Step Task Routing Inside `ThreadPoolExecutor.execute()`**:\n  - **Step 1**: If active threads are fewer than `corePoolSize`, spawn a new core worker immediately (even if idle core workers exist).\n  - **Step 2**: Otherwise, place the task into `workQueue`.\n  - **Step 3**: Only if `workQueue` is completely full and active threads are below `maximumPoolSize`, spawn a temporary non-core worker (which shuts down after `keepAliveTime` of idleness).\n  - **Step 4**: If both the queue and `maximumPoolSize` are full, invoke the `RejectedExecutionHandler`.\n\n2. **Why Default `Executors` Factories Fail Under Load**:\n  - `newFixedThreadPool` & `newSingleThreadExecutor`: Backed by an unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`). Slow downstream calls pile millions of tasks in memory until the JVM throws Heap `OutOfMemoryError`.\n  - `newCachedThreadPool`: Sets `maximumPoolSize` to `Integer.MAX_VALUE`. Traffic spikes spawn thousands of OS threads (~1 MB stack each) until the OS runs out of memory or CPU thrashing stalls the service.\n\n3. **The 4 Rejection Policies**:\n  - `AbortPolicy` (default): Throws `RejectedExecutionException`.\n  - `CallerRunsPolicy`: Runs the task on the caller's thread, naturally slowing incoming requests (backpressure).\n  - `DiscardPolicy` / `DiscardOldestPolicy`: Drops the incoming or oldest queued task silently.",
            whyItExists: "Creating a new OS thread per request wastes ~1 MB of native stack memory and expensive kernel setup time. A bounded `ThreadPoolExecutor` reuses a fixed set of worker threads while enforcing explicit memory and concurrency limits.",
            internalWorking: "1. **`ctl` Atomic Packing**: `ThreadPoolExecutor` packs both `runState` (RUNNING, SHUTDOWN, STOP, TIDYING, TERMINATED) and `workerCount` into a single `AtomicInteger` (`ctl`) so state transitions happen atomically via CAS.\n2. **Worker Loop**: Each `Worker` wraps a `Thread` and loops inside `runWorker()`, calling `getTask()` to poll `workQueue.take()` (blocking core threads) or `workQueue.poll(keepAliveTime)` (timing out extra non-core threads).",
            flowDiagram: {
              title: "ThreadPoolExecutor Task Routing Decision Flow",
              subtitle: "Exact sequence execute(task) follows before scaling to maximumPoolSize or rejecting",
              steps: [
                {
                  step: 1,
                  icon: "📨",
                  title: "pool.execute(task) Called",
                  desc: "Check active worker count vs corePoolSize"
                }
              ],
              branches: {
                condition: "Where Does the Submitted Task Route?",
                options: [
                  {
                    label: "Active < corePoolSize",
                    color: "green",
                    badgeText: "✓ SPAWN CORE THREAD",
                    description: "Pool warming up",
                    steps: [
                      {
                        step: "1",
                        icon: "🧵",
                        title: "Create New Core Worker",
                        desc: "Stays alive even idle unless allowCoreThreadTimeOut=true"
                      }
                    ]
                  },
                  {
                    label: "Core Full -> Offer Queue",
                    color: "blue",
                    badgeText: "▸ QUEUE IF ROOM EXISTS",
                    description: "workQueue.offer(task)",
                    steps: [
                      {
                        step: "2",
                        icon: "📥",
                        title: "Wait in Bounded Queue",
                        desc: "Unbounded LinkedBlockingQueue never fills past this -> risky OOM!"
                      }
                    ]
                  },
                  {
                    label: "Queue Full -> Max / Reject",
                    color: "red",
                    badgeText: "⚠ SCALE OR REJECT",
                    description: "Pool & Queue saturated",
                    steps: [
                      {
                        step: "3",
                        icon: "🚦",
                        title: "Grow up to maxPool OR Run Handler",
                        desc: "If at maximumPoolSize, run CallerRunsPolicy / AbortPolicy"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE BOUNDED ArrayBlockingQueue + NAMED ThreadFactory",
              terminalDesc: "Remember to call shutdown() + awaitTermination() on application exit"
            },
            comparisonTable: {
              title: "Executors Factory Defaults vs Custom Pool",
              headers: ["Pool Type", "Core / Max", "Queue Type", "Production Risk"],
              rows: [
                ["newFixedThreadPool(n)", "n / n", "Unbounded LinkedBlockingQueue", "Heap OOM under spike backlog"],
                ["newCachedThreadPool()", "0 / Integer.MAX_VALUE", "SynchronousQueue (0 cap)", "10,000+ OS threads -> CPU crash"],
                ["newScheduledThreadPool(n)", "n / Integer.MAX_VALUE", "DelayedWorkQueue (unbounded)", "Silent cancel if task throws!"],
                ["Custom ThreadPoolExecutor", "Explicit core / max", "Bounded ArrayBlockingQueue", "Safe (controlled backpressure)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "ThreadPoolExecutor customPool = new ThreadPoolExecutor(\n    4, 8, 60L, TimeUnit.SECONDS,\n    new ArrayBlockingQueue<>(200),            // Bounded capacity prevents Heap OOM!\n    r -> new Thread(r, \"api-worker\"),\n    new ThreadPoolExecutor.CallerRunsPolicy() // Slows caller safely when full\n);\n\n// Graceful shutdown sequence:\ncustomPool.shutdown();\nif (!customPool.awaitTermination(15, TimeUnit.SECONDS)) {\n    customPool.shutdownNow();\n}",
              explanation: "Constructing `ThreadPoolExecutor` directly enforces a bounded `ArrayBlockingQueue`, readable thread names for thread dumps, `CallerRunsPolicy` backpressure, and graceful shutdown."
            },
            tradeoffs: "• **Pool Sizing**: For CPU-bound tasks, use `CPU cores + 1`. For blocking I/O, use `cores * (1 + waitTime / computeTime)`, or switch to Java 21 Virtual Threads.\n• **Pitfall with `CallerRunsPolicy`**: Great backpressure for background workers, but on a web server it forces the HTTP request thread to run the task—consider `AbortPolicy` with HTTP 429/503 on strict gateways.",
            importantTakeaways: [
              "`ThreadPoolExecutor` fills `workQueue` completely before growing from `corePoolSize` to `maximumPoolSize`.",
              "Never use `Executors.newFixedThreadPool()` or `newCachedThreadPool()` for untrusted production traffic—always bound both threads and queue size.",
              "Name worker threads with a custom `ThreadFactory` so `jstack` thread dumps are immediately readable."
            ],
            followUpQuestions: [
              {
                "question": "Why didn't Tomcat's request pool grow to `maxThreads` even when load spiked?",
                "answer": "Standard `ThreadPoolExecutor` only spawns threads past `corePoolSize` after `workQueue` is 100% full. A huge queue delays scaling until latency explodes. Tomcat solves this with a custom `TaskQueue` whose `offer()` returns `false` while threads are below `maxThreads`, tricking the pool into scaling threads before queueing."
              },
              {
                "question": "Why is `Executors.newFixedThreadPool()` dangerous under unexpected slow downstream DB spikes (`OOM trap`)?",
                "answer": "Both `newFixedThreadPool` and `newSingleThreadExecutor` use an unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE` capacity). When downstream calls stall, millions of queued task closures accumulate in memory until `OutOfMemoryError` crashes the JVM."
              }
            ],
            usedInProduction: "Spring `ThreadPoolTaskExecutor`, Tomcat HTTP connectors, and isolated microservice bulkhead pools.",
            relatedTopics: ["Virtual Threads (Project Loom)", "Thread Concurrency Scenarios", "CountDownLatch & Semaphore"]
          }
        },
        {
          id: "jc-con-5",
          question: "Explain the thread lifecycle and how Atomic classes work in Java",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A Java thread moves through 6 `Thread.State` values: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, and `TERMINATED`. Atomic classes (`AtomicInteger`, `LongAdder`) update single values safely without locks using a hardware Compare-And-Swap (CAS) instruction.",
            mentalModel: "CAS works like optimistic checkout at a store: you read the total (`$10`), compute `$11` in your head, and check at the register—is it still `$10`? If yes, commit `$11` in one indivisible step; if someone else changed it first, read the new total and retry.",
            whatItIs: "1. **The 6 Java Thread States (`Thread.State`)**:\n  - **`NEW`**: Created with `new Thread()`, before `.start()` is called.\n  - **`RUNNABLE`**: Started—either actively executing on a CPU core or waiting in the OS ready queue.\n  - **`BLOCKED`**: Waiting specifically to enter a `synchronized` monitor lock held by another thread.\n  - **`WAITING`**: Paused indefinitely until another thread signals it (`Object.wait()`, `Thread.join()`, or `LockSupport.park()` used by `ReentrantLock`).\n  - **`TIMED_WAITING`**: Paused with a timeout (`Thread.sleep(ms)`, `wait(ms)`, `tryLock(ms)`).\n  - **`TERMINATED`**: Finished executing `run()` or exited via an uncaught exception (cannot be restarted).\n\n2. **How Atomic Classes & CAS Work**:\n  - Instead of locking a thread in the OS kernel, `AtomicInteger` uses a CPU instruction (`CMPXCHG` via `VarHandle`/`Unsafe`) called **Compare-And-Swap (CAS)**.\n  - CAS takes three inputs—`(memoryLocation, expectedValue, newValue)`—and swaps in `newValue` atomically only if memory still equals `expectedValue`.\n  - **Handling the ABA problem**: If a value changes `A -> B -> A`, plain CAS assumes nothing changed. `AtomicStampedReference` pairs a version counter with the reference to catch intermediate updates.\n  - **High-contention scaling (`LongAdder`)**: Under 50+ threads hammering one counter, `AtomicLong` wastes CPU retrying failed CAS loops. `LongAdder` splits counts across per-thread `Cell[]` stripes and sums them only when `.sum()` is called.",
            whyItExists: "Traditional `synchronized` locks can force the OS kernel to suspend and resume threads, costing microseconds per context switch. Uncontended CAS atomic updates finish in roughly 10 nanoseconds without blocking.",
            internalWorking: "1. **`AtomicInteger.incrementAndGet()`**: Calls `Unsafe.getAndAddInt()`, which reads the current `volatile` value `v` and loops `compareAndSet(v, v + 1)` until the CPU's atomic `LOCK CMPXCHG` instruction succeeds.\n2. **`LongAdder` striping**: Maintains a `base` field plus a dynamically resized `Cell[]` array padded with `@Contended` to prevent CPU cache-line false sharing across cores.",
            flowDiagram: {
              title: "Java Thread Lifecycle States & CAS Spin Update",
              subtitle: "How threads transition cleanly between RUNNABLE, waiting states, and lock-free CAS retries",
              steps: [
                {
                  step: 1,
                  icon: "🆕",
                  title: "NEW -> start() -> RUNNABLE",
                  desc: "Thread is scheduled by OS to execute or wait in CPU ready queue"
                }
              ],
              branches: {
                condition: "What Happens During Wait or Lock-Free Counter Update?",
                options: [
                  {
                    label: "Waiting / Locking States",
                    color: "amber",
                    badgeText: "⏱️ BLOCKED / WAITING",
                    description: "Thread yields CPU temporarily",
                    steps: [
                      {
                        step: "W1",
                        icon: "🔒",
                        title: "BLOCKED (synchronized) or WAITING (park / wait)",
                        desc: "Resumes RUNNABLE on lock release, notifyAll(), unpark(), or sleep timeout"
                      }
                    ]
                  },
                  {
                    label: "Atomic CAS Update (No Blocking!)",
                    color: "green",
                    badgeText: "⚡ LOCK-FREE SPIN LOOP",
                    description: "compareAndSet(expected, updated)",
                    steps: [
                      {
                        step: "C1",
                        icon: "🔄",
                        title: "Read -> Compute -> CPU CAS Check",
                        desc: "Commits immediately if unchanged; retries spin if another thread beat us"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "TERMINATED ON run() EXIT | USE LongAdder FOR HOT COUNTERS",
              terminalDesc: "Always restore interrupt flag inside catch (InterruptedException) via Thread.currentThread().interrupt()"
            },
            codeDemo: {
              language: "java",
              code: "// Lock-free CAS spin pattern (what incrementAndGet does internally!)\nAtomicInteger balance = new AtomicInteger(100);\nboolean updated;\ndo {\n    int current = balance.get();\n    int next = current - 25;\n    updated = balance.compareAndSet(current, next); // Single atomic CPU instruction!\n} while (!updated);\n\n// Under heavy multi-core contention, prefer LongAdder over AtomicLong:\nLongAdder requests = new LongAdder();\nrequests.increment(); // Striped per-thread cells eliminate CAS spin traffic!",
              explanation: "Illustrates the optimistic `compareAndSet` retry loop behind atomic classes and shows why `LongAdder` outperforms `AtomicLong` for high-throughput metrics counters."
            },
            tradeoffs: "• **Advantages**: Lock-free, cannot deadlock, and blazing fast under low-to-moderate contention.\n• **Limitations**: CAS can only update a single variable atomically (not multi-field invariants), and heavy contention on one `AtomicLong` burns CPU spinning (switch to `LongAdder`).\n• **Interrupt rule**: Never swallow `InterruptedException` silently—restore the flag via `Thread.currentThread().interrupt()`.",
            importantTakeaways: [
              "`BLOCKED` is reserved for `synchronized` monitor locks; threads parked on `ReentrantLock` show as `WAITING` or `TIMED_WAITING`.",
              "Atomic classes rely on lock-free CPU Compare-And-Swap (CAS) loops instead of OS blocking.",
              "Switch from `AtomicLong` to `LongAdder` when many threads frequently increment a hot metrics counter."
            ],
            followUpQuestions: [
              {
                "question": "Why are threads blocked on `ReentrantLock` reported as `WAITING` instead of `BLOCKED` in thread dumps?",
                "answer": "Java reserves `BLOCKED` strictly for intrinsic JVM monitor (`synchronized`) locks. `ReentrantLock` is built on `AbstractQueuedSynchronizer`, which suspends waiting threads via `LockSupport.park()`, placing them in `WAITING` or `TIMED_WAITING`."
              },
              {
                "question": "When should you swap `AtomicLong` for `LongAdder` under heavy contention?",
                "answer": "When dozens of threads increment counters concurrently (like HTTP QPS metrics), `AtomicLong` spins repeatedly on a single shared memory address. `LongAdder` spreads increments across per-thread `Cell[]` counters and sums them only on `.sum()`, delivering 10x+ higher write throughput."
              }
            ],
            usedInProduction: "Micrometer and Prometheus HTTP counters (`LongAdder`), `ConcurrentHashMap` size cells, and Netty atomic reference updaters.",
            relatedTopics: ["Java Memory Model", "ABA Problem", "Synchronized vs ReentrantLock"]
          }
        },
        {
          id: "jc-con-6",
          question: "What are `CountDownLatch`, `CyclicBarrier`, and `Semaphore` — how do they differ?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`CountDownLatch` is a one-shot countdown gate that releases waiters after N `countDown()` calls. `CyclicBarrier` pauses N peer threads at a reusable checkpoint until all arrive, while `Semaphore` caps concurrent access using permits.",
            mentalModel: "• `CountDownLatch`: A rocket launch checklist—mission control waits until 3 engine checks report ready (`countDown()`), then launches once.\n• `CyclicBarrier`: Four hikers agreeing to wait at each trail marker until all 4 catch up, then starting the next stage together.\n• `Semaphore`: A parking garage with 10 permits—full at 10 cars, and the 11th waits until someone leaves and returns a permit.",
            whatItIs: "1. **`CountDownLatch(int N)` (One-Shot Event Gate)**:\n  - Main thread(s) call `latch.await()` and pause until the count hits `0`.\n  - Worker threads or async tasks call `latch.countDown()` as they finish.\n  - **Example**: Waiting for cache warmup, config load, and DB migration checks (`N = 3`) before opening the HTTP server.\n  - Cannot be reset once the count reaches `0`.\n\n2. **`CyclicBarrier(int N, Runnable barrierAction)` (Reusable Peer Sync)**:\n  - All `N` peer threads call `barrier.await()` and block until the Nth thread arrives.\n  - Optionally runs `barrierAction` when the last thread arrives, releases all `N` threads together, and automatically resets for the next phase.\n\n3. **`Semaphore(int permits, boolean fair)` (Concurrency Cap / Throttling)**:\n  - Controls how many threads can enter a resource simultaneously (`acquire()` takes a permit; `release()` returns it).\n  - Unlike a lock, any thread can call `release()`, making it ideal for rate-limiting or protecting a downstream database from Virtual Thread spikes.",
            whyItExists: "Hand-rolling thread coordination with `wait()` and `notifyAll()` is error-prone due to missed signals and spurious wakeups. These `java.util.concurrent` utilities provide tested, readable building blocks for startup gates, multi-stage synchronization, and concurrency throttling.",
            internalWorking: "`CountDownLatch` and `Semaphore` both extend `AbstractQueuedSynchronizer` (AQS), using its `volatile int state` counter via CAS (`state` tracks remaining count or available permits) and parking waiting threads in a FIFO CLH queue. `CyclicBarrier` is built on a `ReentrantLock` + `Condition` (`trip`), incrementing/decrementing a `count` and swapping a `Generation` object on each reset.",
            flowDiagram: {
              title: "Choosing Between CountDownLatch, CyclicBarrier & Semaphore",
              subtitle: "Coordinate startup gates vs multi-stage peer sync vs max concurrency throttling",
              steps: [
                {
                  step: 1,
                  icon: "🧭",
                  title: "Identify Coordination Pattern Needed",
                  desc: "Match one-shot startup gate vs repeatable group rendezvous vs resource permit cap"
                }
              ],
              branches: {
                condition: "Which Concurrency Coordinator Fits Best?",
                options: [
                  {
                    label: "CountDownLatch (One-Time Gate)",
                    color: "blue",
                    badgeText: "▸ WAIT FOR N EVENTS",
                    description: "Service startup / cache warmup",
                    steps: [
                      {
                        step: "L1",
                        icon: "🚀",
                        title: "Waiters await() -> Workers countDown() to 0",
                        desc: "Gate opens permanently once count hits 0 (cannot reset)"
                      }
                    ]
                  },
                  {
                    label: "CyclicBarrier (Reusable Peers)",
                    color: "green",
                    badgeText: "♻️ SYNC PHASES & RESET",
                    description: "Parallel matrix / multi-round batch",
                    steps: [
                      {
                        step: "B1",
                        icon: "🤝",
                        title: "All N Threads Block at barrier.await()",
                        desc: "All release together when last thread arrives; resets automatically!"
                      }
                    ]
                  },
                  {
                    label: "Semaphore (Permit Cap / Throttling)",
                    color: "amber",
                    badgeText: "🚦 MAX K CONCURRENT THREADS",
                    description: "API rate limit / connection bulkhead",
                    steps: [
                      {
                        step: "S1",
                        icon: "🎟️",
                        title: "acquire() Takes Permit -> release() Frees Slot",
                        desc: "Caps max parallel callers even across large thread pools / Virtual Threads!"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "USE SEMAPHORE (NOT POOLS!) TO LIMIT CONCURRENCY ON VIRTUAL THREADS",
              terminalDesc: "In Java 21+, Semaphore replaces fixed thread pools for throttling calls to downstream APIs"
            },
            comparisonTable: {
              title: "CountDownLatch vs CyclicBarrier vs Semaphore",
              headers: ["Attribute", "CountDownLatch", "CyclicBarrier", "Semaphore"],
              rows: [
                ["Primary Goal", "1+ threads wait for N tasks to finish", "N peer threads wait for each other at point", "Limit max K threads accessing resource"],
                ["Reusable / Resettable?", "No (one-shot only)", "Yes (auto-resets + reset())", "Yes (`release()` restores permit)"],
                ["Action on Trigger", "Blocked await() threads proceed", "Runs optional barrierAction callback", "Next queued waiter gets permit"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Semaphore: ideal bulkhead to protect a DB even inside Java 21 Virtual Threads!\nSemaphore dbLimit = new Semaphore(10);\n\npublic void queryDatabase() throws InterruptedException {\n    dbLimit.acquire();\n    try {\n        // Max 10 concurrent threads enter here at once\n    } finally {\n        dbLimit.release(); // Always release inside finally!\n    }\n}",
              explanation: "Always wrap `semaphore.release()` inside a `finally` block so an exception never permanently leaks permits."
            },
            tradeoffs: "• **`CyclicBarrier` failure**: If one thread times out or gets interrupted at the barrier, the barrier breaks and all waiting peers immediately throw `BrokenBarrierException`.\n• **Dynamic participants**: If the number of worker threads changes across phases, use `Phaser` (Java 7+) instead of `CyclicBarrier`.\n• **`Semaphore` bug risk**: Calling `release()` without matching `acquire()` increases the permit count beyond the initial cap.",
            importantTakeaways: [
              "Use `CountDownLatch` for one-time startup/completion gates, `CyclicBarrier` for reusable multi-phase peer sync, and `Semaphore` to cap concurrent resource access.",
              "On Java 21+ Virtual Threads, never pool virtual threads—use a `Semaphore` to limit concurrency against databases or rate-limited APIs.",
              "Always pair `semaphore.acquire()` with `finally { semaphore.release(); }`."
            ],
            followUpQuestions: [
              {
                "question": "How do you prevent Virtual Threads from overwhelming a database if you don't pool Virtual Threads?",
                "answer": "Wrap database or external SDK calls with a `Semaphore(maxConcurrentRequests)`. Virtual threads park cheaply on `acquire()` without blocking OS carrier threads while strictly capping concurrent calls reaching the database."
              },
              {
                "question": "Can a `CountDownLatch` be reset and reused like `CyclicBarrier`, and how do you handle thread exits inside `Semaphore`?",
                "answer": "`CountDownLatch` is strictly one-shot—once the count reaches `0`, it stays open permanently. `CyclicBarrier` resets automatically after each round (or use `Phaser` if party counts vary). For `Semaphore`, always put `release()` in a `finally` block so exceptions never leak permits."
              }
            ],
            usedInProduction: "`CountDownLatch` for microservice startup readiness checks and test harness sync; `Semaphore` for Resilience4j-style bulkheads and Java 21 Virtual Thread DB guards.",
            relatedTopics: ["Virtual Threads (Project Loom)", "ThreadPoolExecutor", "Resilience4j Bulkhead"]
          }
        }
      ]
    }
  ]
};
