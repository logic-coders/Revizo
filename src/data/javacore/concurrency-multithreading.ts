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
            quickAnswer: "`synchronized` guarantees **both mutual exclusion** (only 1 thread executes at a time) **and memory visibility** (`count++` is safe). `volatile` guarantees **visibility only** — writes flush straight to main RAM instead of staying stale in CPU caches, so it never blocks, but compound operations like `volatileCount++` are STILL unsafe.",
            mentalModel: "`synchronized` is a locked bathroom: only ONE person enters, reads fresh state, updates, and hands off the key cleanly. `volatile` is a glass hallway bulletin board: everyone immediately reads the newest number posted, but two people erasing and adding `1` simultaneously will still overwrite each other!",
            whatItIs: "• **`synchronized` (Mutex Lock + Visibility)**:\n  - Acquires the object's intrinsic monitor lock so only 1 thread executes the critical section.\n  - Automatically flushes modified fields to main memory on lock exit and invalidates stale CPU cache on lock entry.\n  - Protects compound logic cleanly (`balance -= amount`, `count++`).\n\n• **`volatile` (Visibility + Ordering Barrier Only)**:\n  - Reads and writes bypass stale thread-local CPU caches and insert JVM memory barriers.\n  - Never blocks threads and cannot deadlock.\n  - Ideal for simple flags (`volatile boolean running = true`) or Double-Checked Locking singletons.\n  - **Not Atomic for Compound Ops**: `count++` is 3 steps (`read -> add -> write`) and loses increments even when marked `volatile`!",
            whyItExists: "Multi-core CPUs cache variables in L1/L2 caches per core. Without Java Memory Model guarantees (`volatile` or `synchronized`), Thread B can loop forever reading a stale cached `false` flag modified by Thread A.",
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
              explanation: "Use `volatile` strictly for single independent reads/writes (like shutdown flags); use `synchronized` or `AtomicInteger` whenever updating state based on its previous value."
            },
            tradeoffs: "• **`synchronized` cost**: Contention parks threads via the OS kernel.\n• **`volatile` limit**: Slightly slower than plain variables (prevents register caching and inserts memory barriers), yet much faster than locking — just never trust it for counters.",
            followUpQuestions: [
              {
                "question": "How does Double-Checked Locking rely on `volatile`?",
                "answer": "Without `volatile`, the JVM can reorder instructions and assign a non-null pointer to `INSTANCE` *before* the constructor finishes initializing fields — letting another thread use a half-built object! `volatile` forbids that reordering."
              },
              {
                "question": "Does marking an object reference `volatile` (`volatile List<String> list`) make `list.add(x)` thread-safe?",
                "answer": "NO! `volatile` ONLY guarantees visibility when re-assigning the reference (`list = newList`)—mutating internal fields of that referenced object remains completely unsynchronized!"
              }
            ],
            usedInProduction: "Circuit-breaker state flags (`volatile` in Resilience4j) and Double-Checked singleton initialization inside libraries.",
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
            quickAnswer: "Deadlocks happen when threads wait forever in a cycle (`Thread 1 holds A waits for B`; `Thread 2 holds B waits for A`). Prevent deadlocks by breaking at least one of the **4 Coffman conditions** — in practice: enforce a **strict global lock order** (breaks Circular Wait), use **`ReentrantLock.tryLock(timeout)`** (breaks No Preemption), keep synchronized blocks tiny, or use lock-free structures (`ConcurrentHashMap`, `AtomicReference`).",
            mentalModel: "Two polite drivers arrive at a one-lane bridge from opposite ends and refuse to back up — neither can move. Adding a rule (Northbound always enters first = **Lock Ordering**) or a 3-second backup rule (**`tryLock(timeout)`**) ends deadlocks completely.",
            whatItIs: "• **4 Coffman Conditions Required Simultaneously for Deadlock**:\n  - **Mutual Exclusion**: Resource allows only 1 lock holder at a time.\n  - **Hold and Wait**: Thread holds Lock A while requesting Lock B.\n  - **No Preemption**: Locks cannot be forcibly taken away.\n  - **Circular Wait**: `Thread 1 -> waits on Thread 2 -> waits on Thread 1`.\n\n**Top 3 Prevention Techniques:**\n1. **Global Lock Ordering**: Always lock lower ID/hash first (`min(acc1, acc2)` -> `max(acc1, acc2)`), breaking **Circular Wait** completely with zero runtime overhead.\n2. **`ReentrantLock.tryLock(timeout)`**: Give up and release Lock A if Lock B times out, then retry after randomized backoff.\n3. **Avoid Holding Locks Across Alien Callbacks / Nested Locks**: Release your lock before invoking unknown callbacks or HTTP calls.",
            whyItExists: "Production deadlocks never throw exceptions or error logs — affected endpoints silently freeze forever until a container restart or thread dump.",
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
              explanation: "Ordering locks by unique account `id` ensures Thread 1 and Thread 2 always acquire locks in ascending order — making circular wait impossible."
            },
            tradeoffs: "• **Lock ordering**: Zero overhead, but needs discipline across large teams.\n• **`tryLock` with timeout**: Handles arbitrary lock graphs, but requires randomized retry backoff to avoid **Livelock** (threads backing off repeatedly in lockstep).",
            followUpQuestions: [
              {
                "question": "What is the difference between Deadlock, Livelock, and Starvation?",
                "answer": "**Deadlock**: Threads sleep frozen forever doing 0 CPU work. **Livelock**: Threads keep running CPU loops (repeated `tryLock` acquire/release) without making forward progress. **Starvation**: Low-priority threads stay `RUNNABLE` forever without getting scheduled."
              },
              {
                "question": "How do you detect a live Deadlock quickly in a running production Java service without restarting it?",
                "answer": "Capture thread dumps via `jstack <pid>` or `jcmd <pid> Thread.print`—JVM automatically appends `'Found 1 Java-level deadlock:'` highlighting exact blocked monitor IDs and owning thread stacks!"
              }
            ],
            usedInProduction: "Banking/ledger transfers, database row lock ordering (`ORDER BY id` before `SELECT FOR UPDATE`), and distributed Redis lock leases.",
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
            quickAnswer: "Extending `Thread` mixes task logic with the worker mechanism and wastes Java's single inheritance slot. Implementing `Runnable` (`void run()`) decouples the task for thread pools cleanly, with no return value. Implementing `Callable<V>` (`V call() throws Exception`) returns a typed result via `Future<V>` and can throw checked exceptions.",
            mentalModel: "`Thread` is hiring an employee whose badge doubles as the sticky note (rigid). `Runnable` is handing a sticky note task to a thread pool (run this, no reply needed). `Callable` is handing a task with a return-receipt envelope (`Future<V>`) for the answer or error.",
            whatItIs: "**`Thread` (Class):**\n• Overrides `run()`\n• Started via `.start()` (calling `.run()` runs on the caller thread!). Avoid extending directly.\n\n• **`Runnable` (Functional Interface)**: `void run()` — ideal for fire-and-forget work submitted to `ExecutorService` or `CompletableFuture.runAsync()`.\n\n• **`Callable<V>` (Functional Interface, Java 5+)**: `V call() throws Exception` — returns `Future<V>` when submitted to `executor.submit(callable)`, bubbling task exceptions inside `ExecutionException` upon `future.get()`.",
            whyItExists: "Separates *WHAT work runs* (`Runnable`/`Callable`) from *WHO runs it* (`ExecutorService` / Virtual Threads).",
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
              explanation: "Using lambda tasks with `ExecutorService` separates business jobs cleanly from OS thread lifecycle management."
            },
            tradeoffs: "• **`executor.execute()` vs `executor.submit()`**: Uncaught exceptions in `execute(Runnable)` kill the worker thread and hit logs immediately, whereas `submit()` captures exceptions inside `Future` — silently swallowing errors if you never call `future.get()`!",
            followUpQuestions: [
              {
                "question": "Why prefer `CompletableFuture.supplyAsync()` over `ExecutorService.submit(Callable)` in modern Java?",
                "answer": "`Future.get()` blocks the calling thread. `CompletableFuture` supports non-blocking chaining (`.thenApply`, `.thenCompose`, `.orTimeout`, `.exceptionally`) without tying up waiting threads."
              },
              {
                "question": "How does `CompletableFuture.supplyAsync()` improve over blocking `Future.get()` cleanly?",
                "answer": "`Future.get()` blocks the calling thread indefinitely, whereas `CompletableFuture` supports non-blocking callback chaining (`.thenApply()`, `.thenCombine()`, `.exceptionally()`) cleanly on custom executors."
              }
            ],
            usedInProduction: "Spring `@Async` task wrappers, Kafka asynchronous callbacks, and `ExecutorService` / Virtual Thread task dispatch.",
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
            quickAnswer: "`ThreadPoolExecutor` processes tasks in a specific 4-step order: create up to **`corePoolSize`** threads first -> put extra tasks into **`workQueue`** -> ONLY if the queue is completely full, grow up to **`maximumPoolSize`** -> if both queue and max threads are full, run **`RejectedExecutionHandler`**. Never use `Executors.newFixedThreadPool()` or `newCachedThreadPool()` blindly in production because their unbounded queues or unbounded threads cause `OutOfMemoryError`.",
            mentalModel: "Imagine a restaurant kitchen (`core = 4 cooks`, `queue counter = 100 tickets`, `max = 8 cooks`).\n• First 4 orders go straight to the 4 cooks.\n• Order #5 waits on the ticket counter (`workQueue`) — temp cooks are NOT hired yet!\n• Only once all 100 ticket hooks overflow do we hire up to 8 temp cooks (`maximumPoolSize`).\n• If tickets AND temp cooks are full, we reject (`AbortPolicy`) or make the waiter cook (`CallerRunsPolicy`).",
            whatItIs: "**4-Step Task Routing Inside `ThreadPoolExecutor.execute()`:**\n1. Active threads `< corePoolSize` -> Spawn new **core thread** immediately.\n2. Else offer task into **`workQueue`**.\n3. Queue **FULL** and active `< maximumPoolSize` -> Spawn non-core thread (dies after `keepAliveTime` idle).\n4. Queue **FULL** and active `== maximumPoolSize` -> Run **`RejectedExecutionHandler`**.\n\n• **Why Default `Executors` Factories Fail in Production**:\n  - `newFixedThreadPool` / `newSingleThreadExecutor`: Uses unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`) -> queue backlog causes **Heap OOM**!\n  - `newCachedThreadPool`: `maximumPoolSize = Integer.MAX_VALUE` -> burst traffic spawns thousands of threads -> **OS thread OOM**!\n\n• **4 Rejection Policies**: `AbortPolicy` (throws exception), `CallerRunsPolicy` (caller thread runs task -> natural backpressure), `DiscardPolicy` (drops silently), `DiscardOldestPolicy`.",
            whyItExists: "Reusing pooled worker threads eliminates `~1MB` per-thread stack churn while bounded queues enforce explicit production capacity limits.",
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
              explanation: "Custom `ThreadPoolExecutor` enforces bounded queue capacity, readable thread naming, `CallerRunsPolicy` backpressure, and graceful shutdown."
            },
            tradeoffs: "• **Pool Sizing Rule of Thumb**: CPU-bound = `CPU cores + 1`. Blocking I/O = `cores * (1 + waitTime / computeTime)` — OR simply use Java 21 **Virtual Threads** for blocking I/O!",
            followUpQuestions: [
              {
                "question": "Why didn't Tomcat's request pool grow to `maxThreads` even when load spiked?",
                "answer": "Because `ThreadPoolExecutor` ONLY grows past `corePoolSize` *after* `workQueue` is 100% full! An oversized queue (`10,000`) delays spawning extra threads until queue lag explodes (Tomcat solves this internally using a custom `TaskQueue` that tricks the pool into scaling first)."
              },
              {
                "question": "Why is `Executors.newFixedThreadPool()` dangerous under unexpected slow downstream DB spikes (`OOM trap`)?",
                "answer": "Both `newFixedThreadPool` and `newSingleThreadExecutor` use an **unbounded `LinkedBlockingQueue`** (`Integer.MAX_VALUE` capacity!), buffering millions of stalled request closures until `OutOfMemoryError`—production code uses bounded `ThreadPoolExecutor` + CallerRuns/Abort!"
              }
            ],
            usedInProduction: "Spring `ThreadPoolTaskExecutor`, Tomcat connectors, and isolated microservice bulkhead pools.",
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
            quickAnswer: "Java threads pass through 6 `Thread.State` values: **`NEW` -> `RUNNABLE` <-> `BLOCKED` / `WAITING` / `TIMED_WAITING` -> `TERMINATED`**. Atomic classes (`AtomicInteger`, `AtomicReference`, `LongAdder`) update single values safely **without locks** using a CPU instruction called **CAS (Compare-And-Swap)**.",
            mentalModel: "CAS is optimistic like checking out at a grocery store: read price `$10`, add `$1` in your hand (`$11`), and check at the register: Is it still `$10`? If yes, stamp `$11` atomically; if someone else changed it while you walked up, re-read the new total and retry!",
            whatItIs: "• **6 Thread States (`Thread.State`)**:\n  - **`NEW`**: Constructed (`new Thread()`), `.start()` not yet called.\n  - **`RUNNABLE`**: Started — either running on CPU or ready in OS queue.\n  - **`BLOCKED`**: Waiting solely for an intrinsic **`synchronized`** monitor lock.\n  - **`WAITING`**: Paused indefinitely via `wait()`, `join()`, `LockSupport.park()`, or `ReentrantLock.lock()`.\n  - **`TIMED_WAITING`**: Paused with timeout (`sleep(ms)`, `wait(ms)`, `tryLock(ms)`).\n  - **`TERMINATED`**: Execution finished (cannot restart).\n\n• **How Atomic Classes & CAS Work**:\n  - Hardware `CMPXCHG` instruction atomically checks: `if (memory == expected) memory = newVal;`\n  - **`AtomicStampedReference`**: Pairs a version stamp with the reference to fix the **ABA problem** (`A -> B -> A` misleading CAS).\n  - **`LongAdder` (Java 8+)**: Splits hot counters across striped `Cell[]` arrays (`@Contended`) so high-contention writes scale 10x faster than `AtomicLong`.",
            whyItExists: "Mutex locks (`synchronized`) park/unpark OS threads (microseconds of context switching), whereas uncontended CPU CAS updates complete in ~10 nanoseconds.",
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
              explanation: "Shows manual CAS loop via `compareAndSet` and why `LongAdder` beats `AtomicLong` for high-throughput API metrics counters."
            },
            tradeoffs: "**CAS limitation:**\n• Only covers ONE variable atomically\n• Heavy spin contention wastes CPU (use `LongAdder` for counters!).\n• **Thread interrupt trap**: Swallowing `InterruptedException` clears the interrupt flag — always call `Thread.currentThread().interrupt()`.",
            followUpQuestions: [
              {
                "question": "Why are threads blocked on `ReentrantLock` reported as `WAITING` instead of `BLOCKED` in thread dumps?",
                "answer": "Java reserves `BLOCKED` strictly for intrinsic JVM monitor (`synchronized`) locks! `ReentrantLock` uses `AbstractQueuedSynchronizer` (`LockSupport.park()`), putting parked threads into `WAITING` / `TIMED_WAITING`."
              },
              {
                "question": "When should you swap `AtomicLong` for `LongAdder` under heavy contention?",
                "answer": "Under 50+ concurrent threads incrementing metrics (`QPS counters`), `AtomicLong` spins endlessly retrying failed single-variable CAS; `LongAdder` stripes increments across per-thread `Cell[]` counters and sums only when `.sum()` is read (`10x+ throughput!`)."
              }
            ],
            usedInProduction: "`Micrometer`/`Prometheus` HTTP counters (`LongAdder`), `ConcurrentHashMap` cell sizing, and Netty atomic updaters.",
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
            quickAnswer: "**`CountDownLatch`** is a **one-shot countdown** where waiting thread(s) stay paused until workers call `countDown()` N times to reach `0` (cannot reset). **`CyclicBarrier`** pauses N peer threads at a **reusable rendezvous point** until all N arrive (`await()`), then resets automatically for the next phase. **`Semaphore`** caps how many concurrent threads can access a limited resource pool via **permits** (`acquire()` / `release()`).",
            mentalModel: "• **`CountDownLatch`**: A marathon starting pistol / launch check — wait until 3 engine checks finish (`countDown()`), then fire ONCE (`count == 0`).\n• **`CyclicBarrier`**: 4 friends agreeing Wait at the trailhead until all 4 arrive, then hike Stage 1 together; repeat at Stage 2! (**reusable**!).\n• **`Semaphore`**: A parking garage with 10 permits — full at 10 cars, 11th waits until someone exits (`release()`).",
            whatItIs: "• **`CountDownLatch(int N)`**:\n• Main thread calls `latch.await()`\n• N tasks call `latch.countDown()`.\n  - **One-time use** (once `count == 0`, cannot reset!).\n\n• **`CyclicBarrier(int N, Runnable barrierAction)`**:\n  - All N worker threads call `barrier.await()` and wait for each other.\n  - Runs an optional `barrierAction` when the last thread arrives, then resets for reuse!\n\n• **`Semaphore(int permits, boolean fair)`**:\n  - Restricts max simultaneous access (`N` DB connections, `N` downstream API calls — **rate limiting / bulkhead**).\n  - Unlike `ReentrantLock`, any thread can call `semaphore.release()` even if it didn't call `acquire()`.",
            whyItExists: "Built cleanly on AQS (`AbstractQueuedSynchronizer`) in Java 5 so developers never have to hand-roll fragile `wait()`/`notifyAll()` counters.",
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
              explanation: "Calling `release()` inside `finally` ensures exceptions never permanently leak permits out of a `Semaphore`."
            },
            tradeoffs: "• **`CyclicBarrier` BrokenBarrier**: If one thread at a `CyclicBarrier` times out or interrupts, ALL waiting peers throw `BrokenBarrierException` immediately.\n• **`Phaser` (Java 7+)**: Like a dynamic `CyclicBarrier` when the number of participating threads changes per step.",
            followUpQuestions: [
              {
                "question": "How do you prevent Virtual Threads from overwhelming a database if you don't pool Virtual Threads?",
                "answer": "Wrap database or external SDK calls with a **`Semaphore(maxConcurrentRequests)`**! Virtual threads park cheaply on `acquire()` without blocking OS threads while strictly protecting downstream capacity."
              },
              {
                "question": "Can a `CountDownLatch` be reset and reused like `CyclicBarrier`, and how do you handle thread exits inside `Semaphore`?",
                "answer": "`CountDownLatch` is one-shot only (`stays permanently at 0`); `CyclicBarrier` resets automatically once all parties cross (`or use Phaser for dynamic parties`). Always wrap `semaphore.release()` cleanly inside a `finally` block!"
              }
            ],
            usedInProduction: "• `CountDownLatch` in microservice health readiness checks\n• `Semaphore` as bulkhead throttles around rate-limited external APIs and Java 21 Virtual Thread DB guards.",
            relatedTopics: ["Virtual Threads (Project Loom)", "ThreadPoolExecutor", "Resilience4j Bulkhead"]
          }
        }
      ]
    }
  ]
};
