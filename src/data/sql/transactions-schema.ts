import { Category } from "@/types";

export const sqlTransactionsSchemaCategory: Category = {
  id: "sql-transactions-schema",
  title: "Transactions, Concurrency & Database Objects",
  icon: "🔐",
  subTopics: [
    {
      id: "sql-concurrency-acid",
      title: "ACID Internals, Locking, MVCC & Database Objects",
      questions: [
        {
          id: "sql-acid-properties-wal",
          question: "What are ACID properties and how do Write-Ahead Logging (WAL) and Checkpointing guarantee Durability?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "ACID stands for Atomicity (all-or-nothing), Consistency (valid schema constraints), Isolation (safe concurrent runs), and Durability (committed writes survive crashes). Durability works fast by appending changes sequentially to a Write-Ahead Log (WAL) on disk before updating data pages.",
            mentalModel:
              "Think of an accountant who writes every transaction in a permanent ink ledger (WAL) before updating numbers on a chalkboard (RAM). If the power goes out, the chalkboard clears, but when power returns the accountant replays the ink ledger from the last checkpoint.",
            whatItIs:
              "ACID defines the reliability contract of relational transactions, and Write-Ahead Logging (WAL) is the engine mechanism that makes Durability both crash-safe and fast.\n\n**The Four ACID Pillars:**\n1. **Atomicity:** Every statement in a transaction commits together, or all changes roll back cleanly.\n2. **Consistency:** Constraints (`PRIMARY KEY`, `FOREIGN KEY`, `CHECK`, `UNIQUE`) prevent transactions from leaving invalid state.\n3. **Isolation:** Concurrent transactions don't corrupt each other's reads or writes.\n4. **Durability:** Once `COMMIT` returns success, data survives crashes or power outages.\n\n**Crash Recovery Trace (`Alice sends $100 to Bob`):**\n1. Database modifies Alice's and Bob's pages in RAM (`shared_buffers`), not yet on random table files.\n2. Before `COMMIT` returns `OK`, the engine appends the `Debit $100` + `Credit $100` + `COMMIT` records sequentially to the **WAL** and calls `fsync()`.\n3. If power fails before a background checkpoint flushes RAM pages to disk, startup recovery reads the WAL: **Redo** replays committed changes, and **Undo** (or MVCC visibility) discards uncommitted halves.",
            whyItExists:
              "Writing directly to random 8 KB table pages on every `INSERT` or `UPDATE` would saturate disk IOPS and leave half-updated files after a crash. Sequential append-only WAL writes let databases confirm durable commits in under a millisecond while flushing dirty data pages lazily in the background.",
            internalWorking:
              "1. **Sequential WAL Append + `fsync()`:** Appending bytes to the end of the WAL file is 100x faster than random table writes; `COMMIT` waits only for the WAL flush.\n2. **Checkpointing & LSN:** Periodically, a background checkpointer flushes all dirty RAM pages to main table files and writes a **Checkpoint LSN** (Log Sequence Number) to the WAL, allowing older WAL segments to be recycled so crash recovery stays bounded.\n3. **Torn-Page Protection (`full_page_writes`):** Because an OS writes 4 KB blocks while Postgres uses 8 KB pages, a sudden crash could leave half a page written. PostgreSQL writes a full 8 KB page image into the WAL on the first edit after each checkpoint so recovery can rebuild torn pages cleanly.",
            comparisonTable: {
              title: "Head-to-Head Comparison: ACID Properties & Engine Implementation",
              headers: ["ACID Property", "Guaranteed Behavior", "Primary Implementation Mechanism", "Failure Scenario Prevented"],
              rows: [
                ["Atomicity (A)", "All statements in txn succeed, or entire txn rolls back", "Undo Logs (MySQL) / Multi-Version tuples (Postgres)", "Partial money transfer (debited from account A, not credited to B)"],
                ["Consistency (C)", "Data transitions from one valid schema state to another", "Constraints (PK, FK, CHECK, UNIQUE, triggers)", "Corrupt data, negative bank balance, orphaned records"],
                ["Isolation (I)", "Concurrent transactions execute without interfering", "Locking (2PL), MVCC snapshots, Isolation Levels", "Dirty reads, lost updates, write skew, phantom reads"],
                ["Durability (D)", "Committed transactions will never be lost, even on crash", "Write-Ahead Log (WAL) / Redo Log + fsync() to disk", "Server crash / power loss wiping out in-memory buffer pool"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Classic Atomic Transaction Demonstration:\nBEGIN;\n\n-- Step 1: Debit Alice's account\nUPDATE accounts \nSET balance = balance - 100 \nWHERE account_id = 'ALICE' AND balance >= 100;\n\n-- Step 2: Credit Bob's account\nUPDATE accounts \nSET balance = balance + 100 \nWHERE account_id = 'BOB';\n\n-- Step 3: Atomic Commit (Flushes WAL entry synchronously to disk)\nCOMMIT;\n\n-- If a crash occurs between Step 1 and Step 2:\n-- On restart, Crash Recovery reads the WAL, finds no COMMIT record, and rolls back Step 1!",
              explanation:
                "Both `UPDATE`s execute inside one transaction block. Only when `COMMIT` flushes the WAL commit record to disk do the updates become durable and visible to others."
            },
            tradeoffs:
              "• **Advantage:** Sequential WAL appends deliver high write throughput alongside full crash recovery.\n• **Latency Cost:** Synchronous `fsync()` on every `COMMIT` adds disk flush latency; setting `synchronous_commit = off` in Postgres boosts throughput up to 10x at the risk of losing the last few milliseconds of committed transactions on a crash.\n• **Pitfall:** Keeping checkpoints too far apart speeds normal I/O slightly, but makes crash recovery replay gigabytes of WAL and slows restarts.",
            importantTakeaways: [
              "Durability comes from flushing sequential **WAL** records with `fsync()` before `COMMIT` returns—not from immediately writing random table files.",
              "**Checkpoints** flush dirty buffer pages to disk and bound how far back crash recovery must replay the WAL.",
              "`full_page_writes = on` protects against half-written 8 KB pages during sudden power failures."
            ],
            followUpQuestions: [
              {
                question: "What is a Checkpoint in relational databases?",
                answer: "A checkpoint flushes all dirty (modified) pages from RAM buffer cache to table data files on disk and records a Checkpoint LSN in the WAL. That guarantees recovery only needs to replay WAL entries after that checkpoint."
              },
              {
                question: "How does PostgreSQL protect against torn 8 KB pages during a sudden power outage?",
                answer: "With `full_page_writes = on` (default), the first modification to any 8 KB page after a checkpoint writes the entire clean page image into the WAL, allowing crash recovery to restore over any half-written OS block."
              }
            ],
            usedInProduction:
              "Banking ledgers and payment processors like Stripe run PostgreSQL with `fsync = on` and `synchronous_commit = on` over redundant NVMe disks to guarantee zero committed-data loss.",
            relatedTopics: ["Transaction Isolation Levels", "MVCC Internals", "Optimistic vs Pessimistic Locking"]
          }
        },
        {
          id: "sql-cte-vs-subquery-vs-temp-table",
          question: "What is the difference between a CTE (Common Table Expression), a Subquery, a Temporary Table, and a View?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "A CTE (`WITH`) is a named temporary result scoped to one query and supports recursion. A Subquery is an inline nested query, a Temporary Table materializes rows on disk for your whole session (and supports indexes), and a View saves a reusable query definition permanently in the database.",
            mentalModel:
              "A Subquery is math written inside messy parentheses. A CTE is assigning that math to a clean local variable for one formula. A Temporary Table is writing results onto a scratchpad you keep during your session, and a View is saving a permanent shortcut button on your calculator.",
            whatItIs:
              "These four tools organize intermediate query steps, differing mainly in lifetime, readability, and whether they store physical rows.\n\n**How to Choose Each Tool:**\n1. **Subquery:** Best for quick inline checks like `WHERE EXISTS (SELECT 1 FROM ...)`.\n2. **CTE (`WITH`):** Breaks complex multi-step logic into a clean top-to-bottom pipeline for a single statement, and enables tree/graph traversal via `WITH RECURSIVE`.\n3. **Temporary Table (`CREATE TEMP TABLE`):** Physically writes rows for the current session. Crucial when you reuse a 500k-row intermediate set across multiple queries and need `CREATE INDEX` + `ANALYZE` statistics.\n4. **View (`CREATE VIEW`):** Saves a virtual query in the schema catalog so teams and BI tools can query a clean abstraction without duplicating SQL.",
            whyItExists:
              "Deeply nested subqueries quickly become unreadable and impossible to debug. CTEs and Views make complex SQL modular and maintainable, while Temporary Tables give multi-step ETL jobs real physical indexes and planner stats.",
            internalWorking:
              "1. **CTE Inlining (PostgreSQL 12+):** Older Postgres versions materialized every CTE as an optimization barrier, blocking `WHERE` pushdowns. Modern Postgres (12+) and MySQL 8+ inline single-reference CTEs just like subqueries—unless you explicitly write `WITH cte AS MATERIALIZED (...)`.\n2. **Temp Table Isolation:** Temp tables live in session-private schemas (`pg_temp` / `tempdb`), skip replication overhead, and vanish automatically when the connection closes.",
            comparisonTable: {
              title: "Head-to-Head Comparison: CTE vs Subquery vs Temporary Table vs View",
              headers: ["Feature / Dimension", "CTE (WITH clause)", "Subquery (Inline)", "Temporary Table (#temp)", "Database View"],
              rows: [
                ["Lifecycle / Scope", "Single statement only", "Single statement only", "Database session / connection lifetime", "Permanent catalog object until DROPPED"],
                ["Storage / Materialization", "Inline / virtual (materialized in Postgres 12+ if multiple refs)", "Inline / virtual (optimized as part of parent AST)", "Physically materialized into disk/tempdb pages", "Virtual (materialized only if materialized view)"],
                ["Indexing Support", "Cannot create indexes on a CTE", "Cannot create indexes on subquery", "CAN create clustered and non-clustered indexes and statistics", "Standard views cannot; Materialized views CAN"],
                ["Recursive Support", "YES (`WITH RECURSIVE` for tree/graph traversal)", "No", "No (requires loop procedural script)", "No"],
                ["Readability & Maintenance", "High (clean top-to-bottom pipeline)", "Low (deep nesting, hard to read)", "Moderate (requires explicit DDL & cleanup)", "High (reusable enterprise abstraction)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. CTE (Common Table Expression) with Recursive Tree Traversal:\nWITH RECURSIVE OrgHierarchy AS (\n    -- Anchor member: CEO (reports_to IS NULL)\n    SELECT employee_id, name, manager_id, 1 AS depth\n    FROM employees\n    WHERE manager_id IS NULL\n    \n    UNION ALL\n    \n    -- Recursive member: Subordinates\n    SELECT e.employee_id, e.name, e.manager_id, o.depth + 1\n    FROM employees e\n    INNER JOIN OrgHierarchy o ON e.manager_id = o.employee_id\n)\nSELECT * FROM OrgHierarchy ORDER BY depth, employee_id;\n\n-- 2. Temporary Table for multi-step data processing:\nCREATE TEMPORARY TABLE temp_active_users AS\nSELECT user_id, email, signup_date \nFROM users \nWHERE status = 'ACTIVE';\n\nCREATE INDEX idx_temp_active ON temp_active_users(signup_date);\n-- Query multiple times with full index seek speed!",
              explanation:
                "`WITH RECURSIVE` walks an org chart of arbitrary depth in one statement, while `CREATE TEMPORARY TABLE` persists a working dataset for the session so you can add an index and run multiple fast follow-up queries."
            },
            tradeoffs:
              "• **CTE:** Cleanest single-query readability and supports recursion, yet cannot be indexed and vanishes after one statement.\n• **Temporary Table:** Supports custom indexes and `ANALYZE` statistics for huge multi-step reports, at the cost of session disk writes and connection-pooler caveats (avoid leaving session temp tables behind under PgBouncer transaction pooling!).\n• **View:** Reusable across queries, yet stacking Views on top of Views hides expensive joins and hurts performance.",
            importantTakeaways: [
              "Use **CTEs** for readable multi-step queries and `WITH RECURSIVE` hierarchies.",
              "Use **Temporary Tables** when a large intermediate dataset (> 100k rows) needs indexes or reuse across several queries.",
              "Remember that PostgreSQL 12+ inlines CTEs by default; add `AS MATERIALIZED` only when you intentionally want one-time evaluation."
            ],
            followUpQuestions: [
              {
                question: "When should you prefer a Temporary Table over a CTE?",
                answer: "When you reuse a large intermediate result (> 100k rows) across several statements in a batch job, or when the planner struggles with row estimates and adding a B-Tree index + `ANALYZE` on a Temp Table speeds up downstream joins."
              },
              {
                question: "When would you explicitly write WITH cte AS MATERIALIZED (...) in PostgreSQL?",
                answer: "When a CTE performs an expensive aggregation or calls a volatile/sequence function (`nextval`) and is referenced multiple times—forcing Postgres to compute and cache it once instead of inlining and running it twice."
              }
            ],
            usedInProduction:
              "Org-chart APIs and category trees rely on `WITH RECURSIVE` CTEs, while nightly billing and data-warehouse ETL pipelines materialize large intermediate joins into indexed Temporary Tables.",
            relatedTopics: ["Logical Query Processing", "Window Functions", "Views & Materialized Views"]
          }
        },
        {
          id: "sql-optimistic-vs-pessimistic-db",
          question: "What is the difference between Pessimistic Locking (SELECT FOR UPDATE) and Optimistic Locking in databases?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "Pessimistic Locking takes an exclusive database row lock upfront (`SELECT ... FOR UPDATE`) so concurrent transactions wait. Optimistic Locking holds zero locks, allowing concurrent reads and validating at `UPDATE` time that the row's `version` hasn't changed.",
            mentalModel:
              "Pessimistic locking is checking out a physical library book—no one else can edit it until you return it. Optimistic locking is downloading a copy, editing it, and checking when saving: \"Did someone upload a newer version while I was typing?\"",
            whatItIs:
              "Both strategies prevent the **Lost Update** bug (two users reading balance `$100`, both deducting `$20`, and overwriting `$80` instead of `$60`), but they optimize for opposite contention levels.\n\n**How Each Works Step-by-Step:**\n1. **Pessimistic Locking (`SELECT ... FOR UPDATE`):**\n   • Transaction 1 locks the target seat or wallet row immediately.\n   • Transaction 2 blocks and waits in line until Transaction 1 commits or rolls back.\n   • **Best for high contention:** On a flash sale with 500 buyers racing for 1 item, optimistic retries would fail 499 times in a storm—pessimistic locking serializes cleanly.\n2. **Optimistic Locking (`version` column):**\n   • Read `(stock = 10, version = 1)` with zero database locks.\n   • Update with `SET stock = 9, version = 2 WHERE id = 500 AND version = 1`.\n   • If `0 rows affected`, another writer updated `version` first—the app reloads and retries.\n   • **Best for low contention & web forms:** Never holds database locks while users fill out forms or across HTTP calls.",
            whyItExists:
              "Without concurrency control, read-modify-write flows suffer Lost Updates and double-spending. Having both patterns lets teams match locking overhead to real collision rates without starving database connection pools.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Pessimistic vs Optimistic Locking",
              headers: ["Feature / Dimension", "Pessimistic Locking (SELECT FOR UPDATE)", "Optimistic Locking (@Version column)", "Ideal Scenario"],
              rows: [
                ["Locking Mechanism", "Database-level exclusive row lock (`FOR UPDATE`)", "No database locks; application-level version checking", "Pessimistic for high contention; Optimistic for low contention"],
                ["Deadlock Risk", "High (requires strict lock ordering or NOWAIT / SKIP LOCKED)", "Zero database deadlock risk (no exclusive locks held)", "Optimistic avoids distributed deadlock complexity"],
                ["Concurrency & Throughput", "Lower (concurrent readers/writers block and queue up)", "High (readers and writers execute concurrently without blocking)", "Optimistic delivers 10x higher scale when collisions are rare"],
                ["Failure Handling", "Queries wait on locks until lock_timeout", "Fails fast at UPDATE with zero rows affected; requires retry", "Optimistic requires application retry loop"],
                ["Long-Running Interactions", "Terrible (never hold DB locks across user think-time / HTTP)", "Excellent (version checked across disconnected HTTP requests)", "Optimistic is mandatory for web forms & REST APIs"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ========================================================\n-- 1. PESSIMISTIC LOCKING: SELECT FOR UPDATE (Ticket Booking)\n-- ========================================================\nBEGIN;\n-- Locks the seat row immediately. Other txns wait until COMMIT.\nSELECT seat_id, status \nFROM seats \nWHERE seat_id = 101 AND status = 'AVAILABLE'\nFOR UPDATE;\n\nUPDATE seats \nSET status = 'BOOKED', booked_by = 'USER_42'\nWHERE seat_id = 101;\n\nCOMMIT; -- Releases the lock!\n\n-- ========================================================\n-- 2. OPTIMISTIC LOCKING: Version Checking (E-Commerce Stock)\n-- ========================================================\n-- Step A: Read product (No lock held!)\n-- SELECT stock, version FROM products WHERE product_id = 500; -- stock: 10, version: 1\n\n-- Step B: Update only if version hasn't changed concurrently\nUPDATE products\nSET stock = stock - 1,\n    version = version + 1\nWHERE product_id = 500 \n  AND version = 1; -- Crucial check!\n\n-- If rows_affected == 0, a concurrent transaction modified the row first!\n-- Application rolls back or retries.",
              explanation:
                "Pessimistic locking holds an exclusive row lock from `SELECT ... FOR UPDATE` until `COMMIT`. Optimistic locking checks `AND version = 1` atomically inside `UPDATE`, letting the app detect conflicts via `rows_affected == 0`."
            },
            tradeoffs:
              "• **Pessimistic:** Guarantees first-try success under heavy contention, yet risks deadlocks and connection-pool exhaustion if held too long.\n• **Optimistic:** Zero DB locks or deadlocks and scales effortlessly when conflicts are rare, yet degrades under high contention due to retry storms.\n• **Critical Rule:** Never hold a pessimistic DB lock across external HTTP calls (like payment gateways) or user think-time.",
            importantTakeaways: [
              "Use **Optimistic Locking** (`version` / `@Version`) for low-contention edits and multi-step UI/API workflows.",
              "Use **Pessimistic Locking** (`SELECT ... FOR UPDATE` with `NOWAIT` or `lock_timeout`) for high-contention inventory or ledger rows.",
              "Never keep a `FOR UPDATE` transaction open while calling slow external APIs—it starves your connection pool."
            ],
            followUpQuestions: [
              {
                question: "What is SELECT ... FOR UPDATE SKIP LOCKED?",
                answer: "It locks available matching rows while immediately skipping any rows locked by another transaction—making it the standard way to build concurrent job queues inside PostgreSQL and MySQL 8+."
              },
              {
                question: "What critical rule prevents Pessimistic DB Locks from crashing your connection pool (HikariCP)?",
                answer: "Keep transactions short and local to the database: never hold `@Transactional` or `SELECT ... FOR UPDATE` open across external HTTP calls (such as Stripe or Twilio), and always configure `lock_timeout`."
              }
            ],
            usedInProduction:
              "Ticketing platforms use short `SELECT ... FOR UPDATE NOWAIT` locks during final seat reservation, while SaaS dashboards, Jira issues, and JPA entities use optimistic `@Version` columns.",
            relatedTopics: ["Transaction Isolation Levels", "ACID Properties", "Deadlock Prevention"]
          }
        },
        {
          id: "sql-deadlocks-prevention",
          question: "What causes Database Deadlocks, how does the engine detect them, and what are the best prevention strategies?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A deadlock happens when two transactions hold row locks each other needs in a cycle (T1 locks A waiting for B; T2 locks B waiting for A). The database detects the cycle in a Wait-For Graph and aborts the smaller \"victim\" transaction so the other can finish.",
            mentalModel:
              "Picture two cars meeting head-on on a one-lane bridge. Neither can move forward until the other backs out, and neither wants to reverse. A traffic officer (deadlock detector) steps in and forces one car to back off the bridge so traffic resumes.",
            whatItIs:
              "Deadlocks arise whenever concurrent transactions acquire exclusive locks in conflicting orders.\n\n**Concrete Deadlock Trace (`Bank Transfers`):**\n1. **Txn 1** transfers from Account `10 -> 20` and locks **Row `10`**.\n2. **Txn 2** transfers from Account `20 -> 10` and locks **Row `20`**.\n3. **Txn 1** now tries to lock **Row `20`** (blocks waiting on Txn 2).\n4. **Txn 2** now tries to lock **Row `10`** (blocks waiting on Txn 1).\n5. **Circular freeze:** Neither can ever proceed without database intervention.\n\n**How to Prevent It 100%:**\nSort target keys in a consistent global order (e.g., always lock `MIN(id)` before `MAX(id)`). If both Txn 1 and Txn 2 lock Row `10` *first* and Row `20` *second*, Txn 2 waits cleanly for Row `10` without any cycle.",
            whyItExists:
              "Exclusive locks (`UPDATE`, `DELETE`, `FOR UPDATE`) cannot be shared. Without automatic cycle detection and prevention patterns, conflicting lock orders would freeze threads permanently and exhaust every connection in the pool.",
            internalWorking:
              "1. **Wait-For Graph:** The lock manager maintains a directed graph (`Txn A -> waits for -> Txn B`).\n2. **Cycle Detection:** After `deadlock_timeout` (default `1s` in Postgres; immediate in InnoDB), the engine scans the Wait-For Graph for cycles.\n3. **Victim Abort:** Finding a cycle, it rolls back the transaction with less undo work (`ERROR 40P01` in Postgres, `1213` in MySQL), releasing its locks so the survivor proceeds.",
            comparisonTable: {
              title: "Deadlock Resolution: Detection vs Prevention vs Application Handling",
              headers: ["Strategy", "Mechanism", "Pros", "Cons", "Implementation Pattern"],
              rows: [
                ["Strict Lock Ordering (Prevention)", "Enforce identical lock acquisition order in application (e.g. always sort IDs ascending)", "Completely prevents deadlocks mathematically", "Requires discipline across all microservices touching the table", "`SELECT * FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE`"],
                ["Deadlock Detection (Engine)", "Wait-For Graph cycle detection algorithm; kills victim with error `40P01: deadlock_detected`", "Automatic; handles unforeseen edge cases", "Rolls back transaction; incurs latency and log noise", "Built-in database engine daemon (e.g. `deadlock_timeout = 1s`)"],
                ["Application Retry Loop", "Catch deadlock error in code and retry transaction after jittered backoff", "Resilient; user never sees error", "Wastes CPU on repeated failed attempts", "Spring `@Retryable(DeadlockLoserDataAccessException.class)`"],
                ["Lock Timeouts / NOWAIT", "Query fails immediately if lock cannot be acquired within N ms", "Zero waiting; fails fast", "Aborts transaction even when deadlock wasn't guaranteed", "`SELECT ... FOR UPDATE NOWAIT`"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ========================================================\n-- 1. HOW DEADLOCKS OCCUR (The Classic Anti-Pattern):\n-- Txn 1: Updates Alice then Bob\n-- Txn 2: Updates Bob then Alice (Concurrent!)\n-- Result: ERROR 40P01: deadlock detected\n-- ========================================================\n\n-- ========================================================\n-- 2. PRODUCTION FIX: Strict Lock Ordering Rule\n-- ALWAYS sort the target IDs in ascending order before locking!\n-- ========================================================\nBEGIN;\n-- Sort IDs: [10, 20] -> Txn 1 and Txn 2 lock in identical order!\nSELECT * FROM accounts \nWHERE id IN (10, 20) \nORDER BY id ASC \nFOR UPDATE;\n\nUPDATE accounts SET balance = balance - 50 WHERE id = 10;\nUPDATE accounts SET balance = balance + 50 WHERE id = 20;\nCOMMIT;",
              explanation:
                "Sorting target IDs with `ORDER BY id ASC` before `FOR UPDATE` guarantees both transactions always lock `id = 10` before `id = 20`, making circular deadlocks impossible."
            },
            tradeoffs:
              "• **Strict Lock Ordering:** Eliminates multi-row deadlocks mathematically with zero extra infrastructure, yet requires consistent discipline across every code path.\n• **Keep Transactions Short:** Minimizes the window where locks are held, reducing both blocking and deadlocks.\n• **Pitfall:** Unindexed foreign keys or batch `UPDATE`s updating rows in arbitrary order often trigger hidden deadlocks under load.",
            importantTakeaways: [
              "Always acquire multi-row locks in a deterministic sorted order (`ORDER BY id ASC FOR UPDATE`).",
              "Keep transactions small and fast—never hold locks during external API calls.",
              "Always wrap deadlock-prone endpoints in bounded retries with jitter outside the transaction boundary."
            ],
            followUpQuestions: [
              {
                question: "How does the database choose which transaction to kill as the victim?",
                answer: "Engines pick the transaction that has generated less undo/WAL work so rolling it back is as cheap and fast as possible."
              },
              {
                question: "How should backend application code react when PostgreSQL/MySQL aborts a transaction with a Deadlock error (40P01 / 1213)?",
                answer: "Catch the transient deadlock exception *outside* the rolled-back transaction (for example with Spring `@Retryable`) and retry 2–3 times using exponential backoff with random jitter."
              }
            ],
            usedInProduction:
              "Payment transfer services sort source and destination account IDs in ascending order before issuing `SELECT ... FOR UPDATE`, eliminating bidirectional transfer deadlocks at scale.",
            relatedTopics: ["Pessimistic vs Optimistic Locking", "ACID Properties", "Transaction Isolation Levels"]
          }
        },
        {
          id: "sql-select-skip-locked-queues",
          question: "What is `SELECT ... FOR UPDATE SKIP LOCKED` and how does it compare to dedicated message brokers like RabbitMQ or Kafka?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`SELECT ... FOR UPDATE SKIP LOCKED` lets worker threads lock the next available queue row while immediately skipping any rows locked by other workers. It turns PostgreSQL or MySQL 8+ into a lock-free transactional job queue without needing an external broker.",
            mentalModel:
              "Think of passengers grabbing luggage off a carousel. Instead of 10 workers fighting over the exact same first suitcase (`FOR UPDATE`), `SKIP LOCKED` lets each worker grab the first suitcase nobody else is holding.",
            whatItIs:
              "Database-backed job queues often stall because concurrent workers all select and contend for the same top `PENDING` row. `SKIP LOCKED` solves this contention directly in SQL.\n\n**Step-by-Step Worker Concurrency Trace (`Jobs #1, #2, #3`):**\n1. **Without `SKIP LOCKED`:** Worker A locks Job `#1`. Workers B and C query the same `LIMIT 1`, hit the lock on `#1`, and freeze waiting for Worker A to finish.\n2. **With `FOR UPDATE SKIP LOCKED`:** Worker A locks Job `#1`. Worker B sees `#1` is locked, skips it instantly, and locks Job `#2`. Worker C skips `#1` and `#2`, claiming Job `#3`.\n3. **Atomic Dequeue + Outbox Benefit:** Updating `orders` and inserting into `task_queue` share one ACID transaction—so you never hit dual-write bugs where a DB commit succeeds but Kafka publishing fails.",
            whyItExists:
              "Many systems need reliable background jobs (sending webhooks, emails, or billing retries) without operating Kafka or RabbitMQ clusters—or need transactional outbox guarantees tied directly to database commits.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Database Queue (SKIP LOCKED) vs RabbitMQ vs Apache Kafka",
              headers: ["Feature / Dimension", "Database Queue (`SKIP LOCKED`)", "RabbitMQ (AMQP)", "Apache Kafka (Log Broker)"],
              rows: [
                ["Transactional Consistency", "PERFECT: Job enqueue/dequeue shares ACID transaction with business data", "Requires 2-Phase Commit (2PC) or Outbox Pattern to align with DB", "Requires Outbox Pattern (Debezium CDC)"],
                ["Operational Overhead", "ZERO extra infrastructure (runs in existing Postgres/MySQL)", "Moderate: dedicated cluster, Erlang runtime, clustering", "High: JVM, ZooKeeper/KRaft, partition management"],
                ["Throughput", "Moderate (1,000 to 10,000 jobs/sec)", "High (50,000 to 100,000 msgs/sec)", "Massive (1,000,000+ msgs/sec)"],
                ["Dead Letter & Retry", "Simple SQL update (`retry_count = retry_count + 1`)", "Native Dead Letter Exchanges (DLX)", "Requires separate dead-letter topic / consumer logic"],
                ["Message Retention", "Standard SQL table queries & indexing", "Messages deleted once acknowledged", "Persistent log retained by retention period (days/months)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Production-Grade Background Job Processing Queue in SQL:\nBEGIN;\n\n-- Step 1: Claim and lock the next pending job without blocking other workers!\nWITH NextJob AS (\n    SELECT job_id \n    FROM task_queue \n    WHERE status = 'PENDING' \n    ORDER BY priority DESC, created_at ASC\n    LIMIT 1\n    FOR UPDATE SKIP LOCKED -- The magic modifier!\n)\nUPDATE task_queue \nSET status = 'PROCESSING',\n    locked_at = NOW(),\n    worker_id = 'WORKER_04'\nFROM NextJob\nWHERE task_queue.job_id = NextJob.job_id\nRETURNING task_queue.job_id, task_queue.payload;\n\n-- Worker processes payload, then commits txn:\nCOMMIT;",
              explanation:
                "`NextJob` claims one unlocked `PENDING` job without stalling other workers, and the `UPDATE ... RETURNING` marks it `PROCESSING` atomically—ideally backed by a partial index on `(priority DESC, created_at) WHERE status = 'PENDING'`."
            },
            tradeoffs:
              "• **Advantage:** Zero extra broker ops, exact transactional outbox consistency, and full SQL visibility (`SELECT COUNT(*)`) for dead-letter jobs.\n• **Limitation:** High-frequency `UPDATE`/`DELETE` churn on queue tables causes MVCC dead-tuple bloat in PostgreSQL (`VACUUM` pressure) above a few thousand jobs/sec.\n• **Pitfall:** Remember to release locks promptly—update status to `'PROCESSING'` and commit before running long work, or use a stale-lock reaper if a worker crashes mid-job.",
            importantTakeaways: [
              "`FOR UPDATE SKIP LOCKED` lets multiple workers dequeue rows in parallel without blocking on each other's row locks.",
              "Pair queue tables with a Partial Index (`WHERE status = 'PENDING'`) so scans stay tiny.",
              "Move to RabbitMQ or Kafka once throughput passes ~2k–5k jobs/sec or you need multi-consumer fan-out and replay."
            ],
            followUpQuestions: [
              {
                question: "What is the Transactional Outbox Pattern?",
                answer: "It saves an outgoing event into an `outbox` table inside the *same local ACID transaction* as the business update. Background workers (`SKIP LOCKED`) or Debezium CDC then relay events to Kafka/RabbitMQ—preventing dual-write inconsistencies."
              },
              {
                question: "When should you move off Postgres SKIP LOCKED queues to Kafka or RabbitMQ?",
                answer: "When sustained job rates exceed roughly 2,000–5,000 ops/sec (causing heavy Postgres `VACUUM` bloat and primary write pressure), or when you need multi-group pub/sub fan-out and multi-day event replay."
              }
            ],
            usedInProduction:
              "Libraries like Graphile Worker, Oban, and River use PostgreSQL `FOR UPDATE SKIP LOCKED` to run millions of webhooks and background jobs daily without extra message broker infrastructure.",
            relatedTopics: ["Pessimistic vs Optimistic Locking", "ACID Transactions", "Deadlocks & MVCC"]
          }
        },
        {
          id: "sql-mvcc-internals",
          question: "How does MVCC (Multi-Version Concurrency Control) work in PostgreSQL vs MySQL InnoDB?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "MVCC lets readers read a consistent snapshot without blocking writers, and writers write without blocking readers. PostgreSQL stores multiple row versions directly inside the main table heap (cleaned by `VACUUM`), while MySQL InnoDB overwrites rows in place and moves older versions to Undo Logs.",
            mentalModel:
              "PostgreSQL is like saving a brand-new copy of a page into the binder on every edit until a janitor (`VACUUM`) shreds outdated pages. MySQL InnoDB erases and edits the page in place, while jotting down \"how to undo this edit\" on a separate scratchpad (Undo Log).",
            whatItIs:
              "MVCC eliminates read locks by giving each transaction a consistent point-in-time snapshot of row versions.\n\n**How Both Engines Implement It:**\n1. **Non-Blocking Snapshot Reads:** When Transaction 1 starts (`snapshot <= txn 100`), Transaction 2 can update `balance` (`txn 105`) without blocking Transaction 1—T1 keeps seeing the `<= 100` version.\n2. **PostgreSQL (Append-Only Heap Versions):**\n   • Every row tuple carries `xmin` (created by txn ID) and `xmax` (deleted/replaced by txn ID).\n   • An `UPDATE` leaves the old tuple in the table heap (marking `xmax = 105`) and inserts a brand-new tuple (`xmin = 105`) at a new `ctid`.\n   • `AUTOVACUUM` later frees space occupied by dead tuples once no active transaction needs them.\n3. **MySQL InnoDB (In-Place + Undo Logs):**\n   • The clustered B+ Tree always stores only the *latest* row version.\n   • Older versions live in separate **Rollback Undo Segments** linked via `DB_ROLL_PTR`, which background purge threads discard automatically.",
            whyItExists:
              "Older 2-Phase Locking databases placed shared read locks during `SELECT` queries, causing long analytics reports to freeze incoming `INSERT` and `UPDATE` traffic. MVCC lets OLTP writes and analytical reads run side by side without locking each other out.",
            internalWorking:
              "1. **Postgres HOT (Heap-Only Tuples):** Normally an `UPDATE` moves the row's `ctid` and forces every secondary index to update too (write amplification). If the new version fits on the *same* 8 KB heap page and no indexed column changed, Postgres uses a **HOT update** so secondary indexes aren't touched.\n2. **InnoDB Secondary Index Advantage:** Because InnoDB secondary indexes store the **Primary Key** (not physical row location), updating non-PK columns never modifies secondary index trees.",
            comparisonTable: {
              title: "Head-to-Head Comparison: PostgreSQL MVCC vs MySQL InnoDB MVCC",
              headers: ["Dimension", "PostgreSQL MVCC", "MySQL InnoDB MVCC"],
              rows: [
                ["Row Version Storage", "In the main table HEAP (new physical tuple per UPDATE)", "Clustered index holds latest; older versions stored in Undo Log"],
                ["Dead Row / Version Cleanup", "Requires `VACUUM` (autovacuum) to clean dead tuples", "Purge Threads automatically discard undo logs once no txn needs snapshot"],
                ["Table Bloat Vulnerability", "High: frequent updates bloat table and index pages", "Low: table pages stay compact; undo tablespace grows instead"],
                ["Secondary Index Pointers", "Secondary indexes point to physical heap tuple ID (`ctid`); HOT (Heap-Only Tuples) optimization helps", "Secondary indexes point to Primary Key; updates to non-PK columns never touch secondary indexes"],
                ["Transaction Metadata", "`xmin` (creating transaction ID), `xmax` (expiring transaction ID)", "`DB_TRX_ID` (transaction ID), `DB_ROLL_PTR` (rollback pointer to undo log)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Inspecting PostgreSQL Internal MVCC Tuple Metadata:\nSELECT \n    ctid,          -- Physical page location (e.g., '(0, 1)')\n    xmin,          -- Transaction ID that inserted this row version\n    xmax,          -- Transaction ID that deleted/updated this row version (0 if active)\n    user_id, \n    email\nFROM users;\n\n-- In PostgreSQL, an UPDATE is physically an INSERT of a new tuple \n-- and an update of the old tuple's xmax!\nUPDATE users SET email = 'alice_new@example.com' WHERE user_id = 1;\n-- Check ctid again: tuple has physically moved to a new slot '(0, 2)'!",
              explanation:
                "Querying system columns `ctid`, `xmin`, and `xmax` reveals PostgreSQL's append-only MVCC mechanics: after `UPDATE`, the row moves to a new physical slot `ctid` with the new transaction's `xmin`."
            },
            tradeoffs:
              "• **PostgreSQL:** Fast `ROLLBACK` (nothing to undo—just ignore aborted `xmin`s!), yet heavy `UPDATE` workloads create dead-tuple bloat and require healthy `AUTOVACUUM` tuning.\n• **MySQL InnoDB:** Keeps main table pages compact without `VACUUM`, yet rolling back a huge aborted transaction is slow because InnoDB must replay Undo Logs in reverse.\n• **Shared Pitfall:** A single long-running transaction (`IDLE IN TRANSACTION`) prevents either engine from cleaning up old row versions, bloating Postgres tables or InnoDB undo logs.",
            importantTakeaways: [
              "MVCC gives readers snapshot consistency (`xmin`/`xmax` in Postgres, Undo Logs in InnoDB) so readers never block writers.",
              "PostgreSQL needs `AUTOVACUUM` because old tuple versions stay in main heap pages; InnoDB overwrites in place and purges Undo Logs.",
              "Keep `idle_in_transaction_session_timeout` enabled so forgotten open transactions don't block vacuum cleanup."
            ],
            followUpQuestions: [
              {
                question: "What is HOT (Heap-Only Tuples) in PostgreSQL?",
                answer: "If an `UPDATE` modifies only non-indexed columns and has room on the same 8 KB heap page, Postgres links the new version inside that page without updating any secondary indexes—dramatically cutting write I/O."
              },
              {
                question: "Why does PostgreSQL need VACUUM while MySQL InnoDB doesn't?",
                answer: "PostgreSQL writes old and new row versions side by side in main table pages, so `VACUUM` must reclaim dead tuples and update the Visibility Map. InnoDB edits rows in place and isolates old versions into separate Undo segments purged automatically."
              }
            ],
            usedInProduction:
              "PostgreSQL DBAs monitor `n_dead_tup` in `pg_stat_user_tables` and tune `autovacuum_vacuum_scale_factor` on high-churn session and job tables to prevent table bloat.",
            relatedTopics: ["Transaction Isolation Levels", "ACID Properties", "Clustered Indexes"]
          }
        },
        {
          id: "sql-view-vs-materialized-view",
          question: "What is the difference between a View and a Materialized View in relational databases?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A standard View is a saved virtual query that runs fresh every time you select from it (zero extra disk storage, always live). A Materialized View saves the computed query results physically on disk so reads are instant and indexable, at the cost of periodic refreshes.",
            mentalModel:
              "A standard View is a saved recipe you cook from scratch every time someone orders. A Materialized View is baking a batch of cookies every hour so customers grab one off the tray immediately—fast to serve, slightly behind real time.",
            whatItIs:
              "Both wrap complex SQL behind a simple table-like name, but they trade off freshness against query speed.\n\n**How Each Works (`100M-Row Daily Revenue Dashboard`):**\n1. **Standard View (`CREATE VIEW`):**\n   • Stores only the SQL text in the database catalog (`0 bytes` of row storage).\n   • Every `SELECT * FROM active_customer_summary` expands and executes the underlying 5-table join live—always 100% up to date, yet still takes 12 seconds if the base query takes 12 seconds.\n2. **Materialized View (`CREATE MATERIALIZED VIEW`):**\n   • Runs the expensive aggregation once and saves the resulting summary rows as a real physical table on disk.\n   • You can add B-Tree indexes directly on it and serve dashboard reads in `< 5 ms`.\n   • Data stays frozen at the last refresh until you run `REFRESH MATERIALIZED VIEW CONCURRENTLY`.",
            whyItExists:
              "Running heavy multi-table aggregations live on every dashboard reload wastes primary database CPU. Views simplify access control and SQL reuse for light queries, while Materialized Views pre-compute expensive rollups for sub-millisecond reads.",
            comparisonTable: {
              title: "Head-to-Head Comparison: View vs Materialized View",
              headers: ["Feature / Dimension", "Standard Database View", "Materialized View"],
              rows: [
                ["Data Storage on Disk", "Zero disk space (stores ONLY the SQL query text in catalog)", "Physically stores full query result rows on disk pages"],
                ["Data Freshness", "100% Real-time (executes underlying query dynamically)", "Snapshot in time (stale until REFRESH is called)"],
                ["Performance", "Same speed as running the underlying query directly", "Blazing fast: reads pre-computed disk pages like a table"],
                ["Index Support", "Cannot be indexed directly (except Indexed Views in SQL Server)", "CAN create B-Tree, GIN, and Hash indexes directly on view columns"],
                ["Write Overhead", "Zero impact on base table INSERT/UPDATE", "Zero base table impact, but requires periodic refresh maintenance"],
                ["Primary Use Case", "Security access control, column hiding, simplifying joins", "Analytics dashboards, BI reports, heavy pre-aggregations"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Standard Virtual View (Always real-time):\nCREATE VIEW active_customer_summary AS\nSELECT c.id, c.name, COUNT(o.order_id) AS total_orders\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nWHERE c.status = 'ACTIVE'\nGROUP BY c.id, c.name;\n\n-- 2. Materialized View (Pre-computed physical table):\nCREATE MATERIALIZED VIEW mv_daily_sales_rollup AS\nSELECT \n    DATE_TRUNC('day', order_date) AS sales_day,\n    product_category,\n    SUM(total_amount) AS revenue,\n    COUNT(*) AS order_count\nFROM orders\nGROUP BY DATE_TRUNC('day', order_date), product_category;\n\n-- Create Index directly on the Materialized View for instant seeks:\nCREATE UNIQUE INDEX idx_mv_sales ON mv_daily_sales_rollup(sales_day, product_category);\n\n-- Refresh Materialized View without blocking concurrent reads (Postgres):\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_sales_rollup;",
              explanation:
                "Adding a `UNIQUE INDEX` on `mv_daily_sales_rollup` unlocks `REFRESH MATERIALIZED VIEW CONCURRENTLY`, letting cron jobs refresh the summary without blocking dashboard readers."
            },
            tradeoffs:
              "• **Standard View:** Zero storage and 100% real-time, but zero speedup on heavy joins—and nested views often trick developers into slow hidden queries.\n• **Materialized View:** Sub-millisecond indexable reads, yet serves slightly stale data and consumes disk/CPU during full refreshes.\n• **Locking Pitfall:** Calling `REFRESH MATERIALIZED VIEW` *without* `CONCURRENTLY` takes an exclusive lock that blocks all `SELECT` reads until the refresh finishes.",
            importantTakeaways: [
              "Views store only query logic (live, no speedup); Materialized Views store physical rows (fast & indexable, periodically refreshed).",
              "Always add a `UNIQUE INDEX` to PostgreSQL Materialized Views so you can run `REFRESH ... CONCURRENTLY` without blocking readers.",
              "Note that MySQL lacks native Materialized Views—teams simulate them with summary tables updated via scheduled jobs or triggers."
            ],
            followUpQuestions: [
              {
                question: "Can you update or insert rows directly into a Materialized View?",
                answer: "No. Materialized Views are read-only snapshots derived from base tables; they update only when refreshed."
              },
              {
                question: "What requirement is mandatory in PostgreSQL before running REFRESH MATERIALIZED VIEW CONCURRENTLY?",
                answer: "At least one full-table `UNIQUE` index (with no `WHERE` clause) must exist on the Materialized View so Postgres can diff the old and new snapshots without blocking readers."
              }
            ],
            usedInProduction:
              "E-commerce storefronts and SaaS analytics portals serve category product counts and hourly revenue rollups from PostgreSQL Materialized Views refreshed via `CONCURRENTLY` jobs.",
            relatedTopics: ["CTEs vs Views", "Performance & Indexing", "Logical Query Processing"]
          }
        },
        {
          id: "sql-stored-proc-vs-func",
          question: "What is the difference between a Stored Procedure and a User-Defined Function (UDF)?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A Function must return a value, runs inside the caller's query (`SELECT`/`WHERE`), and cannot commit or roll back transactions. A Stored Procedure does not need to return a value, can manage `COMMIT`/`ROLLBACK` transactions, and is invoked standalone via `CALL` or `EXEC`.",
            mentalModel:
              "A Function is like a spreadsheet formula (`=TAX(price)`): you give it inputs, it returns a result, and it cannot rearrange the workbook. A Stored Procedure is an automated batch macro (`CALL run_month_end()`) that updates tables and commits steps as it goes.",
            whatItIs:
              "Both let you run procedural logic (`PL/pgSQL`, `T-SQL`) inside the database engine, but they serve distinct roles and obey strict transaction rules.\n\n**Key Differences Step-by-Step:**\n1. **Where You Call Them:** Functions can be embedded directly inside `SELECT`, `WHERE`, and `JOIN` expressions. Stored Procedures run independently via `CALL proc_name(...)` (`EXEC` in SQL Server).\n2. **Return Values:** A Function must return a scalar value or table set. A Procedure may return nothing, output parameters, or multiple result sets.\n3. **Transaction Control:** Because a Function runs inside an outer query's snapshot, it cannot run `COMMIT` or `ROLLBACK`. A Stored Procedure (Postgres 11+, MySQL, SQL Server) can commit batches incrementally.\n4. **Architecture Boundary:** Keep pure helper calculations (like `calculate_tax`) in Functions or batch data-maintenance jobs in Procedures, while keeping core domain rules in your version-controlled application services.",
            whyItExists:
              "Running 50 sequential data-migration statements over a network from an app server incurs 50 round-trips. Running them inside the database engine avoids network latency and lets batch procedures commit work in chunks.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Stored Procedure vs User-Defined Function (UDF)",
              headers: ["Feature / Dimension", "User-Defined Function (UDF)", "Stored Procedure"],
              rows: [
                ["Return Value", "MANDATORY: Must return a single value or table", "OPTIONAL: May return 0, 1, or multiple result sets / OUT params"],
                ["Transaction Control (COMMIT / ROLLBACK)", "STRICTLY FORBIDDEN: Cannot start or commit transactions", "ALLOWED: Can execute `COMMIT` and `ROLLBACK` internally"],
                ["Usage in Queries", "Can be called inline inside `SELECT`, `WHERE`, `JOIN`, `HAVING`", "CANNOT be used inside SELECT queries; invoked via `CALL` or `EXEC`"],
                ["Side Effects (Modifying DB state)", "Generally restricted (best practice: read-only deterministic)", "Designed for multi-step DML modifications (INSERT, UPDATE, DELETE)"],
                ["Pre-compilation & Plan Caching", "Execution plan cached", "Execution plan cached on first compilation"],
                ["Primary Use Case", "Data transformations, string formatting, mathematical formulas", "Batch ETL processing, end-of-day reconciliation, payroll execution"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. User-Defined Function (Used inside SELECT queries):\nCREATE OR REPLACE FUNCTION calculate_tax(subtotal NUMERIC, tax_rate NUMERIC)\nRETURNS NUMERIC AS $$\nBEGIN\n    RETURN ROUND(subtotal * tax_rate, 2);\nEND;\n$$ LANGUAGE plpgsql IMMUTABLE;\n\n-- Calling the function inline in SQL:\nSELECT order_id, subtotal, calculate_tax(subtotal, 0.0825) AS tax FROM orders;\n\n-- 2. Stored Procedure with Transaction Control (PostgreSQL 11+):\nCREATE OR REPLACE PROCEDURE transfer_funds(sender_id INT, receiver_id INT, amount NUMERIC)\nAS $$\nBEGIN\n    UPDATE accounts SET balance = balance - amount WHERE id = sender_id;\n    UPDATE accounts SET balance = balance + amount WHERE id = receiver_id;\n    \n    -- Stored Procedures can COMMIT transactions!\n    COMMIT;\nEND;\n$$ LANGUAGE plpgsql;\n\n-- Invoking stored procedure:\nCALL transfer_funds(101, 202, 500.00);",
              explanation:
                "`calculate_tax` is marked `IMMUTABLE` and called inline inside `SELECT`, whereas `transfer_funds` is a `PROCEDURE` invoked with `CALL` that executes updates and calls `COMMIT` directly."
            },
            tradeoffs:
              "• **Advantage:** Eliminates network round-trips for bulk database-side maintenance or batch commits.\n• **Limitation of UDFs:** Putting non-inlined UDFs inside `WHERE` or `SELECT` on millions of rows forces per-row procedural execution and can disable parallel query plans.\n• **Architectural Pitfall:** Hiding core business rules in Stored Procedures makes unit testing, Git code review, debugging, and horizontal app-tier scaling much harder.",
            importantTakeaways: [
              "**Functions** return a value, run inside `SELECT`/`WHERE`, and cannot `COMMIT`/`ROLLBACK`.",
              "**Stored Procedures** are called via `CALL`/`EXEC`, don't require a return value, and can manage `COMMIT`/`ROLLBACK`.",
              "Keep application business logic in your backend service code; reserve procedures for batch DB maintenance and data backfills."
            ],
            followUpQuestions: [
              {
                question: "What does IMMUTABLE mean on a PostgreSQL function?",
                answer: "`IMMUTABLE` promises the function never reads or writes database tables and always returns the same output for the same inputs (like math helpers). That lets the planner pre-compute constants and even build expression indexes using the function."
              },
              {
                question: "Why can PostgreSQL Functions NOT execute COMMIT or ROLLBACK inside a SELECT query, whereas PROCEDURE (CALL) can?",
                answer: "Functions run inside the caller's active `SELECT` statement and transaction snapshot, so committing mid-query would break statement atomicity. Procedures run top-level via `CALL`, letting them commit multi-step batches safely."
              }
            ],
            usedInProduction:
              "Database teams use `IMMUTABLE` SQL functions for normalized indexing (`LOWER()` / custom hash helpers) and Stored Procedures for large chunked data backfills that commit every 10,000 rows without holding huge locks.",
            relatedTopics: ["ACID Properties", "Views vs Materialized Views", "Transactions"]
          }
        }
      ]
    }
  ]
};
