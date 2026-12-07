import { SystemFlowDiagram } from "@/types";

export const redisVisualFlows: Record<string, SystemFlowDiagram> = {
  "redis-phase2-1": {
    title: "Redis 6/7 Single-Threaded Execution + Multi-Threaded Network I/O",
    subtitle: "Why execution stays lock-free while socket parsing parallelizes across cores",
    steps: [
      { step: 1, title: "epoll / kqueue Multiplexer Accepts Sockets", desc: "Wakes up ready file descriptors without blocking on idle clients", icon: "🌐" },
      { step: 2, title: "I/O Threads Parse Requests in Parallel (Redis 6+)", desc: "Reads TCP bytes & parses RESP protocol concurrently across N CPU cores", icon: "⚡" },
      { step: 3, title: "Single Main Thread Executes Commands Atomically", desc: "Executes RAM ops (`INCR`, Lua, `ZADD`) sequentially with ZERO lock overhead!", icon: "🎯", highlight: true },
      { step: 4, title: "I/O Threads Flush Responses Back to Sockets", desc: "Serializes and writes output buffers concurrently", icon: "📤" }
    ]
  },
  "redis-phase2-2": {
    title: "Choosing Redis Space-Efficient Probabilistic & Spatial Types",
    subtitle: "Matching HLL (12KB), Bitmaps (1 bit/user), and GEO (ZSET Geohash) to query shapes",
    steps: [
      { step: 1, title: "Identify Workload Access Requirement", desc: "Determine exact count, boolean bitmask, or 2D distance radius", icon: "🧭" }
    ],
    branches: {
      condition: "Query Pattern",
      options: [
        { label: "Approx Unique Count (DAU)", color: "blue", steps: [{ step: "HLL", title: "HyperLogLog (`PFADD`)", desc: "Fixed **12 KB** memory up to 2^64 items (~0.81% error)", icon: "📊" }] },
        { label: "Dense Boolean Cohort", color: "green", steps: [{ step: "BIT", title: "Bitmap (`SETBIT` / `BITOP`)", desc: "1 bit per dense user ID; O(N) CPU bitwise AND retention", icon: "🧩" }] },
        { label: "Nearby Drivers / Stores", color: "amber", steps: [{ step: "GEO", title: "GEO (`GEOADD` / `GEOSEARCH`)", desc: "52-bit Geohash inside Sorted Set (`O(log N)` radius filter)", icon: "📍" }] }
      ]
    }
  },
  "redis-str-1": {
    title: "Atomic Distributed Lease (`SET NX PX`) & Lua Safe Release",
    subtitle: "Eliminating race gaps between lock acquire, TTL expiry, and owner-checked release",
    steps: [
      { step: 1, title: "SET lock:key uuid NX PX 30000", desc: "Single atomic command acquires key ONLY if missing AND sets 30s TTL", icon: "🔒", highlight: true },
      { step: 2, title: "Execute Critical Work Within Lease", desc: "Hold unique caller `uuid` token", icon: "⚙️" },
      { step: 3, title: "Atomic Lua Unlock (`GET == uuid -> DEL`)", desc: "Never deletes another worker's newer lock if GC pause expired yours!", icon: "🔓" }
    ]
  },
  "redis-list-1": {
    title: "Redis Quicklist / Listpack Worker Queue (`LPUSH` + `BRPOP`)",
    subtitle: "O(1) non-polling blocking queue delivery",
    steps: [
      { step: 1, title: "Producer: LPUSH jobs:email payload", desc: "Pushes entry cleanly onto compact listpack head node in O(1)", icon: "📥" },
      { step: 2, title: "Worker: BRPOP jobs:email 0", desc: "Worker parks suspended zero-CPU until item arrives -> pops atomically in O(1)", icon: "👷", highlight: true }
    ]
  },
  "redis-hash-bigkey-1": {
    title: "Diagnosing & Splitting Redis BigKeys Safely",
    subtitle: "Avoiding main-thread stalls during `DEL` or `HGETALL` on multi-MB keys",
    steps: [
      { step: 1, title: "Detect BigKey (`redis-cli --bigkeys` / MEMORY USAGE)", desc: "Finds oversized Hash/List/String blocking the single event loop", icon: "🔍" },
      { step: 2, title: "Async Removal (`UNLINK` instead of `DEL`)", desc: "Detaches key in O(1) while background bio thread frees RAM safely", icon: "🧹", highlight: true },
      { step: 3, title: "Prevent Recurrence: Bucket / Hash Splitting", desc: "Split 1M-field Hash into `hash:shard:{0..63}` & use `HSCAN` over `HGETALL`", icon: "🧩" }
    ]
  },
  "redis-persist-2": {
    title: "Redis Hybrid Persistence (`RDB + AOF` `aof-use-rdb-preamble`)",
    subtitle: "Fast binary cold startup combined with sub-second AOF durability tail",
    steps: [
      { step: 1, title: "Child fork() Writes Compact RDB Binary Header", desc: "Fast snapshot base avoids replaying billions of historical ops", icon: "📦" },
      { step: 2, title: "Append-Only Tail Logs Recent 1s Commands", desc: "`appendfsync everysec` captures recent delta cleanly", icon: "📝", highlight: true },
      { step: 3, title: "Crash Restart Loads RDB Base + Replays Tiny Tail", desc: "Best of both worlds: fast boot + minimal <=1s data loss", icon: "🚀" }
    ]
  },
  "redis-phase2-3": {
    title: "Copy-on-Write (`CoW`) Fork Amplification During Snapshots",
    subtitle: "Why Transparent Huge Pages (THP) trigger 512x memory copy spikes",
    steps: [
      { step: 1, title: "BGSAVE calls OS fork()", desc: "Parent & Child share all RAM page table entries initially (0 extra copy)", icon: "🍴" },
      { step: 2, title: "Client Mutates Key During Snapshot", desc: "Kernel traps write & copies whole memory page before parent modifies it", icon: "✏️", highlight: true }
    ],
    branches: {
      condition: "Linux Kernel Page Size Configuration",
      options: [
        { label: "THP Disabled (4KB Pages)", color: "green", steps: [{ step: "FAST", title: "Copies Tiny 4KB Page", desc: "Low latency spike and modest temporary CoW RAM overhead", icon: "✅" }] },
        { label: "THP Enabled (2MB Pages)", color: "red", steps: [{ step: "OOM", title: "Copies Huge 2MB Page Per Edit!", desc: "512x RAM amplification causes latency freezes & Linux OOMKill!", icon: "🛑" }] }
      ]
    }
  },
  "redis-cache-2": {
    title: "Stampede-Safe Cache Refresh Order (`DB Update -> DEL Cache`)",
    subtitle: "Preventing concurrent stale cache overwrites",
    steps: [
      { step: 1, title: "Write Update to Primary Database First", desc: "Commit source of truth inside ACID transaction", icon: "💾" },
      { step: 2, title: "DEL Cache Key (Do NOT Overwrite In-Place)", desc: "Prevents older slower thread from overwriting newer cache value", icon: "🗑️", highlight: true },
      { step: 3, title: "Next Reader Populates Fresh Cache (Singleflight)", desc: "Coalesced reader fetches committed DB state cleanly with jittered TTL", icon: "⚡" }
    ]
  },
  "redis-phase2-4": {
    title: "Redis Cluster 16,384 Hash Slots & Hash Tag `{id}` Co-Location",
    subtitle: "Routing multi-key commands cleanly without `CROSSSLOT` errors",
    steps: [
      { step: 1, title: "Extract Key Hash Subject", desc: "Uses substring inside `{...}` if present, else entire key", icon: "🏷️" },
      { step: 2, title: "Compute Slot = CRC16(subject) % 16384", desc: "`user:{42}:profile` and `user:{42}:cart` map deterministically to identical slot!", icon: "🗺️", highlight: true },
      { step: 3, title: "Route Direct to Owning Primary Shard", desc: "Follows `-MOVED` / `-ASK` slot redirects transparently in Cluster-aware clients", icon: "🚀" }
    ]
  },
  "redis-exp-2": {
    title: "PSYNC2 Replication Handshake: Partial vs Full Resync Storm",
    subtitle: "How `repl-backlog-size` protects primaries against full RDB resync cascades",
    steps: [
      { step: 1, title: "Replica Reconnects: Sends `PSYNC replid offset`", desc: "Asks Primary to resume delta replication cleanly", icon: "🔌" }
    ],
    branches: {
      condition: "Is Replica's offset still inside Primary's `repl-backlog`?",
      options: [
        { label: "Offset In Backlog (512MB+)", color: "green", steps: [{ step: "PARTIAL", title: "Partial Resync (+CONTINUE)", desc: "Streams ONLY missed delta KB instantaneously — zero BGSAVE!", icon: "⚡" }] },
        { label: "Offset Evicted (Tiny 1MB Default)", color: "red", steps: [{ step: "FULL", title: "Full Resync (+FULLRESYNC)", desc: "Triggers heavy fork() + multi-GB RDB transfer across network!", icon: "🌪️" }] }
      ]
    }
  },
  "redis-cluster-1": {
    title: "Redis Cluster Gossip & Slot Topology Routing",
    subtitle: "Decentralized mesh cluster bus without single proxy bottleneck",
    steps: [
      { step: 1, title: "Client Reads Cluster Slot Map Locally", desc: "Caches 16,384 slot -> node mappings in driver RAM", icon: "📋" },
      { step: 2, title: "Direct Single-Hop TCP to Target Primary", desc: "Zero coordinator hop for 99.9% of requests", icon: "⚡", highlight: true },
      { step: 3, title: "Gossip Bus Failure Detection (PORT + 10000)", desc: "Majority Primaries mark dead Primary FAIL and promote its Replica automatically", icon: "🔄" }
    ]
  },
  "redis-redlock-1": {
    title: "Redlock Quorum Lease + Downstream Storage Fencing Token",
    subtitle: "Surviving JVM GC pauses that outlive Redis TTL leases",
    steps: [
      { step: 1, title: "Acquire Quorum (>= 3 of 5 Independent Masters)", desc: "Obtain monotonic fence token `#34` cleanly within strict time bound", icon: "🔐" },
      { step: 2, title: "Worker Pauses in 15s GC (Lease Expires)", desc: "Worker B acquires newer token `#35` cleanly", icon: "⏸️" },
      { step: 3, title: "Storage Enforces `WHERE last_fence < :token`", desc: "Rejects stale Worker A (`#34 < #35`) atomically at DB commit!", icon: "🛡️", highlight: true }
    ]
  },
  "redis-streams-dlq": {
    title: "Redis Streams Consumer Group Delivery & Pending Recovery (`XACK` / `XCLAIM`)",
    subtitle: "Durable stream consumption vs fire-and-forget Pub/Sub",
    steps: [
      { step: 1, title: "Producer: XADD orders * id 42", desc: "Appends persisted timestamped ID (`17335-0`) into Stream", icon: "📤" },
      { step: 2, title: "Worker: XREADGROUP GROUP cg c1 >", desc: "Delivers message and places it into Consumer's **PEL (Pending Entries List)**", icon: "⚙️", highlight: true },
      { step: 3, title: "Success -> XACK | Crash -> XAUTOCLAIM", desc: "Dead worker's un-acked PEL items get reclaimed cleanly by healthy worker (or moved to DLQ after max retries)", icon: "✅" }
    ]
  },
  "redis-exp-3": {
    title: "Multi-Layer Defense Against Cache Stampede, Penetration & Hot Keys",
    subtitle: "Protecting PostgreSQL behind L1 Caffeine, Bloom Filter, and L2 Redis",
    steps: [
      { step: 1, title: "L1 Local Process Cache (Caffeine 5s TTL)", desc: "Absorbs celebrity Hot Keys completely inside app RAM", icon: "⚡" },
      { step: 2, title: "L2 Redis Cluster + Singleflight Lock", desc: "Coalesces concurrent cache misses & shards `hot:k#{0..7}`", icon: "🛡️", highlight: true },
      { step: 3, title: "Bloom Filter + Short Null Placeholder", desc: "Blocks non-existent ID penetration attacks cleanly before hitting DB", icon: "🎯" }
    ]
  },
  "redis-exp-4": {
    title: "ZSET Sorted Set Dual Data Structure (`Hash Table + SkipList`)",
    subtitle: "Delivering both O(1) ZSCORE and O(log N) ZREVRANGE simultaneously",
    steps: [
      { step: 1, title: "Client Calls ZINCRBY / ZREVRANGE", desc: "Updates player score atomically", icon: "🏆" },
      { step: 2, title: "Dict Maps Member -> Score in O(1)", desc: "Instant score lookup without walking SkipList levels", icon: "🗺️" },
      { step: 3, title: "SkipList Maintains Multi-Level Sorted Scores", desc: "Express-lane pointers jump cleanly to Top-10 or Rank in O(log N)!", icon: "⚡", highlight: true }
    ]
  }
};
