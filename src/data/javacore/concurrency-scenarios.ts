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
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Accessing standard HashMap across threads causes silent data loss, stale reads, corrupted linked lists/trees, and in Java 7, 100% CPU lockups due to circular list pointers during resize. Fix it by switching to `ConcurrentHashMap`, using `Collections.synchronizedMap()`, or refactoring to thread-local or immutable map snapshots.",
            mentalModel: "Imagine a paper order ledger where two clerks write order notes on line 12 at the exact same second without talking. Clerk A's pen crosses Clerk B's words, the paper rips, and both orders become unreadable gibberish. You need either a multi-clerk synchronized ledger (ConcurrentHashMap) or individual order slips per clerk (ThreadLocal).",
            whatItIs: "A systematic investigation and resolution follows 4 phases:\n\n1. **Identify the Symptoms**:\n   - `ConcurrentModificationException` during iteration while another thread writes.\n   - Missing entries: two threads write to the same empty bucket simultaneously; the second thread's node assignment overwrites the first thread's node.\n   - Size inconsistency: `map.size()` diverges from actual entries because `size++` is non-atomic.\n   - In Java 7: CPU spikes to 100% because head-insertion during resize creates a circular linked list loop (`nodeA.next = nodeB && nodeB.next = nodeA`). Although Java 8 tail-insertion mitigates circular loops, data corruption and tree node corruption still occur.\n\n2. **Diagnose**:\n   - Review stack traces for CME.\n   - Check thread dumps (jstack) for worker threads spinning in `HashMap.get()` or `HashMap.putVal()`.\n\n3. **Fix Strategies**:\n   - **Option A (Best for High Concurrency)**: Replace `HashMap` with `ConcurrentHashMap`. Grants thread-safe reads without locking and fine-grained bucket synchronization for writes.\n   - **Option B (Coarse-Grained)**: Wrap with `Collections.synchronizedMap(new HashMap<>())`. Simple, but locks the whole map on every operation, degrading throughput.\n   - **Option C (Thread Confinement)**: Use `ThreadLocal<Map<K,V>>` if threads do not need to share data.\n   - **Option D (Immutability)**: Use `Map.copyOf()` (Java 10+) or Guava `ImmutableMap` for read-only lookup dictionaries.\n\n4. **Prevent**: Static analysis rules (SonarQube / SpotBugs `AT_OPERATION_SEQUENCE_ON_CONCURRENT_MAP`) and code reviews flagging mutable shared fields.",
            whyItExists: "HashMap is deliberately designed without synchronization to maximize single-threaded throughput. When multi-threading requirements emerge during codebase evolution, developers mistakenly expose existing single-threaded collections to thread pools.",
            codeDemo: {
              language: "java",
              code: "import java.util.Collections;\nimport java.util.HashMap;\nimport java.util.Map;\nimport java.util.concurrent.ConcurrentHashMap;\n\npublic class HashMapSafetyFix {\n    // DANGEROUS: Corrupts under multi-threaded access\n    private final Map<String, String> unsafeMap = new HashMap<>();\n\n    // FIX 1: ConcurrentHashMap (Recommended for 95% of concurrent use cases)\n    private final ConcurrentHashMap<String, String> safeConcurrentMap = new ConcurrentHashMap<>();\n\n    // FIX 2: Synchronized wrapper (Locks entire map on every operation)\n    private final Map<String, String> synchronizedMap = Collections.synchronizedMap(new HashMap<>());\n\n    public void safeWrite(String key, String value) {\n        // Atomic compute prevents check-then-act race conditions\n        safeConcurrentMap.compute(key, (k, oldVal) -> (oldVal == null) ? value : oldVal + \",\" + value);\n    }\n\n    public String safeRead(String key) {\n        return safeConcurrentMap.get(key); // Non-blocking volatile read\n    }\n}",
              explanation: "Replaces unsafe HashMap with ConcurrentHashMap and utilizes atomic compute() to prevent race conditions during updates."
            },
            tradeoffs: "ConcurrentHashMap incurs slightly higher memory per node and forbids null keys/values. SynchronizedMap allows nulls but serializes all requests behind a single mutex. ThreadLocal eliminates locking entirely but increases heap footprint per thread.",
            followUpQuestions: [
              {
                question: "Can race conditions still occur when using ConcurrentHashMap?",
                answer: "Yes! If you perform compound check-then-act operations outside of ConcurrentHashMap's atomic methods, race conditions will still occur. For example: `if (!map.containsKey(k)) { map.put(k, v); }` is NOT atomic. Another thread can execute between the check and the put. You must use `map.putIfAbsent(k, v)` or `map.computeIfAbsent(k, lambda)`."
              },
              {
                question: "Why does Collections.synchronizedMap still require manual synchronization during iteration?",
                answer: "Because iteration spans multiple method calls (`hasNext()` and `next()`). If another thread mutates the map during iteration, the iterator will throw ConcurrentModificationException. You must manually wrap iteration in a `synchronized(map)` block."
              }
            ],
            usedInProduction: "Standard remediation when refactoring legacy Spring singletons where developers stored stateful maps across concurrent HTTP request threads.",
            relatedTopics: ["ConcurrentHashMap", "ThreadLocal", "Fail-Fast Iterators", "Race Conditions"]
          }
        },
        {
          id: "jc-scn-2",
          question: "Your application has a race condition causing duplicate payments. How would you identify and solve it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Identify via audit logs showing multiple successful charges for the same order within milliseconds. Solve it by enforcing an Idempotency Key pattern: require a client-generated UUID header, validate and reserve it via an atomic Redis lock or database unique constraint (`order_id, idempotency_key`), and process the payment within an isolated transaction boundary.",
            mentalModel: "Think of an apartment building with a buzzer door. If two people tap the buzzer button at the same millisecond, the latch clicks twice unless the lock has a physical deadbolt latch that accepts only one physical key token at a time and rejects any identical duplicate key immediately.",
            whatItIs: "Production resolution protocol for payment duplicate races:\n\n1. **Identify & Diagnose**:\n   - Log inspection: Match order events sharing identical `order_id` or `user_id` with timestamps within milliseconds.\n   - Root cause: Check-then-act anti-pattern (`if (paymentRepository.findByOrderId(id).isEmpty()) { chargeCard(); }`). Two concurrent requests from a double-clicking user or network retry both evaluate the condition to true simultaneously before either record is saved.\n\n2. **Database-Level Protection (The Strongest Defense)**:\n   - Add a database unique constraint on `idempotency_key` or `order_id` in the `payments` table.\n   - The second transaction attempting to insert will immediately fail with a database unique key violation (`DataIntegrityViolationException`), automatically rolling back.\n\n3. **Application-Level Idempotency (Distributed Lock)**:\n   - Client generates a UUID `Idempotency-Key` header with each checkout request.\n   - Service attempts to acquire a Redis distributed lock using `SET key token NX PX 10000` (via Redisson or Spring Integration).\n   - If lock acquisition fails, return HTTP 409 Conflict or return the existing in-progress status.\n\n4. **Payment Gateway Idempotency**:\n   - Forward the idempotency key directly to payment processors (Stripe `Idempotency-Key`, PayPal `PayPal-Request-Id`). Processors natively guarantee that identical requests received within 24 hours return the cached original response without re-charging the credit card.",
            whyItExists: "Networks are inherently unreliable. Mobile clients retry failed TCP connections, browsers submit multiple times when users double-click, and upstream API gateways retransmit timeouts. Without strict idempotency, at-least-once network delivery leads to duplicate charges.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.dao.DataIntegrityViolationException;\nimport org.springframework.stereotype.Service;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Service\npublic class PaymentService {\n    private final PaymentRepository paymentRepo;\n    private final ThirdPartyStripeClient stripeClient;\n\n    @Transactional\n    public PaymentResponse processPayment(String idempotencyKey, OrderRequest order) {\n        // 1. Check existing record\n        var existing = paymentRepo.findByIdempotencyKey(idempotencyKey);\n        if (existing.isPresent()) {\n            return existing.get().toResponse(); // Return previously recorded result\n        }\n\n        try {\n            // 2. Reserve record in DB with UNIQUE constraint on idempotency_key\n            Payment payment = new Payment(idempotencyKey, order.getId(), \"PENDING\");\n            paymentRepo.saveAndFlush(payment);\n\n            // 3. Charge gateway passing idempotency key\n            ChargeResult charge = stripeClient.charge(order.getAmount(), idempotencyKey);\n            payment.setStatus(charge.isSuccess() ? \"SUCCESS\" : \"FAILED\");\n            return paymentRepo.save(payment).toResponse();\n        } catch (DataIntegrityViolationException e) {\n            // Concurrent race caught by DB constraint!\n            return paymentRepo.findByIdempotencyKey(idempotencyKey)\n                .orElseThrow()\n                .toResponse();\n        }\n    }\n}",
              explanation: "Relies on a database unique constraint on idempotencyKey. If a race condition bypasses the check, the DB constraint aborts the duplicate."
            },
            tradeoffs: "Database unique constraints provide absolute safety across distributed instances but require database roundtrips. Redis distributed locks are faster but require TTL tuning to avoid deadlocks if a container crashes midway.",
            followUpQuestions: [
              {
                question: "What happens if the external payment gateway succeeds, but your database crashes before saving the response?",
                answer: "Use the Transactional Outbox pattern or query the payment provider's API upon recovery using the original idempotency key to retrieve the actual charge status before resolving the order state."
              },
              {
                question: "How do you handle idempotency key expiration in Redis?",
                answer: "Set a sensible TTL (e.g., 24 hours). Store the terminal payment state (SUCCESS / FAILED) alongside the key so repeat calls within the window immediately receive the cached response."
              }
            ],
            usedInProduction: "Standard architecture implemented by Stripe, Shopify, and Uber across all financial checkout flows.",
            relatedTopics: ["Distributed Locks with Redisson", "Transactional Outbox Pattern", "Database Unique Constraints", "Stripe API Idempotency"]
          }
        },
        {
          id: "jc-scn-3",
          question: "Multiple threads are updating the same record. How would you ensure consistency?",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Ensure consistency using either Optimistic Locking (JPA `@Version` column) for read-heavy workloads where collision frequency is low, or Pessimistic Locking (`SELECT FOR UPDATE` / `PESSIMISTIC_WRITE`) for high-contention write-heavy scenarios like flash sales, backed by proper database isolation levels.",
            mentalModel: "Optimistic locking is like editing a shared Google Doc — anyone can edit, but if two people try to save conflicting offline changes, the system prompts: 'A newer version exists, please refresh.' Pessimistic locking is checking out a physical library reference book — nobody else can touch or hold the book until you physically return it to the shelf.",
            whatItIs: "Concurrency control strategies:\n\n1. **Optimistic Locking (`@Version`)**:\n   - Adds an integer/timestamp version column to the database table.\n   - When updating: `UPDATE account SET balance = ?, version = version + 1 WHERE id = ? AND version = ?`.\n   - If another thread updated the record in the interim, the `WHERE version = ?` condition matches 0 rows.\n   - JPA catches this and throws `OptimisticLockException` (Spring maps this to `ObjectOptimisticLockingFailureException`).\n   - Best for: Low-to-moderate contention, high read ratio. Avoids DB lock overhead.\n\n2. **Pessimistic Locking (`PESSIMISTIC_WRITE`)**:\n   - Executes `SELECT ... FOR UPDATE`.\n   - Holds a row-level exclusive lock in the database until the transaction commits or rolls back.\n   - Other threads attempting to read for update or modify this row are blocked at the database level.\n   - Best for: High-contention workloads (flash sales, seat reservations, bank balance debits).\n\n3. **Database Atomic Updates**:\n   - Single-statement updates: `UPDATE product SET stock = stock - 1 WHERE id = ? AND stock > 0`.\n   - Relies directly on the database engine's internal row locks without application-level version checking.\n\n4. **Distributed Locks (Redis/Redlock)**:\n   - Useful when consistency must span across multiple microservices or non-database resources.",
            whyItExists: "Lost Updates occur when two transactions read the same initial state and write back modified values without coordination, causing the second write to silently overwrite the first write's changes.",
            codeDemo: {
              language: "java",
              code: "import jakarta.persistence.Entity;\nimport jakarta.persistence.Id;\nimport jakarta.persistence.Version;\nimport org.springframework.data.jpa.repository.JpaRepository;\nimport org.springframework.data.jpa.repository.Lock;\nimport org.springframework.data.jpa.repository.Query;\nimport jakarta.persistence.LockModeType;\nimport java.util.Optional;\n\n// 1. Optimistic Locking Entity\n@Entity\npublic class Account {\n    @Id private Long id;\n    private Double balance;\n    @Version private Long version; // Managed automatically by JPA\n}\n\n// 2. Repository with Pessimistic Locking\npublic interface AccountRepository extends JpaRepository<Account, Long> {\n    @Lock(LockModeType.PESSIMISTIC_WRITE)\n    @Query(\"SELECT a FROM Account a WHERE a.id = :id\")\n    Optional<Account> findByIdWithPessimisticLock(Long id);\n}",
              explanation: "Shows @Version for optimistic locking and Spring Data JPA @Lock(LockModeType.PESSIMISTIC_WRITE) for pessimistic locking."
            },
            tradeoffs: "Optimistic Locking: Zero lock contention, maximum throughput, but client must implement retry logic when exceptions occur. Pessimistic Locking: Guarantees sequential safety without application retries, but risks deadlocks and hurts throughput under high concurrency.",
            followUpQuestions: [
              {
                question: "How do you implement retry logic for optimistic lock failures in Spring?",
                answer: "Use `@Retryable(retryFor = ObjectOptimisticLockingFailureException.class, maxAttempts = 3, backoff = @Backoff(delay = 100, random = true))` from the Spring Retry library."
              },
              {
                question: "Can pessimistic locking cause database deadlocks?",
                answer: "Yes, if Transaction 1 locks Row A and requests Row B, while Transaction 2 locks Row B and requests Row A. Prevent deadlocks by always acquiring locks in a strictly consistent global order (e.g., sort IDs before locking) and configuring query lock timeouts (`javax.persistence.lock.timeout`)."
              }
            ],
            usedInProduction: "Banking ledgers at JPMorgan use pessimistic row locking for balance debits; Amazon e-commerce product catalogs use optimistic version locking for price and description updates.",
            relatedTopics: ["ACID Isolation Levels", "Spring Retry", "Row-Level Locking", "Deadlock Detection"]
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
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Investigate thread stack dumps (`jstack`) to identify thread creation origin. Replace raw `new Thread()` or unbounded `Executors.newCachedThreadPool()` with a bounded `ThreadPoolExecutor` using an `ArrayBlockingQueue` and an explicit `AbortPolicy` or `CallerRunsPolicy`. In Java 21+, adopt Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`) for I/O-bound tasks.",
            mentalModel: "Imagine a restaurant that hires a brand-new waiter for every individual diner who enters the door. When 2,000 customers arrive, 2,000 waiters bump into each other in the aisles, causing total gridlock where no food is served (context switching overhead). Instead, maintain a fixed team of 20 waiters and have arriving customers wait in an orderly queue.",
            whatItIs: "Step-by-step diagnostic and remediation process:\n\n1. **Diagnose the Spike**:\n   - Capture thread dump: `jstack <pid> > threads.txt` or via VisualVM.\n   - Count threads: `grep -c '\"java.lang.Thread\"' threads.txt`.\n   - Check CPU per thread: `top -H -p <pid>`, convert thread ID to hex, and locate it in the jstack dump to see the exact executing code line.\n   - Root causes: Unbounded thread creation per HTTP request, unmanaged thread pools, or third-party SDKs instantiating hidden threads.\n\n2. **Operating System & JVM Overhead**:\n   - Each platform thread consumes 1MB of native stack memory by default (`-Xss1m`). 5,000 threads = 5GB of off-heap RAM, leading to `OutOfMemoryError: unable to create new native thread`.\n   - Context switching: The OS kernel spends more CPU cycles swapping CPU registers and cache lines than executing business logic.\n\n3. **Remediation with Bounded Thread Pools**:\n   - Calculate sizing:\n     - **CPU-bound tasks**: `threads = Runtime.getRuntime().availableProcessors() + 1`\n     - **I/O-bound tasks**: `threads = CPU_cores * (1 + Wait_Time / Service_Time)`\n   - Always use a bounded queue (`ArrayBlockingQueue`) to prevent memory exhaustion.\n   - Configure a graceful `RejectedExecutionHandler` (e.g., `ThreadPoolExecutor.CallerRunsPolicy` to apply natural backpressure).\n\n4. **Modern Java 21+ Solution**:\n   - For I/O-bound microservices, use Java 21 Virtual Threads (`Project Loom`). Virtual threads are cheap user-mode threads managed by the JVM (a few hundred bytes each), allowing millions of concurrent tasks without OS context-switching penalties.",
            whyItExists: "Java Platform Threads have a 1:1 mapping with OS kernel threads. OS threads are heavyweight system resources that require kernel transitions and dedicated stack allocations.",
            codeDemo: {
              language: "java",
              code: "import java.util.concurrent.*;\n\npublic class BoundedThreadPoolManager {\n    // Bounded production thread pool with backpressure\n    public static ExecutorService createProductionPool() {\n        int cores = Runtime.getRuntime().availableProcessors();\n        \n        return new ThreadPoolExecutor(\n            cores,                              // Core threads: kept alive\n            cores * 2,                          // Max threads: scale under burst\n            60L, TimeUnit.SECONDS,              // Keep-alive time for idle threads\n            new ArrayBlockingQueue<>(1000),      // Bounded queue: caps pending tasks!\n            new CustomThreadFactory(\"worker\"), // Custom naming for jstack readability\n            new ThreadPoolExecutor.CallerRunsPolicy() // Backpressure: caller thread executes overflow\n        );\n    }\n\n    // Java 21 Virtual Threads (For I/O-bound tasks):\n    // public static ExecutorService createVirtualPool() {\n    //     return Executors.newVirtualThreadPerTaskExecutor();\n    // }\n}",
              explanation: "Configures a production-grade ThreadPoolExecutor with bounded queue, named threads, and CallerRunsPolicy for graceful backpressure."
            },
            tradeoffs: "CallerRunsPolicy prevents task loss by throttling incoming requests, but causes the calling thread (e.g., HTTP request thread) to slow down, propagating backpressure to the client.",
            followUpQuestions: [
              {
                question: "Why is `Executors.newCachedThreadPool()` dangerous in production?",
                answer: "`newCachedThreadPool()` has a maximum pool size of `Integer.MAX_VALUE` (unbounded). Under high request volume, it will continuously spawn new threads until the JVM exhausts OS memory and crashes with `unable to create new native thread`."
              },
              {
                question: "What is the difference between Virtual Threads and Platform Threads?",
                answer: "Platform threads wrap 1:1 OS kernel threads with ~1MB fixed stack. Virtual threads are lightweight JVM-scheduled carrier tasks running on top of a small ForkJoinPool. When a virtual thread performs blocking I/O, the JVM unmounts it from the carrier thread, freeing the OS thread to do other work."
              }
            ],
            usedInProduction: "Standard tuning across Tomcat (`server.tomcat.threads.max=200`), Netty event loops, and FinTech batch processors.",
            relatedTopics: ["Virtual Threads (Java 21)", "ThreadPoolExecutor Sizing", "OS Context Switching", "Backpressure Strategies"]
          }
        },
        {
          id: "jc-scn-5",
          question: "A REST API is taking 30 seconds because it calls three downstream services sequentially. How would you optimize it?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Convert sequential blocking calls into parallel asynchronous tasks using `CompletableFuture.allOf()` with custom thread pools or Spring's non-blocking `WebClient`. Add timeouts per call, circuit breakers (Resilience4j), and redis caching for slow downstream responses, dropping total API latency from 30 seconds (sum of all calls) to the latency of the single slowest service.",
            mentalModel: "Think of preparing a 3-course breakfast: Toasting bread (5 min), brewing coffee (5 min), frying eggs (5 min). Done sequentially, it takes 15 minutes. Done concurrently by starting the toaster, coffee maker, and frying pan simultaneously, everything is ready in 5 minutes flat.",
            whatItIs: "Architecture optimization steps:\n\n1. **Parallel Execution via CompletableFuture**:\n   - Sequential latency = `T(A) + T(B) + T(C)` = 10s + 10s + 10s = 30s.\n   - Parallel latency = `max(T(A), T(B), T(C))` = ~10s.\n   - Run calls on a dedicated custom thread pool (never use common ForkJoinPool in production web services, as blocking I/O can starve the entire JVM).\n\n2. **Timeouts & Graceful Degradation**:\n   - Set strict timeouts on each call via `.orTimeout(3, TimeUnit.SECONDS)`.\n   - Use `.exceptionally()` or `.handle()` to provide fallback data if non-critical services fail (e.g., return empty product recommendations instead of failing the whole order page).\n\n3. **Non-blocking Reactive WebClient**:\n   - Replace blocking `RestTemplate` with `WebClient`. Combine calls using `Mono.zip()`: non-blocking Netty event loops handle all 3 HTTP connections without consuming thread-per-request worker threads.\n\n4. **Downstream Caching**:\n   - Cache slow, relatively static downstream data in Redis or local Caffeine cache (`@Cacheable`).\n\n5. **Distributed Tracing**:\n   - Trace parallel spans using OpenTelemetry / Micrometer Tracing to verify concurrent fan-out.",
            whyItExists: "Microservices architectures compose business responses by orchestrating multiple domain services. Calling downstream APIs sequentially multiplies network roundtrip latencies.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.stereotype.Service;\nimport java.util.concurrent.*;\n\n@Service\npublic class AggregatorService {\n    private final ExecutorService downstreamPool = Executors.newFixedThreadPool(30);\n\n    public AggregatedResponse getDashboardData(String userId) {\n        // Launch all 3 calls concurrently\n        CompletableFuture<UserProfile> profileFuture = CompletableFuture\n            .supplyAsync(() -> fetchProfile(userId), downstreamPool)\n            .orTimeout(3, TimeUnit.SECONDS)\n            .exceptionally(ex -> UserProfile.defaultProfile()); // Fallback\n\n        CompletableFuture<OrderHistory> ordersFuture = CompletableFuture\n            .supplyAsync(() -> fetchOrders(userId), downstreamPool)\n            .orTimeout(3, TimeUnit.SECONDS);\n\n        CompletableFuture<RewardPoints> rewardsFuture = CompletableFuture\n            .supplyAsync(() -> fetchRewards(userId), downstreamPool)\n            .orTimeout(2, TimeUnit.SECONDS)\n            .exceptionally(ex -> RewardPoints.zero()); // Graceful degradation\n\n        // Wait for all to complete in parallel\n        CompletableFuture.allOf(profileFuture, ordersFuture, rewardsFuture).join();\n\n        return new AggregatedResponse(\n            profileFuture.join(),\n            ordersFuture.join(),\n            rewardsFuture.join()\n        );\n    }\n}",
              explanation: "Uses CompletableFuture.supplyAsync with a dedicated thread pool, strict timeouts, and fallback handling to execute 3 calls concurrently."
            },
            tradeoffs: "Parallel execution increases concurrent connection pressure on downstream services and requires handling partial failures gracefully.",
            followUpQuestions: [
              {
                question: "Why should you never use `ForkJoinPool.commonPool()` for asynchronous HTTP calls?",
                answer: "The common pool is shared JVM-wide by parallel Streams, CompletableFutures, and other tasks. Its size defaults to `CPU cores - 1`. If blocking HTTP calls occupy common pool threads, all parallel streams and other async operations across the entire application will freeze due to thread starvation."
              },
              {
                question: "How does `Mono.zip()` in WebClient differ from `CompletableFuture.allOf()`?",
                answer: "CompletableFuture uses a dedicated worker thread per task that blocks during network I/O. `Mono.zip()` uses reactive, event-driven I/O (epoll/kqueue via Netty) where a single event loop thread handles hundreds of concurrent network sockets without blocking any OS threads."
              }
            ],
            usedInProduction: "Standard API Gateway and BFF (Backend-For-Frontend) aggregation pattern used by Netflix Falcor/GraphQL, Amazon product detail pages, and Uber rider app endpoints.",
            relatedTopics: ["CompletableFuture", "WebClient vs RestTemplate", "ForkJoinPool Starvation", "Resilience4j TimeLimiter"]
          }
        }
      ]
    }
  ]
};

