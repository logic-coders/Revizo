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
            quickAnswer: "Sharing a plain `HashMap` across threads causes silent lost writes, corrupt bucket chains/trees, wrong `size()` counts, `ConcurrentModificationException` during reads, and even 100% CPU infinite loops in legacy Java 7 resizing. Fix it immediately by switching to `ConcurrentHashMap` (with atomic `compute()` / `computeIfAbsent()`), or using an immutable `Map.copyOf()` snapshot.",
            mentalModel: "Two cashiers writing into the exact same paper notebook at the same millisecond tear the page and overwrite each other's numbers (`HashMap` race). Switching to `ConcurrentHashMap` gives every aisle its own atomic register (`CAS` + per-bucket lock).",
            whatItIs: "• **What Goes Wrong Under Concurrent Writes**:\n**Lost Updates:**\n• Two threads see an empty bucket simultaneously\n• Thread B overwrites Thread A's node.\n  - **Corrupt `size()` & `ConcurrentModificationException`**: Non-atomic `size++` drifts, and iterators crash mid-loop.\n• **Java 7 Infinite Loop:** Java 7 head-insertion caused circular linked lists (100% CPU hang)\n• **Java 8 Tree Corruption:** Java 8 fixed resizing loops, but concurrent structural edits still corrupt buckets.\n\n**Ranked Fixes:**\n1. **`ConcurrentHashMap` (Default 95% Choice)**:\n  - Lock-free reads + fine-grained per-bucket locks\n  - Use atomic `computeIfAbsent` / `merge`.\n2. **`Map.copyOf()` (Immutable Snapshot)**: Zero locking overhead for mostly-read lookup configs.\n3. **`ThreadLocal<Map>`**: Keep one private map per thread if state doesn't need sharing.\n4. **`Collections.synchronizedMap`**: Legacy single global lock (serializes reads & writes!).",
            whyItExists: "`HashMap` skips synchronization deliberately for single-thread speed — exposing it in a Spring Singleton Bean (`@Service`) immediately hits concurrent HTTP threads.",
            codeDemo: {
              language: "java",
              code: "public class SafeMapService {\n    // BAD: Private field on a Spring Singleton is shared by all HTTP threads!\n    // private final Map<String, Integer> broken = new HashMap<>();\n\n    // GOOD: ConcurrentHashMap + atomic merge() prevents read-modify-write races\n    private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();\n\n    public void recordHit(String key) {\n        counts.merge(key, 1, Integer::sum); // Atomic per-bucket update!\n    }\n}",
              explanation: "Using `ConcurrentHashMap.merge()` updates counters atomically without manual locks or lost updates."
            },
            tradeoffs: "• **`ConcurrentHashMap` note**: Rejects `null` keys/values and uses estimated `size()`. Never write `if (!map.containsKey(k)) map.put(k, v)` — that check-then-act is STILL a race condition!",
            followUpQuestions: [
              {
                "question": "Why does `Collections.synchronizedMap` still throw ConcurrentModificationException inside a for-each loop?",
                "answer": "Each individual method call (`hasNext()`, `next()`) isn't locked together as one iteration unit — you must wrap the entire `for` loop inside `synchronized (syncMap) { ... }`."
              },
              {
                "question": "Compare Java 7's `HashMap` infinite resize loop bug vs Java 8's corruption behavior under concurrent writes.",
                "answer": "Java 7 inserted collided nodes at bucket head reversing linked order (`creating circular linked list -> 100% CPU forever on .get()`!). Java 8 preserves tail order fixing infinite loops, yet concurrent threads STILL overwrite lost entries and corrupt tree counts (`always use ConcurrentHashMap`)."
              }
            ],
            usedInProduction: "Fixing stateful Spring `@Service` caches, rate limiters, and session registries during load-test failures.",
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
            quickAnswer: "Spot duplicate `order_id` payment logs arriving within milliseconds (double-clicks, client retries, load-balancer timeouts). Solve it with an **Idempotency Key + Database Unique Constraint**: require a client UUID `Idempotency-Key` header, enforce a SQL **`UNIQUE`** constraint on `idempotency_key`, optionally front it with a fast Redis lock, and forward the same key to Stripe/PayPal so repeated attempts return the first result safely.",
            mentalModel: "A simple `if (!alreadyPaid)` DB check is two cars squeezing through a green light at the same millisecond before either crosses the line. Putting a **`UNIQUE` index constraint** inside the database is a single-car boom barrier — only ONE insert succeeds atomically, and the duplicate bounces cleanly!",
            whatItIs: "1. **Step 1 — Diagnose**: Correlate duplicate `charge` rows sharing an `order_id` within `1–50ms` caused by classic check-then-act (`if (findByOrder().isEmpty()) chargeCard();`).\n2. **Step 2 — DB Unique Constraint (Ultimate Safety Net)**:\n  - Add `UNIQUE (idempotency_key)` (or `UNIQUE (order_id)` if 1-to-1) on the `payments` table.\n  - Reserve the `PENDING` row *before* calling the gateway -> concurrent duplicates fail instantly with `DataIntegrityViolationException`.\n3. **Step 3 — Fast Redis Gate (Optional Shield)**: Use Redis `SET key NX PX 10000` (or Redisson lock) to short-circuit rapid client double-taps before hitting Postgres.\n4. **Step 4 — Propagate Key Downstream**: Send the same `Idempotency-Key` header to Stripe/Adyen/PayPal so gateway retries never double-charge either.",
            whyItExists: "Mobile retries, impatient button double-taps, and Kafka at-least-once deliveries guarantee duplicate requests hit production backends.",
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
              explanation: "`saveAndFlush` hits the DB unique index immediately rather than waiting for `@Transactional` commit at method exit — closing the race window completely (though calling Stripe *outside* a long DB transaction via Outbox is even better at extreme scale)."
            },
            tradeoffs: "• Holding a DB transaction open across slow external HTTP calls ties up HikariCP connections — for extreme scale, save `PENDING` -> commit -> charge Stripe -> update `SUCCESS` (using status leases + scheduled reconciliation).",
            followUpQuestions: [
              {
                "question": "What if Stripe succeeds, and your app crashes BEFORE updating `PENDING` to `SUCCESS`?",
                "answer": "Store the `idempotencyKey` locally first! A reconciliation background job queries Stripe by `idempotencyKey` (or Stripe webhook delivers `payment_intent.succeeded`) to recover cleanly without ever charging twice."
              },
              {
                "question": "Why isn't `synchronized` on a single JVM method enough to stop duplicate payments in Kubernetes?",
                "answer": "With 4 Kubernetes microservice pods behind a load balancer, Pod A's `synchronized` mutex never blocks Pod B! Distributed APIs require **Idempotency Keys** (`SQL UNIQUE constraint` or Redis `SET NX`) plus database optimistic locking (`@Version`)."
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
            quickAnswer: "Prevent Lost Updates using **Optimistic Locking (`@Version`)** when conflicts are rare (fails second writer with an exception so it can retry cleanly), **Pessimistic Locking (`SELECT ... FOR UPDATE` / `PESSIMISTIC_WRITE`)** when contention on one row is heavy (e.g., inventory decrements, ledger debits), or **Single Atomic SQL Updates** (`SET stock = stock - 1 WHERE stock > 0`).",
            mentalModel: "**Optimistic** is two authors editing Google Docs — whoever saves second gets File changed, refresh and retry. **Pessimistic** is locking one toilet door (`SELECT FOR UPDATE`) — nobody enters until you finish and commit.",
            whatItIs: "1. **Optimistic Locking (`@Version`)**:\n• Adds a `version` column\n• Hibernate generates `UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?`.\n  - If 0 rows matched (concurrent update happened) -> throws `ObjectOptimisticLockingFailureException` -> retry via `@Retryable`.\n  - Zero DB locks held during reads!\n2. **Pessimistic Locking (`PESSIMISTIC_WRITE`)**:\n  - Runs `SELECT ... FOR UPDATE`, grabbing a DB exclusive row lock until transaction commits.\n  - Prevents retries under intense hot-row contention (e.g., 500 flash-sale buyers on 1 SKU).\n3. **Single Atomic SQL Statement (Fastest!)**: `UPDATE product SET stock = stock - ? WHERE id = ? AND stock >= ?` executes atomically at DB level in 1 roundtrip with zero read-modify-write window.\n4. **Distributed Lock (Redis/Redisson)**: Coordinates across non-DB external resources or multiple clusters.",
            whyItExists: "Stops **Lost Updates** where Thread A reads `$100`, Thread B reads `$100`, both add `$20` and save `$120` instead of `$140`.",
            codeDemo: {
              language: "java",
              code: "// 1. Optimistic Locking (High Reads, Rare Contention):\n@Entity class Wallet {\n    @Id Long id;\n    BigDecimal balance;\n    @Version Long version; // Checked automatically on every JPA flush/update!\n}\n\n// 2. Pessimistic Locking (Flash Sales / Heavy Hot-Row Contention):\npublic interface WalletRepo extends JpaRepository<Wallet, Long> {\n    @Lock(LockModeType.PESSIMISTIC_WRITE)\n    @Query(\"SELECT w FROM Wallet w WHERE w.id = :id\")\n    Optional<Wallet> findForUpdate(Long id);\n}",
              explanation: "JPA `@Version` eliminates DB read-lock overhead on normal records, while `PESSIMISTIC_WRITE` serializes intense hot-row updates reliably."
            },
            tradeoffs: "• **Optimistic**: High throughput, zero lock waits, but needs clean retry logic under contention.\n• **Pessimistic**: Zero wasted retries under contention, but blocks threads and risks DB deadlocks (always lock multiple IDs in ascending ID order!).",
            followUpQuestions: [
              {
                "question": "How do you prevent database deadlocks when locking two accounts during a money transfer?",
                "answer": "Always sort account IDs (`Math.min(fromId, toId)` first!) before running `SELECT ... FOR UPDATE`, and configure lock wait timeouts (`jakarta.persistence.lock.timeout`)."
              },
              {
                "question": "How do you prevent starvation when using `ReentrantLock(fair = true)` vs non-fair locks?",
                "answer": "Fair locks grant longest-waiting FIFO threads entry (`preventing starvation`), yet reduce throughput ~`5–10x` due to forced thread park/unpark context switches instead of fast barging (`use unfair default unless strict FIFO SLA required`)."
              }
            ],
            usedInProduction: "TicketMaster/airline seat holds (pessimistic/atomic SQL) and banking ledgers vs Amazon product metadata edits (`@Version`).",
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
            quickAnswer: "Run `jstack <pid>` (or `top -H -p <pid>`) to identify who is spawning threads and burning CPU. Replace unbounded `new Thread()` or `Executors.newCachedThreadPool()` with a bounded **`ThreadPoolExecutor`** (bounded queue + `CallerRunsPolicy` backpressure), OR on **Java 21+** switch I/O workloads to **Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`)**.",
            mentalModel: "Hiring 3,000 waiters for 8 kitchen tables causes waiters to bump endlessly in the hallway (OS context-switching consumes 100% CPU while zero dishes come out). Keep a fixed crew (`core`–`max` threads) with an orderly ticket rail (bounded queue).",
            whatItIs: "1. **Step 1 — Pinpoint Offending Code Fast**:\n  - Capture dump: `jcmd <pid> Thread.print` or `jstack <pid>` -> count threads & locate repeating factory names.\n  - Find CPU-hogging thread: run `top -H -p <pid>`, convert busy thread `tid` to hex (`printf \"%x\\n\"`), and search `nid=0x...` inside the `jstack` dump.\n2. **Step 2 — Understand the Damage**:\n  - Each OS platform thread grabs **~1MB native stack** (`5,000` threads = **5GB off-heap RAM** -> `unable to create new native thread`).\n  - Excess context switching wipes CPU L1/L2 caches.\n3. **Step 3 — Bounded `ThreadPoolExecutor` Fix**:\n• Size CPU pools to `cores + 1`\n• Cap I/O pools safely.\n  - Always provide a **bounded `ArrayBlockingQueue`** + named `ThreadFactory` + explicit `RejectedExecutionHandler` (`CallerRunsPolicy` or `AbortPolicy`).\n4. **Step 4 — Java 21+ Virtual Threads**: For blocking network/DB I/O, swap to `Executors.newVirtualThreadPerTaskExecutor()` (tiny KB stacks unmounted cleanly on OS carrier threads).",
            whyItExists: "OS kernel threads map 1:1 with platform threads; `newCachedThreadPool()` (`max = Integer.MAX_VALUE`) and unmanaged `new Thread()` quickly crash overloaded containers.",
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
              explanation: "Replaces unbounded thread creation with capped threads, a bounded `ArrayBlockingQueue`, named workers for diagnostics, and `CallerRunsPolicy`."
            },
            tradeoffs: "• **`CallerRunsPolicy` note**: Great backpressure on background jobs, but slows down the HTTP Tomcat request thread under overload — use `AbortPolicy` -> HTTP 429/503 on strict public gateways!",
            followUpQuestions: [
              {
                "question": "Why does `newFixedThreadPool()` STILL trigger OutOfMemoryError even when thread count is bounded?",
                "answer": "Because `newFixedThreadPool()` creates an **unbounded `LinkedBlockingQueue`** (`Integer.MAX_VALUE` capacity) — millions of queued tasks will exhaust Java Heap!"
              },
              {
                "question": "How do Java 21 **Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`)** fix massive I/O concurrency cleanly without switching to Reactive WebFlux?",
                "answer": "Virtual Threads park lightweight ~1KB stack frames cleanly inside Heap when hitting blocking JDBC/HTTP sockets, letting 100k blocking threads run effortlessly over just `8` OS carrier threads—while avoiding thread-pool starvation (`note: avoid pinning carrier threads inside synchronized I/O on JDK 21, fixed in JDK 24!`)."
              }
            ],
            usedInProduction: "Tomcat HTTP workers, Kafka consumer workers, and Spring `ThreadPoolTaskExecutor` tuning.",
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
            quickAnswer: "Run independent downstream calls **in parallel** using **`CompletableFuture.allOf()`** on a dedicated custom thread pool (or Spring **`WebClient.zip()`** / Java 21 **Virtual Threads**) with strict per-call timeouts (`orTimeout()`) and graceful fallbacks (`exceptionally()`). That drops latency from the **sum** (`10s + 10s + 10s = 30s`) down to the **slowest single call** (`~10s` or timeout cap!).",
            mentalModel: "Making coffee (5 min), toasting bread (5 min), and scrambling eggs (5 min) one after another takes 15 minutes. Starting all three burners at once finishes breakfast in 5 minutes!",
            whatItIs: "1. **Step 1 — Fan-Out in Parallel**: Launch independent downstream calls concurrently via `CompletableFuture.supplyAsync(..., customPool)` (never block `ForkJoinPool.commonPool()`!) or reactive `Mono.zip(...)`.\n2. **Step 2 — Enforce Per-Call Timeouts**: Chain `.orTimeout(2, TimeUnit.SECONDS)` or `.completeOnTimeout(fallback, ...)` so one hung microservice never stalls the entire page.\n3. **Step 3 — Graceful Fallbacks (Bulkhead + Circuit Breaker)**: Use `.exceptionally(ex -> fallbackValue)` + Resilience4j so failing optional data (e.g. Recommendations) degrades gracefully instead of HTTP 500.\n4. **Step 4 — Cache Slow/Static Responses**: Store semi-static profile/catalog results in Caffeine or Redis.",
            whyItExists: "BFF (Backend-for-Frontend) and API Gateway aggregators frequently stitch 3–8 microservice responses together under tight `< 200ms` SLA budgets.",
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
              explanation: "Executes all 3 downstream calls concurrently with explicit `ioPool`, strict `orTimeout` bounds, and fallback handling for optional panels."
            },
            tradeoffs: "• Running calls in parallel multiplies burst load on downstream databases/services — protect them with Resilience4j Bulkheads, TimeLimiters, and Circuit Breakers.",
            followUpQuestions: [
              {
                "question": "Why should you NEVER omit the Executor argument in `CompletableFuture.supplyAsync()` for HTTP calls?",
                "answer": "Without a custom Executor, `supplyAsync()` blocks `ForkJoinPool.commonPool()` (sized to `CPU cores - 1`!), starving every Parallel Stream and async task across your entire JVM!"
              },
              {
                "question": "In `CompletableFuture.allOf(f1, f2, f3)`, how should you handle one failing downstream call (`fail-fast vs partial degrade`)?",
                "answer": "Always attach `.orTimeout(800, TimeUnit.MILLISECONDS)` + per-future `.exceptionally(ex -> fallbackValue)` before `.allOf()` so one slow optional recommendation service returns empty gracefully instead of failing the entire checkout page!"
              }
            ],
            usedInProduction: "Amazon product pages, Netflix BFFs, and banking dashboard aggregators.",
            relatedTopics: ["CompletableFuture", "Virtual Threads", "ForkJoinPool Starvation"]
          }
        }
      ]
    }
  ]
};
