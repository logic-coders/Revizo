import { SystemFlowDiagram } from "@/types";

export const springBootVisualFlows: Record<string, SystemFlowDiagram> = {
  "sb-auto-2": {
    title: "Spring Boot Starter POM Dependency Resolution",
    subtitle: "Transitive curated versions managed cleanly by spring-boot-dependencies BOM",
    steps: [
      { step: 1, title: "Declare `spring-boot-starter-web` (No Manual Versions)", desc: "Imports curated Tomcat + Spring MVC + Jackson + Validation bundle", icon: "📦" },
      { step: 2, title: "`spring-boot-autoconfigure` Inspects Classpath", desc: "Triggers `DispatcherServletAutoConfiguration` & `JacksonAutoConfiguration` automatically", icon: "⚙️", highlight: true }
    ]
  },
  "sb-exclude-autoconfig": {
    title: "Overriding or Excluding Spring Boot Auto-Configuration",
    subtitle: "Priority order when disabling unwanted default DataSource/Security configs",
    steps: [
      { step: 1, title: "Need to Disable e.g., `DataSourceAutoConfiguration`?", desc: "Specify `exclude = { DataSourceAutoConfiguration.class }` on `@SpringBootApplication` or `spring.autoconfigure.exclude`", icon: "🚫" },
      { step: 2, title: "Provide Custom `@Bean` (Back-Off Pattern)", desc: "`@ConditionalOnMissingBean` yields cleanly whenever you declare your own `@Bean`!", icon: "✅", highlight: true }
    ]
  },
  "sb-custom-starter": {
    title: "Building a Custom Spring Boot 3 Auto-Configuration Starter",
    subtitle: "Separating `-autoconfigure` JAR logic from Maven starter aggregation",
    steps: [
      { step: 1, title: "Write `@AutoConfiguration(proxyBeanMethods = false)`", desc: "Guard beans cleanly with `@ConditionalOnClass`, `@ConditionalOnMissingBean`, & `@EnableConfigurationProperties`", icon: "🧩" },
      { step: 2, title: "Register in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`", desc: "Replaces legacy `spring.factories` in Spring Boot 3!", icon: "📜", highlight: true }
    ]
  },
  "sb-lazy-initialization": {
    title: "Eager Default Startup vs `spring.main.lazy-initialization=true`",
    subtitle: "Fast dev startup vs fail-fast production verification",
    steps: [
      { step: 1, title: "App Context Refreshes", desc: "Loads BeanDefinitions", icon: "⚙️" }
    ],
    branches: {
      condition: "Initialization Mode",
      options: [
        { label: "Eager (Default Prod)", color: "green", steps: [{ step: "EAGER", title: "Creates All Singletons on Boot", desc: "Catches missing DB/beans immediately at deploy; zero first-request lag!", icon: "🚀" }] },
        { label: "Lazy (Dev/Test)", color: "amber", steps: [{ step: "LAZY", title: "Defers Until First HTTP Hit", desc: "Cuts test/boot startup time, yet hides broken beans until live traffic!", icon: "⏳" }] }
      ]
    }
  },
  "sb-rest-1": {
    title: "Spring MVC REST Request-Response Serialization Pipeline",
    subtitle: "From `@RestController` dispatch to `HttpMessageConverter` JSON output",
    steps: [
      { step: 1, title: "`DispatcherServlet` Routes to Controller Method", desc: "Extracts `@PathVariable`, `@RequestParam`, validates `@Valid @RequestBody` DTO", icon: "🌐" },
      { step: 2, title: "Service Layer + `ResponseEntity` Output", desc: "`MappingJackson2HttpMessageConverter` serializes DTO + sets explicit HTTP 200/201/204", icon: "📤", highlight: true }
    ]
  },
  "sb-phase1-rest-filter-sort": {
    title: "Pagination Cost: SQL `OFFSET` Scan vs `Slice` vs Keyset Cursor Seek",
    subtitle: "Why Cursor Pagination stays O(log N) even at Page 10,000",
    steps: [
      { step: 1, title: "Need Dynamic Multi-Column Filter?", desc: "Compose optional `JpaSpecificationExecutor` predicates safely (`where().and()`)", icon: "🔍" }
    ],
    branches: {
      condition: "Pagination Strategy",
      options: [
        { label: "Page<T> (Total Count)", color: "amber", steps: [{ step: "PAGE", title: "Runs Extra SELECT COUNT(*)", desc: "Slows large tables; `OFFSET` scans discarded rows", icon: "🐢" }] },
        { label: "Slice<T> (`size + 1`)", color: "blue", steps: [{ step: "SLICE", title: "Skips COUNT(*) Check", desc: "Fetches `limit + 1` to compute `hasNext()` cleanly", icon: "⚡" }] },
        { label: "Keyset Cursor (`WHERE id < :last`)", color: "green", steps: [{ step: "CURSOR", title: "Constant O(log N) Index Seek!", desc: "Skips zero discarded rows; infinite scroll immune to live inserts!", icon: "🚀" }] }
      ]
    }
  },
  "sb-problem-details-rfc7807": {
    title: "Standardized Error Handling Flow (`@RestControllerAdvice` + RFC 7807 `ProblemDetail`)",
    subtitle: "Catching exceptions centrally without polluting controller methods",
    steps: [
      { step: 1, title: "Service Throws Custom Domain RuntimeException", desc: "Bubble cleanly up call stack without catch boilerplate", icon: "🚨" },
      { step: 2, title: "`@RestControllerAdvice` Maps to `ProblemDetail`", desc: "Emits RFC 7807 JSON (`type`, `title`, `status`, `detail`, `instance` + `traceId`) once!", icon: "🛡️", highlight: true }
    ]
  },
  "sb-custom-validator": {
    title: "Jakarta Bean Validation + Custom `@Constraint` Execution Flow",
    subtitle: "Validating nested DTO graphs declaratively before controller body runs",
    steps: [
      { step: 1, title: "Request Body Deserialized -> `@Valid` Invoked", desc: "Spring runs built-in + custom `ConstraintValidator<Ann, Field>` implementations", icon: "🔎" },
      { step: 2, title: "Failure -> `MethodArgumentNotValidException` (HTTP 400)", desc: "Global exception handler formats field errors cleanly without calling Service!", icon: "🛑", highlight: true }
    ]
  },
  "sb-jpa-1": {
    title: "Spring Data JPA Layered Architecture (Repository -> EntityManager -> JDBC -> HikariCP)",
    subtitle: "What runs under `orderRepository.findById(id)`",
    steps: [
      { step: 1, title: "Dynamic JDK Proxy (`SimpleJpaRepository`)", desc: "Translates derived method/JPQL into Hibernate Query", icon: "🧩" },
      { step: 2, title: "Hibernate Persistence Context (L1 Cache) & Dirty Check", desc: "Generates SQL via Dialect + acquires pooled JDBC connection from HikariCP", icon: "⚙️", highlight: true }
    ]
  },
  "sb-jpa-auditing": {
    title: "Spring Data JPA Auditing Callback Lifecycle",
    subtitle: "Auto-populating `@CreatedDate`, `@CreatedBy`, and `@LastModifiedDate`",
    steps: [
      { step: 1, title: "Entity PrePersist / PreUpdate Lifecycle Event", desc: "`AuditingEntityListener` intercepts save/update inside persistence context", icon: "🕒" },
      { step: 2, title: "Reads `AuditorAware<String>` (`SecurityContextHolder`)", desc: "Stamps `createdBy` / `modifiedBy` & UTC `Instant` automatically", icon: "📝", highlight: true }
    ]
  },
  "sb-phase1-jpa-rels": {
    title: "Safe Hibernate Relationship Fetching & Collection Choices",
    subtitle: "Preventing EAGER joins, extra `OneToOne` queries, and `@ManyToMany List` wipe-and-reinsert",
    steps: [
      { step: 1, title: "Override `@ManyToOne` / `@OneToOne` -> `FetchType.LAZY`", desc: "Use `@MapsId` on 1:1 extensions so Hibernate knows PK presence without extra SELECT", icon: "🔗" },
      { step: 2, title: "Use `Set<>` on `@ManyToMany` & Sync Helpers on `@OneToMany`", desc: "Eliminates full-join delete-all-and-reinsert bugs cleanly", icon: "🛡️", highlight: true }
    ]
  },
  "sb-phase1-jpa-ctx": {
    title: "JPA Persistence Context (L1 Cache) & Automatic Dirty Checking",
    subtitle: "Why entity mutations persist on commit without calling `repo.save()`",
    steps: [
      { step: 1, title: "Entity Loaded (`Managed`) + Snapshot Stored in Session", desc: "Repeatable identity (`findById == findById`) inside same TX", icon: "📸" },
      { step: 2, title: "Setter Modifies Field -> Flush Diffs Against Snapshot", desc: "Auto-emits minimal `UPDATE` SQL on flush/commit (batch jobs MUST `flush(); clear()` periodically!)", icon: "💾", highlight: true }
    ]
  },
  "sb-transaction-readonly": {
    title: "How `@Transactional(readOnly = true)` Optimizes Hibernate & DB Routing",
    subtitle: "Skipping snapshot copies + dirty checks + routing to Read Replicas",
    steps: [
      { step: 1, title: "Sets `FlushMode.MANUAL` + JDBC ReadOnly Hint", desc: "Skips storing dirty-check entity snapshots in JVM Heap!", icon: "⚡", highlight: true },
      { step: 2, title: "`AbstractRoutingDataSource` Directs Read Replica", desc: "Sends SELECT load off Primary onto Read Replicas cleanly", icon: "🗄️" }
    ]
  },
  "sb-phase1-jpa-tx": {
    title: "`@Transactional` Proxy Exception & `rollbackOnly` Trap",
    subtitle: "Checked commit default vs RuntimeException poisoning nested REQUIRED calls",
    steps: [
      { step: 1, title: "Outer `REQUIRED` Calls Inner `REQUIRED` Bean", desc: "Both share ONE physical JDBC transaction!", icon: "🔗" }
    ],
    branches: {
      condition: "Exception Escaping Inner Proxy",
      options: [
        { label: "Unchecked RuntimeException", color: "red", steps: [{ step: "POISON", title: "Marks Shared TX `rollbackOnly=true`!", desc: "Even if Outer catches it, commit throws `UnexpectedRollbackException` unless inner uses `REQUIRES_NEW`!", icon: "💥" }] },
        { label: "Checked `IOException` (No `rollbackFor`)", color: "amber", steps: [{ step: "COMMIT!", title: "Silently COMMITS by Default!", desc: "Always set `@Transactional(rollbackFor = Exception.class)`!", icon: "⚠️" }] }
      ]
    }
  },
  "sb-hikaricp-connection-pool": {
    title: "HikariCP Connection Acquisition & Sizing Formula",
    subtitle: "Keeping connections = `((core_count * 2) + effective_spindle_count)` instead of over-pooling",
    steps: [
      { step: 1, title: "Thread Requests Connection -> Lock-Free ConcurrentBag", desc: "Borrows idle connection directly via `FastList` / `ThreadLocal` cache", icon: "⚡" },
      { step: 2, title: "Validate Liveness (`>500ms` idle -> `isValid()`)", desc: "Bounds hold time cleanly; avoids context-switch thrashing with compact pool (`10–20` conns/pod)", icon: "🏊", highlight: true }
    ]
  },
  "sb-sql-injection-xss-prevention": {
    title: "Defense Against SQL Injection & XSS in Spring Boot",
    subtitle: "Bound JDBC parameters + CSP/Jackson escaping",
    steps: [
      { step: 1, title: "SQL: Always Use JPA / PreparedStatement Bound Params (`:id`)", desc: "Never concatenate user strings into Native SQL/JPQL; whitelist `ORDER BY` fields", icon: "🛡️" },
      { step: 2, title: "XSS: Output Encoding + `HttpOnly` Cookies + Strict CSP", desc: "Blocks injected scripts from reading tokens or running in browsers", icon: "🔒", highlight: true }
    ]
  },
  "sb-secure-actuator-endpoints": {
    title: "Hardening Spring Boot Actuator Endpoints in Production",
    subtitle: "Exposing `/health` & `/prometheus` safely while blocking `/heapdump`/`/env`",
    steps: [
      { step: 1, title: "Minimize Exposure (`include: health,info,prometheus`)", desc: "Never expose `/env`, `/beans`, `/heapdump` publicly (secrets/PII leak!)", icon: "🚫" },
      { step: 2, title: "Isolate on Separate Management Port + Security Role", desc: "Bind management port (`8081`) internal-only inside VPC + require ADMIN/mTLS", icon: "🔐", highlight: true }
    ]
  },
  "sb-secrets-management-vault": {
    title: "Dynamic Database Secrets Rotation (`Spring Cloud Vault` / KMS)",
    subtitle: "Zero static passwords in `application.yml` or Git",
    steps: [
      { step: 1, title: "App Authenticates via K8s ServiceAccount / IAM Role", desc: "Zero hardcoded Vault root tokens on disk", icon: "🪪" },
      { step: 2, title: "Vault Generates Short-Lived Dynamic DB Credentials", desc: "Rotates leases automatically before expiry & refreshes HikariCP transparently", icon: "🔄", highlight: true }
    ]
  },
  "sb-dynamic-logging-actuator": {
    title: "Live Log-Level Flipping Without Pod Restarts (`/actuator/loggers`)",
    subtitle: "Enabling temporary DEBUG on a single lagging service package",
    steps: [
      { step: 1, title: "`POST /actuator/loggers/com.app.billing` -> `DEBUG`", desc: "Updates Logback `LoggerContext` in RAM instantaneously", icon: "🔧", highlight: true },
      { step: 2, title: "Capture `traceId` Diagnosis -> Revert Back to `INFO`", desc: "Avoids disk-filling log storms once root cause captured", icon: "🪵" }
    ]
  },
  "sb-mockmvc-testing": {
    title: "Spring `@WebMvcTest` MockMvc Controller Slice Flow",
    subtitle: "Testing HTTP routing, validation, JSON serialization & security filters in <1s",
    steps: [
      { step: 1, title: "Boots Web Layer Only (`@MockitoBean` Services)", desc: "Skips DB, Hikari, and Hibernate startup cleanly", icon: "⚡" },
      { step: 2, title: "`mockMvc.perform(post(...)).andExpect(status().isBadRequest())`", desc: "Verifies `@Valid` DTO errors, status codes, & Security rules", icon: "🧪", highlight: true }
    ]
  },
  "sb-phase1-junit-mockito": {
    title: "Test Pyramid Execution Speed: Mockito Unit (15ms) vs Slices vs `@SpringBootTest`",
    subtitle: "Choosing the lightest reliable test layer",
    steps: [
      { step: 1, title: "90% Pure JUnit 5 + `@ExtendWith(MockitoExtension.class)` (~15ms)", desc: "Tests constructor-injected domain logic with ZERO Spring Context", icon: "⚡", highlight: true },
      { step: 2, title: "8% `@WebMvcTest` / `@DataJpaTest` + Testcontainers (~1–3s)", desc: "Verifies real HTTP validation and real Postgres SQL/Flyway queries", icon: "🧪" },
      { step: 3, title: "2% Full `@SpringBootTest` End-to-End Integration", desc: "Validates complete wiring sparingly while sharing context configs cleanly", icon: "🏗️" }
    ]
  }
};
