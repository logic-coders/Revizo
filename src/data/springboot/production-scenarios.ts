import { Category } from "@/types";

export const springBootScenariosCategory: Category = {
  id: "sb-scenarios",
  title: "Real-World Spring Boot Scenarios",
  icon: "🔥",
  subTopics: [
    {
      id: "production-troubleshooting",
      title: "Production Troubleshooting Scenarios",
      questions: [
        {
          id: "sb-scn-1",
          question: "Your Spring Boot application startup time increased from 15 seconds to 2 minutes. How would you investigate?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Do not guess — profile the exact boot timeline using Actuator **`/actuator/startup`** (`BufferingApplicationStartup`), then inspect the top 3 slowest beans. Usually the culprit is a synchronous remote API/Vault call inside `@PostConstruct` timing out, slow Flyway/`ddl-auto=validate` over DB latency, or an overly wide `@ComponentScan`.",
            mentalModel: "Think of a factory line taking 8x longer to open:\n• Don't guess which machine stalled — put a stopwatch on every station (`BufferingApplicationStartup`).\n• You immediately see Station 4 (`VaultClient` or `Hibernate` schema validation) sat stalled for 95 seconds!",
            whatItIs: "**Step-by-Step Production Investigation:**\n1. **Profile Exact Milliseconds Per Bean**:\n   - Wire `app.setApplicationStartup(new BufferingApplicationStartup(4096))` and call `GET /actuator/startup`.\n   - Sort events by `duration` to find which single bean or step consumed 100+ seconds!\n2. **Check Network / `@PostConstruct` Blocks**:\n   - Did someone add a synchronous `RestClient` call, cache warm-up, or DNS lookup inside `@PostConstruct` or `CommandLineRunner`?\n3. **Check Database / Flyway / HikariCP**:\n   - Check `spring.jpa.hibernate.ddl-auto=validate` over cross-region DB latency or Flyway locks.\n4. **Audit Conditions & Package Scans**:\n• Boot with `--debug` to see heavy auto-configs\n• Verify `@SpringBootApplication` isn't scanning `com` root packages!\n5. **Fix Cleanly**: Move heavy warm-ups to `@Async @EventListener(ApplicationReadyEvent.class)` and enable **AppCDS**.",
            whyItExists: "• A 2-minute boot causes Kubernetes readiness probes to kill pods mid-startup (`CrashLoopBackOff`) and slows autoscaling during traffic spikes.",
            flowDiagram: {
              title: "How to Pinpoint a 2-Minute Spring Boot Startup Bottleneck",
              subtitle: "Data-driven diagnostic triage instead of guessing",
              steps: [
                { step: 1, title: "Enable BufferingApplicationStartup & Query /actuator/startup", desc: "Gets millisecond timings of every single bean & phase", icon: "⏱️", highlight: true },
                { step: 2, title: "Find Top Slowest Step (Sort by Duration)", desc: "Inspect @PostConstruct, Flyway, Hibernate validate, or @ComponentScan", icon: "🔍" }
              ],
              branches: {
                condition: "Where Was the 95-Second Stall Found?",
                options: [
                  {
                    label: "Slow Network / Cache Warm-Up Bean",
                    badgeText: "⚡ MOVE TO @Async ReadyEvent",
                    description: "Unblocks Tomcat port & K8s Readiness probe immediately",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Move to @Async ApplicationReadyEvent", desc: "App boots in <15s cleanly; warm-up runs in background", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Slow Schema / Classloading / Wide Scan",
                    badgeText: "🛠️ NARROW SCAN + AppCDS",
                    description: "Fix basePackage, timeouts & enable CDS",
                    color: "amber",
                    steps: [
                      { step: "3b", title: "Fix ComponentScan Scope, DB Index & Enable AppCDS", desc: "Cuts classloading & validation overhead by 40%+", icon: "⚙️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@SpringBootApplication\npublic class OrdersApp {\n    public static void main(String[] args) {\n        SpringApplication app = new SpringApplication(OrdersApp.class);\n        // Step 1: Capture startup step durations -> inspect via /actuator/startup\n        app.setApplicationStartup(new BufferingApplicationStartup(4096));\n        app.run(args);\n    }\n\n    // Step 2: Run heavy cache warm-ups AFTER HTTP port opens asynchronously!\n    @Async\n    @EventListener(ApplicationReadyEvent.class)\n    public void warmCachesAsync() {\n        // Runs cleanly without blocking startup\n    }\n}",
              explanation: "`BufferingApplicationStartup` records exact bean creation times with tiny overhead — inspect the JSON once in staging or via JFR (`FlightRecorderApplicationStartup`)."
            },
            tradeoffs: "• **Why NOT `lazy-initialization=true` in Prod**: Global lazy init masks startup stalls by pushing slow bean creation onto the first live customer HTTP requests — use AppCDS + async `ApplicationReadyEvent` instead!",
            followUpQuestions: [
              {
                "question": "How does FlightRecorderApplicationStartup help in Java 17+?",
                "answer": "• It writes Spring startup events straight into **Java Flight Recorder (JFR)** recordings alongside CPU, GC, and socket I/O timelines for deep profiling!"
              },
              {
                "question": "Which 3 quick flags pinpoint slow Spring Boot bean startups cleanly in logs right away?",
                "answer": "Enable **`SpringApplication.setApplicationStartup(new BufferingApplicationStartup(2048))`** + `/actuator/startup` timeline (`reveals slow @PostConstruct Hikari/Liquibase/ClassPathScanning hotspots cleanly down to millisecond beans!`)."
              }
            ],
            usedInProduction: "• Used by platform SREs when Kubernetes `startupProbe` failures spike after adding new starters or multi-region DB clusters.",
            relatedTopics: ["sb-boot-run-flow", "sb-startup-optimization-cds", "sb-kubernetes-probes"]
          }
        },
        {
          id: "sb-scn-2",
          question: "A circular dependency error appears after deployment. How would you resolve it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Fix `BeanCurrentlyInCreationException` by breaking the dependency loop `A -> B -> A`: **1. Refactor shared logic into a 3rd service `C`** (`A -> C`, `B -> C` — cleanest fix!), **2. Publish a Spring Event** (`ApplicationEventPublisher`) for side-effects instead of calling back directly, or **3. Put `@Lazy` on one constructor parameter** as an emergency hotfix.",
            mentalModel: "Think of breaking a deadlock between two departments:\n• OrderService needs PaymentService, and PaymentService suddenly called back into OrderService.\n• Fix: Either have PaymentService broadcast a `PaymentCompletedEvent`, OR move shared helper logic into a neutral 3rd service!",
            whatItIs: "**Step-by-Step Emergency -> Permanent Fix:**\n1. **Read the Boot Error Diagram**: Spring prints the exact loop (`OrderService <-> PaymentService`).\n2. **Hotfix (If P1 Prod Rollout Blocked)**: Put `@Lazy` on **one** constructor argument (`public OrderService(@Lazy PaymentService p)`). Spring injects a proxy shell and boots cleanly.\n3. **Proper Refactor (Best Practice)**:\n   - **Shared helper?** Extract into a 3rd service (`OrderPaymentCoordinator`).\n   - **Notification/callback?** Replace the back-call with `ApplicationEventPublisher.publishEvent(new PaymentDoneEvent(...))` + `@EventListener`.\n4. **Prevent Recurrence**: Add an **ArchUnit** cycle test (`slices().matching(...).should().beFreeOfCycles()`) in CI!",
            whyItExists: "• Spring Boot 2.6+ sets `allow-circular-references=false` by default to prevent half-initialized beans and tangled spaghetti architecture.",
            flowDiagram: {
              title: "Production Resolution for Circular Dependency Crash",
              subtitle: "Quick @Lazy hotfix vs permanent Event/Refactor architecture fix",
              steps: [
                { step: 1, title: "Deploy Fails with BeanCurrentlyInCreationException", desc: "Spring console prints exact cycle A -> B -> A", icon: "💥" }
              ],
              branches: {
                condition: "Need Immediate Hotfix or Clean Architecture Refactor?",
                options: [
                  {
                    label: "Permanent Clean Fix (Best)",
                    badgeText: "✓ EXTRACT SERVICE OR EVENTS",
                    description: "Zero tangled coupling; passes ArchUnit checks",
                    color: "green",
                    steps: [
                      { step: "2a", title: "Publish ApplicationEvent OR Move Shared Code to Service C", desc: "Turns cycle into clean 1-way DAG graph", icon: "🌱" }
                    ]
                  },
                  {
                    label: "Fast Emergency Patch",
                    badgeText: "⚡ ADD @Lazy ON ONE PARAM",
                    description: "1-line fix to unblock urgent deploy",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "Add @Lazy on Constructor Parameter", desc: "Spring injects CGLIB proxy shell until first method call", icon: "🩹" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// ✅ Permanent Fix: Decouple via Event instead of injecting OrderService back into PaymentService\n@Service\npublic class PaymentService {\n    private final ApplicationEventPublisher publisher;\n    public PaymentService(ApplicationEventPublisher publisher) { this.publisher = publisher; }\n\n    public void completePayment(UUID orderId) {\n        publisher.publishEvent(new PaymentCompletedEvent(orderId)); // Breaks back-edge!\n    }\n}\n\n@Service\npublic class OrderService {\n    @EventListener\n    public void handlePaymentDone(PaymentCompletedEvent evt) { /* mark paid */ }\n}",
              explanation: "Removing the constructor dependency back to `OrderService` breaks the cycle cleanly while keeping transactions/events cohesive."
            },
            tradeoffs: "• **Never turn on `allow-circular-references=true` permanently**: Even in legacy apps, fix cycles cleanly rather than disabling Boot's safety guardrail.",
            followUpQuestions: [
              {
                "question": "How can CI catch circular dependencies before they ever reach deployment?",
                "answer": "• Write a fast **`@SpringBootTest` contextLoads() test** AND add an **ArchUnit** `slices().should().beFreeOfCycles()` test in unit testing!"
              },
              {
                "question": "Should fixing circular dependencies rely globally on `spring.main.allow-circular-references=true`?",
                "answer": "Treat `allow-circular-references=true` strictly as a temporary legacy emergency band-aid—always refactor cyclic `A <-> B` services cleanly via mediating Service C or Spring Domain Events!"
              }
            ],
            usedInProduction: "• Standard remediation during feature merges when two services start cross-calling each other.",
            relatedTopics: ["sb-circular-dependencies", "sb-spring-events-applicationlistener", "sb-di-1"]
          }
        },
        {
          id: "sb-scn-3",
          question: "One API works locally but fails in production with LazyInitializationException. What could be the reason?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Almost always because **`spring.jpa.open-in-view` (OSIV) was disabled (`false`) in production config** while staying enabled (`true`) locally — OR the production call ran on an `@Async` / `CompletableFuture` background thread where no HTTP Session exists. Fix it cleanly by fetching lazy associations via **`JOIN FETCH` / `@EntityGraph`** inside `@Transactional` and converting to **DTO Records** before returning to Controllers.",
            mentalModel: "Think of checking out reference files:\n• **Local (`OSIV=true`)**: Leaves the filing room open all evening until the JSON prints.\n• **Prod (`OSIV=false`)**: Closes the filing room immediately when `@Transactional` ends — so touching `order.getItems()` inside the Controller/Jackson crashes with `no Session`!",
            whatItIs: "**3 Exact Reasons Local Passes & Prod Fails:**\n1. **OSIV Config Difference (Most Common)**: `application-prod.yml` properly sets `spring.jpa.open-in-view=false`, exposing lazy reads happening inside the `@RestController` / Jackson!\n2. **`@Async` / `CompletableFuture` Boundary**: Prod async execution moves onto a background thread outside the HTTP OSIV filter.\n3. **Data Difference**:\n  - Locally the user had 0 child items (or was empty)\n  - In prod Jackson touched a populated `@OneToMany` proxy!\n\n**Clean Fix Checklist:**\n• Set **`spring.jpa.open-in-view=false`** locally too so bugs appear on your laptop immediately!\n• Fetch required children explicitly inside the Service with **`JOIN FETCH`** or **`@EntityGraph`**.\n• Map entities -> **DTO Records** inside `@Transactional`.",
            whyItExists: "• Disabling OSIV in production is intentional (to protect HikariCP connection pools) — Controllers should never trigger hidden SQL queries!",
            flowDiagram: {
              title: "Why Local Passes While Production Throws LazyInitializationException",
              subtitle: "Always set `open-in-view=false` in local dev & return DTO Records from Services",
              steps: [
                { step: 1, title: "Service @Transactional Loads Order (Lazy Items Unloaded)", desc: "Service finishes -> Hibernate Session closes cleanly", icon: "📦" }
              ],
              branches: {
                condition: "What Happens Next When Controller Serializes Response?",
                options: [
                  {
                    label: "Local Dev (OSIV=true Left On)",
                    badgeText: "⚠️ HIDDEN BAD QUERY",
                    description: "Holds DB connection idle + runs surprise SQL in Controller",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "OSIV Keeps Session Open -> Works Locally!", desc: "Hides missing JOIN FETCH & starves prod HikariCP pool!", icon: "🙈" }
                    ]
                  },
                  {
                    label: "Prod (OSIV=false, No DTO)",
                    badgeText: "❌ LAZY INIT EXCEPTION",
                    description: "Fix: Turn OSIV=false locally + use JOIN FETCH -> DTO!",
                    color: "red",
                    steps: [
                      { step: "2b", title: "Jackson Touches Lazy Proxy -> Crash!", desc: "Fix: JOIN FETCH / @EntityGraph + map to Record DTO in Service", icon: "🛠️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// 1. Match Prod locally in application.yml!\n// spring.jpa.open-in-view=false\n\n// 2. Repository loads association cleanly inside 1 SQL JOIN:\npublic interface OrderRepository extends JpaRepository<Order, Long> {\n    @EntityGraph(attributePaths = {\"items\"})\n    Optional<Order> findWithItemsById(Long id);\n}\n\n// 3. Service maps to DTO Record inside @Transactional (ZERO proxies leave the service!)\n@Transactional(readOnly = true)\npublic OrderDto getOrder(Long id) {\n    return orderRepo.findWithItemsById(id).map(OrderDto::from).orElseThrow();\n}",
              explanation: "Putting `spring.jpa.open-in-view=false` in base `application.yml` (not only `prod`) catches lazy-loading bugs in local dev tests before they ever deploy!"
            },
            tradeoffs: "• **Never fix this by setting `open-in-view=true` in prod** or adding `FetchType.EAGER` on entity classes — both destroy database connection pools and scalability.",
            followUpQuestions: [
              {
                "question": "How do you detect LazyInitializationException bugs automatically in tests?",
                "answer": "• Set `spring.jpa.open-in-view=false` globally in `application.yml` and run `@SpringBootTest` / `MockMvc` end-to-end JSON serialization tests."
              },
              {
                "question": "Why can `@Async` background tasks fail silently with `LazyInitializationException` even when OSIV is left enabled on controllers?",
                "answer": "OSIV attaches a Hibernate Session strictly to the incoming HTTP controller thread—spawning an `@Async` thread leaves Hibernate's Session completely unattached (`always pass lean Record DTOs into @Async, never detached Hibernate Entities!`)."
              }
            ],
            usedInProduction: "• Standard hardening rule in Spring Boot microservices: `open-in-view=false` across all environments + immutable Record DTOs.",
            relatedTopics: ["sb-lazy-initialization-exception", "sb-n-plus-1-problem", "sb-jpa-projections"]
          }
        },
        {
          id: "sb-scn-4",
          question: "A transaction partially updates data even though you expected a rollback. Why might this happen?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The 4 classic culprits for partial DB commits are: **1.** A **Checked Exception** was thrown (`rollbackFor = Exception.class` wasn't set — Spring only rolls back `RuntimeException` by default!), **2.** **Self-invocation** (`this.saveStep2()` inside the same class bypassed the `@Transactional` proxy), **3.** An exception was **swallowed in a `try-catch`** without re-throwing, or **4.** The inner method used `Propagation.REQUIRES_NEW` and committed independently.",
            mentalModel: "Think of a bank transfer:\n• If Step 1 debits Account A and Step 2 fails with a checked `InsufficientBalanceException` without `rollbackFor`, Spring assumes it's a normal return and **commits the partial debit** — money disappears!",
            whatItIs: "**5-Point Debug Checklist:**\n1. **Check Exception Type**: Checked `Exception`? Add `@Transactional(rollbackFor = Exception.class)`!\n2. **Check for `this.` Self-Invocation**: Calling `@Transactional methodB()` from inside the same class skips the Spring CGLIB proxy! Move to another bean or use `TransactionTemplate`.\n3. **Check `try { ... } catch (Exception e)`**: Did someone log and swallow an error instead of re-throwing (or calling `setRollbackOnly()`)?\n4. **Check Method Visibility & DB Engine**: `@Transactional` on `private`/`final` methods is ignored (and legacy MySQL `MyISAM` doesn't support transactions — ensure `InnoDB`!).\n5. **Check Propagation**: Did an inner bean use `REQUIRES_NEW` or run on an `@Async` child thread (separate thread = no shared transaction!)?",
            whyItExists: "• Spring proxy transactions work invisibly — silent misconfigurations fail open (commit partial rows) unless developers understand all 5 rules.",
            flowDiagram: {
              title: "Diagnosing Unexpected Partial DB Commits",
              subtitle: "Checking the 4 places @Transactional rollback silently fails",
              steps: [
                { step: 1, title: "Step 1 SQL Update Ran -> Step 2 Failed -> Partial Data Saved!", desc: "Audit transaction logs & method boundaries", icon: "🚨" }
              ],
              branches: {
                condition: "Which Boundary Check Reveals the Root Cause?",
                options: [
                  {
                    label: "Proxy Bypassed (Self-Call / private / @Async)",
                    badgeText: "🔌 NO TX OPENED (AUTO-COMMIT!)",
                    description: "Fix: Extract bean / TransactionTemplate / public method",
                    color: "red",
                    steps: [
                      { step: "2a", title: "Step 1 Ran Outside Transaction (Auto-Commit=True)", desc: "Fix: Move to collaborator bean or TransactionTemplate", icon: "🛠️" }
                    ]
                  },
                  {
                    label: "Rollback Rule Skipped (Checked Ex / Swallowed)",
                    badgeText: "⚠️ TX COMMITTED ANYWAY",
                    description: "Fix: rollbackFor=Exception.class + re-throw",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "Spring Didn't Trigger Rollback on Exception", desc: "Fix: Add rollbackFor = Exception.class & don't swallow catch", icon: "✅" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class BillingService {\n\n    // ✅ Safe: handles checked exceptions AND re-throws cleanly inside catch\n    @Transactional(rollbackFor = Exception.class)\n    public void billOrder(Order order) throws BillingException {\n        accountRepo.debit(order.getUserId(), order.getAmount()); // Step 1\n\n        if (!inventoryClient.hasStock(order)) {\n            // Checked exception triggers full rollback ONLY because rollbackFor = Exception.class!\n            throw new BillingException(\"Out of stock\");\n        }\n    }\n}",
              explanation: "Also check for `@Async` inside `@Transactional` — transactions are bound to a single `ThreadLocal`, so work spawned on another thread commits/fails completely separately!"
            },
            tradeoffs: "• **External HTTP Calls inside `@Transactional`**: Calling Stripe inside `@Transactional` risks rolling back DB rows *after* Stripe already charged the card — use **Saga** or **Outbox Pattern** instead of tying HTTP APIs to DB commits.",
            followUpQuestions: [
              {
                "question": "Does a DB rollback undo a REST call or Kafka message sent inside @Transactional?",
                "answer": "• **No!** Databases cannot roll back an HTTP charge or `kafkaTemplate.send()` already transmitted over the network — use the **Transactional Outbox Pattern** or Saga compensating actions."
              },
              {
                "question": "Name the #1 silent partial commit cause when calling another `@Transactional` method in the SAME Spring class.",
                "answer": "**Self-Invocation (`this.saveAudit()`)**: bypassing the CGLIB AOP proxy ignores `@Transactional(propagation = REQUIRES_NEW)` completely—lumping inner work back into caller transaction or running totally non-transactional!"
              }
            ],
            usedInProduction: "• Financial engineering teams enforce rollback integration tests with Testcontainers for every money-moving `@Transactional` method.",
            relatedTopics: ["sb-transactional-1", "sb-transactional-self-invocation", "sb-transaction-propagation"]
          }
        },
        {
          id: "sb-scn-5",
          question: "Your application suddenly starts throwing OutOfMemoryError. How would you debug it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "First read the exact OOM sub-type (`Java heap space` vs `Metaspace` vs `Unable to create new native thread`). Always ensure pods boot with **`-XX:+HeapDumpOnOutOfMemoryError`** (plus `-XX:MaxRAMPercentage=75.0`), open the captured `.hprof` file in **Eclipse MAT**, inspect the **Dominator Tree / Leak Suspects**, and check top culprits: unpaged `findAll()`, static maps without TTL, or leaked `ThreadLocal` / connections.",
            mentalModel: "Think of inspecting a flooded cargo ship:\n• First check *which* room flooded (**Heap** vs **Metaspace** vs **Native Threads**).\n• Open the black-box photo captured right before sinking (**`heap.hprof`**) in Eclipse MAT — the **Dominator Tree** highlights the single giant collection holding 90% of RAM!",
            whatItIs: "**5-Step Production OOM Protocol:**\n1. **Check Exact Error Message**:\n   - `Java heap space`: Data objects filled `-Xmx`.\n   - `GC overhead limit exceeded`: >98% CPU in GC recovering <2% RAM.\n   - `Metaspace`: Dynamic proxy/classloader leak (often CGLIB / dynamic class generation on reload).\n   - `Unable to create new native thread`: Unbounded thread spawning (`Executors.newCachedThreadPool()`).\n2. **Capture Heap Dump**: Add `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof` (or hit `/actuator/heapdump` safely on internal port).\n3. **Analyze in Eclipse MAT**: Open **Leak Suspects Report** -> **Histogram** (`byte[]`, `String`, `HashMap$Node`) -> **Path to GC Roots**.\n4. **Inspect Top Spring Boot Culprits**:\n   - Calling `repo.findAll()` on a 5M-row table or reading multi-GB files into memory (`byte[]`).\n   - Unbounded in-memory caches (`ConcurrentHashMap` with no eviction -> swap to **Caffeine** `maximumSize` + TTL!).\n   - Uncleaned **`ThreadLocal`** (e.g., forgetting `MDC.clear()` or custom context cleanup on pooled Tomcat threads).\n5. **Patch & Verify Under Load**: Fix pagination/streaming (`Slice` / `Stream`) or cache caps cleanly.",
            whyItExists: "• Garbage collection cannot free objects still referenced by GC roots (static fields, ThreadLocals, open sessions) — pinpointing the exact retaining reference prevents blind heap bumping.",
            flowDiagram: {
              title: "Systematic OutOfMemoryError Debugging Protocol",
              subtitle: "From exact OOM variant -> Eclipse MAT Dominator Tree -> Root Cause Fix",
              steps: [
                { step: 1, title: "Identify OOM Variant in Pod Logs", desc: "Java Heap Space vs Metaspace vs Native Thread vs Exit 137", icon: "🔎" },
                { step: 2, title: "Open Auto-Captured heap.hprof in Eclipse MAT", desc: "-XX:+HeapDumpOnOutOfMemoryError saved snapshot before exit", icon: "💾", highlight: true },
                { step: 3, title: "Inspect Dominator Tree & Path to GC Roots", desc: "Identifies exact field holding gigabytes alive", icon: "📊" }
              ],
              branches: {
                condition: "Which Culprit Did Eclipse MAT Reveal?",
                options: [
                  {
                    label: "Unbounded Map / Unpaged findAll()",
                    badgeText: "📦 ADD CAFFEINE CAP / PAGINATION",
                    description: "Cap cache size/TTL or switch to Slice/Streaming",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Replace HashMap with Caffeine TTL + Keyset Pagination", desc: "Memory stays flat & predictable under spike traffic", icon: "🛡️" }
                    ]
                  },
                  {
                    label: "ThreadLocal / Proxy / Off-Heap Leak",
                    badgeText: "🧹 CLEAN ThreadLocal / MaxRAM%",
                    description: "Enforce finally { remove(); } & container limits",
                    color: "amber",
                    steps: [
                      { step: "4b", title: "Add finally { clear(); } & Set MaxRAMPercentage=75%", desc: "Prevents both ThreadLocal leaks and Exit 137 OOMKills", icon: "⚙️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// ❌ BAD: Loads 2,000,000 rows into Heap RAM at once -> OOM!\nList<Order> all = orderRepo.findAll();\n\n// ✅ GOOD: Stream rows cleanly with JdbcTemplate / JPA Scrollable Stream + read-only!\n@Transactional(readOnly = true)\npublic void exportLargeReport(Writer writer) {\n    try (Stream<OrderDto> stream = orderRepo.streamAllByStatus(\"PAID\")) {\n        stream.forEach(dto -> writeCsvRow(writer, dto));\n    }\n}\n\n// JVM Kubernetes Flags: -XX:MaxRAMPercentage=75.0 -XX:+HeapDumpOnOutOfMemoryError -XX:+ExitOnOutOfMemoryError",
              explanation: "Remember `@Transactional(readOnly = true)` + try-with-resources around JPA `Stream<T>` — and in Hibernate, call `entityManager.detach()` periodically if streaming entities!"
            },
            tradeoffs: "• **Adding `-XX:+ExitOnOutOfMemoryError`**: Always include this flag in Kubernetes! A half-dead JVM after OOM shouldn't hang around failing requests — let it dump heap, exit immediately, and let Kubernetes spin up a fresh healthy pod.",
            followUpQuestions: [
              {
                "question": "Why would a pod still get OOMKilled (Exit 137) even if Java heap only used 60%?",
                "answer": "• Non-heap memory (**Metaspace + Netty Direct ByteBuffers + 500 Thread Stacks @ 1MB each**) pushed total container RSS past Kubernetes `limits.memory`!\n• Fix by keeping `-XX:MaxRAMPercentage=75.0` and capping thread pools."
              },
              {
                "question": "Why can Java Pods STILL get **`OOMKilled (Exit Code 137)`** by Kubernetes even when `-Xmx` sits safely at `2GB` inside a `3GB` container?",
                "answer": "`-Xmx` bounds **Heap ONLY**! Netty Direct ByteBuffers (`-XX:MaxDirectMemorySize`), thread stacks (`1MB x 300 threads = 300MB`), and Metaspace grow native off-heap RAM until Linux cgroup hits `3GB` -> always track Native Memory Tracking (`-XX:NativeMemoryTracking=summary`)."
              }
            ],
            usedInProduction: "• Standard SRE disaster playbook for fixing Kubernetes `OOMKilled (Exit Code 137)` pods cleanly.",
            relatedTopics: ["sb-memory-cpu-troubleshooting", "sb-jpa-pagination-sorting", "sb-caching-redis"]
          }
        }
      ]
    },
    {
      id: "api-design-security-deep-dives",
      title: "API Design & Security Deep-Dives",
      questions: [
        {
          id: "sb-scn-6",
          question: "How do you build a production-grade REST controller using best practices and global exception handling?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Keep REST controllers thin and clean: **1.** Version routes (`/api/v1/users`), **2.** Accept/return immutable **Java 17 Records** (never expose JPA entities!), **3.** Validate inputs with **`@Valid`**, **4.** Return exact **`ResponseEntity`** status codes (`201 Created + Location`, `204 No Content`), and **5.** Handle errors cleanly in one **`@RestControllerAdvice`** returning RFC 7807 `ProblemDetail`.",
            mentalModel: "Think of a bank teller:\n• Checks your form is valid (`@Valid Record`), hands real work to the back-office (`@Service`), returns stamped confirmation (`ResponseEntity`), and sends problems to customer support (`@RestControllerAdvice`) without crashing or leaking internal vault codes!",
            whatItIs: "**5 Non-Negotiable Production Rules:**\n1. **DTO Isolation**: Never leak `@Entity` tables directly (stops `LazyInitializationException`, mass assignment hacks, and accidental password-hash leaks).\n2. **Input Validation (`@Valid`)**: Check `@NotBlank`, `@Email`, `@Positive` right at the border.\n3. **Idiomatic HTTP Codes**: `200 OK`, `201 Created` (+ `Location`), `204 No Content`, `400 Bad Request`, `404 Not Found`, `409 Conflict`.\n4. **Global Error Schema**: `@RestControllerAdvice` catches domain exceptions & validation failures into clean `ProblemDetail` JSON.\n5. **OpenAPI / Swagger Docs**: Document endpoints cleanly with `springdoc-openapi`.",
            whyItExists: "• Ensures stable, self-documenting, secure APIs whose internal DB schemas can evolve without breaking mobile or frontend apps.",
            flowDiagram: {
              title: "Production REST Controller & Global Exception Flow",
              subtitle: "Clean path from validated JSON DTO request to typed response or RFC 7807 ProblemDetail",
              steps: [
                { step: 1, title: "POST /api/v1/users -> Jackson Parses CreateUserRequest Record", desc: "@Valid checks @NotBlank, @Email, @Positive before Controller runs", icon: "📥" }
              ],
              branches: {
                condition: "Is Validation & Service Logic Clean?",
                options: [
                  {
                    label: "Valid Request -> Service Succeeds",
                    badgeText: "✓ 201 CREATED + LOCATION",
                    description: "Returns typed DTO Record cleanly",
                    color: "green",
                    steps: [
                      { step: "2a", title: "ResponseEntity.created(uri).body(userResponse)", desc: "No internal JPA Entity exposed!", icon: "✅" }
                    ]
                  },
                  {
                    label: "Invalid Input / Not Found Error",
                    badgeText: "⚡ @RestControllerAdvice",
                    description: "Returns RFC 7807 ProblemDetail JSON",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "ProblemDetail (400 / 404) With Field Errors", desc: "Logs internally; hides raw stack trace from callers", icon: "🛡️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "public record CreateUserReq(@NotBlank String name, @Email @NotBlank String email) {}\npublic record UserRes(UUID id, String name, String email) {}\n\n@RestController\n@RequestMapping(\"/api/v1/users\")\npublic class UserController {\n    private final UserService userService;\n    public UserController(UserService userService) { this.userService = userService; }\n\n    @PostMapping\n    public ResponseEntity<UserRes> create(@Valid @RequestBody CreateUserReq req) {\n        UserRes created = userService.create(req);\n        URI loc = ServletUriComponentsBuilder.fromCurrentRequest().path(\"/{id}\")\n            .buildAndExpand(created.id()).toUri();\n        return ResponseEntity.created(loc).body(created);\n    }\n}\n\n@RestControllerAdvice\npublic class ApiExceptionHandler {\n    @ExceptionHandler(ResourceNotFoundException.class)\n    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {\n        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());\n    }\n}",
              explanation: "Notice clean constructor injection, Record DTOs, automatic `@Valid` verification, RESTful `201 Created + Location` header, and unified `ProblemDetail` errors."
            },
            tradeoffs: "• **DTO Mapping Cost**: Mapping Entities <-> DTOs adds a tiny mapping step (use MapStruct or simple Record `.from(...)` factory methods) — well worth the safety and decoupling.",
            followUpQuestions: [
              {
                "question": "How do you prevent Mass Assignment attacks in Spring MVC controllers?",
                "answer": "• Never bind incoming `@RequestBody` directly into a JPA `@Entity` (where an attacker could inject `\"role\": \"ADMIN\"` into JSON!) — bind strictly into explicit Request DTO Records containing only allowed input fields."
              },
              {
                "question": "Why wrap controller inputs strictly in Java **Record Request DTOs + `@Valid`** rather than accepting `@Entity` classes directly in `@RequestBody`?",
                "answer": "Exposing raw JPA `@Entity` parameters creates **Mass Assignment Vulnerabilities** (`attacker sends {\"role\": \"ADMIN\", \"balance\": 99999}` bound silently straight to Hibernate columns!) plus breaks API versioning on DB edits."
              }
            ],
            usedInProduction: "• Standard REST API blueprint across public & internal Spring Boot 3 microservices.",
            relatedTopics: ["sb-rest-1", "sb-global-exception-handling", "sb-problem-details-rfc7807"]
          }
        },
        {
          id: "sb-scn-7",
          question: "URI-based vs Header-based vs Query-param API versioning in Spring Boot — how do they compare?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**URI Path versioning** (`/api/v1/orders`) puts version right in the path — easy to test, route, and cache (best for most public REST APIs!). **Header / Accept versioning** (`X-API-Version: 2` or `Accept: application/vnd.app.v2+json`) keeps URLs pure but needs extra gateway/CDN `Vary` setup. **Query Param** (`?version=2`) is simple for testing, but pollutes filter params.",
            mentalModel: "Think of software documentation:\n• **URI Versioning (`/v1/`, `/v2/`)**: Clear V1 and V2 signs right on the street address.\n• **Header Versioning**: Same building address, but you hand a version tag at reception.",
            whatItIs: "**Choosing Cleanly:**\n• **URI Path Versioning (`/api/v1/products`)**: Top choice (Stripe, Twilio, AWS). Explicit in logs, curl, Swagger, and CDN caches.\n• **Accept / Media Type Versioning (`produces = \"application/vnd.revizo.v2+json\"`)**: Best when strict REST resource URLs matter (GitHub style).\n• **Custom Header (`headers = \"X-API-Version=2\"`)**: Clean for internal B2B microservices.\n\n**Concrete Versioning Recommendation:**\nPublic external REST teams overwhelmingly standardize on **URI Major Versioning** (`/api/v1/orders`, `/api/v2/orders`) because CDN caching, browser testing, and API Gateway routing stay crystal explicit—whereas header/media-type schemes (`Accept: application/vnd.orders.v2+json`) complicate curl debugging & browser GETs.",
            whyItExists: "• Mobile clients upgrade slowly; versioning lets you ship breaking API changes in `v2` without breaking thousands of `v1` app users.",
            comparisonTable: {
              title: "API Versioning Strategies Matrix",
              headers: ["Strategy", "Syntax", "CDN / Browser Friendly?", "Real-World Examples"],
              rows: [
                ["**URI Path** (Recommended)", "`GET /api/v1/orders`", "✅ **Yes (Best)**", "Stripe, Twilio, AWS"],
                ["**Header (`X-API-Version`)**", "`X-API-Version: 2`", "❌ Needs `Vary` header", "Internal Enterprise APIs"],
                ["**Media Type (`Accept`)**", "`Accept: application/vnd.v2+json`", "❌ Needs `Vary: Accept`", "GitHub REST API"],
                ["**Query Param**", "`GET /orders?version=2`", "⚠️ Mixes with filters", "Legacy APIs"]
              ]
            },
            flowDiagram: {
              title: "How Spring MVC Routes Versioned API Requests",
              subtitle: "Supporting v1 & v2 side by side cleanly without breaking mobile apps",
              steps: [
                { step: 1, title: "Client Calls Versioned Endpoint", desc: "Old Mobile App -> v1 | New Web App -> v2", icon: "🌐" }
              ],
              branches: {
                condition: "Which Versioning Mechanism Routes It?",
                options: [
                  {
                    label: "URI Path (/api/v1 vs /api/v2)",
                    badgeText: "✓ EXPLICIT & CACHEABLE",
                    description: "Easiest for Gateways, OpenAPI & CDNs",
                    color: "green",
                    steps: [
                      { step: "2a", title: "@GetMapping(\"/api/v1/...\") vs /v2/", desc: "Zero header complexity — 100% browser testable", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Header / Accept Negotiation",
                    badgeText: "🏷️ HEADER ROUTING",
                    description: "Same URI, routed by headers= or produces=",
                    color: "blue",
                    steps: [
                      { step: "2b", title: "@GetMapping(headers = \"X-API-Version=2\")", desc: "Remember CDN `Vary` header + Gateway rules!", icon: "⚙️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@RestController\npublic class ProductVersioningController {\n    // ✅ 1. URI Path Versioning (Most widely used!)\n    @GetMapping(\"/api/v1/products/{id}\")\n    public ProductV1 getV1(@PathVariable Long id) { return service.getV1(id); }\n\n    @GetMapping(\"/api/v2/products/{id}\")\n    public ProductV2 getV2(@PathVariable Long id) { return service.getV2(id); }\n\n    // 2. Header Versioning\n    @GetMapping(value = \"/api/products/{id}\", headers = \"X-API-Version=2\")\n    public ProductV2 getHeaderV2(@PathVariable Long id) { return service.getV2(id); }\n}",
              explanation: "Also support a clear deprecation policy (e.g., return HTTP `Deprecation: true` and `Sunset` headers on `/v1/` routes 6 months before shutdown)."
            },
            tradeoffs: "• **Avoid over-versioning**: Try keeping responses backwards-compatible first (add optional fields rather than bumping versions unnecessarily) so you don't maintain 5 dead versions.",
            followUpQuestions: [
              {
                "question": "How do you avoid duplicating all Controller/Service code between /v1/ and /v2/?",
                "answer": "• Keep core business logic in one shared `Service` using the latest internal domain model, and map cleanly into `ProductV1` vs `ProductV2` DTOs at the API adapter layer!"
              },
              {
                "question": "How do you sunset deprecated `/api/v1/` endpoints smoothly without angering mobile/partner integrators?",
                "answer": "Log client `User-Agent`/`API-Key` traffic continuously, emit standard `Deprecation: true` + `Sunset: Wed, 01 Jul 2026` RFC headers in `/v1` responses, and proactively notify straggler partner owners weeks ahead of shutoff!"
              }
            ],
            usedInProduction: "• API Gateways (Spring Cloud Gateway / Kong / Envoy) route `/v1/` and `/v2/` cleanly with metrics tracking `v1` traffic drop-off before retirement.",
            relatedTopics: ["sb-api-versioning", "sb-rest-1", "sb-spring-cloud-gateway"]
          }
        },
        {
          id: "sb-scn-8",
          question: "How does JWT token generation, signing, and validation work in Spring Boot?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A **JWT** has 3 Base64-encoded parts separated by dots (`Header.Payload.Signature`). On login, your backend verifies credentials and **signs** the claims (`sub`, `roles`, `exp`) with a secret (`HS256`) or private RSA key (`RS256`). On every API call, `OncePerRequestFilter` verifies the signature mathematically and checks `exp > now` before trusting the user.",
            mentalModel: "Think of a wax-sealed letter:\n• Anyone can read the unsealed message (`Header.Payload` are just Base64, NOT encrypted!).\n• Only the server holds the signet ring (`Secret/Private Key`) that stamps the **Signature** — if a hacker flips `\"role\":\"USER\"` to `\"ADMIN\"` by even 1 bit, the signature check instantly fails!",
            whatItIs: "**The 3 Parts & Lifecycle of a JWT:**\n1. **Header**: Signing algorithm (`HS256` symmetric or `RS256` asymmetric).\n2. **Payload (Claims)**: Identity + expiry (`sub`, `roles`, `iat`, `exp`). **Never put passwords/secrets here!**\n3. **Signature**: Cryptographic proof computed over `Header + \".\" + Payload`.\n\n**HS256 vs RS256 (Interview Favorite!):**\n**`HS256` (Symmetric):**\n• One shared secret key creates AND validates tokens. Simple for monoliths\n• Risky if shared across 30 services.\n**`RS256` (Asymmetric — Microservices Gold Standard):**\n• Auth server signs with a **Private Key**\n• All other microservices verify safely using the **Public Key (`JWKS`)**!",
            whyItExists: "• Lets distributed microservices verify user identity & roles mathematically in <1ms without querying a central session table on every API call.",
            comparisonTable: {
              title: "HS256 vs RS256 JWT Signing",
              headers: ["Algorithm", "Keys Used", "Who Can Verify?", "Best For"],
              rows: [
                ["**`HS256`**", "1 shared secret key", "Anyone holding the secret", "Single service / small backend"],
                ["**`RS256`**", "Private key (sign) + Public key (verify)", "Any service with Public Key (`JWKS`)", "**Enterprise microservices / OAuth2**"]
              ]
            },
            flowDiagram: {
              title: "JWT End-to-End Generation, Signing & Validation Flow",
              subtitle: "Login minting -> Bearer transmission -> Filter cryptographic verification",
              steps: [
                { step: 1, title: "POST /login -> AuthenticationManager Verifies Password", desc: "Checks BCrypt password hash against DB", icon: "🔑" },
                { step: 2, title: "Server Signs Header.Payload with Secret / Private Key", desc: "Sets 15m expiration (exp) + roles -> returns JWT", icon: "✍️", highlight: true },
                { step: 3, title: "Client Sends Authorization: Bearer <JWT> on Next Request", desc: "Intercepted by JwtAuthenticationFilter (OncePerRequestFilter)", icon: "🎫" }
              ],
              branches: {
                condition: "Signature Valid & Expiration > Now?",
                options: [
                  {
                    label: "Authentic & Active JWT",
                    badgeText: "✓ TRUST CLAIMS -> ALLOW",
                    description: "Populates SecurityContextHolder cleanly",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Set Authentication in SecurityContextHolder", desc: "Executes @RestController smoothly", icon: "✅" }
                    ]
                  },
                  {
                    label: "Tampered / Expired JWT",
                    badgeText: "❌ REJECT (401 UNAUTHORIZED)",
                    description: "SignatureException or ExpiredJwtException",
                    color: "red",
                    steps: [
                      { step: "4b", title: "Block Immediately -> Return 401 JSON", desc: "Protected data untouched; client calls /refresh", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class JwtTokenService {\n    // Store base64 256+ bit secret safely in Env Var / Vault!\n    private final SecretKey key = Keys.hmacShaKeyFor(secretString.getBytes(StandardCharsets.UTF_8));\n\n    // 1. GENERATE & SIGN (Login)\n    public String generateAccessToken(String username, List<String> roles) {\n        Instant now = Instant.now();\n        return Jwts.builder()\n            .subject(username)\n            .claim(\"roles\", roles)\n            .issuedAt(Date.from(now))\n            .expiration(Date.from(now.plus(15, ChronoUnit.MINUTES)))\n            .signWith(key)\n            .compact();\n    }\n\n    // 2. VERIFY & PARSE (Every Request in Filter)\n    public Claims parseAndVerify(String token) {\n        return Jwts.parser().verifyWith(key).build()\n            .parseSignedClaims(token).getPayload(); // Throws JwtException if expired or tampered!\n    }\n}",
              explanation: "Notice modern JJWT 0.12+ uses `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)` (clean non-deprecated API) and sets a short 15-minute expiration."
            },
            tradeoffs: "• **Logout / Ban Limitation**: Keep access tokens short-lived (10–15 min) + use Refresh Tokens stored in DB/Redis so compromised sessions cannot stay valid indefinitely.",
            followUpQuestions: [
              {
                "question": "Can a user read what is inside a JWT payload without knowing the secret key?",
                "answer": "• **Yes!** Header and Payload are merely Base64Url-encoded (not encrypted!).\n• Anyone can decode a JWT at `jwt.io` — **NEVER store passwords, SSNs, or secrets inside a JWT payload**!"
              },
              {
                "question": "How do you revoke a compromised stateless JWT token immediately (`logout / banned user`) before its 15-minute expiry?",
                "answer": "Either store compromised `jti` token IDs briefly inside a fast **`15m`-TTL Redis Blacklist** (`checked only on sensitive endpoints / logout`), OR rotate user's `token_version` integer inside Redis Session Cache cleanly!"
              }
            ],
            usedInProduction: "• Standard stateless auth mechanism paired with Spring Security 6 `OncePerRequestFilter` or OAuth2 Resource Server (`RS256` + JWKS).",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-oauth2-resource-server", "sb-session-management-stateless"]
          }
        }
      ]
    }
  ]
};
