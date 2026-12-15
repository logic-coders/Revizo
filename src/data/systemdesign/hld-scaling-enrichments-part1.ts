import {
  CapacityBreakdown,
  ScalingDecisionDetail,
  TrafficEvolutionStage,
} from "@/types";

export interface HLDScalingPatch {
  capacityBreakdown: CapacityBreakdown;
  trafficEvolution: TrafficEvolutionStage[];
  scalingDecisions: ScalingDecisionDetail[];
}

export const hldScalingEnrichmentsPart1: Record<string, HLDScalingPatch> = {
  "sd-hld-case-1": {
    capacityBreakdown: {
      registeredUsers: "50M total users",
      dau: "10M DAU",
      concurrentUsers: "100K - 1M active link clickers",
      avgRps: "~40 writes/s | ~4,000 reads/s",
      peakRps: "~120 writes/s | ~12,000+ reads/s",
      readWriteRatio: "100 : 1 (Read-Heavy)",
      storageEstimate: "~3 TB over 5 years (~500B/row × 6B URLs)",
      bandwidthEstimate: "~20 KB/s write | ~6 MB/s read (302 payload ~1.5 KB)",
      assumptionsAndMath: [
        "100M new URLs/month -> 100M / (30 × 86,400) ≈ 40 write RPS (3× peak = 120 RPS).",
        "100:1 read-to-write ratio -> 40 × 100 = 4,000 avg redirect RPS (3× peak = 12,000 RPS).",
        "Example concurrent window: 100,000 active users clicking ~2.4 links/min -> (100,000 × 2.4) / 60 = 4,000 RPS.",
        "Base62 7-char code supports 62^7 ≈ 3.52 trillion unique URLs without collision.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~40 Read / 1 Write RPS",
        architectureSummary:
          "1-2 stateless Spring Boot / Go instances behind Nginx talking to a single PostgreSQL primary.",
        componentsAddedOrScaled: [
          "1-2 App Pods + Nginx reverse proxy",
          "Single Primary DB with B+ tree index on short_code",
          "No Redis or Kafka required yet",
        ],
        bottleneckSolved: "Single DB easily serves 40 indexed lookups/sec in <3ms.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~4,000 Read / 40 Write RPS",
        architectureSummary:
          "Horizontal stateless app fleet behind Layer-7 ALB + Redis Cache-Aside + DB Read Replicas + CDN for viral 301s.",
        componentsAddedOrScaled: [
          "L7 Load Balancer + 8-12 stateless app pods",
          "Redis Cache (80/20 rule: top 20% links in RAM -> <2ms hit)",
          "Primary + 2 Read Replicas",
        ],
        bottleneckSolved: "Offloads 85%+ of redirect lookups from database disk I/O.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~40,000+ Peak Read RPS",
        architectureSummary:
          "Anycast DNS + Cloudflare Edge CDN + Bloom Filter + L1 Caffeine + Sharded Redis + ZooKeeper Range Allocator + DynamoDB + Kafka.",
        componentsAddedOrScaled: [
          "Edge CDN caches viral links globally (<5ms)",
          "Local L1 Caffeine cache absorbs celebrity hot-key spikes",
          "Bloom Filter rejects non-existent bot probes before Redis/DB",
          "Kafka + ClickHouse decouple click analytics from redirect path",
        ],
        bottleneckSolved: "Prevents hot-key shard saturation, DB write contention, and cache penetration.",
      },
    ],
    scalingDecisions: [
      {
        technique: "L1 Local Cache + Sharded Redis",
        problemSolved: "Viral link hot-key overloading a single Redis shard",
        whereApplied: "Inside app pods (10s TTL) + Redis Cluster",
        howItWorks: "App checks in-process Caffeine cache first, then Redis with salted/consistent-hashed keys.",
        withoutIt: "One viral tweet hits 200k RPS on a single Redis node and drops connections.",
        tradeoffs: "Short 5-10s staleness window if a link is deleted/edited.",
      },
      {
        technique: "ZooKeeper Counter Range Allocation",
        problemSolved: "Auto-increment DB bottleneck and MD5 hash collisions",
        whereApplied: "Key generation inside stateless app pods",
        howItWorks: "Each pod reserves a disjoint 1M integer block from ZooKeeper and encodes locally in Base62.",
        withoutIt: "Pods must round-trip to DB or check uniqueness on every write.",
        tradeoffs: "If a pod crashes, its unused sub-range is wasted (negligible vs 3.52T space).",
      },
      {
        technique: "Kafka Async Clickstream",
        problemSolved: "Blocking redirects on analytics DB writes",
        whereApplied: "After resolving redirect URL",
        howItWorks: "Redirect responds 302 immediately while emitting click telemetry to Kafka -> ClickHouse.",
        withoutIt: "Analytics DB slowdowns directly increase redirect p99 latency.",
        tradeoffs: "Click counters are eventually consistent by a few seconds.",
      },
    ],
  },

  "sd-hld-case-2": {
    capacityBreakdown: {
      registeredUsers: "50,000 API tenants / 500M end users",
      dau: "150M DAU",
      concurrentUsers: "100K - 1M concurrent API callers",
      avgRps: "~200,000 limit checks/s",
      peakRps: "~1,000,000 limit checks/s",
      readWriteRatio: "1 : 1 (Atomic Read-Modify-Write per check)",
      storageEstimate: "~50 GB active Redis state (100M keys × ~500B)",
      bandwidthEstimate: "~120 MB/s internal Redis RESP traffic at 1M RPS",
      assumptionsAndMath: [
        "100,000 concurrent tenants/apps sending ~120 req/min -> (100,000 × 120) / 60 = 200,000 checks/s.",
        "Flash spike 5× peak -> 1,000,000 RPS across gateway fleet.",
        "Each counter key (`rl:user_id:endpoint`) uses ~200B in Redis -> 100M active keys ≈ 20-50 GB RAM.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~500 RPS",
        architectureSummary: "In-memory token bucket per API Gateway node.",
        componentsAddedOrScaled: [
          "1-2 API Gateway nodes with local ConcurrentHashMap buckets",
          "PostgreSQL / JSON config for tenant quota rules",
        ],
        bottleneckSolved: "Zero extra network hop needed when running 1-2 gateway instances.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~200,000 RPS",
        architectureSummary: "Stateless Envoy/Kong gateway fleet syncing counters in a Redis cluster via atomic Lua scripts.",
        componentsAddedOrScaled: [
          "L7 Load Balancer + 15+ stateless Gateway pods",
          "Redis primary/cluster executing atomic Lua Sliding Window / Token Bucket",
          "Local rule config cache pushed via etcd/pub-sub",
        ],
        bottleneckSolved: "Fixes inconsistent per-pod limits when load balancer spreads a user's requests.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~1,000,000+ RPS",
        architectureSummary: "Sharded Redis Cluster per region + local L1 batch-syncing + fail-open circuit breaker + Kafka audit log.",
        componentsAddedOrScaled: [
          "Sharded Redis Cluster (16-64 shards by tenant/user_id)",
          "Local gateway micro-batching (sync counts every 50-100ms for hot tenants)",
          "Circuit breaker fails open if Redis p99 > 5ms",
          "Kafka streams 429 block telemetry to billing/SIEM",
        ],
        bottleneckSolved: "Keeps rate-check overhead < 1ms p99 even at 1M checks/sec.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Redis Atomic Lua Scripts",
        problemSolved: "Race conditions in GET-check-SET across distributed pods",
        whereApplied: "Redis Cluster shards",
        howItWorks: "Single-threaded Lua script checks timestamp, refills tokens, and decrements atomically.",
        withoutIt: "Concurrent bursts bypass limits due to lost updates.",
        tradeoffs: "Cross-shard multi-key rules require hash tags (`{tenant_id}`).",
      },
      {
        technique: "Fail-Open Circuit Breaker",
        problemSolved: "Redis outage blocking 100% of legitimate customer API traffic",
        whereApplied: "API Gateway rate-limit middleware",
        howItWorks: "If Redis times out (>5ms), gateway falls back to coarse local memory limits and allows traffic.",
        withoutIt: "Rate limiter becomes a single point of failure for the entire platform.",
        tradeoffs: "Brief quota overage during Redis failover.",
      },
    ],
  },

  "sd-hld-case-4": {
    capacityBreakdown: {
      registeredUsers: "1B total users",
      dau: "300M DAU",
      concurrentUsers: "100K - 1M+ concurrent video streamers",
      avgRps: "~10,000 metadata RPS | ~500 uploads/min",
      peakRps: "~50,000 metadata RPS | ~2M+ concurrent HLS segment fetches",
      readWriteRatio: "200 : 1 (Massive Egress Bandwidth)",
      storageEstimate: "~50 PB/year raw + transcoded ABR chunks (360p/720p/1080p/4K)",
      bandwidthEstimate: "~40+ Tbps CDN egress at 1M concurrent 4K/HD streams",
      assumptionsAndMath: [
        "1M concurrent viewers streaming 4 Mbps HD video -> 1,000,000 × 4 Mbps = 4 Tbps (up to 40 Tbps peak).",
        "500 hours uploaded/min × ~1 GB/hr × 5 ABR bitrates ≈ 150 TB/day.",
        "Metadata API: 300M DAU × 10 page loads/day / 86,400 ≈ 35,000 RPS.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 Metadata RPS / 4 Gbps egress",
        architectureSummary: "Single origin media server + Object Storage (S3) + PostgreSQL.",
        componentsAddedOrScaled: [
          "1-2 App Pods + S3 bucket for MP4/HLS segments",
          "PostgreSQL for video metadata and user accounts",
        ],
        bottleneckSolved: "Offloads heavy video bytes from app servers to S3 presigned URLs.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~5,000 Metadata RPS / 400 Gbps egress",
        architectureSummary: "Global CDN for HLS/DASH video chunks + Kafka upload queue + Distributed FFmpeg Transcoding Fleet + Redis metadata cache.",
        componentsAddedOrScaled: [
          "Cloudflare / CloudFront Edge CDN serving 95%+ of video chunks",
          "Kafka + Auto-Scaled FFmpeg DAG workers chunking videos into 2s-6s HLS segments",
          "Redis Cluster for video metadata & view count buffering",
        ],
        bottleneckSolved: "Stops origin servers from melting under 400 Gbps video streaming traffic.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~50,000 Metadata RPS / 4+ Tbps egress",
        architectureSummary: "ISP-embedded OpenConnect/Edge PoPs + Multi-CDN routing + Sharded Vitess/MySQL + Cassandra watch-history + Kafka view aggregation.",
        componentsAddedOrScaled: [
          "ISP Edge Caches inside telecom networks keep Tbps traffic local",
          "Sharded DB for comments/metadata + Cassandra for user watch progress",
          "Kafka + Flink aggregates view counts in batches before DB flush",
        ],
        bottleneckSolved: "Eliminates cross-ocean backbone saturation and hot-video DB row lock contention.",
      },
    ],
    scalingDecisions: [
      {
        technique: "HLS/DASH Chunking + Edge CDN",
        problemSolved: "Multi-Tbps video egress saturating origin bandwidth",
        whereApplied: "CDN Edge PoPs & S3 Origin",
        howItWorks: "Videos are split into cacheable 4-second `.ts`/`.m4s` segments across 360p-4K bitrates and served from edge PoPs.",
        withoutIt: "Origin datacenter network uplinks saturate at a few thousand concurrent HD users.",
        tradeoffs: "Higher storage cost (3-5×) for multiple ABR encodings.",
      },
      {
        technique: "Async DAG Transcoding via Kafka",
        problemSolved: "Long-running CPU-heavy video encoding blocking upload requests",
        whereApplied: "Post-upload S3 event -> Kafka -> Worker Fleet",
        howItWorks: "Chunks are transcoded in parallel across GPU/CPU workers and stitched into an ABR manifest.",
        withoutIt: "Uploads take hours synchronously and fail on pod restarts.",
        tradeoffs: "Brief processing delay before 4K quality appears.",
      },
    ],
  },

  "sd-hld-case-5": {
    capacityBreakdown: {
      registeredUsers: "100M total shoppers",
      dau: "20M DAU",
      concurrentUsers: "100K - 1M concurrent flash-sale buyers",
      avgRps: "~5,000 browse RPS",
      peakRps: "~250,000 checkout/spike RPS on 10,000 SKU units",
      readWriteRatio: "20 : 1 (Extreme hot-row write contention at drop)",
      storageEstimate: "~5 TB order & ledger history/year",
      bandwidthEstimate: "~350 MB/s peak checkout API + static CDN page traffic",
      assumptionsAndMath: [
        "1M waiting users hit 'Buy Now' in 4 seconds -> 250,000 peak checkout RPS.",
        "Only 10,000 units exist -> 96% of requests must fail fast before touching PostgreSQL.",
        "Product detail page served from CDN/Redis -> saves 95% origin compute.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~500 RPS",
        architectureSummary: "Stateless Checkout App + PostgreSQL `SELECT ... FOR UPDATE` row locking.",
        componentsAddedOrScaled: [
          "2 App Pods behind ALB",
          "PostgreSQL transaction `UPDATE inventory SET stock = stock - 1 WHERE stock > 0`",
        ],
        bottleneckSolved: "Prevents overselling cleanly for small drops.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~50,000 RPS",
        architectureSummary: "CDN static sale page + Virtual Waiting Room + Redis Atomic `DECR` / Lua stock gate + Kafka order queue.",
        componentsAddedOrScaled: [
          "CDN + Edge Rate Limiter absorbs static page refreshes",
          "Redis Atomic Lua `DECR` filters out sold-out requests in <1ms",
          "Kafka buffers winning reservations for async PostgreSQL order creation",
        ],
        bottleneckSolved: "Stops 50,000 concurrent threads from piling onto one DB row lock.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~250,000+ RPS",
        architectureSummary: "Inventory Bucket Splitting (100 Redis sub-buckets per SKU) + Edge Queue Token + Saga Payment Reconciliation + Sharded Orders DB.",
        componentsAddedOrScaled: [
          "Split 10,000 units into 100 Redis keys of 100 units each (100× less lock contention)",
          "Edge Waiting Room token throttles entry into checkout tier",
          "TTL reservation sweeper returns unpaid stock after 5 minutes",
        ],
        bottleneckSolved: "Eliminates single Redis hot-key saturation and recovers abandoned carts.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Redis Lua Gate + Bucket Splitting",
        problemSolved: "Single inventory row lock serializing 250K RPS",
        whereApplied: "Redis Cluster before Kafka & PostgreSQL",
        howItWorks: "Stock is split across N Redis keys (`sku_1#0..99`); Lua decrements atomically and rejects 0-stock requests immediately.",
        withoutIt: "DB connection pool exhausts in milliseconds and crashes the site.",
        tradeoffs: "Requires rebalancing or fallback across buckets when one bucket hits 0.",
      },
      {
        technique: "Kafka Order Buffering + TTL Sweeper",
        problemSolved: "Burst order DB inserts exceeding PostgreSQL write throughput",
        whereApplied: "Between Checkout API and Order/Payment DB",
        howItWorks: "Redis reservation emits to Kafka; consumers commit PostgreSQL rows at steady pace and expire unpaid holds.",
        withoutIt: "DB IOPS saturates during checkout burst.",
        tradeoffs: "Users briefly see 'Order Processing' status for 1-2 seconds.",
      },
    ],
  },

  "sd-hld-case-6": {
    capacityBreakdown: {
      registeredUsers: "50M riders + 5M drivers",
      dau: "15M DAU (1M active drivers on shift)",
      concurrentUsers: "100K - 1M active drivers & riders",
      avgRps: "~250,000 driver GPS pings/s",
      peakRps: "~500,000 GPS writes/s + ~20,000 match/dispatch RPS",
      readWriteRatio: "1 : 10 (Extreme Write-Heavy Geospatial Telemetry)",
      storageEstimate: "~20 TB/year trip logs (active driver locations fit in ~500 MB RAM!)",
      bandwidthEstimate: "~50 MB/s incoming WebSocket GPS frames (100B × 500k)",
      assumptionsAndMath: [
        "1M active drivers sending GPS ping every 4 seconds -> 1,000,000 / 4 = 250,000 avg GPS writes/s (500K peak).",
        "Each driver location entry in Redis/Memory (`driver_id, lat, lng, ts`) ≈ 100B -> 1M drivers ≈ 100 MB (easily fits in Redis RAM).",
        "Match requests: 10M rides/day ≈ 115 avg / 1,000 peak ride matches/s.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~250 GPS writes/s",
        architectureSummary: "Single WebSocket/REST app tier + PostgreSQL PostGIS spatial index.",
        componentsAddedOrScaled: [
          "2 App Pods + PostgreSQL PostGIS",
          "Polling/REST driver location updates",
        ],
        bottleneckSolved: "PostGIS handles hundreds of spatial queries/sec cleanly.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~25,000 GPS writes/s",
        architectureSummary: "Stateless Location Gateway + Redis Geo / H3 Hex Index in RAM + Kafka trip events + PostgreSQL Trips DB.",
        componentsAddedOrScaled: [
          "WebSocket Gateway fleet terminating persistent driver connections",
          "Redis Geospatial (`GEOADD` / `GEORADIUS`) or H3 hex grid in RAM",
          "Kafka streams GPS breadcrumbs asynchronously to cold storage",
        ],
        bottleneckSolved: "Disk-based PostGIS B-trees cannot survive 25K+ location overwrites/sec.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~500,000 GPS writes/s",
        architectureSummary: "Regional H3 Cell-Sharded Dispatchers (Ringpop/Consistent Hash) + Distributed Lock per Ride Offer + Sharded Trip DB.",
        componentsAddedOrScaled: [
          "City-partitioned H3 geospatial shards keep nearby-driver queries in local RAM",
          "Atomic Redis/FSM lock prevents two drivers accepting the same ride",
          "Dynamic surge pricing workers read supply/demand counts per H3 cell via Flink",
        ],
        bottleneckSolved: "Avoids cross-region spatial scans and double-dispatch race conditions.",
      },
    ],
    scalingDecisions: [
      {
        technique: "In-Memory H3 / Geohash Sharding",
        problemSolved: "Disk DB index thrashing from 500K/s GPS overwrites",
        whereApplied: "Location Service + Redis Geo / H3 Shards",
        howItWorks: "Maps `(lat, lng)` to hierarchical H3 hexagons; only latest position lives in RAM with 30s TTL.",
        withoutIt: "Disk write amplification brings DB to a halt.",
        tradeoffs: "Recent ephemeral positions lost on node restart (recovered on next 4s ping).",
      },
      {
        technique: "City / Region Partitioning",
        problemSolved: "Global cross-shard fanout on nearby driver searches",
        whereApplied: "API Gateway -> Regional Dispatch Cluster",
        howItWorks: "Rides in NYC only query NYC H3 cells, isolating failures and minimizing latency.",
        withoutIt: "Global scatter-gather queries multiply tail latency.",
        tradeoffs: "Cross-border trips near city edges need boundary cell checks.",
      },
    ],
  },

  "sd-hld-case-7": {
    capacityBreakdown: {
      registeredUsers: "500M total users",
      dau: "200M DAU",
      concurrentUsers: "100K - 1M concurrent timeline readers",
      avgRps: "~40,000 timeline reads/s | ~4,000 tweets/s",
      peakRps: "~150,000 timeline reads/s | ~15,000 tweets/s",
      readWriteRatio: "10 : 1 to 100 : 1 (Celebrity fanout amplification)",
      storageEstimate: "~15 TB/year text + ~5 PB/year media on S3/CDN",
      bandwidthEstimate: "~300 MB/s feed JSON + multi-Tbps CDN media",
      assumptionsAndMath: [
        "200M DAU × 15 timeline opens/day / 86,400 ≈ 35,000 avg read RPS (150K peak).",
        "400M tweets/day / 86,400 ≈ 4,600 avg write RPS.",
        "Celebrity with 50M followers posting 1 tweet would trigger 50M Redis pushes if pure push-fanout is used.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 Read / 20 Write RPS",
        architectureSummary: "App server running SQL `JOIN follows` + `ORDER BY created_at DESC LIMIT 50`.",
        componentsAddedOrScaled: [
          "2 App Pods + Primary PostgreSQL",
          "Composite index on `(user_id, created_at DESC)`",
        ],
        bottleneckSolved: "Pull-on-read SQL joins are fast for small follower graphs.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~40,000 Read / 4,000 Write RPS",
        architectureSummary: "Hybrid Fanout: Kafka async workers push post IDs into Redis ZSET timelines for normal users; pull-merge celebrity tweets on read.",
        componentsAddedOrScaled: [
          "Redis ZSET timeline cache (`timeline:user_id`, capped at 500 IDs)",
          "Kafka Fanout Workers decouple tweet creation from follower inbox writes",
          "CDN + S3 for images/videos",
        ],
        bottleneckSolved: "Eliminates expensive multi-thousand follower SQL JOINs at read time.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~150,000+ Read RPS",
        architectureSummary: "Sharded Cassandra/Snowflake Post Store + Sharded Redis Timelines + Celebrity Pull Cache + ML Ranking Service.",
        componentsAddedOrScaled: [
          "Celebrity threshold (>100K followers) skips push fanout and merges from cached celebrity ZSET at read time",
          "Sharded Redis Cluster + Cassandra partitioned by `(user_id, tweet_id)`",
          "Hydration pipeline fetches post bodies & counts via parallel `MGET`",
        ],
        bottleneckSolved: "Prevents celebrity tweets from stalling Kafka fanout queues for hours.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Hybrid Fanout (Push Normal + Pull Celebrity)",
        problemSolved: "Thundering fanout writes when a 50M-follower celebrity posts",
        whereApplied: "Kafka Fanout Consumer & Timeline Read Service",
        howItWorks: "Pushes IDs to follower Redis lists for <100K followers; merges celebrity posts dynamically during feed reads.",
        withoutIt: "One celebrity tweet queues 50M Redis writes and delays normal users' posts.",
        tradeoffs: "Feed read service merges 2 sorted streams instead of reading 1 prebuilt list.",
      },
    ],
  },

  "sd-hld-case-8": {
    capacityBreakdown: {
      registeredUsers: "Internal cluster clients (10K+ microservices)",
      dau: "24/7 continuous workload",
      concurrentUsers: "100K - 1M concurrent app threads",
      avgRps: "~500,000 cache ops/s per cluster",
      peakRps: "~2,000,000+ cache ops/s",
      readWriteRatio: "10 : 1 (GET vs SET/DEL)",
      storageEstimate: "1 TB - 10 TB distributed RAM across shards",
      bandwidthEstimate: "~1 GB/s cluster network (500B avg payload × 2M)",
      assumptionsAndMath: [
        "100,000 app threads sending ~300 ops/min -> (100,000 × 300) / 60 = 500,000 avg ops/s.",
        "Single Redis core handles ~80K-100K ops/s -> need at least 20-30 shards for 2M peak ops/s.",
        "10 TB RAM / 64 GB per shard node ≈ 160 primary nodes (+ 160 replicas).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~5,000 ops/s",
        architectureSummary: "Single primary Redis instance + 1 async standby replica (Sentinel).",
        componentsAddedOrScaled: ["1 Primary + 1 Replica + Sentinel health watcher"],
        bottleneckSolved: "Sub-millisecond KV caching with automatic failover.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~500,000 ops/s",
        architectureSummary: "Consistent-hashed Redis Cluster (16384 hash slots) with virtual nodes + pipelined client connections.",
        componentsAddedOrScaled: [
          "16-node Consistent Hashing Ring + Virtual Nodes",
          "Smart cluster-aware clients route directly to owning shard in 1 hop",
        ],
        bottleneckSolved: "Overcomes single-threaded CPU ceiling and single-machine RAM cap.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~2,000,000+ ops/s",
        architectureSummary: "Multi-AZ Sharded Cluster + Local L1 Hot-Key Shield + Key Salting + Quorum Failover + AOF/RDB Snapshots.",
        componentsAddedOrScaled: [
          "L1 in-app cache + salted keys (`hot_key#0..N`) prevent single-shard hot-key crashes",
          "Cross-AZ replicas with min-replicas-to-write guard against split-brain",
          "Background RDB/AOF snapshots to S3 for warm recovery",
        ],
        bottleneckSolved: "Prevents hot-key meltdown and minimizes data loss during node replacement.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Consistent Hashing with Virtual Nodes",
        problemSolved: "Massive cache miss storm (90%+ misses) when adding/removing nodes with `hash % N`",
        whereApplied: "Cluster Client Router / Proxy",
        howItWorks: "Maps both keys and 200 virtual nodes per shard onto a 0..2^32 ring; adding 1 node moves only `1/N` keys.",
        withoutIt: "Scaling up the cache invalidates almost all keys and crashes the backing DB.",
        tradeoffs: "Client or proxy must maintain cluster slot topology map.",
      },
    ],
  },

  "sd-hld-case-9": {
    capacityBreakdown: {
      registeredUsers: "Internal search indexing pipeline",
      dau: "Continuous 24/7 crawl",
      concurrentUsers: "10K - 100K concurrent crawler workers",
      avgRps: "~4,000 pages/s (~10B pages/month)",
      peakRps: "~12,000 pages/s",
      readWriteRatio: "1 : 1 (Fetch HTML -> Write Blob + Frontier)",
      storageEstimate: "~1.5 PB/month compressed HTML (10B × 150 KB)",
      bandwidthEstimate: "~600 MB/s - 1.8 GB/s outbound/inbound crawl",
      assumptionsAndMath: [
        "10B pages / (30 × 86,400) ≈ 3,858 pages/sec (rounded to 4,000 avg / 12,000 peak).",
        "Average HTML page ~150 KB compressed -> 10B × 150 KB = 1.5 PB/month.",
        "Seen-URL Bloom Filter for 10B URLs at 1% FP rate ≈ 12 GB distributed RAM.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Workers/Threads",
        rps: "~100 pages/s",
        architectureSummary: "Single crawler worker fleet + PostgreSQL URL queue + local disk/S3.",
        componentsAddedOrScaled: ["Async HTTP worker pool + DB URL table + S3 storage"],
        bottleneckSolved: "Simple BFS crawl without politeness/host bottlenecks.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Coroutines",
        rps: "~4,000 pages/s",
        architectureSummary: "Mercator URL Frontier (Priority + Per-Host Politeness queues) + Redis `robots.txt` cache + Distributed Bloom Filter.",
        componentsAddedOrScaled: [
          "Host-hashed back-queues enforce >= 1s politeness delay per domain",
          "Distributed Bloom Filter / RocksDB deduplicates billions of discovered links",
          "DNS resolver cluster caches lookups locally",
        ],
        bottleneckSolved: "Prevents accidentally DDoS-ing target websites and re-crawling infinite loops.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Async Sockets",
        rps: "~12,000+ pages/s",
        architectureSummary: "Kafka partitioned crawl frontier + SimHash near-duplicate detector + S3/HDFS + Flink indexer.",
        componentsAddedOrScaled: [
          "SimHash 64-bit fingerprints drop near-duplicate mirror pages",
          "Consistent-hashed Kafka partitions isolate slow domains",
          "Crawler traps detected via max depth & path-segment heuristics",
        ],
        bottleneckSolved: "Eliminates wasted bandwidth on spam traps and duplicate web content.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Per-Host Politeness Back-Queues (Mercator)",
        problemSolved: "DDoS-ing single domains and DNS resolver bottlenecks",
        whereApplied: "URL Frontier Scheduler",
        howItWorks: "Hashes URL by hostname so 1 host maps to 1 FIFO queue with a `next_allowed_fetch` timestamp.",
        withoutIt: "Thousands of workers hit the same site simultaneously and get IP-banned.",
        tradeoffs: "Requires heap-based min-timer scheduling across thousands of host queues.",
      },
    ],
  },

  "sd-hld-case-10": {
    capacityBreakdown: {
      registeredUsers: "200M total users",
      dau: "80M DAU",
      concurrentUsers: "100K - 1M notification listeners",
      avgRps: "~12,000 notifications/s (~1B/day)",
      peakRps: "~100,000 notifications/s (breaking news / OTP bursts)",
      readWriteRatio: "1 : 4 (Heavy outbound delivery + status tracking)",
      storageEstimate: "~10 TB/year notification audit logs",
      bandwidthEstimate: "~50 MB/s outbound FCM/APNs/SMTP payloads",
      assumptionsAndMath: [
        "1B notifications/day / 86,400 ≈ 11,574 avg/s (100K/s breaking-news burst).",
        "Separate priority tiers: OTP (<2s SLA) vs Marketing Batch (minutes SLA).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100/s",
        architectureSummary: "App service sends emails/push synchronously or via 1 DB-backed job table.",
        componentsAddedOrScaled: ["App Service + DB Outbox + Direct FCM/SES calls"],
        bottleneckSolved: "Reliable delivery at low traffic without Kafka overhead.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~12,000/s",
        architectureSummary: "Priority Kafka Topics (`otp-critical`, `transactional`, `bulk`) + Channel-specific Workers + Redis Rate Limiter.",
        componentsAddedOrScaled: [
          "Priority Kafka topics isolate OTPs from marketing campaigns",
          "Channel workers for APNs/FCM, Twilio SMS, and SendGrid Email",
          "Redis deduplication & per-user frequency cap",
        ],
        bottleneckSolved: "Prevents a 10M marketing blast from delaying 2FA login OTPs.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~100,000/s",
        architectureSummary: "Multi-provider fallback (Twilio -> Vonage), Retry Topics + DLQ, Cassandra delivery ledger, and Bulkhead worker isolation.",
        componentsAddedOrScaled: [
          "Provider Circuit Breakers auto-failover SMS/Email vendors on 5xx spikes",
          "Exponential backoff retry topics + Dead Letter Queue",
          "Cassandra partitioned by `(user_id, created_at)` for delivery status",
        ],
        bottleneckSolved: "Guarantees zero OTP drops during third-party vendor outages.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Priority-Separated Kafka Topics",
        problemSolved: "Head-of-line blocking where bulk emails delay critical 2FA OTPs",
        whereApplied: "Ingestion API -> Kafka -> Dedicated Worker Pools",
        howItWorks: "Critical OTPs publish to `notif-p0` with dedicated high-concurrency consumers.",
        withoutIt: "Marketing blasts queue behind OTPs and break user logins.",
        tradeoffs: "More topics and consumer groups to monitor and autoscale.",
      },
    ],
  },

  "sd-hld-case-11": {
    capacityBreakdown: {
      registeredUsers: "2B total users",
      dau: "1B DAU",
      concurrentUsers: "100K - 1M+ persistent WebSocket sockets per cluster",
      avgRps: "~1.2M messages/s globally (~100B/day)",
      peakRps: "~3M messages/s",
      readWriteRatio: "1 : 1 (Real-time bidirectional delivery)",
      storageEstimate: "Ephemeral undelivered inbox (~2 TB RAM/SSD); media ~5 PB/month on S3",
      bandwidthEstimate: "~1.5 GB/s text frames + multi-Tbps E2EE media CDN",
      assumptionsAndMath: [
        "100B messages/day / 86,400 ≈ 1.15M avg msg/s (3M peak).",
        "1 WebSocket server holds ~100K-250K open sockets -> 1M concurrent sockets need ~10 Gateway nodes (100M concurrent need ~500-1,000 nodes).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 msg/s",
        architectureSummary: "1-2 WebSocket servers + in-memory socket map + PostgreSQL.",
        componentsAddedOrScaled: ["2 WebSocket Pods + PostgreSQL undelivered queue"],
        bottleneckSolved: "Real-time bidirectional messaging with minimal infra.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~15,000 msg/s",
        architectureSummary: "Stateless Chat Routers + Redis Session Map (`user_id -> gateway_pod`) + Cassandra offline inbox + S3/CDN for E2EE media.",
        componentsAddedOrScaled: [
          "WebSocket Gateway Fleet (4-8 pods) behind L4 Load Balancer",
          "Redis lookup maps recipient `user_id` to their connected Gateway node",
          "Cassandra stores undelivered messages until ACKed",
        ],
        bottleneckSolved: "Routes messages across multiple WebSocket servers.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000+ Concurrent",
        rps: "~1,000,000+ msg/s",
        architectureSummary: "Multi-region Erlang/Go WebSocket Edge + Group Fanout Kafka + Pre-signed E2EE Blob CDN + APNs/FCM Push Fallback.",
        componentsAddedOrScaled: [
          "L4 NLB maintains millions of long-lived TCP/TLS sockets",
          "Group Service fans out group messages (up to 1,024 members) asynchronously",
          "Offline recipients receive push wake-up via APNs/FCM",
        ],
        bottleneckSolved: "Handles millions of persistent sockets and group fanout storms.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Redis Connection Routing Table + L4 Load Balancer",
        problemSolved: "Finding which gateway pod holds Recipient B's live WebSocket",
        whereApplied: "Chat Service -> Redis -> Target WebSocket Gateway",
        howItWorks: "On connect, Gateway writes `SET conn:userB gateway_14 EX 300`; sender pushes directly via gRPC.",
        withoutIt: "Broadcasting across all gateway nodes creates O(N²) network noise.",
        tradeoffs: "Requires heartbeat TTL refreshes and offline fallback to Cassandra.",
      },
    ],
  },

  "sd-hld-case-12": {
    capacityBreakdown: {
      registeredUsers: "100M total users",
      dau: "30M DAU",
      concurrentUsers: "100K - 1M concurrent workspace users",
      avgRps: "~100,000 channel events/s",
      peakRps: "~500,000 events/s (including typing/presence)",
      readWriteRatio: "5 : 1 (Channel history reads + live fanout)",
      storageEstimate: "~50 TB/year searchable messages + Elasticsearch index",
      bandwidthEstimate: "~200 MB/s WebSocket presence & message streams",
      assumptionsAndMath: [
        "1M active workspace users sending/receiving ~6 channel messages/min -> (1M × 6) / 60 = 100,000 msg/s.",
        "Presence heartbeats every 30s -> 1M / 30 ≈ 33,000 Redis presence updates/s.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 msg/s",
        architectureSummary: "2 WebSocket servers + PostgreSQL channel messages.",
        componentsAddedOrScaled: ["WebSocket App + PostgreSQL `(channel_id, msg_id)`"],
        bottleneckSolved: "Ordered channel history with simple polling/WS.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~20,000 msg/s",
        architectureSummary: "Channel Pub/Sub via Redis/Kafka + Cassandra `(channel_id, bucket, msg_id)` + Elasticsearch full-text search.",
        componentsAddedOrScaled: [
          "Redis Pub/Sub fans out channel messages to subscribed Gateway pods",
          "Cassandra time-bucketed partitions prevent giant hot channels",
          "Elasticsearch indexes messages asynchronously via Kafka",
        ],
        bottleneckSolved: "Stops full-text search and channel history from overloading primary DB.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~100,000+ msg/s",
        architectureSummary: "Workspace-sharded Consistent Hash Ring + Coalesced Presence Heartbeats + Multi-AZ Gateway Fleet.",
        componentsAddedOrScaled: [
          "Consistent-hashed Channel Servers co-locate active workspace fanout",
          "Presence throttled & batched (30s Redis TTL) to prevent broadcast storms",
          "S3 + CDN handles file/snippet attachments",
        ],
        bottleneckSolved: "Prevents `O(N²)` presence storms in 50K-member Enterprise workspaces.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Time-Bucketed Cassandra Partitions",
        problemSolved: "Unbounded partition growth in years-old `#general` channels",
        whereApplied: "Message Persistence Layer",
        howItWorks: "Partition key `(channel_id, month_bucket)` bounds partition size and keeps recent scrolls fast.",
        withoutIt: "Single-partition reads degrade as channel history reaches millions of rows.",
        tradeoffs: "Scrolling across month boundaries issues sequential partition queries.",
      },
    ],
  },

  "sd-hld-case-13": {
    capacityBreakdown: {
      registeredUsers: "1B total users",
      dau: "400M DAU",
      concurrentUsers: "100K - 1M+ concurrent feed/reel viewers",
      avgRps: "~120,000 feed reads/s | ~1,200 photo/reel uploads/s",
      peakRps: "~350,000 feed reads/s | ~4,000 uploads/s",
      readWriteRatio: "100 : 1 (Massive Media Egress)",
      storageEstimate: "~150 TB/day photos/reels (~55 PB/year)",
      bandwidthEstimate: "~500+ Gbps CDN media egress at 1M concurrent viewers",
      assumptionsAndMath: [
        "100M uploads/day / 86,400 ≈ 1,157 uploads/s (4,000 peak).",
        "Avg photo+video footprint ≈ 1.5 MB -> 100M × 1.5 MB ≈ 150 TB/day.",
        "400M DAU × 25 feed scrolls/day / 86,400 ≈ 115,740 feed RPS.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 RPS",
        architectureSummary: "App server + S3 image bucket + PostgreSQL.",
        componentsAddedOrScaled: ["App Pods + S3 + PostgreSQL"],
        bottleneckSolved: "Basic upload & follower feed SQL queries.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~35,000 Feed RPS",
        architectureSummary: "Cloudflare/CloudFront CDN + Async Image/Reel Transcoding + Redis Feed Cache + PostgreSQL Read Replicas.",
        componentsAddedOrScaled: [
          "Pre-signed S3 upload URLs bypass app servers",
          "Kafka triggers thumbnail/WebP/HLS transcoding workers",
          "Redis stores precomputed user home feed IDs",
        ],
        bottleneckSolved: "Removes heavy media bytes and image resizing from API servers.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~350,000 Feed RPS",
        architectureSummary: "Global Multi-CDN + Hybrid Fanout + Sharded Cassandra/PostgreSQL + Distributed Redis + ML Explore Ranking.",
        componentsAddedOrScaled: [
          "Hybrid push/pull fanout handles 100M-follower creator posts",
          "Sharded Postgres/Cassandra by `user_id` + `post_id`",
          "Edge CDN caches 95%+ of viral reels and photos near users",
        ],
        bottleneckSolved: "Handles global viral reels and celebrity fanout spikes seamlessly.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Direct-to-S3 Pre-signed Uploads + Edge CDN",
        problemSolved: "Multi-MB image/reel streams saturating API servers",
        whereApplied: "Client -> S3 Presigned URL -> CDN Edge",
        howItWorks: "API issues short-lived S3 upload URL; client uploads directly, S3 triggers Kafka transcoding.",
        withoutIt: "App pods run out of memory/sockets proxying large media uploads.",
        tradeoffs: "Requires async webhook/callback to mark post ready after upload.",
      },
    ],
  },

  "sd-hld-case-14": {
    capacityBreakdown: {
      registeredUsers: "80M consumers + 500K restaurants + 1M riders",
      dau: "15M DAU",
      concurrentUsers: "100K - 1M concurrent dinner-peak users",
      avgRps: "~15,000 browse/track RPS | ~1,000 orders/s",
      peakRps: "~60,000 RPS (8 PM dinner rush) | ~100K driver GPS/s",
      readWriteRatio: "15 : 1 browse/tracking vs order writes",
      storageEstimate: "~12 TB/year orders, menus & geo-audit logs",
      bandwidthEstimate: "~180 MB/s peak API + WebSocket/SSE live tracking",
      assumptionsAndMath: [
        "10M orders/day -> concentrated 40% in 2 dinner hours -> (4M / 7,200s) ≈ 555 avg / 2,000 peak orders/s.",
        "100K concurrent riders pinging every 5s -> 20,000 GPS writes/s (100K at 1M peak).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~150 RPS",
        architectureSummary: "Modular app + PostgreSQL + polling order status.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL (Orders, Menus, Riders)"],
        bottleneckSolved: "Simple local restaurant discovery & order checkout.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~20,000 RPS",
        architectureSummary: "Elasticsearch geo-restaurant search + Redis menu/cart cache + Redis Geo rider pool + Kafka order Saga.",
        componentsAddedOrScaled: [
          "Redis caches hot restaurant menus (95%+ hit rate)",
          "Redis Geo tracks live rider locations in RAM",
          "Kafka coordinates Order -> Restaurant -> Rider Dispatch Saga",
        ],
        bottleneckSolved: "Prevents dinner-rush menu browsing from crushing Orders DB.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~60,000+ API / 100K GPS RPS",
        architectureSummary: "City-sharded H3 Dispatch + SSE/WebSocket Live ETA Gateway + Sharded Orders DB + Outbox Pattern.",
        componentsAddedOrScaled: [
          "City-level H3 sharding isolates regional dinner peaks",
          "Transactional Outbox guarantees zero lost orders between DB & Kafka",
          "CDN + Edge caching for restaurant imagery and static menus",
        ],
        bottleneckSolved: "Zero double-assigned riders and sub-second live ETA updates.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Transactional Outbox + Saga Pattern",
        problemSolved: "Partial failure between DB order commit and Kafka rider-dispatch event",
        whereApplied: "Order Service PostgreSQL -> CDC/Outbox -> Kafka",
        howItWorks: "Order and Outbox row commit in 1 ACID DB transaction; Debezium/relay publishes reliably to Kafka.",
        withoutIt: "Customers get charged without a rider ever being dispatched.",
        tradeoffs: "Adds slight relay latency (50-200ms) and requires consumer idempotency.",
      },
    ],
  },

  "sd-hld-case-15": {
    capacityBreakdown: {
      registeredUsers: "300M shoppers",
      dau: "60M DAU",
      concurrentUsers: "100K - 1M concurrent shoppers",
      avgRps: "~40,000 catalog/search RPS | ~1,500 orders/s",
      peakRps: "~200,000 RPS (Prime Day / Sale)",
      readWriteRatio: "50 : 1 (Catalog reads vs checkout writes)",
      storageEstimate: "~50 TB/year orders, inventory & catalog + PB images on S3",
      bandwidthEstimate: "~400 MB/s API + multi-Tbps CDN product images",
      assumptionsAndMath: [
        "60M DAU × 50 catalog views/day / 86,400 ≈ 34,700 avg catalog RPS (200K Prime Day peak).",
        "10M orders/day / 86,400 ≈ 115 avg / 1,500 peak checkout RPS.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~400 RPS",
        architectureSummary: "App server + PostgreSQL for catalog, cart, and orders.",
        componentsAddedOrScaled: ["App Pods + Primary PostgreSQL"],
        bottleneckSolved: "ACID checkout and simple SQL catalog queries.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~40,000 RPS",
        architectureSummary: "Elasticsearch product search + Redis Cart/Catalog cache + S3/CDN product media + Kafka order events.",
        componentsAddedOrScaled: [
          "Elasticsearch powers faceted search & typo tolerance",
          "Redis stores ephemeral shopping carts & hot product pages",
          "Read Replicas offload catalog reads from checkout primary",
        ],
        bottleneckSolved: "Prevents `LIKE '%shoes%'` full-table scans from stalling checkouts.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~200,000+ RPS",
        architectureSummary: "CQRS Search/Catalog isolation + Sharded Order DB + Optimistic/Atomic Inventory Reservation + Saga Fulfillment.",
        componentsAddedOrScaled: [
          "Separate read-optimized Catalog/Search tier from ACID Inventory/Order tier",
          "Order DB sharded by `user_id` / `order_id`",
          "Kafka Saga orchestrates Inventory -> Payment -> Warehouse Shipping",
        ],
        bottleneckSolved: "Isolates browsing surges from critical payment & inventory ACID writes.",
      },
    ],
    scalingDecisions: [
      {
        technique: "CQRS Separation (Elasticsearch Reads vs ACID Checkout)",
        problemSolved: "Heavy search & filter traffic slowing down order transactions",
        whereApplied: "Catalog/Search Service vs Order/Inventory Service",
        howItWorks: "Catalog updates stream via Kafka to Elasticsearch & Redis; checkout hits ACID Inventory DB only.",
        withoutIt: "Sale-day browsing locks out paying customers.",
        tradeoffs: "Product price/stock edits take ~1s to reflect in search index.",
      },
    ],
  },

  "sd-hld-case-16": {
    capacityBreakdown: {
      registeredUsers: "10M merchants / 300M buyers",
      dau: "50M DAU",
      concurrentUsers: "100K - 1M concurrent checkout sessions",
      avgRps: "~5,000 payment TPS",
      peakRps: "~30,000 payment TPS",
      readWriteRatio: "1 : 3 (Strict ACID Write & Audit-Heavy)",
      storageEstimate: "~30 TB/year immutable double-entry financial ledger",
      bandwidthEstimate: "~30 MB/s encrypted TLS 1.3 + mTLS bank traffic",
      assumptionsAndMath: [
        "100,000 concurrent buyers submitting ~3 checkout steps/min -> (100,000 × 3) / 60 = 5,000 TPS.",
        "Every payment writes 2+ ledger rows (`DEBIT`, `CREDIT`) + idempotency record.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 TPS",
        architectureSummary: "Stateless Payment API + PostgreSQL ACID Double-Entry Ledger + `Idempotency-Key` unique index.",
        componentsAddedOrScaled: ["2 App Pods + PostgreSQL Synchronous Replica"],
        bottleneckSolved: "Zero double-charges and exact financial consistency.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~5,000 TPS",
        architectureSummary: "PCI-DSS Tokenization Vault + Idempotency Redis/DB Gate + Multi-PSP Router + Kafka Webhook Outbox.",
        componentsAddedOrScaled: [
          "Isolated PCI Vault tokenizes PAN/CVV before core ledger",
          "Smart PSP Router balances Stripe/Adyen/Visa calls with circuit breakers",
          "Transactional Outbox + Kafka delivers signed merchant webhooks",
        ],
        bottleneckSolved: "Prevents slow bank APIs from exhausting payment thread pools.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~30,000 TPS",
        architectureSummary: "Sharded Ledger (CockroachDB/Vitess by `merchant_id`) + Async Reconciliation Engine + Multi-Region Active-Active Failover.",
        componentsAddedOrScaled: [
          "Sharded ACID ledger scales writes horizontally without losing serializability",
          "Nightly/streaming settlement reconciliation detects PSP drift automatically",
          "Active-active regional gateways route around PSP brownouts",
        ],
        bottleneckSolved: "Maintains 99.999% payment uptime and strict double-entry integrity.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Idempotency Keys + Double-Entry Ledger",
        problemSolved: "Duplicate charges when mobile clients retry timed-out payment requests",
        whereApplied: "Payment API + Ledger PostgreSQL",
        howItWorks: "`UNIQUE(merchant_id, idempotency_key)` locks first attempt and replays saved response on retries.",
        withoutIt: "Network retries charge customers twice.",
        tradeoffs: "Requires 24-72h idempotency key retention and careful state-machine transitions.",
      },
    ],
  },

  "sd-hld-case-17": {
    capacityBreakdown: {
      registeredUsers: "100M moviegoers",
      dau: "10M DAU",
      concurrentUsers: "100K - 1M concurrent blockbuster ticket buyers",
      avgRps: "~5,000 browse RPS | ~500 seat-lock RPS",
      peakRps: "~150,000 RPS (blockbuster opening) | ~20,000 seat-lock RPS",
      readWriteRatio: "30 : 1 (Browse vs Seat Booking)",
      storageEstimate: "~5 TB/year shows, seats & booking ledger",
      bandwidthEstimate: "~200 MB/s peak seat-map & CDN poster traffic",
      assumptionsAndMath: [
        "1M waiting fans refreshing seat map every 10s -> 1,000,000 / 10 = 100,000+ read RPS.",
        "Seat map for a 300-seat hall is ~5 KB JSON -> easily cached in Redis for 1-2s.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 RPS",
        architectureSummary: "App server + PostgreSQL `SHOW_SEATS` with `version` optimistic locking.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL `(show_id, seat_id)`"],
        bottleneckSolved: "Prevents double-booking two users into the same seat.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~30,000 Browse / 3,000 Lock RPS",
        architectureSummary: "Redis Distributed Seat Hold (`SET seat:show1:A1 user NX EX 600`) + CDN/Redis Seat Map Cache + Payment Webhook.",
        componentsAddedOrScaled: [
          "Redis `NX EX 600` holds selected seats for 10 minutes during checkout",
          "Redis caches seat availability map to absorb 95% of refreshes",
          "PostgreSQL confirms booking atomically on payment success",
        ],
        bottleneckSolved: "Eliminates long-held DB row locks while users enter card details.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~150,000+ RPS",
        architectureSummary: "Virtual Waiting Room Queue + City/Theater-Sharded DB + WebSocket/SSE Live Seat Updates + Saga Payment Refund.",
        componentsAddedOrScaled: [
          "Waiting room throttles blockbuster traffic into seat-locking tier",
          "Sharded DB by `city_id` / `theater_id` isolates regional premieres",
          "SSE/WebSocket pushes live booked-seat diffs instead of full-map polling",
        ],
        bottleneckSolved: "Prevents blockbuster launches from taking down unrelated theaters.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Redis TTL Seat Hold (`NX EX 600`) + DB Optimistic Version",
        problemSolved: "Abandoned checkouts permanently locking seats or double-booking",
        whereApplied: "Booking Service -> Redis + PostgreSQL",
        howItWorks: "Redis reserves seat with 10-min TTL; DB confirms with `WHERE status='HELD' AND version=v`.",
        withoutIt: "DB transactions stay open during 3-min payment flows and deadlock.",
        tradeoffs: "Must handle edge case where payment succeeds right after 10-min TTL expires (auto-refund Saga).",
      },
    ],
  },

  "sd-hld-case-18": {
    capacityBreakdown: {
      registeredUsers: "500M users",
      dau: "100M DAU",
      concurrentUsers: "100K - 1M active file sync clients",
      avgRps: "~30,000 metadata/sync RPS",
      peakRps: "~120,000 metadata RPS + multi-Gbps chunk sync",
      readWriteRatio: "2 : 1 (Frequent background sync + downloads)",
      storageEstimate: "~100+ PB deduplicated 4 MB file chunks in S3",
      bandwidthEstimate: "~500 Gbps edge chunk upload/download (cut 70% via delta sync)",
      assumptionsAndMath: [
        "100M DAU syncing ~25 small file edits/day -> 2.5B sync calls / 86,400 ≈ 29,000 RPS.",
        "4 MB fixed/CDC chunking ensures editing 10 KB in a 100 MB file uploads only 1 chunk (4 MB), not 100 MB.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 RPS",
        architectureSummary: "App server + S3 whole-file uploads + PostgreSQL file metadata.",
        componentsAddedOrScaled: ["App Pods + S3 Bucket + PostgreSQL"],
        bottleneckSolved: "Basic cloud storage and file versioning.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~30,000 RPS",
        architectureSummary: "Block/Chunk Server (4 MB SHA-256 deduplicated chunks) + Direct S3 Presigned Chunks + Long-Poll/WebSocket Sync Notification.",
        componentsAddedOrScaled: [
          "Client splits files into 4 MB SHA-256 chunks; already-stored hashes skip upload",
          "Notification Service pushes sync deltas to user's other devices",
          "Redis caches recent file metadata & share ACLs",
        ],
        bottleneckSolved: "Cuts upload bandwidth and storage by 60-75% via block deduplication.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~120,000+ RPS",
        architectureSummary: "Sharded Metadata DB (`workspace_id` / `user_id`) + Edge CDN for shared files + Cold Glacier Tiering + Kafka Sync Bus.",
        componentsAddedOrScaled: [
          "Metadata DB sharded horizontally by `user_id`",
          "Kafka fans out shared-folder change events to collaborators",
          "Edge PoPs accelerate multi-chunk uploads/downloads globally",
        ],
        bottleneckSolved: "Supports billions of file revisions and instant multi-device sync.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Content-Addressable 4 MB Chunking + Delta Sync",
        problemSolved: "Re-uploading entire 500 MB files on small edits",
        whereApplied: "Desktop/Mobile Sync Client + Block Service + S3",
        howItWorks: "Files are hashed in 4 MB blocks; only modified/unseen SHA-256 chunks upload directly to S3.",
        withoutIt: "Bandwidth costs explode and mobile sync drains battery.",
        tradeoffs: "Requires metadata chunk-manifest assembly and garbage-collecting orphaned chunks.",
      },
    ],
  },

  "sd-hld-case-19": {
    capacityBreakdown: {
      registeredUsers: "1B searchers",
      dau: "300M DAU",
      concurrentUsers: "100K - 1M concurrent typists",
      avgRps: "~100,000 prefix RPS",
      peakRps: "~300,000 prefix RPS (every keystroke)",
      readWriteRatio: "1000 : 1 (Reads vs periodic Trie rebuilds)",
      storageEstimate: "~50 GB in-memory Trie snapshots across shards",
      bandwidthEstimate: "~150 MB/s lightweight JSON responses (<500B each)",
      assumptionsAndMath: [
        "100,000 concurrent typists typing ~60 keystrokes/min -> (100,000 × 60) / 60 = 100,000 RPS (debounced 150ms).",
        "Each Trie node caches Top-10 suggestions -> lookup takes O(prefix_length) ≈ < 2ms.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~500 RPS",
        architectureSummary: "SQL `LIKE 'app%' ORDER BY freq DESC LIMIT 10` or small single-node Trie.",
        componentsAddedOrScaled: ["App Pod + In-memory Trie / PostgreSQL prefix index"],
        bottleneckSolved: "Sub-20ms prefix matching for small dictionaries.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~100,000 RPS",
        architectureSummary: "Client 150ms Debounce + CDN Edge Caching + Read-Only In-Memory Trie Fleet (Top-10 precomputed per node).",
        componentsAddedOrScaled: [
          "150ms client debounce cuts keystroke RPS by 50%",
          "Edge CDN + Browser cache serve common prefixes (`a`, `ap`, `app`) in <5ms",
          "Kafka logs queries -> Spark/Flink builds fresh Trie snapshots every 15-60 mins",
        ],
        bottleneckSolved: "Removes real-time Trie mutation locks on the hot read path.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~300,000+ RPS",
        architectureSummary: "Prefix-Range Sharded Trie Servers (`a-c`, `d-g`, ...) + Regional Edge PoPs + Trending Boost Layer.",
        componentsAddedOrScaled: [
          "Trie sharded by 1st-2nd prefix characters so every shard fits in RAM",
          "Blue-green atomic pointer swap reloads new Trie without downtime",
          "Real-time trending stream injects breaking queries within seconds",
        ],
        bottleneckSolved: "Guarantees <15ms p99 autocomplete even for multi-billion query corpora.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Precomputed Top-K Trie + Atomic Snapshot Swap",
        problemSolved: "Traversing entire subtrees and sorting millions of phrases per keystroke",
        whereApplied: "Offline/Streaming Trie Builder -> Read-Only Trie Pods",
        howItWorks: "Every prefix node pre-stores its Top-10 phrases; pods serve O(L) memory lookups and swap snapshots atomically.",
        withoutIt: "Live tree sorting and write locks push latency >200ms and ruin typeahead UX.",
        tradeoffs: "New trending terms have a short ingestion lag unless merged from a small trending cache.",
      },
    ],
  },

  "sd-hld-case-20": {
    capacityBreakdown: {
      registeredUsers: "500M users",
      dau: "150M DAU",
      concurrentUsers: "100K - 1M concurrent feed scrollers",
      avgRps: "~35,000 ranked feed RPS",
      peakRps: "~120,000 ranked feed RPS",
      readWriteRatio: "50 : 1 (ML Ranking + Hydration heavy)",
      storageEstimate: "~100 TB feature store + post metadata",
      bandwidthEstimate: "~250 MB/s feed payloads + CDN media",
      assumptionsAndMath: [
        "150M DAU × 20 feed loads/day / 86,400 ≈ 34,722 avg feed RPS.",
        "Each feed request scores ~500 candidate posts through a lightweight 2-stage ML ranker in <40ms.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 RPS",
        architectureSummary: "Chronological SQL query + simple engagement boost formula.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL"],
        bottleneckSolved: "Fast chronological feed without ML infra.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~35,000 RPS",
        architectureSummary: "2-Stage Ranking Funnel: Candidate Generation (Redis/Vector DB) -> Batch ML Scorer (GPU/ONNX) + Redis Feature Store.",
        componentsAddedOrScaled: [
          "Candidate Generator narrows 100M posts down to 500 candidates in 5ms",
          "Redis Feature Store serves user/author affinity vectors in <2ms",
          "Pre-ranked feed cache (5-min TTL) avoids re-scoring every scroll page",
        ],
        bottleneckSolved: "Makes deep ML ranking affordable within a 100ms latency budget.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~120,000+ RPS",
        architectureSummary: "Distributed Vector/ANN Retrieval + Batched TensorRT Inference + Kafka Real-Time Feedback Loop + Graceful Chronological Fallback.",
        componentsAddedOrScaled: [
          "Kafka + Flink updates user click/skip features within seconds",
          "Circuit breaker falls back to cached chronological feed if ML ranker times out",
          "Cursor-based pagination caches top-200 ranked IDs per user session",
        ],
        bottleneckSolved: "Keeps feeds available and personalized under massive ML inference load.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Two-Stage Retrieval + Ranking Funnel",
        problemSolved: "Running heavy neural rankers across millions of posts per request",
        whereApplied: "Feed Mixer -> Candidate Service -> ML Ranker",
        howItWorks: "Fast retrieval picks 500 candidates; heavy ranker scores only those 500 in parallel.",
        withoutIt: "GPU inference latency exceeds seconds and costs 100× more.",
        tradeoffs: "Good posts missed by Stage-1 retrieval cannot be rescued by Stage-2.",
      },
    ],
  },
};
