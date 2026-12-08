import { Question } from "@/types";

export const sbFrameworkAdditions: Question[] = [
  {
    id: "sb-phase1-fw-vs-boot",
    question: "Compare Spring Framework vs Spring Boot—what exact problems did Boot solve, and what happens inside `@Configuration(proxyBeanMethods = true vs false)` and `BeanPostProcessor`?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Spring Framework provides core DI, AOP, and web building blocks, while Spring Boot adds Auto-Configuration, Starters, and an embedded server. In `@Configuration`, `proxyBeanMethods = true` proxies `@Bean` calls to enforce singletons, while `false` skips proxying for faster startup.",
      whyItExists:
        "Using Spring Framework alone requires manual XML or Java wiring, hand-matching compatible JAR versions, and deploying WAR files to external servers. Spring Boot automates that setup while exposing underlying hooks like `BeanPostProcessor` and `@Configuration` proxy modes when you need full control.",
      whatItIs:
        "Think of Spring Framework as the core engine and Spring Boot as the automated assembly layer on top:\n\n1. **Spring Framework (The Core Engine)**: Provides the IoC container (`ApplicationContext`—the registry that creates and wires beans), AOP (Aspect-Oriented Programming for cross-cutting concerns like transactions), Spring MVC, and JDBC abstractions.\n2. **Spring Boot (The Opinionated Layer)**: Sits *on top of* Spring Framework to add curated `spring-boot-starter-*` dependency bundles, `@EnableAutoConfiguration` (creates default beans based on classpath JARs), embedded Tomcat/Netty, and Actuator health metrics.\n3. **`@Configuration` Full Mode vs Lite Mode**:\n   • **Full Mode (`proxyBeanMethods = true`, default)**: Spring wraps your `@Configuration` class in a runtime CGLIB subclass (a **proxy**). If `orderFacade()` calls `this.metricsClient()` directly, the proxy intercepts it and returns the shared singleton bean.\n   • **Lite Mode (`proxyBeanMethods = false`)**: Skips CGLIB subclass generation for faster startup and lower memory. You simply inject `MetricsClient` as a method parameter (`orderFacade(MetricsClient client)`) instead of calling `this.metricsClient()`.",
      mentalModel:
        "Spring Framework is a crate of high-grade engine parts you assemble by hand. Spring Boot is a turnkey car delivered ready to drive—and `proxyBeanMethods = false` is a direct factory shortcut that skips wrapping config classes in extra proxy machinery when `@Bean` methods don't call each other directly.",
      internalWorking:
        "1. `ConfigurationClassPostProcessor` (a `BeanFactoryPostProcessor`) inspects `@Configuration` classes before beans are instantiated.\n2. In **Full Mode** (`proxyBeanMethods = true`), it generates a CGLIB subclass that intercepts direct `this.otherBean()` calls and looks up the existing singleton in `BeanFactory`.\n3. In **Lite Mode** (`proxyBeanMethods = false`), Spring skips CGLIB generation and resolves `@Bean` method parameters via standard dependency injection.\n4. Later, `BeanPostProcessor` implementations wrap created beans—for example, `AnnotationAwareAspectJAutoProxyCreator` wraps `@Transactional` beans in AOP proxies inside `postProcessAfterInitialization()`.",
      comparisonTable: {
        title: "Spring Framework vs Spring Boot",
        headers: ["Dimension", "Spring Framework", "Spring Boot"],
        rows: [
          ["Setup & Wiring", "Manual XML / explicit Java `@Bean` config", "Convention-over-configuration + Auto-Configuration"],
          ["Dependencies", "Developer aligns compatible Jackson/Hibernate versions", "`spring-boot-starter-*` BOM pins tested versions"],
          ["Deployment", "Package WAR into external Tomcat/Jetty", "Executable Fat JAR with embedded Tomcat/Undertow/Netty"],
          ["Production Ops", "Build health/metrics endpoints manually", "Actuator `/health`, `/metrics`, `/prometheus` out-of-the-box"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.*;

// Lite Mode skips CGLIB bytecode subclassing when @Bean methods accept parameters directly!
@Configuration(proxyBeanMethods = false)
public class FastInfraConfig {
    @Bean
    public MetricsClient metricsClient() { return new MetricsClient(); }

    // Inject parameter instead of calling metricsClient() directly -> safe in Lite Mode!
    @Bean
    public OrderFacade orderFacade(MetricsClient client) {
        return new OrderFacade(client);
    }

    // BeanPostProcessor hook runs around EVERY bean's @PostConstruct init!
    @Bean
    static BeanPostProcessor auditBpp() {
        return new BeanPostProcessor() {
            @Override
            public Object postProcessAfterInitialization(Object bean, String name) {
                // Spring AOP creates dynamic proxies right here (AnnotationAwareAspectJAutoProxyCreator)!
                return bean;
            }
        };
    }
}
record MetricsClient() {}
record OrderFacade(MetricsClient client) {}`,
        explanation:
          "Declaring `@Bean static BeanPostProcessor` prevents Spring from instantiating `FastInfraConfig` too early—ensuring post-processors are ready before normal application beans are created and wrapped in AOP or `@Async` proxies."
      },
      tradeoffs:
        "**Advantages of `proxyBeanMethods = false`**:\n• Faster application startup and lower Metaspace memory because no CGLIB proxy subclass is generated per configuration class.\n**Limitations / Pitfalls**:\n• Calling another `@Bean` method directly (`this.metricsClient()`) inside Lite Mode executes a plain Java method call and creates a **duplicate unmanaged instance** instead of returning the Spring singleton.",
      usedInProduction:
        "Every built-in Spring Boot `@AutoConfiguration` class uses `proxyBeanMethods = false` and passes dependencies as `@Bean` method parameters.",
      importantTakeaways: [
        "Spring Boot builds on top of Spring Framework—it automates setup rather than replacing Spring's core IoC container.",
        "`BeanFactoryPostProcessor` modifies `BeanDefinition` blueprints *before* beans are created; `BeanPostProcessor` wraps instantiated bean objects (such as AOP proxies).",
        "Always use method parameter injection between `@Bean` methods when `proxyBeanMethods = false` is set."
      ],
      followUpQuestions: [
        {
          "question": "Why does Spring recommend declaring `BeanPostProcessor` or `BeanFactoryPostProcessor` `@Bean` methods as `static`?",
          "answer": "Because post-processors must be instantiated very early in container startup. Marking the `@Bean` method `static` lets Spring create the post-processor without instantiating the surrounding `@Configuration` class prematurely."
        },
        {
          "question": "What breaks if `proxyBeanMethods = false` is set and `@Bean A` directly calls `this.beanB()`?",
          "answer": "Without a CGLIB proxy intercepting the call, `this.beanB()` runs as an ordinary Java method call and creates a brand-new unmanaged object instead of returning the container's shared singleton."
        }
      ],
      relatedTopics: [
        { title: "Bean Lifecycle & AOP Proxy Internals", id: "sb-bean-lifecycle" },
        { title: "How Auto-Configuration Works", id: "sb-auto-how-it-works" }
      ]
    }
  },
  {
    id: "sb-phase1-startup-events",
    question: "Trace all Spring Boot Startup Lifecycle Events (`ApplicationStartingEvent` to `ApplicationReadyEvent`) and compare `CommandLineRunner` vs `ApplicationRunner` vs `@EventListener`.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "`SpringApplication.run()` fires startup events in strict order from `ApplicationStartingEvent` (before anything loads) to `ApplicationReadyEvent` (once HTTP traffic is ready). `CommandLineRunner` and `ApplicationRunner` execute right after startup, while `@EventListener` reacts to events.",
      whyItExists:
        "Running cache warmups or external health checks inside `@PostConstruct` slows down bean creation and executes before the web server, security filters, or AOP proxies are fully ready. Using the right lifecycle event or runner ensures startup code runs only when the dependencies it needs are live.",
      whatItIs:
        "During `SpringApplication.run()`, Spring Boot publishes an ordered chain of events and then executes startup runners:\n\n1. **`ApplicationStartingEvent`**: Fires immediately at launch before properties or the container exist.\n2. **`ApplicationEnvironmentPreparedEvent`**: Fires once `application.yml`, OS environment variables, and active profiles are loaded (still before `ApplicationContext` exists).\n3. **`ApplicationContextInitializedEvent` & `ApplicationPreparedEvent`**: The container is created and bean definitions are loaded, but beans are not instantiated yet.\n4. **`ApplicationStartedEvent`**: The container has refreshed all beans and started the embedded web server, right before runners execute.\n5. **`CommandLineRunner` vs `ApplicationRunner`**: Both run right after `ApplicationStartedEvent`. `CommandLineRunner` passes raw `String... args`, whereas `ApplicationRunner` gives you parsed `ApplicationArguments` (`--env=prod`).\n6. **`ApplicationReadyEvent` (or `ApplicationFailedEvent`)**: Fires once all runners finish and the app is ready to serve live HTTP requests (or `ApplicationFailedEvent` if startup throws an exception).",
      mentalModel:
        "`@PostConstruct` runs while each brick is still being mortared into the wall. `ApplicationStartedEvent` means construction is done, `CommandLineRunner` sweeps the lobby, and `ApplicationReadyEvent` unlocks the front doors for customers.",
      internalWorking:
        "1. `SpringApplicationRunListeners` (implemented by `EventPublishingRunListener`) holds an internal `SimpleApplicationEventMulticaster` so it can broadcast early events before `ApplicationContext` exists.\n2. Because early events fire pre-context, `@EventListener` beans don't exist yet—only listeners registered via `SpringApplication.addListeners(...)` or `META-INF/spring.factories` receive them.\n3. Once the context refreshes, `callRunners()` sorts all `ApplicationRunner` and `CommandLineRunner` beans by `@Order` and runs them synchronously before publishing `ApplicationReadyEvent`.",
      flowDiagram: {
        title: "Spring Boot Startup Event Pipeline",
        subtitle: "Exact order of lifecycle events during `SpringApplication.run(...)`",
        steps: [
          { step: 1, title: "ApplicationStartingEvent", desc: "Triggered immediately before listeners/banner/Environment exist", icon: "🚀" },
          { step: 2, title: "ApplicationEnvironmentPreparedEvent", desc: "`application.yml` & profiles active (`EnvironmentPostProcessor` runs here)", icon: "📄" },
          { step: 3, title: "Context Created + Refreshed", desc: "`ApplicationPreparedEvent` -> Bean instantiation -> Embedded Tomcat starts", icon: "⚙️" },
          { step: 4, title: "ApplicationStartedEvent -> Runners -> ApplicationReadyEvent", desc: "Runners execute, then `ApplicationReadyEvent` signals Kubernetes/traffic readiness", icon: "✅", highlight: true }
        ]
      },
      codeDemo: {
        language: "java",
        code: `import org.springframework.boot.*;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
public class StartupHooks implements ApplicationRunner {
    @Override
    @Order(1)
    public void run(ApplicationArguments args) {
        // Parses structured --option=value flags cleanly vs raw String[] in CommandLineRunner!
        System.out.println("Parsed non-option args: " + args.getNonOptionArgs());
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onReady() {
        System.out.println("Context, HTTP server & caches ready for traffic!");
    }
}`,
        explanation:
          "An uncaught exception inside `ApplicationRunner` or `CommandLineRunner` aborts startup and triggers `ApplicationFailedEvent`. `ApplicationReadyEvent` lets you react once the HTTP server is live."
      },
      tradeoffs:
        "**Advantages**:\n• Clean separation between early environment setup, post-wiring runners, and traffic-ready hooks.\n**Limitations / Pitfalls**:\n• `@EventListener` beans cannot catch `ApplicationStartingEvent` or `ApplicationEnvironmentPreparedEvent` because those fire *before* `ApplicationContext` is created.\n• Blocking inside a synchronous runner delays Kubernetes readiness probes and can cause pod restarts.",
      usedInProduction:
        "Preloading static lookup tables after startup, validating required secrets via `EnvironmentPostProcessor`, or warming Redis caches asynchronously on `ApplicationReadyEvent`.",
      importantTakeaways: [
        "`ApplicationRunner` parses `--option=value` flags cleanly via `ApplicationArguments`, whereas `CommandLineRunner` receives raw `String... args`.",
        "Use `@Order` when multiple runners must execute in a guaranteed sequence.",
        "Early bootstrap events require `SpringApplication.addListeners(...)` or `META-INF/spring.factories`, not `@EventListener`."
      ],
      followUpQuestions: [
        {
          "question": "Why can't an `@EventListener` Spring bean receive `ApplicationEnvironmentPreparedEvent`?",
          "answer": "Because that event fires before the `ApplicationContext` is created and refreshed. Only listeners registered in `META-INF/spring.factories` or via `SpringApplication.addListeners(...)` receive it."
        },
        {
          "question": "Difference between `SmartInitializingSingleton.afterSingletonsInstantiated()` and `ApplicationReadyEvent`?",
          "answer": "`afterSingletonsInstantiated()` runs right after non-lazy singletons finish creating, *before* the embedded web server binds its port. `ApplicationReadyEvent` fires *after* the web server is up and all runners have finished."
        }
      ],
      relatedTopics: [
        { title: "SpringApplication.run() Internal Execution Flow", id: "sb-boot-run-flow" },
        { title: "CommandLineRunner vs ApplicationRunner", id: "sb-commandline-runner" }
      ]
    }
  }
];

export const sbRestAdditions: Question[] = [
  {
    id: "sb-phase1-rest-methods",
    question: "Compare HTTP `POST` vs `PUT` vs `PATCH` (Safety & Idempotency), REST Best Practices, and documenting APIs with OpenAPI / Swagger (`springdoc`).",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "`POST` creates a new resource and is not idempotent, `PUT` replaces an entire resource at a known URI idempotently, and `PATCH` updates only the fields you send. Use `springdoc-openapi-starter-webmvc-ui` to generate OpenAPI 3 and Swagger UI docs in Spring Boot 3.",
      whyItExists:
        "Confusing `PUT` with `PATCH` often causes clients to overwrite omitted fields with `null` in production, while misusing non-idempotent endpoints causes API gateways to create duplicate orders when retrying timed-out requests.",
      whatItIs:
        "HTTP defines two key guarantees for every method—**Safe** (read-only, changes no server state) and **Idempotent** (calling it 1 time or 10 times leaves the exact same final state):\n\n1. **`POST` (Not Safe, Not Idempotent)**: Creates a new subordinate resource (e.g., `POST /api/v1/orders`). Sending the same request twice creates two orders unless you enforce an `Idempotency-Key` header.\n2. **`PUT` (Not Safe, Idempotent)**: Performs a **full replacement** of the resource at a specific URI (`PUT /api/v1/orders/42`). Omitted fields are reset or nulled, and repeating the request leaves the exact same state.\n3. **`PATCH` (Not Safe, Conditionally Idempotent)**: Applies a **partial update** (such as changing only `shippingNote`). It is idempotent if you send absolute values (`{\"status\": \"PAID\"}`), but not idempotent if you send relative changes (`{\"addPoints\": 5}`).\n4. **OpenAPI 3 / Swagger (`springdoc`)**: Adding `springdoc-openapi-starter-webmvc-ui` inspects your `@RestController`, `@Operation`, and DTO validation annotations to publish `/v3/api-docs` and interactive `/swagger-ui.html`.",
      mentalModel:
        "Imagine updating a paper contract in a folder: `POST` prints and files a brand-new contract every time, `PUT` swaps out the entire contract with a new copy, and `PATCH` opens the existing contract and edits only line 3.",
      comparisonTable: {
        title: "HTTP REST Methods Matrix",
        headers: ["Method", "Purpose", "Safe?", "Idempotent?", "Typical Success Status"],
        rows: [
          ["GET", "Read resource representation", "Yes", "Yes", "200 OK"],
          ["POST", "Create resource / non-idempotent action", "No", "No (unless Idempotency-Key)", "201 Created (+ Location header)"],
          ["PUT", "Full resource replace / upsert at client ID", "No", "Yes", "200 OK or 204 No Content"],
          ["PATCH", "Partial update of fields", "No", "Depends on payload design", "200 OK or 204 No Content"],
          ["DELETE", "Remove resource at URI", "No", "Yes (state invariant)", "204 No Content"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderApiController {
    @Operation(summary = "Partially update order shipping note (OpenAPI 3)")
    @PatchMapping("/{id}")
    public ResponseEntity<Void> patchNote(@PathVariable Long id, @RequestBody PatchNoteDto dto) {
        // Only update fields explicitly present rather than overwriting nulls!
        return ResponseEntity.noContent().build();
    }
}
record PatchNoteDto(String note) {}`,
        explanation:
          "Use `springdoc-openapi-starter-webmvc-ui` (not the unmaintained Springfox Swagger 2 library) for Spring Boot 3 and Jakarta EE compatibility."
      },
      tradeoffs:
        "**Advantages**:\n• Clear method semantics let browsers, CDNs, and API gateways retry safe/idempotent requests automatically and generate accurate OpenAPI client SDKs.\n**Limitations / Pitfalls**:\n• In plain Java `PATCH` DTOs, a missing JSON key and an explicit `null` both deserialize to `null`—wrap nullable fields in `JsonNullable<T>` if callers need to clear fields explicitly.",
      usedInProduction:
        "API gateways automatically retry idempotent `GET`, `PUT`, and `DELETE` requests on 502/504 timeouts, while refusing automatic retries on `POST` unless an `Idempotency-Key` header deduplicates them.",
      importantTakeaways: [
        "Safe methods (`GET`, `HEAD`, `OPTIONS`) never mutate server state; idempotent methods (`GET`, `PUT`, `DELETE`) produce the same end state across retries.",
        "Return `201 Created` with a `Location: /api/v1/orders/{id}` header from `POST` resource creation endpoints.",
        "Use `springdoc-openapi-starter-webmvc-ui` for OpenAPI 3 documentation in Spring Boot 3."
      ],
      followUpQuestions: [
        {
          "question": "How do you safely handle partial `PATCH` updates where a caller wants to explicitly clear a field to `null` vs leave it unchanged?",
          "answer": "Wrap nullable DTO fields in `JsonNullable<T>` (`jackson-databind-nullable`). Calling `isPresent()` distinguishes an omitted key from an explicit `{\"note\": null}`."
        },
        {
          "question": "Should `PUT /orders/{id}` create a resource if `{id}` does not exist?",
          "answer": "Per HTTP RFC 9110, `PUT` can upsert at a client-supplied URI ID (returning `201 Created` on insert and `200`/`204` on overwrite), whereas `POST` lets the server assign the new resource ID."
        }
      ],
      relatedTopics: [
        { title: "RESTful API Best Practices", id: "sb-rest-1" },
        { title: "ResponseEntity & HTTP Status Codes", id: "sb-response-entity-status" }
      ]
    }
  },
  {
    id: "sb-phase1-rest-filter-sort",
    question: "How do you implement scalable Filtering (`JpaSpecificationExecutor`), Sorting & Pagination (`Page` vs `Slice` vs Cursor/Keyset) in Spring Boot?",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Use `JpaSpecificationExecutor` to combine dynamic REST query filters without repository method explosion. For pagination, `Page<T>` runs an extra `COUNT(*)`, `Slice<T>` fetches `size + 1` rows to detect a next page, and keyset cursors keep deep pages fast.",
      whyItExists:
        "Writing a dedicated Spring Data method for every filter combination explodes exponentially as search fields grow. Meanwhile, classic `OFFSET 500000` pagination forces the database to scan and discard 500,000 rows on every request and causes duplicate or skipped items when new rows are inserted.",
      whatItIs:
        "Combining dynamic JPA filtering with the right pagination strategy keeps search endpoints fast at scale:\n\n1. **Dynamic Filtering with `JpaSpecificationExecutor`**:\n   • A `Specification<T>` is a reusable rule built on the JPA Criteria API: `(root, query, cb) -> ...`.\n   • For a request like `GET /orders?status=PAID&minTotal=50`, you chain `Specification.where(hasStatus(status)).and(minAmount(min))`. Any predicate returning `null` is cleanly ignored.\n2. **`Page<T>` vs `Slice<T>` vs Keyset Cursor**:\n   • **`Page<T>`**: Returns items *plus* total count and total pages—meaning Hibernate runs **two queries** (`SELECT ... LIMIT 20` plus `SELECT COUNT(*)`), which gets slow on multi-million-row tables.\n   • **`Slice<T>`**: Requests `size + 1` rows (e.g., 21 rows for page size 20). If row 21 exists, `hasNext()` is `true`, avoiding `COUNT(*)` completely.\n   • **Keyset / Cursor Pagination**: Passes the last seen sort value (`WHERE id < :lastSeenId ORDER BY id DESC LIMIT 20`) so the database jumps directly via the B+ Tree index in **O(log N)** time even on page 10,000.",
      mentalModel:
        "`OFFSET 500000` makes the database walk past 500,000 houses on foot before reading 20. Keyset pagination teleports directly to `id < lastSeenId` using the index, like opening a book straight to a bookmark.",
      codeDemo: {
        language: "java",
        code: `import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.domain.*;

public class OrderSpecs {
    public static Specification<OrderEntity> hasStatus(String status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }
    public static Specification<OrderEntity> minAmount(Double min) {
        return (root, query, cb) -> min == null ? null : cb.greaterThanOrEqualTo(root.get("total"), min);
    }
}
// Usage in service:
// Specification<OrderEntity> spec = Specification.where(hasStatus(status)).and(minAmount(min));
// Slice<OrderEntity> slice = orderRepo.findAll(spec, PageRequest.of(page, 20, Sort.by("createdAt").descending()));`,
        explanation:
          "Returning `null` from a `Specification` lambda makes `Specification.where(...).and(...)` skip that optional filter criterion, and passing `Slice` avoids the extra `COUNT(*)` query."
      },
      tradeoffs:
        "**Advantages**:\n• Type-safe, composable filters with zero repository method explosion, and predictable query latency using `Slice` or Keyset cursors.\n**Limitations / Pitfalls**:\n• Never pass unsanitized `?sort=` fields straight from clients—whitelist allowed `Sort` properties so callers cannot trigger deep unindexed joins or runtime JPA property errors.\n• Keyset pagination cannot jump directly to arbitrary page numbers like 'Page 47'.",
      usedInProduction:
        "Admin dashboards needing numbered pages (`1..50`) use `Page` with `spring.data.web.pageable.max-page-size=100`, while infinite social feeds and mobile timelines use Keyset/Cursor pagination.",
      importantTakeaways: [
        "Switch from `Page<T>` to `Slice<T>` whenever 'Load More / Next' is enough—it eliminates the slow `SELECT COUNT(*)` query.",
        "Always enforce a hard `max-page-size` cap so clients cannot request `?size=1000000` and cause an `OutOfMemoryError`.",
        "Use Keyset pagination (`WHERE (created_at, id) < (:ts, :id)`) for deep-scrolling tables with millions of rows."
      ],
      followUpQuestions: [
        {
          "question": "Why does `SELECT ... OFFSET 500000 LIMIT 20` degrade linearly in PostgreSQL?",
          "answer": "Because the database still fetches and sorts the first 500,020 qualifying rows only to discard 500,000 before returning 20. A keyset cursor `WHERE (created_at, id) < (:ts, :id)` skips straight to the target index entry."
        },
        {
          "question": "How do you prevent `JOIN FETCH` + `Pageable` Hibernate in-memory pagination OOM (`HHH90003004`)?",
          "answer": "Fetch paginated IDs only in the first query (`Page<Long>`), then load the full entity graph with `WHERE o.id IN :ids` using `@EntityGraph` or `JOIN FETCH`."
        }
      ],
      relatedTopics: [
        { title: "Spring Data JPA Pagination & Sorting", id: "sb-jpa-pagination-sorting" },
        { title: "Derived Queries vs JPQL vs Native SQL", id: "sb-derived-queries-jpql" }
      ]
    }
  }
];

export const sbJpaAdditions: Question[] = [
  {
    id: "sb-phase1-jpa-ids",
    question: "Compare JPA vs Hibernate, and explain `@Id` Generation Strategies (`IDENTITY` vs `SEQUENCE` vs `TABLE` vs `UUID`)—why does `IDENTITY` disable JDBC Batching?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "JPA is the Java persistence specification, and Hibernate is its default implementation in Spring Boot. For `@Id`, `IDENTITY` disables JDBC batch inserts because the database assigns each ID immediately, whereas `SEQUENCE` pre-allocates IDs in memory so Hibernate can batch inserts cleanly.",
      whyItExists:
        "Bulk import jobs configured with `hibernate.jdbc.batch_size=50` silently fall back to thousands of slow individual `INSERT` round-trips when entities use `GenerationType.IDENTITY`.",
      whatItIs:
        "Understanding the spec vs provider split and primary-key generation rules saves massive database round-trips:\n\n1. **JPA vs Hibernate**: **JPA** (`jakarta.persistence.*`) defines standard annotations and interfaces like `@Entity` and `EntityManager`. **Hibernate** is the engine that actually generates SQL, manages dirty checking, and talks to JDBC.\n2. **`IDENTITY` (Auto-Increment)**: The database assigns the ID only when the `INSERT` runs. Because Hibernate needs every entity's ID inside its Persistence Context right away, it cannot queue inserts—**JDBC batching is silently disabled**.\n3. **`SEQUENCE` (Best for PostgreSQL / Oracle)**: Hibernate calls `nextval` once to reserve a block of 50 IDs (`allocationSize = 50`), assigns IDs in Java memory, and sends all 50 `INSERT` statements in one JDBC batch.\n4. **`UUID`**: Generates IDs client-side in Java before any SQL runs (batching works!). Prefer time-ordered **UUIDv7** over random **UUIDv4** so database B+ Tree indexes append sequentially instead of fragmenting.\n5. **`TABLE`**: Emulates sequences using a separate table with row locks—avoid it due to lock contention.",
      mentalModel:
        "`IDENTITY` asks the warehouse clerk for one serial number at a time at the register. `SEQUENCE` with `allocationSize = 50` grabs a roll of 50 pre-numbered stickers up front and packs all 50 boxes onto one truck.",
      internalWorking:
        "1. When `em.persist(entity)` is called on an `IDENTITY` entity, Hibernate detects `PostInsertIdentifierGenerator` and flushes the `INSERT` immediately to read `Statement.getGeneratedKeys()`.\n2. On a `SEQUENCE` entity with `allocationSize = 50`, Hibernate's `pooled` optimizer runs a single `SELECT nextval('invoices_seq')` (which increments by 50 in Postgres), reserves `[nextval - 49 .. nextval]` in memory, and buffers all `INSERT`s until flush.\n3. Random `UUIDv4` inserts scatter across random B+ Tree leaf pages, causing frequent page splits and buffer-pool cache misses; `UUIDv7` embeds a millisecond timestamp prefix so inserts stay monotonic.",
      comparisonTable: {
        title: "JPA @Id Generation Strategies Comparison",
        headers: ["Strategy", "JDBC Batching?", "Round-Trips (100 rows)", "Best For"],
        rows: [
          ["IDENTITY", "DISABLED (inserts run immediately on persist)", "100 separate INSERTs", "Simple single-row MySQL inserts"],
          ["SEQUENCE (alloc=50)", "ENABLED (pooled hi/lo IDs)", "2 sequence calls + 2 batch INSERTs", "PostgreSQL, Oracle, high-throughput services"],
          ["UUID (v4 random / v7 ordered)", "ENABLED (assigned in Java)", "0 ID calls + batched INSERTs", "Distributed sharded DBs (prefer UUIDv7 for index locality)"],
          ["TABLE", "Row-locks separate sequence table", "Worst contention", "Legacy DBs without sequences (AVOID!)"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `import jakarta.persistence.*;

@Entity
@Table(name = "invoices")
public class InvoiceEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "inv_seq_gen")
    @SequenceGenerator(name = "inv_seq_gen", sequenceName = "invoices_seq", allocationSize = 50)
    private Long id;
    // Remember: Postgres CREATE SEQUENCE invoices_seq INCREMENT BY 50 must match allocationSize=50!
}`,
        explanation:
          "Hibernate's `pooled` optimizer reserves blocks of 50 IDs in one `nextval` database call, assigns IDs in Java memory, and batches all `INSERT`s together at transaction flush."
      },
      tradeoffs:
        "**Advantages**:\n• `SEQUENCE` with `allocationSize = 50` gives 10x–50x faster bulk inserts with minimal database round-trips.\n**Limitations / Pitfalls**:\n• Your database sequence `INCREMENT BY` must match `allocationSize`—if Postgres increments by 1 while Hibernate uses `allocationSize = 50`, concurrent pods collide with duplicate key errors.\n• Random `UUIDv4` primary keys bloat MySQL InnoDB clustered indexes through random page splits; use **UUIDv7 / ULID** when distributed IDs are required.",
      usedInProduction:
        "High-throughput PostgreSQL services pair `GenerationType.SEQUENCE` (`allocationSize = 50`) with `hibernate.jdbc.batch_size=50` and `hibernate.order_inserts=true`.",
      importantTakeaways: [
        "`IDENTITY` silently disables Hibernate JDBC batch inserts; use `SEQUENCE` for high-throughput Postgres or Oracle workloads.",
        "Always match the database `INCREMENT BY` value to `@SequenceGenerator(allocationSize = ...)`.",
        "Prefer time-ordered `UUIDv7` over random `UUIDv4` to preserve B+ Tree index locality."
      ],
      followUpQuestions: [
        {
          "question": "Why does `allocationSize = 50` in `@SequenceGenerator` require `INCREMENT BY 50` on the DB Sequence?",
          "answer": "Hibernate's `pooled` optimizer subtracts 49 from the returned sequence value to allocate `[nextval - 49 .. nextval]`. If the database increments by 1, multiple app instances assign overlapping ID ranges and fail with duplicate primary key errors."
        },
        {
          "question": "Why is time-ordered `UUIDv7` vastly better than `UUIDv4` as a MySQL/Postgres clustered Primary Key?",
          "answer": "Random `UUIDv4` inserts land on scattered B+ Tree pages, causing heavy disk I/O and page splits. `UUIDv7` starts with a chronological timestamp so new rows append sequentially to the right edge of the index."
        }
      ],
      relatedTopics: [
        { title: "JDBC Statement vs PreparedStatement & Batching", id: "java-adv-5" },
        { title: "JPA Entity Lifecycle & Persistence Context", id: "sb-phase1-jpa-ctx" }
      ]
    }
  },
  {
    id: "sb-phase1-jpa-rels",
    question: "Master JPA Relationships (`@OneToOne`, `@OneToMany`, `@ManyToMany`), `CascadeType`, `orphanRemoval`, and why `@ManyToMany` `List` deletes ALL rows!",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Always switch `@ManyToOne` and `@OneToOne` from their default `EAGER` fetch to `FetchType.LAZY`, and use `mappedBy` on `@OneToMany` so Hibernate does not create an extra join table. On `@ManyToMany`, use `Set<>` instead of `List<>` to prevent delete-all-and-reinsert queries.",
      whyItExists:
        "Hibernate's default fetch modes and collection mappings catch almost every team off guard—causing N+1 query storms, unexpected join tables, and accidental cascade deletions of shared records.",
      whatItIs:
        "Three core rules keep JPA entity relationships fast and predictable:\n\n1. **Override `EAGER` Defaults (`@ManyToOne`, `@OneToOne`)**: JPA sets `@ManyToOne` and `@OneToOne` to `FetchType.EAGER` by default, loading parent rows even when you don't need them. Always declare `fetch = FetchType.LAZY`.\n2. **Owning Side & `mappedBy` (`@OneToMany`)**: The foreign key (`order_id`) lives on the `OrderItem` table, making `OrderItem` the **owning side**. Setting `mappedBy = \"order\"` on `OrderEntity` tells Hibernate not to generate a redundant middle join table. Always keep both sides in sync with helper methods like `addItem()`.\n3. **`CascadeType.REMOVE` vs `orphanRemoval = true`**: `CascadeType.REMOVE` deletes child rows only when you delete the parent (`repo.delete(order)`). `orphanRemoval = true` *also* deletes a child row if you merely remove it from the collection (`order.getItems().remove(0)`).\n4. **`@ManyToMany` Needs `Set<>`, Not `List<>`**: Removing 1 tag from a `List<Tag>` causes Hibernate to `DELETE` every join row for that parent and re-insert `N - 1` rows; using `Set<>` executes a single targeted `DELETE`.",
      mentalModel:
        "Unidirectional `@OneToMany` without `mappedBy` is like two departments refusing to talk directly and hiring a middleman join table. Meanwhile, `@MapsId` fuses a 1-to-1 child directly onto the parent's primary key so Hibernate never needs an extra query to check if the child exists.",
      internalWorking:
        "1. Hibernate backs a `@ManyToMany List<T>` with a `PersistentBag` that has no unique key semantics, so on element removal it issues `DELETE FROM join_table WHERE parent_id = ?` followed by `N - 1` `INSERT` statements.\n2. Using `Set<T>` (`PersistentSet`) lets Hibernate identify the exact `(parent_id, child_id)` pair and emit one `DELETE`.\n3. A non-owning `@OneToOne(mappedBy = ...)` lacks the foreign key column on the parent table, so Hibernate cannot decide whether the Java field should be `null` or a lazy proxy without querying the child table—sharing the primary key via `@MapsId` solves this.",
      codeDemo: {
        language: "java",
        code: `@Entity
class OrderEntity {
    @Id private Long id;

    // orphanRemoval=true deletes OrderItem from DB if removed from collection (order.removeItem(item))
    // mappedBy makes OrderItem the owning FK side (NO extra join table!)
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private java.util.List<OrderItem> items = new java.util.ArrayList<>();

    public void addItem(OrderItem item) {
        items.add(item);
        item.setOrder(this); // Keep bidirectional object graph in sync!
    }
}

@Entity
class OrderItem {
    @Id private Long id;
    @ManyToOne(fetch = FetchType.LAZY) // Override EAGER default!
    @JoinColumn(name = "order_id", nullable = false)
    private OrderEntity order;
    public void setOrder(OrderEntity o) { this.order = o; }
}`,
        explanation:
          "`CascadeType.REMOVE` deletes children only when the parent entity itself is deleted (`repo.delete(order)`). `orphanRemoval = true` also deletes a child when it is removed from the parent's list (`order.getItems().remove(0)`)."
      },
      tradeoffs:
        "**Advantages**:\n• Proper lazy loading and `mappedBy` keep queries lean and tables normalized.\n**Limitations / Pitfalls**:\n• Never put `CascadeType.ALL` or `CascadeType.REMOVE` on `@ManyToOne` or `@ManyToMany`—deleting one `Order` must never cascade-delete a shared `Customer` or `Product`.\n• Bidirectional `@OneToMany` collections load poorly at huge sizes (10,000+ items); query children directly with a paginated repository method instead.",
      usedInProduction:
        "Senior teams prefer unidirectional `@ManyToOne(fetch = FetchType.LAZY)` on child entities paired with repository queries (`findByOrderId`), or `@MapsId` for true 1-to-1 extensions like `UserProfile` sharing `User.id`.",
      importantTakeaways: [
        "Always override `@ManyToOne` and `@OneToOne` from default `EAGER` to `FetchType.LAZY`.",
        "Use `Set<>` (or an explicit join `@Entity`) instead of `List<>` on `@ManyToMany` to prevent delete-all-and-reinsert SQL.",
        "Use `@MapsId` on `@OneToOne` associations so lazy loading works without extra lookup queries."
      ],
      followUpQuestions: [
        {
          "question": "Why does a non-owning `@OneToOne(mappedBy = ...)` trigger an extra SQL query even when marked `FetchType.LAZY`?",
          "answer": "Because the foreign key column sits on the child table, Hibernate cannot know whether to assign `null` or a lazy proxy to the parent field without querying the child table first. Sharing the primary key with `@MapsId` eliminates this extra query."
        },
        {
          "question": "What happens when removing 1 element from a `@ManyToMany List<Tag>` in Hibernate?",
          "answer": "Hibernate deletes all join-table rows for that parent ID and re-inserts the remaining `N - 1` rows. Replacing `List<>` with `Set<>` makes Hibernate delete only the single removed row."
        }
      ],
      relatedTopics: [
        { title: "Fixing the N+1 Query Problem", id: "sb-n-plus-1-problem" },
        { title: "LazyInitializationException Root Cause", id: "sb-lazy-initialization-exception" }
      ]
    }
  },
  {
    id: "sb-phase1-jpa-ctx",
    question: "Explain the JPA Persistence Context (L1 Cache), Dirty Checking internals, and `EntityManager` (`persist` vs `merge`, `flush` vs `commit`) vs `JpaRepository`.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "The Persistence Context is Hibernate's transaction-scoped first-level cache that tracks managed entities and their original field snapshots. At flush or commit, Dirty Checking diffs current values against those snapshots and runs `UPDATE` SQL automatically—no `save()` needed.",
      whyItExists:
        "Without understanding the Persistence Context, developers accidentally lose updates by mutating a detached object after calling `merge()`, or trigger `OutOfMemoryError` in batch jobs by accumulating 100,000 entity snapshots in memory.",
      whatItIs:
        "The Persistence Context (`EntityManager` / Hibernate `Session`) manages entity state throughout a transaction:\n\n1. **First-Level (L1) Cache**: Calling `findById(42L)` twice inside the same transaction hits the database only once and returns the exact same Java object reference (`a == b`).\n2. **The 4 Entity Lifecycle States**:\n   • **Transient**: Brand-new object created with `new OrderEntity()`, not yet known to JPA.\n   • **Managed**: Tracked by the Persistence Context; setter changes persist automatically.\n   • **Detached**: Once the transaction closes (or `em.clear()` runs), the object is no longer tracked.\n   • **Removed**: Marked for `DELETE` via `em.remove()`.\n3. **Dirty Checking (Concrete Trace)**: When `orderRepo.findById(42L)` loads an order with `status = \"NEW\"`, Hibernate saves a snapshot `[\"NEW\"]`. When you call `order.setStatus(\"SHIPPED\")`, Hibernate detects the diff at flush/commit and emits `UPDATE orders SET status = 'SHIPPED' WHERE id = 42`.\n4. **`persist()` vs `merge()`, `flush()` vs `commit()`**: `persist(entity)` makes a new transient object managed (`void`). `merge(detached)` copies state onto a managed instance and *returns* that managed copy—you must mutate the returned object, not the detached input. `flush()` sends SQL to the DB (still rollback-able); `commit()` flushes and permanently commits the transaction.",
      mentalModel:
        "Think of the Persistence Context as an accountant holding a photocopy of every file pulled during a meeting. When you finish (`flush` or `commit`), the accountant compares your edited pages against the photocopies in red ink (Dirty Checking) and mails only the changed lines to the database.",
      internalWorking:
        "1. On load, Hibernate stores the entity in `StatefulPersistenceContext` (`entitiesByKey` map) along with an `EntityEntry` containing `Object[] loadedState` (the original field snapshot).\n2. Under `FlushModeType.AUTO` (default), Hibernate runs dirty checking before transaction commit *and* right before JPQL/Criteria queries touching the same table so queries see uncommitted changes.\n3. Marking a service method `@Transactional(readOnly = true)` instructs Spring/Hibernate to switch to `FlushMode.MANUAL` and skip creating `loadedState` snapshots—cutting heap usage and flush CPU time.",
      codeDemo: {
        language: "java",
        code: `@Transactional
public void updateStatus(Long id) {
    // 1. Loaded into Persistence Context (1st-Level Cache + Snapshot created)
    OrderEntity order = orderRepo.findById(id).orElseThrow();
    order.setStatus("SHIPPED");
    // NO orderRepo.save(order) needed! Dirty Checking runs automatically on flush/commit!
}

// TRAP: Modifying detached entity passed to merge()!
public OrderEntity safeMerge(EntityManager em, OrderEntity detached) {
    OrderEntity managed = em.merge(detached);
    managed.setNote("Updated"); // CORRECT: Mutate returned 'managed' reference, NOT 'detached'!
    return managed;
}`,
        explanation:
          "`flush()` pushes pending SQL statements to the database inside the active transaction (which can still roll back), while `commit()` flushes first and permanently finalizes the transaction."
      },
      tradeoffs:
        "**Advantages**:\n• Eliminates redundant database reads within a transaction and removes manual `UPDATE` boilerplate.\n**Limitations / Pitfalls**:\n• Hibernate keeps a duplicate `Object[]` snapshot per loaded entity in heap memory. Batch loops updating 100,000 rows in one transaction will throw `OutOfMemoryError` unless you periodically call `entityManager.flush(); entityManager.clear();`.\n• Read queries without `@Transactional(readOnly = true)` still allocate snapshots unnecessarily.",
      usedInProduction:
        "Spring Data's `SimpleJpaRepository` delegates directly to `EntityManager`—calling `save(entity)` invokes `em.persist(entity)` when the ID is new, or `em.merge(entity)` when detached.",
      importantTakeaways: [
        "`@Transactional(readOnly = true)` sets Hibernate `FlushMode.MANUAL` and skips dirty-check snapshots, saving RAM and CPU on read endpoints.",
        "Always call `em.flush()` and `em.clear()` after each chunk in large batch update loops.",
        "Always use the reference returned by `em.merge()` or `repo.save()`—never keep mutating the original detached object."
      ],
      followUpQuestions: [
        {
          "question": "How does `@Transactional(readOnly = true)` boost Hibernate read performance?",
          "answer": "It switches Hibernate's `FlushMode` to `MANUAL` and skips storing dirty-checking snapshot copies of loaded entities, reducing memory allocation and flush time. It also lets routing data sources direct queries to Read Replicas."
        },
        {
          "question": "When does Hibernate trigger automatic Dirty Checking (`flush`) before transaction commit?",
          "answer": "Under `FlushModeType.AUTO`, Hibernate flushes right before executing a JPQL or Criteria query that touches affected tables so the query sees your in-memory changes consistently within the same transaction."
        }
      ],
      relatedTopics: [
        { title: "JPA Entity Lifecycle Transitions", id: "sb-jpa-entity-lifecycle" },
        { title: "Hibernate L1 vs L2 Cache", id: "sb-l1-vs-l2-cache" }
      ]
    }
  },
  {
    id: "sb-phase1-jpa-tx",
    question: "What are `@Transactional` Rollback Rules (Checked vs Unchecked, `rollbackFor`, `noRollbackFor`), and what happens if you catch an exception inside `@Transactional`?",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Scenario-Based",
    answer: {
      quickAnswer:
        "By default, `@Transactional` rolls back only on unchecked exceptions (`RuntimeException`, `Error`) and commits on checked exceptions. Catching a `RuntimeException` from a shared `REQUIRED` inner bean still aborts at commit with `UnexpectedRollbackException`.",
      whyItExists:
        "Spring's default rollback rules lead to two notorious production bugs: partial database commits when a checked `IOException` occurs, and unexpected `UnexpectedRollbackException` crashes when an outer service catches an exception from an inner `@Transactional` bean.",
      whatItIs:
        "Spring's `TransactionInterceptor` proxy decides whether to commit or roll back based on where an exception happens and what type it is:\n\n1. **Unchecked vs Checked Rule**: Historically mirroring EJB rules, Spring rolls back automatically on `RuntimeException` and `Error`, but **commits** on checked exceptions like `IOException` or `SQLException` unless you add `@Transactional(rollbackFor = Exception.class)`.\n2. **Customizing with `rollbackFor` / `noRollbackFor`**: Use `rollbackFor = Exception.class` for full safety, and `noRollbackFor` for non-fatal business exceptions where you still want an audit row saved.\n3. **Catching Inside the Same Method**: If you `try/catch` and swallow a `RuntimeException` inside the annotated method itself, the AOP proxy never sees the exception—so the transaction **commits** partial work.\n4. **The `REQUIRED` Poisoning Trap (`UnexpectedRollbackException`)**: When `OuterService` (`REQUIRED`) calls `InnerService` (`REQUIRED`), both share one physical DB transaction. If `InnerService` throws an uncaught `RuntimeException`, the inner proxy marks the shared transaction `rollbackOnly = true` as the exception exits. Even if `OuterService` catches it and tries to finish normally, commit fails with `UnexpectedRollbackException`.",
      mentalModel:
        "An outer `REQUIRED` method and an inner `REQUIRED` method share a single bank vault transaction. If an uncaught `RuntimeException` escapes through the inner proxy door, Spring stamps `ROLLBACK ONLY` on the vault—so even if the outer caller catches the error and says 'commit anyway', the vault refuses at the end.",
      internalWorking:
        "1. Every external call to a `@Transactional` bean passes through Spring's `TransactionInterceptor` AOP proxy.\n2. When an exception escapes the target method, `RuleBasedTransactionAttribute.rollbackOn(ex)` checks `rollbackFor`/`noRollbackFor` rules (defaulting to `ex instanceof RuntimeException || ex instanceof Error`).\n3. If an inner `REQUIRED` proxy participates in an existing transaction (`isNewTransaction() == false`) and sees a rollback-triggering exception, `AbstractPlatformTransactionManager` sets `globalRollbackOnly = true` on the shared `TransactionStatus` before rethrowing.",
      codeDemo: {
        language: "java",
        code: `@Service
public class BillingService {
    // 1. Default rolls back ONLY on RuntimeException/Error -> CheckedException would COMMIT!
    // FIX: Add rollbackFor = Exception.class
    @Transactional(rollbackFor = Exception.class, noRollbackFor = WarningAuditException.class)
    public void invoice() throws Exception {
        saveInvoiceRow();
        throw new java.io.IOException("PDF storage down"); // Rolls back cleanly because rollbackFor!
    }

    // 2. Solving nested partial failure without poisoning outer transaction:
    // Mark inner audit method @Transactional(propagation = Propagation.REQUIRES_NEW)
    // OR catch inside the inner method BEFORE its proxy boundary sees the RuntimeException!
}`,
        explanation:
          "Wrapping `try { nestedService.risky(); } catch (RuntimeException ignored) {}` around a `REQUIRED` bean still fails the outer commit unless `risky()` uses `REQUIRES_NEW` or catches the error inside itself before reaching its proxy."
      },
      tradeoffs:
        "**Advantages**:\n• Declarative rollback boundaries keep transaction plumbing out of business code.\n**Limitations / Pitfalls**:\n• Never keep slow external HTTP, Kafka, or SMTP calls inside `@Transactional`—slow network I/O holds HikariCP database connections and row locks open until timeout. Use the **Transactional Outbox Pattern** instead.",
      usedInProduction:
        "Teams standardize on `@Transactional(rollbackFor = Exception.class)` across service layers and inspect `TransactionAspectSupport.currentTransactionStatus().isRollbackOnly()` when diagnosing unexpected rollbacks.",
      importantTakeaways: [
        "Default `@Transactional` rolls back on `RuntimeException`/`Error` and commits on checked exceptions (`Exception`) unless `rollbackFor = Exception.class` is set.",
        "Catching a `RuntimeException` from an inner `REQUIRED` bean still triggers `UnexpectedRollbackException` because the shared transaction was marked `rollbackOnly`.",
        "Use `Propagation.REQUIRES_NEW` on a separate bean (or catch inside the inner bean) when an inner failure should not abort the outer transaction."
      ],
      followUpQuestions: [
        {
          "question": "Why did an inner method throwing `RuntimeException` cause `UnexpectedRollbackException` even though the outer `@Transactional` caught it?",
          "answer": "Because both methods joined the same physical transaction (`Propagation.REQUIRED`), and Spring's inner proxy marked `globalRollbackOnly = true` when the `RuntimeException` crossed the inner proxy boundary."
        },
        {
          "question": "How do you run a compensating audit log save reliably even when the main business transaction rolls back?",
          "answer": "Place the audit save on a separate Spring bean annotated with `@Transactional(propagation = Propagation.REQUIRES_NEW)` so it suspends the outer transaction and commits in its own independent database transaction."
        }
      ],
      relatedTopics: [
        { title: "Transaction Propagation Modes (REQUIRED vs REQUIRES_NEW)", id: "sb-transaction-propagation" },
        { title: "@Transactional Self-Invocation Trap", id: "sb-transactional-self-invocation" }
      ]
    }
  }
];

export const sbSecurityAndOpsAdditions: Question[] = [
  {
    id: "sb-phase1-sec-pwd",
    question: "How do `PasswordEncoder` / `BCrypt`, JWT Refresh Token Rotation, and OAuth2 vs OpenID Connect (OIDC) work together in Spring Security 6?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Spring Security hashes passwords with salted algorithms like `BCrypt` or `Argon2` to slow brute-force attacks. OAuth 2.0 issues `Access Tokens` for API authorization, OpenID Connect adds `ID Tokens` for identity, and Refresh Token Rotation catches stolen tokens.",
      whyItExists:
        "Fast hashes like SHA-256 can be cracked at billions of guesses per second on GPUs, and stateless JWT access tokens cannot be revoked immediately after theft without short expirations paired with rotating refresh tokens.",
      whatItIs:
        "Modern Spring Security 6 authentication combines three layers:\n\n1. **Adaptive Password Hashing (`BCrypt` / `Argon2`)**: `BCryptPasswordEncoder` generates a unique random 128-bit **Salt** per user (defeating precomputed rainbow tables) and applies a tunable cost factor (`strength = 10..12`) so each check takes ~100–250ms.\n2. **OAuth 2.0 vs OpenID Connect (OIDC)**:\n   • **OAuth 2.0** handles **Authorization** ('what can this app access?') by issuing an `Access Token` containing scopes.\n   • **OIDC** layers **Authentication** ('who is the user?') on top of OAuth 2.0 by adding a signed JWT **`ID Token`** (`sub`, `iss`, `email`) and `/userinfo`.\n3. **JWT Refresh Token Rotation**: Issue short-lived Access JWTs (`5–15 min`) paired with an opaque single-use Refresh Token stored hashed in Redis/DB. Each refresh issues a brand-new Access + Refresh pair and invalidates the old one; if a previously used Refresh Token is replayed (**reuse detection**), the server revokes the entire token family.",
      mentalModel:
        "An Access Token is a 15-minute visitor badge checked offline at each door by its signature. A Refresh Token is a one-time paper voucher exchanged at the security desk for a fresh badge and a new voucher—if someone tries to reuse an old voucher, security immediately revokes the whole session.",
      comparisonTable: {
        title: "OAuth2 vs OpenID Connect (OIDC)",
        headers: ["Dimension", "OAuth 2.0", "OpenID Connect (OIDC)"],
        rows: [
          ["Core Purpose", "Delegated Authorization ('Can App X read my Drive?')", "Authentication + Identity ('Who signed in?')"],
          ["Primary Token", "Access Token (JWT or opaque; intended for APIs)", "`ID Token` (always JWT with `sub`, `iss`, `aud`) + Access Token"],
          ["Standard Endpoints", "`/authorize`, `/token`", "Adds `/userinfo` & `/.well-known/openid-configuration`"],
          ["Spring Security Setup", "`oauth2ResourceServer().jwt()`", "`oauth2Login()` with `openid` scope"]
        ]
      },
      codeDemo: {
        language: "java",
        code: `import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AuthCryptoConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        // Strength 12 (~250ms per hash): slow enough to thwart offline GPU cracking!
        // Or PasswordEncoderFactories.createDelegatingPasswordEncoder() -> {bcrypt}$2a$10$...
        return new BCryptPasswordEncoder(12);
    }
}`,
        explanation:
          "`DelegatingPasswordEncoder` prefixes stored hashes with `{bcrypt}...` or `{argon2}...`, allowing your app to upgrade hashing algorithms smoothly over time without locking out existing users."
      },
      tradeoffs:
        "**Advantages**:\n• Short-lived JWTs allow fast stateless API verification while Refresh Token Rotation limits the blast radius of stolen tokens.\n**Limitations / Pitfalls**:\n• Setting BCrypt strength above 12–13 burns heavy CPU during login spikes, creating a denial-of-service risk.\n• Refresh tokens stored in browser `localStorage` can be stolen via XSS—keep them in `HttpOnly; Secure; SameSite=Strict` cookies or a Backend-for-Frontend (BFF).",
      usedInProduction:
        "Keycloak, Auth0, and AWS Cognito act as OIDC Identity Providers issuing `ID Token`, `Access Token`, and rotating `Refresh Token` pairs to BFF gateways and Spring `oauth2ResourceServer` microservices.",
      importantTakeaways: [
        "OAuth 2.0 = Authorization (`Access Token`); OIDC = Authentication (`ID Token`).",
        "Client apps inspect `ID Token` for user identity; backend APIs validate `Access Token` (`aud` and `scope`).",
        "Store hashed Refresh Tokens in Redis/DB with reuse detection, and deliver them to web browsers in `HttpOnly; Secure; SameSite=Strict` cookies."
      ],
      followUpQuestions: [
        {
          "question": "Why does `BCrypt` reject or truncate passwords past 72 bytes?",
          "answer": "Classic `BCrypt` only processes up to 72 UTF-8 bytes of input. Modern `Argon2id` (`Argon2PasswordEncoder`) removes this length limit and resists GPU and ASIC cracking even more effectively."
        },
        {
          "question": "How should Refresh Tokens be transmitted to browser SPAs vs Mobile apps?",
          "answer": "For web SPAs, store Refresh Tokens inside `HttpOnly; Secure; SameSite=Strict` cookies (or isolate tokens inside a BFF Gateway) so JavaScript XSS attacks cannot read or exfiltrate them."
        }
      ],
      relatedTopics: [
        { title: "JWT Stateless Auth Flow in Spring Security", id: "sb-jwt-authentication-flow" },
        { title: "OAuth2 Resource Server vs Client Login", id: "sb-oauth2-resource-server" }
      ]
    }
  },
  {
    id: "sb-phase1-spring-batch",
    question: "Explain Spring Batch Architecture (`Job`, `Step`, `ItemReader`, `ItemProcessor`, `ItemWriter`), Chunk-Oriented Processing & Fault Tolerance.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Spring Batch processes massive datasets in fixed-size chunks (`Job -> Step -> ItemReader -> ItemProcessor -> ItemWriter`) without loading everything into memory. Each chunk commits in one transaction and records a checkpoint so crashed jobs resume right where they stopped.",
      whyItExists:
        "A naive `@Scheduled` job that loads 1 million rows into a `List<Order>` crashes with `OutOfMemoryError`, and if it fails halfway through, restarting from zero sends duplicate invoices or emails.",
      whatItIs:
        "Spring Batch breaks finite bulk jobs into restartable, memory-bounded stages:\n\n1. **Core Components**: `JobLauncher` starts a `Job`, which contains one or more `Step`s. Every execution state is saved in `JobRepository` metadata tables (`BATCH_JOB_EXECUTION`, `BATCH_STEP_EXECUTION`).\n2. **Chunk-Oriented Loop (Example with `chunkSize = 500`)**:\n   • **`ItemReader`**: Streams items one by one (e.g., via a database cursor or paged query) until 500 items are collected.\n   • **`ItemProcessor` (Optional)**: Transforms or validates each item; returning `null` cleanly filters that record out.\n   • **`ItemWriter`**: Receives the entire 500-item batch and writes them in **one single database transaction**, then saves a checkpoint.\n3. **Fault Tolerance (`retry` & `skip`)**: You can automatically retry transient database errors (`retryLimit(3)`) and skip malformed CSV rows (`skipLimit(20)`) instead of failing the whole job.",
      mentalModel:
        "Imagine moving 100,000 bricks across a river with a 500-brick wheelbarrow (`chunkSize = 500`): you load 500 bricks (`Reader`), paint them (`Processor`), unload all 500 and stamp your logbook (`Writer + commit`). If a storm hits at trip #43, you resume from trip #43 instead of trip #1.",
      internalWorking:
        "1. `ChunkOrientedTasklet` executes inside a `RepeatTemplate` loop, calling `ItemReader.read()` `chunkSize` times and buffering results in a `Chunk<I>`.\n2. It passes each item through `ItemProcessor.process()` and hands the resulting `Chunk<O>` to `ItemWriter.write()` within a single `PlatformTransactionManager` transaction.\n3. After `write()` succeeds, `JobRepository` updates `ExecutionContext` with the read count/offset before committing.\n4. If `write()` throws a skippable exception, Spring Batch rolls back the chunk and switches to **scan mode**—re-running items one-by-one in separate transactions to isolate and skip only the single bad record.",
      flowDiagram: {
        title: "Spring Batch Chunk-Oriented Transaction Loop",
        subtitle: "Each chunk commits atomically and updates `BATCH_STEP_EXECUTION` checkpoints",
        steps: [
          { step: 1, title: "JobLauncher -> Job -> Step", desc: "Checks JobRepository for prior checkpoint / restart parameters", icon: "📋" },
          { step: 2, title: "ItemReader (Cursor / Paging)", desc: "Streams 1 item at a time up to commit-interval `N` (e.g., 500)", icon: "📥" },
          { step: 3, title: "ItemProcessor (Optional)", desc: "Validates/enriches item; returning `null` filters item out cleanly", icon: "⚙️" },
          { step: 4, title: "ItemWriter + Single TX Commit", desc: "Batch-writes N items in 1 transaction; FaultTolerance skips/retries bad records", icon: "💾", highlight: true }
        ]
      },
      codeDemo: {
        language: "java",
        code: `@Bean
public Step invoiceImportStep(JobRepository jobRepo, PlatformTransactionManager txMgr,
                              ItemReader<CsvRow> reader, ItemWriter<Invoice> writer) {
    return new StepBuilder("invoiceImportStep", jobRepo)
        .<CsvRow, Invoice>chunk(500, txMgr)
        .reader(reader)
        .processor(row -> row.amount() <= 0 ? null : toInvoice(row)) // Returning null skips cleanly!
        .writer(writer)
        .faultTolerant()
        .retryLimit(3).retry(TransientDataAccessException.class)
        .skipLimit(20).skip(FlatFileParseException.class)
        .build();
}`,
        explanation:
          "Use `JdbcCursorItemReader` (streaming forward cursor) or `JdbcPagingItemReader` (thread-safe for parallel steps) instead of loading entire tables into heap memory."
      },
      tradeoffs:
        "**Advantages**:\n• Constant memory usage regardless of dataset size, transactional chunk commits, and automatic crash recovery.\n**Limitations / Pitfalls**:\n• When a chunk fails during `ItemWriter` and `skip` is configured, Spring Batch rolls back and re-runs items one-by-one to isolate the bad record—meaning `ItemWriter` and external calls must be idempotent.\n• Cursor readers (`JdbcCursorItemReader`) are not thread-safe in multi-threaded steps.",
      usedInProduction:
        "End-of-day bank settlements, monthly billing statement generation, S3 CSV ingestion pipelines, and nightly GDPR archival jobs.",
      importantTakeaways: [
        "Set `spring.batch.job.enabled=false` when running Spring Batch as an on-demand Kubernetes CronJob or CLI runner.",
        "Use `JdbcPagingItemReader` (or `SynchronizedItemStreamReader`) instead of `JdbcCursorItemReader` for multi-threaded steps.",
        "Make `ItemWriter` idempotent because fault-tolerant scan mode may re-process valid items from a failed chunk."
      ],
      followUpQuestions: [
        {
          "question": "What is the key difference between `JdbcCursorItemReader` and `JdbcPagingItemReader` in parallel steps?",
          "answer": "`JdbcCursorItemReader` holds a single stateful JDBC cursor that is not thread-safe across worker threads. `JdbcPagingItemReader` executes stateless `ORDER BY` paged SQL queries safely in parallel steps."
        },
        {
          "question": "How does Spring Batch handle restartability after an unexpected Pod crash mid-job?",
          "answer": "When restarted with the same `JobParameters`, Spring Batch reads the last committed offset from `BATCH_STEP_EXECUTION_CONTEXT` and skips directly ahead to the next uncommitted chunk."
        }
      ],
      relatedTopics: [
        { title: "Scheduling & Distributed Locking (ShedLock)", id: "sb-scheduling-shedlock" },
        { title: "JDBC Batching Performance", id: "java-adv-5" }
      ]
    }
  },
  {
    id: "sb-phase1-junit-mockito",
    question: "How do you write fast, reliable JUnit 5 + Mockito unit tests vs Spring Boot Slice Tests (`@WebMvcTest`, `@DataJpaTest`, `@SpringBootTest`)?",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Test business logic in milliseconds with JUnit 5 and `@ExtendWith(MockitoExtension.class)` without booting Spring. Use `@WebMvcTest` for HTTP/controller slices, `@DataJpaTest` (ideally with Testcontainers) for database queries, and `@SpringBootTest` sparingly for full end-to-end tests.",
      whyItExists:
        "Putting `@SpringBootTest` on hundreds of unit tests forces Spring, Hibernate, and connection pools to start repeatedly, turning a 5-second local test suite into a 15-minute CI bottleneck.",
      whatItIs:
        "Following the testing pyramid keeps your Spring Boot test suite both fast and reliable:\n\n1. **Unit Tests (`@ExtendWith(MockitoExtension.class)`)**: Starts **no** Spring container at all and runs in ~10–50ms. You create `@Mock` dependencies, let `@InjectMocks` pass them into your service constructor, and verify behavior with `verify(...)` and `ArgumentCaptor`.\n2. **Web Slice Tests (`@WebMvcTest`)**: Boots only the MVC web layer (controllers, JSON serialization, `@Valid` validation, security filters)—not services or repositories. Mock service beans with `@MockitoBean` (added in Spring Boot 3.4, replacing `@MockBean`) and test endpoints via `MockMvc`.\n3. **Persistence Slice Tests (`@DataJpaTest`)**: Boots only JPA repositories and Hibernate. Pair it with `@ServiceConnection` and Testcontainers PostgreSQL so you test real SQL dialects instead of H2.\n4. **Full Integration Tests (`@SpringBootTest`)**: Boots the entire `ApplicationContext` and web server for critical end-to-end happy paths.",
      mentalModel:
        "You don't fire up an entire power plant (`@SpringBootTest`) just to verify whether one wall light switch (`OrderService`) flips on and off (`MockitoExtension`).",
      codeDemo: {
        language: "java",
        code: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class) // Zero Spring Context startup -> runs in ~15ms!
class OrderServiceUnitTest {
    @Mock private PaymentClient paymentClient;
    @Mock private OrderRepo orderRepo;
    @InjectMocks private OrderService service; // Injects mocks cleanly via Constructor!

    @Captor private ArgumentCaptor<OrderEntity> orderCaptor;

    @Test
    void shouldPersistPaidOrder() {
        when(paymentClient.charge(100L)).thenReturn(true);
        service.checkout(100L);

        verify(orderRepo, times(1)).save(orderCaptor.capture());
        assertThat(orderCaptor.getValue().getStatus()).isEqualTo("PAID");
    }
}`,
        explanation:
          "Constructor injection (`OrderService(PaymentClient, OrderRepo)`) lets plain `MockitoExtension` construct the class directly in ~15ms with no Spring reflection overhead, while `@Captor` inspects the exact entity passed to `save()`."
      },
      tradeoffs:
        "**Advantages**:\n• Sub-second feedback on unit tests while slice and Testcontainers tests catch real HTTP, JSON, and SQL bugs.\n**Limitations / Pitfalls**:\n• Spring Boot 3.4 deprecated `@MockBean` and `@SpyBean` in favor of `@MockitoBean` and `@MockitoSpyBean`.\n• Testing PostgreSQL-specific SQL (`JSONB`, CTEs, locking) against an in-memory H2 database hides real syntax and locking bugs—use `@DataJpaTest` with `@ServiceConnection` Testcontainers.",
      usedInProduction:
        "Healthy enterprise test suites aim for roughly 85–90% pure JUnit 5 + Mockito unit tests, 8–10% `@WebMvcTest` / `@DataJpaTest` slices, and 2–5% `@SpringBootTest` + Testcontainers end-to-end tests.",
      importantTakeaways: [
        "Constructor injection makes pure Mockito unit testing effortless without needing Spring or reflection hacks.",
        "Use `@MockitoBean` / `@MockitoSpyBean` in Spring Boot 3.4+ slice and integration tests.",
        "Keep `@MockitoBean` combinations consistent across `@SpringBootTest` classes so Spring's TestContext cache can reuse the booted context instead of restarting it."
      ],
      followUpQuestions: [
        {
          "question": "What replaced `@MockBean` and `@SpyBean` in Spring Boot 3.4+?",
          "answer": "`@MockitoBean` and `@MockitoSpyBean` (in `org.springframework.test.context.bean.override.mockito`), which provide a unified bean-override model across Spring Test."
        },
        {
          "question": "Why do too many distinct `@MockitoBean` declarations slow down `@SpringBootTest` suites?",
          "answer": "Spring's TestContext caches booted `ApplicationContext` instances by configuration key. Every unique combination of `@MockitoBean` mocks forces Spring to boot a brand-new context and database pool."
        }
      ],
      relatedTopics: [
        { title: "@SpringBootTest vs @WebMvcTest Slices", id: "sb-springboottest-vs-webmvctest" },
        { title: "Integration Testing with Testcontainers", id: "sb-testcontainers-integration" }
      ]
    }
  }
];
