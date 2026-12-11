import { Category } from "@/types";

export const sqlPerformanceIndexingCategory: Category = {
  id: "sql-performance-indexing",
  title: "Performance, Indexing & Optimization",
  icon: "⚡",
  subTopics: [
    {
      id: "sql-indexing",
      title: "B-Tree Internals, Execution Plans & Query Tuning",
      questions: [
        {
          id: "sql-composite-index-leftmost-prefix",
          question: "What is a Composite (Multi-Column) Index and how does the Leftmost Prefix Rule work?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A Composite Index stores multiple columns together in a single sorted B-Tree. Under the Leftmost Prefix Rule, the database can only use the index efficiently if your query filters on the leading columns starting from the left without skipping.",
            mentalModel:
              "Picture a phonebook sorted by `(LastName, FirstName)`. Looking up `(Smith, John)` or everyone named `Smith` is instant. Asking for everyone whose first name is `John` without a last name makes the book useless—`John`s are scattered across every letter.",
            whatItIs:
              "A composite index (`CREATE INDEX idx ON orders (user_id, status, created_at)`) sorts entries first by `user_id`, then by `status` within each user, and finally by `created_at`.\n\n**How the Leftmost Prefix Rule Works on `(A, B, C)`:**\n1. **`WHERE A = 1` or `WHERE A = 1 AND B = 2`:** Works cleanly—the B-Tree jumps straight to `A = 1`, where all `B` values are already grouped in sorted order.\n2. **`WHERE B = 2` (Skipping `A`):** Cannot seek the B-Tree because rows with `B = 2` are scattered under every `A`.\n3. **`WHERE A = 1 AND C = 3` (Skipping `B`):** Seeks to `A = 1`, then has to scan all entries under `A = 1` to check `C = 3`.\n4. **`WHERE A > 10 AND B = 2` (Range Stops Seek):** Once a range filter (`>`, `<`, `BETWEEN`) hits `A`, `B` is no longer globally contiguous across different `A` values—so `B` cannot be used for a B-Tree seek.",
            whyItExists:
              "Real queries filter on multiple columns at once, such as `WHERE tenant_id = 42 AND status = 'PAID' AND created_at >= '2026-01-01'`. One well-ordered composite index serves the entire query in a single tree lookup instead of maintaining three separate single-column indexes.",
            internalWorking:
              "1. **Tuple Sorting in B+ Tree:** Leaf nodes store composite keys `(col1, col2, col3)` ordered lexicographically—`col2` is only sorted *within* equal values of `col1`.\n2. **Equality-Sort-Range Ordering Rule:** Put exact `=` columns first (highest selectivity first), `ORDER BY` or `IN` columns next, and open range filters (`>`, `<`, `BETWEEN`) last so the B-Tree preserves sort order as deep into the tuple as possible.",
            comparisonTable: {
              title: "The Leftmost Prefix Rule: Index (A, B, C) Usability Matrix",
              headers: ["Query Filter Condition", "Index Usable?", "Access Method Used", "Explanation"],
              rows: [
                ["WHERE A = 1", "YES", "Index Seek", "Leading column A is matched directly."],
                ["WHERE A = 1 AND B = 2", "YES", "Index Seek", "Both leading columns A and B matched; highly selective."],
                ["WHERE A = 1 AND B = 2 AND C = 3", "YES", "Index Seek (Full)", "All columns matched; narrowest possible point seek."],
                ["WHERE A = 1 AND C = 3", "PARTIAL", "Index Seek on A, Filter on C", "Seeks on A; once inside range, scans and checks C (skips B)."],
                ["WHERE B = 2 AND C = 3", "NO (or Skip Scan)", "Full Index Scan or Table Scan", "Violates Leftmost Prefix: Leading column A is missing!"],
                ["WHERE C = 3", "NO", "Full Table Scan", "Leading column A is missing; cannot navigate B-Tree."],
                ["WHERE A > 10 AND B = 2", "PARTIAL", "Index Range Seek on A only", "Range operator on A stops B-Tree navigation; B cannot be used for seek!"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Creating Composite Index:\nCREATE INDEX idx_orders_user_status_date \nON orders (user_id, status, created_at);\n\n-- ========================================================\n-- FULL INDEX SEEK: Matches A, B, and C in order\n-- ========================================================\nEXPLAIN ANALYZE\nSELECT order_id, total_amount \nFROM orders \nWHERE user_id = 42 \n  AND status = 'COMPLETED' \n  AND created_at >= '2024-01-01';\n\n-- ========================================================\n-- ANTI-PATTERN: Range operator halts index seek for subsequent columns\n-- ========================================================\n-- Here, user_id > 100 uses index seek, but 'status' CANNOT use seek!\nSELECT * FROM orders WHERE user_id > 100 AND status = 'PENDING';",
              explanation:
                "The first query uses all three columns of `(user_id, status, created_at)` cleanly because the first two are equality checks (`=`) and the range check (`>=`) is placed last."
            },
            tradeoffs:
              "• **Advantage:** One composite index `(A, B, C)` automatically covers queries on `(A)`, `(A, B)`, and `(A, B, C)`, saving storage and write overhead compared to creating three separate indexes.\n• **Pitfall:** Putting a range column first (`(created_at, user_id)`) blocks `user_id` seeks whenever `created_at` uses `>=` or `BETWEEN`.\n• **Write Cost:** Composite keys are wider than single-column keys, slightly increasing B-Tree size and `INSERT`/`UPDATE` work.",
            importantTakeaways: [
              "Follow the **Equality -> Sort -> Range** rule when ordering composite index columns.",
              "An index on `(A, B, C)` accelerates `(A)`, `(A, B)`, and `(A, B, C)`—you rarely need a separate index on `(A)` alone.",
              "Any range operator (`>`, `<`, `BETWEEN`) stops B-Tree seek precision for columns to its right."
            ],
            followUpQuestions: [
              {
                question: "What is an Index Skip Scan?",
                answer: "In MySQL 8.0+ and Oracle (and Postgres 18+), if the leading column `A` has very few distinct values (like `is_active` with 2 values), the planner can jump through each distinct `A` value and still seek on `B`."
              },
              {
                question: "What is the exact column ordering rule (Equality -> Sort -> Range) when designing a composite index?",
                answer: "Place `=` equality columns first, `ORDER BY` columns next (to avoid an in-memory sort), and `>` / `<` / `BETWEEN` range columns strictly last so range boundaries don't break sub-sorting."
              }
            ],
            usedInProduction:
              "Multi-tenant SaaS apps index `(tenant_id, status, created_at DESC)` on every core table so customer dashboards jump straight to one tenant's active records in pre-sorted order.",
            relatedTopics: ["Index Seek vs Index Scan", "Covering Indexes", "SARGable Queries"]
          }
        },
        {
          id: "sql-index-scan-vs-seek",
          question: "What is the difference between an Index Seek and an Index Scan in query execution plans?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "An Index Seek jumps directly down the B-Tree from root to leaf to locate matching rows in `O(log N)` time. An Index Scan reads through all or most of the index leaf pages sequentially in `O(N)` time.",
            mentalModel:
              "An Index Seek is opening a textbook's index, finding \"B-Tree: page 214,\" and flipping straight to page 214. An Index Scan is reading every single line of the index from A to Z because you don't have a starting keyword.",
            whatItIs:
              "Execution plans (`EXPLAIN ANALYZE`) show *how* the database reads an index. Even when an index is used, a full Index Scan is orders of magnitude slower than a targeted Seek.\n\n**Concrete Example on a 10M-Row `orders` Table:**\n1. **Index Seek (`WHERE order_id = 88412`):** Walks 3–4 B-Tree nodes from root to leaf, touching ~4 pages (`< 0.5 ms`).\n2. **Index Scan (`WHERE EXTRACT(YEAR FROM created_at) = 2026`):** Because `EXTRACT()` hides the raw sorted dates, the engine cannot jump to 2026—it walks every single entry across all leaf pages (`500 ms+`).\n3. **Sequential Table Scan (`Seq Scan`):** Reads the main table directly when no index fits *or* when the query matches a large percentage (e.g., `> 20%`) of rows.",
            whyItExists:
              "Query optimizers weigh selectivity before choosing an access path. Point lookups (`0.01%` of rows) win with an Index Seek, whereas reading `60%` of a table is faster via a sequential scan than bouncing randomly between index and table pages.",
            internalWorking:
              "1. **Root-to-Leaf Descent (Seek):** The engine compares the search key against branch pointers at the root and internal B+Tree levels, reaching the first matching leaf page in 3–4 hops even on 100M rows.\n2. **Leaf Chain Traversal (Scan):** B+Tree leaf pages are linked sequentially; an Index Scan walks that entire chain when the leading key is missing or non-sargable.\n3. **Heap Lookup Tipping Point:** Because secondary indexes only hold pointers to table pages, fetching `> 15–20%` of rows causes thousands of random heap reads—so the planner deliberately switches to a sequential `Seq Scan` or `Bitmap Heap Scan`.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Index Seek vs Index Scan vs Table Scan",
              headers: ["Metric / Operation", "Index Seek", "Index Scan", "Table Scan (Seq Scan)"],
              rows: [
                ["Algorithmic Complexity", "O(log N) — highly efficient", "O(N) — traverses entire index structure", "O(N) — traverses all base data pages"],
                ["I/O Pattern", "Point lookup / narrow range; minimal page reads", "Sequential page reads through index leaf chain", "Sequential disk I/O through raw table extents"],
                ["Selectivity Threshold", "Best when selecting < 2-5% of total table rows", "Used when selecting large ranges or non-leading key columns", "Best when selecting > 20-30% of total table rows"],
                ["Common Root Causes", "Equality / bounded range on leading index column (`WHERE id = 5`)", "Unbounded query, leading wildcard (`LIKE '%abc'`), non-SARGable predicate", "Missing index entirely or small table (< 100 rows)"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Analyzing Query Execution Plans in PostgreSQL:\nEXPLAIN ANALYZE \nSELECT * FROM orders WHERE order_id = 984521;\n-- Plan Output: \"Index Scan using orders_pkey on orders (cost=0.43..8.45 rows=1 width=72) (actual time=0.042..0.044 rows=1 loops=1)\"\n-- (Note: In Postgres terminology, a bounded Index Scan on PK is an Index Seek)\n\n-- Example of Non-SARGable query causing an Index Scan:\nEXPLAIN ANALYZE \nSELECT * FROM orders WHERE EXTRACT(YEAR FROM order_date) = 2024;\n-- Forces Scan: Function on order_date prevents B-Tree navigation!\n\n-- Optimized SARGable query restoring Index Seek:\nEXPLAIN ANALYZE \nSELECT * FROM orders \nWHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';\n-- Plan Output: Uses Index Range Seek!",
              explanation:
                "Note the naming quirk: SQL Server labels a B-Tree lookup explicitly as `Index Seek`, while PostgreSQL labels a bounded B-Tree lookup `Index Scan` (check `actual time` and `Rows Removed by Filter` to verify it didn't scan the whole index)."
            },
            tradeoffs:
              "• **Index Seek:** Sub-millisecond latency on selective filters (`< 5%` of rows), but loses to sequential scans when matching large fractions of a table.\n• **Index Scan:** Reads narrower pages than a full table scan (useful when an index covers all `SELECT` columns), yet still `O(N)`.\n• **Pitfall:** Seeing `Index Scan` in Postgres is fine when bounded by `Index Cond: (order_id = 984521)`; worry when you see `Filter:` removing millions of rows.",
            importantTakeaways: [
              "Index Seek = `O(log N)` root-to-leaf lookup; Index Scan = `O(N)` walk across index leaf pages.",
              "If a query matches `> 15–20%` of rows, a `Seq Scan` is genuinely faster than an Index Seek + random heap lookups.",
              "In PostgreSQL `EXPLAIN ANALYZE`, look at `Index Cond` (seek) vs `Rows Removed by Filter` (wasted scan work)."
            ],
            followUpQuestions: [
              {
                question: "When does PostgreSQL or MySQL deliberately ignore an index and pick a Sequential Table Scan?",
                answer: "When table statistics show the filter matches roughly `> 15–20%` of rows (low selectivity, like `status = 'ACTIVE'`), or when the table is tiny (< 100 rows). Sequential reads with OS read-ahead beat jumping randomly between index leaves and heap pages."
              },
              {
                question: "What is a Bitmap Index Scan + Bitmap Heap Scan in PostgreSQL?",
                answer: "When a query matches a medium slice of rows (say 5–15%), Postgres collects matching row locations into an in-memory bitmap first, then visits each table heap page once in physical disk order—combining index selectivity with sequential I/O."
              }
            ],
            usedInProduction:
              "Teams watch `pg_stat_statements` and slow query logs for queries with high `shared read` block counts caused by `Filter:` scans on multi-million-row tables.",
            relatedTopics: ["Clustered vs Non-Clustered Indexes", "SARGable Queries", "EXPLAIN ANALYZE"]
          }
        },
        {
          id: "sql-sargable-queries",
          question: "What makes a SQL query SARGable vs Non-SARGable, and how do you optimize slow queries?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-15",
          answer: {
            quickAnswer:
              "A query is SARGable (Search Argument Able) when its `WHERE` or `ON` condition compares a bare column directly against a constant (`col >= '2026-01-01'`), letting the engine use an index seek. Wrapping the column in a function or leading wildcard hides the sorted index values and forces a full scan.",
            mentalModel:
              "Think of an alphabetical dictionary. Asking for words starting with `'Sm'` (`LIKE 'Sm%'`) is SARGable—you flip straight to the `'Sm'` section. Asking for words *ending* in `'son'` (`LIKE '%son'`) or words of length 5 forces you to read the whole dictionary page by page.",
            whatItIs:
              "B-Tree indexes store *raw* column values in sorted order. A predicate is SARGable only when the optimizer can translate it into a direct range lookup on those raw sorted values.\n\n**Step-by-Step Rewrite Example (`2025 Invoices`):**\n1. **Non-SARGable (Slow):** `WHERE YEAR(created_at) = 2025` forces the database to extract the year from every single row before comparing—scanning all 5M rows (`3.2 seconds`).\n2. **SARGable Rewrite (Fast):** `WHERE created_at >= '2025-01-01' AND created_at < '2026-01-01'` leaves `created_at` bare on the left, jumping straight to Jan 1 via the B-Tree (`0.8 ms`).\n3. **Common Traps to Rewrite:**\n   • `WHERE salary * 1.1 > 100000` -> `WHERE salary > 100000 / 1.1`\n   • `WHERE name LIKE '%smith'` -> use a trigram/full-text index (`pg_trgm` GIN)\n   • `WHERE LOWER(email) = 'a@b.com'` -> index `LOWER(email)` with an Expression Index.",
            whyItExists:
              "Teams often add B-Tree indexes and wonder why queries stay slow. Non-SARGable predicates—especially date functions, `COALESCE()`, and implicit string-to-integer type casts—silently disable existing indexes and cause production CPU spikes.",
            comparisonTable: {
              title: "Classic SARGable vs Non-SARGable Rewrite Matrix",
              headers: ["Pattern", "Non-SARGable (Slow Full Table Scan)", "SARGable Rewrite (Fast Index Seek)", "Performance Gain"],
              rows: [
                ["Date Function", "WHERE YEAR(created_at) = 2024", "WHERE created_at >= '2024-01-01' AND created_at < '2025-01-01'", "100x – 1000x faster"],
                ["Case Insensitivity", "WHERE LOWER(email) = 'alice@example.com'", "Create functional index: `CREATE INDEX ON users(LOWER(email))` or use CITEXT", "50x – 500x faster"],
                ["Wildcard LIKE", "WHERE name LIKE '%smith'", "WHERE name LIKE 'smith%' (trailing wildcard is SARGable!)", "Eliminates full scan"],
                ["Math on Column", "WHERE salary * 1.10 > 100000", "WHERE salary > (100000 / 1.10) (isolate column on left side)", "Converts to constant seek"],
                ["Implicit Type Cast", "WHERE phone_number = 1234567890 (column is VARCHAR)", "WHERE phone_number = '1234567890' (pass matching string literal)", "Prevents per-row CAST function"],
                ["IS NULL vs Default", "WHERE COALESCE(status, 'PENDING') = 'PENDING'", "WHERE status = 'PENDING' OR status IS NULL", "Enables index seek"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- ========================================================\n-- BEFORE: Non-SARGable Anti-Pattern (3.2 seconds on 5M rows)\n-- ========================================================\nSELECT id, amount, created_at\nFROM transactions\nWHERE DATE(created_at) = CURRENT_DATE - INTERVAL '1 day';\n\n-- ========================================================\n-- AFTER: SARGable Optimization (0.8 milliseconds on 5M rows)\n-- ========================================================\nSELECT id, amount, created_at\nFROM transactions\nWHERE created_at >= CURRENT_DATE - INTERVAL '1 day'\n  AND created_at <  CURRENT_DATE;",
              explanation:
                "Removing `DATE()` around `created_at` and using a half-open range (`>=` and `<`) lets the B-Tree jump directly to yesterday's timestamps—also handling `23:59:59.999` cleanly without `BETWEEN` boundary bugs."
            },
            tradeoffs:
              "• **Advantage:** Rewriting predicates to be SARGable gives 100x–1000x speedups without adding any new indexes or hardware.\n• **Limitation:** True substring search (`LIKE '%term%'`) cannot use a standard B-Tree; you must add a GIN trigram index (`pg_trgm`) or offload to Elasticsearch/OpenSearch.\n• **Pitfall:** Passing an integer parameter to a `VARCHAR` column forces an implicit `CAST(col AS INT)` on every row, disabling the index silently.",
            importantTakeaways: [
              "Keep indexed columns bare on one side of the operator (`col >= const`), never wrapped in `DATE()`, `LOWER()`, or math.",
              "Use half-open intervals (`>= start AND < next_day`) for date ranges.",
              "If you genuinely need `LOWER(email)`, create an expression index on `(LOWER(email))` or use `CITEXT`."
            ],
            followUpQuestions: [
              {
                question: "How do you index case-insensitive email lookups like WHERE LOWER(email) = 'alice@co.com' cleanly?",
                answer: "Create an Expression (Functional) Index: `CREATE INDEX idx_users_lower_email ON users (LOWER(email))` in PostgreSQL, or index a stored generated column in MySQL. The query's `LOWER(email)` then matches the pre-computed index keys directly."
              },
              {
                question: "Why does comparing a VARCHAR column to a numeric literal (WHERE phone = 1234567890) kill index performance?",
                answer: "Because SQL implicitly casts the `VARCHAR` column to a number on every row (`CAST(phone AS BIGINT) = 1234567890`) to compare them—making the predicate non-sargable and forcing a full table scan. Always pass a matching `'1234567890'` string."
              }
            ],
            usedInProduction:
              "Engineering teams enforce SQL migration and ORM query reviews to catch `DATE(col)` and `COALESCE(col, ...)` predicates before slow sequential scans hit high-traffic tables.",
            relatedTopics: ["Index Seek vs Index Scan", "Clustered vs Non-Clustered Indexes", "EXPLAIN ANALYZE"]
          }
        },
        {
          id: "sql-covering-index-include",
          question: "What is the difference between a Composite Index and an Index with an INCLUDE clause (Covering Index)?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "A Composite Index `(A, B)` stores both columns in every B-Tree branch level so you can filter and sort on both. An `INCLUDE` index `(A) INCLUDE (B)` stores `B` only in the leaf pages as extra payload—keeping the tree smaller while still enabling Index-Only Scans.",
            mentalModel:
              "Think of library books sorted strictly by Author (`(A)`). A Composite Index sorts by Author *and* Title (`(A, B)`). An `INCLUDE` index sorts only by Author, but prints the book's price and summary right on the spine so you can read them without pulling the book off the shelf.",
            whatItIs:
              "A Covering Index contains every column a query needs (`SELECT`, `WHERE`, `ORDER BY`), allowing the database to answer the query straight from the index without touching the main table.\n\n**How `INCLUDE` Improves on Plain Composite Indexes:**\n1. **Smaller Navigation Tree:** Columns listed in `INCLUDE (...)` are omitted from upper B-Tree branch pages, so more keys fit per 8 KB page and tree depth stays shallow.\n2. **No Key-Size or Type Friction:** `INCLUDE` columns aren't sorted or searched, so you can safely include wider strings or `JSONB` payloads.\n3. **Index-Only Scan Payoff (`Orders` Example):**\n   • Query: `SELECT order_date, total_amount, status FROM orders WHERE customer_id = 94812`\n   • Plain index `(customer_id)`: Finds matching pointers in the index, then jumps randomly to the main table heap for every order (**Bookmark / Key Lookup**).\n   • `CREATE INDEX ... ON orders (customer_id) INCLUDE (order_date, total_amount, status)`: Reads everything straight from the index leaf pages—zero heap page reads.",
            whyItExists:
              "Random heap lookups (Bookmark Lookups) dominate query latency when one customer has hundreds of matching rows. `INCLUDE` unlocks fast Index-Only Scans without bloating the search structure of the B-Tree or tempting developers to index non-searchable columns.",
            internalWorking:
              "1. **Leaf-Only Payload:** Upper B-Tree pages store `(customer_id, child_page_ptr)` only; leaf pages store `(customer_id, order_date, total_amount, status, heap_tid)`.\n2. **PostgreSQL Visibility Map Check:** Because PostgreSQL stores MVCC transaction visibility (`xmin`/`xmax`) in heap rows rather than B-Tree leaves, an `Index Only Scan` checks the table's **Visibility Map**. If a page is marked `all-visible` (maintained by `VACUUM`), Postgres skips the heap completely; otherwise it falls back to a heap fetch (`Heap Fetches > 0` in `EXPLAIN ANALYZE`).",
            comparisonTable: {
              title: "Head-to-Head Comparison: Composite Index vs Index with INCLUDE",
              headers: ["Feature / Dimension", "Composite Index `(A, B)`", "Index on `(A) INCLUDE (B)`"],
              rows: [
                ["Column B in Intermediate B-Tree Nodes?", "YES: B is stored at every tree level for branching", "NO: Stored ONLY in leaf pages as unindexed payload"],
                ["Can Column B be used in WHERE / JOIN / ORDER BY seeks?", "YES: Can be used in filter predicates and sort operations", "NO: Cannot be used to seek or sort (it is pure payload)"],
                ["Data Type Constraints", "Subject to B-Tree index key size limits (e.g., 2704 bytes in Postgres)", "Can include large data types (VARCHAR(MAX), JSONB, TEXT)"],
                ["Index Size & Tree Depth", "Larger tree footprint; fewer keys per 8KB page; taller tree", "Smaller navigation nodes; higher fan-out; shallower tree"],
                ["Write (DML) Overhead", "Must re-balance B-Tree if B changes", "Lighter: only leaf page updated if B changes"],
                ["Primary Purpose", "Multi-column search filtering and sorting", "Achieving Index-Only Scans for read-heavy projection queries"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. Creating a Covering Index with INCLUDE in PostgreSQL:\nCREATE INDEX idx_orders_customer_covering \nON orders (customer_id) \nINCLUDE (order_date, total_amount, status);\n\n-- ========================================================\n-- 2. Achieving an Index-Only Scan:\n-- All columns (customer_id, order_date, total_amount, status)\n-- are present in the index leaf pages. Table heap pages are NEVER read!\n-- ========================================================\nEXPLAIN ANALYZE\nSELECT order_date, total_amount, status\nFROM orders\nWHERE customer_id = 94812;\n-- Output: \"Index Only Scan using idx_orders_customer_covering on orders\"",
              explanation:
                "Every column referenced in `SELECT` and `WHERE` sits inside `idx_orders_customer_covering`, turning random table lookups into a single `Index Only Scan`."
            },
            tradeoffs:
              "• **Advantage:** Cuts read I/O by 80–90% on hot projection queries while keeping B-Tree branch nodes slim.\n• **Limitation:** `INCLUDE` columns cannot be used in `WHERE` seeks or `ORDER BY` sorting—use a regular composite key for filter/sort columns.\n• **Write & Vacuum Cost:** Updating an `INCLUDE` column (`status`) still updates the index leaf (disabling Postgres HOT updates), and `AUTOVACUUM` must keep the Visibility Map clean for `Heap Fetches: 0`.",
            importantTakeaways: [
              "Put `WHERE` / `ORDER BY` columns in the key `(A)` and `SELECT`-only columns in `INCLUDE (B, C)`.",
              "Index-Only Scans skip table heap pages completely—watching `Heap Fetches: 0` in PostgreSQL `EXPLAIN ANALYZE` confirms it worked.",
              "Don't abuse `INCLUDE` with rarely queried wide text columns, or write amplification will outweigh read gains."
            ],
            followUpQuestions: [
              {
                question: "What is a Bookmark Lookup (or Key Lookup)?",
                answer: "When a secondary index finds matching row IDs for `WHERE`, but `SELECT` asks for columns missing from that index, the engine must jump back to the base table (heap or clustered PK tree) for every matched row. Those extra random reads are Bookmark/Key Lookups."
              },
              {
                question: "What does PostgreSQL's Visibility Map have to do with Index-Only Scans?",
                answer: "PostgreSQL B-Trees don't store MVCC visibility metadata (`xmin`/`xmax`). Instead, `Index Only Scan` checks the table's Visibility Map: pages marked `all-visible` skip heap reads completely, while recently modified pages not yet vacuumed still force a heap check."
              }
            ],
            usedInProduction:
              "High-throughput user summary and feed endpoints use `(user_id) INCLUDE (display_name, avatar_url, tier)` covering indexes to serve tens of thousands of reads per second with zero table heap I/O.",
            relatedTopics: ["Index Seek vs Index Scan", "Leftmost Prefix Rule", "MVCC Internals"]
          }
        },
        {
          id: "sql-btree-hash-gin-gist",
          question: "What is the difference between B-Tree, Hash, GIN, and GiST indexes in PostgreSQL?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "B-Tree is the default for equality and range queries (`=`, `<`, `>`). Hash handles `=` only, GIN indexes multi-value fields like `JSONB`, arrays, and full-text search, and GiST accelerates spatial coordinates, overlapping ranges, and nearest-neighbor queries.",
            mentalModel:
              "B-Tree is a sorted phonebook. Hash is a locker room where each key maps straight to a locker number. GIN is the back-of-the-book keyword index listing every page where a word appears, and GiST is a map grid of nested bounding boxes.",
            whatItIs:
              "PostgreSQL supports multiple index engines because a single sorted tree cannot efficiently query JSON keys, arrays, polygons, or billion-row time logs.\n\n**Choosing the Right Index by Workload:**\n1. **B-Tree (Default):** Balanced multi-way tree for numbers, dates, strings, and composite keys supporting `=`, `<`, `<=`, `>`, `>=`, `BETWEEN`, and prefix `LIKE 'abc%'`.\n2. **Hash:** Optimized strictly for `=` equality on long keys (like URLs or UUIDs). Cannot handle `<`, `>`, or `ORDER BY`.\n3. **GIN (Generalized Inverted Index):** Splits composite values (`JSONB`, `int[]`, `tsvector`) into individual keys and maps each key to a posting list of matching row IDs.\n4. **GiST (Generalized Search Tree):** Hierarchical bounding tree for PostGIS geometry, calendar/numeric range overlaps (`&&`), and k-nearest-neighbor distance (`<->`).\n5. **BRIN (Block Range Index):** Stores just the `(min, max)` value per chunk of 128 disk pages—tiny (kilobytes vs gigabytes) on naturally ordered append-only log tables.",
            whyItExists:
              "Modern applications store JSON documents, tag arrays, and geospatial coordinates inside relational tables. Standard B-Trees can only sort whole scalar values, so queries like \"Does this JSON contain `action: LOGIN_FAILED`?\" or \"Which delivery zones overlap this point?\" need specialized index structures.",
            internalWorking:
              "1. **GIN Posting Lists & `fastupdate`:** Inserting one JSONB row with 20 keys must update 20 posting lists. To avoid slowing down writes, Postgres batches new GIN entries into a temporary pending list (`fastupdate = on`) and merges them later.\n2. **BRIN Pruning:** For `WHERE created_at = '2026-12-01'`, BRIN checks each block range's `(min, max)` and skips 99% of disk blocks whose bounds exclude that date—at 1% of a B-Tree's storage footprint.",
            comparisonTable: {
              title: "Head-to-Head Comparison: PostgreSQL Index Types",
              headers: ["Index Type", "Supported Operators", "Internal Architecture", "Update Overhead", "Best Suited For"],
              rows: [
                ["B-Tree (Default)", "`=, <, <=, >, >=, BETWEEN, LIKE 'abc%'`", "Self-balancing multi-way search tree (B+ Tree)", "Low to Moderate", "Numbers, timestamps, standard text, foreign keys, PKs"],
                ["Hash", "`=` only (strictly equality)", "In-memory hash table on disk with bucket chaining", "Very Low (faster INSERT than B-Tree)", "Large UUIDs or long strings compared strictly with equality"],
                ["GIN (Inverted)", "`@> (contains), ? (exists), @@ (full-text match)`", "Inverted index mapping individual items to posting lists", "High (every inserted element updates multiple posting lists)", "JSONB documents, integer arrays (`int[]`), full-text search (`tsvector`)"],
                ["GiST (Search Tree)", "`&& (overlap), << (strictly left of), <-> (k-NN distance)`", "Balanced tree of hierarchical bounding predicates", "Moderate", "PostGIS spatial data, geometric polygons, IP CIDR ranges, nearest-neighbor"],
                ["BRIN (Block Range)", "`=, <, <=, >, >=`", "Stores min/max values for physical chunks of pages (e.g. 128 pages)", "Ultra Low (tiny index size: 1% of B-Tree)", "Massive append-only time-series data naturally sorted on disk"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- 1. JSONB indexing with GIN:\nCREATE TABLE audit_events (\n    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    event_payload JSONB NOT NULL\n);\n-- Index all JSON keys and values:\nCREATE INDEX idx_audit_payload_gin ON audit_events USING GIN (event_payload);\n\n-- Extremely fast seek inside JSON documents:\nSELECT * FROM audit_events \nWHERE event_payload @> '{\"action\": \"LOGIN_FAILED\", \"source\": \"API\"}';\n\n-- 2. BRIN Index for 1-Billion Row Time-Series Table:\nCREATE INDEX idx_logs_created_brin ON system_logs USING BRIN (created_at);",
              explanation:
                "The GIN index lets `@>` search inside nested `JSONB` payloads instantaneously, while `BRIN` indexes `created_at` on append-only `system_logs` using a fraction of the RAM of a B-Tree."
            },
            tradeoffs:
              "• **B-Tree:** Best general-purpose default; supports sorting and ranges, but grows large on billion-row logs.\n• **GIN:** Unbeatable for `JSONB` containment (`@>`) and full-text search, yet slow on heavy updates unless tuned (`fastupdate`, or `jsonb_path_ops` for smaller indexes).\n• **BRIN:** Tiny memory footprint on append-only timestamps, but useless if rows are randomly updated or scattered out of physical order.",
            importantTakeaways: [
              "Start with **B-Tree** for scalar lookups/sorts; use **GIN** for `JSONB`, arrays, and full-text; use **GiST** for spatial/range overlaps.",
              "Use **BRIN** on multi-hundred-million-row append-only time-series tables to save 99% of index RAM and disk.",
              "Remember that GIN index writes are heavier than B-Tree writes because one row updates many posting lists."
            ],
            followUpQuestions: [
              {
                question: "When should you prefer BRIN over B-Tree in PostgreSQL?",
                answer: "Choose `BRIN` when a table has hundreds of millions of rows inserted in physical order (such as append-only event logs or sensor telemetry). A BRIN index over a 100 GB table can shrink to a few megabytes while still pruning irrelevant time ranges."
              },
              {
                question: "How do you shrink a large GIN index on a JSONB column when you only query with @>?",
                answer: "Create the index with the `jsonb_path_ops` operator class (`USING GIN (payload jsonb_path_ops)`). It hashes full key-value paths into smaller entries—making the index 2x–3x smaller and faster for `@>`, at the cost of not supporting key-existence operators like `?`."
              }
            ],
            usedInProduction:
              "SaaS audit platforms index `JSONB` metadata with `GIN`, ride-sharing backends use `GiST` with PostGIS for driver radius matching, and observability pipelines pair `BRIN` with partitioned log tables.",
            relatedTopics: ["Covering Indexes", "SARGable Queries", "Database Internals"]
          }
        },
        {
          id: "sql-explain-analyze-interpretation",
          question: "What is the difference between EXPLAIN and EXPLAIN ANALYZE, and how do you read execution plans?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "`EXPLAIN` prints the planner's *estimated* query plan without running the query. `EXPLAIN ANALYZE` actually executes the query and reports real wall-clock timings, actual row counts, loops, and (with `BUFFERS`) RAM vs disk reads.",
            mentalModel:
              "`EXPLAIN` is a GPS estimating a 20-minute drive from historical traffic data. `EXPLAIN ANALYZE` is driving the route with a stopwatch and discovering it actually took 45 minutes because of an unexpected bottleneck.",
            whatItIs:
              "Execution plans expose how the database scans tables, joins datasets, and sorts results so you can fix slow queries with evidence instead of guessing.\n\n**How to Read a Plan Step-by-Step:**\n1. **Read innermost / indented nodes first:** Child nodes feed rows upward into parent join or aggregate nodes.\n2. **Compare `rows=` (estimated) vs `actual rows=`:** A huge gap (say `rows=12` estimated vs `actual rows=840000`) warns that table statistics are stale (`run ANALYZE`) and caused a bad join choice.\n3. **Watch `Rows Removed by Filter`:** High numbers mean the engine read huge chunks of data only to throw most of it away—usually signaling a missing or non-sargable index.\n4. **Add `BUFFERS` (`EXPLAIN (ANALYZE, BUFFERS)`):** Shows `shared hit` (served from RAM) vs `shared read` (slower disk I/O), plus `temp read/written` (sort or hash spills to disk).\n5. **Multiply by `loops=`:** In a Nested Loop, `actual time=0.5..1.0 loops=10000` means 10 seconds total, not 1 ms!",
            whyItExists:
              "Without `EXPLAIN (ANALYZE, BUFFERS)`, adding indexes is guesswork. Inspecting actual rows, loops, and buffer reads pinpoints whether slowness comes from missing indexes, stale statistics, nested-loop amplification, or disk spills.",
            internalWorking:
              "1. **Cost Model (`cost=startup..total`):** Arbitrary planner units combining CPU and page I/O estimates from `pg_statistic` histograms.\n2. **Real Instrumentation:** `ANALYZE` wraps every plan node in timers and row counters during live execution—and `BUFFERS` hooks into the shared buffer pool manager to count RAM hits vs OS/disk block reads.",
            comparisonTable: {
              title: "Head-to-Head Comparison: EXPLAIN vs EXPLAIN ANALYZE",
              headers: ["Feature / Dimension", "EXPLAIN", "EXPLAIN ANALYZE", "EXPLAIN (ANALYZE, BUFFERS)"],
              rows: [
                ["Executes Query?", "NO: Pure mathematical planning model", "YES: Query is executed for real!", "YES: Query is executed for real"],
                ["Safe for Write Queries (INSERT/UPDATE/DELETE)?", "100% Safe (doesn't modify data)", "DANGEROUS: Will actually modify/delete data! Wrap in a ROLLBACK transaction", "Dangerous unless wrapped in ROLLBACK"],
                ["Execution Time Metric", "Hypothetical cost units (`cost=0.00..45.12`)", "Real millisecond elapsed time (`actual time=0.034..1.214 rows=50`)", "Real millisecond elapsed time"],
                ["Buffer Cache Tracking", "No", "No", "YES: reports shared hit/read blocks (RAM vs Disk I/O)"],
                ["Detects Stale Statistics?", "No (only shows what optimizer guessed)", "YES: Huge gap between estimated rows and actual rows flags stale stats", "Yes"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Running EXPLAIN ANALYZE with Buffers in PostgreSQL:\nEXPLAIN (ANALYZE, BUFFERS, VERBOSE)\nSELECT c.name, COUNT(o.order_id) AS total_orders\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nWHERE c.created_at >= '2024-01-01'\nGROUP BY c.id, c.name;\n\n-- How to Safely Test a DELETE query with EXPLAIN ANALYZE:\nBEGIN;\nEXPLAIN ANALYZE \nDELETE FROM inactive_users WHERE last_login < '2020-01-01';\nROLLBACK; -- Critical: Rolls back all deleted rows!",
              explanation:
                "`EXPLAIN (ANALYZE, BUFFERS)` gives true timings plus RAM/disk page counts. Wrapping write statements in `BEGIN; ... ROLLBACK;` lets you inspect real execution stats without committing changes."
            },
            tradeoffs:
              "• **Advantage:** Gives exact per-operator timings, row misestimates, and memory/disk buffer metrics.\n• **Pitfall:** `EXPLAIN ANALYZE` *runs* the statement—running it on `DELETE` or `UPDATE` without `BEGIN; ... ROLLBACK;` modifies production data!\n• **Overhead Note:** Per-node timer syscalls add slight overhead on plans with millions of tiny loops (`TIMING OFF` reduces instrumentation skew when needed).",
            importantTakeaways: [
              "Always run `EXPLAIN (ANALYZE, BUFFERS)` on `SELECT` queries—it shows real timings, row gaps, and RAM vs disk I/O.",
              "Wrap `EXPLAIN ANALYZE` on `INSERT`/`UPDATE`/`DELETE` inside `BEGIN; ... ROLLBACK;` so changes never stick.",
              "Look for big gaps between estimated `rows` and `actual rows`, high `Rows Removed by Filter`, and `temp written` disk spills."
            ],
            followUpQuestions: [
              {
                question: "What does Buffers: shared hit=421 read=12 mean in EXPLAIN ANALYZE?",
                answer: "`shared hit=421` means 421 database pages (8 KB each in Postgres) were found directly in RAM buffer cache. `read=12` means 12 pages were missing from RAM and had to be read from disk/OS cache."
              },
              {
                question: "Why should you wrap EXPLAIN ANALYZE DELETE / UPDATE inside BEGIN; ... ROLLBACK;?",
                answer: "Because `EXPLAIN ANALYZE` genuinely executes the statement to measure real performance. Without `ROLLBACK`, those rows are permanently updated or deleted."
              }
            ],
            usedInProduction:
              "Site reliability and backend teams enable PostgreSQL `auto_explain` in production to automatically capture `EXPLAIN (ANALYZE, BUFFERS)` plans for any query exceeding 500 ms.",
            relatedTopics: ["Physical Join Algorithms", "Index Seek vs Index Scan", "SARGable Queries"]
          }
        },
        {
          id: "sql-partitioning-vs-sharding",
          question: "What is the difference between Database Partitioning (Range, List, Hash) and Database Sharding?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-10-16",
          answer: {
            quickAnswer:
              "Partitioning splits one large logical table into smaller physical sub-tables on the *same* database server. Sharding distributes data across *multiple independent* database servers so writes, storage, and CPU scale horizontally beyond one machine.",
            mentalModel:
              "Partitioning is dividing one giant filing cabinet into 12 monthly folders in the same office. Sharding is opening 12 branch offices in different cities so each branch handles its own subset of customers.",
            whatItIs:
              "Both techniques break up massive tables, but they solve different scaling limits and carry very different operational costs.\n\n**How Each Works:**\n1. **Table Partitioning (Single Server):** Using `PARTITION BY RANGE (log_time)` (or `LIST` / `HASH`), PostgreSQL stores `measurements_2026_11` and `measurements_2026_12` as separate physical B-Trees under one logical table.\n   • **Partition Pruning:** A query with `WHERE log_time >= '2026-12-01'` opens only the December partition and skips older months.\n   • **Instant Archival:** Dropping a 90-day-old partition (`DROP TABLE measurements_2026_08`) frees hundreds of gigabytes in milliseconds with zero `VACUUM` bloat.\n2. **Database Sharding (Multi-Server):** Routes rows across separate database nodes (`shard = hash(user_id) % 16`) via an application router or middleware like Citus/Vitess when a single primary server hits CPU, RAM, or write-IOPS limits.",
            whyItExists:
              "Once a single B-Tree exceeds available RAM, index lookups trigger slow disk page swaps and mass `DELETE`s clog `VACUUM` and WAL logs. Partitioning keeps hot active partitions in RAM on one server, while sharding removes single-machine hardware ceilings.",
            internalWorking:
              "1. **Static & Runtime Partition Pruning:** During query planning (and execution for parameterized queries), the planner compares `WHERE` constants against each child partition's bounds and excludes non-matching partitions from the plan.\n2. **Shard Routing & Scatter-Gather:** Sharded clusters route queries containing the shard key (`user_id = 42`) to one node; queries missing the shard key must fan out across all shards (`scatter-gather`) and merge results.",
            comparisonTable: {
              title: "Head-to-Head Comparison: Table Partitioning vs Database Sharding",
              headers: ["Feature / Dimension", "Table Partitioning (Vertical / Declarative)", "Database Sharding (Horizontal Partitioning)"],
              rows: [
                ["Hardware Topology", "Single database server (or primary-replica cluster)", "Multiple independent database servers (Shared-Nothing Architecture)"],
                ["Management Layer", "Managed natively by RDBMS query optimizer", "Managed by application routing layer or proxy (Vitess, Citus)"],
                ["Partition Pruning", "Automatic: queries with partition key skip untouched partitions", "Router sends query only to specific target shard node"],
                ["Cross-Partition Transactions / Joins", "Full ACID support; standard JOINs across partitions", "Complex distributed 2-Phase Commit (2PC) or forbidden"],
                ["Operational Complexity", "Low: standard DDL (`PARTITION BY RANGE (date)`)", "Very high: shard re-balancing, failover, node synchronization"],
                ["Primary Limit Overcome", "B-Tree index depth, vacuum overhead, page eviction", "Total server disk capacity, write IOPS, network bandwidth"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: "-- Declarative Range Partitioning in PostgreSQL:\nCREATE TABLE measurement_logs (\n    sensor_id INT NOT NULL,\n    log_time TIMESTAMP NOT NULL,\n    temperature NUMERIC(5, 2)\n) PARTITION BY RANGE (log_time);\n\n-- Create individual monthly partitions:\nCREATE TABLE measurements_2024_01 PARTITION OF measurement_logs\n    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');\n\nCREATE TABLE measurements_2024_02 PARTITION OF measurement_logs\n    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');\n\n-- Partition Pruning in Action:\nEXPLAIN SELECT * FROM measurement_logs \nWHERE log_time >= '2024-01-10' AND log_time < '2024-01-15';\n-- Plan strictly inspects measurements_2024_01 and completely ignores all other months!",
              explanation:
                "Queries with a `log_time` filter automatically prune away irrelevant monthly partitions. In PostgreSQL, every `PRIMARY KEY` or `UNIQUE` constraint on a partitioned table must include the partition key (`log_time`)."
            },
            tradeoffs:
              "• **Partitioning:** Native ACID joins and simple DDL, but still bounded by one primary server's write capacity—and queries missing the partition key scan every partition.\n• **Sharding:** Scales writes and storage nearly infinitely, yet breaks cross-shard joins, complicates distributed transactions, and makes schema migrations and shard rebalancing hard.\n• **Pitfall:** Creating 10,000+ tiny partitions slows PostgreSQL query planning noticeably; size partitions cleanly (e.g., monthly or weekly).",
            importantTakeaways: [
              "**Partition** first when hot B-Trees exceed RAM or you need instant `DROP` retention; **Shard** only when one server's CPU/write IOPS max out.",
              "Always include the partition key (or shard key) in `WHERE` filters so the engine prunes instead of scanning all partitions/shards.",
              "Hash-shard by `user_id` or `tenant_id` for even write distribution; never range-shard writes by timestamp across servers."
            ],
            followUpQuestions: [
              {
                question: "What is Partition Pruning?",
                answer: "Partition pruning is an optimizer step that inspects `WHERE` filters against child partition ranges and skips opening any partition that cannot possibly contain matching rows."
              },
              {
                question: "Why does choosing a monotonic timestamp as a global Shard Key hurt write scalability compared to Partitioning?",
                answer: "If you range-shard across servers by current timestamp, 100% of live `INSERT`s hit the single newest shard server (creating a hot-shard bottleneck while other servers sit idle). Hash-sharding by `tenant_id` or `user_id` spreads writes evenly across all nodes."
              }
            ],
            usedInProduction:
              "High-scale SaaS platforms partition PostgreSQL event logs by month with `pg_partman`, while companies like Slack and Uber shard transactional databases by `workspace_id` or `user_id` using Vitess or Citus.",
            relatedTopics: ["B-Tree Indexes", "EXPLAIN ANALYZE", "System Design"]
          }
        }
      ]
    }
  ]
};
