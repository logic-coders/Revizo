import { Question } from "@/types";

export const redisInternalsAdditions: Question[] = [
  {
    id: "redis-phase2-1",
    question: "How does Redis stay **blazing fast while Single-Threaded** (`Event Loop / epoll`), and what changed with **Redis 6/7 Multi-Threaded I/O**?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Redis hits 100k+ ops/sec on one core because data lives in RAM, an `epoll`/`kqueue` event loop avoids lock and thread-switch overhead, and C structures avoid GC pauses. Redis 6/7 `io-threads` parallelizes socket I/O while keeping command execution single-threaded.",
      whyItExists:
        "Multi-threaded databases spend significant CPU on mutex locks, thread context switches, and cache invalidation. Running commands sequentially on one main thread eliminates locking entirely—though it also means a single slow `O(N)` command blocks every client at once.",
      whatItIs:
        "Why a single-threaded Redis server is so fast and what `io-threads` changes:\n\n" +
        "1. **RAM + Lock-Free C Structures**:\n" +
        "   • Every read and write happens in memory (~100 nanoseconds vs ~10 milliseconds for disk seeks) using C structures (`SDS`, `dict`, `skiplist`, `listpack`) with zero garbage-collection pauses.\n\n" +
        "2. **Non-Blocking `epoll` / `kqueue` Event Loop**:\n" +
        "   • Instead of spawning one OS thread per connection, one event loop multiplexes tens of thousands of sockets and runs ready commands back-to-back without mutexes or thread context switches.\n\n" +
        "3. **Redis 6/7 Multi-Threaded I/O (`io-threads`)**:\n" +
        "   • At high QPS with TLS encryption or large payloads, reading sockets and serializing replies becomes the bottleneck.\n" +
        "   • Enabling `io-threads 4` lets helper threads read/parse requests and write socket replies in parallel across CPU cores, while **actual command execution still runs strictly single-threaded** so `INCR`, `MULTI`, and Lua remain atomic.\n\n" +
        "4. **The Golden Rule (`O(1)` vs `O(N)`)**:\n" +
        "   • Never run blocking `O(N)` commands like `KEYS *` or `DEL` on a 10M-item Set; use incremental `SCAN` and background `UNLINK`.",
      mentalModel:
        "One master chef cooks every dish sequentially in microseconds without ever bumping into coworkers or locking fridge doors, while Redis 6/7 adds extra waiters (`io-threads`) at the counter strictly to take orders and carry finished plates.",
      internalWorking:
        "1. `aeEventLoop` polls OS `epoll`/`kqueue` for readable client sockets.\n" +
        "2. If `io-threads > 1`, Redis assigns batches of readable sockets to I/O worker threads to read bytes and parse RESP commands in parallel.\n" +
        "3. The single main thread executes every parsed command sequentially in memory (zero locks).\n" +
        "4. I/O threads then flush response buffers back to client sockets concurrently.",
      codeDemo: {
        language: "text",
        code: `# redis.conf (Redis 7 High-Throughput Network Tuning):
io-threads 4          # Enables threaded socket parsing/writing on 8-vCPU host (command exec stays 1-thread!)
io-threads-do-reads yes

# NEVER run O(N) blocking scans in production:
# BAD:  KEYS user:*                  (blocks ALL clients while scanning 10M keys!)
# GOOD: SCAN 0 MATCH user:* COUNT 200  (cursor-paginated non-blocking incremental scan!)`,
        explanation:
          "Enables 4 network I/O threads on an 8-vCPU machine while keeping command execution single-threaded, and replaces blocking `KEYS` with cursor-based `SCAN`."
      },
      tradeoffs:
        "• **Advantages:** Zero lock contention, deterministic atomic commands, and fast socket throughput via `io-threads` under TLS or high concurrency.\n" +
        "• **Limitations & Pitfalls:** Command execution is still capped at a single CPU core (~100k–150k ops/sec per instance), and one slow `O(N)` command or Lua loop stalls every connected client—scale horizontally across cores using Redis Cluster.",
      usedInProduction:
        "High-QPS edge caches enable `io-threads` when TLS termination and payload parsing saturate one core, and enforce ACL bans against `KEYS`, `FLUSHALL`, and `DEBUG` commands.",
      importantTakeaways: [
        "Redis executes commands on one thread (lock-free atomicity); `io-threads` only parallelizes socket reads/writes.",
        "Replace `KEYS`, `SMEMBERS`, and `DEL` on large keys with `SCAN`, `SSCAN`, and async `UNLINK`.",
        "When single-core CPU maxes out around 100k–150k ops/sec, shard horizontally with Redis Cluster."
      ],
      followUpQuestions: [
        {
          question: "How does `Valkey` (Linux Foundation fork of Redis) extend threading further in 8.0?",
          answer: "Valkey 8.0 introduces deeper asynchronous multi-threaded I/O prefetching (bringing key memory lines into CPU cache before execution) and dual-channel replication while staying wire-compatible with the Redis RESP protocol."
        },
        {
          question: "How can you run heavy multi-million-item deletions without blocking Redis's main thread?",
          answer: "Use `UNLINK key` instead of `DEL key`. `DEL` frees memory synchronously on the main thread, whereas `UNLINK` detaches the key in `O(1)` and frees memory asynchronously on a background thread."
        }
      ],
      relatedTopics: [
        { title: "Redis Big Keys & Memory Troubleshooting", id: "redis-hash-bigkey-1" },
        { title: "Single-Threaded Pipelining & Lua", id: "redis-phase2-5" }
      ]
    }
  },
  {
    id: "redis-phase2-2",
    question: "Explain Redis **HyperLogLog (`PFADD`)**, **Bitmaps (`SETBIT`)**, and **Geospatial (`GEOADD` / `GEOSEARCH`)** memory-miracle structures.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "HyperLogLog estimates unique counts across 100M+ items in just 12 KB (~0.81% error). Bitmaps pack 1 boolean bit per integer user ID for instant `BITOP` cohort intersections, and Redis GEO indexes `(lon, lat)` coordinates as 52-bit Geohashes inside a Sorted Set.",
      whyItExists:
        "Tracking 50 million daily active users with a standard Redis Set consumes gigabytes of RAM, and running 2D proximity queries in SQL at high QPS slows down dispatch systems—these specialized encodings solve both in megabytes and sub-milliseconds.",
      whatItIs:
        "How these three memory-efficient Redis structures work:\n\n" +
        "1. **HyperLogLog (`PFADD` / `PFCOUNT` — 12 KB Unique Counter)**:\n" +
        "   • Hashes each incoming element into a 64-bit value, uses 14 bits to pick one of 16,384 buckets, and stores the longest run of leading zeros seen in that bucket.\n" +
        "   • Just as flipping 10 heads in a row implies roughly 1,000 coin flips, the harmonic mean across 16,384 buckets estimates unique cardinality within ~0.81% error—using at most **12 KB** whether you add 10,000 or 100,000,000 users!\n\n" +
        "2. **Bitmaps (`SETBIT` / `BITCOUNT` / `BITOP` — 1 Bit per User)**:\n" +
        "   • Built on top of a standard Redis String (up to 512 MB = ~4.29 billion bits), where bit offset `104` represents `user_104`.\n" +
        "   • For 50 million sequential users, one day's active status takes only ~6 MB, and `BITOP AND` computes 7-day retention across two days in milliseconds.\n\n" +
        "3. **Geospatial (`GEOADD` / `GEOSEARCH` — 52-Bit Geohash in ZSET)**:\n" +
        "   • `GEOADD` interleaves `(longitude, latitude)` bits into a 52-bit Geohash integer and inserts it as the score in a regular `ZSET`.\n" +
        "   • `GEOSEARCH` computes bounding Geohash boxes and checks `O(log N)` ranges inside the Sorted Set to return drivers within 3 km.",
      mentalModel:
        "`HyperLogLog` estimates crowd size by checking the rarest coin-flip streak in 12 KB of notes; a `Bitmap` is a giant punch-card with one pinhole per user ID; and `GEO` folds a 2D city map onto a 1D numbered ribbon inside a Sorted Set.",
      internalWorking:
        "1. **HLL**: 16,384 6-bit registers (`16384 * 6 / 8 = 12 KB`) track max trailing/leading zero runs; `PFMERGE` combines multiple days' HLLs cleanly with `max()` per register.\n" +
        "2. **Bitmap**: `SETBIT key offset 1` sets bit `offset % 8` in byte `offset / 8`; `BITOP` runs CPU word-level bitwise ops.\n" +
        "3. **GEO**: Because `GEOADD` stores entries in a standard `ZSET`, standard commands like `ZREM riders:blr rider_7` remove offline drivers directly.",
      codeDemo: {
        language: "bash",
        code: `# 1. HyperLogLog: Track 50M unique article viewers in ONLY 12KB!
PFADD views:2026-12-07:post_99 "user_104" "user_882"
PFCOUNT views:2026-12-07:post_99

# 2. Bitmap: Exact daily active status + 2-day retention intersection (50M users = ~6MB/day!)
SETBIT dau:2026-12-06 104 1
SETBIT dau:2026-12-07 104 1
BITOP AND retained:2days dau:2026-12-06 dau:2026-12-07
BITCOUNT retained:2days

# 3. Geospatial Driver/Restaurant Lookup (Backed by Sorted Set Geohash!):
GEOADD riders:blr 77.5946 12.9716 "rider_7"
GEOSEARCH riders:blr FROMLONLAT 77.59 12.97 BYRADIUS 3 km ASC COUNT 10`,
        explanation:
          "Tracks unique page views in 12 KB via HLL, computes multi-day active retention via bitwise `BITOP AND`, and runs 3 km radius driver queries over a `ZSET`-backed Geohash index."
      },
      tradeoffs:
        "• **Advantages:** Slashes RAM by 100x–1000x compared to storing full user IDs in Sets or running SQL geospatial scans.\n" +
        "• **Limitations & Pitfalls:** HyperLogLog only estimates counts (you cannot check `isMember` or list IDs); Bitmaps allocate zero-padded RAM up to the highest offset, so a sparse `SETBIT k 4000000000 1` immediately allocates ~500 MB!",
      usedInProduction:
        "Analytics dashboards count unique DAU/MAU with HyperLogLog, feature-flag platforms track dense boolean rollouts in Bitmaps, and Swiggy/Uber run nearby rider lookups with `GEOSEARCH`.",
      importantTakeaways: [
        "Need an approximate unique count at massive scale? Use HyperLogLog (fixed 12 KB, ~0.81% error).",
        "Need exact boolean membership and fast `AND`/`OR` intersections for dense integer IDs? Use Bitmaps.",
        "Need nearby radius lookups? `GEOADD`/`GEOSEARCH` stores 52-bit Geohashes directly in a `ZSET`."
      ],
      followUpQuestions: [
        {
          question: "How do you expire individual riders automatically inside a `Redis GEO` Sorted Set?",
          answer: "Redis doesn't support per-member TTLs inside a `ZSET`. Store a separate heartbeat key `heartbeat:rider:{id}` with `TTL=30s` and filter or prune expired riders periodically using `ZREM`."
        },
        {
          question: "Why must you avoid `SETBIT` with random sparse integer offsets like `2_000_000_000`?",
          answer: "Redis allocates a contiguous byte array up to `offset / 8`. Setting a single bit at offset 4 billion immediately allocates ~500 MB of memory—map sparse IDs to dense integers first or use Roaring Bitmaps."
        }
      ],
      relatedTopics: [
        { title: "Redis Strings, SDS & Lists", id: "redis-str-1" },
        { title: "Design Swiggy / Zomato Geo Discovery", id: "sd-hld-case-14" }
      ]
    }
  }
];

export const redisPersistenceHaOpsAdditions: Question[] = [
  {
    id: "redis-phase2-3",
    question: "Trace **Copy-on-Write (`CoW`) Fork Latency Spikes** during RDB/AOF Rewrite, **Memory Fragmentation**, and **Lazy vs Active Key Expiration**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "During `BGSAVE` or `BGREWRITEAOF`, `fork()` shares RAM pages via Copy-on-Write (CoW), so heavy writes copy modified pages—amplified 512x if Linux Transparent Huge Pages (2 MB) are enabled. Redis reaps TTL keys via lazy access checks plus 10/sec random active sampling.",
      whyItExists:
        "Leaving Linux Transparent Huge Pages enabled or filling host RAM above 65% turns routine RDB/AOF snapshots into severe tail-latency stalls or sudden OOM crashes, while memory fragmentation silently wastes gigabytes of unused allocator pages.",
      whatItIs:
        "Three critical Redis memory mechanics under the hood:\n\n" +
        "1. **Copy-on-Write (`CoW`) & Transparent Huge Pages (`THP`)**:\n" +
        "   • When `BGSAVE` calls `fork()`, the OS shares physical memory pages read-only between parent and child.\n" +
        "   • Whenever a client writes to a key, the kernel copies that memory page before mutating it. Normally a page is **4 KB**, but with Linux **THP** enabled, a page is **2 MB**—turning one tiny 10-byte write into a 2 MB copy (`512x` slower and huge RAM spike!).\n" +
        "   • If writes touch every page during a snapshot, Redis can temporarily consume **up to 2x RAM**.\n\n" +
        "2. **Memory Fragmentation (`mem_fragmentation_ratio`)**:\n" +
        "   • `ratio = used_memory_rss / used_memory` (from `INFO MEMORY`).\n" +
        "   • Above `1.5`: `jemalloc` is holding freed holes that can't be returned to the OS—enable `activedefrag yes`.\n" +
        "   • Below `1.0`: the OS is **swapping** Redis pages to disk, destroying sub-millisecond latency!\n\n" +
        "3. **Lazy vs Active TTL Expiration**:\n" +
        "   • **Lazy**: Checks expiration when a client reads a key and deletes it if expired.\n" +
        "   • **Active**: 10 times per second, samples 20 random TTL keys, deletes expired ones, and repeats immediately if > 25% were expired.",
      mentalModel:
        "`fork()` Copy-on-Write is like freezing a photocopy of a ledger while the clerk keeps working—you only photocopy a page when the clerk scribbles on it. Leaving Transparent Huge Pages on forces the clerk to photocopy an entire 512-page binder whenever one line changes.",
      internalWorking:
        "1. Always set `echo never > /sys/kernel/mm/transparent_hugepage/enabled` and `vm.overcommit_memory = 1` on Redis Linux hosts.\n" +
        "2. Keep `maxmemory <= 65%` of host RAM when persistence forks run so CoW spikes never trigger the Linux OOM killer.\n" +
        "3. Active expiration caps each sweep cycle to a few milliseconds so expired-key cleanup never freezes the event loop.",
      codeDemo: {
        language: "text",
        code: `# Mandatory Production OS / Redis Memory Settings:
# 1. Disable Linux Transparent Huge Pages (prevents CoW latency stalls!):
echo never > /sys/kernel/mm/transparent_hugepage/enabled

# 2. Keep maxmemory <= 65% of Host RAM if RDB/AOF snapshots run (leaves CoW + frag headroom!)
# 3. Inspect memory health via INFO MEMORY:
#    mem_fragmentation_ratio > 1.5 -> jemalloc holding freed holes (enable activedefrag yes!)
#    mem_fragmentation_ratio < 1.0 -> Redis SWAPPING to SSD (CRITICAL latency disaster!)`,
        explanation:
          "`mem_fragmentation_ratio = used_memory_rss / used_memory`. Disabling THP avoids 2 MB CoW copies, keeping `maxmemory <= 65%` leaves room for fork CoW, and monitoring fragmentation catches allocator bloat or OS swapping early."
      },
      tradeoffs:
        "• **Advantages:** `activedefrag yes` reclaims fragmented `jemalloc` pages online without restarting Redis, and disabling THP removes CoW latency spikes.\n" +
        "• **Limitations & Pitfalls:** Active defragmentation uses extra background CPU while compacting pages, and if millions of keys expire at the exact same second (> 25% hit rate), repeated active-expiration loops can briefly add latency.",
      usedInProduction:
        "AWS ElastiCache, Redis Enterprise, and Kubernetes Redis operators enforce THP disabled, `vm.overcommit_memory=1`, swap disabled, and host RAM alerts at 70%.",
      importantTakeaways: [
        "Always disable Linux Transparent Huge Pages (`THP`) on Redis hosts to avoid 2 MB CoW stalls.",
        "Keep `maxmemory <= 65%` of host RAM (with `vm.overcommit_memory=1`) when running RDB/AOF forks.",
        "Watch `mem_fragmentation_ratio`: `> 1.5` means fragmentation (`activedefrag yes`); `< 1.0` means catastrophic OS swapping."
      ],
      followUpQuestions: [
        {
          question: "Why does `TTL` expiration not immediately free RAM the exact millisecond a key expires?",
          answer: "Tracking millions of per-key millisecond timers would waste huge CPU and memory. Instead, Redis cleans expired keys lazily when accessed and actively via 10/sec random sampling."
        },
        {
          question: "What happens if `vm.overcommit_memory = 0` on Linux when a 10GB Redis tries to `fork()` on a 16GB machine?",
          answer: "Linux checks worst-case virtual memory reservation and immediately rejects `fork()` with `Cannot allocate memory`, even though Copy-on-Write wouldn't actually duplicate all 10 GB—always set `vm.overcommit_memory = 1`."
        }
      ],
      relatedTopics: [
        { title: "RDB vs AOF Persistence Internals", id: "redis-persist-1" },
        { title: "Caching Eviction Policies (LRU/LFU)", id: "redis-cache-1" }
      ]
    }
  },
  {
    id: "redis-phase2-4",
    question: "Explain **Redis Sentinel Failover vs Split-Brain (`min-replicas-to-write`)** and **Redis Cluster 16,384 Hash Slots (`Hash Tags {id}`)**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Redis Sentinel provides single-primary high availability via quorum failover and stops split-brain writes with `min-replicas-to-write`. Redis Cluster scales RAM and writes across multiple primaries using 16,384 hash slots (`CRC16(key) % 16384`), requiring `{hash_tag}` braces for multi-key commands.",
      whyItExists:
        "During a network partition, clients can keep writing to an isolated old Primary that gets wiped out once Sentinel promotes a replica. Separately, multi-key commands (`MGET`, Lua) that work locally fail with `CROSSSLOT` errors on Redis Cluster without hash tags.",
      whatItIs:
        "How Sentinel stops split-brain loss and how Cluster shards keys across 16,384 slots:\n\n" +
        "1. **Sentinel HA & Split-Brain Protection (`min-replicas-to-write`)**:\n" +
        "   • At least 3 Sentinels monitor a Primary + Replicas; if a quorum agrees the Primary is unreachable, they promote a Replica.\n" +
        "   • **The Split-Brain Trap**: If the old Primary is partitioned with some app servers, clients keep writing to it—and those writes vanish when it rejoins as a replica.\n" +
        "   • **The Fix**: Set `min-replicas-to-write 1` and `min-replicas-max-lag 10` so an isolated Primary stops accepting writes once disconnected from replicas.\n\n" +
        "2. **Redis Cluster: 16,384 Hash Slots (`CRC16(key) % 16384`)**:\n" +
        "   • Each Primary owns a range of slots (for example, Node 1: `0–5460`, Node 2: `5461–10922`, Node 3: `10923–16383`).\n" +
        "   • Smart clients cache the slot map and route commands in 1 hop.\n\n" +
        "3. **Multi-Key Commands With Hash Tags (`{id}`)**:\n" +
        "   • Running `MGET profile:42 cart:42` fails if the two keys hash to different shards (`CROSSSLOT`).\n" +
        "   • Wrapping the user ID in braces (`profile:{42}` and `cart:{42}`) makes Redis hash only `\"42\"`, co-locating both keys on the exact same slot.",
      mentalModel:
        "Sentinel is a standby backup generator behind one main server (with a cutoff switch so an isolated server stops taking orders). Redis Cluster splits the library across 16,384 numbered shelves in multiple rooms—`{42}` acts like a rubber band tying two folders onto the exact same shelf.",
      internalWorking:
        "1. Only the substring inside the *first* `{...}` is fed into `CRC16(tag) & 16383` (unless empty `{}`—then the whole key is hashed).\n" +
        "2. Redis chose `16,384` slots (`2^14`) so every cluster gossip heartbeat packet carries a compact 2 KB slot bitmap rather than 8 KB for 65,536 slots.\n" +
        "3. During live resharding, the source node returns `-ASK` for keys already migrated and `-MOVED` once the slot finishes transferring.",
      codeDemo: {
        language: "text",
        code: `# 1. Prevent Sentinel Split-Brain Silent Write Loss (redis.conf):
min-replicas-to-write 1
min-replicas-max-lag 10   # Primary pauses writes if NO replica pinged within 10s!

# 2. Redis Cluster Multi-Key Co-Location with Hash Tags ({...}):
# FAILS on Cluster:  MGET profile:42 cart:42      -> CROSSSLOT error!
# WORKS on Cluster:  MGET profile:{42} cart:{42}  -> Both hash CRC16("42") % 16384 to exact same shard!`,
        explanation:
          "`min-replicas-to-write 1` fences an isolated Primary during a network split, while `{42}` guarantees `profile:{42}` and `cart:{42}` land on the same Cluster shard so `MGET` and Lua scripts succeed."
      },
      tradeoffs:
        "• **Advantages:** Sentinel keeps multi-key semantics simple for single-node datasets, while Cluster scales RAM and write QPS linearly across shards.\n" +
        "• **Limitations & Pitfalls:** Setting `min-replicas-to-write 1` refuses writes if *all* replicas go down (choosing consistency over availability), and broad hash tags like `{all}` destroy Cluster load balancing by forcing every key onto one shard.",
      usedInProduction:
        "AWS ElastiCache and Azure Managed Redis deploy Cluster Mode Enabled with 3+ primary shards across Availability Zones, using granular `{userId}` or `{tenantId}` hash tags and `min-replicas-to-write 1`.",
      importantTakeaways: [
        "Configure `min-replicas-to-write 1` and `min-replicas-max-lag 10` to limit split-brain write loss.",
        "Use granular `{hash_tag}` braces when `MGET`, `MULTI`, or Lua scripts touch multiple keys in Redis Cluster.",
        "16,384 slots keeps the cluster gossip bitmap small (2 KB) while comfortably supporting up to ~1,000 primaries."
      ],
      followUpQuestions: [
        {
          question: "What happens if a client queries Shard A for a key that just migrated to Shard B during live Redis Cluster resharding?",
          answer: "Shard A replies with `-MOVED <slot> <newIP:port>` (or `-ASK` if migration is still in progress), and Cluster-aware clients like Lettuce or Jedis automatically update their slot map and retry on Shard B."
        },
        {
          question: "Why does `redlock` NOT depend on Redis Cluster slot sharding cleanly?",
          answer: "Redlock requires N completely independent, non-replicated Redis masters (typically 5 separate nodes) so a majority vote survives single-node crashes—Redis Cluster shards only cover subsets of slots and replicate asynchronously."
        }
      ],
      relatedTopics: [
        { title: "Redis Clustering & Sharding", id: "redis-cluster-1" },
        { title: "Distributed Locks & Fencing", id: "redis-redlock-1" }
      ]
    }
  },
  {
    id: "redis-phase2-5",
    question: "Compare **Pipelining vs `MULTI/EXEC` Transactions vs Atomic Lua Scripts (`EVALSHA`)**—plus **Production Rate Limiter & Hot Key Fixes**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Pipelining sends multiple independent commands in one network round-trip (cutting latency 10x), `MULTI/EXEC` runs queued commands back-to-back without rollback, and Lua scripts (`EVALSHA`) execute read-check-write logic atomically inside Redis in a single step.",
      whyItExists:
        "Running 50 sequential commands one-by-one wastes 50 network round-trips, while assuming `MULTI/EXEC` rolls back like a SQL transaction or running read-then-write in application code creates silent race conditions and partial state bugs.",
      whatItIs:
        "How Redis batching and atomicity mechanisms differ:\n\n" +
        "1. **Pipelining (1 Round-Trip, Not Atomic)**:\n" +
        "   • Packs 50 independent commands (`GET a`, `GET b`, `INCR c`) into one TCP flush so you pay 1 network RTT instead of 50.\n" +
        "   • Other clients' commands can still interleave between your pipelined commands.\n\n" +
        "2. **`MULTI / EXEC` (+ `WATCH` Optimistic Locking, No Rollback)**:\n" +
        "   • Queues commands and runs them sequentially without interleaving. Pair with `WATCH key` before `MULTI` to abort cleanly if another client modifies `key` before `EXEC`.\n" +
        "   • **Critical trap**: If command #2 hits a runtime error (such as `INCR` on a string), Redis **does not roll back** command #1—it skips only the failing command and runs #3.\n\n" +
        "3. **Lua Scripts (`EVALSHA`) & Redis 7 Functions (Atomic + Branching)**:\n" +
        "   • Executes `read -> if/else -> write` completely atomically inside Redis's single-threaded loop in 1 RTT—no `WATCH` retry loops needed.\n" +
        "   • Mitigate hot keys with an L1 local cache (Caffeine) or key salting (`key#0..N`), and cache stampedes with `SingleFlight`.",
      mentalModel:
        "**Pipeline** = mailing 50 postcards in one envelope (`1` trip, no guarantees on what happens between them). **`MULTI/EXEC`** = sealing 3 instructions in a folder (`all run together, no undo if step #2 fails`). **Lua** = running a miniature program inside the bank vault with the door locked.",
      internalWorking:
        "1. Clients register Lua scripts once with `SCRIPT LOAD` and invoke them by 40-char SHA-1 via `EVALSHA` to avoid resending script text every call.\n" +
        "2. In Redis Cluster, every key touched by a Lua script must be passed in `KEYS[...]` and hash to the same slot (using `{hash_tag}`).\n" +
        "3. Redis 7 **Functions** (`FUNCTION LOAD`) replace volatile `SCRIPT LOAD` caches by persisting functions in RDB/AOF and replicating them to replicas.",
      comparisonTable: {
        title: "Pipelining vs MULTI/EXEC vs Lua Scripts",
        headers: ["Mechanism", "Round Trips", "Interleaving by Other Clients?", "Conditional Logic (`if/else`)?"],
        rows: [
          ["Pipelining", "1 RTT", "Yes (interleaves freely)", "No"],
          ["WATCH + MULTI/EXEC", "1–2 RTTs", "No (executes atomically; retries if `WATCH` key changed!)", "Only via client `WATCH` retry loops"],
          ["Lua (`EVALSHA`)", "1 RTT", "No (**100% atomic** single-threaded execution!)", "**Yes!** Read, branch & mutate cleanly server-side"]
        ]
      },
      codeDemo: {
        language: "lua",
        code: `-- Atomic Sliding-Window Rate Limiter inside ONE Redis Lua Script (EVALSHA):
-- KEYS[1] = "rl:user_42", ARGV = [now_ms, window_ms, max_requests, req_uuid]
redis.call("ZREMRANGEBYSCORE", KEYS[1], 0, tonumber(ARGV[1]) - tonumber(ARGV[2]))
local count = redis.call("ZCARD", KEYS[1])
if count < tonumber(ARGV[3]) then
    redis.call("ZADD", KEYS[1], ARGV[1], ARGV[4])
    redis.call("PEXPIRE", KEYS[1], ARGV[2])
    return 1 -- Allowed
end
return 0     -- HTTP 429 Too Many Requests`,
        explanation:
          "Trims expired timestamps, checks `ZCARD`, and inserts the new request inside a single atomic Redis tick via `EVALSHA`, making sliding-window rate limiting completely race-free."
      },
      tradeoffs:
        "• **Advantages:** Pipelining cuts bulk RTT latency 10x–20x, and `EVALSHA`/Redis Functions give race-free conditional mutations in one round-trip.\n" +
        "• **Limitations & Pitfalls:** Slow loops inside a Lua script block the entire single-threaded Redis server (hitting the 5s `lua-time-limit` `-BUSY` state)—keep Lua scripts `O(1)` or tiny bounded `O(log N)`.",
      usedInProduction:
        "Stripe rate limiters, BullMQ/Sidekiq job queues, and distributed token-bucket quotas run pre-loaded `EVALSHA` Lua scripts or Redis 7 Functions.",
      importantTakeaways: [
        "Redis `MULTI/EXEC` does not support SQL-style rollback on runtime errors during `EXEC`.",
        "Use Pipelining for independent bulk reads/writes, and `EVALSHA` Lua (or Redis 7 Functions) for atomic read-modify-write logic.",
        "Keep Lua scripts fast and bounded so they never stall Redis's single main thread."
      ],
      followUpQuestions: [
        {
          question: "How do Redis 7 **Functions (`FUNCTION LOAD`)** improve over classic `EVAL` / `EVALSHA` Lua scripts?",
          answer: "Classic `SCRIPT LOAD` scripts live only in volatile RAM and disappear on failover or restart (forcing clients to handle `-NOSCRIPT`). Redis 7 Functions persist inside RDB/AOF and replicate automatically to replicas like database stored procedures."
        },
        {
          question: "Why can't Lua scripts mutate random keys calculated dynamically at runtime inside Redis Cluster?",
          answer: "Redis Cluster validates that all declared `KEYS[...]` hash to the same slot before starting the script. Reading or writing undeclared dynamic keys breaks single-shard slot routing."
        }
      ],
      relatedTopics: [
        { title: "Single-Threaded Event Loop", id: "redis-phase2-1" },
        { title: "Caching Strategies & Failure Modes", id: "sd-cache-extra-1" }
      ]
    }
  }
];
