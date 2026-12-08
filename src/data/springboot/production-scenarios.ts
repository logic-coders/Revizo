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
            quickAnswer: "Profile the startup timeline with `BufferingApplicationStartup` and `/actuator/startup` to see exact milliseconds per bean. Most 2-minute boots stem from a slow network call in `@PostConstruct`, database schema validation over latency, or an overly broad `@ComponentScan`.",
            mentalModel: "Imagine a factory assembly line suddenly taking 8 times longer to open each morning. Instead of guessing which machine jammed, you put a stopwatch on every station (`BufferingApplicationStartup`) and immediately spot Station 4 (`VaultClient` or schema validation) sitting stalled for 95 seconds.",
            whatItIs: "**Step-by-Step Startup Investigation:**\n1. **Measure Every Bean's Boot Time**: Enable `BufferingApplicationStartup` in `main()` and query `GET /actuator/startup` (or record with `FlightRecorderApplicationStartup`), then sort events by `duration`.\n2. **Trace the Slowest Bean**: Suppose `OrdersApp` shows `VaultSecretsLoader` took 95,000 ms—that points directly to a blocking HTTP call, DNS timeout, or cache warm-up inside `@PostConstruct` or `CommandLineRunner`.\n3. **Inspect Database & Migrations**: Check whether `spring.jpa.hibernate.ddl-auto=validate` or Flyway/Liquibase is waiting on cross-region network latency or an unindexed lock.\n4. **Audit Package Scans & Auto-Config**: Run with `--debug` to see loaded auto-configurations, and verify `@SpringBootApplication` is not placed at a broad root package like `com` scanning thousands of unrelated classes.\n5. **Move Heavy Work Off the Critical Path**: Shift cache warm-ups into `@Async @EventListener(ApplicationReadyEvent.class)` and enable **AppCDS** (Class Data Sharing) to cut classloading time.",
            whyItExists: "When a service takes two minutes to boot, Kubernetes startup and readiness probes often kill the pod before it becomes healthy, causing a `CrashLoopBackOff` loop. Slow startups also delay autoscaling during traffic spikes, leaving live requests hitting overloaded instances.",
            internalWorking: "1. Spring Boot wraps bean creation, condition evaluation, and context refresh phases in `StartupStep` events emitted to an `ApplicationStartup` recorder.\n2. With `BufferingApplicationStartup(4096)`, those start/end timestamps are buffered in memory and exposed as JSON at `/actuator/startup`.\n3. Sorting the JSON timeline by `duration` reveals whether time went to classpath scanning (`ClassPathBeanDefinitionScanner`), database driver initialization (`HikariPool`), or blocking code inside `@PostConstruct`.",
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
              explanation: "`BufferingApplicationStartup` records exact bean creation times with low overhead during staging or incident profiling; for continuous low-overhead tracing in production, swap to `FlightRecorderApplicationStartup`."
            },
            tradeoffs: "• **Targeted Profiling vs Blind Lazy Init**: Profiling with `BufferingApplicationStartup` pinpoints the exact bottleneck so you fix the root cause.\n• **Avoid `spring.main.lazy-initialization=true` in Prod**: Global lazy init only masks startup stalls by pushing slow bean creation onto the first live customer HTTP requests.",
            followUpQuestions: [
              {
                "question": "How does FlightRecorderApplicationStartup help in Java 17+?",
                "answer": "It writes Spring startup step events directly into Java Flight Recorder (JFR) recordings alongside CPU, garbage collection, and socket I/O timelines, making it easy to spot network or disk stalls with minimal overhead."
              },
              {
                "question": "Which quick setup pinpoints slow Spring Boot bean startups in logs or metrics right away?",
                "answer": "Attach `new BufferingApplicationStartup(2048)` on `SpringApplication` and inspect `/actuator/startup`, which breaks down bean instantiation, `@PostConstruct`, HikariCP, and Flyway durations down to individual milliseconds."
              }
            ],
            usedInProduction: "Platform SRE teams use `/actuator/startup` and JFR startup profiling whenever Kubernetes `startupProbe` failures spike after adding new starters or migrating databases.",
            importantTakeaways: [
              "Never guess startup bottlenecks—measure bean-by-bean durations with `/actuator/startup` or JFR.",
              "Move non-essential cache warm-ups out of `@PostConstruct` into `@Async @EventListener(ApplicationReadyEvent.class)`.",
              "Keep `spring.main.lazy-initialization=false` in production so latency never hits the first customer request."
            ],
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
            quickAnswer: "Break the `A -> B -> A` loop that triggers `BeanCurrentlyInCreationException`. The cleanest permanent fix is extracting shared logic into a third service `C` or publishing a Spring event (`ApplicationEventPublisher`); adding `@Lazy` on one constructor parameter works as a quick hotfix.",
            mentalModel: "Imagine two departments stuck waiting on each other to open: `OrderService` needs `PaymentService` ready first, while `PaymentService` suddenly asks for `OrderService` too. You break the standoff either by having `PaymentService` broadcast a `PaymentCompletedEvent` or by moving shared helpers into a neutral third service.",
            whatItIs: "**Step-by-Step Emergency to Permanent Fix:**\n1. **Read the Startup Cycle Report**: Spring Boot prints the exact dependency loop (for example, `OrderService -> PaymentService -> OrderService`) when failing with `BeanCurrentlyInCreationException`.\n2. **Emergency Hotfix (Unblock a P1 Release)**: Add `@Lazy` to one constructor parameter (`public OrderService(@Lazy PaymentService paymentService)`). Spring injects a proxy shell so both beans boot, deferring real lookup until the first method call.\n3. **Permanent Architectural Refactor**:\n   • If both services share helper logic, extract it into a third bean (`OrderPaymentCoordinator`) so both depend one-way on `C`.\n   • If `PaymentService` only needs to notify `OrderService` after a state change, publish a domain event via `ApplicationEventPublisher` and handle it with `@EventListener`.\n4. **Prevent Future Cycles in CI**: Add an ArchUnit test (`slices().matching(\"com.app.service.(*)\").should().beFreeOfCycles()`) so cycles fail the build before merge.",
            whyItExists: "Circular dependencies create a chicken-and-egg problem where neither bean can finish constructing before the other is ready, leaving fragile or half-initialized objects in memory. Spring Boot 2.6+ disables circular references by default so tangled service graphs fail fast at startup.",
            internalWorking: "1. During context startup, Spring's `DefaultSingletonBeanRegistry` adds each bean name to a `singletonsCurrentlyInCreation` set before resolving its constructor arguments.\n2. When `OrderService` asks for `PaymentService`, and `PaymentService`'s constructor asks back for `OrderService`, Spring finds `OrderService` already in `singletonsCurrentlyInCreation` and throws `BeanCurrentlyInCreationException`.\n3. Placing `@Lazy` on one constructor parameter tells Spring to inject a lightweight CGLIB proxy instead of waiting for the real bean instance, breaking the construction loop.",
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
              explanation: "Removing the constructor dependency back to `OrderService` turns the cycle into a clean one-way graph while keeping event handling decoupled."
            },
            tradeoffs: "• **Events / Service Extraction vs `@Lazy`**: Refactoring to events or a third service fixes the design permanently and keeps unit tests simple.\n• **Avoid `spring.main.allow-circular-references=true`**: Leaving that flag enabled disables Spring Boot's safety guardrail and lets constructor/setter cycles accumulate silently.",
            followUpQuestions: [
              {
                "question": "How can CI catch circular dependencies before they ever reach deployment?",
                "answer": "Include a `@SpringBootTest` context-loading test alongside an ArchUnit cycle check (`slices().should().beFreeOfCycles()`) in your unit test suite so any new cycle fails the pull request."
              },
              {
                "question": "Should fixing circular dependencies rely globally on `spring.main.allow-circular-references=true`?",
                "answer": "No—treat `allow-circular-references=true` strictly as a temporary band-aid for legacy migrations, and always refactor `A <-> B` cycles using a mediating service or Spring domain events."
              }
            ],
            usedInProduction: "Engineering teams use Spring domain events (`@TransactionalEventListener`) and ArchUnit checks during feature merges when two domain services start cross-calling each other.",
            importantTakeaways: [
              "Never leave `spring.main.allow-circular-references=true` enabled as a permanent fix.",
              "Use `@Lazy` on a single constructor parameter for urgent hotfixes, then refactor to a shared Service C or `ApplicationEventPublisher`.",
              "Enforce cycle-free packages automatically in CI with ArchUnit."
            ],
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
            quickAnswer: "Production usually disables Open Session in View (`spring.jpa.open-in-view=false`), closing the Hibernate Session as soon as the service finishes—or the code moved onto an `@Async` thread with no session. Fix it by loading associations with `JOIN FETCH` or `@EntityGraph` and returning DTOs.",
            mentalModel: "Think of checking out files from an archive room: local dev (`OSIV=true`) leaves the archive room open all evening until JSON finishes printing, whereas production (`OSIV=false`) locks the room the instant `@Transactional` returns—so touching `order.getItems()` inside the controller crashes with `no Session`.",
            whatItIs: "**3 Exact Reasons Local Passes While Production Fails:**\n1. **OSIV Differs Between Environments (Most Common)**: Production sets `spring.jpa.open-in-view=false`, while local defaults to `true`. In production, once `OrderService.getOrder()` returns an `Order` entity, the Hibernate Session closes—so when Jackson serializes `order.getItems()` in the controller, Hibernate throws `LazyInitializationException`.\n2. **`@Async` or `CompletableFuture` Thread Hop**: Background threads do not inherit the HTTP request's Open Session in View filter, so passing a managed entity with lazy proxies into `@Async` fails even if OSIV is enabled.\n3. **Data Differences**: Local test orders may have empty child collections (`[]`) or only run single-record paths that never triggered the lazy proxy.\n\n**How to Fix It Permanently:**\n1. Set `spring.jpa.open-in-view=false` in your base `application.yml` so lazy-loading bugs fail immediately on your laptop.\n2. Fetch required children explicitly inside `@Transactional` using `JOIN FETCH` or `@EntityGraph`.\n3. Convert entities to immutable **Java Record DTOs** inside the service so no Hibernate proxy ever leaves the service boundary.",
            whyItExists: "Disabling Open Session in View in production protects HikariCP connection pools from being held hostage while controllers serialize large JSON responses or call external APIs. Enforcing explicit service-layer fetching prevents hidden N+1 queries and unpredictable database stalls.",
            internalWorking: "1. When `open-in-view=true`, Spring registers `OpenEntityManagerInViewInterceptor`, which opens a Hibernate `Session` at the start of the HTTP request and keeps the underlying JDBC connection bound until view rendering/JSON serialization finishes.\n2. When `open-in-view=false`, the `Session` lifecycle matches `@Transactional` boundaries strictly: it opens when the service proxy starts and closes on commit/exit.\n3. Any `@OneToMany` field is wrapped in a Hibernate `PersistentBag` proxy; accessing it after the `Session` closes finds no active database connection and throws `LazyInitializationException`.",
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
              explanation: "Putting `spring.jpa.open-in-view=false` in base `application.yml`—not only in `application-prod.yml`—catches lazy-loading bugs in local integration tests before deployment."
            },
            tradeoffs: "• **DTO Mapping + `open-in-view=false` vs Turning OSIV Back On**: Returning DTOs keeps database connections fast and short-lived.\n• **Avoid `FetchType.EAGER` or `open-in-view=true` in Prod**: Both hide accidental N+1 queries and exhaust HikariCP pools under traffic spikes.",
            followUpQuestions: [
              {
                "question": "How do you detect LazyInitializationException bugs automatically in tests?",
                "answer": "Set `spring.jpa.open-in-view=false` globally in `application.yml` and run `@SpringBootTest` or `MockMvc` tests that exercise full controller JSON serialization."
              },
              {
                "question": "Why can `@Async` background tasks fail with `LazyInitializationException` even when OSIV is enabled on controllers?",
                "answer": "OSIV binds the Hibernate Session to the incoming HTTP thread via `ThreadLocal`. When work moves to an `@Async` worker thread, no Session is attached—always pass plain Record DTOs or IDs into `@Async` methods instead of JPA entities."
              }
            ],
            usedInProduction: "Spring Boot microservice teams enforce `spring.jpa.open-in-view=false` across all environments and prohibit returning `@Entity` classes from controllers.",
            importantTakeaways: [
              "Always set `spring.jpa.open-in-view=false` in base `application.yml` so dev matches production.",
              "Fetch required associations inside `@Transactional` using `JOIN FETCH` or `@EntityGraph`.",
              "Map entities to immutable Record DTOs inside the service layer so no lazy proxy ever reaches Jackson or `@Async`."
            ],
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
            quickAnswer: "Partial commits usually happen when a checked `Exception` is thrown without `rollbackFor = Exception.class`, because Spring only rolls back unchecked `RuntimeException`s by default. Other common culprits are same-class self-invocation (`this.method()`), swallowed `try-catch` blocks, or `Propagation.REQUIRES_NEW`.",
            mentalModel: "Imagine a bank transfer where Step 1 debits Account A and Step 2 throws a checked `BillingException`. Without `rollbackFor = Exception.class`, Spring assumes a checked exception is a normal business return and commits the half-finished debit anyway.",
            whatItIs: "**5-Point Debug Checklist for Partial Commits:**\n1. **Checked Exception Without `rollbackFor`**: By default, `@Transactional` rolls back only on `RuntimeException` and `Error`. If Step 2 throws a checked exception (such as `IOException` or custom `BillingException`), Step 1 commits unless you add `@Transactional(rollbackFor = Exception.class)`.\n2. **Self-Invocation (`this.saveStep2()`)**: Calling a `@Transactional` method from inside the same class jumps straight across `this`, bypassing Spring's CGLIB proxy so no transaction starts (each repository call auto-commits immediately).\n3. **Swallowed `try-catch` Block**: Catching and logging an exception without re-throwing (or calling `setRollbackOnly()`) tells Spring's proxy the method succeeded normally.\n4. **Non-Public Method or Non-Transactional Engine**: `@Transactional` on `private` or `final` methods is silently ignored by proxies; legacy MySQL `MyISAM` tables also ignore transactions (verify `InnoDB`).\n5. **Nested `REQUIRES_NEW` or `@Async` Thread Split**: An inner method marked `Propagation.REQUIRES_NEW` commits its own independent transaction, and `@Async` child work runs on a separate thread outside the caller's `ThreadLocal` transaction.",
            whyItExists: "Database transactions exist to guarantee all-or-nothing atomicity across multi-step writes. Because Spring manages transactions invisibly through runtime proxies, subtle configuration mistakes can fail open and leave corrupted partial records in production.",
            internalWorking: "1. When an external bean invokes a `@Transactional` method, Spring's `TransactionInterceptor` opens a JDBC connection with `autoCommit = false` and binds it to the current `ThreadLocal`.\n2. If the method exits by throwing an exception, `RuleBasedTransactionAttribute.rollbackOn(Throwable)` checks whether the exception matches `RuntimeException`, `Error`, or any type listed in `rollbackFor`.\n3. If it matches, the interceptor calls `rollback()`; otherwise—including when a checked exception is thrown or caught inside the method—it calls `commit()`.",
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
              explanation: "Adding `rollbackFor = Exception.class` ensures checked business exceptions roll back Step 1; also watch for `@Async` inside `@Transactional`, because transactions are bound to a single `ThreadLocal`."
            },
            tradeoffs: "• **DB Rollbacks vs External Side Effects**: A database rollback never undoes an HTTP call or Kafka message sent mid-transaction.\n• **Saga / Outbox Rule**: Never wrap Stripe API calls or `kafkaTemplate.send()` inside `@Transactional` expecting rollback—use the Transactional Outbox or Saga pattern instead.",
            followUpQuestions: [
              {
                "question": "Does a DB rollback undo a REST call or Kafka message sent inside @Transactional?",
                "answer": "No—databases cannot roll back network calls that already left the JVM. For reliable messaging or payments alongside DB writes, use the Transactional Outbox pattern or Saga compensating actions."
              },
              {
                "question": "Name the #1 silent partial commit cause when calling another `@Transactional` method in the SAME Spring class.",
                "answer": "Self-invocation (`this.saveAudit()`) bypasses the CGLIB AOP proxy completely, so `@Transactional(propagation = REQUIRES_NEW)` is ignored—either merging into the caller's transaction or running with auto-commit."
              }
            ],
            usedInProduction: "Financial and billing teams enforce rollback integration tests with Testcontainers on every money-moving `@Transactional` method.",
            importantTakeaways: [
              "Always specify `@Transactional(rollbackFor = Exception.class)` when checked exceptions can occur.",
              "Watch for `this.` self-invocation, `private` methods, and swallowed `try-catch` blocks.",
              "Never rely on DB rollback to undo HTTP calls or Kafka events—use the Outbox or Saga pattern."
            ],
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
            quickAnswer: "First identify the exact OOM type (`Java heap space`, `Metaspace`, or `Unable to create new native thread`). Capture a heap dump automatically with `-XX:+HeapDumpOnOutOfMemoryError`, open it in Eclipse MAT, and inspect the Dominator Tree to find what is retaining memory.",
            mentalModel: "Imagine inspecting a flooded cargo ship: first check which compartment flooded (`Heap`, `Metaspace`, or `Native Threads`), then open the black-box snapshot captured right before failure (`heap.hprof`) in Eclipse MAT—its Dominator Tree immediately highlights the single collection holding 90% of RAM.",
            whatItIs: "**5-Step Production OOM Investigation Protocol:**\n1. **Read the Exact Error Variant**:\n   • `Java heap space`: Application objects filled `-Xmx`.\n   • `GC overhead limit exceeded`: Over 98% of CPU time was spent in garbage collection recovering under 2% of heap.\n   • `Metaspace`: Dynamic classloading or CGLIB proxy generation leaked class metadata.\n   • `Unable to create new native thread`: Unbounded thread creation (such as `Executors.newCachedThreadPool()`) hit OS thread limits.\n2. **Capture the Heap Dump**: Boot containers with `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof` (or trigger `/actuator/heapdump` on an internal-only port before a crash).\n3. **Inspect in Eclipse MAT**: Open the **Leak Suspects Report**, check the **Histogram** for oversized `byte[]`, `String`, or `HashMap$Node` counts, and trace **Path to GC Roots** to see which static field or bean holds them.\n4. **Check Top Spring Boot Culprits**:\n   • Unpaged `repo.findAll()` loading millions of rows or buffering huge export files as `byte[]`.\n   • Unbounded static `Map`/`ConcurrentHashMap` caches without eviction (replace with **Caffeine** `maximumSize` + TTL).\n   • Uncleaned `ThreadLocal` values (such as forgetting `MDC.clear()`) on reused Tomcat worker threads.\n5. **Patch & Verify Under Load**: Switch bulk exports to `Slice<T>` or `Stream<T>`, cap caches, and verify steady heap usage under a load test.",
            whyItExists: "Blindly increasing `-Xmx` only delays the crash when objects remain anchored to a garbage-collection root. Finding the exact retaining reference eliminates recurring `OutOfMemoryError` crashes and Kubernetes `Exit 137` pod kills.",
            internalWorking: "1. The JVM Garbage Collector reclaims objects only when they are unreachable from **GC Roots** (active thread stacks, static fields, loaded classes, and `ThreadLocal` maps).\n2. Before throwing `OutOfMemoryError`, `-XX:+HeapDumpOnOutOfMemoryError` writes a binary `.hprof` snapshot of the live object graph.\n3. In containers, total memory equals Heap (`-Xmx`) plus off-heap areas (Metaspace, Netty direct buffers, and ~1 MB per thread stack)—if off-heap grows unchecked, Linux cgroups kill the pod with `Exit Code 137` even when heap looks healthy.",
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
              explanation: "Combine `@Transactional(readOnly = true)` with try-with-resources around JPA `Stream<T>`, and call `entityManager.detach()` periodically if streaming full entities rather than DTOs."
            },
            tradeoffs: "• **Fail-Fast Containers (`-XX:+ExitOnOutOfMemoryError`)**: Always set this flag in Kubernetes so an OOM-damaged JVM dumps its heap and exits immediately, letting Kubernetes replace it with a healthy pod.\n• **Memory Headroom**: Keep `-XX:MaxRAMPercentage=75.0` (never 95%) so Metaspace, thread stacks, and Netty direct buffers have room inside container limits.",
            followUpQuestions: [
              {
                "question": "Why would a pod still get OOMKilled (Exit 137) even if Java heap only used 60%?",
                "answer": "Non-heap memory—Metaspace, Netty direct `ByteBuffer`s, and hundreds of thread stacks (~1 MB each)—can push total container RSS past Kubernetes `limits.memory`. Keep `-XX:MaxRAMPercentage=75.0` and cap thread pools."
              },
              {
                "question": "Why can Java Pods still get `OOMKilled (Exit Code 137)` by Kubernetes even when `-Xmx` sits safely at `2GB` inside a `3GB` container?",
                "answer": "`-Xmx` limits only the Java Heap. Off-heap regions like Netty Direct Memory (`-XX:MaxDirectMemorySize`), native thread stacks (300 threads × ~1 MB = 300 MB), and Metaspace grow until the Linux cgroup hits 3 GB—track them with `-XX:NativeMemoryTracking=summary`."
              }
            ],
            usedInProduction: "Platform SRE teams standardize `-XX:+HeapDumpOnOutOfMemoryError`, `-XX:+ExitOnOutOfMemoryError`, and `-XX:MaxRAMPercentage=75.0` across Kubernetes Java workloads to diagnose leaks and recover automatically from `Exit 137` kills.",
            importantTakeaways: [
              "Always boot containers with `-XX:+HeapDumpOnOutOfMemoryError`, `-XX:+ExitOnOutOfMemoryError`, and `-XX:MaxRAMPercentage=75.0`.",
              "Analyze `.hprof` dumps in Eclipse MAT using the Dominator Tree and Path to GC Roots.",
              "Watch for unpaged `findAll()`, unbounded maps, uncleaned `ThreadLocal`s, and off-heap Netty/Metaspace growth."
            ],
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
            quickAnswer: "Keep controllers thin: accept and return immutable Java Record DTOs instead of JPA entities, validate inputs with `@Valid`, return explicit `ResponseEntity` status codes (`201`, `204`), and centralize error formatting in `@RestControllerAdvice` using `ProblemDetail`.",
            mentalModel: "Think of a bank teller at the front counter: the teller checks that your form is valid (`@Valid Record`), hands the real transaction to the back office (`@Service`), returns a stamped receipt (`ResponseEntity`), and routes any issues to customer support (`@RestControllerAdvice`) without exposing internal vault codes.",
            whatItIs: "**5 Production Rules for REST Controllers:**\n1. **Isolate with DTO Records**: Never accept or return JPA `@Entity` objects directly (for example, `CreateUserReq` in and `UserRes` out). This prevents mass-assignment attacks, `LazyInitializationException`, and accidental password-hash leaks.\n2. **Validate at the Boundary**: Put `@NotBlank`, `@Email`, and `@Positive` on Record fields and add `@Valid` on `@RequestBody` so invalid requests fail immediately with `400 Bad Request`.\n3. **Return Accurate HTTP Codes**: Use `200 OK` for reads, `201 Created` with a `Location` header for creates, `204 No Content` for deletes, and `404`/`409` for missing or conflicting resources.\n4. **Centralize Errors with `@RestControllerAdvice`**: Catch domain exceptions (`ResourceNotFoundException`) and validation failures in one handler returning RFC 7807 `ProblemDetail` JSON, plus a catch-all `Exception.class` handler that logs stack traces server-side.\n5. **Document Contracts**: Generate live OpenAPI/Swagger specs automatically with `springdoc-openapi`.",
            whyItExists: "Exposing raw database entities couples your public API contract to internal schema changes and creates security vulnerabilities like mass assignment. Without centralized exception handling, controllers fill with repetitive `try-catch` blocks and risk leaking raw stack traces or SQL table names.",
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
              explanation: "This pattern combines constructor injection, immutable Record DTOs, `@Valid` input checks, a `201 Created` response with `Location`, and centralized `ProblemDetail` error handling."
            },
            tradeoffs: "• **DTO Mapping Boilerplate vs Safety**: Mapping between entities and DTOs adds a thin translation step (via MapStruct or static `.from(...)` factories), but it completely protects your API contract and prevents entity leaks.\n• **Filter Gap Reminder**: Exceptions thrown inside Servlet/Security filters happen before `DispatcherServlet` and require `AuthenticationEntryPoint` or forwarding to `HandlerExceptionResolver`.",
            followUpQuestions: [
              {
                "question": "How do you prevent Mass Assignment attacks in Spring MVC controllers?",
                "answer": "Never bind `@RequestBody` directly into a JPA `@Entity`, where a client could inject extra fields like `\"role\": \"ADMIN\"` into JSON. Bind strictly into explicit Request DTO Records containing only allowed input fields."
              },
              {
                "question": "Why wrap controller inputs in Java Record Request DTOs with `@Valid` rather than accepting `@Entity` classes directly?",
                "answer": "Accepting raw `@Entity` parameters creates mass-assignment vulnerabilities (extra JSON fields map straight to database columns), triggers `LazyInitializationException`, and breaks API versioning whenever database tables evolve."
              }
            ],
            usedInProduction: "Public and internal Spring Boot 3 microservices standardize on thin controllers, Record DTOs, OpenAPI generation, and `@RestControllerAdvice` returning `ProblemDetail`.",
            importantTakeaways: [
              "Never expose JPA `@Entity` objects in `@RequestBody` or controller return types.",
              "Always pair `@Valid` on Record DTOs with a single `@RestControllerAdvice` returning `ProblemDetail`.",
              "Use accurate HTTP statuses (`201 + Location`, `204`, `404`, `409`) and never return `200 OK` with an error body."
            ],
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
            quickAnswer: "URI path versioning (`/api/v1/orders`) embeds the version in the URL, making routing, browser testing, and CDN caching straightforward. Header or `Accept` media-type versioning keeps URLs clean but requires extra `Vary` header rules at gateways and caches.",
            mentalModel: "Think of two ways to run an updated office: URI versioning (`/v1/`, `/v2/`) puts separate V1 and V2 signs right on the street address, while header versioning keeps one street address and asks visitors to hand a version badge to reception.",
            whatItIs: "**How the 3 Strategies Compare in Practice:**\n1. **URI Path Versioning (`/api/v1/products`)**: The industry default used by Stripe, Twilio, and AWS. Every request URL in logs, curl commands, OpenAPI specs, and CDN caches is self-explanatory.\n2. **Media-Type / `Accept` Versioning (`produces = \"application/vnd.revizo.v2+json\"`)**: Keeps resource URLs constant (used by GitHub), but requires clients to set custom `Accept` headers and forces CDNs to cache by `Vary: Accept`.\n3. **Custom Header or Query Param (`X-API-Version: 2` / `?version=2`)**: Custom headers work well for internal B2B gateways; query parameters are easy to test quickly in browsers but mix version metadata with filter parameters.\n\n**Recommended Production Workflow:**\n• Keep backward-compatible changes (like adding optional JSON fields) inside `/v1/` as long as possible.\n• Only bump to `/v2/` on breaking changes, keep shared business logic in one service, and return RFC `Deprecation` and `Sunset` headers on `/v1/` before retirement.",
            whyItExists: "Mobile clients and partner integrations cannot upgrade simultaneously whenever an API payload changes. Versioning lets teams ship breaking schema updates in `/v2/` without breaking thousands of active `/v1/` callers.",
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
              explanation: "Return `Deprecation: true` and `Sunset` HTTP headers on `/v1/` endpoints months before shutdown so integrators get automated warning."
            },
            tradeoffs: "• **URI Path vs Header Purity**: URI versioning is effortless for gateways, CDNs, and curl debugging; header versioning preserves pure REST URLs at the cost of `Vary` cache complexity.\n• **Avoid Over-Versioning**: Prefer additive, backward-compatible JSON changes so you are not maintaining five parallel API versions.",
            followUpQuestions: [
              {
                "question": "How do you avoid duplicating all Controller/Service code between /v1/ and /v2/?",
                "answer": "Keep core business logic inside one shared `Service` working on the latest internal domain model, and map into `ProductV1` versus `ProductV2` DTOs only at the controller adapter layer."
              },
              {
                "question": "How do you sunset deprecated `/api/v1/` endpoints smoothly without surprising mobile or partner integrators?",
                "answer": "Track caller `User-Agent` or API-key metrics on `/v1/`, emit standard `Deprecation: true` and `Sunset` RFC headers in responses, and notify remaining high-volume callers weeks ahead of shutoff."
              }
            ],
            usedInProduction: "API gateways such as Spring Cloud Gateway, Kong, and Envoy route `/v1/` and `/v2/` separately while metrics dashboards track `v1` traffic decay before sunset.",
            importantTakeaways: [
              "Default to URI major versioning (`/api/v1/...`) for public REST APIs because it is explicit, cacheable, and easy to debug.",
              "Avoid duplicating business logic—share one service and map to `V1` / `V2` DTOs at the API boundary.",
              "Prefer backward-compatible additive fields before bumping to a new major version."
            ],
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
            quickAnswer: "A JWT has three Base64Url parts (`Header.Payload.Signature`) signed with a shared secret (`HS256`) or private RSA key (`RS256`). On login the server signs claims (`sub`, `roles`, `exp`); on each API request a filter verifies the signature and expiry before authenticating the caller.",
            mentalModel: "Think of a wax-sealed postcard: anyone can read the message (`Header` and `Payload` are only Base64-encoded, not encrypted), but only the server holds the signet ring (`Secret` or `Private Key`) that stamps the `Signature`—so changing even one character in `\"role\":\"USER\"` immediately breaks verification.",
            whatItIs: "**The 3 JWT Parts & Verification Steps:**\n1. **Header**: Specifies token type (`JWT`) and signing algorithm (`HS256` symmetric or `RS256` asymmetric).\n2. **Payload (Claims)**: Carries user identity and metadata such as `sub` (subject/user ID), `roles`, `iat` (issued at), and `exp` (expiration). Never place passwords or secrets here.\n3. **Signature**: Cryptographic hash computed over `base64Url(Header) + \".\" + base64Url(Payload)` using the signing key.\n\n**Choosing `HS256` vs `RS256`:**\n• **`HS256` (Symmetric)**: One shared secret both signs and verifies tokens—simple for a single service, risky to distribute across dozens of microservices.\n• **`RS256` (Asymmetric)**: The Auth server signs with a Private Key, and downstream microservices verify safely using the Public Key fetched from a `JWKS` endpoint.",
            whyItExists: "Stateful session cookies require every microservice to query a central database or Redis session store on every API request. Signed JWTs let distributed services verify identity, roles, and expiration locally in under a millisecond without a network hop.",
            internalWorking: "1. During login (`POST /login`), `AuthenticationManager` validates credentials and `JwtTokenService` builds claims with a short `exp` (10–15 minutes) and signs the compact `Header.Payload.Signature` string.\n2. On subsequent calls with `Authorization: Bearer <token>`, a Spring Security `OncePerRequestFilter` extracts the token, recomputes/verifies the signature via `SecretKey` or `PublicKey`, and checks `exp > now`.\n3. If valid, the filter creates a `UsernamePasswordAuthenticationToken` (or `JwtAuthenticationToken` in Spring OAuth2 Resource Server) and stores it in `SecurityContextHolder` for the duration of the request.",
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
              explanation: "JJWT 0.12+ uses `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)` and pairs short 15-minute access tokens with refresh tokens for safety."
            },
            tradeoffs: "• **Stateless Verification vs Instant Revocation**: JWTs avoid session lookups on every request, **but** cannot be invalidated early without extra state.\n• **Mitigation**: Keep access tokens short-lived (10–15 minutes) and pair them with revocable Refresh Tokens stored in Redis or a database.",
            followUpQuestions: [
              {
                "question": "Can a user read what is inside a JWT payload without knowing the secret key?",
                "answer": "Yes—both the Header and Payload are only Base64Url-encoded, not encrypted. Anyone can decode them with a standard Base64 decoder, so never store passwords, SSNs, or secrets inside JWT claims."
              },
              {
                "question": "How do you revoke a compromised stateless JWT token immediately (`logout` or banned user) before its 15-minute expiry?",
                "answer": "Store revoked `jti` token IDs in a short-TTL Redis blocklist matching the 15-minute expiry window, or track a per-user `tokenVersion` integer in Redis so bumping it invalidates older tokens immediately."
              }
            ],
            usedInProduction: "Stateless Spring Security 6 APIs pair short-lived JWTs with `OncePerRequestFilter` or Spring OAuth2 Resource Server using `RS256` and public `JWKS` endpoints.",
            importantTakeaways: [
              "JWT payloads are Base64Url-encoded (readable by anyone), not encrypted—never put secrets in claims.",
              "Prefer `RS256` (private sign, public JWKS verify) across microservices so downstream services never hold signing keys.",
              "Keep access tokens short-lived (10–15 min) and use refresh tokens or a Redis `jti` blocklist for revocation."
            ],
            relatedTopics: ["sb-jwt-authentication-flow", "sb-oauth2-resource-server", "sb-session-management-stateless"]
          }
        }
      ]
    }
  ]
};
