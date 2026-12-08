import { Category } from "@/types";

export const concurrencyScenariosCategory: Category = {
  id: "jc-scenarios",
  title: "Real-World Concurrency Scenarios",
  icon: "🔥",
  subTopics: [
    {
      id: "thread-safety-issues",
      title: "Thread Safety Issues",
      questions: [
        {
          id: "jc-scn-1",
          question: "Your HashMap is being accessed by multiple threads. What problems can occur, and how would you fix them?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Sharing a plain `HashMap` across threads causes lost updates, corrupted buckets, wrong `size()` counts, and `ConcurrentModificationException`. Replace it with `ConcurrentHashMap` using atomic methods like `merge()`, or use an immutable `Map.copyOf()` snapshot.",
            mentalModel: "Two cashiers writing in the same paper ledger at the same millisecond tear the page and overwrite each other's entries. Switching to `ConcurrentHashMap` gives each aisle its own locked register so cashiers work safely side by side.",
            whatItIs: "1. **What Breaks Under Concurrent `HashMap` Access**:\n  - **Lost updates**: Two threads hash to the same empty bucket (`table[i]`), and the second thread's node silently overwrites the first.\n  - **Corrupted counts and iterators**: Non-atomic `size++` drifts out of sync, and iterating while another thread writes throws `ConcurrentModificationException`.\n  - **Infinite CPU loop (Java 7) vs Tree corruption (Java 8+)**: In Java 7, concurrent resizing reversed linked-list pointers into a cycle, pinning CPU at 100% on `.get()`. Java 8 fixed the resize cycle, but concurrent writes still corrupt bucket chains and red-black trees.\n\n2. **How to Fix It (Ranked by Production Use)**:\n  - **`ConcurrentHashMap` (Default choice)**: Uses lock-free `volatile` reads and fine-grained CAS plus per-bucket locking on writes. Always use atomic methods like `merge()` or `computeIfAbsent()` instead of `if (!map.containsKey(k)) map.put(k, v)`.\n  - **`Map.copyOf()` (Immutable snapshot)**: Ideal for configuration maps that are read heavily and updated rarely—zero locking overhead.\n  - **`ThreadLocal<Map>`**: Gives each thread its own isolated map if data never needs to be shared.\n  - **`Collections.synchronizedMap()`**: Legacy wrapper using one global lock that serializes all reads and writes.",
            whyItExists: "`HashMap` omits synchronization deliberately for single-thread speed. Storing a `HashMap` inside a Spring `@Service` singleton immediately exposes it to concurrent HTTP request threads and intermittent data corruption.",
            internalWorking: "In Java 8+, `ConcurrentHashMap` stores entries in a `volatile Node[] table`. Reads (`get`) are lock-free using `volatile` memory semantics. Writes use lock-free CAS to insert into an empty bucket, or `synchronized (headNode)` to lock only that single bucket head when collisions occur.",
            codeDemo: {
              language: "java",
              code: "public class SafeMapService {\n    // BAD: Private field on a Spring Singleton is shared by all HTTP threads!\n    // private final Map<String, Integer> broken = new HashMap<>();\n\n    // GOOD: ConcurrentHashMap + atomic merge() prevents read-modify-write races\n    private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();\n\n    public void recordHit(String key) {\n        counts.merge(key, 1, Integer::sum); // Atomic per-bucket update!\n    }\n}",
              explanation: "Using `ConcurrentHashMap.merge()` reads, adds `1`, and writes back atomically under a per-bucket lock—preventing lost increments."
            },
            tradeoffs: "• **Advantages of `ConcurrentHashMap`**: High read concurrency without blocking and fine-grained bucket locking on writes.\n• **Pitfalls**: Does not allow `null` keys or `null` values, `size()` is an estimate under heavy concurrency, and compound check-then-act (`if (!containsKey) put`) is still unsafe without `computeIfAbsent()`.",
            importantTakeaways: [
              "Never store a mutable `HashMap` as a field in a shared Spring `@Service` singleton.",
              "Replace `HashMap` with `ConcurrentHashMap` and use atomic operations (`merge`, `computeIfAbsent`) for compound updates.",
              "Use `Map.copyOf()` for read-only reference data to get lock-free thread safety."
            ],
            followUpQuestions: [
              {
                "question": "Why does `Collections.synchronizedMap` still throw ConcurrentModificationException inside a for-each loop?",
                "answer": "`Collections.synchronizedMap` only locks individual method calls like `get()` or `next()`. Iterating across multiple calls isn't atomic as a unit, so you must wrap the entire `for` loop inside `synchronized (syncMap) { ... }`."
              },
              {
                "question": "Compare Java 7's `HashMap` infinite resize loop bug vs Java 8's corruption behavior under concurrent writes.",
                "answer": "Java 7 inserted nodes at the head of a bucket during resize, which reversed linked order and allowed two threads to create a circular linked list—causing `.get()` to loop forever at 100% CPU. Java 8 preserves tail order so cycles don't form, yet concurrent writes still lose updates and corrupt bucket structure."
              }
            ],
            usedInProduction: "Spring `@Service` in-memory caches, per-tenant rate-limit counters, and active session registries.",
            relatedTopics: ["ConcurrentHashMap", "Fail-Fast vs Fail-Safe", "Spring Singleton Thread Safety"]
          }
        },
        {
          id: "jc-scn-2",
          question: "Your application has a race condition causing duplicate payments. How would you identify and solve it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Identify the race by checking logs for payment attempts sharing an `order_id` within milliseconds. Solve it using an `Idempotency-Key` enforced by a database `UNIQUE` constraint, and forward that same key to the payment gateway so retries return the original result.",
            mentalModel: "Running an `if (!alreadyPaid)` query before charging is like two cars racing through a green light at the same millisecond before either crosses the sensor. Putting a `UNIQUE` index on `idempotency_key` in the database acts like a single-car toll barrier—only one insert wins atomically, and the duplicate bounces safely.",
            whatItIs: "1. **Step 1 — Diagnose the Race**:\n  - Look for duplicate charge records sharing an `order_id` created 1–50 ms apart.\n  - This usually comes from a check-then-act bug (`if (findByOrder().isEmpty()) chargeCard();`) triggered by double-clicks, mobile network retries, or load-balancer timeouts.\n\n2. **Step 2 — Enforce a Database `UNIQUE` Constraint (Source of Truth)**:\n  - Require clients to send a UUID `Idempotency-Key` header per checkout attempt.\n  - Add `UNIQUE (idempotency_key)` on the `payments` table and insert a `PENDING` row with `saveAndFlush()` *before* calling the gateway.\n  - If two requests race, the database lets one commit and rejects the second with `DataIntegrityViolationException`, which you catch and return `409 Conflict` or the stored payment result.\n\n3. **Step 3 — Add a Fast Redis Guard (Optional Shield)**:\n  - Use Redis `SET key NX PX 10000` to block rapid double-taps at the edge before hitting Postgres, while keeping the DB `UNIQUE` constraint as the final safety net.\n\n4. **Step 4 — Forward the Key Downstream**:\n  - Pass the same `Idempotency-Key` to Stripe, Adyen, or PayPal so network retries to the gateway also never double-charge.",
            whyItExists: "Double-taps, flaky mobile retries, and at-least-once message delivery guarantee that duplicate requests will reach backend services. Application-level `synchronized` blocks fail across multiple Kubernetes pods, so distributed idempotency is mandatory for financial correctness.",
            flowDiagram: {
              title: "Idempotent Payment Execution Pipeline (Zero Duplicate Charges)",
              subtitle: "Combining DB unique reservation + downstream gateway idempotency key",
              steps: [
                {
                  step: 1,
                  icon: "📨",
                  title: "2 Concurrent Requests Arrive With Same Idempotency-Key",
                  desc: "e.g., user double-clicks Checkout or gateway retries timeout"
                },
                {
                  step: 2,
                  icon: "🗄️",
                  title: "INSERT INTO payments(idempotency_key, PENDING) + flush()",
                  desc: "PostgreSQL UNIQUE constraint serializes both threads atomically",
                  highlight: true
                }
              ],
              branches: {
                condition: "Which Thread Wins the Unique Index Insert?",
                options: [
                  {
                    label: "Winner Thread (Request #1)",
                    color: "green",
                    badgeText: "✓ RESERVES & CHARGES ONCE",
                    description: "Insert commits clean reservation",
                    steps: [
                      {
                        step: "W1",
                        icon: "💳",
                        title: "Charge Stripe Passing Idempotency-Key",
                        desc: "Updates row status to SUCCESS and caches gateway response"
                      }
                    ]
                  },
                  {
                    label: "Duplicate Thread (Request #2)",
                    color: "amber",
                    badgeText: "🛡️ UNIQUE VIOLATION CAUGHT",
                    description: "DB rejects duplicate insert instantly",
                    steps: [
                      {
                        step: "D1",
                        icon: "↩️",
                        title: "Catch DataIntegrityViolationException",
                        desc: "Return HTTP 409 In-Progress or the already stored result (NO second charge!)"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "EXACTLY-ONCE FINANCIAL CHARGE GUARANTEED",
              terminalDesc: "Pair with Transactional Outbox if downstream Kafka events follow payment success"
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class PaymentService {\n    @Transactional\n    public PaymentResponse charge(String idempotencyKey, OrderRequest req) {\n        var existing = paymentRepo.findByIdempotencyKey(idempotencyKey);\n        if (existing.isPresent()) return existing.get().toResponse();\n\n        try {\n            Payment reserved = paymentRepo.saveAndFlush(\n                new Payment(idempotencyKey, req.orderId(), \"PENDING\"));\n            var result = stripeClient.charge(req.amount(), idempotencyKey);\n            reserved.setStatus(result.isSuccess() ? \"SUCCESS\" : \"FAILED\");\n            return paymentRepo.save(reserved).toResponse();\n        } catch (DataIntegrityViolationException duplicateRace) {\n            return paymentRepo.findByIdempotencyKey(idempotencyKey)\n                .orElseThrow().toResponse();\n        }\n    }\n}",
              explanation: "Calling `saveAndFlush()` hits the database `UNIQUE` index immediately instead of waiting until method exit, closing the race window—and forwarding `idempotencyKey` to Stripe protects the gateway call too."
            },
            tradeoffs: "• **Advantages**: Works reliably across multiple pods and survives network retries.\n• **Pitfall**: Holding an open `@Transactional` database connection while waiting on a slow external Stripe HTTP call can exhaust HikariCP connections under load. At high scale, commit the `PENDING` row first, call Stripe outside the transaction, and update the status afterward (with a reconciliation job for crashes).",
            importantTakeaways: [
              "Never rely on `if (!alreadyPaid)` checks or single-JVM `synchronized` blocks to prevent duplicate payments.",
              "Enforce a database `UNIQUE` constraint on `idempotency_key` and flush the `PENDING` row before charging.",
              "Always pass the same `Idempotency-Key` downstream to the payment provider."
            ],
            followUpQuestions: [
              {
                "question": "What if Stripe succeeds, and your app crashes BEFORE updating `PENDING` to `SUCCESS`?",
                "answer": "Because you saved the `PENDING` row with `idempotencyKey` before calling Stripe, a background reconciliation job can query Stripe using that same `idempotencyKey` (or process Stripe's `payment_intent.succeeded` webhook) to mark the row `SUCCESS` without ever charging again."
              },
              {
                "question": "Why isn't `synchronized` on a single JVM method enough to stop duplicate payments in Kubernetes?",
                "answer": "In Kubernetes, requests are load-balanced across multiple pods. A `synchronized` lock inside Pod A has zero visibility into Pod B, so concurrent duplicate requests routed to different pods will both charge the card unless coordinated in a shared database or Redis."
              }
            ],
            usedInProduction: "Stripe, Uber Checkout, Shopify Payments, and financial ledger ingestion APIs.",
            relatedTopics: ["Optimistic vs Pessimistic Locking", "Transactional Outbox", "Distributed Locks"]
          }
        },
        {
          id: "jc-scn-3",
          question: "Multiple threads are updating the same record. How would you ensure consistency?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Prevent lost updates using Optimistic Locking (`@Version`) when conflicts are rare, Pessimistic Locking (`SELECT ... FOR UPDATE`) when many threads contend on the same row, or a single atomic SQL `UPDATE` (`SET stock = stock - 1 WHERE stock > 0`).",
            mentalModel: "**Optimistic locking** is like two editors working on a document—whoever saves second gets a conflict warning and refreshes to retry. **Pessimistic locking** is like locking a single-stall door (`SELECT FOR UPDATE`)—nobody else enters until you finish and commit.",
            whatItIs: "1. **Optimistic Locking (`@Version`) — Best for low contention**:\n  - Add a numeric `@Version` column to your JPA entity.\n  - Hibernate automatically runs `UPDATE wallet SET balance = ?, version = version + 1 WHERE id = ? AND version = ?`.\n  - If another transaction already bumped `version`, 0 rows match and JPA throws `ObjectOptimisticLockingFailureException`, which you retry cleanly with `@Retryable`.\n\n2. **Pessimistic Locking (`PESSIMISTIC_WRITE`) — Best for hot rows**:\n  - Issues `SELECT ... FOR UPDATE`, holding an exclusive database row lock until your transaction commits or rolls back.\n  - Ideal when hundreds of threads hit the same row (e.g., a flash-sale SKU or hot ledger account) where optimistic retries would waste work.\n\n3. **Single Atomic SQL Statement — Fastest for simple math**:\n  - Running `UPDATE product SET stock = stock - ? WHERE id = ? AND stock >= ?` executes atomically inside the database in one round-trip, avoiding any read-modify-write race.\n\n4. **Distributed Lock (Redis / Redisson)**:\n  - Used when coordinating updates across external non-DB systems or multiple data stores.",
            whyItExists: "Without concurrency control, two threads reading a `$100` balance and each adding `$20` will both write `$120` instead of `$140`, silently losing one update.",
            codeDemo: {
              language: "java",
              code: "// 1. Optimistic Locking (High Reads, Rare Contention):\n@Entity class Wallet {\n    @Id Long id;\n    BigDecimal balance;\n    @Version Long version; // Checked automatically on every JPA flush/update!\n}\n\n// 2. Pessimistic Locking (Flash Sales / Heavy Hot-Row Contention):\npublic interface WalletRepo extends JpaRepository<Wallet, Long> {\n    @Lock(LockModeType.PESSIMISTIC_WRITE)\n    @Query(\"SELECT w FROM Wallet w WHERE w.id = :id\")\n    Optional<Wallet> findForUpdate(Long id);\n}",
              explanation: "`@Version` avoids holding database locks during reads and works well when conflicts are infrequent, while `PESSIMISTIC_WRITE` serializes concurrent updates on heavily contested rows."
            },
            tradeoffs: "• **Optimistic locking**: High read throughput with zero lock waits, but requires retry handling and struggles under heavy contention on the same row.\n• **Pessimistic locking**: Eliminates retry storms on hot rows, but blocks threads, consumes DB connection pool slots while waiting, and can cause database deadlocks if rows are locked in inconsistent order.",
            importantTakeaways: [
              "Use `@Version` optimistic locking by default for normal business entities where conflicts are rare.",
              "Use `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`) or single atomic SQL `UPDATE`s for hot rows like inventory counters or wallets.",
              "Always lock multiple database rows in ascending ID order to avoid SQL deadlocks."
            ],
            followUpQuestions: [
              {
                "question": "How do you prevent database deadlocks when locking two accounts during a money transfer?",
                "answer": "Always sort account IDs (`Math.min(fromId, toId)` first) before running `SELECT ... FOR UPDATE`, and set a lock timeout (`jakarta.persistence.lock.timeout`) so blocked transactions fail fast instead of hanging."
              },
              {
                "question": "How do you prevent starvation when using `ReentrantLock(fair = true)` vs non-fair locks?",
                "answer": "Passing `true` to `ReentrantLock(true)` grants locks in strict FIFO order so waiting threads never starve. The trade-off is roughly 5–10x lower throughput under contention because the JVM must park and wake queued threads instead of letting an active thread barge in."
              }
            ],
            usedInProduction: "Ticketmaster/airline seat inventory (pessimistic or atomic SQL) and banking ledgers vs e-commerce catalog edits (`@Version`).",
            relatedTopics: ["Payment Idempotency", "Spring @Retryable", "SQL Isolation Levels"]
          }
        }
      ]
    },
    {
      id: "performance-optimization",
      title: "Performance & Resource Management",
      questions: [
        {
          id: "jc-scn-4",
          question: "Your application creates thousands of threads and CPU usage spikes. What would you do?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Capture thread stats with `jstack <pid>` and `top -H -p <pid>` to find which code is spawning threads and burning CPU. Replace unmanaged threads or `newCachedThreadPool()` with a bounded `ThreadPoolExecutor`, or switch blocking I/O tasks to Java 21 Virtual Threads.",
            mentalModel: "Hiring 3,000 waiters for 8 kitchen tables causes them to collide constantly in the hallway—everyone spends all their energy stepping around each other while zero food gets served. Keeping a small, fixed crew (`core` to `max` threads) with an orderly ticket rail (bounded queue) restores throughput.",
            whatItIs: "1. **Step 1 — Pinpoint the Offending Code**:\n  - Run `jcmd <pid> Thread.print` or `jstack <pid>` to count live threads and spot repeating thread name prefixes.\n  - Run `top -H -p <pid>` to find the busiest Linux thread ID (`tid`), convert it to hexadecimal (`printf \"%x\\n\"`), and search `nid=0x...` inside the thread dump.\n\n2. **Step 2 — Understand Why Thousands of Platform Threads Crash Apps**:\n  - Each OS platform thread reserves roughly **1 MB of native stack memory** outside the Heap, so 5,000 threads consume ~5 GB of RAM and trigger `OutOfMemoryError: unable to create new native thread`.\n  - Constant OS context switching also flushes CPU L1/L2 caches, spiking CPU without getting real work done.\n\n3. **Step 3 — Replace with a Bounded `ThreadPoolExecutor`**:\n  - Size CPU-bound pools to `cores + 1`, and bound I/O pools explicitly.\n  - Always configure a bounded queue like `new ArrayBlockingQueue<>(500)`, a named `ThreadFactory`, and an explicit rejection policy (`CallerRunsPolicy` or `AbortPolicy`).\n\n4. **Step 4 — Use Java 21+ Virtual Threads for I/O**:\n  - For high-concurrency network or database I/O, use `Executors.newVirtualThreadPerTaskExecutor()`. Virtual threads use tiny heap-allocated stacks and unmount off OS carrier threads automatically while waiting on I/O.",
            whyItExists: "Traditional Java platform threads map 1-to-1 to OS kernel threads. Unbounded factories like `Executors.newCachedThreadPool()` or raw `new Thread()` calls inside loops can exhaust container memory and CPU within seconds under traffic spikes.",
            flowDiagram: {
              title: "Fixing Runaway Thread Spikes & CPU Thrashing",
              subtitle: "Triage with jstack + top -> apply bounded ThreadPoolExecutor or Virtual Threads",
              steps: [
                {
                  step: 1,
                  icon: "🔥",
                  title: "Identify Offending Threads via top -H & jstack",
                  desc: "Match busiest Linux tid (in hex nid=) inside Thread Dump to pinpoint unbounded pool/new Thread()"
                }
              ],
              branches: {
                condition: "What Kind of Workload Is Spawning Excessive Threads?",
                options: [
                  {
                    label: "Platform Pool Needed (Java 8–17 / CPU)",
                    color: "blue",
                    badgeText: "▸ BOUNDED THREADPOOLEXECUTOR",
                    description: "Cap maxThreads + bounded ArrayBlockingQueue",
                    steps: [
                      {
                        step: "P1",
                        icon: "🚦",
                        title: "Bounded Queue + CallerRunsPolicy",
                        desc: "Applies clean backpressure when saturated instead of spawning 5,000 OS threads"
                      }
                    ]
                  },
                  {
                    label: "High-Concurrency I/O (Java 21+)",
                    color: "green",
                    badgeText: "✓ PROJECT LOOM VIRTUAL THREADS",
                    description: "Non-blocking carrier reuse at OS level",
                    steps: [
                      {
                        step: "V1",
                        icon: "🪶",
                        title: "Executors.newVirtualThreadPerTaskExecutor()",
                        desc: "Unmounts during network/JDBC I/O so ~8 carrier OS threads run 100k concurrent tasks"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "BAN Executors.newCachedThreadPool() & UNBOUNDED QUEUES",
              terminalDesc: "Always pass a custom ThreadFactory naming workers so jstack stays readable"
            },
            codeDemo: {
              language: "java",
              code: "// Production bounded pool preventing OS thread explosion:\nint cores = Runtime.getRuntime().availableProcessors();\nExecutorService safePool = new ThreadPoolExecutor(\n    cores,\n    cores * 2,\n    60L, TimeUnit.SECONDS,\n    new ArrayBlockingQueue<>(500),              // Bounded!\n    r -> new Thread(r, \"order-worker\"),\n    new ThreadPoolExecutor.CallerRunsPolicy()   // Backpressure!\n);",
              explanation: "Caps thread growth to `cores * 2`, bounds queued work to 500 items, names worker threads for diagnostics, and applies `CallerRunsPolicy` backpressure when full."
            },
            tradeoffs: "• **Advantages of bounded pools**: Predictable memory footprint and zero OS thread-exhaustion crashes.\n• **Pitfall with `CallerRunsPolicy`**: Great backpressure for internal workers, but on a web server it stalls the incoming HTTP thread under load—prefer `AbortPolicy` returning HTTP 429/503 on public gateways.",
            importantTakeaways: [
              "Each Java platform thread consumes ~1 MB of off-heap stack memory; thousands of threads cause native OOM and CPU thrashing.",
              "Match `top -H -p <pid>` thread IDs (converted to hex) against `nid=` in `jstack` to pinpoint runaway thread creation.",
              "Always bound both max threads and queue capacity—or use Java 21 Virtual Threads with a `Semaphore` for I/O."
            ],
            followUpQuestions: [
              {
                "question": "Why does `newFixedThreadPool()` STILL trigger OutOfMemoryError even when thread count is bounded?",
                "answer": "Because `newFixedThreadPool()` uses an unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE` capacity). If tasks arrive faster than workers finish, millions of queued task objects pile up until Java Heap runs out of memory."
              },
              {
                "question": "How do Java 21 **Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`)** fix massive I/O concurrency cleanly without switching to Reactive WebFlux?",
                "answer": "Virtual Threads store lightweight stack frames on the Heap and unmount from their OS carrier thread whenever waiting on JDBC or HTTP sockets. That lets ~8 OS carrier threads serve 100,000+ concurrent blocking I/O tasks cleanly—just avoid pinning carrier threads inside `synchronized` I/O blocks on JDK 21 (fixed in JDK 24)."
              }
            ],
            usedInProduction: "Tomcat HTTP worker sizing, Kafka consumer worker pools, and Spring `ThreadPoolTaskExecutor` tuning.",
            relatedTopics: ["ExecutorService Internals", "Virtual Threads Loom", "Heap vs Thread Dump"]
          }
        },
        {
          id: "jc-scn-5",
          question: "A REST API is taking 30 seconds because it calls three downstream services sequentially. How would you optimize it?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Execute the three independent downstream calls in parallel using `CompletableFuture.allOf()` on a dedicated I/O thread pool (or Java 21 Virtual Threads / `WebClient.zip()`). Add strict per-call timeouts and fallbacks so total latency drops from the sum (30s) to the slowest single call.",
            mentalModel: "Making coffee (10 min), toasting bread (10 min), and scrambling eggs (10 min) one after another takes 30 minutes. Starting all three burners at the same time finishes breakfast in 10 minutes.",
            whatItIs: "1. **Step 1 — Fan Out Independent Calls in Parallel**:\n  - Launch `fetchProfile`, `fetchOrders`, and `fetchRewards` concurrently using `CompletableFuture.supplyAsync(..., ioPool)`.\n  - Always pass a dedicated `ioPool` (or Virtual Thread executor)—never omit the executor, because blocking `ForkJoinPool.commonPool()` starves the entire JVM.\n\n2. **Step 2 — Enforce Per-Call Timeouts**:\n  - Attach `.orTimeout(2, TimeUnit.SECONDS)` or `.completeOnTimeout(fallback, ...)` to every future so one hanging downstream service never stalls the whole response.\n\n3. **Step 3 — Degrade Gracefully on Non-Critical Failures**:\n  - Chain `.exceptionally(ex -> fallbackValue)` on optional panels (like recommendations or reward points) and wrap downstream clients with Resilience4j Circuit Breakers so failing dependencies fail fast.\n\n4. **Step 4 — Cache Slow or Semi-Static Data**:\n  - Cache rarely changing profile or catalog data in Caffeine (local) or Redis (shared) to skip downstream network hops altogether.",
            whyItExists: "Aggregator endpoints and Backend-for-Frontend (BFF) services often combine data from 3 to 8 microservices. Calling them sequentially multiplies tail latency and makes a single slow dependency stall the entire user request.",
            flowDiagram: {
              title: "Sequential (30s Sum) vs Parallel Fan-Out (~Slowest Call)",
              subtitle: "Fan-out using CompletableFuture with dedicated pool + per-call timeouts",
              steps: [
                {
                  step: 1,
                  icon: "📥",
                  title: "Incoming GET /dashboard Request",
                  desc: "Needs UserProfile, OrderHistory, and RewardPoints (independent calls)"
                }
              ],
              branches: {
                condition: "Sequential Blocking vs Parallel CompletableFuture Fan-Out",
                options: [
                  {
                    label: "Sequential Calls (30s Total)",
                    color: "red",
                    badgeText: "✕ SUM OF LATENCIES",
                    description: "A -> wait 10s -> B -> wait 10s -> C -> wait 10s",
                    steps: [
                      {
                        step: "S1",
                        icon: "🐢",
                        title: "Waits 10s + 10s + 10s = 30s",
                        desc: "One slow call blocks everything behind it"
                      }
                    ]
                  },
                  {
                    label: "Parallel CompletableFuture (~max(T))",
                    color: "green",
                    badgeText: "✓ DEDICATED POOL + TIMEOUTS",
                    description: "Fires Profile + Orders + Rewards simultaneously",
                    steps: [
                      {
                        step: "P1",
                        icon: "⚡",
                        title: "Wait via CompletableFuture.allOf() with .orTimeout(2s)",
                        desc: "Non-critical failures degrade gracefully via .exceptionally()"
                      }
                    ]
                  }
                ]
              },
              terminalTitle: "TOTAL LATENCY DROPS FROM SUM(T) TO MAX(T)",
              terminalDesc: "Always pass a dedicated Executor (or Virtual Threads) — NEVER block ForkJoinPool.commonPool()"
            },
            codeDemo: {
              language: "java",
              code: "// Dedicated bounded pool for blocking downstream HTTP I/O (not commonPool!)\nprivate final ExecutorService ioPool = Executors.newFixedThreadPool(30);\n\npublic DashboardDto getDashboard(String userId) {\n    var profileF = CompletableFuture\n        .supplyAsync(() -> fetchProfile(userId), ioPool)\n        .orTimeout(2, TimeUnit.SECONDS)\n        .exceptionally(ex -> UserProfile.guest());\n\n    var ordersF = CompletableFuture\n        .supplyAsync(() -> fetchOrders(userId), ioPool)\n        .orTimeout(3, TimeUnit.SECONDS);\n\n    var rewardsF = CompletableFuture\n        .supplyAsync(() -> fetchRewards(userId), ioPool)\n        .orTimeout(2, TimeUnit.SECONDS)\n        .exceptionally(ex -> 0); // Optional widget fallback!\n\n    CompletableFuture.allOf(profileF, ordersF, rewardsF).join();\n    return new DashboardDto(profileF.join(), ordersF.join(), rewardsF.join());\n}",
              explanation: "Runs all three HTTP calls concurrently on a dedicated `ioPool`, caps wait times with `orTimeout`, and supplies fallback defaults for optional panels."
            },
            tradeoffs: "• **Advantages**: Cuts end-to-end latency from `T1 + T2 + T3` down to `max(T1, T2, T3)`.\n• **Pitfalls**: Parallel fan-out increases concurrent thread usage and burst traffic on downstream services—protect both sides with bounded pools, timeouts, bulkheads, and circuit breakers.",
            importantTakeaways: [
              "Fan out independent downstream calls concurrently so latency equals the slowest call instead of their sum.",
              "Always supply a custom I/O `Executor` (or Virtual Threads) to `CompletableFuture.supplyAsync()` instead of blocking `ForkJoinPool.commonPool()`.",
              "Attach per-call `.orTimeout()` and `.exceptionally()` fallbacks so one failing optional service never fails the whole response."
            ],
            followUpQuestions: [
              {
                "question": "Why should you NEVER omit the Executor argument in `CompletableFuture.supplyAsync()` for HTTP calls?",
                "answer": "Without a custom Executor, `supplyAsync()` uses `ForkJoinPool.commonPool()`, which is sized only to `CPU cores - 1` (e.g., 3 or 7 threads). Blocking those few threads on slow HTTP calls starves parallel streams and async tasks across the entire JVM."
              },
              {
                "question": "In `CompletableFuture.allOf(f1, f2, f3)`, how should you handle one failing downstream call (`fail-fast vs partial degrade`)?",
                "answer": "Attach `.orTimeout()` and `.exceptionally(ex -> fallbackValue)` individually to non-critical futures before passing them to `allOf()`. That way, if optional recommendations time out, they return an empty fallback instead of failing the entire checkout or dashboard request."
              }
            ],
            usedInProduction: "E-commerce product detail aggregators, Netflix BFF gateways, and banking dashboard APIs.",
            relatedTopics: ["CompletableFuture", "Virtual Threads", "ForkJoinPool Starvation"]
          }
        }
      ]
    }
  ]
};
