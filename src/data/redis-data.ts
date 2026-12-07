import { Category, Subject, SubjectModule, SubTopic } from "@/types";
import {
  redisInternalsAdditions,
  redisPersistenceHaOpsAdditions,
} from "./redis/phase2-expansions";
import { redisExpandedPart2 } from "./redis/phase2-part2";
import { redisVisualFlows } from "./redis/visual-flows";

const baseRedisCategories: Category[] = [
    {
      id: "data-structures",
      title: "Data Structures",
      icon: "🧱",
      subTopics: [
        {
          id: "strings",
          title: "Strings & Lists",
          questions: [
            {
              id: "redis-str-1",
              question: "How does Redis store Strings (`SDS`) internally and when should you use `SET NX EX` or atomic `INCR`?",
              difficulty: "Easy",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Redis Strings are binary-safe Simple Dynamic Strings (`SDS`) storing explicit length & free capacity up to 512MB, backing atomic single-command operations like `INCR` rate counters and `SET key val NX EX` leases.",
                mentalModel:
                  "Unlike C strings that walk every character until `\0`, an SDS carries its exact length badge right on its cover (`O(1)` length check) and reserves spare growth room to avoid constant reallocations.",
                whatItIs:
                  "Redis Strings support raw UTF-8 text, serialized protobuf/JSON bytes, images, and 64-bit integers identically.\n\n" +
                  "**Core Atomic String Operations:**\n" +
                  "• **Counter Mutation (`INCR`, `DECRBY`):** Parses integer representations directly in RAM—atomic without multi-step client read-modify-write races\n" +
                  "• **Atomic Compare-and-Set (`SET lock:order_9 uuid NX PX 10000`):** Sets key ONLY if absent (`NX`) with millisecond expiration (`PX`) in ONE single-threaded command!\n\n" +
                  "**Worked Example (API Rate Limiter Counter):**\n" +
                  "Suppose user `usr_42` hits `/login` at `12:04:10`: executing `INCR rl:usr_42:1204` returns `1` on first call -> client sets `EXPIRE 120` -> subsequent calls increment atomically cleanly up to threshold `10`.",
                whyItExists:
                  "Separating `GET` + check + `SET` across two network round-trips leaks race conditions cleanly under concurrent API traffic.",
                codeDemo: {
                  language: "bash",
                  code: `# 1. Atomic distributed lease (only 1 caller acquires!)
SET lock:seat:A12 "req_991a" NX PX 30000

# 2. Safe release via Lua checking caller ownership first
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end" 1 lock:seat:A12 "req_991a"`,
                  explanation: "Releasing locks via Lua prevents Worker A (whose lease expired during GC pause) from accidentally deleting Worker B's newer lock."
                },
                tradeoffs:
                  "• **Single String Bloat vs Hashes:** Storing 10 separate serialized profile attributes as giant 50KB strings forces downloading and deserializing all 50KB even to bump 1 timestamp; prefer **Redis Hash** (`HGET / HINCRBY`) for partial field updates!",
                followUpQuestions: [
                  {
                    question: "Why does `SET key val NX EX` beat running `SETNX` followed by `EXPIRE` in two commands?",
                    answer: "If the process crashes right between `SETNX` and `EXPIRE`, that key lives forever with zero TTL—causing a permanent distributed deadlock!"
                  },
                  {
                    question: "What are the 3 internal encodings Redis swaps dynamically for Strings?",
                    answer: "Redis stores tiny integers up to 64 bits cleanly as `int` (`zero extra buffer`), short strings up to 44 bytes inside one contiguous memory block (`embstr`), and longer blobs as `raw` SDS structures."
                  }
                ],
                usedInProduction:
                  "• GitHub, Cloudflare, and Stripe use atomic Redis `INCR` / Lua String keys to track edge rate limits and distributed payment idempotency states cleanly.",
                relatedTopics: ["Sets, Hashes & Sorted Sets", "Caching Patterns & Eviction", "Single-Threaded Event Loop"]
              }
            },
            {
              id: "redis-list-1",
              question: "How do Redis Lists (`LPUSH` / `BRPOP` / `Listpack`) power work queues and timeline feeds?",
              difficulty: "Medium",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Redis Lists are doubly-linked quicklists of compact memory `listpacks` providing `O(1)` head/tail pushes (`LPUSH`/`RPUSH`) and blocking worker consumption (`BLPOP`)—ideal for fast lightweight job queues and capped timeline buffers.",
                mentalModel:
                  "Think of a spring-loaded card tray where workers insert cards at either end instantaneously (`O(1)`) while idle consumers nap silently (`BLPOP`) until a card slides in.",
                whatItIs:
                  "**Key List Mechanics & Operations:**\n" +
                  "• **`LPUSH` + `LTRIM key 0 499`:** Pushes newest notification ID to front and trims list past top 500 cleanly in microseconds (`capped activity feeds!`)\n" +
                  "• **`BRPOP queue:emails 0`:** Blocks worker sockets cleanly inside Redis `epoll` without wasting CPU busy-polling empty loops\n\n" +
                  "**Worked Example (Social Timeline Buffer):**\n" +
                  "When Bob tweets (`post_881`), worker runs `LPUSH timeline:alice post_881` followed by `LTRIM timeline:alice 0 799`, maintaining Alice's newest `800` feed IDs inside ~`6 KB` of RAM!",
                whyItExists:
                  "Gives instant `O(1)` deque semantics over memory arrays without spinning up a full Kafka broker for small ephemeral worker queues.",
                codeDemo: {
                  language: "bash",
                  code: `# Reliable Queue Pattern: atomically move popped job into a processing backup list!
BLMOVE queue:pending queue:processing LEFT RIGHT 5
# Worker acknowledges completion:
LREM queue:processing 1 "job_payload_json"`,
                  explanation: "BLMOVE (replacing deprecated BRPOPLPUSH) guarantees jobs aren't lost in thin air if a worker crashes mid-processing."
                },
                tradeoffs:
                  "• **No Offset / Random Middle Read Efficiency:** Accessing middle element `LINDEX key 50000` walks linearly `O(N)`. Furthermore, Lists lack consumer group multi-replay cursors—use **Redis Streams** (`XREADGROUP`) when reliable fan-out delivery guarantees matter!",
                followUpQuestions: [
                  {
                    question: "When should you switch from a Redis List (`BLPOP`) to Redis Streams (`XADD`/`XREADGROUP`) or Kafka?",
                    answer: "Lists destroy messages the instant a consumer pops them (zero fan-out history). Switch to **Redis Streams** when multiple consumer groups need independent offsets, pending ACKs, and replay recovery."
                  },
                  {
                    question: "Why did Redis replace raw Doubly Linked Lists with Quicklist + Listpack?",
                    answer: "Storing `prev`/`next` pointers (`16+ bytes`) on every tiny 8-byte item wastes 2x–3x RAM! Packing contiguous entries cleanly into compact Listpack nodes slashed pointer overhead drastically."
                  }
                ],
                usedInProduction:
                  "• Sidekiq (Ruby), Celery (Python), and BullMQ (Node.js) use Redis Lists paired with Lua scripts cleanly to orchestrate billions of background webhook/email jobs.",
                relatedTopics: ["Pub/Sub & Streams", "Caching Patterns & Eviction", "Sets, Hashes & Sorted Sets"]
              }
            }
          ]
        },
        {
          id: "sets-hashes",
          title: "Sets, Hashes & Sorted Sets",
          questions: [
            {
              id: "redis-hash-zset-1",
              question: "How does a Redis Sorted Set (`ZSET`) achieve `O(log N)` ranking via Hash Table + Skip List, and when do Hashes win?",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "A Redis `ZSET` pairs a **Hash Table** (for `O(1)` member score lookup) alongside a probabilistic **Skip List** (for `O(log N)` sorted range queries), powering real-time leaderboards, priority queues, and sliding-window rate limiters; Hashes group object fields cleanly saving RAM.",
                mentalModel:
                  "A Skip List is a multi-story express subway: express tracks leap cleanly over 100 players at once while local rails step precisely into exact leaderboard ranks without complex balanced Red-Black Tree rotations.",
                whatItIs:
                  "**Why Two Structures Back Every `ZSET`:**\n" +
                  "• **Hash Dictionary (`dict`):** Maps `member -> score` in **`O(1)`** (`ZSCORE`)\n" +
                  "• **Skip List (`zskiplist`):** Keeps `(score, member)` ordered cleanly across probabilistic log-layers supporting `ZRANGEBYSCORE`, `ZREVRANK`, and sliding-window trimming in **`O(log N + M)`**\n\n" +
                  "**Worked Example (Sliding Window Log Rate Limiter):**\n" +
                  "Store each incoming request timestamp `now_ms` inside `ZSET rl:user_77`. Every new API hit removes expired timestamps `ZREMRANGEBYSCORE rl:user_77 0 (now_ms - 60000)`, counts active entries `ZCARD`, and adds current timestamp cleanly inside ONE atomic Lua script!",
                whyItExists:
                  "Running `SELECT ... ORDER BY score DESC LIMIT 10` continuously across 10M live gamers melts SQL tables; Redis ZSET maintains exact sorted rank continuously in sub-millisecond memory.",
                comparisonTable: {
                  title: "Redis Set vs Hash vs Sorted Set (ZSET)",
                  headers: ["Type", "Core Lookup", "Memory / Ordering", "Killer Production Use Case"],
                  rows: [
                    ["Set (`SADD`)", "`SISMEMBER` `O(1)`", "Unordered unique members", "Online unique visitors, mutual friend intersection (`SINTER`)"],
                    ["Hash (`HSET`)", "`HGET` `O(1)`", "Flat field-value map (`listpack` if tiny)", "User session objects, partial field counters (`HINCRBY`)"],
                    ["Sorted Set (`ZSET`)", "`ZSCORE` `O(1)` + `ZRANGE` `O(log N)`", "Unique members ordered strictly by `float64` score", "Game leaderboards, delay queues, exact sliding windows"]
                  ]
                },
                codeDemo: {
                  language: "bash",
                  code: `# Live Top-10 Gaming Leaderboard
ZADD match:season4 2850 "player_alice" 3120 "player_bob"
ZINCRBY match:season4 150 "player_alice"   # Atomic score increment -> 3000
ZREVRANGE match:season4 0 9 WITHSCORES     # Top 10 descending cleanly
ZREVRANK match:season4 "player_alice"      # Instant 0-based rank in O(log N)`,
                  explanation: "Wait zero seconds for leaderboard recalculation—scores stay continuously ordered on every update."
                },
                tradeoffs:
                  "• **Memory Footprint Overhead:** Storing TWO structures (`dict` + `skiplist`) consumes noticeably more RAM per member than a plain Set (`~64–80+` bytes metadata overhead per member past Listpack thresholds).",
                followUpQuestions: [
                  {
                    question: "Why did Salvatore Sanfilippo choose a Skip List over a Red-Black Tree for Redis ZSET?",
                    answer: "Skip Lists execute `ZRANGE` sequential linked-list forward scans effortlessly without parent pointer backtracking, stay far simpler to debug/lock-free extend, and hit identical `O(log N)` balanced bounds probabilistically."
                  },
                  {
                    question: "How does Redis `HyperLogLog` count 100M unique visitors using strictly 12 KB of RAM?",
                    answer: "HyperLogLog hashes user IDs and tracks max leading zero bit runs across buckets—estimating distinct cardinality within ~`0.81%` standard error using a fixed **`12 KB`** structure instead of gigabytes of Sets!"
                  }
                ],
                usedInProduction:
                  "• Gaming leaderboards (Twitch/Roblox), delayed task schedulers (`score = execute_at_unix_ts`), and Redis Geospatial `GEOADD` (internally stores 52-bit Geohashes straight inside ZSETs!).",
                relatedTopics: ["Strings & Lists", "Caching Patterns & Eviction", "Clustering & Replication"]
              }
            },
            {
              id: "redis-hash-bigkey-1",
              question: "What is a Redis Big Key (`HGETALL` / `KEYS *` trap) and how does Redis avoid blocking its single-threaded Event Loop?",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Because Redis executes commands on one main `epoll` event-loop thread, running slow `O(N)` commands (`KEYS *`, `HGETALL` on a 500k-field Hash, or synchronous `DEL` of a 5M-item Set) stalls every concurrent microservice—prevent via `SCAN`, key sharding, and async `UNLINK`.",
                mentalModel:
                  "Imagine one ultra-fast toll booth clearing 100,000 sports cars per second (`< 1ms` each); suddenly pulling an 18-wheeler across the single booth (`KEYS *` or `50MB HGETALL`) gridlocks every car behind it completely!",
                whatItIs:
                  "**Classic Single-Thread Stalls & Fixes:**\n\n" +
                  "• **`KEYS *` Ban:** Scans the ENTIRE keyspace hash table (`O(N)`) blocking all reads/writes -> Use cursor-based **`SCAN 0 MATCH user:* COUNT 100`** incrementally!\n" +
                  "• **Huge Aggregate `DEL` Stall:** Calling `DEL giant_set` frees millions of memory pointers synchronously on the main thread -> Use **`UNLINK giant_set`**, which removes only the key reference in `O(1)` and frees RAM on a background thread!\n" +
                  "• **Big Key Serialization:** Never stuff `500k` fields into one Hash (`HGETALL` freezes network + main thread); shard across numbered buckets (`hash:{user % 64}`)\n\n" +
                  "**Worked Example:**\n" +
                  "If a company stores `1,000,000` active coupons inside one Hash `coupons:global` and a cron calls `HGETALL`, Redis stalls `400ms+` dropping Kubernetes health checks cleanly -> moving to `HSCAN` or sharded buckets restores `< 1ms` p99.",
                whyItExists:
                  "Redis's single-threaded command loop gives effortless atomicity and lock-free speed—with zero forgiveness for `O(N)` unpaged commands.",
                codeDemo: {
                  language: "bash",
                  code: `# BAD: Freezes Redis single main thread cleanly in production!
KEYS user:session:*
DEL huge_10M_entry_set

# GOOD: Non-blocking incremental scan & async background reclaim!
SCAN 0 MATCH "user:session:*" COUNT 200
UNLINK huge_10M_entry_set`,
                  explanation: "UNLINK unlinks the dict entry immediately in O(1) and defers allocator deallocation cleanly onto lazy-free background threads."
                },
                tradeoffs:
                  "• **Redis 6+ I/O Threads Nuance:** Multi-threaded I/O helps *socket parsing & TLS encryption*, yet **command execution itself still runs strictly single-threaded**—big `O(N)` loops still freeze the cluster!",
                followUpQuestions: [
                  {
                    question: "How do you identify hidden Big Keys safely in a live production Redis without impacting latency?",
                    answer: "Run `redis-cli --bigkeys` (which internally uses safe `SCAN` bursts) against a **Standby Replica** rather than primary—or monitor `MEMORY USAGE key` samples cleanly."
                  },
                  {
                    question: "What causes a Hot Key bottleneck even if the key holds just 100 bytes?",
                    answer: "A celebrity profile key queried `200,000 req/sec` hashes strictly to ONE Redis Cluster slot/node—fix by L1 local Caffeine caching in app pods (`5s` TTL) or salting read copies (`key#0..key#9`)."
                  }
                ],
                usedInProduction:
                  "• Cloud providers (`AWS ElastiCache`, `Redis Enterprise`) disable dangerous `KEYS` / `FLUSHALL` commands natively via ACL rename-command rules in production.",
                relatedTopics: ["Clustering & Replication", "Caching Patterns & Eviction", "Single-Threaded Event Loop"]
              }
            }
          ]
        }
      ]
    },
    {
      id: "architecture",
      title: "Architecture & Patterns",
      icon: "🏗️",
      subTopics: [
        {
          id: "persistence",
          title: "Persistence (RDB / AOF)",
          questions: [
            {
              id: "redis-persist-1",
              question: "Compare Redis Persistence Modes: RDB Snapshots vs AOF (Append-Only File) vs Hybrid AOF (`aof-use-rdb-preamble`).",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "RDB captures compact periodic point-in-time binary forks ideal for fast restarts & S3 backups (risks losing recent minutes on crash), AOF logs every write sequentially (`appendfsync everysec` losing <= 1s), and Modern Redis combines both via Hybrid AOF+RDB preambles.",
                mentalModel:
                  "RDB takes an hourly instant polaroid of the whole store (`fast reload, misses changes since last photo`); AOF writes every receipt line into a ledger notebook (`tiny data loss window, huge book unless compacted`).",
                whatItIs:
                  "**How Copy-on-Write (`fork()`) Protects Live Latency:**\n" +
                  "• When triggering `BGSAVE` or `BGREWRITEAOF`, Redis calls OS **`fork()`** creating a child process sharing read-only memory pages\n" +
                  "• Only pages mutated during saving trigger Linux **Copy-on-Write (CoW)** duplication—letting primary keep serving `< 1ms` reads/writes!\n\n" +
                  "**3 `appendfsync` Durability Policies:**\n" +
                  "1. `always`: `fsync()` every single command (`slowest, zero loss`)\n" +
                  "2. `everysec` (**Production Default**): Flushes async every 1s (`fast, max 1s window loss on sudden power cut`)\n" +
                  "3. `no`: Let OS kernel flush whenever (`risky`)\n\n" +
                  "**Worked Recovery Example:**\n" +
                  "Enabling `aof-use-rdb-preamble yes` writes compacted RDB snapshots cleanly at the top of the AOF file + trailing incremental commands—restarting a `40GB` cluster in `25s` instead of replaying billions of slow AOF text lines!",
                whyItExists:
                  "Pure in-memory caches lose warm data on OS reboots causing catastrophic DB thundering herds—structured persistence protects warm working sets & durable queues cleanly.",
                comparisonTable: {
                  title: "RDB vs AOF vs Hybrid Persistence",
                  headers: ["Mode", "Max Crash Loss", "Restart Speed", "Extra Disk / RAM Overhead"],
                  rows: [
                    ["RDB Snapshot Only", "Minutes (`since last SAVE window`)", "**Fastest (`compact binary`)**", "Copy-on-Write RAM spike during heavy write fork"],
                    ["AOF (`everysec`)", "`<= 1 second`", "Slowest (replays command log)", "Larger file until `BGREWRITEAOF` compacts"],
                    ["Hybrid (`RDB + AOF` Default)", "`<= 1 second`", "**Fast (`binary preamble + tiny tail`)**", "Optimal enterprise durability & speed"]
                  ]
                },
                codeDemo: {
                  language: "bash",
                  code: `# Production Hybrid Persistence settings in redis.conf
save 900 1
appendonly yes
appendfsync everysec
aof-use-rdb-preamble yes   # Compact RDB base + incremental AOF delta tail`,
                  explanation: "Modern Redis 7+ splits multi-part AOF into base RDB + incremental delta + manifest eliminating old rewrite CoW double-memory bugs."
                },
                tradeoffs:
                  "• **Copy-on-Write OOM Trap:** Under heavy write bursts during a `BGSAVE`, OS CoW duplicates mutated pages—ALWAYS keep maxmemory <= 50–65% of physical host RAM so forks never trigger Linux OOM killer!",
                followUpQuestions: [
                  {
                    question: "How does Linux Copy-on-Write (`fork()`) trigger unexpected latency spikes in Redis?",
                    answer: "With Transparent Huge Pages (**THP**) enabled in Linux (`2MB` pages instead of `4KB`), modifying even ONE 10-byte key forces copying an entire `2MB` page—ALWAYS disable THP cleanly (`echo never > transparent_hugepage/enabled`)!"
                  },
                  {
                    question: "If you use Redis strictly as an ephemeral LRU cache backed cleanly by PostgreSQL, should persistence stay enabled?",
                    answer: "Often **No**—disabling RDB & AOF eliminates `fork()` latency pauses and SSD wear completely; simply keep multi-AZ Replicas warm for fast zero-reboot failover."
                  }
                ],
                usedInProduction:
                  "• AWS ElastiCache / Azure Cache / Redis Cloud run Multi-AZ Replicas + periodic RDB S3 snapshots + Hybrid AOF (`everysec`) for stateful sessions & rate counters.",
                relatedTopics: ["Clustering & Replication", "Caching Patterns & Eviction", "Big Keys & Event Loop"]
              }
            },
            {
              id: "redis-persist-2",
              question: "How does Redis Replication (`PSYNC` Partial Resync & `WAIT` Quorum) handle Replica Syncs & Split-Brain Data Loss?",
              difficulty: "Hard",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Redis uses asynchronous leader-follower replication backed by an in-memory **Replication Backlog Ring Buffer** for fast partial `PSYNC` reconnects without costly full RDB transfers, plus optional `WAIT` barriers against silent async loss on failovers.",
                mentalModel:
                  "Instead of shipping an entire 50GB encyclopedia whenever a follower drops Wi-Fi for 10 seconds, Primary reads its rolling clipboard backlog (`repl-backlog-size`) and mails ONLY the missed offsets!",
                whatItIs:
                  "**Replication Lifecycle & Edge Traps:**\n\n" +
                  "• **1. Initial / Full Sync:** Replica connects -> Primary forks `BGSAVE` RDB -> streams RDB + buffered live writes cleanly to Replica\n" +
                  "• **2. Partial Resync (`PSYNC replid offset`):** Short network blips resume cleanly from offset using Primary's cyclic **Replication Backlog** (`default only 1MB—bump to 128MB–1GB in production!`)\n\n" +
                  "**Worked Async Failover Data-Loss Scenario:**\n" +
                  "Client writes `flash_winner_12` -> Primary ACKs `OK` -> Primary crashes 2ms later BEFORE streaming delta to Replica -> Sentinel promotes Replica -> **`flash_winner_12` vanishes permanently!**\n" +
                  "Fix critical paths cleanly using `min-replicas-to-write 1` (refuses writes if isolated Primary loses replicas) + `WAIT numreplicas timeout`.",
                whyItExists:
                  "Default `1MB` replication backlogs wrap around in 2 seconds under heavy writes, triggering repeated full `BGSAVE` storms across the cluster during minor AZ network blips.",
                codeDemo: {
                  language: "bash",
                  code: `# Guard critical flash-sale / lock writes cleanly against isolated split-brain Primary!
min-replicas-to-write 1
min-replicas-max-lag 10
repl-backlog-size 256mb`,
                  explanation: "min-replicas-to-write stops a partitioned old Master from accepting phantom writes cleanly after losing cluster contact."
                },
                tradeoffs:
                  "• **`WAIT` Blocking Trade-off:** Calling `WAIT 1 100` blocks the issuing client until 1 replica confirms receipt (`safe durability`), sacrificing sub-millisecond fire-and-forget latency (`still not full Paxos/Raft consensus!`).",
                followUpQuestions: [
                  {
                    question: "Does Redis Sentinel or Redis Cluster prevent 100% of split-brain lost writes compared to Raft (`etcd`)?",
                    answer: "No—Redis replication remains fundamentally asynchronous by default (`AP-biased`). Only systems running consensus quorums like `etcd`/`ZooKeeper` guarantee strict CP linearizable locks."
                  },
                  {
                    question: "When should you enable Diskless Replication (`repl-diskless-sync yes`)?",
                    answer: "On slow cloud EBS disks with fast `10+ Gbps` NICs—streaming RDB sockets straight over network skips slow primary disk I/O completely."
                  }
                ],
                usedInProduction:
                  "• Financial/Flash-sale caches combine `repl-backlog-size 256mb` + `min-replicas-to-write` + `WAIT` or reconcile via persistent Postgres ledgers.",
                relatedTopics: ["Persistence (RDB / AOF)", "Clustering & Replication", "CAP & Consensus"]
              }
            }
          ]
        },
        {
          id: "caching-eviction",
          title: "Caching Patterns & Eviction Policies",
          questions: [
            {
              id: "redis-cache-1",
              question: "Compare Redis Eviction Policies (`allkeys-lru` vs `allkeys-lfu` vs `volatile-ttl` vs `noeviction`) — how does approximated LRU work?",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "When RAM hits `maxmemory`, `allkeys-lru` evicts least recently accessed keys globally (using low-RAM 5-key random sampling rather than exact doubly linked lists), `allkeys-lfu` drops lowest-frequency keys cleanly with decay, and `noeviction` returns OOM errors.",
                mentalModel:
                  "Instead of tagging every single book in a 10M-book library onto an expensive moving conveyor belt, a librarian simply glances at 5 random books, grabs the oldest untouched one, and repeats (`~99% accuracy with 0 extra pointers!`).",
                whatItIs:
                  "**8 Policies Divided Into Two Rules (`allkeys-*` vs `volatile-*`):**\n\n" +
                  "• **`allkeys-lru` (General Cache Default):** Evicts any key approximating oldest access timestamp (`24-bit clock stored in every RedisObject header!`)\n" +
                  "• **`allkeys-lfu`:** Tracks logarithmic Morris counter hits + decay minutes cleanly—beats LRU whenever Zipfian hot items stay hot alongside noisy one-off bulk scans!\n" +
                  "• **`volatile-lru / volatile-ttl`:** ONLY evicts keys carrying an explicit `EXPIRE` TTL, sparing permanent lookup tables cleanly\n" +
                  "• **`noeviction` (DB / Queue Store Default):** Rejects writes (`-OOM command not allowed`) instead of silently dropping financial/queue state!\n\n" +
                  "**Worked Example:**\n" +
                  "If you store BOTH job queues (no TTL) and cached product pages (TTL 1h) inside ONE Redis set to `allkeys-lru`, a traffic spike evicts your permanent job queues! Never mix cache & durable state on `allkeys-lru` (or use **`noeviction`** for queues).",
                whyItExists:
                  "Picking the wrong `maxmemory-policy` causes catastrophic silent queue data drops OR unexpected production crashes.",
                comparisonTable: {
                  title: "Redis Eviction Policies Guide",
                  headers: ["Policy", "Scope", "Best Use Case", "Dangerous Trap"],
                  rows: [
                    ["`allkeys-lru`", "All keys", "Standard read-through app cache", "Evicts non-TTL sessions/queues cleanly!"],
                    ["`allkeys-lfu`", "All keys", "Power-law Zipfian APIs & profiles", "New items need base initial counter `=5` to survive first scan"],
                    ["`volatile-lru`", "Only keys *with TTL*", "Mixed persistent config + short caches", "Acts like `noeviction` if no keys hold TTL!"],
                    ["`noeviction`", "Never drops data", "Rate-limit state, Celery queues, distributed locks", "Apps crash with OOM errors once RAM fills"]
                  ]
                },
                codeDemo: {
                  language: "bash",
                  code: `# Tuning Approximated LRU/LFU sampling accuracy cleanly in redis.conf
maxmemory 16gb
maxmemory-policy allkeys-lfu
maxmemory-samples 10   # Default is 5; bumping to 10 closely matches true exact LRU/LFU!`,
                  explanation: "Increasing maxmemory-samples from 5 -> 10 approaches mathematical exactness at negligible extra CPU."
                },
                tradeoffs:
                  "• **Exact Linked List RAM Waste Saved:** Sampling `5–10` keys directly saves `16 bytes` of `prev`/`next` pointers on EVERY key—saving ~`1.6 GB` pure overhead across `100M` keys!",
                followUpQuestions: [
                  {
                    question: "How does Redis LFU prevent a 6-month-old stale superstar key from camping inside RAM forever?",
                    answer: "Redis stores a 16-bit last-decrement timestamp alongside the 8-bit logarithmic Morris frequency counter and decays frequency every `lfu-decay-time` minutes untouched cleanly!"
                  },
                  {
                    question: "How does Redis actually delete expired TTL keys even when nobody queries them?",
                    answer: "Two mechanisms: **Passive Lazy Expiration** deletes stale keys immediately on `GET`, AND **Active Background Sweep** samples 20 random TTL keys 10x/sec (looping harder whenever `> 25%` sampled keys are expired!)."
                  }
                ],
                usedInProduction:
                  "• Shopify & Twitter run `allkeys-lfu` for hot product/timeline shards (`immune to noisy crawler scans`), while running separate isolated Redis instances on `noeviction` for Celery/BullMQ queues.",
                relatedTopics: ["Cache Penetration, Breakdown & Stampede", "Strings & Lists", "System Design Distributed Cache"]
              }
            },
            {
              id: "redis-cache-2",
              question: "How do you prevent Cache Stampede (Thundering Herd), Cache Penetration, and Cache Avalanche in Redis?",
              difficulty: "Hard",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Guard against Cache Penetration (missing ID attacks) with Bloom Filters or short-TTL `NULL` stubs, stop Hot-Key Stampede via `SingleFlight` per-key mutex locks or Probabilistic Early Refresh, and stop Mass Avalanche using randomized `TTL + jitter`.",
                mentalModel:
                  "100,000 fans refreshing an expired championship scoreboard at the exact same millisecond create a Stampede hitting Postgres—put **1 elected scout (`SingleFlight`)** inside to refill the cache cleanly while everyone else waits 5ms!",
                whatItIs:
                  "**Three Distinct Cache Disasters & Exact Fixes:**\n\n" +
                  "• **1. Cache Penetration (Non-Existent IDs Hit DB Every Time):** Attacker floods `GET /users/-999` skipping Redis straight to Postgres\n" +
                  "  - **Fix:** Place an in-memory/Redis **Bloom Filter** at gateway OR cache `NULL` markers briefly (`TTL = 60s`)\n" +
                  "• **2. Cache Breakdown / Hot-Key Stampede (1 Viral Key Expires):** 50k concurrent threads miss ONE expired viral key simultaneously and stampede DB\n" +
                  "  - **Fix (`SingleFlight` Lock):** Acquire per-key distributed/process lock so **ONE** thread queries DB & populates Redis while 49,999 peers wait cleanly\n" +
                  "• **3. Cache Avalanche (Cluster Restarts or Synchronized TTL Expiry):** All `1M` product keys loaded at midnight with `TTL = 86400s` expire together next midnight!\n" +
                  "  - **Fix:** Always add **`+ random_jitter(0..300s)`** to every bulk TTL write!\n\n" +
                  "**Worked Example:**\n" +
                  "Bulk warming `500,000` catalog SKUs? Never run `SETEX sku:i 3600`! Run `SETEX sku:i (3600 + rand(0, 600))` spreading expirations smoothly over a 10-minute slope.",
                whyItExists:
                  "Caching masks underlying database capacity cleanly—so any failure exposing Postgres directly to raw read scale causes instant cascading outage.",
                codeDemo: {
                  language: "python",
                  code: `import random

def set_with_jitter(key: str, val: str, base_ttl: int = 3600) -> None:
    jitter = random.randint(0, int(base_ttl * 0.15))   # +0..15% spread prevents Avalanche!
    redis_client.setex(key, base_ttl + jitter, val)`,
                  explanation: "Spreading TTL across a 15% jitter window eliminates midnight simultaneous mass-expiration spikes completely."
                },
                tradeoffs:
                  "• **Bloom Filter `NULL` Trade-off:** Caching `\\\"NULL\\\"` rows wastes RAM under randomized attacker scans, whereas Bloom Filters absorb unlimited fake IDs in megabytes (`~0.1–1%` tunable false positive requiring periodic rebuild on hard deletes!).",
                followUpQuestions: [
                  {
                    question: "How does Probabilistic Early Recomputation (`XFetch`) eliminate Stampede locks cleanly?",
                    answer: "As a hot key nears expiry (`remaining_ttl < beta * compute_time * -log(rand())`), ONE lucky reading worker proactively recomputes and refreshes the TTL *early* in background before true expiration ever happens—zero lock contention!"
                  },
                  {
                    question: "How do you maintain Read-After-Write consistency with Cache-Aside?",
                    answer: "Always update the primary database **first**, then **DELETE** (don't `SET`!) the Redis key—preventing out-of-order stale overwrites—and consider a quick `500ms` delayed double-delete cleanly on replica lag paths."
                  }
                ],
                usedInProduction:
                  "• Go `golang.org/x/sync/singleflight`, Twitter Redis caches, and e-commerce flash gateways use randomized TTL jitter + Bloom Filters + SingleFlight locks systematically.",
                relatedTopics: ["Cache Eviction Policies", "Clustering & Replication", "System Design Caching"]
              }
            }
          ]
        }
      ]
    },
    {
      id: "advanced",
      title: "Advanced Features",
      icon: "🚀",
      subTopics: [
        {
          id: "pub-sub",
          title: "Pub/Sub & Streams",
          questions: [
            {
              id: "redis-pubsub-1",
              question: "Compare Redis Pub/Sub vs Redis Streams (`XADD` / `XREADGROUP`): why does Pub/Sub drop offline messages?",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Redis Pub/Sub is fire-and-forget broadcast radio—if a subscriber disconnects for 1 millisecond, missed messages vanish forever; Redis Streams persist an append-only durable log supporting Consumer Groups, ACKs, and crash replay.",
                mentalModel:
                  "Pub/Sub is a live AM radio station (`miss the broadcast, miss the song forever`); Redis Streams acts like a DVR/Spotify queue saving every message cleanly with consumer group bookmarks (`PEL` + `XACK`).",
                whatItIs:
                  "**Fire-and-Forget vs Durable Consumer Groups:**\n\n" +
                  "• **Redis Pub/Sub (`PUBLISH / SUBSCRIBE`):** Zero persistence, zero delivery guarantees, fan-out to ALL currently connected subscribers (`great for ephemeral WebSocket routing!`)\n" +
                  "• **Redis Streams (`XADD / XREADGROUP / XACK`):** Durable time-ordered log (`ID = ms-seq`) supporting multiple independent **Consumer Groups** cleanly tracking unacknowledged in-flight events inside Pending Entries List (**PEL**)\n\n" +
                  "**Worked Example (Chat Socket Routing vs Order Events):**\n" +
                  "1. Use **Pub/Sub** to push live `'Alice is typing...'` indicator pings across stateless WebSocket servers (dropping if offline is totally fine!)\n" +
                  "2. Use **Redis Streams** (`XREADGROUP`) for `'Send Receipt Email'` workers—if Worker 2 dies before `XACK`, `XAUTOCLAIM` hands the stuck receipt cleanly to Worker 1!",
                whyItExists:
                  "Engineering teams frequently misuse Pub/Sub for billing or notification tasks, suffering silent unrecoverable event losses on every Kubernetes pod rolling deploy.",
                comparisonTable: {
                  title: "Redis Pub/Sub vs Redis Streams vs Kafka",
                  headers: ["Feature", "Redis Pub/Sub", "Redis Streams", "Apache Kafka"],
                  rows: [
                    ["Persistence / Replay", "None (ephemeral fire-and-forget)", "Append-only RAM + AOF/RDB", "Multi-TB SSD segmented disk log"],
                    ["Consumer Groups + ACK", "No (all connected get copies)", "**Yes (`XREADGROUP` + `XACK` + `PEL`)**", "**Yes** (`partition offsets`)"],
                    ["Max Retention Scale", "Zero", "Memory bound (`MAXLEN ~ 1M`)", "Days/Months petabyte scale"]
                  ]
                },
                codeDemo: {
                  language: "bash",
                  code: `# Producer appends order event cleanly capped near ~100k events
XADD orders:stream MAXLEN ~ 100000 * order_id "ORD-55" amount_cents 4900

# Worker consumes inside durable Consumer Group & explicitly ACKs
XREADGROUP GROUP workers worker_1 COUNT 10 BLOCK 2000 STREAMS orders:stream >
XACK orders:stream workers 173289-0`,
                  explanation: "Using MAXLEN ~ (tilde) performs ultra-fast approximate node trimming cleanly without walking listpack internals exact count every insert."
                },
                tradeoffs:
                  "• **Pub/Sub Broadcast Storm in Cluster Mode:** Classic `PUBLISH` broadcasts to *every* shard node across an entire Redis Cluster even if 0 listeners live there (`fixed in Redis 7+ Sharded Pub/Sub SPUBLISH / SSUBSCRIBE`)!",
                followUpQuestions: [
                  {
                    question: "How does `XAUTOCLAIM` prevent Poison Pill events or dead-worker hangs inside Redis Streams?",
                    answer: "Workers inspect idle entries untouched in the PEL past e.g. `60s` using `XAUTOCLAIM`—if `delivery_count > 3`, divert the poison event to a Dead-Letter Stream cleanly and `XACK` it out of active queue!"
                  },
                  {
                    question: "How did Redis 7 Sharded Pub/Sub (`SSUBSCRIBE`) improve Cluster fan-out scalability?",
                    answer: "Instead of broadcasting every classic `PUBLISH` across the entire cluster gossip bus, `SPUBLISH` routes strictly to the owning hash slot shard—scaling Pub/Sub throughput horizontally cleanly!"
                  }
                ],
                usedInProduction:
                  "• Discord & Slack WebSocket edges use Pub/Sub / Sharded Pub/Sub for real-time presence routing, while lightweight microservice pipelines use Redis Streams cleanly inside `< 100k msg/s` RAM footprints.",
                relatedTopics: ["Strings & Lists", "Persistence (RDB / AOF)", "Clustering & Replication"]
              }
            },
            {
              id: "redis-streams-dlq",
              question: "How do Redis Streams track Pending Messages (`PEL`), Crash Recovery, and Backpressure Trimming?",
              difficulty: "Hard",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Every Redis Streams message delivered via `XREADGROUP >` enters that consumer's **Pending Entries List (PEL)** incrementing delivery counters until explicitly `XACK`'d; stalled jobs recover via `XAUTOCLAIM`, while `MAXLEN ~` caps RAM safely.",
                mentalModel:
                  "Think of a restaurant order wheel: taking a ticket moves it onto Chef 2's `'In Progress'` clipboard (`PEL`). If Chef 2 goes home mid-shift, Head Chef inspects unclaimed old tickets (`XAUTOCLAIM`) and hands them cleanly to Chef 1!",
                whatItIs:
                  "**PEL State Transition Lifecycle:**\n\n" +
                  "1. `XREADGROUP ... STREAMS key >`: Pulls brand-new undelivered entries AND appends IDs to consumer's `PEL`\n" +
                  "2. Consumer restarts? Calling `XREADGROUP ... 0` replays *that consumer's own unfinished PEL items* automatically first!\n" +
                  "3. Dead Pod? Sibling runs `XAUTOCLAIM key grp worker2 60000 0-0` stealing stuck items idle `> 60s`\n\n" +
                  "**Worked Example:**\n" +
                  "Suppose an image resizer consumes corrupt `image.heic` triggering 3 OOM crashes. On `deliveryCount >= 3` inside `XPENDING`, recovery code copies payload to `stream:dlt` + calls `XACK` cleanly stopping endless OOM loops.",
                whyItExists:
                  "Without `PEL` tracking and `XAUTOCLAIM` ownership transfers, Kubernetes autoscaling scale-in terminations silently leave half-finished user requests orphaned forever.",
                codeDemo: {
                  language: "python",
                  code: `# Reclaim tasks orphaned > 60s on crashed consumer pods cleanly
next_start, claimed, _ = r.xautoclaim("jobs:stream", "workers", "pod_9", min_idle_time=60_000, count=10)
for msg_id, fields in claimed:
    process_or_route_to_dlq(msg_id, fields)
    r.xack("jobs:stream", "workers", msg_id)`,
                  explanation: "Reclaiming orphaned PEL items keeps background pipelines reliable even under spot-instance Spot/Fargate preemptions."
                },
                tradeoffs:
                  "• **Unbounded PEL Memory Growth:** Forgetting `XACK` leaves millions of ID references pinned inside RAM's PEL tree even AFTER `XADD MAXLEN ~` trims old stream entries!",
                followUpQuestions: [
                  {
                    question: "What happens if `XTRIM` evicts an entry before slow consumers read it?",
                    answer: "Those consumers silently skip past trimmed IDs cleanly (`gap` in stream)—size `MAXLEN ~` generously (`e.g. peak_rate * 24h`) and alert on consumer lag (`XPENDING` / `XLEN`)!"
                  },
                  {
                    question: "Why use `Streams` + Redis over Postgres `SELECT ... FOR UPDATE SKIP LOCKED` for medium queues?",
                    answer: "Redis Streams sustain `100k+ ops/sec` sub-millisecond in RAM cleanly without Postgres VACUUM bloat—whereas Postgres `SKIP LOCKED` wins when transactions must share ACID joins cleanly with business tables."
                  }
                ],
                usedInProduction:
                  "• Distributed Python/Node workers, AI agent SSE replay buffers (like `run_events:{run_id}`), and IoT ingestion telemetry buffers.",
                relatedTopics: ["Pub/Sub vs Streams", "Strings & Lists", "Clustering & Replication"]
              }
            }
          ]
        },
        {
          id: "clustering",
          title: "Clustering & Replication",
          questions: [
            {
              id: "redis-cluster-1",
              question: "How does Redis Cluster shard keys across `16,384` Hash Slots, handle Multi-Key Commands (`{Hash Tags}`), and fail over?",
              difficulty: "Hard",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Redis Cluster maps every key deterministically via `CRC16(key) % 16384` onto one of `16,384` Hash Slots distributed across Primary nodes, using `{hash_tag}` braces to colocate multi-key Lua/MGET calls on one slot and Gossip majority voting for automatic failover.",
                mentalModel:
                  "Instead of dynamic naive `hash(k) % N` (which scrambles 90% of keys when adding 1 box), all nodes permanently partition 16,384 numbered mailboxes (`Master A: 0–5460`, `Master B: 5461–10922`, `Master C: 10923–16383`)—adding Master D simply transfers a slice cleanly!",
                whatItIs:
                  "**Slot Routing & Resharding Mechanics:**\n\n" +
                  "• **1. Smart Client Routing:** Clients (`Lettuce`, `redis-py Cluster`, `ioredis`) cache the `slot -> node_ip` map locally and talk directly in **1 hop** (`MOVED slot ip` updates client map if resharded; `ASK` handles live migration mid-flight)\n" +
                  "• **2. Colocating Multi-Key Ops (`{Hash Tag}`):** Redis Cluster forbids `MGET` or Lua scripts touching keys on DIFFERENT shards (`CROSSSLOT Keys in request don't hash to the same slot`!). Wrapping a shared prefix in curly braces (`user:{usr_42}:profile`, `user:{usr_42}:cart`) hashes **solely `usr_42`** guaranteeing co-location!\n\n" +
                  "**Worked Example:**\n" +
                  "Running an atomic flash-sale Lua script touching `stock:sku99` and `buyers:sku99` fails in Redis Cluster unless written as **`stock:{sku99}` and `buyers:{sku99}`** so both hit the identical `CRC16(sku99) % 16384` slot!",
                whyItExists:
                  "Single Redis instances top out on single-core CPU (~100k–200k ops/sec) and single-machine RAM limits—horizontal slot sharding scales linearly past `1M+ ops/sec` and terabytes of RAM.",
                codeDemo: {
                  language: "bash",
                  code: `# Both keys hash ONLY inside {...} -> guaranteed identical shard slot for atomic Lua / MGET!
SET "user:{1001}:profile" "{name:'Alice'}"
SADD "user:{1001}:roles" "ADMIN"
MGET "user:{1001}:profile" "user:{1001}:roles"   # Succeeds cleanly with zero CROSSSLOT error!`,
                  explanation: "Wait: never wrap fixed constant braces like `{all}:user:1001`—that funnels 100% of keys onto a single hot shard!"
                },
                tradeoffs:
                  "• **Why `16,384` Slots Instead of `65,536`?** Redis cluster nodes exchange heartbeat gossip packets carrying a bitmap of owned slots: `16,384 bits = 2 KB` per heartbeat, whereas `65,536 bits = 8 KB` bloating gossip bandwidth 4x (`and Redis clusters rarely run > 1,000 masters`)!",
                followUpQuestions: [
                  {
                    question: "What happens if Master Node A crashes in a 3-Master + 3-Replica Cluster?",
                    answer: "Surviving Masters (`B`, `C` — majority quorum!) mark Node A `FAIL` via cluster gossip and vote Master A's standby Replica up to Primary automatically within seconds, reassigning slots cleanly without manual ops."
                  },
                  {
                    question: "Compare Redis Sentinel vs Redis Cluster — when choose Sentinel?",
                    answer: "Use **Redis Sentinel** for High Availability failover when all data fits cleanly on ONE machine's RAM (`< 64GB`) and you want unrestricted multi-key transactions (`Lua` / `MGET`) everywhere; upgrade to **Redis Cluster** once memory or single-core CPU throughput outgrows one box."
                  }
                ],
                usedInProduction:
                  "• Uber, Twitter, DoorDash, and large AWS ElastiCache clusters run Multi-AZ Redis Cluster shards paired with `{hash_tag}` tenant keys cleanly.",
                relatedTopics: ["Replication & PSYNC", "Consistent Hashing", "System Design Distributed Cache"]
              }
            },
            {
              id: "redis-redlock-1",
              question: "How do Distributed Locks in Redis work (`Redlock` vs Single-Instance Lua + Fencing Tokens), and why does Martin Kleppmann critique Redlock?",
              difficulty: "Hard",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Single-node Redis locks (`SET key token NX PX 10000` + Lua release) work cleanly for efficiency deduplication, while Redlock queries `N/2 + 1` of 5 independent masters—yet still relies on wall-clock expiration unless downstream DBs validate monotonic **Fencing Tokens**.",
                mentalModel:
                  "Even with a lock timer, if Worker 1 freezes inside a 15-second JVM Stop-The-World GC pause, its 10-second lease expires; Worker 2 acquires the new lock, then Worker 1 wakes up still thinking it holds the key—unless the database checks stamped sequential ticket numbers (`Fencing Tokens`)!",
                whatItIs:
                  "**Correctness vs Efficiency Locks:**\n\n" +
                  "• **1. Efficiency Lock (`Okay if occasional duplicate runs`):** Prevent duplicate cache rebuilds (`SingleFlight`) or double cron reminders -> Simple Single Primary Redis + Replica (`Redisson Watchdog`) is fast & ideal!\n" +
                  "• **2. Strict Correctness Lock (`Never corrupt money/inventory`):** Relying purely on wall-clock leases (`SET NX PX` or `Redlock` across 5 nodes) fails under extreme GC pauses or NTP clock jumps -> Pair locks with **Monotonic Fencing Tokens** (`epoch_seq = 42` checked via SQL `WHERE version < 42`) OR use CP consensus (`ZooKeeper / etcd`)!\n\n" +
                  "**Worked Example:**\n" +
                  "Redis issues Fence `#33` to Worker 1 -> GC pause -> Lease expires -> Fence `#34` issued to Worker 2 -> Worker 2 writes Postgres (`last_fence = 34`). When stale Worker 1 wakes up presenting `#33`, Postgres rejects `33 < 34` cleanly!",
                whyItExists:
                  "Interviewers ask Redlock specifically to test whether you recognize the subtle boundary between time-bounded distributed leases vs true consensus + fencing storage.",
                codeDemo: {
                  language: "sql",
                  code: `-- Downstream Storage Guarding Against GC-Paused Zombie Lock Holders!
UPDATE inventory_ledger
SET balance = balance - 1,
    last_fence_token = :token
WHERE sku_id = 'SKU-99'
  AND last_fence_token < :token;  -- Monotonic guard rejects stale Worker 1 (#33 < #34)!`,
                  explanation: "Without downstream fencing checks (or optimistic @Version), no Redis lock on earth guarantees exclusive storage writes across arbitrary process pauses."
                },
                tradeoffs:
                  "• **Watchdog Auto-Renewal Risk:** Redisson's background Watchdog extends TTL cleanly while alive—if a container hangs inside an infinite loop holding the watchdog thread alive, the lock stays held indefinitely until pod kill!",
                followUpQuestions: [
                  {
                    question: "What are the exact 5 steps of the Redlock algorithm across 5 independent Redis Masters?",
                    answer: "1. Read `t_start`. 2. Attempt `SET NX PX` sequentially across all 5 independent masters with tight socket timeouts (`~5–50ms`). 3. Succeed ONLY if `>= 3` masters confirm AND total elapsed `t_elapsed < ttl`. 4. Remaining lock validity `= ttl - t_elapsed - clock_drift`. 5. On fail, unlock ALL 5 instances cleanly."
                  },
                  {
                    question: "Why does Redlock require 5 completely independent masters rather than 1 master + 4 async replicas?",
                    answer: "Async replicas drop newly confirmed locks immediately upon Primary crash—defeating quorum majority! Only independent non-replicated masters preserve independent votes."
                  }
                ],
                usedInProduction:
                  "• Redisson Java clients use Watchdog single-cluster locks widely for distributed spring schedulers, while Stripe/banking cores add SQL optimistic versions / fencing tokens on top.",
                relatedTopics: ["Clustering & Hash Slots", "Replication & PSYNC", "Distributed Locks & Consensus"]
              }
            }
          ]
        }
      ]
    }
  ];

function extractSubTopic(catId: string, subTopicId: string): SubTopic {
  const cat = baseRedisCategories.find((c) => c.id === catId);
  const found = cat?.subTopics.find((st) => st.id === subTopicId);
  if (!found) {
    throw new Error(`Missing Redis subTopic ${catId}/${subTopicId}`);
  }
  return found;
}

export const redisModules: SubjectModule[] = [
  {
    id: "redis-mod-internals-structures",
    title: "Redis Internals & Core Data Structures",
    description:
      "Single-Threaded Event Loop + Redis 6/7 I/O Threads, SDS Strings, Listpack Lists, Hashes, Sorted Sets (SkipList), HyperLogLog, Bitmaps & GEO",
    icon: "🧱",
    categories: [
      {
        id: "redis-architecture-structures",
        title: "Event Loop, Strings, Lists, Hashes, Sorted Sets, HLL & GEO",
        icon: "🧱",
        subTopics: [
          {
            id: "redis-eventloop-probabilistic",
            title: "Single-Threaded Event Loop, I/O Threads, HLL, Bitmaps & GEO",
            questions: redisInternalsAdditions,
          },
          extractSubTopic("data-structures", "strings"),
          extractSubTopic("data-structures", "sets-hashes"),
        ],
      },
    ],
  },
  {
    id: "redis-mod-persistence-eviction",
    title: "Persistence, Memory Management & Eviction",
    description:
      "RDB vs AOF Durability, Copy-on-Write (CoW) & THP Fork Latency, Memory Fragmentation, Lazy vs Active TTL Expiration & LRU/LFU Eviction",
    icon: "💾",
    categories: [
      {
        id: "redis-persistence-eviction-cat",
        title: "RDB/AOF, CoW Fork Mechanics, Fragmentation & Caching Eviction",
        icon: "💾",
        subTopics: [
          extractSubTopic("architecture", "persistence"),
          {
            id: "redis-cow-fragmentation-ttl",
            title: "CoW Fork Latency, THP, Fragmentation & Eviction Policies",
            questions: [
              ...redisPersistenceHaOpsAdditions.filter(
                (q) => q.id === "redis-phase2-3"
              ),
              ...redisExpandedPart2.filter((q) => q.id === "redis-exp-1"),
            ],
          },
          extractSubTopic("architecture", "caching-eviction"),
        ],
      },
    ],
  },
  {
    id: "redis-mod-ha-cluster",
    title: "High Availability, Sentinel & Redis Cluster",
    description:
      "Sentinel Quorum & Split-Brain Protection, 16,384 Hash Slots, Hash Tags {id}, Resharding & Distributed Locks + Fencing Tokens",
    icon: "🕸️",
    categories: [
      {
        id: "redis-ha-cluster-cat",
        title: "Sentinel, Cluster 16384 Hash Slots & Distributed Locks",
        icon: "🕸️",
        subTopics: [
          {
            id: "redis-sentinel-cluster-slots",
            title: "Sentinel Split-Brain, Replication PSYNC2 & 16,384 Hash Slots",
            questions: [
              ...redisPersistenceHaOpsAdditions.filter(
                (q) => q.id === "redis-phase2-4"
              ),
              ...redisExpandedPart2.filter((q) => q.id === "redis-exp-2"),
            ],
          },
          extractSubTopic("advanced", "clustering"),
        ],
      },
    ],
  },
  {
    id: "redis-mod-patterns-streams",
    title: "Pipelining, Lua Scripting & Redis Streams",
    description:
      "Pipelining vs WATCH + MULTI/EXEC vs Atomic Lua Scripts (EVALSHA / Redis Functions) & Redis Streams Consumer Groups/DLQs",
    icon: "⚡",
    categories: [
      {
        id: "redis-patterns-streams-cat",
        title: "Pipelining, Transactions, Lua Scripting & Streaming",
        icon: "⚡",
        subTopics: [
          {
            id: "redis-pipelining-lua-patterns",
            title: "Pipelining vs MULTI/EXEC vs Lua Scripts & Rate Limiters",
            questions: redisPersistenceHaOpsAdditions.filter(
              (q) => q.id === "redis-phase2-5"
            ),
          },
          extractSubTopic("advanced", "pub-sub"),
        ],
      },
    ],
  },
  {
    id: "redis-mod-prod-caching-sec",
    title: "Production Caching, Leaderboards, ACLs & Slowlog",
    description:
      "Cache Stampede/Penetration/Avalanche/Hot-Key Mitigations, Tie-Broken ZSET Leaderboards, Sessions, ACL/TLS Security & Slowlog Triage",
    icon: "🛡️",
    categories: [
      {
        id: "redis-prod-caching-security-cat",
        title: "Caching Resilience, Real-Time Blueprints & Security",
        icon: "🛡️",
        subTopics: [
          {
            id: "redis-production-patterns-security",
            title: "Stampede/Hot-Key Fixes, ZSET Leaderboards, ACLs & Slowlog",
            questions: redisExpandedPart2.filter((q) =>
              ["redis-exp-3", "redis-exp-4"].includes(q.id)
            ),
          },
        ],
      },
    ],
  },
];

const allRedisCategories: Category[] = redisModules.flatMap((m) => m.categories);

allRedisCategories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && redisVisualFlows[q.id]) {
        q.answer.flowDiagram = redisVisualFlows[q.id];
      }
    })
  )
);

export const redisSubject: Subject = {
  id: "redis",
  slug: "redis",
  title: "Redis",
  tagline:
    "5 Modules (21 Deep Topics): Event Loop & Structures, RDB/AOF & Eviction, PSYNC2/Sentinel/Cluster, Lua/Streams & Production Caching",
  description:
    "Master Redis internals across 5 structured modules — from Single-Threaded Event Loop, SkipLists, HyperLogLog, CoW fork spikes, and all 8 eviction policies to PSYNC2 replication, 16,384-slot Cluster sharding, Lua scripts, Streams, Stampede defenses, and ACLs.",
  icon: "⚡",
  difficulty: "Beginner to Advanced",
  totalQuestions: allRedisCategories.reduce(
    (sum, c) =>
      sum + c.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
    0
  ),
  color: "#dc382d",
  gradient: "linear-gradient(135deg, #dc382d 0%, #a12b23 100%)",
  modules: redisModules,
  categories: allRedisCategories,
};
