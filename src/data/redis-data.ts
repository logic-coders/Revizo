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
                  "Redis stores strings using a binary-safe struct called Simple Dynamic String (SDS) that tracks length and free space in O(1) time. Use `SET NX EX` to acquire locks atomically in one command, and `INCR` for race-free counters.",
                mentalModel:
                  "Unlike standard C strings that scan every character to find the end (`\\0`), an SDS carries its exact length badge on the front cover and keeps spare buffer room so appending doesn't reallocate memory every time.",
                whatItIs:
                  "How SDS stores strings under the hood and why atomic string commands matter:\n\n" +
                  "1. **Simple Dynamic String (`SDS`) Internals**:\n" +
                  "   • An `SDS` header stores `len` (used bytes), `alloc` (allocated buffer), and `flags`, followed by the raw byte array—making `STRLEN` an `O(1)` lookup and allowing binary data like Protobuf or images containing `\\0` bytes.\n" +
                  "   • Redis dynamically picks the most compact encoding: `int` (64-bit integer with no extra string buffer), `embstr` (strings <= 44 bytes packed in one contiguous allocation), or `raw` (separate SDS buffer up to 512 MB).\n\n" +
                  "2. **Atomic `INCR` Counters**:\n" +
                  "   • Running `GET` + `+ 1` + `SET` from two app servers causes lost increments under concurrency.\n" +
                  "   • `INCR rl:usr_42:1204` parses and increments the integer directly inside Redis's single-threaded loop in one atomic step.\n\n" +
                  "3. **Atomic Leases (`SET key value NX PX ttl`)**:\n" +
                  "   • `NX` creates the key only if it does not exist, and `PX 10000` attaches a 10-second expiration in the same command.\n" +
                  "   • **Example**: `SET lock:seat:A12 \"req_991a\" NX PX 30000` ensures only one checkout request grabs seat `A12` and auto-expires if that pod crashes.",
                whyItExists:
                  "Splitting a read-check-write or lock-and-expire sequence across separate network commands creates race conditions and permanent deadlocks when an app server crashes halfway through.",
                internalWorking:
                  "1. `SET \"12345\"` detects a 64-bit integer and stores it directly inside the `redisObject` pointer (`encoding=int`), saving an extra heap allocation.\n" +
                  "2. `SET \"hello\"` (<= 44 bytes) allocates `redisObject` + `sdshdr8` together in one CPU-cache-friendly `embstr` block.\n" +
                  "3. Longer strings use `encoding=raw`, pre-allocating extra `free` space on `APPEND` (doubling up to 1 MB) to avoid repeated `realloc()` calls.",
                codeDemo: {
                  language: "bash",
                  code: `# 1. Atomic distributed lease (only 1 caller acquires!)
SET lock:seat:A12 "req_991a" NX PX 30000

# 2. Safe release via Lua checking caller ownership first
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end" 1 lock:seat:A12 "req_991a"`,
                  explanation: "Releasing the lock with a Lua script checks that the caller's unique token (`req_991a`) still matches before calling `DEL`, preventing a paused worker whose lease expired from deleting another worker's newer lock."
                },
                tradeoffs:
                  "• **Advantages:** `O(1)` length checks, binary safety, zero-race single-command counters/locks, and tiny memory overhead for integers and short strings.\n" +
                  "• **Limitations & Pitfalls:** Serializing an entire 50 KB user profile JSON into one String forces you to fetch and rewrite all 50 KB just to update one field—use a Redis Hash (`HGET`/`HINCRBY`) when updating partial attributes.",
                followUpQuestions: [
                  {
                    question: "Why does `SET key val NX EX` beat running `SETNX` followed by `EXPIRE` in two commands?",
                    answer: "If the application crashes right between `SETNX` and `EXPIRE`, the key is created with no TTL and stays locked forever. Combining `NX` and `EX` (or `PX`) in one `SET` command makes acquisition and expiration atomic."
                  },
                  {
                    question: "What are the 3 internal encodings Redis swaps dynamically for Strings?",
                    answer: "Redis uses `int` for 64-bit integers (no extra string buffer), `embstr` for short strings up to 44 bytes packed into one memory block, and `raw` SDS for longer strings up to 512 MB."
                  }
                ],
                usedInProduction:
                  "GitHub, Cloudflare, and Stripe use atomic Redis `INCR` counters for API rate limiting and `SET NX EX` with Lua release scripts for short-lived distributed leases and idempotency keys.",
                importantTakeaways: [
                  "SDS tracks string length in `O(1)` and safely stores arbitrary binary bytes up to 512 MB.",
                  "Always use `SET key token NX PX ttl` instead of separate `SETNX` + `EXPIRE` calls.",
                  "Check ownership tokens with Lua before calling `DEL` on a distributed lock."
                ],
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
                  "Redis Lists store ordered elements as a doubly linked list of compact memory blocks (quicklist + listpack), giving `O(1)` pushes and pops at both ends. With blocking commands like `BRPOP` or `BLMOVE`, they power lightweight job queues and capped activity timelines.",
                mentalModel:
                  "Think of a spring-loaded card tray where producers slide cards into either end in `O(1)` time while idle workers sleep quietly (`BRPOP`) until a new card arrives—no busy polling required.",
                whatItIs:
                  "How Redis Lists store items compactly and power queues and feeds:\n\n" +
                  "1. **Quicklist + Listpack Storage**:\n" +
                  "   • A plain doubly linked list wastes 16+ bytes of `prev`/`next` pointers on every small item.\n" +
                  "   • Redis packs many items contiguously into compact byte arrays called **listpacks**, then chains those listpacks into a **quicklist**—keeping `O(1)` head/tail operations while slashing memory overhead.\n\n" +
                  "2. **Capped Timeline Feeds (`LPUSH` + `LTRIM`)**:\n" +
                  "   • Push a new activity ID with `LPUSH timeline:alice post_881`, then trim with `LTRIM timeline:alice 0 799` to keep only Alice's 800 newest items in ~6 KB of RAM.\n\n" +
                  "3. **Blocking Worker Queues (`BRPOP` / `BLMOVE`)**:\n" +
                  "   • `BRPOP queue:emails 0` parks an idle worker inside Redis's `epoll` event loop until a job arrives, eliminating wasteful polling loops.\n" +
                  "   • For crash safety, `BLMOVE queue:pending queue:processing LEFT RIGHT 5` pops a job and places it onto a backup processing list atomically so it isn't lost if the worker crashes mid-job.",
                whyItExists:
                  "Many workloads need fast `O(1)` FIFO queues or capped recent-item lists without provisioning a full Kafka cluster, while naive polling loops waste CPU and network bandwidth.",
                codeDemo: {
                  language: "bash",
                  code: `# Reliable Queue Pattern: atomically move popped job into a processing backup list!
BLMOVE queue:pending queue:processing LEFT RIGHT 5
# Worker acknowledges completion:
LREM queue:processing 1 "job_payload_json"`,
                  explanation: "`BLMOVE` (replacing deprecated `BRPOPLPUSH`) atomically moves the job into `queue:processing` before returning it, so a crashed worker doesn't lose the job; a sweeper can requeue stale items."
                },
                tradeoffs:
                  "• **Advantages:** `O(1)` head/tail push and pop, blocking sleep with zero busy-polling, and low memory overhead via listpacks.\n" +
                  "• **Limitations & Pitfalls:** Accessing the middle (`LINDEX key 50000`) is `O(N)`, and popping an item removes it permanently—there are no consumer groups, offsets, or fan-out replay (use Redis Streams or Kafka when you need those).",
                followUpQuestions: [
                  {
                    question: "When should you switch from a Redis List (`BLPOP`) to Redis Streams (`XADD`/`XREADGROUP`) or Kafka?",
                    answer: "Lists delete messages as soon as a worker pops them and offer no multi-group fan-out or history replay. Switch to Redis Streams (or Kafka at higher scale) when you need consumer groups, explicit ACKs, pending-message recovery, or replay."
                  },
                  {
                    question: "Why did Redis replace raw Doubly Linked Lists with Quicklist + Listpack?",
                    answer: "Storing `prev` and `next` pointers (16+ bytes) on every small 8-byte element doubled or tripled memory usage. Packing contiguous items into listpack nodes cut pointer overhead while preserving `O(1)` end operations."
                  }
                ],
                usedInProduction:
                  "Sidekiq (Ruby), Celery (Python), and BullMQ (Node.js) pair Redis Lists with Lua scripts to orchestrate billions of background email, webhook, and image-processing jobs.",
                importantTakeaways: [
                  "Redis Lists deliver `O(1)` pushes/pops at both ends via quicklist + listpack storage.",
                  "Use `BLMOVE` instead of `BRPOP` if you cannot afford to lose a job when a worker pod crashes mid-task.",
                  "Upgrade to Redis Streams (`XREADGROUP`) when you need consumer groups, ACKs, or message replay."
                ],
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
                  "A Redis Sorted Set (`ZSET`) combines a Hash Table for `O(1)` score lookups with a Skip List for `O(log N)` sorted ranges, making it ideal for leaderboards and sliding-window rate limiters. Hashes pack object fields compactly so you can read or update single fields in `O(1)`.",
                mentalModel:
                  "A Skip List works like a multi-story express subway: top-level express tracks leap across hundreds of players at once, then drop down to local tracks to pinpoint an exact rank in `O(log N)` steps without tree rebalancing.",
                whatItIs:
                  "How `ZSET` and `Hash` structures work and when each one wins:\n\n" +
                  "1. **Dual Structure Inside a `ZSET`**:\n" +
                  "   • **Hash Table (`dict`)**: Maps `member -> score` so `ZSCORE match:season4 player_alice` runs in `O(1)`.\n" +
                  "   • **Skip List (`zskiplist`)**: Keeps `(score, member)` entries sorted across layered forward pointers so `ZREVRANK`, `ZREVRANGE`, and `ZRANGEBYSCORE` run in `O(log N + M)`.\n" +
                  "   • Note: Small `ZSET`s (<= 128 items, <= 64 bytes each) start in a compact `listpack` and promote automatically as they grow.\n\n" +
                  "2. **Worked Example — Sliding-Window Rate Limiter**:\n" +
                  "   • Store each request timestamp in `ZSET rl:user_77`. On a new request at `now_ms`, run `ZREMRANGEBYSCORE rl:user_77 0 (now_ms - 60000)` to drop old timestamps, check `ZCARD`, and `ZADD` the new timestamp inside one atomic Lua script.\n\n" +
                  "3. **When Hashes Win (`HSET` / `HGET` / `HINCRBY`)**:\n" +
                  "   • Use a **Hash** for structured objects like user sessions (`user:42 -> {name, plan, loginCount}`): you can update `loginCount` with `HINCRBY` in `O(1)` without downloading or re-serializing the whole object, and small Hashes use compact `listpack` encoding to save RAM.",
                whyItExists:
                  "Running `SELECT ... ORDER BY score DESC LIMIT 10` across millions of live players overloads relational databases, while storing structured objects as giant JSON strings forces expensive full-blob rewrites on every field update.",
                internalWorking:
                  "1. Every Skip List node holds a `score` (64-bit float), member pointer, backward pointer (for reverse scans), and a randomized tower of forward pointers (`level 1..32`, probability 0.25 per extra level).\n" +
                  "2. On `ZADD`, Redis updates the Hash Table (`dict`) and inserts or repositions the node in the Skip List in `O(log N)`.\n" +
                  "3. Range queries like `ZREVRANGE 0 9` jump straight to the offset using span counts stored on each Skip List level, then walk 10 contiguous pointers.",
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
                  explanation: "Maintains continuous sorted rank on every `ZADD` or `ZINCRBY` so Top-10 and player-rank queries return in sub-millisecond time without batch recalculation."
                },
                tradeoffs:
                  "• **Advantages:** Combines `O(1)` score lookup with `O(log N)` range queries and rank lookup in one atomic structure.\n" +
                  "• **Limitations & Pitfalls:** Keeping both a Hash Table and a Skip List uses noticeably more RAM per item (~64–80+ bytes of metadata overhead once past listpack thresholds) than a plain Set or Hash, and 64-bit `float64` scores only stay exact for integers up to `2^53`.",
                followUpQuestions: [
                  {
                    question: "Why did Salvatore Sanfilippo choose a Skip List over a Red-Black Tree for Redis ZSET?",
                    answer: "Skip Lists execute `ZRANGE` sequential scans by simply following level-0 pointers without complex parent-pointer backtracking, are simpler to implement and debug, and provide the same `O(log N)` search complexity probabilistically."
                  },
                  {
                    question: "How does Redis `HyperLogLog` count 100M unique visitors using strictly 12 KB of RAM?",
                    answer: "HyperLogLog hashes each visitor ID and records the longest run of leading zeros across 16,384 registers—estimating unique cardinality within ~0.81% standard error in a fixed 12 KB structure instead of gigabytes of Sets."
                  }
                ],
                usedInProduction:
                  "Twitch and Roblox power real-time leaderboards with `ZSET`s, delayed job schedulers store `execute_at_timestamp` as scores, and Redis `GEOADD` stores 52-bit Geohashes directly inside `ZSET`s.",
                importantTakeaways: [
                  "A `ZSET` pairs a Hash Table (`O(1)` `ZSCORE`) with a Skip List (`O(log N)` `ZRANGE`/`ZREVRANK`).",
                  "Prefer Hashes over large JSON Strings when you frequently read or increment individual fields.",
                  "Keep integer scores (or bit-packed score + timestamp ties) within 53 bits (`2^53`) for exact precision."
                ],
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
                  "A Big Key is a single key holding a huge value (like a 50 MB string or a 1-million-item Hash/Set) whose `O(N)` read or synchronous `DEL` stalls Redis's single-threaded command loop. Avoid stalls by using cursor `SCAN`, splitting large keys into shards, and deleting with async `UNLINK`.",
                mentalModel:
                  "Picture one express toll booth clearing 100,000 sports cars per second in under a millisecond each. Pulling an 18-wheeler across that single booth (`KEYS *` or a 50 MB `HGETALL`) gridlocks every car behind it until timeouts cascade.",
                whatItIs:
                  "Why Big Keys and `O(N)` commands freeze Redis and how to prevent them:\n\n" +
                  "1. **Why One Slow Command Freezes Every Client**:\n" +
                  "   • Redis executes commands sequentially on one main thread using an `epoll`/`kqueue` event loop.\n" +
                  "   • Fast `O(1)` commands (`GET`, `HGET`, `INCR`) finish in microseconds, but any slow `O(N)` command keeps every other microservice waiting in line behind it.\n\n" +
                  "2. **Three Classic Stalls & Their Fixes**:\n" +
                  "   • **`KEYS *` -> `SCAN`**: `KEYS *` walks the entire keyspace in one blocking call. Use `SCAN 0 MATCH \"user:*\" COUNT 200` to iterate in tiny non-blocking batches.\n" +
                  "   • **Giant `HGETALL` / `SMEMBERS` -> Shard or Paginate**: Storing 1,000,000 coupons in one Hash `coupons:global` and calling `HGETALL` freezes Redis for 400ms+ and saturates the network. Paginate with `HSCAN` or shard across buckets (`coupons:{id % 64}`).\n" +
                  "   • **Synchronous `DEL` -> `UNLINK`**: Calling `DEL` on a 5M-item Set frees millions of heap allocations on the main thread. Calling `UNLINK` removes the key reference in `O(1)` and frees memory asynchronously on a background thread.",
                whyItExists:
                  "Redis's single-threaded execution model gives lock-free atomicity and sub-millisecond speed, but leaves zero isolation if one client runs a heavy `O(N)` scan or loads a multi-megabyte Big Key.",
                codeDemo: {
                  language: "bash",
                  code: `# BAD: Freezes Redis single main thread cleanly in production!
KEYS user:session:*
DEL huge_10M_entry_set

# GOOD: Non-blocking incremental scan & async background reclaim!
SCAN 0 MATCH "user:session:*" COUNT 200
UNLINK huge_10M_entry_set`,
                  explanation: "`SCAN` yields between small cursor batches so live traffic keeps flowing, and `UNLINK` detaches the key in `O(1)` while deferring memory deallocation to background lazy-free threads."
                },
                tradeoffs:
                  "• **Advantages:** Replacing `KEYS`/`DEL`/unbounded `HGETALL` with `SCAN`/`UNLINK`/bucketed keys restores predictable sub-millisecond p99 latency.\n" +
                  "• **Limitations & Pitfalls:** Even with Redis 6+ multi-threaded I/O (`io-threads`), only socket parsing and network writes are parallelized—actual command execution remains strictly single-threaded, so Big Keys still block the event loop.",
                followUpQuestions: [
                  {
                    question: "How do you identify hidden Big Keys safely in a live production Redis without impacting latency?",
                    answer: "Run `redis-cli --bigkeys` (which uses throttled `SCAN` calls under the hood) against a **Read Replica** instead of the Primary, or sample individual keys with `MEMORY USAGE key`."
                  },
                  {
                    question: "What causes a Hot Key bottleneck even if the key holds just 100 bytes?",
                    answer: "A viral key queried 200,000 times/sec hashes to a single Redis Cluster shard and saturates one CPU core or NIC. Mitigate it with a short L1 local in-process cache (like Caffeine with a 5s TTL) or read replicas/key salting (`key#0..9`)."
                  }
                ],
                usedInProduction:
                  "Managed Redis providers (AWS ElastiCache, Redis Cloud) disable or restrict `KEYS` and `FLUSHALL` via ACLs, and teams enable `lazyfree-lazy-eviction` and `lazyfree-lazy-expire` alongside `UNLINK`.",
                importantTakeaways: [
                  "Never run `KEYS *`, `FLUSHALL`, or unbounded `HGETALL`/`SMEMBERS` on large production datasets.",
                  "Use `UNLINK` instead of `DEL` whenever removing large Sets, Hashes, Lists, or Sorted Sets.",
                  "Redis 6/7 `io-threads` only parallelize network I/O; command execution is still single-threaded."
                ],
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
                  "RDB takes compact point-in-time binary snapshots for fast restarts (risking minutes of data loss on crash), while AOF logs every write command (`appendfsync everysec` limits loss to 1 second). Hybrid persistence combines an RDB base with an AOF tail for both fast restarts and low data loss.",
                mentalModel:
                  "RDB is an hourly Polaroid snapshot of the whole store (fast to inspect, misses changes since the last photo); AOF is a receipt book recording every write line by line (at most 1 second lost, slower to replay unless compacted with an RDB preamble).",
                whatItIs:
                  "How Redis persists in-memory data to disk without halting reads and writes:\n\n" +
                  "1. **RDB Snapshots (`BGSAVE`)**:\n" +
                  "   • Redis calls OS `fork()` to create a child process that shares memory pages via **Copy-on-Write (CoW)** and writes a compact binary `.rdb` file while the main process keeps serving `< 1ms` requests.\n" +
                  "   • **Pros/Cons**: Fastest startup and S3 backups, but a crash loses everything written since the last snapshot.\n\n" +
                  "2. **AOF (Append-Only File) & `appendfsync` Modes**:\n" +
                  "   • Logs every mutating command sequentially and syncs to disk based on `appendfsync`:\n" +
                  "     - `always`: `fsync()` after every write (safest, slowest).\n" +
                  "     - `everysec` (default): `fsync()` once per second on a background thread (fast, loses <= 1 second on power loss).\n" +
                  "     - `no`: lets the OS flush whenever (risky).\n\n" +
                  "3. **Hybrid Persistence (`aof-use-rdb-preamble yes`)**:\n" +
                  "   • On `BGREWRITEAOF` (and in Redis 7's multi-part AOF), Redis writes a compact binary RDB snapshot as the base file and appends only recent incremental commands after it—restarting a 40 GB dataset in ~25 seconds instead of replaying billions of text commands.",
                whyItExists:
                  "Without persistence, an unexpected reboot wipes a warm Redis instance completely—sending a massive thundering herd of cache misses straight into your primary database.",
                internalWorking:
                  "1. On `BGSAVE` or `BGREWRITEAOF`, Redis calls `fork()` so the child sees a frozen point-in-time snapshot of virtual memory.\n" +
                  "2. While the child writes to disk, any memory page mutated by the parent triggers Linux **Copy-on-Write**, duplicating only that 4 KB page.\n" +
                  "3. On restart, Redis loads the RDB base preamble directly into memory and replays only the tiny trailing AOF delta.",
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
                  explanation: "Enables periodic RDB snapshots alongside Hybrid AOF (`appendfsync everysec` + `aof-use-rdb-preamble yes`). Redis 7+ stores a clean RDB base file plus incremental AOF segments so rewrites no longer buffer huge diffs in memory."
                },
                tradeoffs:
                  "• **Advantages:** Hybrid AOF limits crash data loss to ~1 second while keeping recovery fast and RDB files easy to back up to S3.\n" +
                  "• **Limitations & Pitfalls:** Heavy write bursts during a `fork()` trigger Copy-on-Write page duplication that can double RAM usage—always keep `maxmemory <= 50–65%` of host RAM and disable Linux Transparent Huge Pages (THP).",
                followUpQuestions: [
                  {
                    question: "How does Linux Copy-on-Write (`fork()`) trigger unexpected latency spikes in Redis?",
                    answer: "With Transparent Huge Pages (THP) enabled, Linux uses 2 MB pages instead of 4 KB pages. Modifying a single 10-byte key during `BGSAVE` forces the kernel to copy an entire 2 MB page, spiking latency and RAM—always disable THP (`echo never > transparent_hugepage/enabled`)."
                  },
                  {
                    question: "If you use Redis strictly as an ephemeral LRU cache backed cleanly by PostgreSQL, should persistence stay enabled?",
                    answer: "Often no. For a pure rebuildable cache, disabling RDB and AOF removes `fork()` latency spikes and disk I/O completely—rely on multi-AZ read replicas for fast failover instead."
                  }
                ],
                usedInProduction:
                  "AWS ElastiCache, Azure Managed Redis, and Redis Cloud pair Multi-AZ replicas with Hybrid AOF (`everysec`) for stateful sessions and rate limiters, while pure caches often disable disk persistence.",
                importantTakeaways: [
                  "Use Hybrid AOF (`appendfsync everysec` + `aof-use-rdb-preamble yes`) when you need both <= 1s loss and fast restarts.",
                  "Reserve 35–50% spare host RAM for `fork()` Copy-on-Write headroom and disable Linux Transparent Huge Pages.",
                  "Pure ephemeral caches can turn off persistence and rely on Multi-AZ replicas to avoid fork overhead."
                ],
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
                  "Redis replicates asynchronously from Primary to Replicas using an in-memory circular replication backlog (`PSYNC`) so brief disconnects only stream missed offsets instead of a full RDB dump. Protect against split-brain write loss using `min-replicas-to-write` and `WAIT`.",
                mentalModel:
                  "Instead of mailing a full 50 GB encyclopedia every time a follower's Wi-Fi drops for 10 seconds, the Primary checks its rolling clipboard (`repl-backlog-size`) and sends only the missed lines since the follower's last offset.",
                whatItIs:
                  "How Redis keeps replicas in sync and where async replication can lose writes:\n\n" +
                  "1. **Full Sync vs Partial Resync (`PSYNC`)**:\n" +
                  "   • **Full Sync**: A brand-new replica forces the Primary to fork a `BGSAVE` RDB snapshot, transfer the whole dataset, and replay writes buffered during transfer.\n" +
                  "   • **Partial Resync**: After a short blip, the replica sends `PSYNC <replid> <offset>`. If that offset is still inside the Primary's ring buffer (`repl-backlog-size`), Redis sends only the missed delta bytes.\n\n" +
                  "2. **The Default 1 MB Backlog Trap**:\n" +
                  "   • Redis defaults `repl-backlog-size` to just `1mb`, which wraps around in under a second under heavy writes—turning brief network hiccups into repeated full-RDB resync storms. Always size it to `256mb–1gb`.\n\n" +
                  "3. **Async Failover Loss & Split-Brain Protection**:\n" +
                  "   • Suppose a client writes `flash_winner_12`, the Primary replies `OK`, and then crashes 2ms later before replicating to a follower. Sentinel promotes the follower, and `flash_winner_12` disappears.\n" +
                  "   • Set `min-replicas-to-write 1` and `min-replicas-max-lag 10` so an isolated Old Primary refuses new writes once cut off from replicas, and use `WAIT 1 100` on critical paths to block until at least 1 replica confirms receipt.",
                whyItExists:
                  "Tiny replication backlogs wrap quickly during minor network blips and trigger cluster-wide full-RDB resync storms, while unguarded asynchronous primaries continue accepting phantom writes during a network partition.",
                internalWorking:
                  "1. Primary assigns every write a monotonically increasing byte `master_repl_offset` and appends the command to its circular `repl-backlog` buffer.\n" +
                  "2. Replicas maintain a persistent TCP stream, apply incoming commands, and ACK their `offset` every second via `REPLCONF ACK`.\n" +
                  "3. With **PSYNC2**, replicas also store `replid2` and `second_repl_offset` so after a failover, sibling replicas can partial-resync from the newly promoted Primary without a full dump.",
                codeDemo: {
                  language: "bash",
                  code: `# Guard critical flash-sale / lock writes cleanly against isolated split-brain Primary!
min-replicas-to-write 1
min-replicas-max-lag 10
repl-backlog-size 256mb`,
                  explanation: "Forces an isolated Primary with zero healthy replicas reporting within 10s to reject writes, and enlarges the circular backlog to 256 MB so brief reconnects use fast partial `PSYNC`."
                },
                tradeoffs:
                  "• **Advantages:** Asynchronous replication keeps write latency sub-millisecond, and a properly sized `repl-backlog-size` prevents expensive full-sync storms.\n" +
                  "• **Limitations & Pitfalls:** Calling `WAIT 1 100` narrows the async loss window by blocking until 1 replica receives the write, but increases latency and still does not provide Raft/Paxos consensus if both nodes fail before `fsync`.",
                followUpQuestions: [
                  {
                    question: "Does Redis Sentinel or Redis Cluster prevent 100% of split-brain lost writes compared to Raft (`etcd`)?",
                    answer: "No. Redis replication is asynchronous by default (favoring availability and speed). Systems requiring strict linearizable consensus across network partitions should use Raft/Paxos stores like `etcd` or ZooKeeper."
                  },
                  {
                    question: "When should you enable Diskless Replication (`repl-diskless-sync yes`)?",
                    answer: "Enable it on cloud instances with slow EBS disks and fast 10+ Gbps networking: the Primary streams the RDB snapshot straight over the socket to replicas without writing it to local disk first."
                  }
                ],
                usedInProduction:
                  "High-throughput AWS ElastiCache and self-managed Redis clusters configure `repl-backlog-size 256mb+`, `min-replicas-to-write 1`, and `repl-diskless-sync yes`, while backing critical ledgers in PostgreSQL.",
                importantTakeaways: [
                  "Increase `repl-backlog-size` from the tiny 1 MB default to 256 MB–1 GB to avoid full-resync storms.",
                  "Enable `min-replicas-to-write 1` + `min-replicas-max-lag 10` so a partitioned old Primary stops accepting writes.",
                  "`WAIT` reduces async data-loss risk on critical writes, but Redis replication is still not Raft consensus."
                ],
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
                  "When Redis reaches `maxmemory`, `allkeys-lru` evicts least-recently-used keys globally via lightweight random sampling, `allkeys-lfu` drops least-frequently-used keys with time decay, `volatile-ttl` evicts only keys with an expiry, and `noeviction` rejects writes with an OOM error.",
                mentalModel:
                  "Instead of wiring 10 million library books onto a giant moving conveyor belt, a librarian glances at 5 random books, removes the dustiest one, and repeats—achieving nearly exact eviction with zero extra pointer memory.",
                whatItIs:
                  "How Redis chooses which keys to drop when memory fills up:\n\n" +
                  "1. **Four Core Policies (`allkeys-*` vs `volatile-*` vs `noeviction`)**:\n" +
                  "   • **`allkeys-lru`**: Evicts the least recently accessed key across *every* key in Redis. Best default for a dedicated read-through cache.\n" +
                  "   • **`allkeys-lfu`**: Tracks frequency using an 8-bit logarithmic Morris counter plus time decay—protects genuinely hot items from being flushed out by a one-off bulk scan.\n" +
                  "   • **`volatile-lru` / `volatile-ttl`**: Only evicts keys that have an explicit `EXPIRE` TTL set, leaving permanent config keys untouched (watch out: if no keys have a TTL, this behaves like `noeviction`).\n" +
                  "   • **`noeviction`**: Refuses memory-allocating writes with `-OOM` errors instead of dropping data—essential for queues, rate limiters, and locks.\n\n" +
                  "2. **Why Approximated LRU/LFU Saves Gigabytes**:\n" +
                  "   • A true exact LRU list needs 16 bytes of `prev`/`next` pointers per key (~1.6 GB wasted per 100M keys).\n" +
                  "   • Instead, every `redisObject` stores a 24-bit clock/frequency field. When `maxmemory` is reached, Redis samples `maxmemory-samples` (default 5, or 10 for near-exact curves) random keys into a small 16-entry eviction pool and drops the coldest candidate.\n\n" +
                  "3. **Worked Example**:\n" +
                  "   • Never mix job queues (no TTL) and cached product pages (1h TTL) in one Redis set to `allkeys-lru`: a traffic spike will silently evict your permanent job queues!",
                whyItExists:
                  "Choosing the wrong `maxmemory-policy` either causes a cache to reject all new writes once full (`noeviction`) or causes a mixed queue/lock instance to silently delete active locks and jobs (`allkeys-lru`).",
                internalWorking:
                  "1. Every `redisObject` header reserves a 24-bit `lru` field.\n" +
                  "2. In LRU mode, those 24 bits store a coarse last-access timestamp; in LFU mode, 16 bits track last-decrement minutes and 8 bits store a probabilistic Morris frequency counter (`0..255`, initialized at 5 for new keys).\n" +
                  "3. On eviction, Redis draws `maxmemory-samples` keys, ranks them against a 16-slot candidate pool, and removes the single oldest or lowest-frequency entry.",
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
                  explanation: "Configures a 16 GB cache with `allkeys-lfu` and `maxmemory-samples 10`, matching theoretical LFU accuracy closely at negligible extra CPU cost."
                },
                tradeoffs:
                  "• **Advantages:** Approximated sampling saves ~1.6 GB of pointer overhead per 100M keys while staying within ~1% of exact LRU/LFU behavior.\n" +
                  "• **Limitations & Pitfalls:** Under `volatile-*`, if all TTL keys are evicted or none have TTLs, writes start failing with OOM; conversely, `allkeys-*` will drop persistent keys if you share caches with queues.",
                followUpQuestions: [
                  {
                    question: "How does Redis LFU prevent a 6-month-old stale superstar key from camping inside RAM forever?",
                    answer: "Redis splits the 24-bit header into 16 bits for the last-decrement timestamp and 8 bits for the logarithmic Morris counter, decaying a key's frequency score every `lfu-decay-time` minutes it goes unaccessed."
                  },
                  {
                    question: "How does Redis actually delete expired TTL keys even when nobody queries them?",
                    answer: "Redis combines **Lazy Expiration** (deletes an expired key immediately if a client reads it) with **Active Expiration** (10 times per second, samples 20 random TTL keys, deletes expired ones, and repeats immediately if more than 25% were expired)."
                  }
                ],
                usedInProduction:
                  "Shopify and X (Twitter) run `allkeys-lfu` for hot product and timeline caches (resisting one-off crawler scan pollution) while isolating Celery/BullMQ queues and locks onto separate `noeviction` instances.",
                importantTakeaways: [
                  "Use `allkeys-lfu` or `allkeys-lru` for dedicated caches, and `noeviction` for queues, locks, and rate limiters.",
                  "Never mix durable queues/locks and evictable cache keys on the same `allkeys-*` Redis instance.",
                  "Approximated eviction (`maxmemory-samples 5–10`) avoids 16 bytes of doubly-linked-list pointers per key."
                ],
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
                  "Stop Cache Penetration (non-existent IDs) using a Bloom Filter or short-TTL `NULL` markers, prevent Cache Stampede (one expired hot key) with `SingleFlight` coalescing or early refresh, and prevent Cache Avalanche (mass expiry) by adding random jitter to every TTL.",
                mentalModel:
                  "When 100,000 fans refresh an expired scoreboard at the exact same millisecond, they stampede the database. Put one elected scout (`SingleFlight`) through the door to refill the cache while the other 99,999 wait 5 milliseconds for the fresh value.",
                whatItIs:
                  "Three distinct cache failure modes and how to stop each one:\n\n" +
                  "1. **Cache Penetration (Requests for Non-Existent Keys)**:\n" +
                  "   • *What happens*: Attackers or broken clients flood `GET /users/-999`. Every request misses Redis, misses Postgres, and nothing gets cached—hammering the DB continuously.\n" +
                  "   • *Fix*: Check a compact **Bloom Filter** (`RedisBloom`) before hitting DB, or cache a short-lived `\"__NULL__\"` sentinel (`TTL = 60s`) for missing IDs.\n\n" +
                  "2. **Cache Stampede / Breakdown (One Viral Key Expires)**:\n" +
                  "   • *What happens*: A celebrity profile or flash-sale SKU expires while 50,000 concurrent requests arrive, sending 50,000 identical SQL queries to Postgres.\n" +
                  "   • *Fix*: Coalesce concurrent misses per key with in-process **`SingleFlight`** (or a short distributed mutex `SET lock:key 1 NX PX 2000`) so only one worker queries Postgres and refills Redis.\n\n" +
                  "3. **Cache Avalanche (Mass Simultaneous Expiry or Reboot)**:\n" +
                  "   • *What happens*: Pre-warming 500,000 SKUs at midnight with `TTL = 3600s` makes all 500,000 expire at 1:00 AM sharp, slamming the database.\n" +
                  "   • *Fix*: Add random jitter (`SETEX sku:i (3600 + rand(0, 600))`) so expirations spread smoothly over a 10-minute window.",
                whyItExists:
                  "Redis normally absorbs 95%+ of read traffic, so a cache miss storm that exposes the underlying database to raw read scale causes immediate connection-pool exhaustion and cascading outages.",
                codeDemo: {
                  language: "python",
                  code: `import random

def set_with_jitter(key: str, val: str, base_ttl: int = 3600) -> None:
    jitter = random.randint(0, int(base_ttl * 0.15))   # +0..15% spread prevents Avalanche!
    redis_client.setex(key, base_ttl + jitter, val)`,
                  explanation: "Spreads key expirations across a +0–15% jitter window so bulk-warmed keys never expire in one synchronized midnight spike."
                },
                tradeoffs:
                  "• **Advantages:** Bloom Filters stop invalid-ID floods in megabytes of RAM, `SingleFlight` collapses thousands of duplicate DB hits into one, and TTL jitter eliminates synchronized expiry spikes.\n" +
                  "• **Limitations & Pitfalls:** Caching `NULL` rows can waste RAM if attackers invent millions of random fake IDs (prefer Bloom Filters there), and standard Bloom Filters don't support deletions—requiring periodic rebuilds or Counting/Cuckoo filters.",
                followUpQuestions: [
                  {
                    question: "How does Probabilistic Early Recomputation (`XFetch`) eliminate Stampede locks cleanly?",
                    answer: "As a hot key approaches expiration (`remaining_ttl < beta * compute_time * -log(rand())`), one lucky reader proactively recomputes the value in the background and extends the TTL before the key actually expires—preventing stampedes with zero locks."
                  },
                  {
                    question: "How do you maintain Read-After-Write consistency with Cache-Aside?",
                    answer: "Update the primary database first, then `DEL` (do not `SET`) the Redis key so concurrent readers can't overwrite newer state with stale values. In read-replica setups, pair this with a short TTL or CDC invalidation (Debezium)."
                  }
                ],
                usedInProduction:
                  "Go `golang.org/x/sync/singleflight`, Java Caffeine coalescing, Twitter caches, and large e-commerce gateways combine Bloom Filters, `SingleFlight`, and randomized TTL jitter.",
                importantTakeaways: [
                  "Penetration (missing IDs) -> Bloom Filter or short-TTL `NULL` marker.",
                  "Stampede (one hot key expires) -> `SingleFlight` coalescing, mutex lease, or early refresh (`XFetch`).",
                  "Avalanche (many keys expire together) -> Always add random jitter to bulk TTLs."
                ],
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
                  "Redis Pub/Sub is a fire-and-forget broadcast that drops messages for any offline subscriber. Redis Streams stores an append-only log (`XADD`) with consumer groups, explicit acknowledgments (`XACK`), and crash recovery via the Pending Entries List.",
                mentalModel:
                  "Pub/Sub is live AM radio—if your car enters a tunnel for two seconds, that part of the song is gone forever. Redis Streams works like a shared DVR queue that keeps every message and remembers which worker still hasn't finished each task.",
                whatItIs:
                  "When to use Pub/Sub versus Redis Streams:\n\n" +
                  "1. **Redis Pub/Sub (`PUBLISH` / `SUBSCRIBE` — Ephemeral Fan-Out)**:\n" +
                  "   • Redis keeps no history at all—a `PUBLISH` simply pushes bytes to sockets connected at that exact instant.\n" +
                  "   • Great for ephemeral real-time signals like `'Alice is typing...'` across WebSocket pods where missing one ping during a pod restart doesn't matter.\n\n" +
                  "2. **Redis Streams (`XADD` / `XREADGROUP` / `XACK` — Durable Log)**:\n" +
                  "   • Appends entries with monotonic `<ms>-<seq>` IDs into memory (persisted via RDB/AOF if enabled) and supports independent **Consumer Groups**.\n" +
                  "   • Every message delivered via `XREADGROUP ... >` stays tracked in that consumer's **Pending Entries List (PEL)** until the worker calls `XACK`.\n\n" +
                  "3. **Worked Example (Order Receipt Worker Crash)**:\n" +
                  "   • Suppose Worker 2 pulls `order_55` from `orders:stream` and crashes before sending the receipt email. Because `XACK` was never called, `order_55` remains in the PEL, and Worker 1 steals and completes it via `XAUTOCLAIM`.",
                whyItExists:
                  "Teams frequently use Redis Pub/Sub for emails, webhooks, or billing events and then suffer silent, unrecoverable message loss every time a container restarts or a network socket blips.",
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
                  explanation: "`MAXLEN ~ 100000` trims old stream nodes approximately in `O(1)` without counting every entry, while `XREADGROUP` + `XACK` guarantees crashed workers don't lose in-flight events."
                },
                tradeoffs:
                  "• **Advantages:** Pub/Sub delivers ultra-low-latency broadcast with zero storage cost; Streams adds reliable consumer groups, ACKs, and replay inside Redis without operating Kafka.\n" +
                  "• **Limitations & Pitfalls:** Classic `PUBLISH` broadcasts to every node in a Redis Cluster (use Redis 7 `SPUBLISH`/`SSUBSCRIBE` Sharded Pub/Sub to scale), and Streams are bounded by RAM—use Kafka for multi-day terabyte retention.",
                followUpQuestions: [
                  {
                    question: "How does `XAUTOCLAIM` prevent Poison Pill events or dead-worker hangs inside Redis Streams?",
                    answer: "Workers scan for PEL items idle longer than a threshold (for example, 60 seconds) using `XAUTOCLAIM`. If an entry's delivery counter exceeds a limit (such as `> 3`), move it to a dead-letter stream and `XACK` it out of the active queue."
                  },
                  {
                    question: "How did Redis 7 Sharded Pub/Sub (`SSUBSCRIBE`) improve Cluster fan-out scalability?",
                    answer: "Classic `PUBLISH` broadcasts every message across the entire cluster gossip bus even to nodes with zero subscribers. `SPUBLISH` routes messages strictly to the single shard owning that channel's hash slot, scaling throughput linearly."
                  }
                ],
                usedInProduction:
                  "Discord and Slack WebSocket tiers use Pub/Sub / Sharded Pub/Sub for live typing and presence broadcasts, while lightweight microservice pipelines use Redis Streams for reliable `< 100k msg/s` event queues.",
                importantTakeaways: [
                  "Never use Redis Pub/Sub for work that cannot be lost during a disconnect or pod deploy.",
                  "Use Redis Streams (`XREADGROUP` + `XACK` + `MAXLEN ~`) when you need durable consumer groups in RAM.",
                  "In Redis Cluster 7+, prefer Sharded Pub/Sub (`SPUBLISH`/`SSUBSCRIBE`) to avoid cluster-wide broadcast storms."
                ],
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
                  "When a worker reads a message with `XREADGROUP >`, Redis places its ID in that consumer's Pending Entries List (PEL) until `XACK` arrives. Crashed workers' orphaned tasks are reclaimed with `XAUTOCLAIM`, while `MAXLEN ~` caps stream memory.",
                mentalModel:
                  "Think of a restaurant kitchen rail: pulling a ticket moves it onto Chef 2's 'In Progress' clipboard (`PEL`). If Chef 2 leaves mid-shift, the head chef grabs any ticket sitting untouched past 60 seconds (`XAUTOCLAIM`) and hands it to Chef 1.",
                whatItIs:
                  "How Redis Streams handles in-flight tracking, crash recovery, and memory backpressure:\n\n" +
                  "1. **Pending Entries List (`PEL`) Lifecycle**:\n" +
                  "   • Calling `XREADGROUP GROUP workers pod_1 ... STREAMS jobs:stream >` reads brand-new entries and records their IDs (plus delivery timestamp and count) inside `pod_1`'s PEL.\n" +
                  "   • Calling `XACK` removes the ID from the PEL once work finishes.\n\n" +
                  "2. **Crash Recovery (`0` Replay vs `XAUTOCLAIM`)**:\n" +
                  "   • If `pod_1` restarts with the same consumer name, calling `XREADGROUP ... 0` replays `pod_1`'s own unacknowledged PEL entries first before reading new `>` messages.\n" +
                  "   • If `pod_1` is gone permanently (autoscaled down or spot-terminated), healthy `pod_9` runs `XAUTOCLAIM jobs:stream workers pod_9 60000 0-0` to claim entries idle longer than 60 seconds.\n\n" +
                  "3. **Poison Pills & Memory Trimming**:\n" +
                  "   • Check `delivery_count` via `XPENDING`: if a corrupt job crashes 3 workers in a row, copy it to `jobs:dlq` and `XACK` it.\n" +
                  "   • Cap stream RAM with `XADD ... MAXLEN ~ 100000` (approximate trimming), and remember to `XACK` old items—unacknowledged PEL references stay in RAM even if stream entries are trimmed.",
                whyItExists:
                  "Without explicit PEL tracking and `XAUTOCLAIM` ownership handoff, Kubernetes scale-ins and container crashes silently leave half-finished background jobs stranded forever.",
                codeDemo: {
                  language: "python",
                  code: `# Reclaim tasks orphaned > 60s on crashed consumer pods cleanly
next_start, claimed, _ = r.xautoclaim("jobs:stream", "workers", "pod_9", min_idle_time=60_000, count=10)
for msg_id, fields in claimed:
    process_or_route_to_dlq(msg_id, fields)
    r.xack("jobs:stream", "workers", msg_id)`,
                  explanation: "Reclaims any PEL task untouched for over 60 seconds onto `pod_9`, processes it (or sends repeat failures to a DLQ), and calls `XACK` so it doesn't leak in the PEL."
                },
                tradeoffs:
                  "• **Advantages:** Provides reliable at-least-once consumer groups, delivery counters, and fast in-memory crash recovery without running a separate message broker.\n" +
                  "• **Limitations & Pitfalls:** Forgetting to call `XACK` leaks PEL entries in RAM indefinitely even after `MAXLEN ~` trims old stream entries, and overly aggressive `MAXLEN` can trim messages before slow consumers read them.",
                followUpQuestions: [
                  {
                    question: "What happens if `XTRIM` evicts an entry before slow consumers read it?",
                    answer: "Slow consumers simply skip over the trimmed gap and resume from the oldest remaining entry. Size `MAXLEN ~` generously (for example, peak rate × 24 hours) and alert on `XLEN` and `XPENDING` lag."
                  },
                  {
                    question: "Why use `Streams` + Redis over Postgres `SELECT ... FOR UPDATE SKIP LOCKED` for medium queues?",
                    answer: "Redis Streams handles 100k+ ops/sec in memory without Postgres dead-tuple `VACUUM` overhead, whereas Postgres `SKIP LOCKED` is better when queue jobs must commit atomically inside the same SQL transaction as business tables."
                  }
                ],
                usedInProduction:
                  "Python/Node background workers, AI agent SSE replay buffers (`run_events:{run_id}`), and IoT telemetry ingestion buffers use `XREADGROUP` + `XAUTOCLAIM` + `MAXLEN ~`.",
                importantTakeaways: [
                  "Always call `XACK` (even after diverting a poison pill to a DLQ) so the PEL does not leak RAM.",
                  "Run a periodic `XAUTOCLAIM` loop to rescue tasks orphaned by crashed or scaled-in pods.",
                  "Use `XPENDING` delivery counts to break infinite retry loops on corrupt payloads."
                ],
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
                  "Redis Cluster divides the keyspace into 16,384 Hash Slots (`CRC16(key) % 16384`) distributed across Primary nodes, uses `{hash_tag}` braces to keep multi-key commands on the same shard, and handles failover via cluster gossip majority voting.",
                mentalModel:
                  "Instead of `hash(k) % N` (which scrambles almost every key whenever you add one server), Redis permanently divides the keyspace into 16,384 numbered mailboxes (`Master A: 0–5460`, `Master B: 5461–10922`, `Master C: 10923–16383`)—adding a fourth master simply transfers a slice of mailboxes.",
                whatItIs:
                  "How Redis Cluster routes keys, supports multi-key commands, and recovers from node crashes:\n\n" +
                  "1. **16,384 Hash Slots & Smart Clients**:\n" +
                  "   • Every key maps to `CRC16(key) % 16384`. Cluster clients (`Lettuce`, `redis-py`, `ioredis`) cache the `slot -> primary_ip` table locally for direct 1-hop calls.\n" +
                  "   • If slots migrate during resharding, the node replies `-MOVED` (update your cached slot map) or `-ASK` (redirect this one in-flight request while migration finishes).\n\n" +
                  "2. **Co-Locating Multi-Key Commands With `{Hash Tags}`**:\n" +
                  "   • Redis Cluster rejects `MGET`, `MULTI/EXEC`, or Lua scripts touching keys on different shards (`CROSSSLOT` error).\n" +
                  "   • When a key contains `{...}`, Redis hashes **only the substring inside the first curly braces**—so `user:{1001}:profile` and `user:{1001}:roles` both compute `CRC16(\"1001\") % 16384` and land on the same shard.\n\n" +
                  "3. **Gossip & Automatic Failover**:\n" +
                  "   • Nodes exchange gossip pings on port `busPort` (`10000 + clientPort`) carrying a 2 KB slot bitmap (`16,384 bits`). If a Primary goes unreachable, a majority of surviving Primaries mark it `FAIL` and promote its Replica automatically.",
                whyItExists:
                  "A single Redis process is limited to one CPU core for command execution and one machine's RAM. Partitioning across 16,384 slots lets Redis scale past 1M+ ops/sec and terabytes of memory across many nodes.",
                internalWorking:
                  "1. Client computes `slot = CRC16(tagOrKey) & 16383` and sends the command directly to the Primary owning `slot`.\n" +
                  "2. If a reshard moved `slot` to another node, the old Primary returns `-MOVED <slot> <new_ip:port>`, prompting the client to refresh `CLUSTER SLOTS`.\n" +
                  "3. Choosing 16,384 (`2^14`) slots instead of 65,536 keeps the slot-ownership bitmap inside every gossip heartbeat packet at 2 KB instead of 8 KB, since clusters rarely exceed ~1,000 primaries.",
                codeDemo: {
                  language: "bash",
                  code: `# Both keys hash ONLY inside {...} -> guaranteed identical shard slot for atomic Lua / MGET!
SET "user:{1001}:profile" "{name:'Alice'}"
SADD "user:{1001}:roles" "ADMIN"
MGET "user:{1001}:profile" "user:{1001}:roles"   # Succeeds cleanly with zero CROSSSLOT error!`,
                  explanation: "Forces `user:{1001}:profile` and `user:{1001}:roles` onto the same hash slot by hashing only `1001`. Never use a global constant tag like `{all}` or every key in your app will pile onto one shard."
                },
                tradeoffs:
                  "• **Advantages:** Scales memory and write throughput horizontally without a central proxy bottleneck, and handles shard failovers automatically.\n" +
                  "• **Limitations & Pitfalls:** Cross-slot `MGET`, `RENAME`, and Lua scripts fail with `CROSSSLOT` unless keys share a `{hash_tag}`, and careless broad hash tags create hot shards.",
                followUpQuestions: [
                  {
                    question: "What happens if Master Node A crashes in a 3-Master + 3-Replica Cluster?",
                    answer: "The surviving Masters (B and C—a majority quorum) mark Node A as `FAIL` over gossip and elect Node A's standby Replica to take over Node A's slots automatically within seconds."
                  },
                  {
                    question: "Compare Redis Sentinel vs Redis Cluster — when choose Sentinel?",
                    answer: "Choose **Redis Sentinel** when your dataset fits comfortably in one machine's RAM and single-core CPU throughput, because it gives HA failover while allowing unrestricted multi-key `MGET` and Lua scripts across all keys. Upgrade to **Redis Cluster** when RAM or write QPS outgrows one primary."
                  }
                ],
                usedInProduction:
                  "Uber, DoorDash, X (Twitter), and AWS ElastiCache Cluster Mode Enabled deployments shard high-QPS workloads across multi-AZ Redis Cluster nodes using `{tenantId}` or `{userId}` hash tags.",
                importantTakeaways: [
                  "Redis Cluster maps every key to `CRC16(key) % 16384` across 16,384 fixed slots.",
                  "Use granular `{hash_tag}` prefixes whenever `MGET`, `MULTI`, or Lua scripts touch multiple keys.",
                  "16,384 slots keeps every gossip heartbeat slot-bitmap compact at 2 KB."
                ],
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
                  "Single-node `SET key token NX PX` locks with Lua release work well for avoiding duplicate effort, while Redlock tries to acquire a majority across 5 independent Redis masters. Martin Kleppmann points out that any TTL-based lock still fails under long GC pauses unless paired with monotonic fencing tokens.",
                mentalModel:
                  "If Worker 1 freezes in a 15-second JVM GC pause, its 10-second lock expires and Worker 2 gets the lock. When Worker 1 wakes up thinking it still owns the lock, only a numbered ticket (`fencing token`) checked by the database stops Worker 1 from overwriting Worker 2's work.",
                whatItIs:
                  "How Redis distributed locks work and when TTL-based locks aren't enough:\n\n" +
                  "1. **Efficiency Locks (`SET NX PX` + Lua Release)**:\n" +
                  "   • When a duplicate run is harmless (like preventing two pods from rebuilding the same cache or firing the same email reminder twice), a single Redis Primary with `SET lock:k token NX PX 10000` and an ownership-checked Lua `DEL` script is fast and sufficient.\n\n" +
                  "2. **How Redlock Works Across 5 Independent Masters**:\n" +
                  "   • To avoid a single-node failover dropping a lock during async replication, Redlock runs `SET NX PX` against 5 independent non-replicated Redis masters and succeeds only if at least 3 (`N/2 + 1`) accept within a fraction of the TTL.\n\n" +
                  "3. **Martin Kleppmann's Critique & Monotonic Fencing Tokens**:\n" +
                  "   • Redlock still depends on wall-clock time (`TTL` expiry + NTP clock jumps). If Worker 1 pauses for 15s (GC, swap, or network stall), its lock expires and Worker 2 acquires a fresh lock.\n" +
                  "   • **The Fix**: For strict correctness (money, inventory), issue an incrementing **Fencing Token** (`#33` to Worker 1, `#34` to Worker 2) and enforce `WHERE last_fence_token < :token` in PostgreSQL—or use a CP consensus store like `etcd` or ZooKeeper.",
                whyItExists:
                  "Teams often assume a distributed lock in Redis guarantees mutually exclusive database writes, only to discover that GC pauses, clock skew, and async failovers allow two zombie workers to write at once.",
                codeDemo: {
                  language: "sql",
                  code: `-- Downstream Storage Guarding Against GC-Paused Zombie Lock Holders!
UPDATE inventory_ledger
SET balance = balance - 1,
    last_fence_token = :token
WHERE sku_id = 'SKU-99'
  AND last_fence_token < :token;  -- Monotonic guard rejects stale Worker 1 (#33 < #34)!`,
                  explanation: "Enforces monotonic fencing tokens in PostgreSQL so even if Worker 1 wakes up from a long GC pause with stale token `#33`, the database rejects it after Worker 2 committed `#34`."
                },
                tradeoffs:
                  "• **Advantages:** Single-instance Redis locks (or Redisson Watchdog leases) add sub-millisecond coordination for deduplicating cron jobs and cache rebuilds.\n" +
                  "• **Limitations & Pitfalls:** Redlock adds 5-node operational complexity without solving long process pauses or clock jumps; also, Redisson's auto-renewing Watchdog thread can hold a lock forever if a worker hangs in an infinite loop while the watchdog stays alive.",
                followUpQuestions: [
                  {
                    question: "What are the exact 5 steps of the Redlock algorithm across 5 independent Redis Masters?",
                    answer: "1) Record `t_start`. 2) Run `SET NX PX` sequentially across all 5 masters with short timeouts (`5–50ms`). 3) Succeed only if `>= 3` masters accept and `t_elapsed < ttl`. 4) Use `ttl - t_elapsed - clock_drift` as the valid window. 5) On failure, run Lua unlock across all 5 masters."
                  },
                  {
                    question: "Why does Redlock require 5 completely independent masters rather than 1 master + 4 async replicas?",
                    answer: "Because async replicas can miss a newly granted lock if the single master crashes before replicating it, causing a promoted replica to grant the exact same lock to a second client simultaneously."
                  }
                ],
                usedInProduction:
                  "Java teams use Redisson single-cluster locks for scheduled job deduplication, while payment and inventory systems add optimistic SQL version checks (`@Version`) or fencing tokens at the storage layer.",
                importantTakeaways: [
                  "Use single-node `SET NX PX` + Lua token release for efficiency locks where rare duplicates are tolerable.",
                  "Redlock does not protect against long GC pauses or clock jumps on its own.",
                  "For strict correctness on money or inventory, enforce monotonic fencing tokens (or optimistic locking) in the database."
                ],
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
