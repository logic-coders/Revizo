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
        "Redis offers 8 eviction policies: `noeviction` returns OOM on writes, `allkeys-*` (`lru`, `lfu`, `random`) evicts any key, and `volatile-*` (`lru`, `lfu`, `ttl`, `random`) evicts only keys with a TTL. To save RAM, Redis approximates LRU/LFU by sampling random keys.",
      whyItExists:
        "Leaving the default `noeviction` setting on a general cache causes API writes to throw OOM errors as soon as memory fills, while putting `allkeys-lru` on a Redis storing queues or distributed locks can silently delete active locks during a traffic surge.",
      whatItIs:
        "All 8 `maxmemory-policy` options and how Redis approximates eviction in `O(1)` memory:\n\n" +
        "1. **The 8 Eviction Policies**:\n" +
        "   • **`noeviction` (Default)**: Rejects writes (`-OOM`) once `maxmemory` is reached. Use for queues, Streams, rate limiters, and locks.\n" +
        "   • **`allkeys-lru`**: Drops least recently accessed keys across all keys—best general cache default.\n" +
        "   • **`allkeys-lfu`**: Tracks frequency with a Morris counter + time decay (`lfu-decay-time`)—prevents one-off bulk scans from flushing hot items.\n" +
        "   • **`allkeys-random`**: Evicts any random key (useful when all keys have uniform access probability).\n" +
        "   • **`volatile-lru` / `volatile-lfu` / `volatile-ttl` / `volatile-random`**: Evict only keys that have an `EXPIRE` TTL set (`volatile-ttl` drops keys closest to expiring). If no keys have a TTL, these behave like `noeviction`.\n\n" +
        "2. **How Redis Approximates LRU/LFU Without Linked Lists**:\n" +
        "   • Maintaining an exact doubly-linked LRU list costs 16 bytes of pointers per key (~1.6 GB per 100M keys).\n" +
        "   • Instead, Redis packs a 24-bit idle-clock or LFU Morris counter inside every `redisObject` header, samples `maxmemory-samples` (default 5, or 10 for near-exact results) random keys into a small 16-entry pool, and evicts the coldest key.",
      mentalModel:
        "Instead of chaining 10 million keys onto heavy doubly-linked tracks, Redis grabs 5 random keys (`maxmemory-samples`), places them in a tiny 16-slot candidate tray keeping the stalest or least-used ones, and evicts the coldest entry.",
      internalWorking:
        "1. Each `redisObject` has a 24-bit `lru` field.\n" +
        "2. In LRU mode it stores a 24-bit clock (`LRU_CLOCK()`); in LFU mode it stores 16 bits of last-decrement time (minutes) + an 8-bit probabilistic Morris counter (`0..255`, initialized to 5).\n" +
        "3. When `used_memory > maxmemory`, Redis samples `maxmemory-samples` keys from the dict, merges them into a persistent 16-slot sorted eviction pool, and deletes the top candidate.",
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
          "Configures `allkeys-lfu` with `maxmemory-samples 10` for near-exact LFU eviction. Never store queues or locks in an instance set to `allkeys-*`—isolate durable state on a separate `noeviction` cluster."
      },
      tradeoffs:
        "• **Advantages:** Approximated pool eviction saves ~1.6 GB per 100M keys while matching theoretical LRU/LFU hit rates closely.\n" +
        "• **Limitations & Pitfalls:** Setting `volatile-*` when few keys have TTLs stops evictions and triggers OOM errors once permanent keys fill RAM.",
      usedInProduction:
        "E-commerce and social media platforms run separate Redis clusters: cache clusters use `allkeys-lfu` (`maxmemory-samples 10`), while session, lock, and BullMQ/Celery clusters run `noeviction` with AOF persistence.",
      importantTakeaways: [
        "Isolate caches (`allkeys-lru`/`allkeys-lfu`) from durable queues and locks (`noeviction`) on separate Redis instances.",
        "Use `allkeys-lfu` when hot Zipfian items must survive noisy one-off scan bursts.",
        "Raise `maxmemory-samples` from 5 to 10 for near-exact eviction at negligible CPU cost."
      ],
      followUpQuestions: [
        {
          question: "How does Redis LFU (`Morris Counter`) pack access frequency into just 8 bits inside the object header?",
          answer: "The 24-bit `lru` field splits into 16 bits for the last-decrement minute timestamp and 8 bits for a logarithmic probabilistic counter (`0..255` representing millions of hits), which decays smoothly based on `lfu-decay-time`."
        },
        {
          question: "What happens if Redis hits `maxmemory` during an active `MULTI/EXEC` or `Lua` write?",
          answer: "Under `noeviction`, commands that allocate memory (`SET`, `LPUSH`, `SADD`) return `-OOM command not allowed when used memory > 'maxmemory'`, while reads (`GET`) and deletes (`DEL`, `UNLINK`) still succeed."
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
        "Redis Replicas reconnect via `PSYNC <replid> <offset>`: if their offset is still inside the Primary's circular `repl-backlog-size` buffer, Redis sends only missed deltas (Partial Resync). Sizing the backlog above the default 1 MB prevents full-RDB resync storms.",
      whyItExists:
        "Redis defaults `repl-backlog-size` to just `1 MB`, which wraps around in under a second under a 10 MB/s write load—turning a brief 5-second network hiccup or rolling deploy into a 20 GB full-RDB resync meltdown across the cluster.",
      whatItIs:
        "How `PSYNC2` partial replication works and how to prevent full-resync storms:\n\n" +
        "1. **Partial Resync vs Full Resync**:\n" +
        "   • The Primary maintains an in-memory circular ring buffer (`repl-backlog-size`) holding the most recent write stream.\n" +
        "   • On reconnect, the Replica sends `PSYNC <replid> <offset>`. If `offset` is still in the backlog, the Primary streams only missed commands (**Partial Resync**).\n" +
        "   • If the backlog already overwrote that offset, Redis triggers a **Full Resync**: `BGSAVE` fork -> stream 20 GB RDB -> wipe replica RAM -> reload.\n\n" +
        "2. **Why `PSYNC2` Survives Failovers**:\n" +
        "   • Prior to Redis 4.0, promoting a Replica to Primary changed the `replid`, forcing every other Replica to do a Full Resync.\n" +
        "   • `PSYNC2` lets every Replica remember the old Primary's `replid2` and `second_repl_offset`, so sibling Replicas partial-resync cleanly from the new Primary.\n\n" +
        "3. **Preventing Replication Storms**:\n" +
        "   • Set `repl-backlog-size 256mb–1gb`, increase `client-output-buffer-limit replica` so slow replicas aren't disconnected mid-sync, enable `repl-diskless-sync yes` on fast NICs, and stagger replica restarts.",
      mentalModel:
        "`repl-backlog-size` is the Primary's rolling voice recorder saving recent writes while a Replica briefly unplugs. If your tape only holds 1 MB (0.1 seconds of writes), any quick network blink forces re-shipping the entire 50 GB encyclopedia from scratch.",
      internalWorking:
        "1. Primary advances `master_repl_offset` on every write and copies the RESP command bytes into the fixed circular backlog.\n" +
        "2. Replica connects -> sends `PSYNC <replid> <offset>` -> Primary checks `replid == current_replid` (or `replid2` up to `second_repl_offset`) and `offset >= backlog_first_byte_offset`.\n" +
        "3. With `repl-diskless-sync yes`, a full resync child streams RDB bytes directly into replica sockets instead of writing a temporary file to the Primary's local disk.",
      codeDemo: {
        language: "text",
        code: `# Critical Replication Stability Tuning (redis.conf):
repl-backlog-size 512mb         # Holds ~512MB write delta across brief network/pod blips!
repl-backlog-ttl 3600           # Keep buffer 1h after all replicas disconnect
client-output-buffer-limit replica 2gb 1gb 120 # Avoid dropping slow replicas mid-BGSAVE!
repl-diskless-sync yes          # Stream RDB directly over socket to replica without slow Primary SSD writes!`,
        explanation:
          "Sizes the circular backlog to 512 MB, raises the replica output buffer limit to prevent disconnects during large `BGSAVE` transfers, and enables `repl-diskless-sync yes` to skip slow local disk writes."
      },
      tradeoffs:
        "• **Advantages:** Prevents cascading full-RDB forks and network saturation across brief network blips and Sentinel/Cluster failovers.\n" +
        "• **Limitations & Pitfalls:** `repl-backlog-size 512mb` continuously reserves 512 MB inside the Primary's RAM (include it in capacity planning), and `WAIT` still doesn't turn async replication into Raft consensus.",
      usedInProduction:
        "AWS ElastiCache and high-throughput production Redis deployments run large `repl-backlog-size` (`256 MB–1 GB`), diskless replication, and cascading or staggered replica scaling, alerting on `INFO replication` lag.",
      importantTakeaways: [
        "Raise `repl-backlog-size` from 1 MB to 256 MB–1 GB (`write_MB_per_sec * tolerated_outage_sec`).",
        "Raise `client-output-buffer-limit replica` so slow replicas aren't dropped and caught in endless resync loops.",
        "Stagger replica restarts or use cascading replicas instead of connecting 10 replicas to one Primary at once."
      ],
      followUpQuestions: [
        {
          question: "How does **PSYNC2** (Redis 4.0+) avoid full resyncs right after a Replica gets promoted to Primary during failover?",
          answer: "Replicas record the old Primary's `replid2` and `second_repl_offset` alongside the new `replid`, so sibling replicas reconnecting to the newly promoted Primary match history and perform a fast partial resync with zero RDB dump."
        },
        {
          question: "Does Redis `WAIT 1 1000` guarantee zero data loss on Primary crash?",
          answer: "It narrows the data-loss window by blocking the client until 1 replica confirms receiving the write in memory, but it does not guarantee disk `fsync` or Raft-style consensus—treat Redis HA as fast availability rather than strongly consistent storage."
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
        "Use Cache-Aside (`Update DB -> Delete Cache key`) with randomized TTL jitter to prevent mass Avalanche expirations. Defend against Stampede with `SingleFlight` or short mutex leases, Penetration with Bloom Filters plus short `NULL` caches, and Hot Keys with L1 local caches plus key salting.",
      whyItExists:
        "Simple `get`/`set` caching breaks under real production abuse: fake missing IDs bypass Redis straight to Postgres, synchronized expirations spike DB CPU simultaneously, and one celebrity key can overwhelm a single Redis shard's network card.",
      whatItIs:
        "A four-part resilience blueprint for production Redis caching:\n\n" +
        "1. **Cache Stampede (One Hot Key Expires Under Load)**:\n" +
        "   • *Problem*: 10,000 requests miss an expired hot key at once and fire 10,000 identical SQL queries.\n" +
        "   • *Fix*: Coalesce concurrent misses per pod with `SingleFlight` (or acquire a short distributed lease `SET lock:k 1 NX PX 2000`) so only one worker queries the database and populates Redis.\n\n" +
        "2. **Cache Penetration (Non-Existent IDs Hit DB Repeatedly)**:\n" +
        "   • *Problem*: Bots request `GET /users/-99`, which misses Redis and Postgres forever.\n" +
        "   • *Fix*: Check a compact **RedisBloom** filter (`BF.EXISTS`) before querying Postgres, and cache short-TTL `\"__NULL__\"` markers (`60s`).\n\n" +
        "3. **Cache Avalanche (Mass Simultaneous Expiry)**:\n" +
        "   • *Problem*: Pre-warmed keys with identical `EX 3600` expire at the exact same second.\n" +
        "   • *Fix*: Add random jitter (`3600 + random(0..300)`) to every TTL.\n\n" +
        "4. **Hot Keys (One Key Melts One Cluster Shard)**:\n" +
        "   • *Problem*: One celebrity key receives 200k req/sec on a single Redis shard.\n" +
        "   • *Fix*: Add an in-process **L1 cache** (`Caffeine` with a 5s TTL) in app pods and/or replicate reads across salted copies (`product:iphone#0..7`).",
      mentalModel:
        "Don't let 50,000 fans rush Postgres when a hot key expires (`SingleFlight`), don't let fake IDs drill straight through to the database (`Bloom + NULL TTL`), spread expirations across a gentle slope (`TTL jitter`), and put a local mini-fridge in every app pod for Taylor Swift (`L1 Caffeine`).",
      codeDemo: {
        language: "text",
        code: `# 1. Cache-Aside Safe Order + Jitter TTL:
SET user:42 "{...json...}" EX 3647    # Base 3600s + random(0..300s) prevents Avalanche!

# 2. Negative Caching against Penetration (missing DB ID):
SETEX user:-999 60 "__NULL__"

# 3. Hot-Key Read Splitting Across Cluster Shards:
# App reads randomly from: product:iphone#{0..7} (hits 8 distinct Redis Cluster shards!)`,
        explanation:
          "Combines randomized TTL jitter (`3600 + 47s`), short-lived negative caching (`__NULL__`), and hot-key read splitting across 8 Cluster shards. Pair with in-pod `SingleFlight` / Caffeine to collapse concurrent misses."
      },
      tradeoffs:
        "• **Advantages:** Protects the primary database from sudden traffic spikes, invalid-ID scans, and single-shard hot-key saturation.\n" +
        "• **Limitations & Pitfalls:** Adding a 5-second L1 Caffeine cache cuts Redis hot-key traffic by 95%+, at the cost of up to 5 seconds of stale-read divergence across app pods.",
      usedInProduction:
        "Meta, Netflix (`EVCache`), DoorDash, and Cloudflare pair L1 in-process caches with Redis L2 caches, Bloom Filters, `SingleFlight` request coalescing, and CDC cache invalidation.",
      importantTakeaways: [
        "Stampede -> `SingleFlight` / mutex lease; Penetration -> Bloom Filter + short `NULL` TTL.",
        "Avalanche -> randomized TTL jitter; Hot Keys -> L1 local cache (Caffeine) + salted shard copies.",
        "Always update the database first, then `DEL` the Redis key (paired with TTL or CDC fallback)."
      ],
      followUpQuestions: [
        {
          question: "How do you discover Hot Keys actively inside a live lagging Redis Cluster?",
          answer: "Run `redis-cli --hotkeys` when using an LFU `maxmemory-policy` (scans and ranks LFU counters safely) or inspect proxy metrics. Avoid leaving `MONITOR` running in production—it can cut throughput in half."
        },
        {
          question: "Why should `Update DB -> Delete Cache` be paired with a fallback TTL or Debezium CDC?",
          answer: "If an app pod commits to the database and crashes right before deleting the Redis key, stale data stays cached until the TTL expires. Debezium tailing the DB transaction log guarantees cache deletion even across app crashes."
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
        "Build `O(log N)` leaderboards with `ZSET`s (packing timestamps into scores to break ties), store sessions in Hashes or `GETEX` strings for sliding TTLs, harden production with Redis 6+ ACLs and TLS, and diagnose latency spikes using `SLOWLOG GET`.",
      whyItExists:
        "Sorting millions of leaderboard rows in SQL degrades rapidly under live game updates, while legacy shared passwords (`requirepass`) and unmonitored slow commands leave multi-tenant Redis clusters exposed to accidental `FLUSHALL` outages or hidden `O(N)` stalls.",
      whatItIs:
        "Four practical production blueprints in Redis:\n\n" +
        "1. **Real-Time Tie-Broken Leaderboards (`ZSET`)**:\n" +
        "   • `ZINCRBY`, `ZREVRANGE 0 9 WITHSCORES`, and `ZREVRANK` run in `O(log N)` using a Hash Table + Skip List.\n" +
        "   • To rank earlier achievers higher on tied scores, pack `(score * 10^5) + inverted_timestamp` (keeping values within IEEE-754 `double` exact integer precision of `2^53`).\n\n" +
        "2. **Sliding-TTL Session Stores**:\n" +
        "   • Store session attributes in a `Hash` (`HSET` + `EXPIRE`) for partial updates, or a compressed `String` renewed on every read in one round-trip with Redis 6.2+ `GETEX session:sid EX 1800`.\n\n" +
        "3. **Security (`ACL`, `TLS`, Private VPC)**:\n" +
        "   • Use Redis 6+ ACLs (`ACL SETUSER`) to scope each service to its own key prefix (`~billing:*`) and strip dangerous commands (`-@dangerous`, blocking `FLUSHALL`, `KEYS`, `CONFIG`, `DEBUG`), combined with TLS.\n\n" +
        "4. **Latency Triage (`SLOWLOG GET` + `--latency-history`)**:\n" +
        "   • Set `slowlog-log-slower-than 5000` (5 milliseconds) and inspect `SLOWLOG GET 20`—keeping in mind Slowlog measures *only* single-thread execution time inside Redis, excluding TCP or TLS handshake latency.",
      mentalModel:
        "A `ZSET` keeps a live trophy board permanently sorted so checking your rank never scans the whole room, while `SLOWLOG` acts like a SQL slow-query log flagging any Redis command that lingered over 5 milliseconds on the main thread.",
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
          "Creates a tie-broken `ZSET` leaderboard, restricts `billing_app` strictly to `billing:*` keys without dangerous commands (`-@dangerous`), and logs any Redis command taking over 5 ms."
      },
      tradeoffs:
        "• **Advantages:** Sub-millisecond `O(log N)` ranks, single-command sliding sessions (`GETEX`), per-service ACL blast-radius isolation, and built-in command profiling.\n" +
        "• **Limitations & Pitfalls:** `ZSET` scores are 64-bit IEEE-754 floats (exact for integers only up to `2^53 ≈ 9 × 10^15`), and `SLOWLOG` won't catch network congestion, DNS delays, or client-side connection-pool queueing.",
      usedInProduction:
        "Live gaming leaderboards, Spring Session Data Redis, and multi-tenant enterprise Redis deployments running TLS + per-microservice ACL users + Prometheus Slowlog exporters.",
      importantTakeaways: [
        "Keep bit-packed `ZSET` tie-breaker scores within 53 bits (`2^53`) so `float64` precision stays exact.",
        "Start Redis tail-latency triage with `SLOWLOG GET`, `redis-cli --bigkeys`, and `INFO memory`.",
        "Replace shared `requirepass` with Redis 6+ per-service ACLs (`-@dangerous`) and TLS."
      ],
      followUpQuestions: [
        {
          question: "How does Redis `Sorted Set (ZSET)` achieve BOTH O(1) `ZSCORE` lookup AND O(log N) `ZRANGE` range queries?",
          answer: "Small `ZSET`s use a compact `listpack`. Past 128 items (or 64-byte members), Redis pairs a Hash Table (`member -> score` for `O(1)` `ZSCORE`) with a Skip List (sorted scores for `O(log N)` `ZRANGE` and `ZREVRANK`), sharing pointers to the same member objects."
        },
        {
          question: "Why does `ZRANGEBYSCORE` perform poorly compared to `ZRANGE ... BYSCORE LIMIT` on huge sets without bounds?",
          answer: "Returning 100,000 members in one unbounded `ZRANGEBYSCORE` call serializes megabytes of response bytes on Redis's single main thread, stalling every other client. Always pass `LIMIT offset count` or paginate with `ZSCAN`."
        }
      ],
      relatedTopics: [
        { title: "Single-Threaded Event Loop & I/O Threads", id: "redis-phase2-1" },
        { title: "BigKeys & Hash/Sorted Set Memory", id: "redis-hash-bigkey-1" }
      ]
    }
  }
];
