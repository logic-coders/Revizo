import { CompanyInterviewExperience } from "@/types/company-interview";

export const deloitteExperience: CompanyInterviewExperience = {
  slug: "deloitte",
  company: "Deloitte",
  overview:
    "27 reported Java, Spring Boot, Microservices, SQL/Hibernate, Coding, and Scenario questions reframed from a Google Project Architect's perspective — crisp first-principles answers, clear trade-offs, and failure-mode thinking you can speak calmly in an interview.",
  roleProfile: "Java / Spring Boot Backend Engineer",
  experienceLevel: "~2 Years of Experience",
  sourceNote:
    "Compiled strictly from the user-provided Deloitte interview question screenshots (Q1–Q27). Exact round split and final outcome were not included in the source material.",
  keyTakeaway:
    "Answer like an architect, not a textbook: 1) name the problem and trade-off first, 2) explain the mechanism in 3 simple steps, 3) call out what breaks at scale or under failure.",
  finalOutcome: "Not specified in provided source material",
  rounds: [
    {
      id: "round-technical-core",
      title: "Round 1 – Technical",
      categoryLabel: "Core Java (Q1–Q6) & Spring Boot (Q7–Q13)",
      status: "Available",
      questions: [
        {
          number: 1,
          question: "How does HashMap work internally in Java 8?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Java", "Collections", "HashMap"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "hashmap-internals",
            questionId: "jc-col-1",
            href: "/subjects/java/hashmap-internals/jc-col-1/",
          },
          conciseAnswer:
            "`HashMap` trades a little extra memory for **O(1) average lookup** by turning keys into array indices.\n1. On `put(k, v)`, it mixes `hashCode()` (`h ^ (h >>> 16)`) so high bits aren't lost on small tables, then picks bucket `(n - 1) & hash`.\n2. Empty bucket: drop the node straight in. Collision: chain nodes in a list and match with `hash` + `equals()`.\n3. Java 8 protects against pathological collisions (hash-DoS or poor `hashCode()`): once a bucket reaches **8 nodes AND table capacity >= 64**, that list promotes to a **Red-Black Tree** — capping worst-case lookup at **O(log n)** instead of O(n).\n4. At **75% load factor**, the table doubles in size and re-buckets entries to keep chains short.",
          productionReality:
            "At scale, two architectural habits matter most: **pre-size** the map when cardinality is known (`new HashMap<>((int)(n / 0.75f) + 1)`) to avoid repeated O(n) rehashing and allocation spikes, and **keep keys immutable** — mutating a key field after insert strands the entry in the wrong bucket, creating both a correctness bug and a silent memory leak.",
          commonMistake:
            "Treating treeification as automatic at 8 nodes — below capacity 64, `HashMap` resizes instead of building a tree.",
          codeSnippet: {
            language: "java",
            code: `// Known size + immutable key -> zero unnecessary resizes, zero lost entries\nMap<UUID, OrderSummary> cache = HashMap.newHashMap(expectedCount); // Java 19+`,
          },
          followUps: [
            {
              question: "Why does it untreeify at 6 instead of 7?",
              answer:
                "Hysteresis. The gap between 8 and 6 avoids repeatedly converting between a tree and a list during bursty add/remove traffic at the boundary.",
            },
          ],
          interviewTip:
            "Frame Java 8's Red-Black Tree as a **worst-case latency guard** against hash collisions, not just a trivia fact.",
        },
        {
          number: 2,
          question: "How does ConcurrentHashMap achieve thread safety?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["Java", "Concurrency", "Collections"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "concurrent-collections",
            questionId: "java-17-c-coll-2",
            href: "/subjects/java/concurrent-collections/java-17-c-coll-2/",
          },
          conciseAnswer:
            "Its design goal is **high read/write concurrency without a global lock**. In Java 8+, it minimizes contention in three layers:\n1. **Reads (`get`) are completely lock-free** — node values and `next` pointers are `volatile` for cross-thread visibility.\n2. **Writes to an empty bucket** use a single lock-free **CAS** instruction (no mutex needed).\n3. **Writes that collide** take a `synchronized` lock **only on that single bucket's head node**, leaving every other bucket unblocked for parallel threads.",
          productionReality:
            "Thread safety on *individual* calls does **not** make *compound* logic safe. Always replace `if (!map.containsKey(k)) put(k, v)` with atomic `computeIfAbsent()`. Even more critical: **never perform blocking I/O or recursive map updates inside `computeIfAbsent()`** — it holds the bucket lock, which can deadlock threads, spike tail latency, and pin Virtual Threads in Java 21.",
          commonMistake:
            "Describing Java 7 `Segment` locks as current, or thinking `size()` is an exact linearizable snapshot during writes (it uses striped counters like `LongAdder` for throughput).",
          codeSnippet: {
            language: "java",
            code: `// Atomic and contention-friendly; zero check-then-act race\ncounters.computeIfAbsent(tenantId, k -> new LongAdder()).increment();`,
          },
          followUps: [
            {
              question: "Why disallow null keys and values?",
              answer:
                "To eliminate ambiguity in concurrent reads: `get(k) == null` must unambiguously mean 'absent' because a follow-up `containsKey(k)` can race with another thread.",
            },
          ],
          interviewTip:
            "Lead with the design principle: **lock granularity shrunk from whole map → Segment (Java 7) → single bucket head + CAS (Java 8+)**.",
        },
        {
          number: 3,
          question: "What happens if we override equals() but not hashCode()?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Java", "OOP", "Contract"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "oops-interview-scenarios",
            questionId: "jc-core-3",
            href: "/subjects/java/oops-interview-scenarios/jc-core-3/",
          },
          conciseAnswer:
            "`hashCode()` is the fast partition key; `equals()` is the exact identity check inside that partition. The contract is one-way: **equal objects must produce identical hash codes**. If you override only `equals()`, two logically equal objects fall back to identity-based hashes, route to **different buckets**, and become invisible to each other — `HashMap.get()` returns `null` and `HashSet` stores duplicates.",
          productionReality:
            "In enterprise services, the sharpest edge case is **JPA entities placed in a `Set`**. When an entity's `hashCode()` depends on a DB-generated `@Id`, saving it mutates `@Id` from `null` to a number — changing its bucket mid-request and breaking `contains()` or cascading deletes. Return a stable key (a pre-assigned UUID or constant `getClass().hashCode()` for Hibernate entities).",
          commonMistake:
            "Assuming equal hash codes imply equal objects — collisions are valid and expected.",
          codeSnippet: {
            language: "java",
            code: `@Override\npublic boolean equals(Object o) {\n  if (this == o) return true;\n  if (!(o instanceof OrderItem other)) return false;\n  return id != null && id.equals(other.id);\n}\n@Override\npublic int hashCode() {\n  return getClass().hashCode(); // invariant across transient -> managed states\n}`,
          },
          interviewTip:
            "Calling `hashCode()` the **bucket router** and `equals()` the **final check** makes the contract crystal clear in 10 seconds.",
        },
        {
          number: 4,
          question: "How would you design a custom immutable class?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Java", "OOP", "Immutability"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "oops-encapsulation-internals",
            questionId: "java-oop-6",
            href: "/subjects/java/oops-encapsulation-internals/java-oop-6/",
          },
          conciseAnswer:
            "Immutability eliminates shared mutable state — making objects **inherently thread-safe** without locks and safe to cache or use as map keys. Enforce it at four boundaries:\n1. Seal inheritance (`final class` or `record`) so subclasses can't leak mutable overrides.\n2. Keep all fields `private final` with zero setters.\n3. Initialize all invariants completely inside the constructor.\n4. **Snapshot mutable inputs and return unmodifiable copies** (`List.copyOf()`, `Map.copyOf()`, `Instant`) so callers hold zero live references to internal state.",
          productionReality:
            "In Java 17+, default to a `record` — but never assume a `record` is *deeply* immutable. If a field is a `List`, enforce `List.copyOf()` inside its **compact constructor** so upstream list mutations can't corrupt cached DTOs or event payloads.",
          commonMistake:
            "Confusing `Collections.unmodifiableList(src)` (a read-only *window* over mutable data) with `List.copyOf(src)` (an isolated immutable copy).",
          codeSnippet: {
            language: "java",
            code: `public record OrderSnapshot(String id, List<String> itemIds, Instant createdAt) {\n  public OrderSnapshot {\n    Objects.requireNonNull(id);\n    itemIds = List.copyOf(itemIds); // severs caller reference\n  }\n}`,
          },
          interviewTip:
            "Open with *why* architects love immutability: lock-free sharing across threads, safe caching, and predictable debugging.",
        },
        {
          number: 5,
          question: "How does garbage collection work in Java?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Java", "JVM", "GC"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "garbage-collection",
            questionId: "jc-jvm-1",
            href: "/subjects/java/garbage-collection/jc-jvm-1/",
          },
          conciseAnswer:
            "The JVM reclaims memory by tracing **reachability from GC Roots** (thread stacks, static fields, active monitors, JNI refs) — anything unreachable is garbage, including circular references.\n1. Built on the **weak generational hypothesis** (most objects die fast): new allocations happen lock-free in **Eden** (TLABs) and clean up cheaply via **Minor GC**.\n2. Long-lived survivors promote to **Old Generation**, collected less frequently via concurrent mark/evacuation.\n3. **G1 GC** (default) partitions the heap into equal regions and evacuates the highest-garbage regions first to hit your pause target (`-XX:MaxGCPauseMillis`).",
          productionReality:
            "Every GC choice is a **throughput vs tail-latency vs memory** trade-off. G1 is the balanced default; switch to **Generational ZGC** (Java 21+) when sub-millisecond p99 pauses matter on large heaps (tens to hundreds of GB). In containers, size the heap proportionally with **`-XX:MaxRAMPercentage=75.0`** (leaving headroom for Metaspace, thread stacks, and Netty/Kafka off-heap buffers) and always ship with **`-XX:+HeapDumpOnOutOfMemoryError`** so failures leave forensic data.",
          commonMistake:
            "Confusing reachability tracing with reference counting, or setting `-Xmx` equal to the container's memory limit (triggers abrupt Linux `OOMKill` with no Java stack trace).",
          interviewTip:
            "Frame GC selection as a trade-off triangle: **Throughput (Parallel) · Balanced (G1) · Ultra-low p99 latency (ZGC)**.",
        },
        {
          number: 6,
          question: "What is the difference between Future and CompletableFuture?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Java", "Concurrency", "Async"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "completable-future",
            questionId: "j8-async-1",
            href: "/subjects/java/completable-future/j8-async-1/",
          },
          conciseAnswer:
            "`Future` (Java 5) models a **blocking pull handle**: you submit work, then burn a thread waiting on `get()`. It offers no composition, no error pipeline, and no manual completion.\n\n`CompletableFuture` (Java 8) turns async work into a **composable DAG (pipeline)**: fan out independent calls in parallel, transform (`thenApply`), flatten nested async calls (`thenCompose`), join results (`thenCombine`), degrade gracefully (`exceptionally`), and enforce hard bounds (`orTimeout`).",
          productionReality:
            "Two rules keep async pipelines from destabilizing production: **1) Isolate your pools** — never run blocking HTTP/DB work on the default `ForkJoinPool.commonPool()` (sized to `cores - 1`, often 1–3 threads inside containers). Pass a dedicated bounded `Executor` (or Java 21 Virtual Threads). **2) Always bound latency** with `.orTimeout()` + fallback so one stalled dependency can't pin memory and threads indefinitely.",
          commonMistake:
            "Using `thenApply()` instead of `thenCompose()` when the callback returns another future, or omitting timeouts on external I/O stages.",
          codeSnippet: {
            language: "java",
            code: `var userF = CompletableFuture.supplyAsync(() -> userClient.get(id), ioPool)\n    .orTimeout(500, MILLISECONDS);\nvar ordersF = CompletableFuture.supplyAsync(() -> orderClient.get(id), ioPool)\n    .orTimeout(500, MILLISECONDS)\n    .exceptionally(ex -> List.of()); // degrade non-critical data\nreturn userF.thenCombine(ordersF, ProfileDto::new).join();`,
          },
          interviewTip:
            "Highlight **thread-pool isolation + partial degradation**: returning empty orders beats failing the entire profile page.",
        },
        {
          number: 7,
          question: "How does Spring Boot auto-configuration work internally?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Boot", "Internals"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "auto-config-starters",
            questionId: "sb-auto-how-it-works",
            href: "/subjects/spring-boot/auto-config-starters/sb-auto-how-it-works/",
          },
          conciseAnswer:
            "Auto-configuration is **opinionated defaults with clean escape hatches**:\n1. `@SpringBootApplication` activates `@EnableAutoConfiguration`, which imports `AutoConfigurationImportSelector`.\n2. At startup, Spring reads candidate classes from **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (Boot 3+).\n3. Each candidate is gated by `@Conditional*` rules (classpath presence, properties, and `@ConditionalOnMissingBean`). The moment you declare your own bean, Boot **backs off cleanly** and yields control to your configuration.",
          productionReality:
            "Think of debugging auto-config deterministically rather than by trial and error: start with **`--debug`** to inspect the `ConditionEvaluationReport` (exact matched vs skipped rules). In shared-library microservice platforms, keep custom starters small, explicitly scoped, and always guarded by `@ConditionalOnMissingBean` so downstream teams can override defaults without forking the starter.",
          commonMistake:
            "Citing `spring.factories` for Spring Boot 3 auto-configuration (replaced by `AutoConfiguration.imports` in Boot 3.0).",
          interviewTip:
            "Call it **'convention over configuration + explicit back-off via `@ConditionalOnMissingBean`'** — clear, architectural framing.",
        },
        {
          number: 8,
          question: "Explain the complete Spring Bean lifecycle.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Boot", "IoC", "Beans"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "ioc-dependency-injection",
            questionId: "sb-bean-lifecycle",
            href: "/subjects/spring-boot/ioc-dependency-injection/sb-bean-lifecycle/",
          },
          conciseAnswer:
            "Every singleton bean moves through a strict pipeline designed to **separate construction, wiring, customization, and proxy wrapping**:\n1. **Instantiate** via constructor.\n2. **Populate** dependencies + run `*Aware` callbacks.\n3. **`BeanPostProcessor.postProcessBeforeInitialization()`**.\n4. **Initialize** (`@PostConstruct` → `afterPropertiesSet()` → custom `initMethod`).\n5. **`BeanPostProcessor.postProcessAfterInitialization()`** — **Spring wraps AOP proxies (`@Transactional`, `@Async`, `@Cacheable`) here**.\n6. **Serve traffic → Shutdown** (`@PreDestroy` → `destroy()`).",
          productionReality:
            "Why this ordering actually matters in production: **step 4 runs *before* step 5**, so calling `@Transactional` or `@Async` inside `@PostConstruct` runs on the **unproxied raw bean** and silently does nothing. Move post-boot DB/warmup work to `ApplicationReadyEvent` instead. Also keep constructors fast and side-effect free so unit tests and startup stay predictable.",
          commonMistake:
            "Assuming Spring calls `@PreDestroy` on `prototype`-scoped beans (it releases prototypes immediately after creation and doesn't track their lifecycle).",
          interviewTip:
            "Don't just list phases — anchor them to the **proxy-wrapping boundary** between step 4 and step 5.",
        },
        {
          number: 9,
          question: "Why does @Transactional not work during self-invocation?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Boot", "Transactions", "AOP"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "transaction-management",
            questionId: "sb-transactional-self-invocation",
            href: "/subjects/spring-boot/transaction-management/sb-transactional-self-invocation/",
          },
          conciseAnswer:
            "Spring manages transactions via an **external AOP proxy** sitting in front of your bean. Cross-bean calls pass *through* that proxy, which opens, commits, or rolls back the DB transaction. An internal call like **`this.saveOne()`** jumps straight to the raw target object, **completely bypassing the proxy** — so no transaction interceptor ever executes.",
          productionReality:
            "Architecturally, self-invocation usually hints that one service is mixing orchestration with transactional persistence. **Fix it by separating responsibilities**: extract the transactional unit into a dedicated collaborator bean (or use explicit `TransactionTemplate` when you need crystal-clear transaction boundaries inside loops). In code reviews, also audit the other 3 silent breakers: `private`/`final` methods, checked exceptions without `rollbackFor = Exception.class`, and swallowed exceptions.",
          commonMistake:
            "Recommending `AopContext.currentProxy()` first — it couples domain code to Spring's proxy internals when a clean bean split is simpler and more testable.",
          codeSnippet: {
            language: "java",
            code: `// Separate orchestration from the transactional unit\npublic void processBatch(List<OrderReq> reqs) {\n  reqs.forEach(orderWriter::saveInOwnTx); // crosses proxy boundary\n}`,
          },
          interviewTip:
            "Frame the fix as **clean separation of concerns** (orchestrator vs transactional writer), not just a workaround.",
        },
        {
          number: 10,
          question: "How do @Qualifier and @Primary resolve dependency conflicts?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Spring Boot", "DI", "IoC"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "ioc-dependency-injection",
            questionId: "sb-primary-qualifier",
            href: "/subjects/spring-boot/ioc-dependency-injection/sb-primary-qualifier/",
          },
          conciseAnswer:
            "Spring refuses to guess when multiple beans satisfy one interface and fails fast at startup with `NoUniqueBeanDefinitionException`.\n- **`@Primary`** sets the sensible **default** implementation globally.\n- **`@Qualifier(\"beanName\")`** makes an **explicit choice** at a specific injection point — and always takes precedence over `@Primary`.",
          productionReality:
            "When selection is driven by **runtime data** (tenant, country, or payment method), avoid scattering `@Qualifier` strings everywhere. Inject **`Map<String, PaymentStrategy>`** so Spring registers every implementation automatically by bean name — adding a new provider becomes an open/closed extension with zero edits to the router class.",
          commonMistake:
            "Marking two beans `@Primary` (still ambiguous and crashes boot).",
          interviewTip:
            "Answer in two crisp beats: **static precedence (`@Qualifier` > `@Primary`)** and **dynamic Strategy via `Map<String, T>`**.",
        },
        {
          number: 11,
          question: "What is the difference between Filter, Interceptor and AOP?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Boot", "MVC", "AOP"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "rest-controllers-mvc",
            questionId: "sb-filter-vs-interceptor",
            href: "/subjects/spring-boot/rest-controllers-mvc/sb-filter-vs-interceptor/",
          },
          conciseAnswer:
            "Each intercepts at the **lowest layer that has the context it needs**:\n1. **Servlet Filter** (container layer, *before* `DispatcherServlet`): owns raw HTTP concerns — CORS, compression, security filter chain, MDC trace IDs.\n2. **HandlerInterceptor** (Spring MVC layer, around controllers): knows the matched `HandlerMethod` and Spring beans — great for controller auditing, API versioning, or MVC checks.\n3. **Spring AOP** (bean layer, around services/repositories): knows exact Java arguments and return values — ideal for transactions, caching, retries, and business metrics.",
          productionReality:
            "Two production boundaries to never miss: **1)** `@RestControllerAdvice` only catches exceptions *inside* `DispatcherServlet` — errors thrown in a Filter must be rendered via `AuthenticationEntryPoint` or written directly to `HttpServletResponse`. **2)** Always call `MDC.clear()` inside a Filter's `finally` block so reused Tomcat threads don't contaminate the next customer's logs.",
          commonMistake:
            "Placing business transaction logic in a Filter or raw CORS/JWT plumbing inside an MVC Interceptor.",
          interviewTip:
            "State the flow cleanly: **`Filter → DispatcherServlet → Interceptor → Controller → AOP (Service)`**.",
        },
        {
          number: 12,
          question: "How would you implement JWT authentication and authorization?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Security", "JWT", "Auth"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "jwt-oauth2-microservices",
            questionId: "sb-jwt-authentication-flow",
            href: "/subjects/spring-boot/jwt-oauth2-microservices/sb-jwt-authentication-flow/",
          },
          conciseAnswer:
            "Use Spring Security 6 `SecurityFilterChain` in **`STATELESS`** mode so any pod can verify requests with zero sticky sessions.\n1. Identity provider signs short-lived access tokens (**5–15 min**) using asymmetric **RS256/ES256** (services verify using cached public JWKS — never a shared symmetric secret).\n2. Validate **signature, `iss`, `aud`, and `exp`** via `oauth2ResourceServer().jwt()` (preferred over custom parsing filters).\n3. Map verified claims to `GrantedAuthority` in `SecurityContextHolder` and enforce least privilege via `requestMatchers` and `@PreAuthorize`.",
          productionReality:
            "Every architect immediately checks **two security realities**: **token storage** (`HttpOnly; Secure; SameSite=Lax` cookies for browsers — never `localStorage` under XSS threat) and **revocation** (stateless JWTs can't be wiped directly, so combine short access-token TTLs with **hashed, rotating refresh tokens** stored in DB/Redis and an emergency `jti` blocklist only if instant kick-out is required).",
          commonMistake:
            "Embedding PII or secrets inside JWT claims (Base64URL is readable by anyone) or disabling CSRF when authenticating with cookies.",
          interviewTip:
            "Hit **RS256 + JWKS**, **short TTL + rotating refresh tokens**, and **cookie vs header trade-offs**.",
        },
        {
          number: 13,
          question: "How do you manage database connection pooling?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Spring Boot", "HikariCP", "Database"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "hibernate-performance-tuning",
            questionId: "sb-hikaricp-connection-pool",
            href: "/subjects/spring-boot/hibernate-performance-tuning/sb-hikaricp-connection-pool/",
          },
          conciseAnswer:
            "Database connections are expensive OS/DB resources, not cheap threads. Spring Boot uses **HikariCP** to multiplex thousands of HTTP requests over a **small, fixed pool of ~10–20 connections per pod**. The core capacity invariant is:\n**`max_pods × maximum_pool_size < db_max_connections`** (leaving headroom for ops, migrations, and read-only tooling).",
          productionReality:
            "Real scaling failure mode: horizontal auto-scaling multiplies per-pod pools until Postgres hits `too many clients already` and every pod cascades. Defend with three settings: **1)** Disable **`spring.jpa.open-in-view=false`** so connections return immediately after the repository call instead of staying pinned during JSON serialization or remote HTTP calls. **2)** Set a short **`connection-timeout` (3s)** to fail fast and shed load. **3)** Add **PgBouncer / RDS Proxy** once fleet-wide connection demand exceeds DB capacity.",
          commonMistake:
            "Raising pool size to 100+ to 'fix' slow queries — extra connections increase lock contention and CPU context-switching on the DB server.",
          codeSnippet: {
            language: "yaml",
            code: `spring:\n  jpa:\n    open-in-view: false\n  datasource:\n    hikari:\n      maximum-pool-size: 15\n      connection-timeout: 3000\n      max-lifetime: 1740000 # < NAT/DB idle timeout\n      leak-detection-threshold: 5000`,
          },
          interviewTip:
            "State the invariant (`max_pods × pool < DB limit`) — that is textbook systems thinking.",
        },
      ],
    },
    {
      id: "round-technical-distributed",
      title: "Round 2 – Technical",
      categoryLabel: "Microservices (Q14–Q18), SQL & Hibernate (Q19–Q21), Coding (Q22–Q24), Scenarios (Q25–Q27)",
      status: "Available",
      questions: [
        {
          number: 14,
          question: "How do you handle failures in inter-service communication?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Microservices", "Resilience"],
          repoLink: {
            subjectSlug: "microservices",
            subjectTitle: "Microservices",
            topicId: "failure-handling",
            questionId: "ms-res-1",
            href: "/subjects/microservices/failure-handling/ms-res-1/",
          },
          conciseAnswer:
            "Design around **fault isolation** so one degraded dependency can never take down the whole graph. Layer five controls:\n1. **Shrinking Timeouts & Deadlines**: bound every call strictly lower than its caller's budget.\n2. **Retries (Backoff + Jitter)**: only for transient errors on idempotent ops.\n3. **Bulkheads**: isolate thread/connection pools per dependency so slow Recommendations never starve Checkout.\n4. **Circuit Breakers**: fail fast instead of queueing dead work.\n5. **Graceful Degradation / Async Queues**: return stale/partial data or decouple non-critical flows with Kafka.",
          productionReality:
            "In distributed systems, **latency amplification (gray failure)** breaks far more clusters than hard crashes. A crashed pod returns 500 in 2ms; a stalling pod holds Tomcat threads for 30s until readiness probes fail across upstream callers and trigger a cluster-wide domino outage.",
          commonMistake:
            "Giving every hop identical timeouts (`5s → 5s → 5s`), causing downstream services to burn CPU on requests whose caller already timed out.",
          interviewTip:
            "Explain **blast-radius containment** first — fast crash vs slow gray failure.",
        },
        {
          number: 15,
          question: "Explain the Circuit Breaker and Retry patterns.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Microservices", "Resilience4j"],
          repoLink: {
            subjectSlug: "microservices",
            subjectTitle: "Microservices",
            topicId: "resilience-patterns",
            questionId: "ms-arch-2",
            href: "/subjects/microservices/resilience-patterns/ms-arch-2/",
          },
          conciseAnswer:
            "They solve **different failure timescales**:\n- **Retry** absorbs *short, random blips* (packet loss, pod swap) with bounded attempts + exponential backoff + random jitter.\n- **Circuit Breaker** (Resilience4j) absorbs *sustained outages* using a sliding window across three states: **CLOSED** (measure errors & slow calls), **OPEN** (short-circuit immediately to fallback so caller threads stay free and downstream recovers), and **HALF_OPEN** (probe a few test calls before restoring full traffic).",
          productionReality:
            "Two production tuning rules: **always configure `slowCallDurationThreshold`** (circuits must trip on slowness, not just 5xx), and **explicitly exclude 4xx client errors** from retries and failure rates — bad user input shouldn't open the circuit for everyone.",
          commonMistake:
            "Enabling retries on non-idempotent writes (`POST /charge`) without an `Idempotency-Key` — turning one timeout into a duplicate charge.",
          interviewTip:
            "Pair them by timescale: **Retry = transient blips · Circuit Breaker = sustained outage or brownout**.",
        },
        {
          number: 16,
          question: "How do you maintain data consistency across microservices?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["Microservices", "Saga", "Distributed Data"],
          repoLink: {
            subjectSlug: "microservices",
            subjectTitle: "Microservices",
            topicId: "sagas-consistency",
            questionId: "ms-data-2",
            href: "/subjects/microservices/sagas-consistency/ms-data-2/",
          },
          conciseAnswer:
            "Across independent databases, you trade immediate global ACID (blocking 2PC locks hurt availability) for **eventual consistency with explicit failure recovery**.\n1. **Saga Pattern**: break the workflow into local ACID steps; on failure, execute **compensating actions** (`RefundPayment`, `ReleaseStock`). Use **Choreography** (events) for simple 2–3 step flows, and **Orchestration** (explicit state machine) once branching/visibility grows.\n2. **Transactional Outbox + CDC (Debezium)**: write state changes and the outbound event row in **one DB commit** so DB state and Kafka never drift on crash.",
          productionReality:
            "Because Sagas drop traditional Isolation, guard intermediate states with **semantic locks** (e.g., `status = PENDING_PAYMENT`) so concurrent actions can't conflict, ensure every compensation is **idempotent**, and run periodic **reconciliation jobs** to catch stuck workflows against ground-truth ledgers.",
          commonMistake:
            "Assuming `@Transactional` wraps both PostgreSQL and `kafkaTemplate.send()` — a crash between DB commit and Kafka ack silently loses the event (dual-write bug).",
          interviewTip:
            "Use the triad: **Saga (workflow rollback) + Outbox (atomic publish) + Reconciliation (safety net)**.",
        },
        {
          number: 17,
          question: "How would you implement idempotency in REST APIs?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Microservices", "REST", "Reliability"],
          repoLink: {
            subjectSlug: "microservices",
            subjectTitle: "Microservices",
            topicId: "failure-handling",
            questionId: "ms-res-2",
            href: "/subjects/microservices/failure-handling/ms-res-2/",
          },
          conciseAnswer:
            "Networks guarantee *at-most* uncertainty on timeouts, so **safe retries must be designed into the API**. Require a client-generated **`Idempotency-Key` (UUID)** on non-idempotent writes (`POST /payments`):\n1. Atomically reserve `(user_id, idempotency_key)` with a **DB `UNIQUE` constraint** in the same transaction as the state change.\n2. Store the resulting HTTP status + response body alongside the key.\n3. On retry: return the **saved response** if `COMPLETED`, return `409 Conflict` if `IN_PROGRESS`, or `422` if the request payload hash changed.",
          productionReality:
            "Match storage durability to business risk: for money/orders, keep the idempotency record in the **same primary SQL database** — never Redis alone, because async Redis replication can drop keys during failover and cause double-charges.",
          commonMistake:
            "Checking existence with `SELECT` before `INSERT` instead of letting a `UNIQUE` constraint enforce atomicity under concurrent retries.",
          interviewTip:
            "Name the three pieces: **atomic `UNIQUE` reservation + payload hash check + replay stored response**.",
        },
        {
          number: 18,
          question: "How do you handle duplicate messages in Kafka?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Kafka", "Spring Boot", "Idempotency"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "messaging-async-events",
            questionId: "sb-kafka-idempotent-consumer",
            href: "/subjects/spring-boot/messaging-async-events/sb-kafka-idempotent-consumer/",
          },
          conciseAnswer:
            "Treat **at-least-once delivery** as a permanent fact of distributed messaging and achieve **effectively-once processing** via idempotency:\n1. **Producer side**: set `enable.idempotence=true` and `acks=all` so broker retries never write duplicate log entries.\n2. **Consumer side**: insert `eventId` into a `processed_events` table (`PRIMARY KEY`) inside the **exact same ACID DB transaction** as your business write using `ON CONFLICT DO NOTHING`. If 0 rows insert, treat it as already handled and move on.",
          productionReality:
            "Be crisp about **EOS boundaries**: Kafka transactions (`read_committed` + `transactional.id`) only guarantee exactly-once within **Kafka → Kafka** flows. The instant a consumer writes to Postgres or calls an external REST API, consumer-side DB deduplication is non-negotiable.",
          commonMistake:
            "Throwing an exception on a duplicate key — that turns a harmless duplicate into an infinite retry/DLQ storm.",
          codeSnippet: {
            language: "java",
            code: `@Transactional\npublic void onOrderPaid(OrderPaidEvent e) {\n  int inserted = jdbc.update(\n      "INSERT INTO processed_events(id) VALUES (?) ON CONFLICT DO NOTHING", e.eventId());\n  if (inserted == 0) return; // idempotent no-op\n  fulfillment.start(e.orderId());\n}`,
          },
          interviewTip:
            "Say **'at-least-once transport + idempotent consumer = effectively-once business effect'**.",
        },
        {
          number: 19,
          question: "Explain the N+1 query problem and how to resolve it.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Hibernate", "JPA", "SQL"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "hibernate-performance-tuning",
            questionId: "sb-n-plus-1-problem",
            href: "/subjects/spring-boot/hibernate-performance-tuning/sb-n-plus-1-problem/",
          },
          conciseAnswer:
            "N+1 turns **1 logical read** into **N + 1 network round-trips**: 1 query fetches N parent rows, and lazy traversal fetches each child collection one by one. Choose the fix based on the query shape:\n- **Unpaginated**: `JOIN FETCH` or `@EntityGraph` (1 query).\n- **Paginated `@OneToMany`**: **2-query ID pagination** (page IDs first, then `JOIN FETCH WHERE id IN (:ids)`) or `@BatchSize(size = 50)`.\n- **Read-only APIs**: flat **DTO projection** (only the columns you serialize).",
          productionReality:
            "Never pair **`JOIN FETCH` on a `@OneToMany` collection directly with `Pageable`** — Hibernate logs `HHH90003004` and silently loads the entire result set into JVM heap to paginate in memory, risking `OutOfMemoryError`. Enforce query-count budgets automatically in integration tests with `datasource-proxy`.",
          commonMistake:
            "Flipping relationships to `FetchType.EAGER` — it doesn't remove extra queries and bloats every unrelated query that never needed children.",
          interviewTip:
            "Match each fix to its query shape (**unpaginated vs paginated vs read-only DTO**) and call out `HHH90003004`.",
        },
        {
          number: 20,
          question: "What is the difference between optimistic and pessimistic locking?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["JPA", "Hibernate", "Concurrency"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "hibernate-performance-tuning",
            questionId: "sb-optimistic-vs-pessimistic-locking",
            href: "/subjects/spring-boot/hibernate-performance-tuning/sb-optimistic-vs-pessimistic-locking/",
          },
          conciseAnswer:
            "Choose based on **expected write contention**:\n- **Optimistic (`@Version`)**: zero read locks; verifies `AND version = ?` on update and retries on conflict. Best throughput when collisions are rare (user profiles, config edits).\n- **Pessimistic (`SELECT ... FOR UPDATE`)**: acquires a DB row lock immediately until commit. Best when conflicts are frequent and retries are costly (financial ledgers, seat allocation).",
          productionReality:
            "At high contention (flash sales), `@Version` creates retry storms while heavy JPA pessimistic locks hold connections longer than needed. For counters/stock, **atomic conditional SQL** (`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty >= 1`) wins on both simplicity and latency. Whenever locking multiple rows, **always lock in ascending ID order** to eliminate DB deadlocks.",
          commonMistake:
            "Adding `@Version` without a retry loop, or taking pessimistic locks without a lock timeout.",
          interviewTip:
            "Offer **three options, not two**: Optimistic (low contention) · Atomic SQL (counters) · Pessimistic (multi-row invariants).",
        },
        {
          number: 21,
          question: "How would you optimize a slow-running SQL query?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["SQL", "Performance", "Indexing"],
          repoLink: {
            subjectSlug: "sql",
            subjectTitle: "SQL",
            topicId: "sql-indexing",
            questionId: "sql-sargable-queries",
            href: "/subjects/sql/sql-indexing/sql-sargable-queries/",
          },
          conciseAnswer:
            "Optimize from evidence, not instinct:\n1. Run **`EXPLAIN (ANALYZE, BUFFERS)`** to inspect actual vs estimated rows, `Seq Scan`, buffer reads, and disk spills.\n2. Align a **composite B-Tree index** (equality columns first, range columns last; `INCLUDE` extra fields for index-only scans).\n3. Keep predicates **SARGable** — never wrap indexed columns in functions (`created_at >= ...` instead of `YEAR(created_at) = ...`).\n4. Trim payload (`SELECT` needed columns) and replace deep `OFFSET` with **keyset cursor pagination**.",
          productionReality:
            "Every index is a **read/write trade-off**: over-indexing write-heavy tables slows inserts, wastes RAM buffer cache, and increases vacuum/bloat cost. For leading-wildcard search (`LIKE '%term%'`), skip B-Tree and reach for a **GIN trigram (`pg_trgm`)** index or a dedicated search engine.",
          commonMistake:
            "Suggesting 'add an index' before checking execution plans, column selectivity, or write throughput.",
          codeSnippet: {
            language: "sql",
            code: `-- Index-friendly (SARGable) range predicate:\nWHERE created_at >= '2026-12-01' AND created_at < '2026-12-02'`,
          },
          interviewTip:
            "Open with **`EXPLAIN (ANALYZE, BUFFERS)`** and close with **the write-amplification cost of extra indexes**.",
        },
        {
          number: 22,
          question: "Find the first non-repeating character in a string using Java 8 Streams.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Java 8", "Streams", "Coding"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "stream-coding-problems",
            questionId: "j8-code-3",
            href: "/subjects/java/stream-coding-problems/j8-code-3/",
          },
          conciseAnswer:
            "Two-pass **O(n)** idea: aggregate frequencies into a **`LinkedHashMap`** to preserve original order, then return the first entry with count `1`.",
          productionReality:
            "For full Unicode (emojis/surrogate pairs), switch `chars()` to `codePoints()`. On allocation-sensitive ASCII hot paths, replace Streams with a primitive `int[128]` array to eliminate boxing overhead.",
          commonMistake:
            "Omitting `LinkedHashMap::new` (default `HashMap` destroys input order).",
          codeSnippet: {
            language: "java",
            code: `Optional<Character> ans = input == null ? Optional.empty() : input.chars()\n    .mapToObj(c -> (char) c)\n    .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))\n    .entrySet().stream()\n    .filter(e -> e.getValue() == 1L)\n    .map(Map.Entry::getKey)\n    .findFirst();`,
          },
          interviewTip:
            "State **O(n) time / O(k) space**, call out `LinkedHashMap::new`, and note the zero-boxing array option.",
        },
        {
          number: 23,
          question: "Find the second-highest salary from a list of employees.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Easy",
          tags: ["Java 8", "Streams", "Coding"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "stream-coding-problems",
            questionId: "j8-code-5",
            href: "/subjects/java/stream-coding-problems/j8-code-5/",
          },
          conciseAnswer:
            "Clarify ties and nulls first, then extract salaries, apply **`.distinct()`**, sort descending, `.skip(1)`, and take `.findFirst()` (returning `Optional.empty()` when fewer than 2 unique salaries exist).",
          productionReality:
            "Sorting is **O(n log n)** and buffers the entire list. For massive streams, replace it with a single-pass **O(n) time / O(1) space** scan tracking `max` and `secondMax` — and always model currency with `BigDecimal` (never `double`).",
          commonMistake:
            "Missing `.distinct()` — breaks on duplicate maximums like `[100, 100, 80]`.",
          codeSnippet: {
            language: "java",
            code: `Optional<BigDecimal> second = employees.stream()\n    .map(Employee::salary)\n    .filter(Objects::nonNull)\n    .distinct()\n    .sorted(Comparator.reverseOrder())\n    .skip(1)\n    .findFirst();`,
          },
          interviewTip:
            "Mention the **O(n) single-pass optimization** and **`BigDecimal` for money** right after writing the Stream solution.",
        },
        {
          number: 24,
          question: "Group employees by department and find the highest-paid employee in each department.",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Java 8", "Streams", "Coding"],
          repoLink: {
            subjectSlug: "java",
            subjectTitle: "Java",
            topicId: "stream-coding-problems",
            questionId: "j8-code-9",
            href: "/subjects/java/stream-coding-problems/j8-code-9/",
          },
          conciseAnswer:
            "Compose `Collectors.groupingBy` (department key) with downstream `Collectors.maxBy` (salary comparator), and unwrap the `Optional` cleanly via `Collectors.collectingAndThen`.",
          productionReality:
            "Guard against `null` department keys (`groupingBy` throws `NPE`). If business rules require **returning all tied top earners**, `maxBy()` picks only one — explain the alternative (group by salary inside each department, or compute `DENSE_RANK() = 1` in SQL directly to avoid pulling huge tables into JVM memory).",
          commonMistake:
            "Ignoring `null` keys or forgetting that ties are dropped silently by `maxBy()`.",
          codeSnippet: {
            language: "java",
            code: `Map<String, Employee> topByDept = employees.stream()\n    .filter(e -> e.department() != null && e.salary() != null)\n    .collect(Collectors.groupingBy(\n        Employee::department,\n        Collectors.collectingAndThen(\n            Collectors.maxBy(Comparator.comparing(Employee::salary)),\n            Optional::orElseThrow)));`,
          },
          interviewTip:
            "Ask whether pushing aggregation to **SQL `DENSE_RANK()`** makes more sense for large production tables.",
        },
        {
          number: 25,
          question: "Your application is running on multiple instances. How would you prevent concurrent requests from updating the same record incorrectly?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Hard",
          tags: ["Scenario", "Microservices", "Concurrency"],
          repoLink: {
            subjectSlug: "microservices",
            subjectTitle: "Microservices",
            topicId: "database-patterns",
            questionId: "ms-data-7",
            href: "/subjects/microservices/database-patterns/ms-data-7/",
          },
          conciseAnswer:
            "Rule #1: **JVM locks (`synchronized`, `ReentrantLock`) are blind across pods** — move concurrency control to the **authoritative shared store**, picking the simplest primitive that fits contention:\n1. **Low contention**: DB `@Version` optimistic lock + retry.\n2. **Counters / stock**: atomic conditional SQL (`UPDATE ... SET qty = qty - 1 WHERE id = ? AND qty >= 1`).\n3. **Multi-row invariants**: DB `SELECT ... FOR UPDATE` in deterministic ID order.\n4. **Non-DB / cross-service coordination**: distributed lock (Redis `SET NX PX`) **plus a monotonic fencing token** enforced by storage.",
          productionReality:
            "A lease-based Redis lock alone cannot guarantee correctness across **Stop-The-World GC pauses**: if Pod A stalls past its TTL and Pod B acquires the lock and writes, Pod A wakes up and blindly overwrites Pod B unless the storage layer rejects stale **fencing tokens** (`last_token < :incoming`).",
          commonMistake:
            "Introducing Redis distributed locks when a single PostgreSQL conditional `UPDATE` or `@Version` gives stronger consistency with zero extra operational failure mode.",
          interviewTip:
            "Show **restraint**: prefer the database's built-in atomicity first; reach for Redis + fencing tokens only when coordinating outside one DB.",
        },
        {
          number: 26,
          question: "An API suddenly starts taking 10 seconds instead of 200 milliseconds. How would you identify the root cause?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Scenario", "Observability", "Troubleshooting"],
          repoLink: {
            subjectSlug: "spring-boot",
            subjectTitle: "Spring Boot",
            topicId: "actuator-metrics-observability",
            questionId: "sb-memory-cpu-troubleshooting",
            href: "/subjects/spring-boot/actuator-metrics-observability/sb-memory-cpu-troubleshooting/",
          },
          conciseAnswer:
            "Triage systematically from **signal → bottleneck** before changing or restarting anything:\n1. **Isolate blast radius**: 1 endpoint, 1 pod, 1 AZ, or global? Correlate with recent deploys, config flips, or traffic surges.\n2. **Compare trace waterfalls (OTel / Jaeger)**: diff a 10s trace against a 200ms baseline to pinpoint which exact span consumed the 9.8s.\n3. **Check queueing & DB saturation**: inspect `hikaricp_connections_pending`, `pg_stat_activity` locks, and `EXPLAIN ANALYZE` on slow queries.\n4. **Check runtime & container**: capture 2–3 `jstack` thread dumps (5s apart), check GC STW pauses, and inspect K8s CFS CPU throttling.",
          productionReality:
            "Watch the **latency shape**: a sharp flat jump to exact numbers (`5.0s`, `10.0s`) usually signals a **timeout, retry backoff, DNS fallback, or pool wait**. A gradual climb (`200ms → 2s → 10s`) signals **queueing contention, lock pile-ups, query plan regression, or GC thrashing**.",
          commonMistake:
            "Restarting pods first — it temporarily hides symptoms while destroying thread dumps and live diagnostics.",
          interviewTip:
            "Open with **'Preserve evidence first, then localize with traces'** — classic incident-commander discipline.",
        },
        {
          number: 27,
          question: "A Kafka consumer successfully processes a message but crashes before committing the offset. How would you handle this situation?",
          verificationStatus: "Reported (Source Material)",
          difficulty: "Medium",
          tags: ["Scenario", "Kafka", "Reliability"],
          repoLink: {
            subjectSlug: "kafka",
            subjectTitle: "Kafka",
            topicId: "kf-consumer-offsets-rebalance",
            questionId: "kf-phase2-4",
            href: "/subjects/kafka/kf-consumer-offsets-rebalance/kf-phase2-4/",
          },
          conciseAnswer:
            "You cannot eliminate the crash window between side effect and offset commit — so **design for re-delivery (at-least-once)** instead of pretending it won't happen:\n1. Disable auto-commit (`enable.auto.commit=false`) and commit manually **after** work succeeds.\n2. Wrap your business update and a unique `processed_events(event_id)` insert inside **one local DB transaction**.\n3. On crash-recovery replay, detect the existing `event_id`, treat it as a clean no-op, and commit the offset forward.",
          productionReality:
            "Also guard against **rebalance-induced duplicates**: if a batch exceeds `max.poll.interval.ms`, Kafka evicts the healthy consumer and replays every uncommitted record. Size `max.poll.records` conservatively (e.g., 50 for DB-heavy consumers) and route poison pills to a Dead Letter Topic (`.dlq`) via `@RetryableTopic` so one bad record never stalls the partition.",
          commonMistake:
            "Turning on `enable.auto.commit=true` (trades duplicate processing for silent data loss) or throwing on duplicate detection (creates an infinite retry loop).",
          codeSnippet: {
            language: "yaml",
            code: `spring:\n  kafka:\n    consumer:\n      enable-auto-commit: false\n      max-poll-records: 50\n    listener:\n      ack-mode: MANUAL_IMMEDIATE`,
          },
          interviewTip:
            "Close with the architectural truth: **'At-least-once delivery + atomic DB idempotency = safe under crashes and rebalances.'**",
        },
      ],
    },
  ],
};
