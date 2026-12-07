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
        "Redis serves commands at **100,000+ ops/sec** on a single core because: (1) all data sits in **RAM** (~100ns vs 10ms disk seek), (2) an **`epoll`/`kqueue` I/O Multiplexer Event Loop** processes thousands of sockets sequentially without thread-context-switch or mutex locking overhead, and (3) C data structures (`SDS`, `dict`, `skiplist`, `listpack`) avoid GC pauses. Starting in **Redis 6.0+**, optional **I/O Threads (`io-threads 4`)** parallelize **socket read/parse & reply serialization** across cores—while **command execution itself stays strictly single-threaded** so atomicity (`INCR`, Lua, `MULTI`) remains completely lock-free!",
      whyItExists:
        "Explains *why* blocking O(N) commands (`KEYS *`, `SMEMBERS` on a 1M-item Set, huge `HGETALL`) freeze ALL other connected microservices simultaneously!",
      whatItIs:
        "Single-threaded lock-free command execution paired with non-blocking OS socket multiplexing and Redis 6/7 threaded network I/O.",
      mentalModel:
        "One lightning-fast master chef executes every dish (`RAM lookup`) sequentially in microseconds without bumping into coworkers (`zero mutexes!`), while Redis 6/7 adds helper waiters (`I/O threads`) purely to take orders and carry plates at the doors.",
      codeDemo: {
        language: "text",
        code: `# redis.conf (Redis 7 High-Throughput Network Tuning):
io-threads 4          # Enables threaded socket parsing/writing on 8-vCPU host (command exec stays 1-thread!)
io-threads-do-reads yes

# NEVER run O(N) blocking scans in production:
# BAD:  KEYS user:*                  (blocks ALL clients while scanning 10M keys!)
# GOOD: SCAN 0 MATCH user:* COUNT 200  (cursor-paginated non-blocking incremental scan!)`,
        explanation:
          "Because command execution is strictly single-threaded, one slow `KEYS *` or un-bounded `LRANGE 0 -1` queues up every microservice behind it until timeouts cascade!"
      },
      tradeoffs:
        "Since one Redis process executes commands on **1 CPU core**, scale past ~100k–150k ops/sec CPU ceiling by sharding across **Redis Cluster** (multiple shards across multiple cores/nodes).",
      usedInProduction:
        "High-throughput edge caches enable `io-threads` when TLS encryption + large JSON parsing bottlenecks network throughput, and enforce CI/CD lint bans on `KEYS` / `FLUSHALL`.",
      importantTakeaways: [
        "Command execution in Redis is **single-threaded & atomic** (no locks needed!); Redis 6/7 `io-threads` offload **socket read/write parsing**, not execution.",
        "Always replace O(N) `KEYS *` / `SMEMBERS` / `HGETALL` on large sets with incremental `SCAN` / `SSCAN` / `HSCAN`."
      ],
      followUpQuestions: [
        {
          question: "How does `Valkey` (Linux Foundation fork of Redis) extend threading further in 8.0?",
          answer: "Valkey 8.0 builds deeper asynchronous multi-threaded I/O prefetching and dual-channel replication while keeping backward compatibility with the Redis RESP protocol."
        },
        {
          question: "How can you run heavy multi-million-item deletions without blocking Redis's main thread?",
          answer: "Use **`UNLINK key`** instead of **`DEL key`**! `DEL` frees huge BigKey memory synchronously on the main thread; `UNLINK` unlinks the key instantly (`O(1)`) and frees memory lazily on a background bio thread."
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
        "**HyperLogLog (`HLL`)** estimates unique set cardinality (e.g., 'how many unique DAU visited `/checkout` today?') across **100M+ users using only a fixed `12 KB`** per key (`~0.81%` standard error!) instead of gigabytes of `SET` RAM. **Bitmaps** pack 1 bit per user ID inside a plain String (`512MB` supports **4 billion booleans**!), giving instant `O(1)` daily active user checks and ultra-fast `BITOP AND` retention intersection across days! **Redis GEO** encodes `(lat, lng)` into 52-bit **Geohash** scores inside a standard **Sorted Set (`ZSET`)**, unlocking `O(log N)` radius searches (`GEOSEARCH`)!",
      whyItExists:
        "Interviewers ask how to count 50M unique daily page visitors or 7-day retention cohorts in real time without blowing Redis RAM budgets.",
      whatItIs:
        "Probabilistic, bit-packed, and space-filling Geohash encodings layered over Redis's compact core structures.",
      mentalModel:
        "`HLL` uses trailing-zero bit probability math to count 100M unique visitors inside 12KB (a single email attachment!). `Bitmap` is a giant attendance punch-card (`1 bit = 1 userId`). `GEO` flattens 2D GPS maps onto a 1D Z-curve integer inside a Sorted Set!",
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
          "Because `GEOADD` literally writes a regular Sorted Set (`ZSET`), deleting an offline rider works with `ZREM riders:blr rider_7`!"
      },
      tradeoffs:
        "**HyperLogLog** cannot return *which* exact IDs are in the set (`isMember()` impossible)—only approximate unique count (`±0.81%`). **Bitmaps** waste memory if `userIds` are sparse random UUIDs instead of dense auto-incremented integers (map UUIDs first or use Roaring Bitmaps).",
      usedInProduction:
        "Analytics counters (`DAU`/`MAU` HLL), Swiggy/Uber live rider radius search (`GEOSEARCH`), and feature-flag user rollouts (`Bitmaps`).",
      importantTakeaways: [
        "Need **approximate unique count** at 100M scale -> **HyperLogLog** (`12 KB` max!).",
        "Need **exact boolean membership + fast AND/OR intersections** for dense IDs -> **Bitmap**."
      ],
      followUpQuestions: [
        {
          question: "How do you expire individual riders automatically inside a `Redis GEO` Sorted Set?",
          answer: "`Redis GEO` doesn't support per-member TTL natively (`EX` applies only to the whole key)—store `heartbeat:rider:{id}` with `TTL=30s` and filter/prune stale members periodically via background `ZREM`!"
        },
        {
          question: "Why must you avoid `SETBIT` with random sparse integer offsets like `2_000_000_000`?",
          answer: "Redis allocates contiguous zero-padded bytes up to the highest bit offset—1 single `SETBIT k 4000000000 1` immediately allocates ~500MB of RAM!"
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
        "During `BGSAVE` (RDB) or `BGREWRITEAOF`, Redis calls OS `fork()` so a child process snapshots memory without stopping reads/writes. Thanks to OS **Copy-on-Write (`CoW`)**, parent and child share identical physical RAM pages *until* a client mutates a key—forcing the kernel to copy that 4KB memory page (or massive **2MB Transparent HugePage `THP`**!). If heavy writes touch 100% of pages mid-snapshot, RAM usage temporarily **DOUBLES (`2x`)** triggering Linux OOMKill or latency stalls! Separately, Redis expires TTL keys via **Lazy Deletion** (checked on access) + **Active Random Sampling** (10 times/sec sampling 20 keys; repeats immediately if >25% expired!).",
      whyItExists:
        "Explains why disabling Linux **Transparent Huge Pages (`THP = never`)** and reserving 30–50% spare OS RAM is mandatory in every production Redis checklist.",
      whatItIs:
        "OS virtual-memory Copy-on-Write amplification (`THP`), jemalloc fragmentation recovery (`activedefrag`), and probabilistic TTL reaping.",
      mentalModel:
        "CoW `fork()` is like photographing a ledger: you freeze one photocopy (`child`) while the clerk keeps working—only copying pages the clerk actually scribbles onto. Leaving **Transparent Huge Pages** on makes every tiny 10-byte write copy an entire 2MB sheet instead of 4KB (`512x` worse latency & RAM!).",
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
          "`mem_fragmentation_ratio = used_memory_rss / used_memory`. Ratio `< 1.0` means OS is swapping Redis RAM pages onto disk, destroying latency!"
      },
      tradeoffs:
        "`activedefrag yes` smoothly reclaims fragmented memory holes online inside jemalloc yet uses small background CPU when fragmentation exceeds thresholds.",
      usedInProduction:
        "AWS ElastiCache, Redis Enterprise, and self-hosted K8s Redis clusters run with THP disabled, `vm.overcommit_memory=1`, and memory alarms at 70%.",
      importantTakeaways: [
        "Always disable Linux **Transparent Huge Pages (`THP`)** on Redis hosts.",
        "If `used_memory` grows endlessly despite unused TTL keys, verify why active sampling can't keep up (or ensure `maxmemory-policy` like `allkeys-lru` / `volatile-lru` is active!)."
      ],
      followUpQuestions: [
        {
          question: "Why does `TTL` expiration not immediately free RAM the exact millisecond a key expires?",
          answer: "Checking millions of exact timers per millisecond would kill CPU; **Lazy Expiration** cleans it if read again, and **Active Sampling** sweeps batches 10x/sec cleanly."
        },
        {
          question: "What happens if `vm.overcommit_memory = 0` on Linux when a 10GB Redis tries to `fork()` on a 16GB machine?",
          answer: "`fork()` fails immediately with `Cannot allocate memory` even though Copy-on-Write won't actually touch all 10GB—always set `vm.overcommit_memory = 1`!"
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
        "**Redis Sentinel** monitors a Primary + Replicas (`>= 3` odd Sentinels quorum) and auto-promotes a healthy replica on Primary crash (**HA, single-node write scale**). Because Redis replicates **asynchronously**, prevent **Split-Brain data loss** (clients still writing to an isolated Old Primary during network split!) using `min-replicas-to-write 1` + `min-replicas-max-lag 10` (Old Primary refuses writes cleanly once disconnected from replicas!). **Redis Cluster** scales **both RAM and Writes horizontally** by partitioning the keyspace across **16,384 Hash Slots (`CRC16(key) % 16384`)** owned by different Primary shards! Crucial rule: multi-key commands (`MGET`, Lua, `MULTI`) fail across distinct shards (`CROSSSLOT` error) unless keys share a **Hash Tag `{user:42}`** (`user:{42}:profile`, `user:{42}:cart` hash strictly via `42` onto the same slot!).",
      whyItExists:
        "Multi-key `MGET` or Lua scripts work cleanly on standalone Redis locally and suddenly throw **`CROSSSLOT Keys in request don't hash to the same slot`** when deployed to Redis Cluster!",
      whatItIs:
        "Replication split-brain safeguards (`min-replicas-to-write`) alongside decentralized 16,384-slot consistent cluster sharding.",
      mentalModel:
        "Sentinel = keeping backup generators ready behind ONE primary server. Cluster = splitting your library across 16,384 numbered shelves distributed over 10 primary rooms (`CRC16(key) % 16384`). Adding `{tag}` forces two related files onto the exact same shelf!",
      codeDemo: {
        language: "text",
        code: `# 1. Prevent Sentinel Split-Brain Silent Write Loss (redis.conf):
min-replicas-to-write 1
min-replicas-max-lag 10   # Primary pauses writes if NO replica pinged within 10s!

# 2. Redis Cluster Multi-Key Co-Location with Hash Tags ({...}):
# FAILS on Cluster:  MGET profile:42 cart:42      -> CROSSSLOT error!
# WORKS on Cluster:  MGET profile:{42} cart:{42}  -> Both hash CRC16("42") % 16384 to exact same shard!`,
        explanation:
          "Only the substring inside the FIRST `{...}` participates in `CRC16` hashing—keep hash tags granular (`user_id`, NEVER one global `{all}` tag which breaks sharding!)."
      },
      tradeoffs:
        "Why did Redis Cluster pick **16,384 (`2^14`)** slots instead of 65,536? Cluster heartbeat packets carry a full slot bitmap on every gossip ping—`16,384 bits = 2 KB` bitmap vs `8 KB` (fast gossip + few clusters exceed 1,000 primary nodes!).",
      usedInProduction:
        "AWS ElastiCache / Azure Managed Redis run **Cluster Mode Enabled** (`>= 3` primary shards + replicas across AZs) for high-QPS systems.",
      importantTakeaways: [
        "Set **`min-replicas-to-write 1`** + **`min-replicas-max-lag 10`** to limit Split-Brain write loss under network partitions.",
        "Always use **`{hash_tag}`** keys whenever Lua scripts, `MULTI/EXEC`, or `MGET` touch multiple keys inside **Redis Cluster**."
      ],
      followUpQuestions: [
        {
          question: "What happens if a client queries Shard A for a key that just migrated to Shard B during live Redis Cluster resharding?",
          answer: "Shard A replies with `-MOVED <slot> <newIP:port>` (or `-ASK` mid-migration), and smart Cluster clients (Lettuce / Jedis) transparently update their slot routing table and retry!"
        },
        {
          question: "Why does `redlock` NOT depend on Redis Cluster slot sharding cleanly?",
          answer: "Redlock requires N **completely independent** standalone Redis masters (e.g., 5 separate non-replicated nodes), NOT shards or async primary-replica replication!"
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
        "**Pipelining** batches N independent commands in 1 TCP packet round-trip (`10x–20x` speedup eliminating RTT!), yet other clients can interleave between commands. **`MULTI/EXEC`** queues commands into one **atomic sequential batch** (`optimistic CAS` via `WATCH` if reading-before-writing—NOTE: **Redis `MULTI` does NOT roll back earlier commands if one fails mid-`EXEC`!**). **Lua Scripts (`EVAL` / `EVALSHA`)** execute multi-step conditional logic (`read -> compute -> write`) **100% atomically inside the single-threaded Redis engine** with zero `WATCH` retry failures! Mitigate **Hot Keys** via L1 local app cache (`Caffeine`) + Key Splitting (`key#0..N`) and **Stampedes** via Singleflight.",
      whyItExists:
        "Candidates frequently confuse Redis `MULTI/EXEC` with SQL ACID rollback transactions—catching the missing rollback + `WATCH` optimistic CAS pattern is crucial.",
      whatItIs:
        "Round-trip batching (`Pipeline`), optimistic batching (`WATCH` + `MULTI`), and atomic in-server scripting (`Lua`/`Redis Functions`).",
      mentalModel:
        "**Pipeline** = stuffing 50 letters into one FedEx box (`1` trip, zero conditional branching). **`MULTI/EXEC`** = sealing 3 instructions in an envelope (`all run back-to-back, NO rollback if instruction #2 hits wrong type!`). **Lua** = running a miniature smart program right inside the bank vault while locking the door!",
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
          "Because the entire script runs atomically in a single Redis tick (`EVALSHA` caches SHA-1 bytecode server-side!), concurrent workers NEVER race between `ZCARD` and `ZADD`."
      },
      tradeoffs:
        "Never write slow loops inside Lua scripts (`5-second timeout` triggers `-BUSY` errors locking out EVERY client on Redis!); keep Lua scripts O(1) or tiny bounded O(log N) operations.",
      usedInProduction:
        "Stripe rate limiting, BullMQ/Sidekiq job queues, and distributed token-bucket quotas run via pre-loaded **`EVALSHA` Lua / Redis 7 Functions**.",
      importantTakeaways: [
        "Redis `MULTI/EXEC` **does NOT support SQL-style rollback** on runtime type errors during `EXEC`—syntax errors abort `EXEC` cleanly, runtime errors skip ONLY the failing command.",
        "Prefer **`EVALSHA` Lua** for atomic read-modify-write invariants, **Pipelining** for high-throughput bulk fetches (`10x` latency cut!)."
      ],
      followUpQuestions: [
        {
          question: "How do Redis 7 **Functions (`FUNCTION LOAD`)** improve over classic `EVAL` / `EVALSHA` Lua scripts?",
          answer: "Classic `SCRIPT LOAD` scripts live ephemerally in volatile RAM (vanishing on restart/failover unless clients handle `-NOSCRIPT`!); **Redis 7 Functions** persist in RDB/AOF and replicate automatically to replicas like first-class stored procedures!"
        },
        {
          question: "Why can't Lua scripts mutate random keys calculated dynamically at runtime inside Redis Cluster?",
          answer: "Redis Cluster checks declared `KEYS[...]` slots BEFORE launching the Lua script so it can verify same-shard routing cleanly; accessing undeclared dynamic keys breaks Cluster slot guarantees."
        }
      ],
      relatedTopics: [
        { title: "Single-Threaded Event Loop", id: "redis-phase2-1" },
        { title: "Caching Strategies & Failure Modes", id: "sd-cache-extra-1" }
      ]
    }
  }
];
