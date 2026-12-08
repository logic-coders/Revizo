import { Category } from "@/types";

export const springBootDataCategory: Category = {
  id: "sb-data",
  title: "Spring Data JPA, Transactions & Tuning",
  icon: "💾",
  subTopics: [
    {
      id: "spring-data-jpa-repositories",
      title: "Spring Data JPA, Entity Lifecycle & Pagination",
      questions: [
        {
          id: "sb-jpa-1",
          question: "What is Spring Data JPA and how does it simplify data access?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Data JPA eliminates boilerplate JDBC and `EntityManager` DAO code by generating repository implementations at startup. You simply declare an interface extending `JpaRepository<Entity, ID>` with method names like `findByDepartment()`, and Spring builds and executes the SQL automatically.",
            mentalModel: "Think of an executive assistant: instead of writing 50 lines of manual `PreparedStatement` and connection cleanup code for every table, you simply declare `findByDepartment(\"Engineering\", pageable)` on an interface, and Spring derives the SQL and manages transactions automatically.",
            whatItIs: "**What Spring Data JPA Gives You Automatically:**\n1. **Zero DAO Boilerplate**: Extending `JpaRepository<Employee, Long>` provides `save()`, `findById()`, `findAll()`, `deleteById()`, and `count()` out of the box via Spring's generated `SimpleJpaRepository` proxy.\n2. **Derived Query Methods**: Spring parses method names like `findByStatusAndActiveTrue` at startup into validated JPQL queries.\n3. **Custom `@Query` Support**: Write portable JPQL or vendor-specific Native SQL directly on interface methods.\n4. **Built-In Pagination & Sorting**: Pass a `Pageable` argument (such as `PageRequest.of(0, 20)`) to slice large datasets cleanly.\n5. **Entity Auditing**: Automatically populate `@CreatedDate`, `@LastModifiedDate`, and `@CreatedBy` fields on inserts and updates.",
            whyItExists: "Plain JDBC and raw Hibernate `EntityManager` DAOs forced developers to repeat connection acquisition, parameter binding, `ResultSet` mapping, and pagination boilerplate for every database table. Spring Data JPA removes that repetition while keeping Hibernate's power accessible.",
            codeDemo: {
              language: "java",
              code: "// 1. Define JPA Entity\n@Entity\n@Table(name = \"employees\")\npublic class Employee {\n    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n    private String name;\n    private String department;\n}\n\n// 2. Declare Interface ONLY — Spring generates implementation at startup!\npublic interface EmployeeRepo extends JpaRepository<Employee, Long> {\n    // Auto-generated SQL: SELECT * FROM employees WHERE department = ?\n    Page<Employee> findByDepartment(String department, Pageable pageable);\n}\n\n// 3. Call from Service\n// Page<Employee> page = repo.findByDepartment(\"Engineering\", PageRequest.of(0, 20));",
              explanation: "Spring creates a runtime JDK dynamic proxy backed by `SimpleJpaRepository` for `EmployeeRepo` and validates derived property names (`department`) when the application boots."
            },
            tradeoffs: "• **Productivity vs Hidden SQL**: Spring Data JPA speeds up CRUD development dramatically, **but** developers can miss expensive SQL like N+1 queries—enable `show-sql` in dev and assert query counts in tests.\n• **Bulk & Analytics Limits**: For multi-million-row batch ETL or heavy analytical SQL, `JdbcTemplate`, jOOQ, or Native Queries outperform ORM entity tracking.",
            followUpQuestions: [
              {
                question: "What is the difference between save() and saveAll() in Spring Data JPA?",
                answer: "Calling `save()` inside a loop enters the repository proxy and transaction boundary on every iteration. Calling `saveAll()` wraps the entire list in one transaction and lets Hibernate group inserts with JDBC batching (`hibernate.jdbc.batch_size=50`) when using `SEQUENCE` IDs."
              },
              {
                question: "Why does GenerationType.IDENTITY disable Hibernate JDBC insert batching?",
                answer: "With `IDENTITY`, the database assigns the primary key only when each `INSERT` executes, so Hibernate must flush rows one by one to read each generated ID. Switch to `GenerationType.SEQUENCE` on PostgreSQL or Oracle so Hibernate can pre-allocate IDs and batch `INSERT` statements together."
              }
            ],
            usedInProduction: "SaaS and delivery platforms use Spring Data JPA for core domain CRUD and `Specification` filters while offloading heavy analytical reporting to native SQL or read replicas.",
            importantTakeaways: [
              "Spring Data JPA generates `SimpleJpaRepository` proxies at startup and validates derived method names immediately.",
              "Always watch generated SQL—convenience methods can hide N+1 queries or unindexed scans.",
              "Use `GenerationType.SEQUENCE` instead of `IDENTITY` when you need Hibernate JDBC insert batching."
            ],
            relatedTopics: ["sb-crud-vs-jpa-repo", "sb-n-plus-1-problem", "sb-jpa-entity-lifecycle"]
          }
        },
        {
          id: "sb-crud-vs-jpa-repo",
          question: "What is the hierarchy between Repository, CrudRepository, PagingAndSortingRepository, and JpaRepository?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`Repository` is an empty marker interface. `CrudRepository` adds basic save/find/delete, `PagingAndSortingRepository` adds `Pageable`/`Sort`, and `JpaRepository` combines them all (returning `List<T>` in Boot 3+) plus JPA extras like `flush()` and batch deletes.",
            mentalModel: "Think of tiered driver's licenses: `Repository` is a learner permit (marks the interface for Spring), `CrudRepository` adds basic CRUD, `PagingAndSortingRepository` adds sorting and paging, and `JpaRepository` is the commercial license unlocking `flush()`, `getReferenceById()`, and batch operations.",
            whatItIs: "**Exact Hierarchy & Spring Data 3.x Changes:**\n1. **`Repository<T, ID>`**: Empty base marker interface. Extending it directly lets you expose strictly two safe methods (`findById`, `save`) while blocking `deleteAll()` at compile time.\n2. **`CrudRepository<T, ID>`**: Provides standard CRUD (`save`, `findById`, `delete`), returning `Iterable<T>` from `findAll()`.\n3. **`ListCrudRepository<T, ID>` (Spring Boot 3+)**: Same CRUD contract as `CrudRepository`, but returns `List<T>` instead of `Iterable<T>`.\n4. **`PagingAndSortingRepository<T, ID>`**: Adds `findAll(Sort)` and `findAll(Pageable)`.\n5. **`JpaRepository<T, ID>`**: Combines `ListCrudRepository`, `ListPagingAndSortingRepository`, and JPA-specific features (`flush()`, `saveAndFlush()`, `getReferenceById()`, `deleteAllInBatch()`).",
            whyItExists: "Exposing every destructive or unpaged method like `deleteAll()` or `findAll()` on sensitive tables is risky. Tiered repository interfaces let teams choose either full JPA convenience or a locked-down contract.",
            comparisonTable: {
              title: "Spring Data Repository Hierarchy",
              headers: ["Interface", "Extra Methods Added", "`findAll()` Return Type", "When to Use"],
              rows: [
                ["`Repository<T, ID>`", "None (Marker only)", "Define yourself", "Strict APIs exposing only 1–2 safe methods"],
                ["`CrudRepository<T, ID>`", "Save, find, count, delete", "`Iterable<T>`", "Simple cross-DB CRUD (Mongo/Redis/SQL)"],
                ["`ListCrudRepository<T, ID>`", "Same CRUD (Boot 3+)", "`List<T>`", "Clean Boot 3 CRUD without casting `Iterable`"],
                ["`PagingAndSortingRepository`", "`Pageable`, `Sort`", "`Page<T>` / `Iterable<T>`", "Read APIs needing pagination & sorting"],
                ["`JpaRepository<T, ID>`", "`flush()`, `saveAndFlush()`, `deleteAllInBatch()`", "`List<T>`", "**Standard default for JPA microservices**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Default Choice: Full JPA features + List<T> return type\npublic interface OrderRepository extends JpaRepository<Order, UUID> {\n    // Includes save, saveAll, findById, flush, Page<Order> findAll(Pageable)...\n}\n\n// 2. Safety Pattern: Custom read-only / limited repository extending Repository<T, ID>\npublic interface ReadOnlyAuditRepository extends Repository<AuditLog, Long> {\n    Optional<AuditLog> findById(Long id);\n    Slice<AuditLog> findByActorId(String actorId, Pageable pageable);\n    // Notice: NO deleteAll() or unpaged findAll() exists at compile time!\n}",
              explanation: "Extending `Repository<T, ID>` directly is a practical Domain-Driven Design pattern to hide destructive methods like `deleteAll()` or unpaged `findAll()` at compile time."
            },
            tradeoffs: "• **`deleteAllInBatch()` Caveat**: Unlike `deleteAll()`, `deleteAllInBatch()` executes a single `DELETE FROM table` SQL statement and skips JPA `@PreRemove` callbacks and `CascadeType.REMOVE` rules.\n• **Unpaged `findAll()` Danger**: Never call unpaged `findAll()` on production tables with millions of rows—always pass `Pageable`.",
            followUpQuestions: [
              {
                "question": "What is the difference between save() and saveAndFlush()?",
                "answer": "`save()` keeps pending changes in Hibernate's Persistence Context until transaction commit or an automatic flush. `saveAndFlush()` sends the `INSERT` or `UPDATE` SQL immediately so later native queries or DB triggers in the same transaction see the change."
              },
              {
                "question": "Why avoid extending `JpaRepository` inside strict hexagonal domain contracts when `ListCrudRepository` is available?",
                "answer": "Spring Data 3 added `ListCrudRepository` so domain repositories get clean `List<T>` return types without leaking Hibernate-specific methods like `flush()` or `getReferenceById()`."
              }
            ],
            usedInProduction: "Most CRUD services default to `JpaRepository`, while compliance and audit domains extend `Repository<T, ID>` directly to forbid bulk deletions.",
            importantTakeaways: [
              "Default to `JpaRepository<T, ID>` for standard JPA services, or `Repository<T, ID>` to restrict dangerous methods.",
              "Spring Boot 3 added `ListCrudRepository` and `ListPagingAndSortingRepository` returning `List<T>` instead of `Iterable<T>`.",
              "Remember `deleteAllInBatch()` bypasses JPA cascades and lifecycle callbacks."
            ],
            relatedTopics: ["sb-jpa-1", "sb-jpa-pagination-sorting", "sb-derived-queries-jpql"]
          }
        },
        {
          id: "sb-jpa-entity-lifecycle",
          question: "What are the 4 JPA Entity Lifecycle states (Transient, Managed, Detached, Removed) and how do CascadeType & orphanRemoval work?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A JPA entity moves through four states: Transient (`new` object), Managed (tracked in an active Session with auto-saved dirty checking), Detached (Session closed), and Removed (queued for `DELETE`). `CascadeType` propagates operations to children, while `orphanRemoval` deletes children dropped from a parent list.",
            mentalModel: "Think of editing a document: Transient is a local draft in Notepad, Managed is an open Google Doc with live auto-save (`Dirty Checking`), Detached is closing the browser tab so edits stop syncing until you reopen/merge, and Removed is moving the file to Trash.",
            whatItIs: "**The 4 Entity Lifecycle States (Tracing an `Order`):**\n1. **Transient**: Created via `new Order()`. No database row exists and Hibernate does not track it.\n2. **Managed (Persistent)**: Loaded by `orderRepo.findById(id)` or saved via `save()` inside `@Transactional`. Calling `order.setStatus(\"PAID\")` is tracked automatically (**Dirty Checking**) and emits SQL `UPDATE` at commit without another `save()`.\n3. **Detached**: Once `@Transactional` ends and the Hibernate Session closes, the `Order` is detached—setter calls do nothing unless re-attached via `save()` (`entityManager.merge()`), and untouched lazy associations fail.\n4. **Removed**: Marked via `orderRepo.delete(order)`, issuing `DELETE` on flush/commit.\n\n**`CascadeType.REMOVE` vs `orphanRemoval = true`:**\n• **`CascadeType.REMOVE` (or `ALL`)**: Deletes child `OrderItem` rows only when the parent `Order` itself is deleted.\n• **`orphanRemoval = true`**: Also deletes an `OrderItem` when you remove it from `order.getItems().remove(0)` while keeping the parent `Order` alive.",
            whyItExists: "Understanding Managed versus Detached states explains why Hibernate saves entity modifications automatically inside `@Transactional` without calling `save()`, and why touching lazy fields after a transaction closes throws `LazyInitializationException`.",
            internalWorking: "1. When Hibernate loads a Managed entity into the Persistence Context (First-Level Cache), it stores an initial field-by-field snapshot array (`loadedState`) alongside the entity instance.\n2. At transaction flush/commit, Hibernate compares current getter/field values against that `loadedState` snapshot (**Dirty Checking**) and generates minimal `UPDATE` SQL for modified entities.\n3. If `orphanRemoval = true` is set on a `@OneToMany` collection, removing an element from the `PersistentBag` marks that child entity as `Removed` and emits a `DELETE` statement on flush.",
            comparisonTable: {
              title: "4 JPA Entity Lifecycle States",
              headers: ["State", "Row in DB?", "Tracked by Hibernate?", "How to Enter"],
              rows: [
                ["**Transient**", "❌ No", "❌ No", "`new Order()`"],
                ["**Managed**", "✅ Yes (or queued)", "✅ Yes (Auto Dirty-Checking!)", "`findById()`, `save()` inside `@Transactional`"],
                ["**Detached**", "✅ Yes", "❌ No (Stale if modified)", "Transaction commits / `entityManager.clear()`"],
                ["**Removed**", "Scheduled delete", "✅ Marked removed", "`repo.delete(entity)`"]
              ]
            },
            flowDiagram: {
              title: "JPA Entity State Transitions",
              subtitle: "From `new` Java object to DB persistence, dirty checking, and deletion",
              phase1Label: "ENTITY LIFECYCLE STATE MACHINE",
              steps: [
                { step: 1, title: "Transient: new Order()", desc: "Plain Java object in heap; Hibernate ignores it", icon: "📝" },
                { step: 2, title: "Managed: save() / findById()", desc: "Inside @Transactional: Hibernate tracks setters automatically!", icon: "🔄", highlight: true }
              ],
              branches: {
                condition: "What Happens to the Managed Entity Next?",
                options: [
                  {
                    label: "Transaction Commits / Ends",
                    badgeText: "📤 BECOMES DETACHED",
                    description: "Flushes dirty fields to SQL; closes session",
                    color: "blue",
                    steps: [
                      { step: "3a", title: "Detached State", desc: "Lazy proxies stop working; changes need merge()/save()", icon: "🔌" }
                    ]
                  },
                  {
                    label: "repo.delete(entity) Called",
                    badgeText: "🗑️ BECOMES REMOVED",
                    description: "Cascades if CascadeType.REMOVE enabled",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Removed State -> SQL DELETE", desc: "Row deleted when transaction flushes/commits", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Entity\npublic class Order {\n    @Id @GeneratedValue private Long id;\n    private String status;\n\n    // Cascade ALL + orphanRemoval deletes an OrderItem if removed from this list!\n    @OneToMany(mappedBy = \"order\", cascade = CascadeType.ALL, orphanRemoval = true)\n    private List<OrderItem> items = new ArrayList<>();\n}\n\n@Transactional\npublic void markPaid(Long orderId) {\n    Order order = orderRepo.findById(orderId).orElseThrow(); // 1. Now MANAGED!\n    order.setStatus(\"PAID\");                                  // 2. Dirty Checking tracks this!\n    order.getItems().remove(0);                               // 3. orphanRemoval deletes child row!\n    // Notice: NO extra orderRepo.save(order) needed — SQL UPDATE & DELETE run on commit!\n}",
              explanation: "Inside `@Transactional`, you do not need to call `orderRepo.save(order)` after modifying a loaded entity—Hibernate dirty checking flushes the `UPDATE` and orphan `DELETE` automatically at commit."
            },
            tradeoffs: "• **Cascade Safety Rule**: Never put `CascadeType.REMOVE` or `CascadeType.ALL` on `@ManyToOne` or `@ManyToMany` links—deleting one `Order` could accidentally cascade-delete a shared `Customer` or `Product`!",
            followUpQuestions: [
              {
                "question": "Why does repo.save(entity) execute an extra SELECT when given a Detached entity with a manually assigned ID?",
                "answer": "`SimpleJpaRepository.save()` treats an entity as new only when its ID is `null` (by default). When you manually assign a UUID or String ID before saving, Spring calls `entityManager.merge()`, which executes a `SELECT` first to check if the row exists unless the entity implements `Persistable<ID>` with `isNew()`."
              },
              {
                "question": "Compare `CascadeType.REMOVE` vs `orphanRemoval = true` on `@OneToMany` parent-child collections.",
                "answer": "`CascadeType.REMOVE` deletes child rows only when the parent entity itself is deleted. `orphanRemoval = true` also deletes any child automatically when it is removed from the parent's collection (`parent.getItems().remove(child)`)."
              }
            ],
            usedInProduction: "Aggregate roots like `Order` -> `OrderItem` enable `CascadeType.ALL` and `orphanRemoval = true` on `@OneToMany`, while `@ManyToOne` links keep cascades disabled.",
            importantTakeaways: [
              "Managed entities auto-persist field edits at commit via dirty checking—no extra `repo.save()` is needed.",
              "Use `orphanRemoval = true` when child rows cannot exist outside the parent collection.",
              "Never put `CascadeType.REMOVE` on `@ManyToOne` or `@ManyToMany` associations."
            ],
            relatedTopics: ["sb-jpa-1", "sb-lazy-initialization-exception", "sb-transaction-readonly"]
          }
        },
        {
          id: "sb-derived-queries-jpql",
          question: "When should you use Derived Query Methods vs @Query (JPQL) vs Native SQL queries in Spring Data JPA?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use Derived Query Methods (`findByEmail`) for simple 1–2 field lookups, `@Query` JPQL for joins, DTO projections, and portable updates, and Native SQL (`nativeQuery = true`) for database-specific features like PostgreSQL `JSONB`, window functions, or CTEs.",
            mentalModel: "Think of ordering at a restaurant: Derived methods are pointing to a two-word menu combo (`findByEmail`), JPQL is customizing ingredients in a standard kitchen language that works on any database, and Native SQL is using a specialized brick oven built only in Postgres.",
            whatItIs: "**Decision Guide for Clean Repositories:**\n1. **Derived Query Methods**: Ideal for short lookups like `existsByEmail` or `findByCustomerIdAndStatus`. Stop using them once a method name grows past 2–3 conditions (`findByAAndBOrCOrderByD` hurts readability and couples method names to schema refactoring).\n2. **`@Query` (JPQL)**: Queries Java `@Entity` class and field names rather than SQL tables. Spring validates JPQL syntax at startup, keeps queries portable across Postgres/MySQL/Oracle, and supports `JOIN FETCH` and `SELECT new Dto(...)` projections.\n3. **Native SQL (`nativeQuery = true`)**: Queries raw table and column names directly. Choose it for Postgres `JSONB` operators (`->>`), `INSERT ... ON CONFLICT` upserts, CTEs (`WITH`), or window functions (`RANK() OVER (...)`).",
            whyItExists: "Data access spans simple key lookups, multi-entity joins, and vendor-specific SQL tuning. Offering Derived queries, JPQL, and Native SQL lets teams match complexity without abandoning one repository interface.",
            comparisonTable: {
              title: "Derived Queries vs JPQL vs Native SQL",
              headers: ["Approach", "Queries Against", "Validated at Startup?", "DB Portable?", "Ideal Use Case"],
              rows: [
                ["Derived Method", "Entity field names", "✅ Yes", "✅ Yes", "1–2 field checks (`findByEmail`)"],
                ["`@Query` (JPQL)", "Entity classes & fields", "✅ Yes", "✅ Yes", "Joins (`JOIN FETCH`), DTO projections, updates"],
                ["Native SQL", "Raw DB tables & columns", "❌ Fails at runtime if typo", "❌ Vendor-locked", "Postgres JSONB, Window functions, Bulk upserts"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public interface OrderRepository extends JpaRepository<Order, UUID> {\n    // 1. Derived: clean & short\n    List<Order> findByCustomerIdAndStatus(UUID customerId, OrderStatus status);\n\n    // 2. JPQL: clean JOIN FETCH avoiding N+1 queries\n    @Query(\"SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id\")\n    Optional<Order> findWithItems(@Param(\"id\") UUID id);\n\n    // 3. Bulk Update: requires @Modifying(clearAutomatically = true) + @Transactional\n    @Modifying(clearAutomatically = true)\n    @Query(\"UPDATE Order o SET o.status = :status WHERE o.createdAt < :cutoff\")\n    int expireOldOrders(@Param(\"status\") OrderStatus status, @Param(\"cutoff\") Instant cutoff);\n\n    // 4. Native SQL: vendor-specific Postgres JSONB query\n    @Query(value = \"SELECT * FROM orders WHERE metadata->>'channel' = :ch\", nativeQuery = true)\n    List<Order> findByChannel(@Param(\"ch\") String channel);\n}",
              explanation: "Always add `@Modifying(clearAutomatically = true)` on bulk `UPDATE` or `DELETE` JPQL queries so Hibernate clears stale cached entities from the Persistence Context."
            },
            tradeoffs: "• **Native SQL Pagination**: Using `Pageable` with complex native queries requires supplying an explicit `countQuery = \"SELECT count(*) ...\"`.\n• **SQL Injection Prevention**: Always bind inputs with `:namedParam`—never concatenate user strings into `@Query` strings.",
            followUpQuestions: [
              {
                "question": "Why does @Modifying need clearAutomatically = true?",
                "answer": "Bulk `UPDATE` and `DELETE` queries bypass Hibernate's First-Level Cache and run straight against the database. Without `clearAutomatically = true`, calling `findById()` later in the same transaction returns stale entity values from memory."
              },
              {
                "question": "When does a long Derived Query like `findByStatusAndCreatedAtAfterAndCustomerTierInOrderByIdDesc` become an anti-pattern?",
                "answer": "Beyond 2–3 conditions, long derived method names become hard to read and tie callers to every field rename—replace them with an explicit `@Query` JPQL method (or `Specification` / QueryDSL for dynamic filter UIs)."
              }
            ],
            usedInProduction: "Teams typically use Derived queries and JPQL for ~70% of domain logic and Native SQL or `JdbcTemplate` for reporting, Postgres `JSONB`, and window queries.",
            importantTakeaways: [
              "Keep derived query names short (1–2 fields); switch to `@Query` JPQL for joins and longer conditions.",
              "Always pair bulk `@Modifying` queries with `clearAutomatically = true` (and `flushAutomatically = true` if needed).",
              "Reserve `nativeQuery = true` for vendor-specific SQL like `JSONB`, CTEs, or `ON CONFLICT` upserts."
            ],
            relatedTopics: ["sb-jpa-1", "sb-jpa-projections", "sb-n-plus-1-problem"]
          }
        },
        {
          id: "sb-jpa-projections",
          question: "How do Projections work in Spring Data JPA and why are Record/Class Projections better than Entity queries?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Projections tell Hibernate to `SELECT` only the columns your endpoint actually needs (such as `id`, `username`, and `email`) instead of loading an entire `@Entity`. Record and closed-interface projections skip dirty-checking snapshots, reduce memory and network I/O, and prevent `LazyInitializationException`.",
            mentalModel: "Think of checking in at airport security: you only need a passenger's name and boarding pass (`DTO Projection`). Fetching a full `@Entity` is like forcing every traveler to haul their entire home filing cabinet through the checkpoint.",
            whatItIs: "**Comparing the 3 Projection Types:**\n1. **Java Record / Class DTO (`SELECT new ...`) — Best Default**: Hibernate queries strictly the constructor fields (`SELECT u.id, u.username, u.email`) and instantiates immutable Records with zero proxy or snapshot overhead.\n2. **Closed Interface Projection**: Declare an interface with matching getters (`String getEmail()`). Spring selects only those columns and backs it with a lightweight proxy—great for derived query methods.\n3. **Open Interface Projection (Avoid on Large Queries)**: Uses SpEL expressions like `@Value(\"#{target.first + ' ' + target.last}\")`, which forces Hibernate to select **all entity columns** into memory anyway.\n\n**Why Projections Beat Full Entities on Read APIs:**\n• Transfers smaller SQL rows (skipping heavy `TEXT` or `JSONB` blobs).\n• Skips Hibernate's `loadedState` dirty-checking snapshot arrays in heap.\n• Safe to serialize directly in `@RestController`.",
            whyItExists: "Loading 5,000 rows of 40-column entities just to render a three-column table wastes database I/O, fills JVM heap with dirty-checking snapshots, and triggers garbage-collection pauses.",
            comparisonTable: {
              title: "Entity Query vs Closed Interface vs Record DTO Projection",
              headers: ["Type", "SQL Columns Selected", "Dirty Checking Overhead", "Recommendation"],
              rows: [
                ["Full `@Entity`", "ALL table columns (`SELECT *`)", "High (keeps memory snapshots)", "Only when **updating** data"],
                ["Record / Class DTO", "Only constructor fields", "Zero!", "**Best for read APIs**"],
                ["Closed Interface", "Only getter fields", "Zero (light proxy)", "Clean for derived queries"],
                ["Open Interface (SpEL)", "ALL columns (hidden penalty!)", "Yes", "Avoid on large tables"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Immutable Java 17 Record Projection\npublic record UserSummaryDto(Long id, String username, String email) {}\n\npublic interface UserRepository extends JpaRepository<User, Long> {\n\n    // ✅ Record Projection via JPQL: selects ONLY 3 columns!\n    @Query(\"\"\"\n        SELECT new com.company.dto.UserSummaryDto(u.id, u.username, u.email)\n        FROM User u WHERE u.active = true\n    \"\"\")\n    List<UserSummaryDto> findActiveSummaries();\n\n    // ✅ Closed Interface Projection (works with derived method names too!)\n    interface EmailOnly { String getEmail(); }\n    List<EmailOnly> findByDepartment(String department);\n}",
              explanation: "In Record projections, Hibernate runs `SELECT u.id, u.username, u.email FROM users ...` and never tracks those rows in the Persistence Context."
            },
            tradeoffs: "• **Read-Only Contract**: Projected Records and interfaces are not managed entities—you cannot mutate and auto-save them via dirty checking.\n• **Package Name Requirement**: JPQL `SELECT new ...` requires the fully qualified DTO class name (`com.company.dto.UserSummaryDto`) in most setups.",
            followUpQuestions: [
              {
                "question": "Can you pass dynamic projection types into one repository method?",
                "answer": "Yes—declare `<T> List<T> findByActiveTrue(Class<T> type);` on your repository and pass `UserSummaryDto.class` or `EmailOnly.class` at call time."
              },
              {
                "question": "Why do Open Projections (`#{target.first + ' ' + target.last}` SpEL) defeat SQL column pruning?",
                "answer": "Closed interface and Record projections compile down to `SELECT col1, col2`, whereas SpEL Open Projections can reference any field dynamically, forcing Hibernate to select the full entity (`SELECT *`) into memory."
              }
            ],
            usedInProduction: "High-throughput read, search, and dashboard endpoints standardize on Record or closed-interface projections to cut heap allocation and latency by 50–80%.",
            importantTakeaways: [
              "Use Record or closed-interface projections on read-only endpoints instead of fetching full `@Entity` objects.",
              "Projections avoid Hibernate dirty-checking snapshots and prevent `LazyInitializationException`.",
              "Avoid SpEL Open Projections on large tables because they fall back to loading every entity column."
            ],
            relatedTopics: ["sb-derived-queries-jpql", "sb-jpa-pagination-sorting", "sb-l1-vs-l2-cache"]
          }
        },
        {
          id: "sb-jpa-auditing",
          question: "How do you implement automatic entity auditing (@CreatedDate, @LastModifiedDate, @CreatedBy) in Spring Data JPA?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Enable JPA auditing with `@EnableJpaAuditing`, place `@EntityListeners(AuditingEntityListener.class)` on a `@MappedSuperclass` base entity holding `@CreatedDate`, `@LastModifiedDate`, and `@CreatedBy`, and expose an `AuditorAware<String>` bean reading the user from `SecurityContextHolder`.",
            mentalModel: "Think of a building badge scanner: whenever any service creates or updates a database row, `AuditingEntityListener` checks the wall clock and reads the actor's badge from `AuditorAware` to stamp `createdAt`, `updatedAt`, and `createdBy` automatically.",
            whatItIs: "**4-Step Auditing Setup:**\n1. **Enable Auditing in a Dedicated Config**: Put `@EnableJpaAuditing` on a `@Configuration` class such as `JpaConfig` (not on your `@SpringBootApplication` main class, or `@WebMvcTest` slices will fail).\n2. **Create a `@MappedSuperclass` Base Entity**: Declare `@CreatedDate` (`updatable = false`), `@LastModifiedDate`, `@CreatedBy`, and `@LastModifiedBy` once so domain entities inherit them cleanly.\n3. **Attach `AuditingEntityListener`**: Add `@EntityListeners(AuditingEntityListener.class)` so JPA hooks `@PrePersist` and `@PreUpdate` populate the audit columns before SQL runs.\n4. **Provide an `AuditorAware<String>` Bean**: Return the authenticated principal from `SecurityContextHolder`, with a fallback like `\"SYSTEM\"` for `@Scheduled` jobs or Kafka consumers.",
            whyItExists: "Compliance frameworks such as SOC 2, PCI-DSS, and HIPAA require reliable creation and modification timestamps and actor tracking. Centralizing auditing prevents developers from manually setting timestamps across dozens of service methods.",
            codeDemo: {
              language: "java",
              code: "@MappedSuperclass\n@EntityListeners(AuditingEntityListener.class)\npublic abstract class BaseAuditableEntity {\n    @CreatedDate\n    @Column(nullable = false, updatable = false)\n    private Instant createdAt;\n\n    @LastModifiedDate\n    @Column(nullable = false)\n    private Instant updatedAt;\n\n    @CreatedBy\n    @Column(updatable = false)\n    private String createdBy;\n}\n\n@Configuration\n@EnableJpaAuditing\npublic class AuditConfig {\n    @Bean\n    public AuditorAware<String> auditorProvider() {\n        return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())\n            .filter(Authentication::isAuthenticated)\n            .map(Authentication::getName)\n            .or(() -> Optional.of(\"SYSTEM\")); // Safe fallback for cron/Kafka jobs!\n    }\n}",
              explanation: "Returning a fallback like `Optional.of(\"SYSTEM\")` avoids null `created_by` columns when `@Scheduled` tasks or Kafka consumers persist entities outside an HTTP request."
            },
            tradeoffs: "• **`@WebMvcTest` Slice Trap**: Placing `@EnableJpaAuditing` directly on `@SpringBootApplication` breaks `@WebMvcTest` (`JPA metamodel must not be empty`) because web slice tests do not load JPA beans—always place `@EnableJpaAuditing` on a separate `JpaConfig` class.\n• **Last-Write-Only Scope**: Spring Data JPA auditing stores only the latest modifier on the row itself, not full change history.",
            followUpQuestions: [
              {
                "question": "How is Hibernate Envers different from Spring Data JPA Auditing?",
                "answer": "Spring Data JPA Auditing tracks only the latest timestamps and user directly on the entity row (`updatedAt`, `updatedBy`). Hibernate Envers maintains separate revision audit tables (`orders_aud`) storing every historical snapshot and field diff over time."
              },
              {
                "question": "How does `AuditorAware<String>` resolve the current actor inside `@Async` or Kafka threads?",
                "answer": "`SecurityContextHolder` is `ThreadLocal` to the HTTP request by default. For background Kafka consumers or scheduled workers without an HTTP security context, `AuditorAware` should fall back cleanly to a system identifier such as `\"SYSTEM_WORKER\"` or read a propagated user header."
              }
            ],
            usedInProduction: "Enterprise fintech, healthcare, and SaaS microservices extend a shared `BaseAuditableEntity` across core tables and keep `@EnableJpaAuditing` isolated in `JpaConfig`.",
            importantTakeaways: [
              "Always put `@EnableJpaAuditing` on a separate `@Configuration` class, never on `@SpringBootApplication`.",
              "Include a safe fallback such as `\"SYSTEM\"` in `AuditorAware` for non-HTTP background jobs.",
              "Use Hibernate Envers instead if you need full row version history rather than just the latest `updatedAt`/`updatedBy`."
            ],
            relatedTopics: ["sb-jpa-1", "sb-authentication-vs-authorization", "sb-springboottest-vs-webmvctest"]
          }
        },
        {
          id: "sb-jpa-pagination-sorting",
          question: "How do Page<T> and Slice<T> differ in Spring Data JPA pagination, and why does Page<T> cause performance bottlenecks?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`Page<T>` runs two SQL queries—your data query plus a `SELECT COUNT(*)`—to compute total pages, whereas `Slice<T>` runs one query asking for `size + 1` rows to detect `hasNext()`. On multi-million-row tables, Keyset (Cursor) pagination (`WHERE id < :lastId`) keeps deep pages fast in O(1) index seeks.",
            mentalModel: "Think of browsing a warehouse catalog: `Page<T>` counts every item in the building just to print 'Page 2 of 48,120', `Slice<T>` peeks one item ahead to see if 'Load More' is needed, and Keyset pagination bookmarks your exact shelf (`id < 50000`) instead of walking from aisle 1 every time.",
            whatItIs: "**Why `Page<T>` and Deep `OFFSET` Slow Down at Scale:**\n1. **Double Query (`SELECT COUNT(*)`)**: Calling `Page<Transaction> findByAccountId(...)` runs Query 1 (`LIMIT 20`) and Query 2 (`SELECT COUNT(*)`)—which scans millions of MVCC rows in Postgres even if the user only checks page 1.\n2. **Expensive Deep `OFFSET`**: `LIMIT 20 OFFSET 1,000,000` still forces the database to scan and discard the first million rows before returning 20.\n\n**Choosing the Right Strategy:**\n• **`Page<T>`**: Use on small/medium admin tables that truly require numbered page links (`1, 2, 3 ... 50`).\n• **`Slice<T>`**: Use for infinite scroll or 'Next / Load More' feeds—it fetches `limit + 1` rows in 1 query and drops `COUNT(*)`.\n• **Keyset / Cursor Pagination**: Use on tables with millions of rows (`WHERE t.id < :lastId ORDER BY t.id DESC` + `PageRequest.of(0, 20)`). Every page seeks directly via B-Tree index in a few milliseconds.",
            whyItExists: "Running repeated `SELECT COUNT(*)` and high-`OFFSET` queries on 50-million-row order or ledger tables can peg database CPU at 100% and cause severe tail latency.",
            comparisonTable: {
              title: "Page<T> vs Slice<T> vs Keyset (Cursor) Pagination",
              headers: ["Strategy", "SQL Queries", "`COUNT(*)` Cost", "Deep Page Speed", "Best For"],
              rows: [
                ["`Page<T>`", "2 (Data + `COUNT(*)`)", "High on big tables", "Slow (`OFFSET` scans rows)", "Admin grids needing total count"],
                ["`Slice<T>`", "1 (`LIMIT size + 1`)", "Zero!", "Slow at deep `OFFSET`", "Feeds with Next / Prev buttons"],
                ["Keyset Cursor", "1 (`WHERE id < :last`)", "Zero!", "**Constant <5ms!**", "**Millions of rows / mobile timelines**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public interface TransactionRepo extends JpaRepository<Transaction, Long> {\n\n    // ✅ 1. Slice: 1 SQL query only (fetches size + 1 to detect hasNext())\n    Slice<TransactionDto> findByAccountId(UUID accountId, Pageable pageable);\n\n    // ✅ 2. Keyset Cursor: O(1) index seek even at row #10,000,000!\n    @Query(\"\"\"\n        SELECT t FROM Transaction t\n        WHERE t.accountId = :accId AND t.id < :lastId\n        ORDER BY t.id DESC\n    \"\"\")\n    List<Transaction> findNextCursorPage(@Param(\"accId\") UUID accId,\n                                         @Param(\"lastId\") Long lastId,\n                                         Pageable pageable); // Pass PageRequest.of(0, 20)!\n}",
              explanation: "Pass `PageRequest.of(0, 20)` alongside the Keyset cursor query so SQL `OFFSET` stays `0` while `t.id < :lastId` seeks straight into the B-Tree index."
            },
            tradeoffs: "• **Cursor Navigation Limit**: Keyset pagination cannot jump straight from Page 1 to Page 73—it only supports Next, Previous, or Load More.\n• **`JOIN FETCH` + `Pageable` Crash Risk**: Never pair `Pageable` with a `@OneToMany JOIN FETCH`—Hibernate emits `HHH90003004` (`applying in memory!`), drops SQL `LIMIT`, and loads the entire table into JVM RAM. Fetch paginated parent IDs first, then load children with `WHERE id IN :ids`.",
            followUpQuestions: [
              {
                "question": "Why does JOIN FETCH on a @OneToMany break Pageable pagination in Hibernate?",
                "answer": "A SQL join duplicates parent rows for every child (1 parent with 5 children produces 5 SQL rows), so SQL `LIMIT 10` would cut off children mid-parent. To avoid that, Hibernate drops `LIMIT`, pulls all matching rows into JVM heap, and paginates in memory—fix it by paging parent IDs first, then fetching children with `WHERE id IN :ids`."
              },
              {
                "question": "When returning `Page<Order>` on a 50M-row Postgres table, how does Hibernate run two queries and why does the second query crawl?",
                "answer": "Query 1 fetches the fast `LIMIT 20` page, while Query 2 runs `SELECT COUNT(*) FROM orders` scanning millions of MVCC tuples. Switching 'Load More' feeds to `Slice<T>` (which requests `limit + 1` rows) or Keyset Cursor pagination eliminates `COUNT(*)` completely."
              }
            ],
            usedInProduction: "Social timelines, bank transaction histories, and activity feeds switch from `Page<T>` to `Slice<T>` or Keyset Cursor pagination once tables pass a million rows.",
            importantTakeaways: [
              "Use `Slice<T>` instead of `Page<T>` whenever the UI only needs 'Load More' or 'Next' rather than total page counts.",
              "Use Keyset Cursor pagination (`WHERE id < :lastId`) on multi-million-row tables to eliminate slow `OFFSET` scans.",
              "Never combine `Pageable` with `@OneToMany JOIN FETCH`—page parent IDs first, then fetch child associations."
            ],
            relatedTopics: ["sb-jpa-1", "sb-jpa-projections", "sb-n-plus-1-problem"]
          }
        }
      ]
    },
    {
      id: "transaction-management",
      title: "Transaction Management & Pitfalls",
      questions: [
        {
          id: "sb-transactional-1",
          question: "Why might @Transactional NOT roll back, even when an exception is thrown?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "By default, Spring `@Transactional` rolls back only on unchecked `RuntimeException` and `Error`—checked exceptions commit unless you add `rollbackFor = Exception.class`. Rollback also fails silently on `this.` self-invocation, `private` methods, or swallowed `try-catch` blocks.",
            mentalModel: "Think of an escrow guard at a building entrance (`AOP Proxy`): external callers pass the guard, who opens and watches the transaction; if you slip down an internal hallway (`this.method()`) or silence the alarm inside a `try-catch`, the guard thinks everything succeeded and commits.",
            whatItIs: "**5 Classic Reasons `@Transactional` Commits Instead of Rolling Back:**\n1. **Checked Exception Thrown**: Spring treats checked exceptions (`IOException`, `InsufficientFundsException`) as recoverable—so `accountRepo.debit(...)` commits unless you declare `@Transactional(rollbackFor = Exception.class)`.\n2. **Same-Class Self-Invocation (`this.method()`)**: Calling a `@Transactional` method from another method in the same class skips the Spring CGLIB proxy, so no transaction starts.\n3. **Swallowed Exception in `try-catch`**: Catching and logging an exception without re-throwing lets the method return normally, instructing Spring to commit.\n4. **Non-Public / `final` Methods**: Spring CGLIB proxies cannot intercept `private` or `final` methods, silently ignoring `@Transactional`.\n5. **Inner `Propagation.REQUIRES_NEW`**: An inner method using `REQUIRES_NEW` runs in its own independent transaction and commits even if the outer method later fails.",
            whyItExists: "Spring inherited the Java EJB convention where unchecked exceptions signal unexpected failures (rollback) and checked exceptions signal expected business conditions (commit). Developers unaware of that default or proxy boundaries can accidentally save partial writes.",
            internalWorking: "1. On an external bean call, Spring's `TransactionInterceptor` obtains a `TransactionStatus` from `PlatformTransactionManager` (`JpaTransactionManager`) and binds the JDBC connection (`autoCommit = false`) to `ThreadLocal`.\n2. If the target method exits by throwing `Throwable`, `RuleBasedTransactionAttribute.rollbackOn(ex)` checks your `rollbackFor` rules—defaulting to `ex instanceof RuntimeException || ex instanceof Error`.\n3. When `rollbackOn()` returns `false` (checked exception without `rollbackFor`), `TransactionInterceptor` calls `commitTransactionAfterReturning()`, saving all SQL statements already flushed.",
            flowDiagram: {
              title: "How @Transactional AOP Proxy Decides Commit vs Rollback",
              subtitle: "What happens when a method throws Checked vs RuntimeException",
              steps: [
                { step: 1, title: "External Bean Calls service.transfer()", desc: "Enters Spring CGLIB Transaction Interceptor Proxy", icon: "🚪" },
                { step: 2, title: "Starts DB Transaction & Runs Method", desc: "Binds JDBC Connection to current ThreadLocal", icon: "⚙️" }
              ],
              branches: {
                condition: "What Kind of Exception Left the Method?",
                options: [
                  {
                    label: "RuntimeException (or rollbackFor match)",
                    badgeText: "↩️ AUTO ROLLBACK",
                    description: "Rolls back all SQL inserts/updates cleanly",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Proxy Executes DB ROLLBACK", desc: "Database returns to clean state before method started", icon: "🛡️" }
                    ]
                  },
                  {
                    label: "Checked Exception (or Swallowed in catch)",
                    badgeText: "⚠️ PARTIAL COMMIT BUG!",
                    description: "Without rollbackFor = Exception.class",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Proxy Executes DB COMMIT!", desc: "Partial data saved even though exception was thrown!", icon: "🐛" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class PaymentService {\n\n    // ✅ FIX 1: Always add rollbackFor = Exception.class on critical writes\n    @Transactional(rollbackFor = Exception.class)\n    public void transfer(Long fromId, Long toId, BigDecimal amount) throws InsufficientFundsException {\n        accountRepo.debit(fromId, amount);  // Executed\n        if (!hasBalance(fromId)) {\n            throw new InsufficientFundsException(); // Checked ex -> Now safely ROLLS BACK debit!\n        }\n        accountRepo.credit(toId, amount);\n    }\n\n    // ❌ TRAP: If you catch an error cleanly and still want rollback, mark rollbackOnly:\n    // catch (Exception e) { TransactionAspectSupport.currentTransactionStatus().setRollbackOnly(); }\n}",
              explanation: "Adding `rollbackFor = Exception.class` guarantees checked business exceptions trigger a full database rollback instead of committing partial writes."
            },
            tradeoffs: "• **Explicit Rollback Rules**: Always declare `@Transactional(rollbackFor = Exception.class)` on write workflows and verify rollback paths with Testcontainers integration tests—never assume all exceptions roll back automatically.",
            followUpQuestions: [
              {
                "question": "What causes UnexpectedRollbackException in Spring?",
                "answer": "An inner `@Transactional` method sharing the outer `REQUIRED` transaction throws a `RuntimeException`, which marks the shared transaction `rollbackOnly`. If the outer method catches that exception and tries to return normally, Spring cannot commit a `rollbackOnly` transaction and throws `UnexpectedRollbackException`."
              },
              {
                "question": "How does swallowing an exception inside a `try-catch` block inside a `@Transactional` service affect rollback?",
                "answer": "Catching and ignoring a `RuntimeException` prevents `TransactionInterceptor` from seeing the failure, so Spring commits partial SQL writes. Always re-throw the exception or explicitly call `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`."
              }
            ],
            usedInProduction: "Payment and order services enforce SonarQube/ArchUnit checks forbidding `@Transactional` on private methods and requiring `rollbackFor = Exception.class` on critical writes.",
            importantTakeaways: [
              "Default `@Transactional` only rolls back `RuntimeException` and `Error`—add `rollbackFor = Exception.class` for checked exceptions.",
              "Never swallow exceptions inside `@Transactional` unless you call `setRollbackOnly()` or re-throw.",
              "Keep `@Transactional` on `public` methods called from external beans (no `this.` self-invocation)."
            ],
            relatedTopics: ["sb-transaction-propagation", "sb-transactional-self-invocation", "sb-scn-4"]
          }
        },
        {
          id: "sb-transaction-propagation",
          question: "Can you explain all 7 Propagation types in Spring @Transactional with concrete real-world use cases?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`REQUIRED` (default) joins or opens a transaction, `REQUIRES_NEW` suspends the outer one to run independently, `NESTED` uses a JDBC savepoint, `MANDATORY` requires an active transaction, `SUPPORTS` uses one if present, `NOT_SUPPORTED` suspends it, and `NEVER` forbids one.",
            mentalModel: "Think of joining a team meeting: `REQUIRED` joins the active room or books a new one, `REQUIRES_NEW` steps into a separate private call whose decisions stand even if the main meeting is cancelled, `NESTED` sets a whiteboard checkpoint, and `NEVER` refuses to speak if a meeting is open.",
            whatItIs: "**The 7 Propagation Modes in Practice:**\n1. **`REQUIRED` (Default)**: Joins the caller's existing transaction, or opens a new one if none exists.\n2. **`REQUIRES_NEW`**: Pauses the caller's transaction and opens a completely separate JDBC connection and transaction. Even if `OrderService.checkout()` rolls back, `AuditService.recordFailure()` commits permanently.\n3. **`NESTED`**: Runs inside the same connection using a JDBC savepoint so child failure rolls back only to the savepoint.\n4. **`MANDATORY`**: Joins an active transaction and throws `IllegalTransactionStateException` if called without one.\n5. **`SUPPORTS`**: Participates if a transaction exists; otherwise runs non-transactionally.\n6. **`NOT_SUPPORTED`**: Suspends any active transaction while running (useful for non-DB work).\n7. **`NEVER`**: Throws an exception if an active transaction already exists.",
            whyItExists: "Complex workflows often need side tasks—like recording failed payment attempts or security audits—to persist permanently even when the parent business transaction rolls back.",
            internalWorking: "1. When entering a method with `Propagation.REQUIRES_NEW`, `AbstractPlatformTransactionManager` suspends the current `TransactionSynchronizationManager` resources (storing the outer JDBC connection in a `SuspendedResourcesHolder`).\n2. It requests a second physical JDBC connection from HikariCP, binds it to `ThreadLocal`, runs the inner method, and commits or rolls back that second connection.\n3. Finally, it restores the outer `SuspendedResourcesHolder` so `OrderService` resumes on Connection #1.",
            comparisonTable: {
              title: "All 7 @Transactional Propagation Types",
              headers: ["Propagation", "When Tx Exists", "When No Tx", "Real Use Case"],
              rows: [
                ["`REQUIRED` (default)", "Joins existing", "Starts new", "Normal business service methods"],
                ["`REQUIRES_NEW`", "Suspends + starts new", "Starts new", "**Audit logs**, failure metrics that must commit"],
                ["`NESTED`", "Creates JDBC savepoint", "Starts new", "Recoverable batch items"],
                ["`MANDATORY`", "Joins existing", "Throws exception", "Internal methods never meant to run standalone"],
                ["`SUPPORTS`", "Joins existing", "Runs non-tx", "Optional read lookups"],
                ["`NOT_SUPPORTED`", "Suspends active tx", "Runs non-tx", "Long non-DB work / legacy stored procs"],
                ["`NEVER`", "Throws exception", "Runs non-tx", "Strict non-transactional checks"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderService {\n    private final AuditService auditService;\n\n    @Transactional(rollbackFor = Exception.class) // REQUIRED\n    public void checkout(Order order) {\n        try {\n            orderRepo.save(order);\n            paymentClient.charge(order); // Suppose this throws RuntimeException\n        } catch (Exception ex) {\n            // Audit log commits permanently in its own REQUIRES_NEW tx!\n            auditService.recordFailure(order.getId(), ex.getMessage());\n            throw ex; // Order insert rolls back cleanly!\n        }\n    }\n}\n\n@Service\npublic class AuditService {\n    @Transactional(propagation = Propagation.REQUIRES_NEW)\n    public void recordFailure(UUID orderId, String reason) {\n        auditRepo.save(new AuditLog(orderId, reason)); // Commits independently!\n    }\n}",
              explanation: "`recordFailure()` must live in a separate Spring bean (`AuditService`) rather than inside `OrderService`, otherwise `this.` self-invocation skips `REQUIRES_NEW`."
            },
            tradeoffs: "• **`REQUIRES_NEW` Connection-Pool Deadlock**: Because the outer transaction holds Connection #1 open while `REQUIRES_NEW` borrows Connection #2, each thread consumes **2 simultaneous HikariCP connections**—under burst load when `poolSize` equals active request threads, every thread holding Connection #1 can block forever waiting for Connection #2!",
            followUpQuestions: [
              {
                "question": "When should you prefer NESTED over REQUIRES_NEW?",
                "answer": "Prefer `NESTED` with plain JDBC (`JdbcTemplate`) when you want savepoint rollback inside a single connection without risking two-connection HikariCP pool deadlocks. Note that standard `JpaTransactionManager` with Hibernate does not support `NESTED` savepoints out of the box."
              },
              {
                "question": "What connection-pool deadlock happens when calling `Propagation.REQUIRES_NEW` inside an active `@Transactional` caller?",
                "answer": "The outer transaction keeps Connection #1 checked out while `REQUIRES_NEW` requests Connection #2 from HikariCP. If 20 concurrent threads fill a 20-connection pool with Connection #1, none can acquire Connection #2 and the pool deadlocks until `connection-timeout`."
              }
            ],
            usedInProduction: "Payment gateways isolate failure audit logs in a dedicated `AuditService` with `REQUIRES_NEW`—or decouple them onto async events/queues to avoid holding two DB connections.",
            importantTakeaways: [
              "`REQUIRED` is the default; use `REQUIRES_NEW` sparingly in a separate bean when an audit log must commit despite outer rollback.",
              "Every active `REQUIRES_NEW` call inside an outer transaction holds two HikariCP connections at once—watch out for pool deadlock.",
              "`NESTED` uses JDBC savepoints on one connection (`JdbcTemplate`), not supported by standard `JpaTransactionManager`."
            ],
            relatedTopics: ["sb-transactional-1", "sb-transactional-self-invocation", "sb-hikaricp-connection-pool"]
          }
        },
        {
          id: "sb-transaction-isolation",
          question: "What are the 4 Transaction Isolation Levels and what concurrency anomalies do they prevent?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "SQL defines four isolation levels balancing consistency against concurrency: `READ_UNCOMMITTED` (allows dirty reads), `READ_COMMITTED` (Postgres/Oracle default), `REPEATABLE_READ` (MySQL InnoDB default), and `SERIALIZABLE` (strictest, prevents phantom reads too).",
            mentalModel: "Think of reading a shared Google Doc while teammates edit it: `READ_UNCOMMITTED` shows half-typed sentences before they save (Dirty Read), `READ_COMMITTED` shows only saved versions (though re-reading later can show new saves), `REPEATABLE_READ` freezes your view when you start, and `SERIALIZABLE` locks the document for one editor at a time.",
            whatItIs: "**The 3 Concurrency Anomalies Explained Simply:**\n1. **Dirty Read**: Transaction A reads uncommitted changes written by Transaction B—and Transaction B later rolls back, leaving A acting on data that never existed.\n2. **Non-Repeatable Read**: Transaction A reads `balance = 100`. Transaction B updates `balance = 50` and commits. When A reads the same row again inside the same transaction, it sees `50`.\n3. **Phantom Read**: Transaction A queries `WHERE amount > 100` and gets 5 rows. Transaction B inserts a 6th matching row and commits. When A re-runs the same query, a new 'phantom' row appears.\n\n**Configuring Isolation in Spring:**\n• Keep `Isolation.DEFAULT` (Postgres `READ_COMMITTED`, MySQL `REPEATABLE_READ`) for standard OLTP endpoints.\n• Use `@Transactional(isolation = Isolation.REPEATABLE_READ, readOnly = true)` when a financial report runs multiple queries that must see one consistent point-in-time snapshot.",
            whyItExists: "Databases must isolate concurrent transactions so thousands of simultaneous readers and writers do not corrupt balances, trigger double-spending, or observe inconsistent report totals.",
            comparisonTable: {
              title: "4 Isolation Levels vs Prevented Anomalies",
              headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read", "DB Default & Note"],
              rows: [
                ["`READ_UNCOMMITTED`", "❌ Allowed", "❌ Allowed", "❌ Allowed", "Never use in financial apps"],
                ["`READ_COMMITTED`", "✅ Prevented", "❌ Allowed", "❌ Allowed", "**Postgres / Oracle default**"],
                ["`REPEATABLE_READ`", "✅ Prevented", "✅ Prevented", "⚠️ Prevented in InnoDB / PG MVCC*", "**MySQL InnoDB default**"],
                ["`SERIALIZABLE`", "✅ Prevented", "✅ Prevented", "✅ Prevented", "Slowest; high contention / retries"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class LedgerReportService {\n\n    // Consistent point-in-time snapshot across multiple queries inside 1 transaction\n    @Transactional(isolation = Isolation.REPEATABLE_READ, readOnly = true)\n    public BalanceReport calculateQuarterlyBalance(int quarter) {\n        BigDecimal opening = accountRepo.sumOpeningBalances(quarter);\n        BigDecimal closing = accountRepo.sumClosingBalances(quarter);\n        // Both queries see the exact same frozen snapshot even if concurrent trades commit!\n        return new BalanceReport(opening, closing);\n    }\n}",
              explanation: "Setting `isolation = Isolation.REPEATABLE_READ` ensures both `sumOpeningBalances` and `sumClosingBalances` read from the exact same frozen snapshot even if new trades commit in between."
            },
            tradeoffs: "• **`SERIALIZABLE` Contention Overhead**: `SERIALIZABLE` prevents every anomaly, **but** frequently triggers serialization conflict errors (`CannotAcquireLockException`) requiring app retry loops.\n• **Selective Locking Alternative**: For inventory or balances, keep default `READ_COMMITTED` and guard hot rows with Optimistic `@Version` or `SELECT ... FOR UPDATE`.",
            followUpQuestions: [
              {
                "question": "How does PostgreSQL/MySQL implement isolation without blocking every reader?",
                "answer": "They use MVCC (Multi-Version Concurrency Control): readers read an immutable snapshot version of rows while writers create new row versions, so readers never block writers and writers never block readers."
              },
              {
                "question": "Why does `Read Committed` remain PostgreSQL and Spring's default over `Serializable` for high-throughput OLTP?",
                "answer": "`Serializable` tracks predicate locks (SSI) and throws `40001 SerializationFailure` under concurrent writes, forcing expensive retries. `Read Committed` paired with `@Version` or `SELECT FOR UPDATE` scales much more smoothly."
              }
            ],
            usedInProduction: "Payment platforms run `READ_COMMITTED` for normal API traffic and `REPEATABLE_READ` or row-level locks on settlement reports and account ledgers.",
            importantTakeaways: [
              "Postgres defaults to `READ_COMMITTED`; MySQL InnoDB defaults to `REPEATABLE_READ`.",
              "Use `REPEATABLE_READ` when multiple queries in one transaction need a consistent point-in-time snapshot.",
              "Avoid global `SERIALIZABLE` on busy tables—use `READ_COMMITTED` plus `@Version` or `SELECT FOR UPDATE`."
            ],
            relatedTopics: ["sb-optimistic-vs-pessimistic-locking", "sb-transaction-readonly", "sb-transactional-1"]
          }
        },
        {
          id: "sb-transactional-self-invocation",
          question: "Why does self-invocation break @Transactional in Spring Boot and what are 3 ways to solve it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring `@Transactional` works through an AOP proxy wrapped around your bean. Calling `this.saveOrder()` from inside the same class skips that proxy completely, so `@Transactional` (and `@Async`, `@Cacheable`, or `@Retryable`) is ignored—fix it by extracting another bean or using `TransactionTemplate`.",
            mentalModel: "Think of a security desk at the front entrance of a building: visitors coming from outside (`OrderController -> OrderService`) pass the desk (`Spring Proxy`), which opens the transaction; walking from Room A to Room B inside the same building (`this.saveOrder()`) never passes the front desk, so no transaction opens.",
            whatItIs: "**Why Self-Invocation Fails & 3 Ways to Fix It:**\n• **Trace of the Bug**: `OrderController` calls `orderService.processOrder()` (which has no `@Transactional`). Inside `processOrder()`, `this.saveOrder()` calls the raw `OrderService` object directly rather than the proxy wrapper—so `@Transactional` on `saveOrder()` never runs.\n\n**3 Proven Solutions:**\n1. **Extract to Another `@Service` (Cleanest)**: Move `saveOrder()` into `OrderPersistenceService` and inject it into `OrderService`. Calling `persistenceService.saveOrder()` crosses a real Spring bean proxy boundary.\n2. **Use `TransactionTemplate` (Best for Same-Class Control)**: Inject Spring's `TransactionTemplate` and wrap only the DB step in `txTemplate.executeWithoutResult(...)`. No proxy magic is involved, and slow HTTP fraud checks stay outside the transaction.\n3. **Self-Injection via `@Lazy` (Quick Workaround)**: Inject `@Lazy private final OrderService self;` and call `self.saveOrder()`. Use only when refactoring is impractical.",
            whyItExists: "Spring uses dynamic proxies by default rather than modifying `.class` bytecode at compile time. Proxy-based AOP intercepts only calls entering through the Spring bean reference, making self-invocation a classic trap.",
            internalWorking: "1. At startup, Spring's `BeanPostProcessor` wraps `OrderService` in a CGLIB subclass proxy (`OrderService$$SpringCGLIB$$0`) that holds a reference to the real target instance and a `TransactionInterceptor`.\n2. External callers receive the proxy reference, so `proxy.method()` runs `TransactionInterceptor` first and then delegates to `target.method()`.\n3. Inside `target.processOrder()`, `this` points directly to the unwrapped `target` object, so `this.saveOrder()` jumps straight to the method body without entering `TransactionInterceptor`.",
            flowDiagram: {
              title: "Why `this.method()` Bypasses @Transactional",
              subtitle: "Comparing external call (through AOP Proxy) vs internal self-invocation",
              steps: [
                { step: 1, title: "Controller Calls orderService.processOrder()", desc: "Controller calls Spring's CGLIB Proxy (no @Transactional on processOrder)", icon: "📞" }
              ],
              branches: {
                condition: "How Does processOrder() Call saveOrder()?",
                options: [
                  {
                    label: "Same Class: this.saveOrder() (BUG)",
                    badgeText: "❌ PROXY BYPASSED",
                    description: "Skips Spring TransactionInterceptor completely",
                    color: "red",
                    steps: [
                      { step: "2a", title: "Direct Java Pointer Call on `this`", desc: "@Transactional is IGNORED — NO rollback on error!", icon: "🐛" }
                    ]
                  },
                  {
                    label: "Separate Service OR TransactionTemplate (FIX)",
                    badgeText: "✅ PROXY / TX ACTIVE",
                    description: "Real DB transaction opens cleanly",
                    color: "green",
                    steps: [
                      { step: "2b", title: "Calls External Collaborator Bean (or TransactionTemplate)", desc: "Proxy opens & commits/rolls back transaction safely", icon: "🛡️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderService {\n    private final OrderPersistenceService persistenceService; // ✅ Fix 1: Separate bean\n    private final TransactionTemplate transactionTemplate;      // ✅ Fix 2: Programmatic\n\n    public void processOrder(Order order) {\n        // Step 1: Do slow non-DB API validation OUTSIDE any DB transaction!\n        fraudClient.verify(order);\n\n        // Step 2: Open short, fast transaction ONLY for the DB save:\n        transactionTemplate.executeWithoutResult(status -> orderRepo.save(order));\n        // OR: persistenceService.saveWithTransaction(order);\n    }\n}",
              explanation: "Using `TransactionTemplate` or a collaborator service both fixes self-invocation and keeps slow external API calls (`fraudClient.verify`) outside the database transaction."
            },
            tradeoffs: "• **Same Trap Across Spring AOP**: Self-invocation also silently breaks `@Async`, `@Cacheable`, `@PreAuthorize`, and `@Retryable`.\n• **Bonus Win with `TransactionTemplate`**: Keeping HTTP calls outside `TransactionTemplate` stops slow network APIs from holding HikariCP connections open.",
            followUpQuestions: [
              {
                "question": "Can AspectJ compile-time weaving solve self-invocation?",
                "answer": "Yes—full AspectJ compile-time or load-time weaving injects transaction bytecode directly into `.class` files so `this.method()` works too, though most teams prefer `TransactionTemplate` or a separate `@Service` to avoid AspectJ build complexity."
              },
              {
                "question": "Why does injecting the bean into itself (`@Lazy self`) work yet hurt clean architecture compared to extracting a second `@Service`?",
                "answer": "Self-injection introduces circular wiring solely to trick the CGLIB proxy, whereas extracting a dedicated class like `OrderPersistenceService` improves Single Responsibility and keeps unit tests clean."
              }
            ],
            usedInProduction: "One of the top Spring production pitfalls; engineering teams catch it with SonarQube/ArchUnit rules and prefer `TransactionTemplate` for workflows mixing HTTP calls and DB writes.",
            importantTakeaways: [
              "Calling `this.method()` inside the same bean bypasses Spring's AOP proxy, silently ignoring `@Transactional`, `@Async`, and `@Cacheable`.",
              "Fix cleanly by extracting a collaborator `@Service` or using `TransactionTemplate`.",
              "Keep external HTTP calls outside `TransactionTemplate` so DB connections are held for milliseconds, not seconds."
            ],
            relatedTopics: ["sb-transactional-1", "sb-aop-internals", "sb-scn-4"]
          }
        },
        {
          id: "sb-transaction-readonly",
          question: "What does @Transactional(readOnly = true) actually do under the hood with Hibernate and JDBC?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Transactional(readOnly = true)` skips Hibernate dirty-checking snapshots to save heap RAM, sets `FlushMode.MANUAL` to skip unnecessary flushes, and marks the JDBC connection read-only so routers can direct queries to a Read Replica database.",
            mentalModel: "Think of an 'Observer Only' museum pass: because security knows you cannot touch or rearrange any painting, guards do not waste time taking before-and-after inspection photos of every room (`no dirty-checking memory snapshots`), cutting memory and CPU overhead dramatically.",
            whatItIs: "**What Changes Under the Hood with `readOnly = true`:**\n1. **Skips Dirty-Checking Snapshots**: Normally, Hibernate stores an extra in-memory copy of every loaded entity's fields so it can detect edits at commit. `readOnly = true` turns off those snapshots, slashing heap allocation on large queries.\n2. **Sets `FlushMode.MANUAL`**: Hibernate skips scanning managed entities for changes before running queries or committing.\n3. **Enables Read-Replica Routing**: `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` becomes `true`, allowing `AbstractRoutingDataSource` (wrapped in `LazyConnectionDataSourceProxy`) to route read queries to a standby Read Replica.\n4. **Database Driver Optimization**: JDBC calls `connection.setReadOnly(true)`, letting Postgres (`SET TRANSACTION READ ONLY`) or MySQL drivers optimize or guard against accidental writes.",
            whyItExists: "Typical microservices execute 80–90% read queries. Skipping Hibernate dirty-checking snapshots and routing reads to replicas cuts JVM garbage collection pressure and protects the primary database.",
            internalWorking: "1. Spring's `TransactionInterceptor` sets `TransactionSynchronizationManager.setCurrentTransactionReadOnly(true)` before obtaining a connection—crucial when paired with `LazyConnectionDataSourceProxy`, which waits until the first SQL query to ask `AbstractRoutingDataSource` for the `READ` vs `WRITE` DataSource.\n2. `JpaTransactionManager` instructs Hibernate's `Session` to use `FlushMode.MANUAL` and `defaultReadOnly = true`.\n3. When entities load into the Persistence Context, Hibernate skips copying `loadedState` snapshots and omits dirty checks on commit.",
            codeDemo: {
              language: "java",
              code: "@Service\n@Transactional(readOnly = true) // ✅ Put readOnly = true at class level by default!\npublic class CatalogService {\n    private final ProductRepository productRepo;\n    public CatalogService(ProductRepository productRepo) { this.productRepo = productRepo; }\n\n    // Inherits readOnly = true: no snapshots, routed to Read Replica\n    public List<ProductDto> search(String keyword) {\n        return productRepo.search(keyword).stream().map(ProductDto::from).toList();\n    }\n\n    // Override ONLY on write methods!\n    @Transactional(rollbackFor = Exception.class)\n    public void updatePrice(Long id, BigDecimal price) {\n        Product p = productRepo.findById(id).orElseThrow();\n        p.setPrice(price); // Dirty checking is ACTIVE here\n    }\n}",
              explanation: "Placing `@Transactional(readOnly = true)` at the class level and overriding only write methods with `@Transactional(rollbackFor = Exception.class)` is a clean, high-performance Spring Boot default."
            },
            tradeoffs: "• **Silent Missed-Update Risk**: Mutating a loaded entity inside a `readOnly = true` method will not flush automatically to the database.\n• **Maximum Read Performance**: Pair `@Transactional(readOnly = true)` with Record/DTO projections so Hibernate does not even instantiate managed entities.",
            followUpQuestions: [
              {
                "question": "How do you route readOnly = true transactions automatically to a Read Replica DB?",
                "answer": "Extend `AbstractRoutingDataSource` to inspect `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` and return `\"READ\"` or `\"WRITE\"` keys, and wrap it in `LazyConnectionDataSourceProxy` so Spring acquires the physical connection only after the transaction metadata is set."
              },
              {
                "question": "Why does pairing `@Transactional(readOnly = true)` with DataSource routing let microservices offload queries onto Read Replicas?",
                "answer": "Wrapping `AbstractRoutingDataSource` in `LazyConnectionDataSourceProxy` delays physical connection lookup until the first SQL statement, after `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` is already `true`—routing reads straight to replicas."
              }
            ],
            usedInProduction: "E-commerce catalogs and reporting services use class-level `@Transactional(readOnly = true)` paired with Primary/Read-Replica routing.",
            importantTakeaways: [
              "Set `@Transactional(readOnly = true)` at the service class level and override only write methods.",
              "`readOnly = true` disables Hibernate dirty-checking snapshots (`FlushMode.MANUAL`), saving CPU and heap memory.",
              "Combine `LazyConnectionDataSourceProxy` + `AbstractRoutingDataSource` to route `readOnly = true` calls to Read Replicas."
            ],
            relatedTopics: ["sb-transactional-1", "sb-jpa-projections", "sb-hikaricp-connection-pool"]
          }
        },
        {
          id: "sb-distributed-transactions-saga",
          question: "Why is 2PC (Two-Phase Commit) an anti-pattern in modern microservices, and how does the Saga Pattern solve distributed transactions?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Two-Phase Commit (2PC) locks rows across multiple microservice databases simultaneously, so one slow or crashed service stalls everything. The Saga pattern avoids distributed locks by chaining local transactions—if a later step fails, compensating actions (such as releasing reserved stock) undo earlier commits.",
            mentalModel: "Think of booking a trip: 2PC puts the Airline, Hotel, and Car Rental agents on one three-way call holding seats locked until all three agree—if the Car agent drops, nobody can hang up. A Saga books Flight, then Hotel, then Car one by one; if Car fails, you simply call Airline and Hotel to cancel (`Compensating Action`).",
            whatItIs: "**The 2 Ways to Coordinate a Saga:**\n1. **Choreography (Event-Driven, e.g. Kafka)**:\n   • No central coordinator: `OrderService` saves a `PENDING` order and emits `OrderCreated` -> `InventoryService` reserves stock and emits `StockReserved` -> `PaymentService` charges the card.\n   • If payment fails, `PaymentService` emits `PaymentFailed`, and `InventoryService` listens and releases the reserved stock.\n   • Best for simple 2–4 step flows.\n2. **Orchestration (Central Coordinator)**:\n   • A dedicated orchestrator (`OrderSagaOrchestrator` or Temporal workflow) invokes each service step by step and explicitly triggers compensating rollbacks on failure.\n   • Best for complex 5+ step workflows with timeouts, retries, and clear visibility.",
            whyItExists: "Each microservice owns its private database (`Order DB`, `Inventory DB`, `Payment DB`). Classic ACID locks cannot span independent services over a network without destroying availability and latency.",
            comparisonTable: {
              title: "2PC vs Saga Choreography vs Saga Orchestration",
              headers: ["Approach", "Locking / Availability", "Consistency Model", "Best For"],
              rows: [
                ["2PC / XA", "Locks multiple DBs (slow, fragile)", "Strong immediate consistency", "Monoliths / legacy mainframes only"],
                ["Saga (Choreography)", "Non-blocking local txs only", "Eventual consistency", "Simple 2–4 step async event chains"],
                ["Saga (Orchestration)", "Non-blocking local txs only", "Eventual consistency", "Complex 5+ step workflows with timeouts"]
              ]
            },
            flowDiagram: {
              title: "Order Checkout Saga with Compensating Rollback",
              subtitle: "Local transactions chained across independent microservice DBs",
              steps: [
                { step: 1, title: "1. OrderService: Save Order (PENDING)", desc: "Local DB tx commits cleanly (no distributed lock)", icon: "📦" },
                { step: 2, title: "2. InventoryService: Reserve Stock", desc: "Local Inventory DB deducts stock", icon: "🏭" }
              ],
              branches: {
                condition: "Does Step 3 (PaymentService Charge) Succeed?",
                options: [
                  {
                    label: "Payment Succeeds",
                    badgeText: "✓ COMPLETE ORDER",
                    description: "Happy path forward",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Order Marked CONFIRMED", desc: "ShippingService schedules delivery", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Payment Fails / Declined",
                    badgeText: "↩️ COMPENSATING ACTIONS",
                    description: "Undo previous committed steps cleanly",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Inventory Runs releaseStock()", desc: "Adds reserved stock back (Compensating Tx)", icon: "🔄" },
                      { step: "4b", title: "Order Marked CANCELLED", desc: "System returns cleanly to consistent state", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderSagaOrchestrator {\n    public void checkout(OrderRequest req) {\n        UUID orderId = orderClient.createPendingOrder(req);\n        try {\n            inventoryClient.reserveStock(orderId, req.items()); // Local Tx 1\n            paymentClient.charge(orderId, req.amount());        // Local Tx 2 (Suppose fails!)\n            orderClient.confirmOrder(orderId);                  // Complete\n        } catch (PaymentFailedException ex) {\n            // Compensating transactions MUST be idempotent!\n            inventoryClient.releaseStock(orderId, req.items()); // Undo Tx 1\n            orderClient.cancelOrder(orderId, ex.getMessage());\n        }\n    }\n}",
              explanation: "In a Saga, both forward steps and compensating rollbacks (`releaseStock`) must be idempotent so duplicate Kafka events or HTTP retries never double-release inventory or double-refund."
            },
            tradeoffs: "• **Eventual Consistency (No Dirty-Read Isolation)**: While a Saga is in progress, readers can briefly see an order in `PENDING` state before it becomes `CONFIRMED` or `CANCELLED`.\n• **Design Fix**: Model explicit intermediate statuses (`PENDING`, `RESERVING`, `CONFIRMED`, `CANCELLED`) so downstream consumers treat uncommitted Saga states safely.",
            followUpQuestions: [
              {
                "question": "Why is idempotency mandatory in Saga compensating transactions?",
                "answer": "Message brokers and HTTP retries provide at-least-once delivery. If `releaseStock(orderId)` is delivered twice, idempotency ensures the inventory is credited back only once."
              },
              {
                "question": "How do Spring Boot teams manage compensating Saga timeouts without writing brittle homegrown retry daemons?",
                "answer": "Teams pair Spring Boot services with durable workflow engines like Temporal.io (which handles state replay and timers automatically) or use the Transactional Outbox pattern with Kafka and explicit `FAILED_COMPENSATED` audit states."
              }
            ],
            usedInProduction: "Multi-service checkout, ride dispatch, and travel booking platforms at Uber, Airbnb, and Amazon use Sagas paired with the Outbox pattern, Kafka, or Temporal.",
            importantTakeaways: [
              "Avoid 2PC across microservices—use Sagas composed of independent local transactions and compensating actions.",
              "Use Choreography for simple 2–4 step event chains and Orchestration for complex multi-step workflows.",
              "Every forward and compensating Saga step must be idempotent and use explicit intermediate states like `PENDING`."
            ],
            relatedTopics: ["sb-outbox-pattern", "sb-kafka-idempotent-consumer", "sb-transactional-1"]
          }
        }
      ]
    },
    {
      id: "hibernate-performance-tuning",
      title: "Hibernate Performance & Tuning",
      questions: [
        {
          id: "sb-n-plus-1-problem",
          question: "What is the N+1 Query Problem in Hibernate/JPA and what are 3 concrete ways to eliminate it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "The N+1 problem happens when one query loads N parent entities (such as 3 Orders or 50 Authors) and looping over a lazy child collection triggers N extra `SELECT` queries—N+1 queries total. Fix it with `JOIN FETCH`, `@EntityGraph`, or `@BatchSize`, and never use `FetchType.EAGER`.",
            mentalModel: "Think of cooking 3 recipes: instead of making 1 trip to grab all 3 recipe cards and then 3 separate car trips back to the grocery store for each recipe's ingredients (`1 + 3 = 4 trips`), `JOIN FETCH` brings everything home in a single trip.",
            whatItIs: "**Concrete 3-Order / 3-Author Trace:**\n• Suppose `findAll()` loads **3 Authors** (1 SQL query: `SELECT * FROM authors`).\n• Your loop then calls `author.getBooks().size()` for Author 1, Author 2, and Author 3. Because `books` is lazy (`FetchType.LAZY`), Hibernate fires **3 separate extra queries** (`SELECT * FROM books WHERE author_id = 1`, `= 2`, `= 3`).\n• With 3 parents that is 4 queries; with 500 orders on a list endpoint, it becomes **501 roundtrips**.\n\n**The 3 Clean Fixes:**\n1. **JPQL `JOIN FETCH`**: `SELECT DISTINCT a FROM Author a LEFT JOIN FETCH a.books` loads parents and children together in **1 SQL `JOIN`**.\n2. **`@EntityGraph(attributePaths = {\"books\"})`**: Generates the same `LEFT JOIN` declaratively on Spring Data repository methods without writing custom JPQL.\n3. **`@BatchSize(size = 50)` (or `hibernate.default_batch_fetch_size=50`)**: Batches child lookups into `WHERE author_id IN (1, 2, 3, ... 50)`—safe to combine with `Pageable` pagination.",
            whyItExists: "JPA defaults `@OneToMany` collections to `FetchType.LAZY` so loading a parent does not always pull thousands of child rows—but iterating over those collections inside a service or mapper quietly explodes into hundreds of SQL roundtrips.",
            internalWorking: "1. When Hibernate loads `Author` rows, it initializes each `@OneToMany List<Book> books` field with an uninitialized `PersistentBag` proxy instead of querying the `books` table.\n2. The first time code calls `author.getBooks().size()` or iterates over `books`, `PersistentBag.initialize()` checks the current `Session` and runs `SELECT ... FROM books WHERE author_id = ?` for that single parent.\n3. Adding `@BatchSize(size = 50)` tells Hibernate's `BatchFetchQueue` to remember up to 50 uninitialized parent keys loaded in the Session and fetch all their children together in one `IN (?, ?, ...)` SQL query.",
            comparisonTable: {
              title: "3 Ways to Fix N+1 Queries",
              headers: ["Fix", "Queries Fired", "Works with `Pageable`?", "Best Use Case"],
              rows: [
                ["`JOIN FETCH`", "1 SQL `JOIN`", "⚠️ Warn: breaks `@OneToMany` `Pageable`", "Non-paginated single/list fetch"],
                ["`@EntityGraph`", "1 SQL `LEFT JOIN`", "⚠️ Warn: breaks `@OneToMany` `Pageable`", "Clean reusable fetch on derived methods"],
                ["`@BatchSize(size = 50)`", "1 + `N/50` queries (`IN (...)`)", "✅ **Yes! Safe with `Pageable`**", "Paginated lists + avoiding `MultipleBagFetchException`"]
              ]
            },
            flowDiagram: {
              title: "N+1 Query Problem vs JOIN FETCH Solution",
              subtitle: "Fetching 50 Authors + their Books from PostgreSQL",
              steps: [
                { step: 1, title: "Service Fetches List<Author> (50 rows)", desc: "Calls authorRepo.findAll() + loops author.getBooks()", icon: "📚" }
              ],
              branches: {
                condition: "How Are Child Books Fetched?",
                options: [
                  {
                    label: "Default Lazy Loop (N+1 BUG)",
                    badgeText: "❌ 51 SQL QUERIES!",
                    description: "1 query for Authors + 50 queries for Books",
                    color: "red",
                    steps: [
                      { step: "2a", title: "1 + 50 Separate Roundtrips to DB", desc: "Massive network latency & DB CPU spike!", icon: "🐌" }
                    ]
                  },
                  {
                    label: "JOIN FETCH / @EntityGraph (FIX)",
                    badgeText: "✅ 1 SINGLE SQL QUERY",
                    description: "Loads Authors + Books in one JOIN",
                    color: "green",
                    steps: [
                      { step: "2b", title: "1 Single SQL JOIN Query", desc: "10x–50x faster with zero extra roundtrips", icon: "⚡" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "public interface AuthorRepository extends JpaRepository<Author, Long> {\n\n    // ✅ Fix 1: JPQL JOIN FETCH (1 SQL query!)\n    @Query(\"SELECT DISTINCT a FROM Author a LEFT JOIN FETCH a.books\")\n    List<Author> findAllWithBooks();\n\n    // ✅ Fix 2: Declarative @EntityGraph (works on standard method names)\n    @EntityGraph(attributePaths = {\"books\"})\n    List<Author> findAll();\n}\n\n// ✅ Fix 3: Put @BatchSize on child field -> 1 query per 50 authors using `IN (?, ?, ...)`\n// @OneToMany(mappedBy = \"author\") @BatchSize(size = 50) private List<Book> books;",
              explanation: "Never switch associations to `FetchType.EAGER` to hide N+1—`EAGER` forces Hibernate to load unwanted child tables on every query across the entire application."
            },
            tradeoffs: "• **`MultipleBagFetchException` Limit**: Hibernate throws `MultipleBagFetchException` if you `JOIN FETCH` two `List<>` bags in one query—use `Set<>`, split into two queries in one transaction, or use `@BatchSize`.\n• **`JOIN FETCH` + `Pageable` Trap**: Never combine `@OneToMany JOIN FETCH` with `Pageable`—use `@BatchSize` or 2-step ID pagination instead.",
            followUpQuestions: [
              {
                "question": "Why should you NEVER set FetchType.EAGER on @OneToMany to solve N+1?",
                "answer": "`FetchType.EAGER` affects every query globally across the application—even endpoints that never need children—and still triggers N+1 on JPQL queries or huge Cartesian joins and `MultipleBagFetchException`."
              },
              {
                "question": "What OOM risk triggers if you combine Hibernate `JOIN FETCH` collection queries with `Pageable` pagination?",
                "answer": "Hibernate logs `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!`, drops SQL `LIMIT`, pulls all matching parent and child rows into JVM RAM, and slices the page in memory. Fix it using 2-step ID pagination or `@BatchSize`."
              }
            ],
            usedInProduction: "CI test suites run SQL query-count assertions (via Datasource-Proxy or Hibernate statistics) to fail pull requests that introduce N+1 queries.",
            importantTakeaways: [
              "N+1 turns 1 parent query + N lazy-child queries into severe latency under list endpoints.",
              "Fix non-paginated fetches with `JOIN FETCH` or `@EntityGraph`, and paginated fetches with `@BatchSize` or 2-step ID queries.",
              "Never use `FetchType.EAGER` on collections—and never mix `@OneToMany JOIN FETCH` with `Pageable`."
            ],
            relatedTopics: ["sb-lazy-initialization-exception", "sb-jpa-pagination-sorting", "sb-jpa-projections"]
          }
        },
        {
          id: "sb-lazy-initialization-exception",
          question: "What causes LazyInitializationException and why is Open Session in View (OSIV) an anti-pattern in production?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`LazyInitializationException` occurs when code accesses a `LAZY` association after `@Transactional` closes the Hibernate Session (often during JSON serialization). Spring Boot enables Open Session in View (`OSIV`) by default to mask it, but OSIV holds DB connections hostage—disable it (`false`) and return DTOs.",
            mentalModel: "Think of a library reference desk: inside `@Transactional`, you are inside the open library so requesting lazy chapters works; once you go home (`Detached`), requesting a lazy chapter fails. Keeping OSIV `true` is like forcing the librarian to stand idle waiting while you mail your entire report to a slow client.",
            whatItIs: "**Why It Fails & Why OSIV Hurts Production:**\n1. **How the Exception Happens**: `OrderService` loads an `Order` inside `@Transactional` and returns the entity. `@Transactional` commits and closes the Hibernate `Session`. When `@RestController` or Jackson later calls `order.getItems()`, Hibernate has no open Session and throws `LazyInitializationException: could not initialize proxy - no Session`.\n2. **Why Default `open-in-view=true` Is Dangerous**: OSIV keeps the Hibernate `Session` and its borrowed HikariCP JDBC connection tied to the HTTP thread until the entire request finishes—even while calling slow external APIs or streaming JSON to a 3G mobile client. Under moderate concurrency, the connection pool starves.\n3. **The 3 Clean Production Fixes**:\n   • Set `spring.jpa.open-in-view=false` in `application.yml`.\n   • Eagerly fetch needed associations per query inside `@Transactional` using `JOIN FETCH` or `@EntityGraph`.\n   • Map entities to immutable **Java Record DTOs** inside the service before returning.",
            whyItExists: "Open Session in View was enabled by default years ago to simplify server-side Thymeleaf template rendering. In modern JSON REST APIs, leaving it enabled hides controller-layer N+1 queries and exhausts HikariCP connection pools under load.",
            internalWorking: "1. With `open-in-view=true`, `OpenEntityManagerInViewInterceptor` opens an `EntityManager` before `DispatcherServlet` invokes the controller and keeps it bound to `TransactionSynchronizationManager` until view/JSON rendering finishes.\n2. With `open-in-view=false`, `JpaTransactionManager` closes the `Session` and returns the JDBC connection to HikariCP immediately when `@Transactional` exits.\n3. Accessing an uninitialized `PersistentBag` or Hibernate proxy (`ByteBuddyInterceptor`) afterward sees `session == null` and throws `LazyInitializationException`.",
            flowDiagram: {
              title: "Why OSIV Exhausts Connection Pools vs Clean DTO Boundary",
              subtitle: "Always set `spring.jpa.open-in-view=false` in Spring Boot APIs",
              steps: [
                { step: 1, title: "Request Enters Service @Transactional", desc: "Borrows 1 DB Connection from HikariCP pool", icon: "🔌" }
              ],
              branches: {
                condition: "Is Open Session in View (OSIV) Enabled?",
                options: [
                  {
                    label: "OSIV = true (Default Anti-Pattern)",
                    badgeText: "❌ CONNECTION HELD HOSTAGE",
                    description: "Connection stays open through controller & slow JSON write",
                    color: "red",
                    steps: [
                      { step: "2a", title: "Controller Calls Slow API / Writes JSON", desc: "DB connection sits idle for seconds -> HikariCP pool starves!", icon: "🛑" }
                    ]
                  },
                  {
                    label: "OSIV = false + DTO in Service (BEST)",
                    badgeText: "✅ CONNECTION FREED EARLY",
                    description: "Use JOIN FETCH / EntityGraph -> return Record DTO",
                    color: "green",
                    steps: [
                      { step: "2b", title: "DB Connection Returns Immediately After Service", desc: "Controller safely serializes flat immutable DTO!", icon: "⚡" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// 1. Disable OSIV in application.yml!\n// spring:\n//   jpa:\n//     open-in-view: false\n\n@Service\n@Transactional(readOnly = true)\npublic class OrderQueryService {\n    private final OrderRepository orderRepo;\n    public OrderQueryService(OrderRepository orderRepo) { this.orderRepo = orderRepo; }\n\n    public OrderDto getOrderDetails(Long id) {\n        // ✅ Load lazy items inside the transaction via JOIN FETCH, then map to DTO!\n        Order order = orderRepo.findByIdWithItems(id).orElseThrow();\n        return OrderDto.from(order);\n    }\n}",
              explanation: "Disabling OSIV enforces a clean architectural boundary: all required relations are fetched via `JOIN FETCH` or DTO projections inside `@Transactional`, returning the HikariCP connection immediately."
            },
            tradeoffs: "• **Legacy Migration Note**: Turning `open-in-view=false` on an existing codebase may surface hidden lazy accesses in controllers—fix each endpoint by moving mapping into `@Transactional` services with `JOIN FETCH` or `@EntityGraph`.",
            followUpQuestions: [
              {
                "question": "Why does returning a DTO Record instead of an Entity from the Service prevent LazyInitializationException forever?",
                "answer": "A Record DTO holds plain values (`String`, `List<ItemDto>`) with no Hibernate proxy wrappers attached, so Jackson or `@Async` workers can read it safely long after the database Session closes."
              },
              {
                "question": "What performance failure occurs in production when `spring.jpa.open-in-view=true` stays enabled unchecked?",
                "answer": "Holding JDBC connections open during slow downstream HTTP calls and JSON streaming exhausts `HikariCP` pools under load while hiding accidental controller-layer N+1 lazy queries—always set `spring.jpa.open-in-view=false`."
              }
            ],
            usedInProduction: "Setting `spring.jpa.open-in-view=false` in base `application.yml` and returning Record DTOs is the #1 Spring Boot database hardening rule.",
            importantTakeaways: [
              "Always disable Open Session in View (`spring.jpa.open-in-view=false`) across all environments.",
              "Fetch lazy associations inside `@Transactional` using `JOIN FETCH` or `@EntityGraph`.",
              "Return Record DTOs—never JPA entities—from service methods so no proxy escapes the transaction."
            ],
            relatedTopics: ["sb-n-plus-1-problem", "sb-hikaricp-connection-pool", "sb-scn-3"]
          }
        },
        {
          id: "sb-l1-vs-l2-cache",
          question: "What is the difference between First-Level Cache and Second-Level Cache in Hibernate?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Hibernate's First-Level Cache (L1) is built into every `Session` and lives only for one `@Transactional` call. Second-Level Cache (L2) is optional and shared across all requests and threads (via Ehcache, Hazelcast, or Redis) for rarely changing lookup data.",
            mentalModel: "Think of an office: L1 Cache is the scratchpad on your desk for one task—fast while you work, thrown away when you finish. L2 Cache is the shared reference binder in the hallway that every teammate reuses across separate requests.",
            whatItIs: "**How L1 and L2 Cache Differ in Practice:**\n1. **First-Level Cache (L1 — Always On)**:\n   • Scoped to a single `EntityManager` / Hibernate `Session` (destroyed when the transaction ends).\n   • Calling `countryRepo.findById(\"US\")` twice inside the same `@Transactional` method hits the database only once and returns the exact same Java object (`c1 == c2`).\n2. **Second-Level Cache (L2 — Opt-In)**:\n   • Disabled by default (`hibernate.cache.use_second_level_cache=true`).\n   • Shared across all requests and threads (or across pods when backed by Redis/Hazelcast).\n   • Suitable only for static reference entities such as `Country`, `Currency`, or `TaxBracket`.",
            whyItExists: "L1 prevents duplicate primary-key SQL queries within a single request and ensures object identity inside a transaction. L2 (or Spring `@Cacheable` with Redis) prevents thousands of requests per minute from repeatedly querying static lookup tables.",
            internalWorking: "1. When `findById(42)` runs, Hibernate checks the current `Session`'s `PersistenceContext` map (`EntityKey(Country, 42)`)—an L1 hit returns the managed instance with zero SQL.\n2. On an L1 miss, if L2 is enabled for that entity, Hibernate checks the shared `RegionFactory` (Ehcache/Redis) using `Country#42` and hydrates the cached field array into a fresh L1 entity.\n3. On an L2 miss, Hibernate executes `SELECT ... WHERE code = ?` and populates both L1 and L2.",
            comparisonTable: {
              title: "Hibernate L1 vs L2 Cache",
              headers: ["Aspect", "First-Level Cache (L1)", "Second-Level Cache (L2)"],
              rows: [
                ["Scope", "Single Session / Transaction", "Whole Application / Redis Cluster"],
                ["Enabled by Default?", "✅ Always ON", "❌ Optional (explicit config)"],
                ["Thread-Safe?", "No (1 thread per Session)", "✅ Yes (shared across threads)"],
                ["Best For", "Repeats inside 1 request", "Static reference tables (Countries, Categories)"]
              ]
            },
            flowDiagram: {
              title: "How Hibernate Checks L1 -> L2 -> Database on findById()",
              subtitle: "Read-through cache lookup path in JPA/Hibernate",
              steps: [
                { step: 1, title: "repo.findById(42) Called", desc: "Inside active Hibernate Session", icon: "🔍" },
                { step: 2, title: "Check L1 Cache (Current Session)", desc: "Fastest in-memory map lookup — hit if already loaded in this tx", icon: "⚡" },
                { step: 3, title: "If L1 Miss -> Check L2 Cache (If Enabled)", desc: "Shared Ehcache / Redis entity cache across requests", icon: "📦" }
              ],
              branches: {
                condition: "Found in L1 or L2 Cache?",
                options: [
                  {
                    label: "Cache HIT",
                    badgeText: "✓ RETURN WITHOUT SQL",
                    description: "Zero database query executed",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Return Entity from L1 / L2", desc: "L2 hydrates entity copy into current Session", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Cache MISS",
                    badgeText: "🗄️ EXECUTE SQL SELECT",
                    description: "Fetches from DB & caches result",
                    color: "amber",
                    steps: [
                      { step: "4b", title: "Query Database & Populate L1 + L2", desc: "Next lookup gets an instant cache hit!", icon: "💾" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Enable L2 Cache on a read-mostly lookup Entity:\n@Entity\n@Cacheable // Standard Jakarta annotation\n@org.hibernate.annotations.Cache(usage = CacheConcurrencyStrategy.READ_ONLY)\npublic class Country {\n    @Id private String code; // e.g., \"US\", \"IN\"\n    private String name;\n}\n\n// In application.yml:\n// spring.jpa.properties.hibernate.cache.use_second_level_cache: true",
              explanation: "In microservices, most teams prefer Spring's `@Cacheable` with Redis on DTOs in the service layer over Hibernate L2 Cache, because DTO caching avoids Hibernate entity cache-invalidation edge cases."
            },
            tradeoffs: "• **Shared-DB Stale Data Risk**: If another microservice, batch job, or DBA updates a table directly via SQL, Hibernate's L2 cache will keep serving stale entities until TTL expires.\n• **Spring `@Cacheable` Alternative**: Prefer `@Cacheable` + Redis on DTOs for explicit TTL and `@CacheEvict` control across services.",
            followUpQuestions: [
              {
                "question": "Why does Spring @Cacheable + Redis often beat Hibernate L2 Cache in microservices?",
                "answer": "`@Cacheable` caches lightweight JSON DTOs rather than Hibernate entity state, gives explicit per-key TTL and `@CacheEvict` control, and works cleanly with JPQL or native queries."
              },
              {
                "question": "Why can enabling Hibernate L2 Cache (`EhCache/Redis`) produce stale reads in shared-database microservices?",
                "answer": "Any external service, Flyway script, or DBA script modifying rows outside that app's Hibernate SessionFactory bypasses L2 invalidation, so L2 serves stale cached rows until TTL expiry—restrict L2 to rarely mutated static tables."
              }
            ],
            usedInProduction: "L1 operates automatically in every JPA transaction, while cross-request caching relies mostly on Spring `@Cacheable` with Redis (or Hibernate L2 strictly for static reference tables).",
            importantTakeaways: [
              "L1 cache is always on per Hibernate `Session`/`@Transactional` call and guarantees single-transaction identity.",
              "L2 cache is opt-in across requests, best limited to read-only static lookup data like countries or currencies.",
              "Prefer Spring `@Cacheable` + Redis on DTOs in microservices for simpler invalidation and TTL control."
            ],
            relatedTopics: ["sb-caching-redis", "sb-jpa-entity-lifecycle", "sb-jpa-projections"]
          }
        },
        {
          id: "sb-optimistic-vs-pessimistic-locking",
          question: "What is the difference between Optimistic Locking and Pessimistic Locking in Spring Data JPA?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Optimistic locking adds a `@Version` column, lets readers proceed with zero DB locks, and rejects stale writes at commit with `OptimisticLockException`. Pessimistic locking physically locks the row (`SELECT ... FOR UPDATE`) so concurrent writers wait in line until the lock is released.",
            mentalModel: "Think of editing a wiki versus claiming the last concert seat: Optimistic locking lets two editors open `version = 1` freely—the first saves `version = 2`, and the second gets rejected cleanly for holding stale `version = 1`. Pessimistic locking puts an exclusive hold on the last seat row until checkout completes.",
            whatItIs: "**How Both Strategies Work in SQL:**\n1. **Optimistic Locking (`@Version`)**:\n   • Hibernate reads `Account #10` (`balance = 100, version = 1`) with zero DB locks.\n   • On commit, Hibernate executes `UPDATE accounts SET balance = 150, version = 2 WHERE id = 10 AND version = 1`.\n   • If Transaction 1 already bumped `version` to `2`, Transaction 2's `UPDATE` matches `0` rows and Spring throws `ObjectOptimisticLockingFailureException`.\n2. **Pessimistic Locking (`@Lock(LockModeType.PESSIMISTIC_WRITE)`)**:\n   • Hibernate emits `SELECT * FROM seats WHERE id = ? FOR UPDATE`.\n   • Concurrent transactions trying to lock that same row block at the database until Transaction 1 commits (or hit a lock timeout).",
            whyItExists: "Without concurrency control, two simultaneous updates suffer the Lost Update anomaly: Transaction A reads \$100 and writes \$150, while Transaction B also read \$100 and overwrites it with \$120—erasing A's \$50 deposit.",
            internalWorking: "1. For `@Version`, Hibernate appends `AND version = ?` to every generated `UPDATE` and `DELETE` statement and checks the JDBC `executeUpdate()` affected row count—`0` rows triggers `StaleObjectStateException` / `ObjectOptimisticLockingFailureException`.\n2. For `PESSIMISTIC_WRITE`, Hibernate appends `FOR UPDATE` (and optional `WAIT 3` / `NOWAIT` via `jakarta.persistence.lock.timeout`), acquiring an exclusive database row-level write lock held until transaction commit or rollback.",
            comparisonTable: {
              title: "Optimistic vs Pessimistic Locking",
              headers: ["Aspect", "Optimistic Locking (`@Version`)", "Pessimistic Locking (`FOR UPDATE`)"],
              rows: [
                ["DB Lock Held?", "❌ No (checks version on `UPDATE`)", "✅ Yes (row locked until commit)"],
                ["Read Throughput", "**Very high** (non-blocking)", "Lower (concurrent writers queue up)"],
                ["Risk", "Requires app retry on conflict", "DB lock wait timeouts / deadlocks"],
                ["When to Use", "**90% of apps**: profiles, orders, moderate inventory", "**Hot spots**: flash sales, last ticket, money transfers"]
              ]
            },
            flowDiagram: {
              title: "How Optimistic (@Version) vs Pessimistic (FOR UPDATE) Handle Contention",
              subtitle: "Two users trying to update the same record at the exact same millisecond",
              steps: [
                { step: 1, title: "Tx 1 & Tx 2 Read Account #10 (Balance: 100, v=1)", desc: "Both start concurrently", icon: "⚡" }
              ],
              branches: {
                condition: "Which Locking Strategy Is Active?",
                options: [
                  {
                    label: "Optimistic Locking (@Version)",
                    badgeText: "🏷️ VERSION CHECK AT UPDATE",
                    description: "Tx 1 wins (v=2); Tx 2 rejected with OptimisticLockException",
                    color: "blue",
                    steps: [
                      { step: "2a", title: "Tx 1: UPDATE ... WHERE v=1 -> Success (v=2)", desc: "Zero row locks held while reading!", icon: "✅" },
                      { step: "3a", title: "Tx 2: UPDATE ... WHERE v=1 -> 0 Rows!", desc: "Throws OptimisticLockException -> Retry cleanly", icon: "🔄" }
                    ]
                  },
                  {
                    label: "Pessimistic Locking (FOR UPDATE)",
                    badgeText: "🔒 EXCLUSIVE DB ROW LOCK",
                    description: "Tx 1 locks row immediately; Tx 2 blocks & waits",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "Tx 1 Acquires Exclusive Row Lock", desc: "Tx 2 waits at DB until Tx 1 commits", icon: "🔐" },
                      { step: "3b", title: "Tx 1 Commits -> Tx 2 Reads Updated Row", desc: "Zero lost updates (watch lock timeouts!)", icon: "🛡️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// 1. Optimistic Locking: Just add @Version to your entity!\n@Entity\npublic class Account {\n    @Id private Long id;\n    private BigDecimal balance;\n    @Version private Long version; // Hibernate auto-checks and increments!\n}\n\n// 2. Pessimistic Locking: Lock specific hot row in Repository\npublic interface SeatRepository extends JpaRepository<Seat, Long> {\n    @Lock(LockModeType.PESSIMISTIC_WRITE) // Executes: SELECT ... FOR UPDATE\n    @QueryHints(@QueryHint(name = \"jakarta.persistence.lock.timeout\", value = \"3000\"))\n    @Query(\"SELECT s FROM Seat s WHERE s.id = :id\")\n    Optional<Seat> findByIdWithLock(@Param(\"id\") Long id);\n}",
              explanation: "Always pair `PESSIMISTIC_WRITE` with a `jakarta.persistence.lock.timeout` query hint so blocked transactions fail cleanly after 3 seconds instead of queuing indefinitely."
            },
            tradeoffs: "• **Optimistic Retry Loops**: Under low-to-moderate contention, combine `@Version` with `@Retryable` placed outside `@Transactional` so stale writes retry transparently.\n• **Pessimistic Deadlock Risk**: Always acquire pessimistic locks in a deterministic order (such as sorting account IDs ascending before locking both accounts in a transfer) to prevent AB-BA database deadlocks.",
            followUpQuestions: [
              {
                "question": "How would you choose between Optimistic vs Pessimistic locking for a flash-sale inventory system?",
                "answer": "During an intense flash sale where 1,000 users chase 5 items, Optimistic Locking causes 995 failed retries. Prefer Pessimistic Locking with a short lock timeout, an atomic conditional SQL update (`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty >= 1`), or Redis atomic `DECR`."
              },
              {
                "question": "What HTTP response status code should Global Exception Handlers return on `ObjectOptimisticLockingFailureException`?",
                "answer": "Map `ObjectOptimisticLockingFailureException` to HTTP `409 Conflict` (or retry transparently with `@Retryable(maxAttempts = 3)` outside the `@Transactional` boundary), never a raw `500 Internal Server Error`."
              }
            ],
            usedInProduction: "Optimistic `@Version` guards user profiles and order updates, while Pessimistic locking, atomic SQL updates, or Redis locks guard ticket seats and wallet balances.",
            importantTakeaways: [
              "Default to Optimistic `@Version` locking for most entities—it holds zero DB locks during reads.",
              "Use Pessimistic `FOR UPDATE` (always with a lock timeout and consistent lock ordering) for high-contention hot rows.",
              "Map unhandled `ObjectOptimisticLockingFailureException` to HTTP `409 Conflict`, or retry outside `@Transactional`."
            ],
            relatedTopics: ["sb-transaction-isolation", "sb-transactional-1"]
          }
        },
        {
          id: "sb-hikaricp-connection-pool",
          question: "How do you configure HikariCP for high-throughput production, and how do you diagnose connection leaks?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "HikariCP is Spring Boot's default JDBC connection pool. Keep `maximum-pool-size` modest (typically `10–25` per pod), set `max-lifetime` shorter than your DB idle timeout, and enable `leak-detection-threshold: 2000` in staging to log stack traces whenever a connection is held too long.",
            mentalModel: "Think of a 4-lane airport drop-off curb: cramming 500 taxis into the terminal at once (`maximum-pool-size=500`) gridlocks everyone, whereas keeping 15–20 active slots cycling smoothly moves far more passengers per minute.",
            whatItIs: "**How Connection Leaks Happen & 5 Essential HikariCP Settings:**\n• **How Leaks & Exhaustion Happen**: Suppose `OrderService` opens `@Transactional`, borrows 1 of 20 HikariCP connections, and then calls a slow external HTTP payment API taking 4 seconds—or manual `DataSource.getConnection()` code forgets `try-with-resources`, or OSIV (`open-in-view=true`) keeps the connection pinned during JSON serialization. With 20 concurrent requests, the pool hits 0 idle connections and new requests time out.\n1. **`maximum-pool-size` (Default: `10`)**: Keep per-pod pools small (`10–25`). Remember 10 Kubernetes pods × 20 connections already equals 200 connections on Postgres.\n2. **`connection-timeout` (Default: `30000ms`)**: Lower to `5000ms` so requests fail fast instead of stalling for 30 seconds.\n3. **`max-lifetime` (Default: `30m`)**: Set 2–5 minutes shorter than the database/firewall idle kill timeout so HikariCP retires connections cleanly before they go stale.\n4. **`leak-detection-threshold` (e.g. `2000ms`)**: Prints a warning stack trace whenever code holds a borrowed connection longer than 2 seconds.\n5. **Disable OSIV (`spring.jpa.open-in-view=false`)**: Returns connections immediately after `@Transactional` exits.",
            whyItExists: "Opening a new TCP + TLS + database authentication session takes 20–50 ms per query. Connection pooling reuses warm persistent connections in under 0.1 ms while bounding concurrent database load.",
            internalWorking: "1. HikariCP tracks active connections in a lock-free `ConcurrentBag` (`ThreadLocal` fast path + shared list) and hands out a `ProxyConnection` wrapper on `getConnection()`.\n2. When `leak-detection-threshold` is set, borrowing a connection schedules a one-shot `ProxyLeakTask` on a background `ScheduledExecutorService`.\n3. If `proxyConnection.close()` (returning it to the pool at transaction commit) has not been called within 2,000 ms, `ProxyLeakTask` logs the exact `Exception` stack trace captured when the connection was borrowed.",
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Safe Production HikariCP Config\nspring:\n  datasource:\n    hikari:\n      pool-name: OrderServicePool\n      maximum-pool-size: 20         # Total across K8s pods must fit DB max_connections!\n      minimum-idle: 10\n      connection-timeout: 5000      # Fail after 5s instead of hanging 30s\n      max-lifetime: 1500000         # 25 min (< DB 30m idle timeout)\n      leak-detection-threshold: 2000 # Logs stack trace if connection held > 2s!",
              explanation: "If logs show `HikariPool-1 - Connection is not available, request timed out after 5000ms`, inspect `leak-detection-threshold` traces, OSIV settings, slow SQL queries, or external HTTP calls wrapped inside `@Transactional`."
            },
            tradeoffs: "• **Over-Sizing Pool Trap**: Setting `maximum-pool-size=100` across 20 pods opens 2,000 Postgres connections, exhausting DB RAM and degrading throughput via context switching.\n• **Observability**: Expose HikariCP Micrometer metrics (`hikaricp.connections.active` and `.pending`) via Actuator/Prometheus and alert whenever pending threads exceed zero.",
            followUpQuestions: [
              {
                "question": "What causes HikariPool-1 - Connection is not available, request timed out in production?",
                "answer": "All pool connections are busy or leaked—typically caused by `open-in-view=true`, slow HTTP calls wrapped inside `@Transactional`, nested `REQUIRES_NEW` deadlocking the pool, unclosed manual `Connection` objects, or missing DB indexes."
              },
              {
                "question": "Why does PostgreSQL/HikariCP recommend sizing pools around `(Core_Count * 2) + Effective_Spindles` (~10–30) rather than 500 connections?",
                "answer": "Beyond ~20–30 active queries on an 8-core DB server, PostgreSQL wastes CPU on OS context switches and lock contention instead of executing queries. Keeping the pool small queues excess work cleanly in app memory and maximizes total DB throughput."
              }
            ],
            usedInProduction: "High-scale teams keep per-pod HikariCP pools small (`10–25`), disable OSIV, keep HTTP calls outside transactions, and alert on `hikaricp_connections_pending > 0`.",
            importantTakeaways: [
              "Keep `maximum-pool-size` modest (`10–25` per pod) and ensure `pods × poolSize` stays safely below DB `max_connections`.",
              "Enable `leak-detection-threshold` in staging/QA to catch unclosed JDBC connections and slow `@Transactional` HTTP calls.",
              "Disable OSIV (`open-in-view=false`) and set `max-lifetime` a few minutes below your DB/network idle timeout."
            ],
            relatedTopics: ["sb-lazy-initialization-exception", "sb-transaction-propagation", "sb-micrometer-prometheus"]
          }
        },
        {
          id: "sb-database-migrations-flyway",
          question: "How do you manage database schema migrations with Flyway or Liquibase in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `flyway-core` (plus its DB module like `flyway-database-postgresql`) and place versioned scripts (`V1__init.sql`, `V2__add_index.sql`) in `src/main/resources/db/migration/`. At startup, Flyway executes unapplied scripts in order before Hibernate boots and tracks checksums in `flyway_schema_history`.",
            mentalModel: "Think of Git commits for your database schema: instead of running `ALTER TABLE` by hand across staging and production, every change is a numbered `.sql` commit (`V1__`, `V2__`), and Flyway checks `flyway_schema_history` like `git log` to apply only missing migrations in order.",
            whatItIs: "**5 Golden Rules for Production Database Migrations:**\n1. **Disable `ddl-auto=update` in Production**: Always set `spring.jpa.hibernate.ddl-auto=validate` so Flyway or Liquibase owns schema changes and Hibernate verifies `@Entity` mappings match.\n2. **Use Strict Naming (`V<version>__<desc>.sql`)**: Notice the double underscore (`__`), as in `V1__create_orders.sql` and `V2__add_customer_idx.sql`.\n3. **Never Edit Deployed Migrations**: Flyway stores a SHA checksum of every applied file in `flyway_schema_history`; editing an already-applied `V1` script breaks startup with a checksum mismatch—always create a new `V3__fix.sql`.\n4. **Zero-Downtime Expand-Contract**: During rolling deploys, old pods still read old columns. Add new columns first (`V2`), deploy new code, backfill data, and drop old columns only in a later release (`V3`).\n5. **Avoid Table Locks on Indexes**: On large Postgres tables, use `CREATE INDEX CONCURRENTLY` (with `-- flyway:executeInTransaction=false`) so writes keep flowing.",
            whyItExists: "Manual SQL scripts cause dev, staging, and production schemas to drift silently, while Hibernate's `ddl-auto=update` cannot safely rename columns, drop obsolete constraints, or build non-blocking concurrent indexes.",
            flowDiagram: {
              title: "How Flyway Runs During Spring Boot Startup",
              subtitle: "Executes BEFORE Hibernate validates @Entity tables",
              steps: [
                { step: 1, title: "Spring Boot Boots & Connects DataSource", desc: "Initializes HikariCP pool before JPA starts", icon: "🔌" },
                { step: 2, title: "Flyway Acquires DB Lock & Checks flyway_schema_history", desc: "Finds already-applied scripts & verifies checksums", icon: "🔍" },
                { step: 3, title: "Applies Missing Scripts in Order (V2__, V3__)", desc: "Records version, duration, and checksum in history table", icon: "⚡", highlight: true },
                { step: 4, title: "Hibernate Starts with ddl-auto=validate", desc: "Confirms @Entity classes match new DB columns cleanly!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. src/main/resources/db/migration/V1__create_orders.sql\nCREATE TABLE orders (\n    id UUID PRIMARY KEY,\n    customer_id UUID NOT NULL,\n    amount NUMERIC(12,2) NOT NULL,\n    created_at TIMESTAMP WITH TIME ZONE NOT NULL\n);\n\n-- 2. src/main/resources/db/migration/V2__add_customer_idx.sql\nCREATE INDEX idx_orders_customer_id ON orders(customer_id);\n\n-- application.yml:\n-- spring.jpa.hibernate.ddl-auto: validate\n-- spring.flyway.enabled: true",
              explanation: "Pairing Flyway with `spring.jpa.hibernate.ddl-auto=validate` catches any drift between Java `@Entity` mappings and actual SQL tables immediately at startup."
            },
            tradeoffs: "• **Flyway vs Liquibase**: Flyway uses clean plain SQL files (fast and intuitive for SQL-fluent teams), while Liquibase supports XML/YAML/JSON changelogs with built-in rollback tags and database-agnostic abstractions.\n• **Concurrent Pod Boots**: Flyway acquires a database lock on `flyway_schema_history` so multiple Kubernetes pods starting simultaneously do not run the same migration twice.",
            followUpQuestions: [
              {
                "question": "What is the difference between Versioned (V__) and Repeatable (R__) migrations in Flyway?",
                "answer": "Versioned (`V__`) migrations run strictly once in numerical order for tables, `ALTER` statements, and data backfills. Repeatable (`R__`) migrations have no version number and re-run automatically whenever their file checksum changes—ideal for SQL views, functions, or triggers."
              },
              {
                "question": "How do you stop `ALTER TABLE orders ADD COLUMN ...` or index creation from locking a 100M-row table in Flyway Postgres migrations?",
                "answer": "In PostgreSQL 11+, adding a nullable column or a column with a constant `DEFAULT` completes as an instant metadata update. Creating indexes on huge tables, however, must use `CREATE INDEX CONCURRENTLY` inside a non-transactional migration (`-- flyway:executeInTransaction=false`)."
              }
            ],
            usedInProduction: "Production Java microservice pipelines pair Flyway or Liquibase with `ddl-auto=validate` and Testcontainers migration tests in CI.",
            importantTakeaways: [
              "Always use `ddl-auto=validate` in production and let Flyway or Liquibase manage all schema changes.",
              "Never modify an already-applied `V__` migration file—create a new versioned script instead.",
              "Follow Expand-Contract for column renames/drops and use `CREATE INDEX CONCURRENTLY` on large Postgres tables."
            ],
            relatedTopics: ["sb-jpa-1", "sb-hikaricp-connection-pool", "sb-testcontainers-integration"]
          }
        }
      ]
    }
  ]
};
