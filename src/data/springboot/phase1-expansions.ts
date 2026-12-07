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
        "**Spring Framework** provides core IoC/DI, AOP, Spring MVC, and JDBC abstractions but requires heavy manual XML/Java `@Bean` wiring, Tomcat deployment, and version alignment. **Spring Boot** sits *on top of* Spring Framework—adding curated **Starters (BOMs)**, **`@EnableAutoConfiguration`** (`@Conditional*`), embedded **Tomcat/Netty**, and Actuator observability. Inside `@Configuration`, `proxyBeanMethods = true` (**Full Mode**, default) wraps the config class in a CGLIB proxy so inter-`@Bean` calls return the shared Spring **singleton**; `proxyBeanMethods = false` (**Lite Mode**, used in Boot's own AutoConfigurations) skips CGLIB proxying for faster startup when `@Bean` methods don't invoke each other directly.",
      whyItExists:
        "Interviewers check whether candidates treat Boot as magic vs understanding Spring Framework's `ApplicationContext`, `BeanFactoryPostProcessor`, and `BeanPostProcessor` extension hooks.",
      whatItIs:
        "Architectural layering between core Spring Framework (`spring-context`, `spring-webmvc`) and Spring Boot's opinionated runtime wrapper + proxy modes.",
      mentalModel:
        "Spring Framework is a box of top-tier engine parts (carburetor, pistons, transmission) you bolt together manually. Spring Boot is a turnkey car delivered ready to drive—and `@Configuration(proxyBeanMethods=false)` skips heavy dynamic proxy wrapping on static factory methods to shave startup milliseconds.",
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
          "Declaring `@Bean static BeanPostProcessor` prevents premature config class instantiation. Notice how Spring AOP proxies and `@Async` wrappers are injected inside `BeanPostProcessor.postProcessAfterInitialization`."
      },
      tradeoffs:
        "Setting `proxyBeanMethods = false` speeds up startup and saves Metaspace memory (no CGLIB subclass per config class), but calling another `@Bean` method directly (`this.metricsClient()`) inside Lite Mode creates a **fresh duplicate instance** bypassing singleton scope!",
      usedInProduction:
        "Every official Spring Boot `@AutoConfiguration` class sets `proxyBeanMethods = false` and uses parameter injection between `@Bean` methods.",
      importantTakeaways: [
        "Spring Boot uses Spring Framework internally—`Boot` is NOT a replacement for Spring.",
        "`BeanFactoryPostProcessor` alters BeanDefinitions *before* instantiation; `BeanPostProcessor` wraps instantiated bean objects (e.g., AOP proxies).",
        "Setter DI handles optional/reconfigurable dependencies; Constructor DI enforces mandatory immutable dependencies and fails fast on cycles."
      ],
      followUpQuestions: [
        {
          "question": "Why does Spring recommend declaring `BeanPostProcessor` or `BeanFactoryPostProcessor` `@Bean` methods as `static`?",
          "answer": "Because BFPP/BPPs instantiate extremely early in container bootstrap; a `static @Bean` prevents instantiating the surrounding `@Configuration` class prematurely before post-processors take effect."
        },
        {
          "question": "What breaks if `proxyBeanMethods = false` is set and `@Bean A` directly calls `this.beanB()`?",
          "answer": "Without CGLIB proxying, `this.beanB()` executes as a plain Java method call creating a brand-new unmanaged second instance rather than returning the container singleton!"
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
        "`SpringApplication.run()` fires lifecycle events in strict order: **`ApplicationStartingEvent`** (before anything loads) -> **`ApplicationEnvironmentPreparedEvent`** (properties/profiles ready, before Context exists) -> **`ApplicationContextInitializedEvent`** -> **`ApplicationPreparedEvent`** (beans loaded, not refreshed) -> Context Refresh -> **`ApplicationStartedEvent`** -> `CommandLineRunner`/`ApplicationRunner` run -> **`ApplicationReadyEvent`** (app ready to serve live traffic!). If startup crashes, **`ApplicationFailedEvent`** fires.",
      whyItExists:
        "Running cache warmups in `@PostConstruct` slows bean creation and runs BEFORE full AOP/Security/Web readiness—whereas `ApplicationReadyEvent` guarantees the entire container is live.",
      whatItIs:
        "Ordered event pipeline published by `SpringApplicationRunListener` during bootstrap.",
      mentalModel:
        "`@PostConstruct` runs while each brick is still being mortared. `ApplicationStartedEvent` means construction finished; `CommandLineRunner` sweeps the floor; `ApplicationReadyEvent` unlocks the front doors to customers.",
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
          "Throwing an unhandled exception inside `ApplicationRunner` or `CommandLineRunner` aborts Spring Boot startup immediately (`ApplicationFailedEvent`), whereas an async `@EventListener` won't."
      },
      tradeoffs:
        "Early events (`ApplicationStartingEvent`, `ApplicationEnvironmentPreparedEvent`) happen BEFORE the `ApplicationContext` finishes loading beans—so `@EventListener` beans CANNOT catch them; register listeners in `META-INF/spring.factories` or `SpringApplication.addListeners(...)`.",
      usedInProduction:
        "Preloading static lookup tables from PostgreSQL or verifying required cloud secrets via `EnvironmentPostProcessor` before Hibernate opens pools.",
      importantTakeaways: [
        "`ApplicationRunner` gives structured `ApplicationArguments` (`getOptionValues`); `CommandLineRunner` receives raw `String... args`.",
        "Use `@Order` when multiple Runners depend on sequencing."
      ],
      followUpQuestions: [
        {
          "question": "Why can't an `@EventListener` Spring bean receive `ApplicationEnvironmentPreparedEvent`?",
          "answer": "Because that event fires BEFORE the `ApplicationContext` is created and refreshed—only listeners registered in `META-INF/spring.factories` or `SpringApplication.addListeners(...)` receive it."
        },
        {
          "question": "Difference between `SmartInitializingSingleton.afterSingletonsInstantiated()` and `ApplicationReadyEvent`?",
          "answer": "`afterSingletonsInstantiated()` runs as soon as non-lazy singletons finish creating, *before* the embedded web server starts accepting traffic; `ApplicationReadyEvent` fires *after* HTTP ports bind and Runners finish."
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
        "**`POST`** creates a subordinate resource and is **NOT idempotent** (calling twice creates 2 orders unless protected by an `Idempotency-Key` header). **`PUT`** performs a **full replacement** of a target URI resource and IS **idempotent** (calling 10 times leaves the exact same final state). **`PATCH`** performs a **partial update** (RFC 7396 JSON Merge Patch or JSON Patch) and is *not inherently guaranteed* idempotent unless designed with absolute assignments (`{status: 'PAID'}`) rather than relative deltas (`{delta: +5}`).",
      whyItExists:
        "Incorrectly mixing `PUT` and `PATCH` causes accidental null-overwriting of omitted fields in production or breaks safe client retry policies.",
      whatItIs:
        "HTTP RFC 9110 method semantics combined with Spring Boot 3 OpenAPI 3 documentation.",
      mentalModel:
        "`PUT` replaces the entire document in a folder cleanly (idempotent overwrite). `PATCH` edits just line #3 of the document. `POST` prints and files a brand-new folder every click.",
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
          "Use `springdoc-openapi-starter-webmvc-ui` (NOT legacy unmaintained Springfox Swagger 2) for Spring Boot 3 / Jakarta EE compatibility."
      },
      tradeoffs:
        "For Java `PATCH` DTOs, distinguishing `field omitted` vs `field explicitly set to null` often requires `JsonNullable<T>` (`jackson-databind-nullable`) instead of plain `null`.",
      usedInProduction:
        "API gateways automatically retry idempotent `GET`/`PUT`/`DELETE` requests safely on 502/504 timeouts, while refusing automatic retries on `POST` unless an `Idempotency-Key` header deduplicates them.",
      importantTakeaways: [
        "Safe methods (`GET`, `HEAD`, `OPTIONS`) never mutate server state.",
        "Always return `201 Created` with a `Location: /api/v1/orders/{id}` header from `POST` resource creation endpoints."
      ],
      followUpQuestions: [
        {
          "question": "How do you safely handle partial `PATCH` updates where a caller wants to explicitly clear a field to `null` vs leave it unchanged?",
          "answer": "Wrap nullable DTO fields in `JsonNullable<T>` (`jackson-databind-nullable`) so `isPresent()` distinguishes 'omitted key' from 'explicitly `{ \"note\": null }`'."
        },
        {
          "question": "Should `PUT /orders/{id}` create a resource if `{id}` does not exist?",
          "answer": "Per HTTP RFC 9110, `PUT` CAN upsert at a **client-supplied URI ID** (returning `201 Created` on insert, `200/204` on overwrite), whereas `POST` lets the server assign the new resource URI."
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
        "For dynamic multi-field REST filters (`?status=PAID&minTotal=50`), compose type-safe JPA `Specification<Order>` predicates via `JpaSpecificationExecutor` rather than writing N exponential derived repository methods. For pagination: **`Page<T>`** executes an expensive extra `SELECT COUNT(*)` query (avoid on multi-million row tables!); **`Slice<T>`** fetches `size + 1` rows to detect `hasNext()` without `COUNT(*)`; and **Cursor / Keyset Pagination** (`WHERE id < :lastSeenId ORDER BY id DESC LIMIT 20`) delivers constant **O(log N)** index speed even on Page 10,000 (unlike slow SQL `OFFSET 200000`).",
      whyItExists:
        "Offset pagination degrades linearly (`OFFSET 500000` forces Postgres/MySQL to scan and discard 500k index entries!) and breaks under live inserts (duplicate/skipped items).",
      whatItIs:
        "Composable JPA `Specification` queries paired with the three Spring pagination models (`Page`, `Slice`, Keyset Cursor).",
      mentalModel:
        "`OFFSET 500000` walks past 500,000 houses on foot every request before reading 20. **Keyset pagination** teleports directly to `id > lastSeenId` using the B+ Tree index!",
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
          "Returning `null` from a `Specification` lambda makes `Specification.where(...).and(...)` cleanly skip that optional filter criterion."
      },
      tradeoffs:
        "Always whitelist allowed `Sort` properties on REST controllers (`?sort=...`)—otherwise attackers pass arbitrary deep entity association paths causing unhandled JPA errors or unindexed full-table scans!",
      usedInProduction:
        "Admin dashboards needing page numbers (`1..50`) use `Page` with `spring.data.web.pageable.max-page-size=100`; infinite social feeds and mobile timelines use Keyset/Cursor pagination.",
      importantTakeaways: [
        "Use `Slice<T>` instead of `Page<T>` whenever 'Next Page' matters more than exact total count (eliminates slow `COUNT(*)`!).",
        "Always enforce a hard `maxPageSize` limit so clients cannot request `?size=1000000` and crash JVM Heap with OOM."
      ],
      followUpQuestions: [
        {
          "question": "Why does `SELECT ... OFFSET 500000 LIMIT 20` degrade linearly in PostgreSQL?",
          "answer": "Because the database still fetches and sorts the first 500,020 qualifying index/heap rows only to throw away 500,000 before returning 20—use keyset cursor `WHERE (created_at, id) < (:ts, :id)`."
        },
        {
          "question": "How do you prevent `JOIN FETCH` + `Pageable` Hibernate in-memory pagination OOM (`HHH90003004`)?",
          "answer": "Query paginated **IDs ONLY** first (`Page<Long>`), then load full aggregates via `WHERE o.id IN :ids` with `@EntityGraph` / `JOIN FETCH`!"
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
        "**JPA** is the **specification** (`jakarta.persistence.*` interfaces); **Hibernate** is the **default ORM implementation** providing EntityManager, caching, and SQL dialects. For `@Id`: **`IDENTITY`** uses DB auto-increment columns—forcing Hibernate to execute each `INSERT` *immediately* to get the generated ID, **completely silently disabling JDBC batch inserts**! **`SEQUENCE`** fetches batches of IDs ahead of time (`allocationSize = 50`) enabling full JDBC batching (**best choice for PostgreSQL/Oracle**). **`UUID`** generates IDs client-side in Java cleanly (use time-ordered **UUIDv7** so B+ Tree index inserts stay sequential instead of fragmenting random pages!).",
      whyItExists:
        "Bulk import jobs configured with `hibernate.jdbc.batch_size=50` mysteriously still fire 10,000 individual `INSERT` round-trips when entities use `GenerationType.IDENTITY`!",
      whatItIs:
        "Specification vs provider roles plus primary-key generation mechanics affecting insert throughput and database index fragmentation.",
      mentalModel:
        "`IDENTITY` asks the warehouse clerk for each serial number *one box at a time right at the register*. `SEQUENCE (allocationSize=50)` grabs a roll of 50 pre-reserved stickers up front and packs all 50 boxes in one batch truck!",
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
          "Hibernate's `pooled` optimizer reserves blocks `[1..50]` via one `nextval` call and assigns IDs in memory while batching all `INSERT`s on transaction flush."
      },
      tradeoffs:
        "Random UUIDv4 primary keys bloat MySQL InnoDB clustered B+ Tree indexes via random page splits (causing heavy disk I/O at scale)—use **UUIDv7 / ULID / TSID** for sortable 128/64-bit distributed keys.",
      usedInProduction:
        "High-throughput PostgreSQL microservices pair `GenerationType.SEQUENCE` (`allocationSize=50`) with `spring.jpa.properties.hibernate.jdbc.batch_size=50` and `order_inserts=true`.",
      importantTakeaways: [
        "`GenerationType.AUTO` on Hibernate 6 selects `SEQUENCE` on Postgres and `IDENTITY` or table on MySQL depending on dialect—declare `SEQUENCE` or `IDENTITY` explicitly.",
        "Always check `SHOW SQL` + batch stats when bulk-inserting with Hibernate."
      ],
      followUpQuestions: [
        {
          "question": "Why does `allocationSize = 50` in `@SequenceGenerator` require `INCREMENT BY 50` on the DB Sequence?",
          "answer": "Hibernate's `pooled` optimizer subtracts 49 from the sequence value to assign `[nextval-49 .. nextval]`; if Postgres increments by `1`, concurrent instances collide with Duplicate Primary Key errors!"
        },
        {
          "question": "Why is time-ordered `UUIDv7` vastly better than `UUIDv4` as a MySQL/Postgres clustered Primary Key?",
          "answer": "Random `UUIDv4` inserts scattered across B+ Tree pages trigger heavy cache misses and page splits; `UUIDv7` preserves ascending chronological B+ Tree append locality."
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
        "Three critical Hibernate relationship rules: (1) **`@ManyToOne` / `@OneToOne` default to `FetchType.EAGER`**—always override to `FetchType.LAZY` (note: non-owning `@OneToOne(mappedBy=...)` STILL triggers an extra SQL query unless sharing PK via `@MapsId` because Hibernate can't know if the child is null without checking the FK!). (2) **`@OneToMany` bidirectional associations**: always use `mappedBy` on the `@OneToMany` parent (otherwise Hibernate creates an unwanted extra join table!) and keep both sides synchronized via `addChild()`/`removeChild()` helpers. (3) **`@ManyToMany` with `List<>`**: removing 1 item triggers Hibernate to `DELETE` **every join row** for that parent and re-insert the remaining N-1 rows! Always use **`Set<>`** (or model an explicit `@Entity` join table).",
      whyItExists:
        "Hibernate defaults trap nearly every developer into EAGER join explosions, orphaned join tables, and N+1 `OneToOne` queries.",
      whatItIs:
        "Production rules for JPA association mapping, fetch defaults, cascade vs orphan deletion, and join-table efficiency.",
      mentalModel:
        "Unidirectional `@OneToMany` without `mappedBy` forces Hibernate to invent a middleman join table just to avoid updating child FKs. `@MapsId` fuses a 1:1 child directly onto the parent's primary key so zero extra checks or join columns exist.",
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
          "`CascadeType.REMOVE` deletes children ONLY when the *parent itself* is deleted (`repo.delete(order)`). `orphanRemoval = true` ALSO deletes a child when merely unlinked (`order.getItems().remove(0)`)."
      },
      tradeoffs:
        "Never place `CascadeType.ALL` / `REMOVE` on `@ManyToOne` or `@ManyToMany`—deleting one `Order` must NEVER cascade-delete the shared `Customer` or shared `Product`!",
      usedInProduction:
        "Senior teams prefer unidirectional `@ManyToOne(fetch = LAZY)` on child entities + targeted repository queries (`findByOrderId`) or `@MapsId` on 1:1 extensions (`UserProfile` sharing `User.id`).",
      importantTakeaways: [
        "Always switch `@ManyToOne` and `@OneToOne` from default `EAGER` to `FetchType.LAZY`.",
        "Use `Set<>` (or explicit intermediate `@Entity`) instead of `List<>` on `@ManyToMany` to avoid delete-all-and-reinsert.",
        "Prefer `@MapsId` for `@OneToOne` relationships so lazy loading actually works cleanly."
      ],
      followUpQuestions: [
        {
          "question": "Why does a non-owning `@OneToOne(mappedBy = ...)` trigger an extra SQL query even when marked `FetchType.LAZY`?",
          "answer": "The FK sits on the *other* table, so Hibernate cannot tell whether to inject a proxy or `null` onto the parent field without querying the child table! `@MapsId` sharing PKs or separate lookup solves this."
        },
        {
          "question": "What happens when removing 1 element from a `@ManyToMany List<Tag>` in Hibernate?",
          "answer": "Hibernate deletes **ALL** join-table rows for that parent ID and re-inserts the remaining N-1 rows—always replace `List<>` with **`Set<>`** on `@ManyToMany`!"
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
        "The **Persistence Context** (backed by Hibernate `Session` / 1st-Level Cache) tracks every **Managed** entity loaded within a transaction—guaranteeing repeatable reads (`findById(1) == findById(1)` returns the **same object reference**) and storing a loaded field snapshot. Before transaction commit or JPQL queries, **Dirty Checking** diffs managed entities against their original snapshots and automatically generates SQL `UPDATE`s *without calling `save()`*! `persist()` transitions a new transient entity to managed (`void`), whereas `merge()` copies detached state onto a managed copy and returns the **new managed instance** (`Entity`).",
      whyItExists:
        "Explains why mutating a setter inside `@Transactional` writes to the DB even without `repo.save()`, why calling `repo.save(detached)` and ignoring the returned object drops changes, and why long transactions OOM from huge L1 snapshots.",
      whatItIs:
        "Stateful session tracking (`Transient -> Managed -> Detached -> Removed`), snapshot dirty-checking, and `EntityManager` vs Spring `JpaRepository` layering.",
      mentalModel:
        "Persistence Context is an accountant holding a photocopy (`snapshot`) of every file pulled during your meeting. When you wrap up (`flush`/`commit`), the accountant checks what you edited in red ink (`Dirty Checking`) and mails only those `UPDATE`s to the database.",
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
          "`flush()` pushes pending SQL statements to the DB inside the active transaction (can still rollback!); `commit()` flushes first AND finalizes the database transaction permanently."
      },
      tradeoffs:
        "Dirty checking stores a second `Object[]` snapshot per entity in Heap! Batch jobs updating 100,000 rows inside one `@Transactional` without periodic `entityManager.flush(); entityManager.clear();` will throw **`OutOfMemoryError`**—or mark read-only queries `@Transactional(readOnly = true)` so Hibernate skips snapshot creation and dirty checks!",
      usedInProduction:
        "`SimpleJpaRepository` (which implements `JpaRepository`) literally wraps `EntityManager` calls internally—so `save(entity)` invokes `em.persist(entity)` if new, or `em.merge(entity)` if detached.",
      importantTakeaways: [
        "`@Transactional(readOnly = true)` sets Hibernate `FlushMode.MANUAL` & skips dirty-check snapshots, saving RAM and CPU.",
        "Always clear the Persistence Context (`em.flush(); em.clear();`) every chunk in batch loops.",
        "Always use the object **returned by `merge()` / `save()`**—never assume the input detached instance became managed."
      ],
      followUpQuestions: [
        {
          "question": "How does `@Transactional(readOnly = true)` boost Hibernate read performance?",
          "answer": "It switches Hibernate `FlushMode` to `MANUAL` and skips storing dirty-checking snapshot copies of loaded entities (cutting memory overhead and flush time), plus lets routing datasources target Read Replicas."
        },
        {
          "question": "When does Hibernate trigger automatic Dirty Checking (`flush`) before transaction commit?",
          "answer": "Before executing a JPQL/Criteria query touching affected entity tables (`FlushModeType.AUTO`) so queries see in-memory updates consistently within the same transaction."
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
        "By default, Spring `@Transactional` **rolls back ONLY on Unchecked exceptions (`RuntimeException` and `Error`)** and **COMMITS on Checked exceptions** (historically mirroring EJB rules)! Always specify `@Transactional(rollbackFor = Exception.class)` if checked exceptions should roll back. If you **`try/catch` and swallow** a `RuntimeException` inside the annotated method, the Spring AOP proxy never sees the exception—so the transaction **COMMITS** partial work! Worse: if an inner `REQUIRED` `@Transactional` bean threw a `RuntimeException` and an outer caller catches it, Spring ALREADY flagged the shared transaction **`rollbackOnly = true`**—causing **`UnexpectedRollbackException`** at commit!",
      whyItExists:
        "Two of the nastiest production bugs in Spring: accidental partial commits on checked exceptions (`IOException`) and cryptic `UnexpectedRollbackException` across `REQUIRED` nested calls.",
      whatItIs:
        "Spring `TransactionInterceptor` exception-handling decision tree across rollback filters and `REQUIRED` proxy boundaries.",
      mentalModel:
        "Outer `REQUIRED` + Inner `REQUIRED` share ONE shared bank vault transaction. If the inner service drops an un-caught RuntimeException grenade, Spring slaps a `CONDEMNED / ROLLBACK-ONLY` stamp on the shared vault before exiting—even if the outer caller catches the exception and says 'ignore it, commit anyway!', commit explodes with `UnexpectedRollbackException`.",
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
          "Putting `try { nestedService.risky(); } catch (RuntimeException ignored) {}` around a `REQUIRED` bean still crashes the outer commit unless `risky()` uses `REQUIRES_NEW` or catches inside itself."
      },
      tradeoffs:
        "Keep external HTTP/Kafka/SMTP I/O **outside** `@Transactional` boundaries so slow network timeouts don't hold HikariCP database connections & locks open—use the **Transactional Outbox Pattern** instead.",
      usedInProduction:
        "Check `TransactionAspectSupport.currentTransactionStatus().isRollbackOnly()` during debugging whenever a commit mysteriously rolls back with `UnexpectedRollbackException`.",
      importantTakeaways: [
        "Default `@Transactional` commits on Checked exceptions (`Exception`), rolls back on `RuntimeException`/`Error`.",
        "Always check whether a caught exception crossed an inner `REQUIRED` `@Transactional` proxy boundary (`rollbackOnly` poisoning!)."
      ],
      followUpQuestions: [
        {
          "question": "Why did an inner method throwing `RuntimeException` cause `UnexpectedRollbackException` even though the outer `@Transactional` caught it?",
          "answer": "Because both joined the same physical transaction (`REQUIRED`), and Spring's proxy marked `globalRollbackOnly = true` as the inner exception crossed the inner proxy!"
        },
        {
          "question": "How do you run a compensating audit log save reliably even when the main business transaction rolls back?",
          "answer": "Call the audit repository on a separate Spring bean annotated `@Transactional(propagation = Propagation.REQUIRES_NEW)` so it commits in its own independent DB transaction."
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
        "**Password Storage**: `BCryptPasswordEncoder` (or `Argon2PasswordEncoder`) automatically embeds a random per-user 128-bit **Salt** and configurable work factor (`strength=10..12`) to defeat rainbow tables and GPU brute force (never use raw SHA-256!). **OAuth2 vs OIDC**: OAuth2 handles **Authorization** (issuing an `Access Token` for APIs via scopes), whereas **OIDC** layers **Authentication** on top (issuing a signed JWT **`ID Token`** identifying *who* the user is). **Refresh Token Rotation**: Issue short-lived Access JWTs (`5–15 min`) paired with an opaque rotating Refresh Token stored hashed in Redis/DB—if a stolen refresh token is reused twice (**reuse detection**), immediately revoke the entire token family!",
      whyItExists:
        "Stateless JWTs cannot easily be revoked before expiry; interviewers expect Refresh Token Rotation + OAuth2/OIDC clarity for real production auth systems.",
      whatItIs:
        "Adaptive password hashing (`BCrypt`), identity vs delegated authorization (`OIDC` vs `OAuth2`), and sliding session revocation mechanics.",
      mentalModel:
        "Access Token = 15-minute visitor badge (accepted offline at every door via public signature). Refresh Token = tracked paper voucher exchanged ONCE at the security desk for a fresh badge + fresh voucher.",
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
          "`DelegatingPasswordEncoder` prefixes hashes (`{bcrypt}...`, `{argon2}...`) so you can seamlessly upgrade algorithms over time without locking out old users."
      },
      tradeoffs:
        "Increasing BCrypt work factor past 12–13 burns CPU under login spikes (DDoS amplification risk!), whereas short JWT expiry (`5-15m`) + rotating Redis-backed refresh tokens balances zero-DB per-request reads with prompt compromise containment.",
      usedInProduction:
        "Keycloak / Auth0 / Cognito act as OIDC Identity Providers issuing `ID Token` + `Access Token` + rotating `Refresh Token` to BFF/SPA gateways and Spring `oauth2ResourceServer` microservices.",
      importantTakeaways: [
        "OAuth2 = Authorization (`Access Token`); OIDC = Authentication (`ID Token`).",
        "NEVER verify Access Tokens as user proof inside client apps—clients inspect `ID Token`; backend APIs verify `Access Token` (`aud` + `scope`).",
        "Store Refresh Tokens hashed in DB/Redis with family reuse detection, and send them via `HttpOnly; Secure; SameSite=Strict` cookies to web browsers."
      ],
      followUpQuestions: [
        {
          "question": "Why does `BCrypt` reject or truncate passwords past 72 bytes?",
          "answer": "Classic `BCrypt` takes at most 72 UTF-8 bytes; modern **Argon2id** (`Argon2PasswordEncoder`) avoids this limit and resists GPU/ASIC side-channel cracking even better."
        },
        {
          "question": "How should Refresh Tokens be transmitted to browser SPAs vs Mobile apps?",
          "answer": "For web SPAs, store Refresh Tokens inside **`HttpOnly; Secure; SameSite=Strict`** cookies (or isolate tokens inside a BFF Gateway) so XSS scripts can never exfiltrate them."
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
        "Spring Batch processes massive finite datasets reliably without exhausting Heap via **Chunk-Oriented Processing**: a `Step` reads N items (`chunkSize`, e.g., 500) one by one via `ItemReader`, transforms/filters each via `ItemProcessor`, and hands the entire 500-item list to `ItemWriter` inside **one single DB transaction**—recording checkpoints in Spring Batch metadata tables (`BATCH_JOB_EXECUTION`, `BATCH_STEP_EXECUTION`) so failed jobs **restart from the last committed chunk** (`--next`) instead of re-processing millions of rows from zero!",
      whyItExists:
        "Naive `@Scheduled` jobs loading 1M rows into `List<Order>` crash with OOM or re-send duplicate emails if they fail halfway; Spring Batch solves memory bounding, retry/skip, and restartability.",
      whatItIs:
        "Transaction-bounded chunk pipeline (`JobLauncher -> Job -> Step -> Reader/Processor/Writer`) backed by persistent `JobRepository` checkpoints.",
      mentalModel:
        "Moving 100,000 bricks across a river with a wheelbarrow (`chunkSize=500`): load 500 bricks (`Reader`), paint them (`Processor`), unload all 500 onto the far dock & stamp your logbook (`Writer + commit`). If it storms mid-way, resume cleanly from load #43.",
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
          "Use `JdbcCursorItemReader` (streaming forward cursor) or `RepositoryItemReader`/`JdbcPagingItemReader` (thread-safe for `TaskExecutor` parallel steps) instead of loading entire tables into Heap."
      },
      tradeoffs:
        "On a chunk failure during `ItemWriter`, Spring Batch rolls back the chunk and **re-runs items one-by-one** (`scan`) to isolate the single bad record if `skip` is configured—so `ItemWriter` / external calls must stay idempotent!",
      usedInProduction:
        "End-of-day bank settlements, monthly billing statement generation, S3 CSV ingestion pipelines, and GDPR nightly archival.",
      importantTakeaways: [
        "Set `spring.batch.job.enabled=false` when running Spring Batch as an on-demand K8s CronJob/CLI runner triggered cleanly.",
        "Cursors (`JdbcCursorItemReader`) are NOT thread-safe across partitioned/multi-threaded steps—use Paging readers or `SynchronizedItemStreamReader`."
      ],
      followUpQuestions: [
        {
          "question": "What is the key difference between `JdbcCursorItemReader` and `JdbcPagingItemReader` in parallel steps?",
          "answer": "`JdbcCursorItemReader` holds a single non-thread-safe JDBC cursor (`verifyState=false` needed or wrap); `JdbcPagingItemReader` issues stateless deterministic `ORDER BY` paged SQL queries safely across worker threads."
        },
        {
          "question": "How does Spring Batch handle restartability after an unexpected Pod crash mid-job?",
          "answer": "It reads the last committed chunk offset (`ExecutionContext`) from `BATCH_STEP_EXECUTION_CONTEXT` for matching `JobParameters` and skips cleanly ahead to the next uncommitted chunk!"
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
        "Test business logic in **10–50ms pure JUnit 5 + `@ExtendWith(MockitoExtension.class)`** (ZERO Spring Context startup!) using `@Mock` for dependencies and `@InjectMocks` for the class under test (enabled cleanly by Constructor Injection!). Reserve **`@WebMvcTest`** to test HTTP routes/validation/JSON/security filters with `@MockitoBean` (Boot 3.4+), **`@DataJpaTest`** (with Testcontainers PostgreSQL—not just H2!) for custom JPQL/native queries, and **`@SpringBootTest`** sparingly for full end-to-end integration flows.",
      whyItExists:
        "Teams that slap `@SpringBootTest` on 500 unit tests suffer 15-minute CI builds; mastering test pyramid slice boundaries keeps CI fast and trustworthy.",
      whatItIs:
        "Testing pyramid mapping Mockito unit tests, Web/JPA slice tests, and full integration tests cleanly.",
      mentalModel:
        "Don't boot a nuclear power plant (`@SpringBootTest`) just to check whether a light switch (`DiscountService`) flips on/off (`MockitoExtension`).",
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
          "Constructor injection (`OrderService(PaymentClient, OrderRepo)`) lets plain `MockitoExtension` construct the class directly without reflection hacks—and `@Captor` inspects exact arguments passed to mocks."
      },
      tradeoffs:
        "Notice Spring Boot 3.4 deprecated `@MockBean`/`@SpyBean` in favor of **`@MockitoBean` / `@MockitoSpyBean`**; also testing native PostgreSQL SQL (`JSONB`, CTEs) against H2 hides SQL syntax/locking incompatibilities—pair `@DataJpaTest` with `@ServiceConnection` **Testcontainers**.",
      usedInProduction:
        "90% pure JUnit5 + Mockito unit tests, 8% `@WebMvcTest` / `@DataJpaTest` slices, 2% `@SpringBootTest` + Testcontainers.",
      importantTakeaways: [
        "Field injection (`@Autowired` on fields) makes pure Mockito unit testing painful; Constructor injection makes it effortless.",
        "`@SpringBootTest` creates a distinct cached ApplicationContext for every different `@MockitoBean` combination—reuse mocks to keep test suites fast!"
      ],
      followUpQuestions: [
        {
          "question": "What replaced `@MockBean` and `@SpyBean` in Spring Boot 3.4+?",
          "answer": "**`@MockitoBean` and `@MockitoSpyBean`** (`org.springframework.test.context.bean.override.mockito`), providing unified bean-override testing without deprecated runner coupling."
        },
        {
          "question": "Why do too many distinct `@MockitoBean` declarations slow down `@SpringBootTest` suites?",
          "answer": "Spring TestContext caches ApplicationContexts by configuration signature—every unique set of `@MockitoBean` classes boots a separate Spring Context + Hikari/Docker container!"
        }
      ],
      relatedTopics: [
        { title: "@SpringBootTest vs @WebMvcTest Slices", id: "sb-springboottest-vs-webmvctest" },
        { title: "Integration Testing with Testcontainers", id: "sb-testcontainers-integration" }
      ]
    }
  }
];
