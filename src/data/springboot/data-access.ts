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
            quickAnswer: "Spring Data JPA builds a layer over JPA/Hibernate so you don't have to write boilerplate DAO code. You only declare an interface extending `JpaRepository<Entity, ID>` (plus method names like `findByEmail()`), and Spring generates the actual implementation and SQL queries automatically at startup.",
            mentalModel: "Think of an executive assistant:\n• Instead of writing 50 lines of `EntityManager` / JDBC code for every table, you simply write `findByDepartment(\"IT\")` on an interface.\n• Spring reads the method name at startup, generates the SQL behind the scenes, and runs it safely.",
            whatItIs: "**What Spring Data JPA Gives You Out of the Box:**\n• **Zero DAO Boilerplate**: Extending `JpaRepository<User, Long>` instantly gives you `save()`, `findById()`, `findAll()`, `delete()`, `count()`.\n• **Derived Queries**: Parse method names into SQL automatically (`findByStatusAndActiveTrue`).\n• **`@Query` (JPQL & Native SQL)**: Write custom queries right on the interface method.\n• **Built-in Pagination & Sorting**: Pass a `Pageable` object to slice results cleanly.\n• **Auditing**: Auto-fill `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy`.",
            whyItExists: "• Plain JDBC and manual `EntityManager` DAOs forced developers to repeat connection handling, `PreparedStatement` binding, transaction logic, and pagination queries across every entity.",
            codeDemo: {
              language: "java",
              code: "// 1. Define JPA Entity\n@Entity\n@Table(name = \"employees\")\npublic class Employee {\n    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n    private String name;\n    private String department;\n}\n\n// 2. Declare Interface ONLY — Spring generates implementation at startup!\npublic interface EmployeeRepo extends JpaRepository<Employee, Long> {\n    // Auto-generated SQL: SELECT * FROM employees WHERE department = ?\n    Page<Employee> findByDepartment(String department, Pageable pageable);\n}\n\n// 3. Call from Service\n// Page<Employee> page = repo.findByDepartment(\"Engineering\", PageRequest.of(0, 20));",
              explanation: "Spring generates a runtime proxy implementation (`SimpleJpaRepository`) for `EmployeeRepo` and validates derived method property names at app startup."
            },
            tradeoffs: "• **Hidden SQL Trap**: Developers forget what SQL JPA emits — enable `spring.jpa.show-sql=true` (in dev) and watch for **N+1 queries**.\n• **Complex Bulk/Analytics**: For massive multi-million row batch inserts or heavy analytical SQL, `JdbcTemplate` / jOOQ / Native Queries often outperform JPA.",
            followUpQuestions: [
              {
                question: "What is the difference between save() and saveAll() in Spring Data JPA?",
                answer: "• Calling `save()` inside a loop makes separate repository proxy calls each time.\n• `saveAll()` wraps all entities in one transaction and allows Hibernate JDBC batching (`hibernate.jdbc.batch_size=50`) if ID strategy isn't `IDENTITY`."
              },
              {
                question: "Why does GenerationType.IDENTITY disable Hibernate JDBC insert batching?",
                answer: "• Because Hibernate needs each entity's database-generated primary key immediately after insert.\n• Use `GenerationType.SEQUENCE` (Postgres/Oracle) so Hibernate can pre-fetch IDs in batches and batch `INSERT` statements together."
              }
            ],
            usedInProduction: "• At DoorDash and SaaS enterprises, Spring Data JPA handles standard CRUD + specifications while heavy analytics use native queries or read replicas.",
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
            quickAnswer: "`Repository` is an empty marker interface. **`CrudRepository`** adds save/find/delete. **`PagingAndSortingRepository`** adds `Pageable`/`Sort` pagination. **`JpaRepository`** combines everything and adds JPA-specific features like `flush()`, `saveAndFlush()`, and batch deletes.",
            mentalModel: "Think of driver's licenses:\n• `Repository` = Learner permit (identifies interface).\n• `CrudRepository` = Car license (basic CRUD).\n• `PagingAndSortingRepository` = Van license (+ sorting/pages).\n• `JpaRepository` = Commercial license (full JPA batching, `flush()`, entity references).",
            whatItIs: "**Exact Hierarchy & Spring Data 3.x Upgrade:**\n• **`Repository<T, ID>`**: Base marker interface (lets you expose ONLY safe methods like `findById` and `save`, hiding `deleteAll()`!).\n• **`CrudRepository<T, ID>`**: Basic CRUD (`save`, `findById`, `delete`). Returns `Iterable<T>` for `findAll()`.\n• **`ListCrudRepository<T, ID>` (Boot 3+ New!)**: Same CRUD, but returns clean **`List<T>`** instead of `Iterable<T>`.\n• **`PagingAndSortingRepository<T, ID>`**: Adds `findAll(Pageable)` and `findAll(Sort)`.\n• **`JpaRepository<T, ID>`**: Extends `ListCrudRepository` + `ListPagingAndSortingRepository` + JPA extras (`flush()`, `saveAndFlush()`, `getReferenceById()`, `deleteAllInBatch()`).",
            whyItExists: "• Lets you choose the exact capability level needed — e.g., preventing accidental `deleteAllInBatch()` or `findAll()` calls on sensitive audit tables.",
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
              explanation: "Extending `Repository<T, ID>` directly is a clean DDD trick to lock out dangerous methods like `deleteAll()` or unpaged `findAll()`."
            },
            tradeoffs: "• **Dangerous method in `JpaRepository`**: `deleteAllInBatch()` runs raw `DELETE FROM table` SQL — it skips JPA `@PreRemove` callbacks and cascade rules.\n• **`findAll()` trap**: Never call `findAll()` on a table with millions of rows without `Pageable`.",
            followUpQuestions: [
              {
                "question": "What is the difference between save() and saveAndFlush()?",
                "answer": "• **`save()`** holds changes in Hibernate's memory until transaction commit (or flush).\n• **`saveAndFlush()`** pushes the `INSERT`/`UPDATE` SQL to the database immediately so subsequent native queries or triggers inside the same transaction see the update."
              },
              {
                "question": "Why avoid extending bloated `JpaRepository` blindly inside strict hexagonal domain services (`ListCrudRepository` alternative)?",
                "answer": "Spring Data 3 added `ListCrudRepository` returning clean `List<T>` instead of `Iterable<T>` without tying domain contracts to Hibernate-specific `flush()` / `getReferenceById()` leaks!"
              }
            ],
            usedInProduction: "• Default choice is `JpaRepository`\n• High-security audit repositories extend `Repository<T, ID>` to restrict deletions.",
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
            quickAnswer: "A JPA entity moves through 4 states: **1. Transient** (plain `new` object, not in DB), **2. Managed/Persistent** (tracked by Hibernate inside an active transaction — changes auto-save via dirty checking!), **3. Detached** (transaction closed, no longer tracked), and **4. Removed** (scheduled for `DELETE`). `CascadeType` propagates saves/deletes to children, while `orphanRemoval = true` deletes children removed from a parent collection.",
            mentalModel: "Think of editing a file in Google Drive:\n• **Transient**: Draft note in your notepad (Drive doesn't know it exists).\n• **Managed**: Open Google Doc with live auto-save (`Dirty Checking` saves changes automatically).\n• **Detached**: You closed the browser tab (changes aren't tracked until you call `save()`/`merge()`).\n• **Removed**: Moved to Trash (deleted when transaction commits).",
            whatItIs: "**The 4 Entity States Explained Simply:**\n1. **Transient**: Created via `new Order()`. Has no DB row and is NOT tracked by Hibernate.\n2. **Managed (Persistent)**: Loaded via `findById()` or saved via `save()` inside `@Transactional`. Hibernate tracks every setter (`order.setStatus(\"PAID\")`) and auto-updates SQL at commit (**Dirty Checking**) without calling `save()` again!\n3. **Detached**: Transaction/Session closed (e.g., returned to Controller). Further setter calls do nothing unless re-attached via `save()` (`entityManager.merge()`).\n4. **Removed**: Marked via `delete(order)`. SQL `DELETE` executes on flush/commit.\n\n**`CascadeType.REMOVE` vs `orphanRemoval = true`:**\n• **`CascadeType.ALL` / `REMOVE`**: Deletes child rows when the **parent** (`Order`) itself is deleted.\n• **`orphanRemoval = true`**: ALSO deletes a child (`OrderItem`) if you remove it from `order.getItems().remove(item)` while the parent `Order` stays alive!",
            whyItExists: "• Understanding Managed vs Detached explains why Hibernate sometimes auto-saves edits without `repo.save()`, and why `LazyInitializationException` happens in Detached state.",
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
              explanation: "Inside `@Transactional`, you don't need to call `orderRepo.save(order)` after modifying a fetched entity — Hibernate's dirty checking flushes updates automatically at commit."
            },
            tradeoffs: "• **Cascade trap**: Never put `CascadeType.REMOVE` or `CascadeType.ALL` on `@ManyToOne` or `@ManyToMany` — deleting one child Order could accidentally cascade-delete a shared Customer or Product!",
            followUpQuestions: [
              {
                "question": "Why does repo.save(entity) execute an extra SELECT when given a Detached entity with a manually assigned ID?",
                "answer": "• `SimpleJpaRepository.save()` checks if the ID is `null`.\n• For a new entity with an already-set UUID/String ID, Hibernate thinks it might exist and runs `SELECT` first (`merge()`), unless you implement `Persistable<ID>` with `isNew()`."
              },
              {
                "question": "Compare `CascadeType.REMOVE` vs `orphanRemoval = true` cleanly on `@OneToMany` parent-child collections.",
                "answer": "`CascadeType.REMOVE` deletes children ONLY when deleting the entire `Parent` entity; `orphanRemoval = true` ALSO deletes a child automatically if simply **removed from the collection list (`parent.getItems().remove(child)`)**!"
              }
            ],
            usedInProduction: "• Parent-child aggregates (`Order` -> `OrderItem`) use `CascadeType.ALL` + `orphanRemoval = true`, while `@ManyToOne` links keep cascades disabled for safety.",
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
            quickAnswer: "Use **Derived Query Methods** (`findByEmail`) for simple 1–2 column lookups, **`@Query` (JPQL)** for joins, DTO projections, and portable queries on Entity fields, and **Native SQL** (`nativeQuery = true`) only for database-specific features (PostgreSQL JSONB, Window Functions, CTEs) or complex performance tuning.",
            mentalModel: "Think of ordering food:\n• **Derived query**: Pointing to a 2-word item on the menu (`findByEmail`).\n• **JPQL**: Customizing ingredients using standard kitchen language (works on any database).\n• **Native SQL**: Using a specialized Postgres-only brick oven directly.",
            whatItIs: "**Decision Guide for Clean Repositories:**\n• **Derived Methods**: Great for short queries (`existsByEmail`, `findByStatus`). Stop using them once names grow past 2 conditions (`findByAAndBOrCOrderByD` becomes unreadable!).\n• **JPQL (`@Query`)**: Queries Java `@Entity` class/field names, not SQL table names. Checked at startup for typos, works across Postgres/MySQL/Oracle, supports `JOIN FETCH` and `SELECT new Dto(...)`.\n• **Native SQL (`nativeQuery = true`)**: Queries actual table/column names directly. Necessary for `JSONB`, CTEs (`WITH`), `INSERT ... ON CONFLICT` upserts, or `RANK() OVER (...)` window functions.",
            whyItExists: "• Balances zero-code convenience on simple lookups with full raw SQL power when queries get complex.",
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
              explanation: "Always add `@Modifying(clearAutomatically = true)` on bulk `UPDATE`/`DELETE` JPQL queries so Hibernate clears stale cached entities from the Session."
            },
            tradeoffs: "• **Native SQL Limitation**: Dynamic Spring `Sort` / `Pageable` needs an extra `countQuery = \"SELECT count(*) ...\"` on complex native queries.\n• **SQL Injection note**: Always use `:namedParam` binding — **never** concatenate user input strings inside `@Query`!",
            followUpQuestions: [
              {
                "question": "Why does @Modifying need clearAutomatically = true?",
                "answer": "• Bulk `UPDATE`/`DELETE` bypasses Hibernate's First-Level Cache and hits the DB directly.\n• Without `clearAutomatically = true`, calling `findById()` right after inside the same transaction returns stale old values from memory!"
              },
              {
                "question": "When does a complex `findByStatusAndCreatedAtAfterAndCustomerTierInOrderByIdDesc(...)` Derived Query become an anti-pattern?",
                "answer": "Past 3+ conditions, giant method names ruin readability and tie DB indexing directly to Java refactorings—replace cleanly with explicit `@Query` JPQL + `@Param` (or Specification/QueryDSL for dynamic search UI filters!)."
              }
            ],
            usedInProduction: "• Rule of thumb: ~70% JPQL & short derived queries for business logic\n• ~30% native SQL or `JdbcTemplate` for reporting and Postgres JSONB/window queries.",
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
            quickAnswer: "Projections tell Hibernate to `SELECT` only the 2 or 3 columns you actually need (e.g., `id`, `name`, `email`) instead of loading all 40 columns of a heavy `@Entity`. Using Java 17 Record/DTO projections avoids Hibernate memory snapshots (dirty checking), slashes RAM & network I/O, and prevents `LazyInitializationException`.",
            mentalModel: "Think of airport security:\n• You only need a passenger's Name + Boarding Pass (`DTO Projection`).\n• Fetching a full `@Entity` is like forcing every passenger to carry their entire home filing cabinet and childhood photo album through the gate!",
            whatItIs: "**The 3 Projection Types:**\n1. **Java 17 Record / Class Projection (Best & Recommended)**: Write `SELECT new com.app.UserSummary(u.id, u.name)` in JPQL. Zero proxy overhead, immutable, and fast.\n2. **Closed Interface Projection**: Define an interface with exact getters (`String getName()`, `String getEmail()`). Spring selects ONLY those columns and generates a proxy.\n3. **Open Interface Projection (Avoid for perf)**: Uses SpEL `@Value(\"#{target.first + ' ' + target.last}\")` — forces Hibernate to fetch the **entire heavy Entity** anyway!\n\n**Why Projections Beat Full Entities on Read APIs:**\n• Smaller SQL `SELECT` payload (no huge JSON/text blobs).\n• Hibernate skips storing dirty-checking snapshot copies in RAM.\n• Safe to return straight from `@RestController`.",
            whyItExists: "• Reading 5,000 rows of 40-column entities just to populate a UI summary list wastes heap RAM and causes GC pauses.",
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
              explanation: "In Record projections, Hibernate runs `SELECT u.id, u.username, u.email FROM users ...` and never tracks those rows in the persistence context."
            },
            tradeoffs: "• **Read-Only**: Objects returned via projections are NOT managed entities — modifying fields won't save to the database.\n• **Boilerplate check**: In JPQL, you must specify the full package path (`com.company.dto.UserSummaryDto`) in `SELECT new ...` (unless using Hibernate 6 automatic short names).",
            followUpQuestions: [
              {
                "question": "Can you pass dynamic projection types into one repository method?",
                "answer": "• Yes! Add a `<T> List<T> findByActiveTrue(Class<T> type);` parameter and pass `UserSummaryDto.class` or `EmailOnly.class` dynamically at call time."
              },
              {
                "question": "Why do **Open Projections** (`#{target.first + ' ' + target.last}` SpEL) defeat SQL column pruning completely?",
                "answer": "Closed interface/Record DTO projections translate cleanly into exact `SELECT col1, col2`, whereas SpEL **Open Projections** force Hibernate silently back into fetching ALL entity columns (`SELECT *`) into memory!"
              }
            ],
            usedInProduction: "• Standard rule in read-heavy search/list endpoints (can cut endpoint memory allocation and latency by 50–80%).",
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
            quickAnswer: "Enable auditing via **`@EnableJpaAuditing`**, put **`@EntityListeners(AuditingEntityListener.class)`** on a `@MappedSuperclass` base entity holding `@CreatedDate` / `@LastModifiedDate` / `@CreatedBy`, and register an **`AuditorAware<String>`** bean reading the logged-in user from `SecurityContextHolder`.",
            mentalModel: "Think of a building security badge scanner:\n• Whenever anyone creates or updates a database row, `AuditingEntityListener` silently reads the wall clock and the user's badge (`AuditorAware`) and stamps `createdAt`, `updatedAt`, and `updatedBy` automatically.",
            whatItIs: "**4-Step Auditing Setup:**\n1. **Enable JPA Auditing**: Add `@EnableJpaAuditing` on your `@Configuration` class.\n2. **Create `@MappedSuperclass` Base Entity**: Holds `createdAt` (`updatable = false`), `updatedAt`, `createdBy`, `lastModifiedBy`.\n3. **Add `@EntityListeners(AuditingEntityListener.class)`**: Hooks into JPA `@PrePersist` and `@PreUpdate` callbacks.\n4. **Implement `AuditorAware<String>`**: Extracts username from Spring Security (with fallback like `\"SYSTEM\"` for cron jobs/Kafka).",
            whyItExists: "• Compliance standards (SOC2, PCI-DSS, HIPAA) require knowing *who* changed a record and *when*, without manually setting timestamps in 50 services.",
            codeDemo: {
              language: "java",
              code: "@MappedSuperclass\n@EntityListeners(AuditingEntityListener.class)\npublic abstract class BaseAuditableEntity {\n    @CreatedDate\n    @Column(nullable = false, updatable = false)\n    private Instant createdAt;\n\n    @LastModifiedDate\n    @Column(nullable = false)\n    private Instant updatedAt;\n\n    @CreatedBy\n    @Column(updatable = false)\n    private String createdBy;\n}\n\n@Configuration\n@EnableJpaAuditing\npublic class AuditConfig {\n    @Bean\n    public AuditorAware<String> auditorProvider() {\n        return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())\n            .filter(Authentication::isAuthenticated)\n            .map(Authentication::getName)\n            .or(() -> Optional.of(\"SYSTEM\")); // Safe fallback for cron/Kafka jobs!\n    }\n}",
              explanation: "Putting a `.or(() -> Optional.of(\"SYSTEM\"))` fallback avoids null `created_by` columns when `@Scheduled` jobs or Kafka consumers save entities."
            },
            tradeoffs: "• **`@WebMvcTest` Trap**: Never put `@EnableJpaAuditing` directly on your `@SpringBootApplication` main class! `@WebMvcTest` loads your main class without JPA beans, causing slice tests to crash (`JPA metamodel must not be empty`).\n• **Fix**: Always place `@EnableJpaAuditing` on a separate `@Configuration class JpaConfig`!",
            followUpQuestions: [
              {
                "question": "How is Hibernate Envers different from Spring Data JPA Auditing?",
                "answer": "• **Spring Data JPA Auditing** only tracks the **last** change on the row itself (`updatedAt`, `updatedBy`).\n• **Hibernate Envers** keeps full separate history tables (`orders_aud`) storing every historical version/diff of the row over time."
              },
              {
                "question": "How does `AuditorAware<String>` resolve the current logged-in username cleanly inside async `@Async` or Kafka threads?",
                "answer": "`SecurityContextHolder` stays ThreadLocal cleanly per HTTP request—for Kafka/background threads without HTTP context, return clean system defaults (`Optional.of(\"SYSTEM_WORKER\")`) or propagate trace user headers safely!"
              }
            ],
            usedInProduction: "• Nearly every enterprise fintech, healthcare, and SaaS app extends a shared `BaseAuditableEntity` across all domain tables.",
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
            quickAnswer: "`Page<T>` runs **2 SQL queries** (your data query + a heavy `SELECT COUNT(*)` across matching rows) to tell you total pages. `Slice<T>` runs only **1 query** asking for `size + 1` rows just to check `hasNext()`, avoiding `COUNT(*)` completely. On multi-million-row tables, switch to **Keyset (Cursor) Pagination** (`WHERE id > :lastId`) so deep pages stay O(1) fast.",
            mentalModel: "Think of flipping through a catalog:\n• **`Page<T>`**: Counts every single item in the entire warehouse just to print Page 2 of 48,120.\n• **`Slice<T>`**: Peeks 1 item ahead to show Next / Load More without counting the warehouse.\n• **Keyset Cursor**: Bookmarks your exact spot (`id > 50000`) instead of walking from row #1 every time!",
            whatItIs: "**Why `Page<T>` + `OFFSET` Slows Down at Scale:**\n1. **Expensive `COUNT(*)`**: `Page<T>` runs a second SQL count query that scans indexes/tables even if the user just wanted page 1.\n2. **Deep `OFFSET` Scan**: `LIMIT 20 OFFSET 1,000,000` still forces Postgres/MySQL to scan and throw away 1,000,000 rows!\n\n**When to Pick Which Strategy:**\n• **`Page<T>`**: Small/medium admin tables that truly need numbered pages (`1, 2, 3... 50`).\n• **`Slice<T>`**: Mobile Load More / infinite scroll feeds (skips `COUNT(*)`, gives `hasNext()`).\n• **Keyset / Cursor Pagination**: Millions of rows (`WHERE created_at < :cursor ORDER BY created_at DESC LIMIT 20`). Always constant fast speed regardless of page depth!",
            whyItExists: "• An unoptimized `Page<Order>` on a 50-million-row `orders` table can lock DB CPU at 100% due to repeated `COUNT(*)` + high `OFFSET` scans.",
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
              explanation: "Pass `PageRequest.of(0, 20)` with the Keyset query — `OFFSET` stays `0`, while `t.id < :lastId` uses the B-Tree index directly."
            },
            tradeoffs: "• **Keyset Limitation**: Cannot jump straight from Page 1 to Page 73 — only supports Next / Previous / Load More.\n• **`Page<T>` Bug with `JOIN FETCH`**: Never combine `Pageable` with `JOIN FETCH` on a `@OneToMany` collection — Hibernate logs `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!` and loads the **entire table into RAM**! Fetch paginated IDs first, then fetch children.",
            followUpQuestions: [
              {
                "question": "Why does JOIN FETCH on a @OneToMany break Pageable pagination in Hibernate?",
                "answer": "• SQL joins multiply rows (1 parent with 5 children = 5 SQL rows), so SQL `LIMIT 10` would slice children incorrectly.\n• To cope, Hibernate fetches ALL rows into JVM RAM and slices in memory! Fix by paging IDs first, then `WHERE id IN :ids`."
              },
              {
                "question": "When returning `Page<Order>` on a 50M-row Postgres table, how does Hibernate run TWO queries (`and why does Query #2 crawl`)?",
                "answer": "Query 1 grabs fast top `LIMIT 20` rows; Query 2 runs `SELECT COUNT(*) FROM orders` scanning millions of MVCC tuples slowly! Switching `'Load More'` feeds cleanly to **`Slice<T>` (`requests limit + 1`)** or **Keyset Cursor Pagination** skips `COUNT(*)` 100%!"
              }
            ],
            usedInProduction: "• Social feeds, activity logs, and bank transaction histories use `Slice<T>` or Keyset cursor pagination on tables exceeding 1M+ rows.",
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
            quickAnswer: "By default, Spring `@Transactional` ONLY rolls back on unchecked exceptions (`RuntimeException` / `Error`) — checked exceptions (`IOException`, custom `Exception`) **commit** unless you add `rollbackFor = Exception.class`. Rollback also silently fails on same-class self-invocation (`this.method()`), `private` methods, or swallowed `try-catch` blocks.",
            mentalModel: "Think of an escrow guard at the building front door (`AOP Proxy`):\n• If an outside caller walks through the door, the guard opens and manages the transaction.\n• If you jump out a back hallway (`this.method()` self-invocation) or swallow the alarm inside a `try-catch`, the guard thinks everything succeeded and commits!",
            whatItIs: "**5 Classic Reasons `@Transactional` Fails to Roll Back:**\n1. **Checked Exception Thrown**: Default rule only rolls back `RuntimeException` and `Error`. Add `@Transactional(rollbackFor = Exception.class)`.\n2. **Self-Invocation (`this.save()`)**: Calling another `@Transactional` method inside the same class skips the Spring proxy completely.\n3. **Swallowed Exception in `try-catch`**: Catching and logging an exception without re-throwing tells Spring the method succeeded -> commits!\n4. **Non-Public Methods**: `@Transactional` on `private` or `final` methods is silently ignored because CGLIB proxies override public methods.\n5. **`REQUIRES_NEW` Inner Commit**: An inner method with `Propagation.REQUIRES_NEW` uses its own independent transaction and commits even if the outer fails later.",
            whyItExists: "• Spring follows historic Java EJB convention (checked exceptions are treated as recoverable business outcomes rather than fatal errors).",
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
              explanation: "Adding `rollbackFor = Exception.class` ensures even checked business exceptions trigger a full database rollback instead of partial commits."
            },
            tradeoffs: "• **Golden rule in financial apps**: Always write `@Transactional(rollbackFor = Exception.class)` and test actual rollback paths with `@SpringBootTest` + Testcontainers.",
            followUpQuestions: [
              {
                "question": "What causes UnexpectedRollbackException in Spring?",
                "answer": "• An inner method sharing the outer transaction fails and marks it `rollbackOnly`, then the **outer** method catches that exception and tries to commit cleanly.\n• Spring stops the commit and throws `UnexpectedRollbackException`."
              },
              {
                "question": "How does swallowing an exception inside a `try-catch` block inside a `@Transactional` service affect Hibernate flush/rollback?",
                "answer": "Catching and ignoring a `RuntimeException` inside `@Transactional` stops Spring's TransactionInterceptor from ever seeing the exception -> **`Transaction silently COMMITS partial DB writes cleanly!`**. Re-throw or call `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`!"
              }
            ],
            usedInProduction: "• Standard ArchUnit / SonarQube rule across payment and order services: prohibit `@Transactional` on private methods and enforce `rollbackFor = Exception.class`.",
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
            quickAnswer: "`REQUIRED` (default: joins or creates new), `REQUIRES_NEW` (suspends outer, opens independent transaction), `NESTED` (uses JDBC savepoint inside same transaction), `MANDATORY` (must have active transaction), `SUPPORTS` (uses if present), `NOT_SUPPORTED` (suspends & runs without transaction), and `NEVER` (throws if transaction active).",
            mentalModel: "Think of joining a team meeting:\n• **`REQUIRED`**: Join the room if open, or book a new one.\n• **`REQUIRES_NEW`**: Step outside into a separate private call (even if the big meeting fails, your call commits!).\n• **`NESTED`**: Put a checkpoint bookmark on the whiteboard so you can erase back to it.\n• **`NEVER`**: Refuses to talk if a meeting is already happening.",
            whatItIs: "**The 7 Propagation Modes Grouped by Usage:**\n1. **`REQUIRED` (Default — 95% of methods)**: Joins caller's transaction, or starts a new one if none exists.\n2. **`REQUIRES_NEW`**: Pauses caller's transaction and opens a **completely separate DB connection/transaction** (Great for audit logs that MUST save even when main order rolls back!).\n3. **`NESTED`**: Uses a single transaction with a JDBC **savepoint** — child fails back to savepoint without killing outer transaction.\n4. **`MANDATORY`**: Fails (`IllegalTransactionStateException`) if called outside an active transaction.\n5. **`SUPPORTS`**: Runs inside transaction if caller has one, otherwise runs without one.\n6. **`NOT_SUPPORTED`**: Suspends current transaction while running (e.g., slow external API call inside a helper).\n7. **`NEVER`**: Throws an exception if an active transaction already exists.",
            whyItExists: "• Real workflows need sub-operations (like failed login counters or payment failure audit logs) to save permanently even when the parent business transaction rolls back.",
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
              explanation: "Remember: `recordFailure()` MUST live in a separate `@Service` (`AuditService`), NOT inside `OrderService` — otherwise self-invocation skips `REQUIRES_NEW`!"
            },
            tradeoffs: "• **Pool Starvation Danger (`REQUIRES_NEW`)**: Holding the outer connection paused while borrowing a second connection requires **2 simultaneous HikariCP connections** per thread — if HikariCP pool is small (10 connections) and 10 threads wait simultaneously, your app **deadlocks on the connection pool**!",
            followUpQuestions: [
              {
                "question": "When should you prefer NESTED over REQUIRES_NEW?",
                "answer": "• When using plain JDBC (`JdbcTemplate`) on one connection and you want partial savepoint rollback without risking 2-connection HikariCP deadlocks.\n• **Note**: Standard JPA/Hibernate `JpaTransactionManager` does NOT support `NESTED` savepoints out of the box."
              },
              {
                "question": "What deadly connection-pool deadlock happens when calling `Propagation.REQUIRES_NEW` inside an active `@Transactional` caller?",
                "answer": "The outer transaction STILL HOLDS Connection #1 open paused while `REQUIRES_NEW` demands Connection #2 from `HikariCP` simultaneously! Under peak load when `poolSize = 20`, 20 outer threads waiting on 20 inner connections **`DEADLOCKS THE ENTIRE POOL PERMANENTLY`** (`keep Hikari size > threads cleanly or decouple via events!`)."
              }
            ],
            usedInProduction: "• Payment gateways isolate failed transaction audit records using `REQUIRES_NEW` in a dedicated `AuditService`.",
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
            quickAnswer: "SQL defines 4 isolation levels trading speed for strictness: **`READ_UNCOMMITTED`** (allows dirty reads), **`READ_COMMITTED`** (stops dirty reads — Postgres/Oracle default), **`REPEATABLE_READ`** (stops non-repeatable reads — MySQL InnoDB default), and **`SERIALIZABLE`** (stops phantom reads too, slowest).",
            mentalModel: "Think of reading a shared Google Doc while coworkers type:\n• **`READ_UNCOMMITTED`**: See half-typed words before they save (**Dirty Read**).\n• **`READ_COMMITTED`**: Only see saved changes (**Non-Repeatable Read** possible if they save again mid-read).\n• **`REPEATABLE_READ`**: Your snapshot freezes when you open the doc.\n• **`SERIALIZABLE`**: Lock the whole folder — one person at a time.",
            whatItIs: "**The 3 Concurrency Anomalies in Plain English:**\n• **Dirty Read**: Transaction A reads changes written by Transaction B that B hasn't committed yet (and B might roll back!).\n• **Non-Repeatable Read**: Transaction A reads row `balance = 100`. Transaction B updates it to `50` and commits. A reads the same row again and sees `50`.\n• **Phantom Read**: Transaction A runs `WHERE amount > 100` (gets 5 rows). Transaction B inserts a new matching row and commits. A re-runs the query and gets **6 rows**.\n\n**Choosing the Level in Spring:**\n• Pass `@Transactional(isolation = Isolation.REPEATABLE_READ)`.\n• Leave default (`Isolation.DEFAULT`, which uses Postgres `READ_COMMITTED` / MySQL `REPEATABLE_READ`) unless writing sensitive financial reports or ledgers.",
            whyItExists: "• Controls how databases protect read consistency when thousands of concurrent transactions modify rows at the same time.",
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
              explanation: "Setting `isolation = Isolation.REPEATABLE_READ` guarantees `opening` and `closing` queries read the exact same consistent snapshot inside one transaction."
            },
            tradeoffs: "• **Throughput cost**: `SERIALIZABLE` often causes database serialization failures (`CannotAcquireLockException`) under load, forcing app retry loops.\n• **Better alternative for inventory/money**: Keep default `READ_COMMITTED` + use **`@Version` Optimistic Locking** or **`SELECT ... FOR UPDATE`** on specific target rows.",
            followUpQuestions: [
              {
                "question": "How does PostgreSQL/MySQL implement isolation without blocking every reader?",
                "answer": "• Using **MVCC (Multi-Version Concurrency Control)**: readers read an older timestamped snapshot of rows while writers create new row versions — so readers never block writers and writers never block readers!"
              },
              {
                "question": "Why does `Read Committed` remain PostgreSQL/Spring's safe default over `Serializable` for high-throughput OLTP?",
                "answer": "`Serializable` acquires SSI predicate locks and throws `40001 SerializationFailure` forcing application retries under concurrent key access—`Read Committed` + selective `Optimistic @Version` / `SELECT FOR UPDATE` scales 10x smoother!"
              }
            ],
            usedInProduction: "• Payment platforms run default `READ_COMMITTED` for normal APIs and `REPEATABLE_READ` + Optimistic/Pessimistic locks on balance & settlement tables.",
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
            quickAnswer: "Spring `@Transactional` runs inside an AOP **proxy wrapper** outside your bean. When a method calls `this.otherMethod()` inside the **same class**, it jumps straight across `this` and completely skips the proxy — so `@Transactional` (and `@Async`, `@Cacheable`, `@Retryable`) is ignored! Fix it by moving the method to another `@Service` or using `TransactionTemplate`.",
            mentalModel: "Think of a security desk at the front entrance:\n• Visitors coming from another building (`Controller -> Service`) pass the security desk (`Spring Proxy`), which opens the transaction.\n• Walking from Room A to Room B inside the same building (`this.saveOrder()`) **never passes the front desk** — no transaction opens!",
            whatItIs: "**Exact Why & 3 Proven Fixes:**\n• **Why it happens**: Standard Spring AOP uses **CGLIB subclass proxies** created at startup. Calls on `this.` stay inside the raw target instance instead of calling the proxy.\n\n**3 Ways to Fix It:**\n1. **Move Method to Another `@Service` (Best & Cleanest)**: Separate `OrderService` and `OrderPersistenceService` — clean Single Responsibility + clean proxy boundary.\n2. **Use `TransactionTemplate` (Best for Same-Class Fine Control)**: Inject `TransactionTemplate` and execute `txTemplate.execute(status -> ...)` programmatically with zero proxy magic.\n3. **Self-Injection with `@Lazy` (Quick Workaround)**: Inject `@Lazy private final OrderService self;` and call `self.saveOrder()`. Avoid if refactoring is easy!",
            whyItExists: "• Dynamic proxy AOP only intercepts external method invocations entering through the Spring bean reference.",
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
              explanation: "Using `TransactionTemplate` (or a separate service) not only fixes self-invocation — it lets you keep slow HTTP calls *outside* the DB transaction so DB connections aren't held idle!"
            },
            tradeoffs: "• **Watch out**: This exact same self-invocation bug also breaks **`@Async`**, **`@Cacheable`**, **`@PreAuthorize`**, and **`@Retryable`**.\n• **Best practice bonus**: Even inside one class, keeping slow HTTP calls out of `@Transactional` via `TransactionTemplate` prevents HikariCP pool exhaustion.",
            followUpQuestions: [
              {
                "question": "Can AspectJ compile-time weaving solve self-invocation?",
                "answer": "• Yes, full **AspectJ bytecode weaving** injects transaction code straight into `.class` bytecode, so `this.method()` works too — though most teams prefer `TransactionTemplate` or separate services over AspectJ build complexity."
              },
              {
                "question": "Why does injecting the bean into itself (`@Lazy self`) work yet hurt clean architecture compared to extracting a second `@Service`?",
                "answer": "Injecting `self` hides cyclic coupling just to trick CGLIB proxies—extracting granular collaborating classes (`OrderPersistenceService`) preserves Single Responsibility AND makes unit tests clean!"
              }
            ],
            usedInProduction: "• One of the top 3 hidden bugs in Spring codebases\n• Teams catch it via SonarQube / ArchUnit rules and `TransactionTemplate` for HTTP + DB workflows.",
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
            quickAnswer: "`@Transactional(readOnly = true)` delivers 3 big performance wins: **1.** Hibernate stops taking in-memory snapshots (**disables dirty checking** & saves heap RAM), **2.** Sets `FlushMode.MANUAL` (skips auto-flush checks), and **3.** Signals JDBC (`connection.setReadOnly(true)`) so drivers/routers can send queries to a **Read Replica database**.",
            mentalModel: "Think of visiting a museum with an Observer Only pass:\n• Because guards know you cannot touch or move paintings, they don't bother inspecting every wall after each room (`no dirty-checking memory snapshots`), saving huge time and memory.",
            whatItIs: "**What Changes Under the Hood:**\n1. **Zero Dirty-Checking Snapshots (Hibernate)**: Normally, every entity Hibernate loads gets a second hidden copy in memory so Hibernate can compare fields on commit. `readOnly = true` skips creating those snapshots!\n2. **`FlushMode.MANUAL`**: Hibernate skips flushing pending SQL checks before running queries.\n3. **Read-Replica Routing**: `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` returns `true` — enabling `AbstractRoutingDataSource` (or MySQL driver) to route reads to a standby Read Replica and writes to Primary DB.\n4. **Postgres Hint**: Postgres sets `SET TRANSACTION READ ONLY` so accidental SQL mutations throw a safety error.",
            whyItExists: "• APIs do ~80–90% reads. Disabling dirty-checking snapshots on list/search endpoints slashes CPU and JVM Garbage Collection pressure.",
            codeDemo: {
              language: "java",
              code: "@Service\n@Transactional(readOnly = true) // ✅ Put readOnly = true at class level by default!\npublic class CatalogService {\n    private final ProductRepository productRepo;\n    public CatalogService(ProductRepository productRepo) { this.productRepo = productRepo; }\n\n    // Inherits readOnly = true: no snapshots, routed to Read Replica\n    public List<ProductDto> search(String keyword) {\n        return productRepo.search(keyword).stream().map(ProductDto::from).toList();\n    }\n\n    // Override ONLY on write methods!\n    @Transactional(rollbackFor = Exception.class)\n    public void updatePrice(Long id, BigDecimal price) {\n        Product p = productRepo.findById(id).orElseThrow();\n        p.setPrice(price); // Dirty checking is ACTIVE here\n    }\n}",
              explanation: "Putting `@Transactional(readOnly = true)` at the class level and adding plain `@Transactional` only on write methods is one of the cleanest Spring Boot habits."
            },
            tradeoffs: "• **Silent Bug Risk**: If you accidentally modify an entity inside a `readOnly = true` method, Hibernate won't auto-save your changes (it never flushes).\n• **Best Pairing**: Combine `@Transactional(readOnly = true)` with **DTO/Record Projections** for maximum read speed.",
            followUpQuestions: [
              {
                "question": "How do you route readOnly = true transactions automatically to a Read Replica DB?",
                "answer": "• Extend Spring's `AbstractRoutingDataSource` and inspect `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` to return `\"READ\"` vs `\"WRITE\"` DataSource keys."
              },
              {
                "question": "Why does pairing **`@Transactional(readOnly = true)`** + read/write DataSource Routing let microservices offload queries cleanly onto Read Replicas?",
                "answer": "Spring's `LazyConnectionDataSourceProxy` + `AbstractRoutingDataSource` inspects `TransactionSynchronizationManager.isCurrentTransactionReadOnly()` before leasing JDBC connections—routing read traffic seamlessly straight onto read replicas!"
              }
            ],
            usedInProduction: "• Standard architecture pattern across e-commerce product catalogs and reporting services using Primary + Read Replica databases.",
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
            quickAnswer: "**Two-Phase Commit (2PC)** locks databases across multiple microservices at the exact same time — if one service is slow or crashes, **everything freezes**. The **Saga Pattern** breaks one big distributed action into a chain of **local transactions**; if step 2 fails, it runs a **Compensating Transaction** (like issuing a refund or releasing reserved stock) to undo step 1 cleanly.",
            mentalModel: "Think of booking a trip:\n• **2PC**: Hold the Airline, Hotel, and Car Rental agents on a 3-way phone call locking seats until everyone confirms — if the Car agent's line drops, nobody can hang up!\n• **Saga**: Book Flight -> Book Hotel -> Book Car one by one. If Car fails, simply call Airline & Hotel back to **cancel** (**Compensating Action**).",
            whatItIs: "**The 2 Styles of Saga:**\n1. **Choreography (Event-Driven / Kafka)**:\n  - No central manager. `OrderService` publishes `OrderCreated` -> `InventoryService` reserves stock & emits `StockReserved` -> `PaymentService` charges card.\n  - If payment fails -> emits `PaymentFailed` -> `InventoryService` releases stock.\n  - **Best for**: Simple 2–4 service flows.\n2. **Orchestration (Central Coordinator)**:\n  - A dedicated `OrderSagaOrchestrator` sends commands step-by-step and decides when to trigger compensating rollbacks.\n  - **Best for**: Complex multi-step workflows (5+ steps, timeouts, retries).",
            whyItExists: "• Each microservice owns its private database (`Order DB`, `Payment DB`, `Inventory DB`). Classic single-DB ACID transactions cannot span across independent microservices without sacrificing availability.",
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
              explanation: "In a Saga, every step and compensating rollback (`releaseStock`) must be **idempotent** so network retries never double-refund or double-release stock."
            },
            tradeoffs: "• **Lack of Isolation**: While a Saga is mid-flight, another reader might temporarily see an `Order` in `PENDING` status (**Eventual Consistency**).\n• **Fix**: Use semantic states (`PENDING`, `RESERVING`, `CONFIRMED`, `CANCELLED`) so users and downstream services never assume incomplete states are final.",
            followUpQuestions: [
              {
                "question": "Why is idempotency mandatory in Saga compensating transactions?",
                "answer": "• Kafka and HTTP retries guarantee **at-least-once** delivery — if `releaseStock(orderId)` arrives twice, you must NOT add stock back twice!"
              },
              {
                "question": "How do Spring Boot teams manage compensating Saga timeouts cleanly without writing brittle homegrown retry daemons?",
                "answer": "Pair Spring Boot workers cleanly with **Temporal.io** (durable workflow state replay + timers) or Transactional Outbox + Kafka consumer groups with explicit `FAILED_COMPENSATED` audit state!"
              }
            ],
            usedInProduction: "• Powers multi-service checkout, ride dispatch, and booking systems at Uber, Airbnb, and Amazon (often paired with the Outbox Pattern + Temporal/Kafka).",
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
            quickAnswer: "The N+1 problem happens when **1 query** loads `N` parent records (e.g., 50 Authors), and then looping through their lazy children fires **N extra SQL queries** (50 separate `SELECT * FROM books WHERE author_id = ?`) = 51 queries! Fix it with **`JOIN FETCH`**, **`@EntityGraph`**, or **`@BatchSize`** (and NEVER switch to `FetchType.EAGER`).",
            mentalModel: "Think of grocery shopping for 20 recipes:\n• **N+1 Problem**: Make 1 trip to grab the recipe cards, then make 20 separate car trips back to the store for 1 ingredient each!\n• **JOIN FETCH**: Print one combined shopping list and buy everything in **1 single trip**.",
            whatItIs: "**The 3 Clean Ways to Fix N+1:**\n1. **JPQL `JOIN FETCH` (1 SQL `JOIN`)**:\n   - Loads parent AND child collection together in **1 single query**.\n2. **`@EntityGraph(attributePaths = {\"books\"})` (Declarative)**:\n   - Same SQL `LEFT JOIN` under the hood without writing custom JPQL strings.\n3. **`@BatchSize(size = 50)` (Clean Chunking)**:\n   - Turns 50 separate queries into **1 chunked `WHERE author_id IN (?, ?, ...)`** query — great when `Pageable` is needed!\n\n• **Also Great**: Use a **DTO Projection** if you only need counts or summary columns.",
            whyItExists: "• `@OneToMany` defaults to `FetchType.LAZY`, so Hibernate waits until your loop calls `author.getBooks()` and silently fires one SQL query per loop iteration.",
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
              explanation: "Never use `FetchType.EAGER` on `@OneToMany`/@ManyToOne associations as a fix — EAGER loads unwanted child tables on EVERY query everywhere."
            },
            tradeoffs: "• **`MultipleBagFetchException` Trap**: Hibernate crashes if you `JOIN FETCH` two `List<>` collections at once! Fix by using `Set<>`, running two separate queries, or `@BatchSize`.\n• **`Pageable` Trap**: Never combine `@OneToMany JOIN FETCH` with `Pageable` — use `@BatchSize` + `hibernate.default_batch_fetch_size: 50` instead!",
            followUpQuestions: [
              {
                "question": "Why should you NEVER set FetchType.EAGER on @OneToMany to solve N+1?",
                "answer": "• `FetchType.EAGER` affects **every** query globally across the whole app (even queries that never touch books!) and triggers `MultipleBagFetchException` or huge Cartesian joins."
              },
              {
                "question": "What fatal Postgres OOM crash triggers if you combine Hibernate **`JOIN FETCH`** collection queries WITH `Pageable` pagination?",
                "answer": "`HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!` Hibernate silently **drops SQL `LIMIT`**, downloads ALL 1,000,000 parent+child rows straight into JVM RAM, and slices Page 1 in memory! Fix using 2-step ID pagination or `@BatchSize`!"
              }
            ],
            usedInProduction: "• CI pipelines run SQL query count assertions (or `spring.jpa.properties.hibernate.generate_statistics=true`) to fail builds that emit N+1 queries.",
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
            quickAnswer: "`LazyInitializationException` happens when code touches a `FetchType.LAZY` relationship **after** the `@Transactional` method finished and closed the Hibernate Session (often during JSON serialization in a `@RestController`). Spring Boot defaults **OSIV** (`spring.jpa.open-in-view=true`) to hide this error, **but OSIV holds DB connections hostage until the entire HTTP response finishes** — disable it (`false`) and fetch data cleanly inside the Service.",
            mentalModel: "Think of a library reference book:\n• **Inside `@Transactional`**: You're inside the open library, so fetching lazy chapters works.\n• **Outside `@Transactional`**: You went home and the library closed — asking a lazy proxy to fetch chapters fails!\n• **OSIV (`true`)**: Keeps the librarian standing around waiting until you finish mailing the whole report to a slow client!",
            whatItIs: "**Why It Breaks & How to Fix Properly:**\n1. **Why Error Happens**: Service fetches `Order` (with lazy `items`), `@Transactional` commits and closes the Session, then Controller / Jackson serializes `order.getItems()` -> **Boom (`no Session`)**!\n2. **Why OSIV (`open-in-view=true`) Hurts Production**:\n   - Keeps a real **HikariCP DB connection** open throughout the whole HTTP request (even while calling external Stripe APIs or streaming JSON to a slow 3G mobile client!).\n   - Under modest load, HikariCP runs out of connections and the app stalls!\n3. **The 3 Clean Production Fixes**:\n   - Set **`spring.jpa.open-in-view=false`** in `application.yml`.\n   - Load needed relations inside `@Transactional` using **`JOIN FETCH`** or **`@EntityGraph`**.\n   - Map Entities -> **DTO Records** inside the Service before returning to the Controller!",
            whyItExists: "• OSIV was turned on by default for beginner convenience (rendering server-side Thymeleaf views), causing nasty production DB pool exhaustion if left on.",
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
              explanation: "Disabling OSIV forces clean boundaries: all required data is loaded via `JOIN FETCH` / DTO projection inside `@Transactional`, freeing HikariCP connections immediately."
            },
            tradeoffs: "• **Watch out**: Turning `open-in-view=false` on an old codebase can expose hidden lazy accesses in Controllers — fix each one by switching controllers to Service DTOs and adding `JOIN FETCH`.",
            followUpQuestions: [
              {
                "question": "Why does returning a DTO Record instead of an Entity from the Service prevent LazyInitializationException forever?",
                "answer": "• A Record DTO contains plain values (`String`, `List<ItemDto>`) with **zero Hibernate proxies** attached — Jackson can serialize it anywhere safely with the DB closed."
              },
              {
                "question": "What performance disaster happens quietly in production when **`spring.jpa.open-in-view=true`** (Spring's default!) runs unchecked?",
                "answer": "Keeping JDBC database connections pinned open across slow Jackson view rendering & downstream HTTP calls exhausts `HikariCP` connection pools under load AND masks accidental Controller N+1 lazy queries! ALWAYS set **`spring.jpa.open-in-view=false`** explicitly!"
              }
            ],
            usedInProduction: "• Mandatory checklist item #1 in Spring Boot production hardening guides (`spring.jpa.open-in-view=false`).",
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
            quickAnswer: "**First-Level Cache (L1)** is Hibernate's built-in cache tied to **one single Session / `@Transactional` call** (cannot be turned off). **Second-Level Cache (L2)** is optional and shared **across all requests and users** via Ehcache, Hazelcast, or Redis for static lookup data.",
            mentalModel: "Think of an office:\n• **L1 Cache**: Notes sitting on your desk during one task — super fast while working, thrown away the second you finish.\n• **L2 Cache**: Shared reference manual cabinet in the hallway — every coworker reuses it across different requests.",
            whatItIs: "**Key Differences Clearly:**\n• **First-Level Cache (L1 — Mandatory)**:\n  - Exists per `EntityManager` / Hibernate `Session` (destroyed when transaction finishes).\n  - If you call `userRepo.findById(5)` twice inside **one** `@Transactional` method, Hibernate hits the DB only **once** and returns the exact same Java object (`a == b`).\n• **Second-Level Cache (L2 — Optional)**:\n  - Disabled by default (`hibernate.cache.use_second_level_cache=true`).\n  - Shared across all threads & requests (and across pods if backed by **Redis**).\n  - Best only for rarely-changing lookup tables (`Countries`, `TaxRates`, `Currencies`).",
            whyItExists: "• L1 avoids duplicate SQL inside a single request.\n• L2 (or Spring `@Cacheable` + Redis) avoids hitting the database thousands of times a minute for static lookup tables.",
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
              explanation: "For microservices, many engineers prefer Spring's `@Cacheable` + Redis on DTOs in the Service layer over Hibernate L2 Cache, because DTO caching works cleanly across services and avoids complex Hibernate entity cache invalidation."
            },
            tradeoffs: "• **Stale Data Risk**: If another service or manual SQL script updates a DB row directly, Hibernate L2 Cache will serve stale values until TTL expires!\n• **Simpler Alternative**: Use **Spring Cache (`@Cacheable` + Redis)** on DTOs instead of Hibernate L2 Cache for microservices.",
            followUpQuestions: [
              {
                "question": "Why does Spring @Cacheable + Redis often beat Hibernate L2 Cache in microservices?",
                "answer": "• `@Cacheable` caches lightweight JSON DTOs, keeps explicit control over TTL & invalidation keys (`@CacheEvict`), and works cleanly with native/JPQL queries."
              },
              {
                "question": "Why can enabling Hibernate L2 Cache (`EhCache/Redis`) actually produce stale reads in SQL-shared microservices?",
                "answer": "If another microservice, Flyway script, or DBA modifies Postgres rows outside Hibernate's L2 cache invalidator, L2 keeps serving stale cached entities cleanly until TTL expiry (`use short TTLs strictly on rarely mutated static reference tables like Countries`)."
              }
            ],
            usedInProduction: "• L1 works invisibly in every JPA transaction\n• Static tables use either L2 Cache or Spring `@Cacheable` with Redis.",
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
            quickAnswer: "**Optimistic Locking** assumes two users rarely edit the exact same row at once — it adds a **`@Version`** column, lets everyone read freely without DB locks, and rejects stale writes with `OptimisticLockException`. **Pessimistic Locking** assumes frequent conflicts and physically **locks the DB row** (`SELECT ... FOR UPDATE`) until the transaction commits.",
            mentalModel: "Think of editing a file vs booking the last concert ticket:\n• **Optimistic Locking**: Two editors open the same profile (`version = 1`). Editor A saves first (`version = 2`). Editor B tries to save with stale `version = 1` -> rejected cleanly!\n• **Pessimistic Locking**: Checking out the **last** concert ticket — lock the seat row so nobody else can touch it until payment finishes.",
            whatItIs: "**How Each One Works in SQL:**\n• **Optimistic (`@Version`)**:\n  - Hibernate adds `WHERE id = ? AND version = ?` and sets `version = version + 1`.\n  - If updated row count == `0` -> throws `ObjectOptimisticLockingFailureException` (zero DB locks held during read!).\n• **Pessimistic (`@Lock(LockModeType.PESSIMISTIC_WRITE)`)**:\n  - Emits `SELECT * FROM seats WHERE id = ? FOR UPDATE`.\n  - Other transactions wanting that exact row **wait in line** until you commit (or fail on lock timeout).",
            whyItExists: "• Prevents the **Lost Update** bug where User A deposits \$50 and User B deposits \$50 concurrently, overwriting each other so \$50 vanishes.",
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
              explanation: "Always add a `lock.timeout` hint with `PESSIMISTIC_WRITE` so waiting transactions fail gracefully after 3 seconds instead of piling up forever."
            },
            tradeoffs: "• **Optimistic Retry**: Under moderate contention, combine `@Version` with Spring Retry (`@Retryable(retryFor = ObjectOptimisticLockingFailureException.class, maxAttempts = 3)`).\n• **Deadlock Warning**: With Pessimistic locking, always lock rows in consistent order (e.g., sort account IDs ascending before locking 2 accounts for a transfer).",
            followUpQuestions: [
              {
                "question": "How would you choose between Optimistic vs Pessimistic locking for a flash-sale inventory system?",
                "answer": "• Under high flash-sale contention (1,000 buyers wanting 5 items), Optimistic Locking triggers 995 failing retries.\n• Either use **Pessimistic Locking** (with short lock timeout), atomic DB conditional SQL (`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty >= 1`), or **Redis atomic `DECR`**!"
              },
              {
                "question": "What exact HTTP response status code should Global Exception Handlers return on `ObjectOptimisticLockingFailureException` (`409` vs `500`)?",
                "answer": "Always map Optimistic Lock conflicts cleanly to **`409 Conflict`** (or trigger transparent `@Retryable(maxAttempts = 3)` cleanly *outside* `@Transactional` boundaries!), never ugly `500 Internal Server Error`."
              }
            ],
            usedInProduction: "• Optimistic `@Version` protects customer updates/orders\n• Pessimistic / Atomic SQL / Redis protects concert tickets and bank balance transfers.",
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
            quickAnswer: "**HikariCP** is Spring Boot's ultra-fast default JDBC connection pool. Tune **`maximum-pool-size`** modestly (often `10–25` per pod using `(CPU cores * 2) + disks` — huge pools hurt DB performance!), set `max-lifetime` slightly shorter than DB wait timeout, and turn on **`leak-detection-threshold: 2000`** in staging to print exact stack traces of leaked connections.",
            mentalModel: "Think of airport security lanes:\n• Having 500 taxis jam into a 4-lane terminal (`maximum-pool-size=500`) slows everyone down.\n• Keeping a lean, fast pool of 15–20 warm connections moving rapidly gets 10x higher database throughput.",
            whatItIs: "**5 Key HikariCP Production Settings:**\n1. **`maximum-pool-size`** (Default: `10`): Don't crank it to 200! If you run 10 Kubernetes pods x 15 connections = 150 connections on Postgres already.\n2. **`connection-timeout`** (Default: `30000ms`): Fail fast (e.g., `5000ms`–`10000ms`) so requests don't hang silently for 30s if DB is overloaded.\n3. **`max-lifetime`** (Default: `30m`): Set 1–2 minutes **shorter** than DB/firewall idle kill timeout so dead connections aren't handed to queries.\n4. **`leak-detection-threshold`** (e.g., `2000ms`): Logs a `WARN` stack trace whenever code holds a connection longer than 2 seconds (catches unclosed connections & long `@Transactional` HTTP calls!).\n5. **Disable OSIV (`open-in-view=false`)**: The single biggest win for HikariCP health!",
            whyItExists: "• Creating a fresh TCP + TLS + Postgres auth handshake costs 20–50ms per query; pooling keeps connections open and ready for <0.1ms acquisition.",
            codeDemo: {
              language: "yaml",
              code: "# application.yml — Safe Production HikariCP Config\nspring:\n  datasource:\n    hikari:\n      pool-name: OrderServicePool\n      maximum-pool-size: 20         # Total across K8s pods must fit DB max_connections!\n      minimum-idle: 10\n      connection-timeout: 5000      # Fail after 5s instead of hanging 30s\n      max-lifetime: 1500000         # 25 min (< DB 30m idle timeout)\n      leak-detection-threshold: 2000 # Logs stack trace if connection held > 2s!",
              explanation: "If you see `HikariPool-1 - Connection is not available, request timed out after 5000ms`, check for slow SQL, OSIV (`open-in-view=true`), or `@Transactional` wrapping slow external API calls!"
            },
            tradeoffs: "• **Over-Sizing Trap**: Setting `maximum-pool-size=100` across 20 pods opens 2,000 Postgres connections, crashing database RAM and slowing context switches.\n• **Always measure**: Expose HikariCP metrics (`hikaricp.connections.active`, `.pending`) via Actuator/Prometheus.",
            followUpQuestions: [
              {
                "question": "What causes HikariPool-1 - Connection is not available, request timed out in production?",
                "answer": "• All pool connections are busy or leaked: most commonly caused by **OSIV = true**, **slow HTTP calls inside `@Transactional`**, **nested `REQUIRES_NEW` deadlocking the pool**, or **missing DB indexes**."
              },
              {
                "question": "Why does PostgreSQL/HikariCP team famously recommend sizing pools around `(Core_Count * 2) + Effective_Spindles` (~`10–30`) rather than `500` connections?",
                "answer": "Past ~20–30 active queries on an 8-core DB server, PostgreSQL spends far more CPU thrashing OS context switches & lock contention than scanning disks—keeping HikariCP small (`15–25`) queues excess cleanly in RAM and maximizes total DB TPS!"
              }
            ],
            usedInProduction: "• Netflix, DoorDash, and financial services keep per-pod HikariCP pools small (`10–25`), disable OSIV, and alert on `hikaricp_connections_pending > 0`.",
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
            quickAnswer: "Add **`flyway-core`** (plus Postgres/MySQL module in modern DBs) and store versioned SQL scripts in `src/main/resources/db/migration/` named `V1__init.sql`, `V2__add_index.sql`. On startup, Flyway runs before Hibernate, executes only unapplied scripts in order, records checksums in `flyway_schema_history`, and ensures safe, repeatable deployments.",
            mentalModel: "Think of **Git commits for your database tables**:\n• Instead of manually running `ALTER TABLE` on prod by hand, every schema change is a versioned `.sql` commit (`V1__`, `V2__`).\n• At startup, Flyway compares `flyway_schema_history` like `git log` and applies only the missing migrations in exact order.",
            whatItIs: "**5 Golden Rules for Production Migrations:**\n1. **Never use `hibernate.ddl-auto=update` in production!** Set it to `validate` (or `none`) and let Flyway/Liquibase own schema changes.\n2. **Strict Naming (`V<num>__<desc>.sql`)**: Notice the **double underscore `__`**! Example: `V1__create_orders_table.sql`.\n3. **Never Edit Applied Migrations**: Flyway stores a SHA checksum of every script. Editing an already-deployed `V1` file crashes startup (`Checksum mismatch`) — always add a new `V3__fix.sql`!\n4. **Zero-Downtime Expand-Contract**: Never drop/rename a column while old app pods still read it — add new column first (`V2`), migrate code, drop old column in `V3`.\n5. **Non-Blocking Indexes**: On huge Postgres tables, use `CREATE INDEX CONCURRENTLY` so writes aren't locked!",
            whyItExists: "• Manual SQL runs lead to dev/stage/prod schema drift and outages; Hibernate `ddl-auto=update` cannot rename columns, drop unused tables, or safely create concurrent indexes.",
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
              explanation: "Pairing Flyway with `spring.jpa.hibernate.ddl-auto=validate` catches any mismatch between Java `@Entity` fields and SQL tables immediately at boot."
            },
            tradeoffs: "• **Flyway vs Liquibase**: **Flyway** uses clean plain SQL files (fast, simple, preferred by most SQL-comfortable devs). **Liquibase** supports XML/YAML/JSON changelogs with automated rollback tags (popular when DB-agnostic support is needed).\n• **Multi-pod Boot Race**: Flyway takes an advisory lock on `flyway_schema_history` so 5 Kubernetes pods booting together don't collide.",
            followUpQuestions: [
              {
                "question": "What is the difference between Versioned (V__) and Repeatable (R__) migrations in Flyway?",
                "answer": "• **`V__` (Versioned)**: Runs strictly once in version order (tables, `ALTER`, data fixes).\n• **`R__` (Repeatable)**: Has no version number — automatically re-runs whenever its file content changes (perfect for SQL Views, Functions, or Triggers)."
              },
              {
                "question": "How do you stop **`ALTER TABLE orders ADD COLUMN ...`** from locking a 100M-row table cleanly in Flyway PostgreSQL migrations?",
                "answer": "In Postgres 11+, `ADD COLUMN nullable` or constant `DEFAULT` runs instantaneously (`ms` metadata update!). Conversely creating indexes ALWAYS requires **`CREATE INDEX CONCURRENTLY`** (executed in a non-transactional Flyway migration file `-- flyway:executeInTransaction=false`)!"
              }
            ],
            usedInProduction: "• Standard across 100% of production Java microservice CI/CD pipelines alongside `ddl-auto=validate`.",
            relatedTopics: ["sb-jpa-1", "sb-hikaricp-connection-pool", "sb-testcontainers-integration"]
          }
        }
      ]
    }
  ]
};
