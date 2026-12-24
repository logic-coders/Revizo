import type { ConceptDeepLink } from "./hld-concept-links";

export interface LldHolisticEnrichment {
  deepTradeoffsAndFailures: string;
  deepConceptLinks: ConceptDeepLink[];
}

const C = {
  state: { label: "State Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-state/lld-behav-3/" },
  strategy: { label: "Strategy Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-strategy/lld-behav-1/" },
  observer: { label: "Observer Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-observer/lld-behav-2/" },
  command: { label: "Command Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-command/lld-behav-4/" },
  factory: { label: "Factory Method", repo: "LLD Theory", href: "/subjects/system-design/pattern-factory-method/lld-create-2/" },
  singleton: { label: "Singleton Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-singleton/lld-create-1/" },
  builder: { label: "Builder Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-builder/lld-create-3/" },
  flyweight: { label: "Flyweight Pattern", repo: "LLD Theory", href: "/subjects/system-design/pattern-flyweight/lld-struct-6/" },
  eviction: { label: "Cache Eviction (LRU/LFU)", repo: "SD Theory", href: "/subjects/system-design/cache-eviction-policies/hld-cache-2/" },
  locking: { label: "Optimistic vs Pessimistic Locking", repo: "SD Theory", href: "/subjects/system-design/concurrent-locking/hld-deep-locking/" },
  doubleEntry: { label: "Double-Entry Ledger", repo: "SD Theory", href: "/subjects/system-design/double-entry-ledger/hld-deep-double-entry/" },
  idempotency: { label: "Idempotency Keys", repo: "SD Theory", href: "/subjects/system-design/idempotent-apis/hld-queue-4/" },
  advIndexes: { label: "Partial & GiST Indexes", repo: "SD Theory", href: "/subjects/system-design/advanced-indexes-locking/hld-deep-advanced-sql-indexes/" },
  indexing: { label: "Composite Index Rules", repo: "SD Theory", href: "/subjects/system-design/database-indexing/hld-atomic-indexing/" },
  cdn: { label: "Push vs Pull CDN", repo: "SD Theory", href: "/subjects/system-design/cdn-push-vs-pull/hld-cache-5/" },
  websockets: { label: "WebSockets vs SSE", repo: "SD Theory", href: "/subjects/system-design/websockets-sse-long-polling/hld-atomic-websockets-sse/" },
  backpressure: { label: "Load Shedding & Backpressure", repo: "SD Theory", href: "/subjects/system-design/load-shedding-backpressure/dist-resil-2/" },
  chm: { label: "ConcurrentHashMap Internals", repo: "Java", href: "/subjects/java/concurrent-collections/java-17-c-coll-2/" },
  blockingQ: { label: "BlockingQueue Producer-Consumer", repo: "Java", href: "/subjects/java/concurrent-collections/java-17-c-coll-4/" },
  reentrant: { label: "synchronized vs ReentrantLock", repo: "Java", href: "/subjects/java/concurrency-fundamentals/java-conc-sync-1/" },
  deadlocks: { label: "Preventing Deadlocks", repo: "Java", href: "/subjects/java/synchronization-primitives/jc-con-2/" },
  skipLocked: { label: "SELECT FOR UPDATE SKIP LOCKED", repo: "SQL", href: "/subjects/sql/sql-concurrency-acid/sql-select-skip-locked-queues/" },
  sqlDeadlocks: { label: "SQL Deadlock Prevention", repo: "SQL", href: "/subjects/sql/sql-concurrency-acid/sql-deadlocks-prevention/" },
  sqlLocking: { label: "SQL Locking Internals", repo: "SQL", href: "/subjects/sql/sql-concurrency-acid/sql-optimistic-vs-pessimistic-db/" },
  sqlComposite: { label: "Leftmost Prefix Rule", repo: "SQL", href: "/subjects/sql/sql-indexing/sql-composite-index-leftmost-prefix/" },
  redisHot: { label: "Redis Event Loop", repo: "Redis", href: "/subjects/redis/redis-eventloop-probabilistic/redis-phase2-1/" },
} as const;

/**
 * Holistic enrichment for the 10 pure in-memory / state-machine LLD systems so
 * all 37/37 System Design problems render structured BottlenecksSection cards
 * and clickable cross-repository deep-dive links.
 */
export const lldHolisticEnrichments: Record<string, LldHolisticEnrichment> = {
  "sd-lld-case-2": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — First-Come-First-Served (FCFS) Dispatch:** Sending the nearest idle elevator strictly by arrival order causes massive zig-zagging across a 40-floor tower, tripling average wait time during 9 AM rush. **SCAN / LOOK directional scheduling** batches all stops along the current travel direction before reversing. **Rejected Alternative — Cloud-Hosted Dispatch Controller:** Adds 50–150ms WAN jitter and halts lifts during ISP drops; keep scheduling on **dual active-standby local Edge Controllers** talking CAN/MQTT to motors. **Failure Mode — Edge Controller Crash Mid-Ride:** Standby controller takes over via heartbeat lease while the **hardware PLC always retains final safety brake & door interlock override**. **What Breaks at 10× Load:** Single-car hall-call queues saturate in mega-towers (100+ floors) — partition into **express sky-lobby zones + Destination Dispatch** grouping riders by target floor.",
    deepConceptLinks: [C.strategy, C.state, C.observer, C.locking, C.backpressure, C.reentrant],
  },
  "sd-lld-case-3": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Scanning the Entire N×N Board After Every Move:** Costs `O(N²)` per turn (`O(N³)` for win detection over a full match). Maintaining **`rowCount[]`, `colCount[]`, `diagCount`, and `antiDiagCount` integer counters** checks wins strictly in **`O(1)` time and `O(N)` space**. **Failure Mode — Double-Tap / Out-of-Turn Concurrent Moves:** Without per-match turn locking (`version` / `AtomicInteger`), two quick taps from the same player overwrite a cell or advance turns twice; reject stale turn numbers atomically. **Failure Mode — Disconnected Client Mid-Match:** Persist compact move tuples `(playerId, r, c, turnNo)` so reconnects replay state identically and enforce a forfeit timer. **What Breaks at 10× Load:** One global match map with `synchronized` creates lock contention at 50K moves/s — store matches in **sharded `ConcurrentHashMap` / stateless Redis keyed by `matchId`**.",
    deepConceptLinks: [C.strategy, C.factory, C.chm, C.locking],
  },
  "sd-lld-case-4": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Hardcoded `if/else` Position Jumps Inside `Game`:** Couples board layout, snakes, ladders, and special tiles directly into the turn loop, making custom boards impossible without editing core code. Model board transitions as a **`Map<Integer, Jump>` (or `BoardEntity` Strategy)** checked in `O(1)` after each roll. **Failure Mode — Accidental Infinite Snake-Ladder Cycle:** Bad board configs (`ladder 10→40` + `snake 40→10`) trap games forever! Validate board DAG acyclicity and non-overlapping jump starts on creation before starting a match. **Failure Mode — Predictable Non-Fair Dice Under Multi-Dice Play:** Share a cryptographically-safe or `ThreadLocalRandom` `DiceStrategy` (never a single contended `java.util.Random` CAS seed!). **What Breaks at 10× Load:** Centralizing all active match states in one JVM heap risks OOM — externalize compact match state to Redis with TTL and archive finished boards asynchronously.",
    deepConceptLinks: [C.strategy, C.factory, C.builder, C.chm],
  },
  "sd-lld-case-7": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Synchronous File/Console Write on the Caller Thread:** Every `log.info(...)` waits for disk fsync/mutex, adding tail-latency spikes and letting a stalled disk hang business APIs! Use an **async bounded ring-buffer (`Disruptor` / `ArrayBlockingQueue`)** with a dedicated writer thread. **Rejected Alternative — Eager String Concatenation Before Level Check:** Building expensive JSON strings when `DEBUG` is disabled burns CPU/GC even when nothing is printed — always guard with **`if (level >= minLevel)` or lazy `Supplier<String>`**. **Failure Mode — Log Flood Exhausting JVM Heap (OOM):** Unbounded queues during error storms crash the app! Apply **bounded queue + drop-lowest-severity policy** (drop `INFO/DEBUG`, preserve `ERROR/FATAL`, emit dropped-count metric). **What Breaks at 10× Load:** Single writer lock across 64 CPU threads starves throughput — switch to **lock-free per-thread ring buffers / LMAX Disruptor batch flushing**.",
    deepConceptLinks: [C.singleton, C.observer, C.strategy, C.blockingQ, C.backpressure, C.chm],
  },
  "sd-lld-case-8": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Single Global `synchronized` / `ReentrantLock` Over a 10 GB Cache:** Every `get()` promotes a node inside one Doubly Linked List, serializing all 64 CPU cores behind one lock! Apply **Lock Striping (16–64 independent shards/segments)** routed by key hash for near-linear multi-core scaling. **Rejected Alternative — Pure `O(N)` Linked-List Eviction or Full TTL Sweep:** Freezing reads to scan expired keys kills p99 latency. Combine **`HashMap` + Doubly Linked List (`O(1)` get/put/evict)** with **lazy expiration on `get()` + periodic random sampling**. **Failure Mode — One-Hit Scan Pollution (Backup Job Flushes Hot Keys):** Plain LRU evicts hot working-set entries when a batch scans 1M cold keys! Upgrade hot caches to **W-TinyLFU / segmented LRU** admission control. **What Breaks at 10× Load:** Single-node heap triggers multi-second Stop-the-World GC pauses — move to **off-heap memory / Redis Cluster consistent hashing**.",
    deepConceptLinks: [C.eviction, C.reentrant, C.chm, C.deadlocks, C.redisHot],
  },
  "sd-lld-case-9": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — 40M Mobile Apps Polling Origin DB Every 2 Seconds:** Creates **20M RPS** crushing SQL instantly even though only **1 ball changes every 30 seconds** (`~50` writes/s!). Push scorecard JSON snapshots via **Observer → Kafka → Edge CDN (`max-age=2s` + SSE/WebSocket)** so origin sees ~1 req/s per PoP. **Rejected Alternative — Mutating Live Match Stats In-Place Without Event Log:** Makes correcting an umpire's overturned no-ball or recalculating strike rates error-prone. Persist an **append-only ball-by-ball event log** and rebuild derived scorecard projections deterministically. **Failure Mode — Stale CDN / Out-of-Order Ball Delivery:** Tag every snapshot with monotonic `ballSeq` so clients ignore older payloads arriving late over flaky 4G. **What Breaks at 10× Load:** IPL / World Cup final traffic spikes exhaust single-region WebSocket fan-out — offload **read-only live text to multi-CDN edge PoPs** and shard match pub/sub topics by `matchId`.",
    deepConceptLinks: [C.observer, C.cdn, C.websockets, C.strategy, C.backpressure],
  },
  "sd-lld-case-10": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Giant `if/else` Flags (`hasCard`, `pinEntered`, `dispensing`):** Quickly turns into unmaintainable spaghetti where invalid flows (dispensing cash without PIN) slip through. Model strictly with the **State Design Pattern** (`Idle → HasCard → Authenticated → Dispensing → EjectCard`). **Rejected Alternative — Write-Behind Caching for ATM Balances:** Risks double-withdrawals across two ATMs in the same second! Always commit balance debits **synchronously (`CP`)** against Core Banking with an **idempotent `tx_id`**. **Failure Mode — Power Cut / Mechanical Cash Jam After Debit:** User's account was debited, yet bills never exited the dispenser! Run an **automatic reversal Saga / reconciliation log** triggered by physical optical dispenser sensors. **What Breaks at 10× Load:** Holiday salary-day spikes saturate Bank Switch queues — enforce **per-ATM retry backoff, connection pooling, and local note-inventory locking**.",
    deepConceptLinks: [C.state, C.doubleEntry, C.idempotency, C.sqlLocking, C.sqlDeadlocks],
  },
  "sd-lld-case-11": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Modeling Only `Book` Instead of `Book` vs Physical `BookItem`:** Fails immediately when a library owns 8 physical copies of *DDIA* (3 borrowed, 2 damaged, 3 on rack B4). Separate **catalog metadata (`Book/ISBN`)** from **barcode-tracked copies (`BookItem`)**. **Failure Mode — Concurrent Checkout of the Last Copy / Hold Race:** Two members scanning the final copy at self-checkout simultaneously cause double-loans without **`version` optimistic locking** (or `UNIQUE(book_item_id) WHERE status = 'LOANED'`). **Failure Mode — Lost Fine Consistency When Policies Change:** Freeze loan due-dates and daily late-fine strategy snapshots at checkout time so changing policy never retroactively alters past invoices. **What Breaks at 10× Load:** University semester-start `LIKE '%java%'` searches hammer SQL — offload catalog search to **OpenSearch/inverted index + composite `(isbn, status)` indexes**.",
    deepConceptLinks: [C.strategy, C.factory, C.advIndexes, C.locking, C.sqlComposite, C.indexing],
  },
  "sd-lld-case-12": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Checking `isValidMove()` Without Simulating Self-Check:** Lets players make illegal moves leaving their own King exposed (especially pinned pieces!). Clone/apply move on board, verify **`!isKingInCheck(color)`**, then rollback or commit cleanly. **Rejected Alternative — Mutable Piece Singletons or Missing Undo Snapshots:** Castling rights, en-passant target square, and 50-move counters break silently during undo/redo if only `(from, to)` squares are saved. Use the **Command Pattern** capturing full reversible `MoveMemento` metadata (captured piece, prior flags). **Failure Mode — Desynced Move Clock Latency:** Server must compute elapsed move time **using authoritative server monotonic timestamps (`System.nanoTime()`)**, never trusting client clock payloads! **What Breaks at 10× Load:** Broadcasting every blitz move to 100K tournament spectators overwhelms match nodes — isolate **authoritative game engine** from **read-only spectator WebSocket fan-out**.",
    deepConceptLinks: [C.command, C.strategy, C.state, C.flyweight, C.websockets],
  },
  "sd-lld-case-13": {
    deepTradeoffsAndFailures:
      "**Rejected Alternative — Boolean Status Flags Across Every Method:** Allows impossible transitions (selecting an item while dispensing, inserting coins during refund). Enforce strict valid transitions via the **State Design Pattern** (`Idle → HasMoney → Dispensing → Refunding`). **Rejected Alternative — Greedy Coin Change Only:** Works for canonical coins (`1, 5, 10, 25`) ONLY when supply is unlimited — fails when the machine runs out of quarters (e.g., returning `6` using coins `[4, 3, 1]`, greedy picks `4+1+1` = 3 coins instead of `3+3` = 2!). Use **bounded coin-inventory DP/backtracking** before committing any vend! **Failure Mode — Jammed Spiral After Coins Accepted:** Hardware drop-sensor timeout must auto-trigger **`RefundingState`** and alert telemetry without silently keeping money. **What Breaks at 10× Load:** Commuter-station fleet telemetry floods cloud DB — batch offline vend logs locally and publish idempotently on reconnect.",
    deepConceptLinks: [C.state, C.strategy, C.idempotency, C.skipLocked],
  },
};
