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
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Investigate by profiling application startup using Spring Boot Actuator's `/actuator/startup` (with `BufferingApplicationStartup`), analyzing JVM flamegraphs with async-profiler, enabling `--debug` to audit conditional evaluations, inspecting database connection pool handshakes, and checking for synchronous remote HTTP calls or blocking initialization in `@PostConstruct` or `CommandLineRunner` beans.",
            mentalModel: "Think of an assembly line where workers usually start in 15 seconds. If it suddenly takes 2 minutes, don't guess: install a stopwatch on every station (ApplicationStartup). You'll instantly see Station 4 (a remote credential fetch in a bean constructor) is waiting 90 seconds for a network timeout.",
            whatItIs: "A systematic 5-step production investigation protocol:\n\n1. **Capture Startup Timeline via Actuator**:\n   - In Spring Boot 2.4+ / 3.x, configure `SpringApplication.setApplicationStartup(new BufferingApplicationStartup(2048))`.\n   - Hit `/actuator/startup` to download a JSON breakdown of every bean's initialization time in milliseconds. Sort by duration to identify the top 3 slowest beans.\n\n2. **Common Culprit 1: Blocking Remote Calls during Bean Creation**:\n   - Code executing inside `@PostConstruct`, constructor injection, or `InitializingBean.afterPropertiesSet()` that makes synchronous HTTP/gRPC calls to downstream services (e.g., fetching configs, warming remote caches, or hitting Vault) while under network throttling or DNS timeouts.\n\n3. **Common Culprit 2: Database Migration & Schema Validation**:\n   - Flyway or Liquibase running unindexed migrations against multi-million row tables at startup.\n   - `spring.jpa.hibernate.ddl-auto=validate` inspecting 500+ entities across high-latency cross-region RDS connections.\n\n4. **Common Culprit 3: Component Scanning & Excessive Auto-Configurations**:\n   - `@ComponentScan` with an overly broad base package scanning third-party JARs.\n   - Too many conditional evaluations. Run with `--debug` and inspect the `Positive matches` and `Negative matches` in the ConditionEvaluationReport.\n\n5. **Remediation & Fixes**:\n   - Make bean initialization lazy where appropriate: `spring.main.lazy-initialization=true` for local dev/testing.\n   - Move long-running startup logic to `@EventListener(ApplicationReadyEvent.class)` executing asynchronously on a background thread after the HTTP port opens.\n   - Tune HikariCP connection timeout and optimize schema validation.",
            whyItExists: "Slow startup degrades deployment velocity, slows down Kubernetes auto-scaling (HPA), causes container readiness probe timeouts (`Readiness probe failed: HTTP probe failed with statuscode: 503`), and leads to rolling deployment restarts.",
            codeDemo: {
              language: "java",
              code: "import org.springframework.boot.SpringApplication;\nimport org.springframework.boot.autoconfigure.SpringBootApplication;\nimport org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup;\nimport org.springframework.boot.context.event.ApplicationReadyEvent;\nimport org.springframework.context.event.EventListener;\nimport org.springframework.scheduling.annotation.Async;\n\n@SpringBootApplication\npublic class StartupOptimizationApp {\n\n    public static void main(String[] args) {\n        SpringApplication app = new SpringApplication(StartupOptimizationApp.class);\n        // 1. Enable Startup Flight Recorder / Actuator Profiling\n        app.setApplicationStartup(new BufferingApplicationStartup(4096));\n        app.run(args);\n    }\n\n    // 2. Best Practice: Non-blocking asynchronous post-startup warm-up\n    @Async\n    @EventListener(ApplicationReadyEvent.class)\n    public void warmCachesAsync() {\n        // Executes AFTER web server is live and serving traffic\n        System.out.println(\"Warming cache in background without blocking startup!\");\n    }\n}",
              explanation: "BufferingApplicationStartup captures precise startup step timings exposed via /actuator/startup. Heavy tasks run asynchronously in ApplicationReadyEvent."
            },
            tradeoffs: "Lazy initialization (`spring.main.lazy-initialization=true`) reduces startup time from minutes to seconds, but shifts bean creation latency to the first incoming HTTP request and can mask configuration errors until runtime. Use lazy init for local dev, but keep eager init in production.",
            followUpQuestions: [
              {
                question: "How can Java 17+ Application Class Data Sharing (AppCDS) reduce startup time?",
                answer: "AppCDS dumps the JVM's loaded classes into a shared archive file (.jsa) during build. On container boot, the JVM memory-maps the archive directly, bypassing class parsing and bytecode verification, shaving 30-50% off cold startup times."
              },
              {
                question: "What is the difference between CommandLineRunner and ApplicationReadyEvent?",
                answer: "CommandLineRunner runs before the embedded web server finishes initialization and begins accepting traffic. ApplicationReadyEvent fires only after the web server is completely started and ready to service HTTP traffic."
              }
            ],
            usedInProduction: "Used during Kubernetes deployment tuning at scale where pod readiness probes were terminating pods whose startup exceeded 60-second timeouts.",
            relatedTopics: ["sb-actuator-metrics-observability", "sb-auto-1", "Kubernetes Readiness Probes"]
          }
        },
        {
          id: "sb-scn-2",
          question: "A circular dependency error appears after deployment. How would you resolve it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Circular dependencies occur when Bean A requires Bean B in its constructor, and Bean B requires Bean A (or via a cycle A -> B -> C -> A). Spring Boot 2.6+ disables circular references by default (`BeanCurrentlyInCreationException`). Resolve it by architectural refactoring (extracting shared logic into a third service), using Spring Application Events for decoupled communication, or as a temporary patch, using `@Lazy` injection.",
            mentalModel: "Think of two carpenters who refuse to start work: Carpenter A says 'I cannot build the table until Carpenter B hands me the varnish.' Carpenter B says 'I cannot mix the varnish until Carpenter A gives me the table.' Neither can begin. The solution is either hiring a third worker (extract helper class) or leaving a note in a mailbox (event publishing).",
            whatItIs: "Resolution strategy in 4 steps:\n\n1. **Understand Spring Boot 3 / 2.6+ Behavior**:\n   - In earlier versions, setter injection masked cycles through Spring's 3-level singleton cache (`singletonFactories`).\n   - In Spring Boot 2.6+, `spring.main.allow-circular-references` is set to `false` by default to prevent hidden tight coupling.\n\n2. **Identify the Cycle from the Stacktrace**:\n   - Spring prints the exact cyclic dependency graph:\n     `The dependencies of some of the beans in the application context form a cycle:`\n     `┌─────┐`\n     `|  orderService (field private PaymentService)`\n     `↑     ↓`\n     `|  paymentService (field private OrderService)`\n     `└─────┘`\n\n3. **Primary Resolution: Architectural Refactoring (Best Practice)**:\n   - Extract the shared responsibility into a new intermediary bean (`OrderPaymentCoordinator` or `PaymentNotificationHelper`).\n   - Adhere to the Single Responsibility Principle: neither service should know about the other's internal lifecycle.\n\n4. **Secondary Resolution: Event-Driven Decoupling**:\n   - Instead of `PaymentService` directly calling `orderService.markAsPaid()`, `PaymentService` publishes an `ApplicationEventPublisher.publishEvent(new PaymentCompletedEvent(orderId))`.\n   - `OrderService` listens via `@EventListener` or `@TransactionalEventListener`.\n\n5. **Temporary Workaround: `@Lazy` Injection**:\n   - Annotating one constructor parameter with `@Lazy` instructs Spring to inject a CGLIB proxy instead of the real bean, deferring resolution until the first method call.",
            whyItExists: "Circular dependencies represent high coupling, violate modularity, complicate unit testing (you cannot mock one without the other), and cause unpredictable initialization order bugs.",
            codeDemo: {
              language: "java",
              code: "// ANTI-PATTERN: Circular Constructor Injection\n// OrderService -> PaymentService -> OrderService (Fails at startup!)\n\n// REFACTORED SOLUTION: Spring Application Events\n@Service\npublic class PaymentService {\n    private final ApplicationEventPublisher eventPublisher;\n\n    public PaymentService(ApplicationEventPublisher eventPublisher) {\n        this.eventPublisher = eventPublisher; // No OrderService dependency!\n    }\n\n    public void completePayment(UUID orderId) {\n        // Process payment...\n        eventPublisher.publishEvent(new PaymentSuccessEvent(orderId));\n    }\n}\n\n@Service\npublic class OrderService {\n    @EventListener\n    public void onPaymentSuccess(PaymentSuccessEvent event) {\n        // Updates order status asynchronously or within transaction\n        System.out.println(\"Order marked as paid: \" + event.orderId());\n    }\n}",
              explanation: "De-couples OrderService and PaymentService by publishing domain events, cleanly eliminating circular references."
            },
            tradeoffs: "Refactoring to events or third services is architecturally clean but requires code changes. `@Lazy` is a 1-line fix, but masks underlying design debt and can fail at runtime if not tested thoroughly.",
            followUpQuestions: [
              {
                question: "Why does setter injection allow circular dependencies while constructor injection does not?",
                answer: "With constructor injection, Spring cannot instantiate the bean object without resolving its parameters first (chicken-and-egg). With setter injection, Spring can create empty uninitialized bean instances (via default constructors), put them into the early singleton cache, and populate dependencies afterwards."
              },
              {
                question: "Can setting spring.main.allow-circular-references=true be used in production?",
                answer: "It is strongly discouraged in production. It is a technical debt flag meant only for legacy migrations. In modern Spring Boot 3+, circular dependencies indicate broken domain boundaries."
              }
            ],
            usedInProduction: "Standard refactoring pattern during monolithic decompositions into domain-driven microservices.",
            relatedTopics: ["sb-circular-dependencies", "Spring Application Events", "Dependency Injection Patterns"]
          }
        },
        {
          id: "sb-scn-3",
          question: "One API works locally but fails in production with LazyInitializationException. What could be the reason?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "The reason is that locally `spring.jpa.open-in-view` (OSIV) was enabled (the default in Spring Boot), keeping the Hibernate Session open throughout the web request, whereas production had OSIV disabled (`spring.jpa.open-in-view=false`) or ran across asynchronous/reactive boundaries where the Hibernate Session was closed before Jackson serialized lazily-loaded entity collections.",
            mentalModel: "Imagine a restaurant where the kitchen (database transaction) sends an unbaked pizza dough to the waiter (controller). Locally, the oven is kept on at your table so the waiter can bake it when you ask for a slice (OSIV keeps session open). In production, the oven is turned off when leaving the kitchen. When you touch the raw dough, you get an error (LazyInitializationException).",
            whatItIs: "Complete breakdown of root causes and production solutions:\n\n1. **Root Cause Analysis**:\n   - An entity has a `@OneToMany(fetch = FetchType.LAZY)` association.\n   - The repository method queries the entity inside a `@Transactional` service method. When the method exits, the database transaction commits and the Hibernate `Session` closes.\n   - In the Controller or Jackson serializer, code touches `order.getItems().size()`. Because the session is closed, the Hibernate proxy throws:\n     `LazyInitializationException: could not initialize proxy [OrderItem] - no Session`.\n\n2. **Why it worked locally but failed in prod**:\n   - **Difference 1 (OSIV configuration)**: Local dev had default `spring.jpa.open-in-view=true`. Production turned it off for performance/scalability.\n   - **Difference 2 (Asynchronous execution)**: In production, the controller returns a `CompletableFuture` or `@Async` method, which executes on a separate thread outside the original HTTP request filter holding the OSIV session.\n\n3. **Why Open Session in View (OSIV) is an Anti-Pattern in Production**:\n   - OSIV holds a database connection from the HikariCP pool open until the HTTP response is fully written back over the network to the client.\n   - A slow mobile client or large JSON payload holds the physical database connection hostage, starving the connection pool and causing database connection timeouts.\n\n4. **Production Best-Practice Fixes**:\n   - **Fix 1 (JOIN FETCH)**: In JPQL, write `SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id`. Loads both in a single query.\n   - **Fix 2 (EntityGraph)**: Use `@EntityGraph(attributePaths = {\"items\"})` on the repository method.\n   - **Fix 3 (DTO Projection)**: Map directly into immutable Java 17 Records in the repository using constructor expressions.",
            whyItExists: "Hibernate uses lazy proxies (`ByteBuddy`) to avoid loading entire database tables into RAM when fetching a single entity. The proxy needs an active database connection to initialize.",
            codeDemo: {
              language: "java",
              code: "public interface OrderRepository extends JpaRepository<Order, Long> {\n\n    // 1. Production Fix: JOIN FETCH loads associations eagerly in 1 query\n    @Query(\"SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id\")\n    Optional<Order> findByIdWithItems(@Param(\"id\") Long id);\n\n    // 2. Alternative: Dynamic EntityGraph\n    @EntityGraph(attributePaths = {\"items\", \"customer\"})\n    Optional<Order> findWithGraphById(Long id);\n\n    // 3. Best Practice: Map directly to DTO (Zero proxy, zero LazyInit risk!)\n    @Query(\"\"\"\n        SELECT new com.revizo.dto.OrderSummaryDTO(o.id, o.orderDate, count(i))\n        FROM Order o LEFT JOIN o.items i\n        WHERE o.id = :id GROUP BY o.id, o.orderDate\n    \"\"\")\n    Optional<OrderSummaryDTO> findSummaryById(@Param(\"id\") Long id);\n}",
              explanation: "JOIN FETCH or EntityGraph loads lazily-loaded associations within the transactional boundary, preventing LazyInitializationException."
            },
            tradeoffs: "JOIN FETCH solves LazyInitializationException cleanly but beware of fetching multiple `@OneToMany` collections simultaneously (MultipleBagFetchException / Cartesian product explosion). Use DTO projections for complex reporting.",
            followUpQuestions: [
              {
                question: "What is the N+1 select problem in Hibernate?",
                answer: "The N+1 problem occurs when fetching N entities with a lazy association triggers 1 initial query for the parent records plus N individual queries for each child collection (1 + N queries). Solve it using JOIN FETCH or batch fetching (`@BatchSize(size = 50)`)."
              },
              {
                question: "Why should JPA entities never be returned directly from @RestController endpoints?",
                answer: "Because Jackson will attempt to serialize all getters, triggering lazy loading queries outside transactions (LazyInitializationException), causing infinite recursion on bidirectional relationships (@OneToMany <-> @ManyToOne), and leaking internal database schema to public clients."
              }
            ],
            usedInProduction: "Standard requirement in high-throughput payment systems where `spring.jpa.open-in-view=false` is enforced across all microservices.",
            relatedTopics: ["sb-lazy-osiv", "Hibernate Proxies", "HikariCP Pool Sizing", "N+1 Problem"]
          }
        },
        {
          id: "sb-scn-4",
          question: "A transaction partially updates data even though you expected a rollback. Why might this happen?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "The most common reasons are: 1. A checked exception was thrown (Spring `@Transactional` only rolls back on unchecked `RuntimeException` and `Error` by default), 2. Self-invocation (calling a `@Transactional` method from within the same class, bypassing the Spring CGLIB proxy), 3. Catching the exception in a `try-catch` block without re-throwing, or 4. Using an unsupported transaction propagation like `REQUIRES_NEW` on inner methods.",
            mentalModel: "Think of an escrow agent: if a transaction fails, the agent cancels everything. But if you call your own inner office (self-invocation), you bypass the front-desk escrow agent entirely. Or if an error occurs but your coworker hides the report in a drawer (swallowed in try-catch), the escrow agent assumes everything succeeded and commits the deal.",
            whatItIs: "The 4 primary causes of missed transaction rollbacks:\n\n1. **Checked Exceptions vs Unchecked Exceptions**:\n   - By default, Spring's `TransactionAspectSupport` evaluates `rollbackOn(Throwable ex)`:\n     `return (ex instanceof RuntimeException || ex instanceof Error);`\n   - If your code throws a checked exception (e.g., `IOException`, `SQLException`, custom `Exception`), Spring COMMITS the transaction!\n   - Fix: Always specify `@Transactional(rollbackFor = Exception.class)`.\n\n2. **Self-Invocation (Bypassing AOP Proxy)**:\n   - Spring `@Transactional` is implemented via dynamic CGLIB proxies.\n   - If `methodA()` (non-transactional) calls `this.methodB()` (annotated with `@Transactional`) in the same class, the call is a plain Java pointer invocation (`this.`) that never goes through the proxy. The transaction interceptor never runs!\n   - Fix: Move `methodB()` to a separate service bean, inject `ApplicationContext`, or use programmatic transactions via `TransactionTemplate`.\n\n3. **Swallowed Exceptions in `try-catch`**:\n   - If your code catches an exception and merely logs it (`log.error(...)`) without re-throwing or setting `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`, Spring sees a normal method return and commits all previous database statements.\n\n4. **Propagation Pitfalls (`REQUIRES_NEW`)**:\n   - If Method A calls Method B marked with `Propagation.REQUIRES_NEW`, Method B commits in an independent physical transaction immediately upon completion. If Method A subsequently fails, Method B's changes REMAIN COMMITTED.",
            whyItExists: "Spring's declarative transaction management relies on AOP proxies and convention-based rollback rules established in the original EJB specification.",
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderProcessingService {\n    private final OrderRepository orderRepo;\n    private final InventoryRepository inventoryRepo;\n\n    // FIX 1: Explicitly specify rollbackFor = Exception.class\n    @Transactional(rollbackFor = Exception.class)\n    public void processOrder(Order order) throws BusinessException {\n        orderRepo.save(order); // Step 1: saved\n\n        try {\n            inventoryRepo.deductStock(order.getProductId(), order.getQuantity());\n        } catch (InsufficientStockException e) {\n            // ANTI-PATTERN: Swallowing exception causes Step 1 to commit!\n            // FIX: Must either rethrow or manually set rollbackOnly:\n            TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();\n            throw e; // Or rethrow custom RuntimeException\n        }\n    }\n\n    // ANTI-PATTERN: Self-invocation bug\n    public void entryPoint() {\n        this.processOrder(new Order()); // Proxy BYPASSED! No transaction created!\n    }\n}",
              explanation: "Demonstrates rollbackFor configuration, handling checked exceptions, and avoiding self-invocation proxy bypass."
            },
            tradeoffs: "Using rollbackFor = Exception.class ensures rollbacks for all checked exceptions, but ensure your code doesn't catch and swallow exceptions. TransactionTemplate avoids proxy issues entirely but adds programmatic ceremony.",
            followUpQuestions: [
              {
                question: "What does UnexpectedRollbackException mean?",
                answer: "It occurs when an inner method participating in the outer transaction marks the transaction as rollback-only (setRollbackOnly()), but the outer method catches the exception and attempts to commit anyway. The transaction manager intercepts the commit attempt and throws UnexpectedRollbackException to maintain consistency."
              },
              {
                question: "Can private methods be annotated with @Transactional?",
                answer: "No. Spring AOP proxies subclass the target bean and override public methods. Private methods cannot be overridden by CGLIB proxies, so @Transactional on private methods is silently ignored."
              }
            ],
            usedInProduction: "Crucial audit pattern for financial ledgers, inventory checkouts, and multi-step data pipelines in banking microservices.",
            relatedTopics: ["sb-transactional-propagation", "Spring AOP Proxies", "TransactionTemplate", "ACID Properties"]
          }
        },
        {
          id: "sb-scn-5",
          question: "Your application suddenly starts throwing OutOfMemoryError. How would you debug it?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Systematically debug OOM by identifying the specific error type (Java heap space vs Metaspace vs GC overhead limit vs unable to create new native thread), analyzing an automatically captured heap dump (`-XX:+HeapDumpOnOutOfMemoryError`) using Eclipse MAT or VisualVM to inspect the dominator tree for memory leaks, inspecting thread dumps via jstack, and auditing unclosed resources, static caches, or unbounded query pagination.",
            mentalModel: "Think of a ship taking on water: first check which compartment is flooding (heap vs metaspace vs native threads). Then look at the photographic evidence taken at the moment of sinking (heap dump .hprof). The dominator tree immediately points out the single giant 4-gigabyte shipping container that broke loose.",
            whatItIs: "Production step-by-step OOM triage protocol:\n\n1. **Identify the Exact Variant**:\n   - `java.lang.OutOfMemoryError: Java heap space`: Object allocation exceeded `-Xmx`. Caused by memory leaks or massive queries loading whole tables.\n   - `java.lang.OutOfMemoryError: Metaspace`: Exceeded `-XX:MaxMetaspaceSize`. Caused by dynamic class generation (CGLIB, Spring AOP, ByteBuddy) or classloader leaks on repeated hot redeploys.\n   - `java.lang.OutOfMemoryError: GC overhead limit exceeded`: Over 98% of CPU spent in garbage collection recovering under 2% heap space.\n   - `java.lang.OutOfMemoryError: unable to create new native thread`: Operating system process or thread quota reached (`ulimit -u` or `/proc/sys/kernel/pid_max`).\n\n2. **Essential Production JVM Startup Flags**:\n   - Always run production JVMs with:\n     `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps/heap.hprof`.\n   - Automatically takes a snapshot at the exact moment the JVM exhausts memory, before container restart.\n\n3. **Analyze with Eclipse MAT (Memory Analyzer Tool)**:\n   - **Leak Suspects Report**: Automatically flags objects consuming >20% of memory.\n   - **Dominator Tree**: Identifies single root objects holding massive reference sub-trees.\n   - **Shortest Path to GC Roots**: Reveals what strong reference (static field, thread local, Spring singleton) prevents the garbage collector from reclaiming the memory.\n\n4. **Common Root Causes in Spring Boot Applications**:\n   - Static collections or unbounded maps acting as uncontrolled in-memory caches without TTL or eviction (e.g. `ConcurrentHashMap` without eviction).\n   - Database queries using `findAll()` returning 5,000,000 rows without pagination.\n   - Uncleaned `ThreadLocal` variables in pooled worker threads (Tomcat worker threads retain values indefinitely).\n   - Unclosed `InputStream`, `Connection`, or `ZipFile` native resources leaking off-heap buffers.",
            whyItExists: "Memory leaks in garbage-collected languages are not freed pointers, but unintentional strong references keeping unreachable business objects alive in the GC root graph.",
            codeDemo: {
              language: "bash",
              code: "# 1. JVM Startup flags to guarantee auto-dump on OOM:\njava -Xms4g -Xmx4g \\\n     -XX:+HeapDumpOnOutOfMemoryError \\\n     -XX:HeapDumpPath=/var/log/dumps/app.hprof \\\n     -XX:+ExitOnOutOfMemoryError \\\n     -jar app.jar\n\n# 2. Trigger heap dump on running process via jcmd:\njcmd <pid> GC.heap_dump /var/log/dumps/live_heap.hprof\n\n# 3. Download via Spring Boot Actuator (if enabled):\ncurl -O http://localhost:8080/actuator/heapdump",
              explanation: "JVM flags and diagnostic commands to capture full memory snapshots without restarting containers."
            },
            tradeoffs: "Heap dumps contain live production memory including passwords and PII; secure them with strict permissions. Taking a heap dump on a 32GB JVM pauses all execution threads for 10-30 seconds.",
            followUpQuestions: [
              {
                question: "What is the difference between Shallow Heap and Retained Heap?",
                answer: "Shallow Heap is the memory consumed by the object itself (primitive fields and reference pointers). Retained Heap is the total memory that would be freed if this object was garbage collected, including all objects transitively referenced exclusively by it."
              },
              {
                question: "Why does unremoved ThreadLocal in Tomcat cause memory leaks?",
                answer: "Tomcat reuses worker threads in an Executor thread pool. If a web request sets a ThreadLocal and does not call .remove() in a finally block, that thread retains the reference for its entire multi-month lifespan, preventing garbage collection of the entire UserContext or ClassLoader."
              }
            ],
            usedInProduction: "Standard disaster recovery investigation protocol for production Kubernetes pods crashing with Exit Code 137 (OOMKilled).",
            relatedTopics: ["sb-actuator-metrics-observability", "Eclipse MAT", "ThreadLocal Leaks", "HikariCP"]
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
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Build production REST controllers by adhering to 5 standards: 1. Use constructor injection with `@RestController` and versioned `@RequestMapping`, 2. Return typed `ResponseEntity<T>` with accurate HTTP status codes (201, 204, 404), 3. Separate API contracts from persistence using immutable DTO Records with Bean Validation (`@Valid`), 4. Centralize error translation using `@RestControllerAdvice` conforming to RFC 7807 ProblemDetails, and 5. Avoid business logic inside controllers.",
            mentalModel: "Think of an airport check-in desk: the agent (controller) checks your ticket and baggage weight (@Valid DTO), directs you to boarding (delegates to service), and gives you a stamped boarding pass with your flight status (ResponseEntity). If anything is wrong, customer service (@RestControllerAdvice) hands you a standardized claim slip (RFC 7807 ProblemDetails).",
            whatItIs: "Production controller architecture consists of:\n\n1. **Contract Isolation via Java 17 Records**:\n   - Never expose JPA entities in `@RequestBody` or `@ResponseBody`.\n   - Use DTOs with validation annotations (`@NotBlank`, `@Email`, `@Positive`, `@Size`).\n\n2. **Idiomatic HTTP Status Codes**:\n   - `200 OK`: Successful read or update with body.\n   - `201 Created`: Successful creation with `Location` header pointing to the new resource URI.\n   - `204 No Content`: Successful deletion or action with no response body.\n   - `400 Bad Request`: Validation failure or malformed payload.\n   - `404 Not Found`: Resource ID does not exist.\n   - `409 Conflict`: Duplicate business key or state conflict.\n\n3. **Global Exception Handling via `@RestControllerAdvice`**:\n   - Standardize error responses using Spring Boot 3's native `ProblemDetail` (RFC 7807).\n   - Catch `MethodArgumentNotValidException` to return field-level validation errors.\n   - Catch domain exceptions (e.g., `ResourceNotFoundException`) to map to clean 404s without leaking internal stack traces.",
            whyItExists: "Provides a clean, secure, self-documenting HTTP interface that shields internal domain models from API consumers and guarantees predictable JSON error schemas across all microservices.",
            codeDemo: {
              language: "java",
              code: "// 1. DTO Record with Bean Validation\npublic record CreateUserRequest(\n    @NotBlank(message = \"Name is required\") String name,\n    @Email(message = \"Valid email required\") String email\n) {}\n\npublic record UserResponse(UUID id, String name, String email) {}\n\n// 2. Production REST Controller\n@RestController\n@RequestMapping(\"/api/v1/users\")\npublic class UserController {\n    private final UserService userService;\n\n    public UserController(UserService userService) {\n        this.userService = userService;\n    }\n\n    @PostMapping\n    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {\n        UserResponse created = userService.create(request);\n        URI location = ServletUriComponentsBuilder.fromCurrentRequest()\n            .path(\"/{id}\").buildAndExpand(created.id()).toUri();\n        return ResponseEntity.created(location).body(created);\n    }\n}\n\n// 3. Centralized RFC 7807 Global Exception Handler\n@RestControllerAdvice\npublic class GlobalExceptionHandler {\n    @ExceptionHandler(ResourceNotFoundException.class)\n    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());\n        problem.setTitle(\"Resource Not Found\");\n        problem.setProperty(\"timestamp\", Instant.now());\n        return problem;\n    }\n}",
              explanation: "Uses Java 17 Records for immutable request/response DTOs, Bean Validation, ResponseEntity.created() with URI, and RFC 7807 ProblemDetail in @RestControllerAdvice."
            },
            tradeoffs: "DTO mapping adds boilerplate mapping layers (mitigated using MapStruct or Record constructors) but completely decouples your database schema from client-facing REST API contracts.",
            followUpQuestions: [
              {
                question: "What is RFC 7807 Problem Details and why does Spring Boot 3 adopt it?",
                answer: "RFC 7807 defines a standardized JSON structure for HTTP API error responses containing type, title, status, detail, and instance. Spring Boot 3 natively supports ProblemDetail to eliminate custom proprietary error schemas across enterprise microservices."
              },
              {
                question: "How do you handle pagination and sorting best practices in REST APIs?",
                answer: "Accept Spring Data Pageable (`@RequestParam(defaultValue = \"0\") int page, @RequestParam(defaultValue = \"20\") int size, Sort sort`) and return Page<T> or a custom PagedResponseDTO with metadata (totalElements, totalPages, isLast)."
              }
            ],
            usedInProduction: "Standard REST API design pattern across all enterprise Spring Boot 3 cloud applications.",
            relatedTopics: ["sb-rest-1", "RFC 7807 ProblemDetail", "Bean Validation"]
          }
        },
        {
          id: "sb-scn-7",
          question: "URI-based vs Header-based vs Query-param API versioning in Spring Boot — how do they compare?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "URI-based versioning (`/api/v1/orders`) embeds the version directly in the path; header-based versioning (`Accept: application/vnd.company.v1+json` or `X-API-Version: 1`) preserves clean URIs and enables content negotiation; query-parameter versioning (`/api/orders?version=1`) is easy to test in browsers. URI versioning is the industry standard (used by Stripe, Twitter, AWS) for its explicitness, browser navigability, and CDN cacheability.",
            mentalModel: "Think of book publishing: URI versioning is like printing 'Edition 2' on the front cover spine so anyone can immediately identify it from 10 feet away. Header versioning is asking the librarian for the 2024 revision of the same title catalogue number.",
            whatItIs: "Comparison of the 3 primary versioning strategies in Spring Boot:\n\n1. **URI Path Versioning (Recommended)**:\n   - Example: `@GetMapping(\"/api/v1/users\")` vs `@GetMapping(\"/api/v2/users\")`.\n   - **Pros**: Explicit, visible in access logs, trivial to route via API Gateways (Envoy/Zuul), cacheable by CDNs.\n   - **Cons**: Violates pure REST dogma that a URI should represent a resource rather than a representation.\n\n2. **Header-Based / Content Negotiation Versioning**:\n   - Custom Header: `@GetMapping(value = \"/api/users\", headers = \"X-API-Version=1\")`.\n   - Accept Header (Media Type): `@GetMapping(value = \"/api/users\", produces = \"application/vnd.revizo.v1+json\")`.\n   - **Pros**: URI remains clean and resource-oriented.\n   - **Cons**: Cannot be tested directly in standard browser address bars; CDN caches must configure `Vary: Accept` or `Vary: X-API-Version`.\n\n3. **Query Parameter Versioning**:\n   - Example: `@GetMapping(value = \"/api/users\", params = \"version=1\")`.\n   - **Pros**: Easy to test in browser and Postman.\n   - **Cons**: Conflates query filtering with contract changes.",
            whyItExists: "APIs evolve constantly. Versioning prevents breaking changes (renaming fields, removing endpoints, altering types) from impacting legacy mobile apps and third-party partners.",
            comparisonTable: {
              title: "REST API Versioning Strategies Matrix",
              headers: ["Dimension", "URI Path Versioning", "Header / Media-Type Versioning", "Query Parameter Versioning"],
              rows: [
                ["Example Syntax", "`GET /api/v1/orders`", "`GET /api/orders` + `X-API-Version: 1`", "`GET /api/orders?v=1`"],
                ["Spring Boot Mapping", "`@RequestMapping(\"/v1/orders\")`", "`headers = \"X-API-Version=1\"`", "`params = \"v=1\"`"],
                ["CDN & Gateway Caching", "Seamless (Keyed by full URL)", "Requires configuring `Vary` headers", "Supported (Keyed by URL + Query)"],
                ["Browser Testing", "Trivial (Type in address bar)", "Requires Postman or curl", "Trivial (Type in address bar)"],
                ["Adoption by Industry Giants", "Stripe, Twilio, Twitter, Slack", "GitHub API, Microsoft Graph", "Amazon Product API, PayPal"],
                ["Recommendation", "Industry Gold Standard for Public APIs", "Best for Enterprise Internal Systems", "Avoid for major breaking changes"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@RestController\n@RequestMapping(\"/api\")\npublic class ApiVersioningController {\n\n    // 1. URI Path Versioning (Industry Standard)\n    @GetMapping(\"/v1/products/{id}\")\n    public ProductV1 getProductV1(@PathVariable Long id) {\n        return new ProductV1(id, \"Widget\", 19.99);\n    }\n\n    @GetMapping(\"/v2/products/{id}\")\n    public ProductV2 getProductV2(@PathVariable Long id) {\n        return new ProductV2(id, \"Widget\", new Money(19.99, \"USD\"));\n    }\n\n    // 2. Custom Header Versioning\n    @GetMapping(value = \"/products/{id}\", headers = \"X-API-VERSION=1\")\n    public ProductV1 getByHeaderV1(@PathVariable Long id) { ... }\n\n    // 3. Media Type / Accept Header (Content Negotiation)\n    @GetMapping(value = \"/products/{id}\", produces = \"application/vnd.revizo.v2+json\")\n    public ProductV2 getByAcceptHeader(@PathVariable Long id) { ... }\n}",
              explanation: "Demonstrates URI path, custom header, and MediaType produces matching inside Spring MVC controller handler methods."
            },
            tradeoffs: "URI versioning is overwhelmingly preferred for public cloud APIs because it works out-of-the-box with API Gateways, CDNs, documentation tools (OpenAPI/Swagger), and browser clients.",
            followUpQuestions: [
              {
                question: "When should you introduce a new API version versus a non-breaking change?",
                answer: "Non-breaking changes (adding optional query parameters, adding new fields to JSON response) do not require a new version. Breaking changes (removing fields, changing data types, altering error structures, changing business semantics) mandate incrementing the major version."
              },
              {
                question: "How does Spring Boot configure API versioning globally across an application?",
                answer: "By defining a custom WebMvcConfigurer with a configurePathMatch() callback, or in Spring Cloud Gateway using URL rewrite filters (RewritePath=/v1/(?<segment>.*), /${segment})."
              }
            ],
            usedInProduction: "Used by all enterprise API gateways to manage multi-version backward compatibility across iOS, Android, and web clients.",
            relatedTopics: ["sb-rest-1", "API Gateways", "OpenAPI Documentation"]
          }
        },
        {
          id: "sb-scn-8",
          question: "How does JWT token generation, signing, and validation work in Spring Boot?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-10-29",
          answer: {
            quickAnswer: "Token generation creates a cryptographically signed compact string with 3 parts: Header (algorithm), Payload (claims: subject, expiration, roles), and Signature (`HMAC-SHA256` or `RSA-SHA256`). Token validation checks the signature against the server's secret or public key, verifies that `exp` is in the future, and validates the issuer/audience before populating the Spring Security `SecurityContextHolder`.",
            mentalModel: "Think of a wax seal on a royal decree: the parchment contains the text (Payload). The King presses his unique signet ring into the hot wax (Signature). Any guard at the city gates can verify the seal has not been tampered with and matches the King's seal without having to send a messenger back to the palace.",
            whatItIs: "JWT lifecycle consists of 3 distinct stages:\n\n1. **Token Generation**:\n   - User logs in with credentials -> `AuthenticationManager.authenticate()` validates username/password.\n   - Service constructs claims: `setSubject(username)`, `claim(\"roles\", authorities)`, `setIssuedAt(now)`, `setExpiration(now + 15m)`.\n   - Signs using `Jwts.builder().signWith(signingKey, SignatureAlgorithm.HS256).compact()`.\n\n2. **Transmission**:\n   - Returned to client, which stores it in memory and sends it in the `Authorization: Bearer <token>` HTTP header on subsequent requests.\n\n3. **Token Validation in `OncePerRequestFilter`**:\n   - Filter intercepts request, strips `Bearer ` prefix.\n   - Invokes parser: `Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token)`.\n   - Cryptographic verification: The parser re-computes the signature of `Header + Payload` with the secret key and compares it to the incoming signature. If any byte was modified, it throws `SignatureException`.\n   - Expiration check: If `exp < now`, throws `ExpiredJwtException`.\n   - If valid, constructs a `UsernamePasswordAuthenticationToken` and places it in `SecurityContextHolder.getContext().setAuthentication(auth)`.",
            whyItExists: "Enables stateless authentication across horizontally scaled microservices without requiring shared session replication or centralized Redis token lookups on every single HTTP request.",
            codeDemo: {
              language: "java",
              code: "import io.jsonwebtoken.*;\nimport io.jsonwebtoken.security.Keys;\nimport org.springframework.stereotype.Service;\nimport java.security.Key;\nimport java.util.*;\n\n@Service\npublic class JwtTokenProvider {\n    // 256-bit secret key for HMAC-SHA256\n    private final Key key = Keys.hmacShaKeyFor(\"SuperSecretKeyForSigningJwtTokensMustBeAtLeast256BitsLong!\".getBytes());\n    private final long EXPIRATION_MS = 15 * 60 * 1000; // 15 minutes\n\n    // 1. GENERATION\n    public String generateToken(String username, List<String> roles) {\n        return Jwts.builder()\n            .setSubject(username)\n            .claim(\"roles\", roles)\n            .setIssuedAt(new Date())\n            .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_MS))\n            .signWith(key, SignatureAlgorithm.HS256)\n            .compact();\n    }\n\n    // 2. VALIDATION & CLAIM EXTRACTION\n    public boolean validateToken(String token) {\n        try {\n            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);\n            return true;\n        } catch (JwtException | IllegalArgumentException e) {\n            // ExpiredJwtException, UnsupportedJwtException, MalformedJwtException, SignatureException\n            return false;\n        }\n    }\n\n    public String getUsernameFromToken(String token) {\n        return Jwts.parserBuilder().setSigningKey(key).build()\n            .parseClaimsJws(token).getBody().getSubject();\n    }\n}",
              explanation: "Uses modern JJWT library with HMAC-SHA256 key generation, claim extraction, and comprehensive exception validation."
            },
            tradeoffs: "Symmetric HMAC (HS256) uses the same secret for signing and verification — all microservices must share the secret. Asymmetric RSA (RS256) uses a private key for the Auth server to sign, and public keys (JWKS) for microservices to verify safely without sharing secrets.",
            followUpQuestions: [
              {
                question: "How do you revoke or blacklist a JWT before its expiration?",
                answer: "Since JWTs are stateless, you cannot immediately revoke them without maintaining state. In production, use short-lived access tokens (10-15 min) with refresh tokens. For emergency revocation (e.g. password reset/logout), store revoked token IDs (jti) in a Redis cache with a TTL equal to the token's remaining lifespan."
              },
              {
                question: "What is the difference between HS256 and RS256?",
                answer: "HS256 is symmetric: the same secret key signs and verifies the token. RS256 is asymmetric: an RSA private key signs the token (held only by the Authorization Server), and an RSA public key verifies the signature (safe to distribute to all microservices and external clients)."
              }
            ],
            usedInProduction: "Standard authentication protocol used in Spring Boot 3 enterprise applications integrated with Spring Security 6.",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-oauth2-resource-server", "Spring Security Filter Chain"]
          }
        }
      ]
    }
  ]
};

