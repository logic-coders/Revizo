import { Question } from "@/types";

export const redisExpandedPart2: Question[] = [
  {
    id: "redis-exp-1",
    question: "Explain ALL **8 Redis Eviction Policies** (`noeviction`, `allkeys-lru/lfu`, `volatile-*`) and how Redis approximates LRU/LFU in O(1) RAM.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "When Redis hits `maxmemory`, choose cleanly between failing writes (`noeviction`—essential for Queues/Distributed Locks!) vs evicting keys. **`allkeys-lru`** evicts least-recently-used keys across ALL keys (**best general cache!**); **`allkeys-lfu`** tracks Morris counter access frequency (keeps truly hot viral items over one-off scan bursts); **`volatile-lru/lfu/ttl/random`** evicts ONLY keys carrying an explicit `TTL` (letting you mix permanent config keys alongside evictable cache entries in 1 instance—be careful: if NO keys have TTL, volatile policies behave like `noeviction`!). Redis skips expensive full doubly-linked LRU lists to save RAM, instead sampling **`maxmemory-samples 5`** random keys and evicting the oldest/coldest candidate cleanly.",
      whyItExists:
        "Leaving default `noeviction` on an application cache fills RAM to `maxmemory` and starts throwing runtime OOM errors on EVERY `SET` call across your API!",
      whatItIs:
        "Complete `maxmemory-policy` taxonomy and Redis's memory-saving randomized eviction pool algorithm.",
      mentalModel:
        "Instead of chaining 10M keys into heavy prev/next pointers (`16+ bytes/key` wasted!), Redis grabs 5 random keys (`maxmemory-samples`), puts them in a tiny 16-slot candidate pool keeping the stalest timestamp (`LRU`) or lowest frequency (`LFU`), and drops the winner!",
      comparisonTable: {
        title: "Redis maxmemory Eviction Policies",
        headers: ["Policy", "Eligible Keys", "Selection Rule", "Best For"],
        rows: [
          ["noeviction (Default)", "None (rejects writes)", "Returns `-OOM` error on writes", "Rate limiters, Distributed Locks, Queues/Streams"],
          ["allkeys-lru", "ALL keys", "Approx LRU (24-bit idle clock)", "Pure general-purpose read-through cache"],
          ["allkeys-lfu", "ALL keys", "Approx LFU (log freq + decay)", "Heavy-tail traffic / ML embeddings / Hot items"],
          ["volatile-lru / lfu", "ONLY keys WITH `EXPIRE` TTL", "Approx LRU or LFU", "Mixed persistent + TTL cache keys safely"],
          ["volatile-ttl", "ONLY keys WITH TTL", "Shortest remaining TTL first", "Short-lived expiring sessions/tokens"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Pure Cache Configuration (Safe self-healing under load spikes):
maxmemory 8gb
maxmemory-policy allkeys-lfu    # Preserves viral keys against full-table scan churn!
maxmemory-samples 10            # Higher sample accuracy (~near true LRU/LFU) at tiny CPU cost`,
        explanation:
          "Never mix critical Queue/Lock state (`Redis Streams`/`Redlock`) inside the exact same Redis instance configured with `allkeys-lru`—cache bursts could silently evict an active mutex lock!"
      },
      tradeoffs:
        "Raising `maxmemory-samples` from `5` to `10` gives almost exact theoretical LRU/LFU curves while barely using extra CPU.",
      usedInProduction:
        "E-commerce/social CDNs separate **Cache Redis (`allkeys-lfu`)** completely from **Session/Lock/Queue Redis (`noeviction` + AOF)**.",
      importantTakeaways: [
        "Keep **Caches (`allkeys-lru/lfu`)** and **Locks/Queues (`noeviction`)** on separate Redis clusters/instances!",
        "Never use `volatile-*` expecting eviction if most keys don't actually set a TTL."
      ],
      followUpQuestions: [
        {
          question: "How does Redis LFU (`Morris Counter`) pack access frequency into just 8 bits inside the object header?",
          answer: "The 24-bit `lru` field splits into 16 bits for last-decrement timestamp + 8 bits probabilistic logarithmic counter (`0..255` representing millions of hits!) with configurable `lfu-decay-time`!"
        },
        {
          question: "What happens if Redis hits `maxmemory` during an active `MULTI/EXEC` or `Lua` write?",
          answer: "Under `noeviction`, commands allocating memory (`SET`, `LPUSH`, `SADD`) return `-OOM command not allowed when used memory > 'maxmemory'`, while reads (`GET`) and deletes (`DEL`) still succeed!"
        }
      ],
      relatedTopics: [
        { title: "CoW Fork Latency & TTL Expiration", id: "redis-phase2-3" },
        { title: "Caching Strategies & Failure Modes", id: "redis-exp-3" }
      ]
    }
  },
  {
    id: "redis-exp-2",
    question: "Explain **Redis Async Replication (`PSYNC2`), Replication Backlog**, and how to prevent **Full-Resync Replication Storms**.",
    difficulty: "Hard",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Redis Replicas connect asynchronously to the Primary: on transient reconnects, the Replica sends **`PSYNC <replid> <offset>`**. If that offset still sits inside the Primary's circular in-memory **`repl-backlog-size`** ring buffer (default tiny **`1MB`**!), Redis performs a super-fast **Partial Resync** shipping only missed delta bytes! If `repl-backlog-size` overflowed during a 30-second network blip/deploy, Redis triggers a massive **Full Resync** (`BGSAVE` fork -> ship entire 20GB RDB across NIC -> wipe replica RAM & reload!), crashing production clusters (**Replication Storm**)! Always size **`repl-backlog-size 256mb`–`1gb`** cleanly!",
      whyItExists:
        "The tiny default `1MB` replication backlog overflows in <1 second on a 10MB/s write workload—turning tiny network hiccups into repeated 20GB full-RDB resync meltdowns!",
      whatItIs:
        "Partial vs Full replication handshake (`PSYNC2`), circular delta ring buffer sizing, and cascade resync defense.",
      mentalModel:
        "`repl-backlog-size` is the Primary's 'short-term voice recorder' holding recent writes while a Replica briefly unplugs. If your tape holds only `1MB` (`0.1s`!), any quick cable blip forces re-shipping the entire 50GB encyclopedia (`Full Resync`)!",
      codeDemo: {
        language: "text",
        code: `# Critical Replication Stability Tuning (redis.conf):
repl-backlog-size 512mb         # Holds ~512MB write delta across brief network/pod blips!
repl-backlog-ttl 3600           # Keep buffer 1h after all replicas disconnect
client-output-buffer-limit replica 2gb 1gb 120 # Avoid dropping slow replicas mid-BGSAVE!
repl-diskless-sync yes          # Stream RDB directly over socket to replica without slow Primary SSD writes!`,
        explanation:
          "Enabling `repl-diskless-sync yes` bypasses writing the RDB dump onto the Primary's local disk first—critical in cloud/K8s nodes with slow EBS/network disks!"
      },
      tradeoffs:
        "`repl-backlog-size 512mb` reserves 512MB RAM inside the Primary process continuously (count it cleanly inside capacity planning!). Also note `INFO replication` `master_repl_offset` vs replica lag alerts.",
      usedInProduction:
        "AWS ElastiCache and high-throughput Redis clusters enforce large `repl-backlog-size`, diskless replication, and `WAIT` only on strict critical keys (`WAIT numreplicas timeout` pauses client until N replicas ack—NOT 100% Raft consensus, still useful!).",
      importantTakeaways: [
        "Always increase **`repl-backlog-size`** from tiny 1MB default up to `128MB–1GB` depending on write MB/sec × tolerated downtime.",
        "Do NOT point 10 Replicas at one Primary concurrently during auto-scaling—use **cascading replication** or staggered readiness."
      ],
      followUpQuestions: [
        {
          question: "How does **PSYNC2** (Redis 4.0+) avoid full resyncs right after a Replica gets promoted to Primary during failover?",
          answer: "Replicas inherit and remember the old Primary's `replid2 + secondary_offset`, so sibling Replicas reconnecting to the newly promoted Primary still partial-resync cleanly (`0` full RDB dumps)!"
        },
        {
          question: "Does Redis `WAIT 1 1000` guarantee zero data loss on Primary crash?",
          answer: "It greatly narrows the loss window by blocking the caller until 1 replica receives the write, yet doesn't establish consensus persistence unless AOF `appendfsync always` + fencing exist—treat Sentinel/Cluster replication as fast HA, not strongly consistent Paxos."
        }
      ],
      relatedTopics: [
        { title: "Sentinel Split-Brain & 16,384 Hash Slots", id: "redis-phase2-4" },
        { title: "CoW Fork Latency & THP", id: "redis-phase2-3" }
      ]
    }
  },
  {
    id: "redis-exp-3",
    question: "Design **Production Redis Caching**: Handle **Cache Stampede**, **Penetration (`Bloom Filter`)**, **Avalanche (`TTL Jitter`)**, and **Hot Keys (`L1 + Key Salting`)**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Use **Cache-Aside** (`Update DB FIRST -> DEL Cache key` + bounded `TTL + Random Jitter`!). Solve the 4 classic production meltdowns specifically: (1) **Stampede** (hot key expires under 10k req/s): coalesce misses via app-level **Singleflight** or short distributed mutex lease (`SET lock:k 1 NX PX 2000`) while others sleep/read slightly stale; (2) **Penetration** (attacker/bug querying missing ID `-99`): check a compact **RedisBloom (`BF.EXISTS`)** first AND cache short `NULL` sentinel strings (`TTL=60s`); (3) **Avalanche** (all prewarmed keys expire simultaneously): add **`+ random(0..300s)` TTL Jitter**; (4) **Hot Key** (celebrity profile melting 1 shard NIC): put an in-process **L1 Cache (`Caffeine`, 5s TTL)** in front of L2 Redis OR replicate `hot:id#0..7` across shards!",
      whyItExists:
        "Directly tests production Redis resilience beyond trivial `redis.get`/`set` CRUD.",
      whatItIs:
        "End-to-end caching anti-fragility patterns bridging app-layer L1 caches, Redis primitives, and Bloom Filters.",
      mentalModel:
        "Don't let 50,000 fans stampede PostgreSQL simultaneously (`Singleflight`), don't let fake non-existent IDs drill holes straight through your cache (`Bloom + Null-TTL`), and don't force 1 Redis shard to handle Taylor Swift alone (`L1 Caffeine + Hot Key Replication`).",
      codeDemo: {
        language: "text",
        code: `# 1. Cache-Aside Safe Order + Jitter TTL:
SET user:42 "{...json...}" EX 3647    # Base 3600s + random(0..300s) prevents Avalanche!

# 2. Negative Caching against Penetration (missing DB ID):
SETEX user:-999 60 "__NULL__"

# 3. Hot-Key Read Splitting Across Cluster Shards:
# App reads randomly from: product:iphone#{0..7} (hits 8 distinct Redis Cluster shards!)`,
        explanation:
          "Combining `Singleflight` in Go/Java (`Caffeine.get` / `Resilience4j` coalescing) inside each app pod collapses 1,000 concurrent threads into 1 Redis/DB call per pod!"
      },
      tradeoffs:
        "Adding L1 local `Caffeine` (5s TTL) eliminates 95%+ of Hot-Key network traffic onto Redis cleanly, at the trade-off of up to 5 seconds stale divergence across app pods.",
      usedInProduction:
        "Meta, Netflix (`EVCache`), DoorDash, and Cloudflare multi-tier caching architectures.",
      importantTakeaways: [
        "**Stampede** -> Singleflight / Mutex Lease; **Penetration** -> Bloom Filter + Short Null TTL.",
        "**Avalanche** -> Random TTL Jitter; **Hot Keys** -> L1 Local In-Memory Cache + Shard Key Salting."
      ],
      followUpQuestions: [
        {
          question: "How do you discover Hot Keys actively inside a live lagging Redis Cluster?",
          answer: "Run `redis-cli --hotkeys` (when using `allkeys-lfu`, scans keys sampling LFU frequency counters!) or `MONITOR` briefly sampled / `PROXY` metrics—NEVER leave `MONITOR` running continuously in prod (halves throughput!)."
        },
        {
          question: "Why should `Update DB -> Delete Cache` be paired with a fallback TTL or Debezium CDC?",
          answer: "If the process crashes cleanly AFTER DB commit BEFORE deleting the Redis key, stale data stays until TTL expiry—Debezium reading DB binlog asynchronously deletes/updates Redis reliably even on crashes!"
        }
      ],
      relatedTopics: [
        { title: "Redis Caching & Eviction Policies", id: "redis-exp-1" },
        { title: "BigKeys & Hash/Sorted Set Memory", id: "redis-hash-bigkey-1" }
      ]
    }
  },
  {
    id: "redis-exp-4",
    question: "Design **Real-Time Leaderboards (`ZSET`)**, **Session Stores**, **Redis Security (`ACL`, `TLS`, `rename-command`)**, and **Slowlog Diagnostics**.",
    difficulty: "Easy",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "**Leaderboards**: Back gaming/trending ranks with **`ZSET`** (`ZINCRBY` + `ZREVRANGE 0 99 WITHSCORES` + `ZREVRANK` in `O(log N)` using Redis's **SkipList + Hash Table** dual index—break score ties fairly by packing composite `(score << 32) | (MAX - timestamp)`!). **Sessions**: Store user sessions in `HASH` (`HSET` + `EXPIRE`) or compressed `STRING` with sliding TTL renewal (`GETEX key EX 1800` in Redis 6.2+!). **Production Hardening**: Enable **Redis 6+ ACLs** (`per-service user + read/write key patterns ~orders:*`), **TLS**, disable/rename dangerous commands (`FLUSHALL`, `CONFIG`, `KEYS`), bind strictly inside private VPCs, and diagnose tail spikes via **`SLOWLOG GET 20`** + **`--latency-history`**!",
      whyItExists:
        "Combines iconic Redis real-world data-structure blueprints with operational security & latency triage.",
      whatItIs:
        "Production recipes for O(log N) tie-broken Leaderboards, atomic session renewal (`GETEX`), ACL isolation, and `SLOWLOG` debugging.",
      mentalModel:
        "`ZSET` gives instant rank lookups without `ORDER BY score DESC` full-table SQL sorts; `SLOWLOG` acts like Postgres slow-query logs flagging any command exceeding `10ms` (`slowlog-log-slower-than 10000` microseconds)!",
      codeDemo: {
        language: "text",
        code: `# 1. Tie-Broken Gaming Leaderboard (Higher score wins; earliest timestamp wins ties!):
# Score stored as integer double / bit-packed value -> O(log N) lookup!
ZADD lb:season5 9500.99812 "player_alice"
ZREVRANGE lb:season5 0 9 WITHSCORES
ZREVRANK lb:season5 "player_alice"

# 2. Redis 6+ Principle-of-Least-Privilege ACL + Slowlog Audit:
ACL SETUSER billing_app on >strong_pw ~billing:* +@read +@write -@dangerous
CONFIG SET slowlog-log-slower-than 5000   # Log ANY command taking > 5ms!
SLOWLOG GET 10`,
        explanation:
          "Important `SLOWLOG` nuance: `SLOWLOG` measures ONLY pure command execution CPU time inside Redis's event loop—NOT network TCP travel or TLS handshake time!"
      },
      tradeoffs:
        "Remember IEEE-754 64-bit `double` scores inside `ZSET` hold exact integer precision ONLY up to `2^53 (~9 × 10^15)`—keep bit-packed `score + inverted_timestamp` integers safely within 53 bits!",
      usedInProduction:
        "Gaming live rankings, trending feed leaderboards, Spring Session Data Redis, and enterprise ACL multi-tenant isolation.",
      importantTakeaways: [
        "Always check **`SLOWLOG GET`** + **`--bigkeys`** + **`INFO memory`** first when troubleshooting Redis P99 latency spikes.",
        "Use Redis 6+ **ACLs** (`-@dangerous` blocks `KEYS`/`FLUSHALL`/`DEBUG`) and **TLS** instead of shared legacy `requirepass`."
      ],
      followUpQuestions: [
        {
          question: "How does Redis `Sorted Set (ZSET)` achieve BOTH O(1) `ZSCORE` lookup AND O(log N) `ZRANGE` range queries?",
          answer: "When small, Redis stores `ZSET` in a compact `listpack`; once past thresholds (`128` entries / `64B`), Redis pairs a **Hash Table (`member -> score`, O(1) lookup)** with a **SkipList (`sorted scores`, O(log N) rank/range)** sharing pointers to the exact same member objects!"
        },
        {
          question: "Why does `ZRANGEBYSCORE` perform poorly compared to `ZRANGE ... BYSCORE LIMIT` on huge sets without bounds?",
          answer: "Unbounded range fetches returning 100k members serialize megabytes inside the single-threaded event loop (`Big Response Stall`)—always pass `LIMIT offset count` (or cursor-based `ZSCAN`)."
        }
      ],
      relatedTopics: [
        { title: "Single-Threaded Event Loop & I/O Threads", id: "redis-phase2-1" },
        { title: "BigKeys & SkipList Internals", id: "redis-hash-bigkey-1" }
      ]
    }
  }
];
