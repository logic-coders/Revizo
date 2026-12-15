import { HLDScalingPatch } from "./hld-scaling-enrichments-part1";

export const hldScalingEnrichmentsPart2: Record<string, HLDScalingPatch> = {
  "sd-hld-case-21": {
    capacityBreakdown: {
      registeredUsers: "150M ticket buyers",
      dau: "15M DAU",
      concurrentUsers: "100K - 1M concurrent stadium concert buyers",
      avgRps: "~4,000 browse RPS | ~800 checkout TPS",
      peakRps: "~200,000 RPS during stadium tour on-sale",
      readWriteRatio: "40 : 1 (Browse/Refresh vs Seat Lock)",
      storageEstimate: "~8 TB/year events, venues, seats & tickets",
      bandwidthEstimate: "~250 MB/s interactive SVG venue map & checkout traffic",
      assumptionsAndMath: [
        "1M waiting fans polling queue/venue map every 5s -> 1,000,000 / 5 = 200,000 RPS.",
        "80,000 stadium seats sell out in 10 mins -> ~133 seat commits/sec peak writes.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 RPS",
        architectureSummary: "App server + PostgreSQL `SELECT ... FOR UPDATE` or optimistic `version` lock.",
        componentsAddedOrScaled: ["App Pods + Primary PostgreSQL"],
        bottleneckSolved: "Exact ACID seat reservation for small venues.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~40,000 RPS",
        architectureSummary: "Redis Distributed Seat Hold (`NX EX 480`) + CDN/Redis Venue Map + Async Kafka Ticket PDF/QR generation.",
        componentsAddedOrScaled: [
          "Redis holds selected seats for 8 minutes during payment",
          "CDN + Redis cache static venue layout JSON",
          "Kafka generates QR PDFs & confirmation emails asynchronously",
        ],
        bottleneckSolved: "Protects PostgreSQL from seat-map refresh floods.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~200,000+ RPS",
        architectureSummary: "Edge Virtual Waiting Room (Token Queue) + Event-ID Sharded DB + Bot/Turnstile Edge Shield + Saga Refund.",
        componentsAddedOrScaled: [
          "Waiting Room admits batches of 5,000 users/min into seat-selection tier",
          "Database partitioned by `event_id` isolates mega-concerts",
          "Edge WAF + Bot detection blocks automated scalper scripts",
        ],
        bottleneckSolved: "Prevents 1M concurrent scalpers from deadlocking stadium seat rows.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Virtual Waiting Room + Partitioned `event_id` DB",
        problemSolved: "1M concurrent requests hitting 80K rows in one single DB shard",
        whereApplied: "CDN Edge Queue + Booking Service",
        howItWorks: "Edge issues FIFO queue JWT tokens and drips traffic smoothly to match DB capacity.",
        withoutIt: "DB connection pools saturate and users get 504 timeouts mid-payment.",
        tradeoffs: "Users wait in a queue page instead of seeing instant failure.",
      },
    ],
  },

  "sd-hld-case-22": {
    capacityBreakdown: {
      registeredUsers: "50M bank accounts",
      dau: "15M DAU",
      concurrentUsers: "100K - 1M mobile/ATM banking sessions",
      avgRps: "~5,000 balance/tx RPS",
      peakRps: "~25,000 TPS (salary day / bill-pay spike)",
      readWriteRatio: "2 : 1 (Balance checks + atomic transfers)",
      storageEstimate: "~40 TB/year immutable append-only double-entry ledger",
      bandwidthEstimate: "~25 MB/s mTLS + ISO-8583 / gRPC internal payloads",
      assumptionsAndMath: [
        "15M DAU × 5 balance/transfer actions/day / 86,400 ≈ 868 avg / 25,000 peak TPS.",
        "Every transfer writes 2 immutable ledger entries (`DEBIT` + `CREDIT`) + 1 audit row.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 TPS",
        architectureSummary: "Core Banking Service + PostgreSQL Serializable/Repeatable-Read ACID ledger.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL Synchronous Standby"],
        bottleneckSolved: "Zero negative-balance or lost-update anomalies.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~5,000 TPS",
        architectureSummary: "Ordered Lock Acquisition (`min(acctA, acctB)`) + Read Replicas for statement history + Idempotency Gate + Kafka Fraud/Alert stream.",
        componentsAddedOrScaled: [
          "Deadlock-free account lock ordering prevents circular transfer deadlocks",
          "Read Replicas serve statement PDF/history queries",
          "Kafka CDC feeds real-time AML/fraud scoring",
        ],
        bottleneckSolved: "Separates heavy statement reads from critical transfer locks.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~25,000+ TPS",
        architectureSummary: "Raft/Spanner-style Distributed ACID Ledger (CockroachDB) + Saga Cross-Bank Clearing + Multi-Region Synchronous Quorum.",
        componentsAddedOrScaled: [
          "Sharded Raft-replicated ledger scales across regions with zero RPO",
          "Hot settlement accounts split into sub-buckets to avoid single-row lock bottleneck",
          "Outbox pattern guarantees exactly-once inter-bank clearing messages",
        ],
        bottleneckSolved: "Eliminates single-primary write ceiling while preserving strict ACID.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Deterministic Lock Ordering + Hot-Account Sub-Bucketing",
        problemSolved: "Transfer deadlocks (`A->B` vs `B->A`) and hot merchant/clearing account contention",
        whereApplied: "Ledger Transaction Engine",
        howItWorks: "Always lock lower `account_id` first; split high-TPS clearing accounts into N shards summed on read.",
        withoutIt: "Concurrent transfers deadlock or serialize on 1 global clearing row.",
        tradeoffs: "Reading hot clearing account balance requires summing N sub-rows.",
      },
    ],
  },

  "sd-hld-case-23": {
    capacityBreakdown: {
      registeredUsers: "50K warehouses / 50M SKU-location pairs",
      dau: "5M internal/merchant ops + 30M shoppers",
      concurrentUsers: "100K - 1M concurrent stock checks & reservations",
      avgRps: "~15,000 stock reads/s | ~2,000 reserve/deduct TPS",
      peakRps: "~80,000 stock reads/s | ~15,000 reserve TPS",
      readWriteRatio: "8 : 1 (Product availability vs stock mutations)",
      storageEstimate: "~10 TB/year inventory ledger & warehouse movements",
      bandwidthEstimate: "~45 MB/s ERP/warehouse scanner & checkout traffic",
      assumptionsAndMath: [
        "50M SKU-warehouse rows × 500B ≈ 25 GB hot state (fits cleanly in sharded Redis/Postgres).",
        "100K concurrent buyers checking stock ~9 times/min -> (100K × 9) / 60 = 15,000 read RPS.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 RPS",
        architectureSummary: "Inventory API + PostgreSQL optimistic `version` check on `(sku_id, warehouse_id)`.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL"],
        bottleneckSolved: "Prevents negative inventory at modest traffic.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~15,000 Read / 2,000 Write RPS",
        architectureSummary: "Redis Stock Cache for product pages + PostgreSQL `RESERVATIONS` table with TTL + Kafka Warehouse Sync.",
        componentsAddedOrScaled: [
          "Redis caches display availability (`In Stock` / `Low Stock`)",
          "Two-step Reserve -> Commit prevents overselling during checkout",
          "TTL sweeper releases expired unpaid holds",
        ],
        bottleneckSolved: "Stops catalog browsing from hitting the transactional stock DB.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~80,000+ Read / 15,000 Write RPS",
        architectureSummary: "Region/Warehouse Sharded Inventory DB + Redis Lua Hot-SKU Gate + Event-Sourced Stock Ledger + Kafka CDC.",
        componentsAddedOrScaled: [
          "Sharded by `(warehouse_region, sku_id)` for parallel writes",
          "Hot SKUs gated in Redis Lua before async DB ledger commit",
          "Kafka syncs ERP/WMS barcode scans with online store",
        ],
        bottleneckSolved: "Handles flash-sale hot SKUs and multi-warehouse fulfillment seamlessly.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Two-Phase Inventory Reservation with TTL",
        problemSolved: "Overselling during async payment flows or holding stock forever on abandoned carts",
        whereApplied: "Inventory Service -> PostgreSQL / Redis",
        howItWorks: "`available = total - reserved`; reservation creates a 10-min expiring hold row before final deduction.",
        withoutIt: "Either items oversell or unpaid carts lock inventory indefinitely.",
        tradeoffs: "Requires background expiry sweeper and reconciliation.",
      },
    ],
  },

  "sd-hld-case-24": {
    capacityBreakdown: {
      registeredUsers: "5,000 microservices / 50,000 nodes",
      dau: "Continuous 24/7 telemetry stream",
      concurrentUsers: "10K - 100K+ emitting pods/agents",
      avgRps: "~500,000 log events/s",
      peakRps: "~2,500,000 log events/s (incident storm)",
      readWriteRatio: "1 : 100 (Massive Write-Heavy Append & Indexing)",
      storageEstimate: "~200 TB/day raw logs (~40 TB/day Zstd compressed)",
      bandwidthEstimate: "~1 GB/s compressed ingest traffic",
      assumptionsAndMath: [
        "50,000 servers × 10 logs/s = 500,000 avg logs/s (5× incident storm = 2.5M logs/s).",
        "1 KB/log × 500,000/s × 86,400 ≈ 43 TB/day raw (~8-10 TB/day compressed).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Services/Threads",
        rps: "~2,000 logs/s",
        architectureSummary: "FluentBit agents shipping directly to a small 3-node Elasticsearch/OpenSearch cluster.",
        componentsAddedOrScaled: ["FluentBit DaemonSet + 3-node OpenSearch"],
        bottleneckSolved: "Centralized searchable logs for small fleets.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Pods/Clients",
        rps: "~500,000 logs/s",
        architectureSummary: "Log Agents -> Kafka Ingest Buffer -> Flink/Vector Parser -> Time-Series/OpenSearch Hot Cluster + S3 Cold Tier.",
        componentsAddedOrScaled: [
          "Kafka buffers incident log spikes so OpenSearch doesn't crash",
          "Agents batch & Zstd-compress 500 logs per HTTP/gRPC call",
          "Hot/Warm/Cold ILM moves logs >7 days old to cheap S3 Parquet",
        ],
        bottleneckSolved: "Prevents log storms during outages from crashing the logging backend.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Telemetry Sources",
        rps: "~2,500,000 logs/s",
        architectureSummary: "Multi-Region Kafka + ClickHouse/Loki Columnar Storage + Tail-Based Trace Sampling + Quota Rate Limiter per Tenant.",
        componentsAddedOrScaled: [
          "Per-service log rate caps stop infinite-loop bug logs from starving other teams",
          "Tail-based sampling retains 100% of error traces and 1% of healthy 200 OKs",
          "Columnar ClickHouse cuts index RAM overhead by 5-10× vs full inverted indexes",
        ],
        bottleneckSolved: "Controls petabyte storage costs while preserving 100% error visibility.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Kafka Ingest Buffer + Hot/Cold S3 Tiering",
        problemSolved: "Log-storm spikes during production outages overwhelming search indexers",
        whereApplied: "Collector Gateway -> Kafka -> Indexer -> S3",
        howItWorks: "Kafka absorbs 10× spikes on sequential disk; indexers drain smoothly and archive old shards to S3.",
        withoutIt: "Logging fails right when engineers need it most—during an outage.",
        tradeoffs: "Brief 5-15s lag before brand-new logs appear in search UI during storms.",
      },
    ],
  },

  "sd-lld-case-1": {
    capacityBreakdown: {
      registeredUsers: "50M drivers across 10,000 smart garages",
      dau: "5M daily parkers",
      concurrentUsers: "1,000 - 1M across global multi-garage cloud",
      avgRps: "~1,500 gate/spot updates/s",
      peakRps: "~15,000 RPS (morning office rush & stadium exits)",
      readWriteRatio: "5 : 1 (Availability displays vs ticket/payment writes)",
      storageEstimate: "~2 TB/year tickets, ANPR logs & payments",
      bandwidthEstimate: "~15 MB/s IoT gate telemetry + ANPR metadata",
      assumptionsAndMath: [
        "10,000 garages × 200 entries/hour during rush = 2M/hr ≈ 555 writes/s (3× peak ~1,700 write/s + 13K display/app reads).",
        "100,000 concurrent app users checking nearby garage spots ~3 times/min -> (100,000 × 3) / 60 = 5,000 read RPS.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 RPS",
        architectureSummary: "Single-garage local controller + PostgreSQL row locks for spot assignment.",
        componentsAddedOrScaled: ["Local Edge/App Server + PostgreSQL"],
        bottleneckSolved: "Thread-safe multi-gate spot allocation inside 1 garage.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~5,000 RPS",
        architectureSummary: "API Gateway + Stateless Parking Service Fleet + Redis Min-Heap/Sorted Set per garage + PostgreSQL Primary/Replica.",
        componentsAddedOrScaled: [
          "Redis `ZPOPMIN` allocates nearest free spot in O(log S) <2ms",
          "L7 Load Balancer distributes gate & mobile traffic across stateless pods",
          "Read Replicas serve live dashboard availability",
        ],
        bottleneckSolved: "Eliminates SQL table scans across thousands of garages.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~15,000+ RPS",
        architectureSummary: "Garage-ID Partitioned Redis & PostgreSQL + Edge Offline SQLite Sync + Kafka Payment/Audit Pipeline.",
        componentsAddedOrScaled: [
          "Sharded by `garage_id` keeps every garage's transactions single-shard",
          "Edge gate agents cache local spot state to operate offline during ISP drops",
          "Kafka streams exit payments & occupancy analytics asynchronously",
        ],
        bottleneckSolved: "Zero gate lockouts during cloud/network brownouts and regional rush hours.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Redis `ZPOPMIN` + `garage_id` Sharding",
        problemSolved: "Concurrent gates assigning the same nearest parking spot",
        whereApplied: "Parking Service -> Redis Cluster -> PostgreSQL",
        howItWorks: "Free spots per `(garage, type)` live in a Redis Sorted Set scored by gate distance; `ZPOPMIN` pops atomically.",
        withoutIt: "SQL `FOR UPDATE` locks serialize gates and time out during stadium exits.",
        tradeoffs: "Must sync Redis free-spot set on DB recovery/startup.",
      },
    ],
  },

  "sd-lld-case-2": {
    capacityBreakdown: {
      registeredUsers: "100K smart buildings / 1M elevator cars",
      dau: "20M daily riders",
      concurrentUsers: "1,000 - 1M concurrent IoT cars & hall calls",
      avgRps: "~25,000 telemetry & hall-call events/s",
      peakRps: "~100,000 events/s (9 AM office tower rush)",
      readWriteRatio: "1 : 4 (Telemetry write-heavy + dispatch reads)",
      storageEstimate: "~15 TB/year predictive maintenance telemetry",
      bandwidthEstimate: "~40 MB/s MQTT/gRPC IoT telemetry",
      assumptionsAndMath: [
        "100,000 active cars reporting floor/load every 4s -> 25,000 telemetry writes/s.",
        "Hall call latency SLA < 50ms locally at building edge controller.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 events/s",
        architectureSummary: "Single building edge controller running LOOK/SCAN scheduler + local SQLite/Postgres.",
        componentsAddedOrScaled: ["Edge Controller + Local DB"],
        bottleneckSolved: "Deterministic <10ms elevator dispatch inside one building.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~25,000 events/s",
        architectureSummary: "MQTT/gRPC IoT Gateway + Stateless Fleet Telemetry Service + Redis Building State + TimescaleDB.",
        componentsAddedOrScaled: [
          "Edge-first dispatch keeps physical safety & button latency <20ms",
          "Redis caches live shaft/car states for mobile destination-dispatch apps",
          "TimescaleDB stores car vibration/motor telemetry",
        ],
        bottleneckSolved: "Prevents cloud latency from ever delaying physical elevator doors.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~100,000+ events/s",
        architectureSummary: "Regional IoT Brokers + Kafka Partitioned by `building_id` + Flink Predictive Maintenance + Multi-AZ Control Plane.",
        componentsAddedOrScaled: [
          "Kafka partitions by `building_id` preserve strict per-shaft event ordering",
          "Flink detects cable/door wear anomalies in real time",
          "Consistent-hashed IoT gateways balance 1M persistent MQTT connections",
        ],
        bottleneckSolved: "Scales predictive maintenance globally without impacting building safety.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Edge-First Dispatch + Cloud Telemetry Split",
        problemSolved: "Cloud network jitter freezing local elevator call response",
        whereApplied: "Building Edge Controller vs Cloud IoT Fleet",
        howItWorks: "Scheduling (LOOK algorithm) runs locally at the building; telemetry streams async to cloud via Kafka.",
        withoutIt: "An internet outage traps riders or stalls hall buttons.",
        tradeoffs: "Edge controllers require periodic OTA firmware sync.",
      },
    ],
  },

  "sd-lld-case-3": {
    capacityBreakdown: {
      registeredUsers: "20M casual gamers",
      dau: "2M DAU",
      concurrentUsers: "1,000 - 1M concurrent board players",
      avgRps: "~10,000 moves/s",
      peakRps: "~50,000 moves/s",
      readWriteRatio: "2 : 1 (Board state broadcast vs move commands)",
      storageEstimate: "~1 TB/year completed match histories",
      bandwidthEstimate: "~15 MB/s lightweight WebSocket move frames",
      assumptionsAndMath: [
        "100,000 concurrent players making ~6 moves/min -> (100,000 × 6) / 60 = 10,000 moves/s (50K at 1M peak).",
        "O(1) row/col/diag integer counters keep board state < 200B per active match in Redis.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 moves/s",
        architectureSummary: "1-2 WebSocket servers holding active game state in memory + PostgreSQL match archive.",
        componentsAddedOrScaled: ["WebSocket App + PostgreSQL"],
        bottleneckSolved: "Sub-millisecond O(1) win validation in memory.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~10,000 moves/s",
        architectureSummary: "Consistent-Hashed Game Pods (pinned by `game_id`) + Redis Game State Backup + Matchmaking Queue.",
        componentsAddedOrScaled: [
          "Consistent hashing routes both players of a match to the same game pod",
          "Redis stores serialized O(1) counters for instant pod failover",
          "Redis Sorted Set matches players by ELO rating",
        ],
        bottleneckSolved: "Avoids cross-pod lock contention for turn validation.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~50,000+ moves/s",
        architectureSummary: "Regional WebSocket Edge + Sharded Game Rooms + Kafka Leaderboard & Replay Stream + Read Replicas.",
        componentsAddedOrScaled: [
          "Regional routing keeps move RTT <30ms",
          "Kafka updates global leaderboards & anti-cheat asynchronously",
          "Sharded Postgres stores completed match replays",
        ],
        bottleneckSolved: "Supports 500K simultaneous matches with zero turn-race conditions.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Consistent Hashing by `game_id` + O(1) Counter State",
        problemSolved: "Cross-server turn races and O(N²) board scans on large N×N boards",
        whereApplied: "L7 Router -> Game Engine Pods -> Redis",
        howItWorks: "Both players route to one authoritative pod executing O(1) counter checks; state checkpoints to Redis.",
        withoutIt: "Distributed DB locks on every move ruin real-time game responsiveness.",
        tradeoffs: "Pod crash requires 1-hop Redis state reload on the standby pod.",
      },
    ],
  },

  "sd-lld-case-4": {
    capacityBreakdown: {
      registeredUsers: "15M players",
      dau: "1.5M DAU",
      concurrentUsers: "1,000 - 1M concurrent multiplayer rooms",
      avgRps: "~8,000 dice rolls/s",
      peakRps: "~40,000 dice rolls/s",
      readWriteRatio: "3 : 1 (Room state updates vs dice turns)",
      storageEstimate: "~800 GB/year match & board configs",
      bandwidthEstimate: "~12 MB/s WebSocket turn broadcasts",
      assumptionsAndMath: [
        "100,000 concurrent players rolling dice ~5 times/min -> (100,000 × 5) / 60 ≈ 8,333 RPS.",
        "Each room state (`board_cfg + 4 player positions + turnIdx`) ≈ 300B in Redis.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~80 rolls/s",
        architectureSummary: "Single WebSocket server + PostgreSQL match logs.",
        componentsAddedOrScaled: ["App Pod + PostgreSQL"],
        bottleneckSolved: "Server-authoritative RNG prevents client dice cheating.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~8,000 rolls/s",
        architectureSummary: "L7 Sticky/Hashed Game Gateway + Stateless Room Workers + Redis Room State + Pub/Sub.",
        componentsAddedOrScaled: [
          "Redis stores room state with `turn_version` optimistic check",
          "Redis Pub/Sub broadcasts dice + snake/ladder jumps to 4-8 room players",
        ],
        bottleneckSolved: "Enables horizontal scaling across multiple WebSocket gateways.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~40,000+ rolls/s",
        architectureSummary: "Multi-AZ Room Shards + Kafka Match Analytics + Turn-Timeout Bot Autopilot.",
        componentsAddedOrScaled: [
          "Consistent-hashed room shards keep turn processing in local RAM",
          "Kafka emits finished match stats to leaderboard & reward services",
        ],
        bottleneckSolved: "Handles 250K+ concurrent rooms with deterministic turn ordering.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Server-Authoritative Room Shard + Redis Pub/Sub",
        problemSolved: "Client-side dice spoofing and out-of-order turn broadcasts",
        whereApplied: "Room Service -> Redis -> WebSocket Gateway",
        howItWorks: "Server rolls CSPRNG dice, applies jump map, increments `turn_version`, and publishes to room channel.",
        withoutIt: "Players tamper with dice rolls or double-roll on laggy networks.",
        tradeoffs: "Requires server-side turn timeout timers for disconnected players.",
      },
    ],
  },

  "sd-lld-case-5": {
    capacityBreakdown: {
      registeredUsers: "60M Splitwise users",
      dau: "8M DAU",
      concurrentUsers: "1,000 - 1M concurrent group members",
      avgRps: "~3,000 balance reads/s | ~400 expense writes/s",
      peakRps: "~25,000 RPS (Sunday night trip settlements)",
      readWriteRatio: "8 : 1 (Group balance views vs expense edits)",
      storageEstimate: "~6 TB/year immutable expense & settlement ledger",
      bandwidthEstimate: "~15 MB/s JSON API + receipt thumbnails on S3/CDN",
      assumptionsAndMath: [
        "100,000 concurrent trip users checking balances ~1.8 times/min -> (100,000 × 1.8) / 60 = 3,000 RPS.",
        "Simplifying debts on read/write uses min-cash-flow O(V log V) over <= 50 active group members (<1ms).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 RPS",
        architectureSummary: "App server + PostgreSQL ACID expense splits.",
        componentsAddedOrScaled: ["App Pod + Primary PostgreSQL"],
        bottleneckSolved: "Exact integer-cents split arithmetic with zero rounding drift.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~3,500 RPS",
        architectureSummary: "Materialized `group_net_balances` + Redis Balance Cache + Read Replicas + S3/CDN Receipt Images.",
        componentsAddedOrScaled: [
          "Precomputed net balance rows avoid summing years of expenses on every open",
          "Redis caches simplified debt graphs per `group_id`",
          "Kafka sends async push/email notifications on new expenses",
        ],
        bottleneckSolved: "Eliminates slow O(N_expenses) aggregation queries on large groups.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~25,000+ RPS",
        architectureSummary: "Sharded PostgreSQL by `group_id` + Outbox Pattern + Distributed Idempotency + Async Debt Simplifier.",
        componentsAddedOrScaled: [
          "Sharding by `group_id` keeps all group splits in 1 local ACID transaction",
          "Idempotency keys stop duplicate expenses on flaky travel Wi-Fi",
        ],
        bottleneckSolved: "Scales group writes horizontally while guaranteeing exact penny conservation.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Materialized Net Balances + `group_id` Sharding",
        problemSolved: "Re-scanning thousands of historical expenses whenever a user opens a group",
        whereApplied: "Expense Service -> PostgreSQL + Redis",
        howItWorks: "Expense commit atomically updates `net_balance` per member in the same `group_id` shard.",
        withoutIt: "Group load latency degrades linearly with group age.",
        tradeoffs: "Expense edits/deletes must apply reverse balance deltas atomically.",
      },
    ],
  },

  "sd-lld-case-7": {
    capacityBreakdown: {
      registeredUsers: "10K+ internal microservices",
      dau: "Continuous 24/7 emission",
      concurrentUsers: "1,000 - 1M concurrent app threads logging",
      avgRps: "~300,000 log lines/s per fleet",
      peakRps: "~1,500,000 log lines/s",
      readWriteRatio: "1 : 100 (Write-dominant async ring-buffer pipeline)",
      storageEstimate: "~100 TB/day fleet-wide compressed logs",
      bandwidthEstimate: "~600 MB/s batched Zstd gRPC/Kafka streams",
      assumptionsAndMath: [
        "100,000 concurrent threads logging ~180 lines/min -> (100,000 × 180) / 60 = 300,000 lines/s.",
        "In-process Disruptor RingBuffer absorbs bursts in ~50 ns/call without blocking request threads.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Threads",
        rps: "~5,000 lines/s",
        architectureSummary: "Single-pod synchronized/blocking console & rolling file appender.",
        componentsAddedOrScaled: ["In-process Logger + Rolling File Appender"],
        bottleneckSolved: "Thread-safe log formatting without interleaved lines.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Threads",
        rps: "~300,000 lines/s",
        architectureSummary: "Lock-Free LMAX Disruptor Async Appender + FluentBit Sidecar + Kafka Log Buffer.",
        componentsAddedOrScaled: [
          "Lock-free ring buffer decouples business threads from disk/network I/O",
          "Batch flushes (every 100ms or 512 KB) slash syscalls by 100×",
          "Kafka absorbs bursty incident logs",
        ],
        bottleneckSolved: "Stops slow disk I/O from freezing API request threads.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Threads",
        rps: "~1,500,000+ lines/s",
        architectureSummary: "Dynamic Sampling/Drop Policy on RingBuffer Full + Correlation TraceID Injection + ClickHouse/S3 Sink.",
        componentsAddedOrScaled: [
          "Backpressure policy drops `DEBUG`/`INFO` before `ERROR` when queue fills",
          "Dynamic log-level toggle via etcd/ConfigMap without pod restarts",
        ],
        bottleneckSolved: "Zero OOM crashes and zero latency spikes during debug storms.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Lock-Free Async RingBuffer + Priority Drop Backpressure",
        problemSolved: "Synchronous disk/network log writes stalling P99 API latency",
        whereApplied: "Application Logger Appender Layer",
        howItWorks: "Caller thread writes to preallocated ring slot in nanoseconds; dedicated flusher batches I/O.",
        withoutIt: "Disk stall cascades into thread-pool exhaustion across the entire app.",
        tradeoffs: "A tiny tail of buffered logs can be lost on abrupt `kill -9`.",
      },
    ],
  },

  "sd-lld-case-8": {
    capacityBreakdown: {
      registeredUsers: "Internal backend services",
      dau: "Continuous 24/7 caching",
      concurrentUsers: "1,000 - 1M concurrent callers",
      avgRps: "~400,000 GET/PUT ops/s",
      peakRps: "~1,500,000 ops/s",
      readWriteRatio: "15 : 1 (GET-dominant)",
      storageEstimate: "64 GB - 2 TB partitioned RAM",
      bandwidthEstimate: "~750 MB/s internal cluster traffic",
      assumptionsAndMath: [
        "100,000 concurrent threads issuing ~240 ops/min -> 400,000 ops/s.",
        "Striping 1 cache into 64 independent lock segments cuts lock contention by 64×.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~5,000 ops/s",
        architectureSummary: "Single-node in-memory HashMap + Doubly Linked List LRU with coarse lock.",
        componentsAddedOrScaled: ["In-process LRU Cache"],
        bottleneckSolved: "O(1) GET/PUT eviction for small working sets.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~400,000 ops/s",
        architectureSummary: "Lock-Striped Segments / W-TinyLFU + Standalone Cache Server Cluster.",
        componentsAddedOrScaled: [
          "64-segment lock striping eliminates global mutex bottlenecks",
          "W-TinyLFU frequency filter prevents batch scans from evicting hot keys",
          "Lazy + active TTL wheel expires stale entries cleanly",
        ],
        bottleneckSolved: "Scales multi-core throughput without scan-pollution drops.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~1,500,000+ ops/s",
        architectureSummary: "Consistent Hashing Ring + Async Snapshot Persistence + Hot-Key L1 Replication.",
        componentsAddedOrScaled: [
          "Consistent hashing shards keys across N cache nodes with minimal rebalance",
          "Async WAL/snapshot to disk speeds up warm node recovery",
        ],
        bottleneckSolved: "Removes single-machine RAM ceiling and minimizes cluster rebalance misses.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Segment Lock Striping + W-TinyLFU Eviction",
        problemSolved: "Global LRU list lock contention and cache scan pollution",
        whereApplied: "Cache Engine Core",
        howItWorks: "Keys hash to independent shard buckets; Count-Min Sketch guards admission against 1-hit scans.",
        withoutIt: "Every `GET` acquires a global write lock to move nodes to the LRU head.",
        tradeoffs: "Global eviction order becomes approximate across segments (negligible hit-rate difference).",
      },
    ],
  },

  "sd-lld-case-9": {
    capacityBreakdown: {
      registeredUsers: "150M cricket fans",
      dau: "40M DAU during World Cup / IPL",
      concurrentUsers: "1,000 - 1M+ (up to 25M+ on final over!)",
      avgRps: "~100,000 live scorecard reads/s | ~50 scorer writes/s",
      peakRps: "~1,000,000+ edge scorecard reads/s",
      readWriteRatio: "20,000 : 1 (Extreme Read-Fanout)",
      storageEstimate: "~500 GB/year ball-by-ball commentary & stats",
      bandwidthEstimate: "~3 GB/s JSON/SSE scorecard broadcast at 1M concurrent",
      assumptionsAndMath: [
        "1M concurrent viewers receiving 1 scorecard update every 3s -> ~333,000 RPS (1M+ peak on final ball).",
        "Scorecard JSON payload ~3 KB -> 333K × 3 KB ≈ 1 GB/s (absorbed 99% by CDN + SSE push).",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~300 RPS",
        architectureSummary: "Scorer writes DB -> clients poll REST API every 5s.",
        componentsAddedOrScaled: ["App Pod + PostgreSQL"],
        bottleneckSolved: "Simple live scoreboard for small tournaments.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~50,000 RPS",
        architectureSummary: "Redis Pre-Rendered Match JSON + 1s CDN Micro-Caching + Observer Push Gateway.",
        componentsAddedOrScaled: [
          "1-second Edge CDN TTL collapses 50,000 identical match requests into 1 origin hit/sec!",
          "Redis holds precomputed JSON scorecard updated on each ball event",
        ],
        bottleneckSolved: "Eliminates database load from hundreds of thousands of polling fans.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000+ Concurrent",
        rps: "~1,000,000+ Fanout",
        architectureSummary: "Kafka Ball Event -> Fanout SSE/WebSocket Edge Fleet + Multi-CDN 1s Micro-Cache + Local L1 Pod Cache.",
        componentsAddedOrScaled: [
          "SSE/WebSocket edge servers fan out tiny 200B ball-diff events instead of full polling",
          "Multi-CDN handles fallback polling seamlessly during final-over spikes",
        ],
        bottleneckSolved: "Survives 10M+ sudden viewers on a last-ball thriller with zero DB strain.",
      },
    ],
    scalingDecisions: [
      {
        technique: "1-Second CDN Micro-Caching + Diff-Only SSE Push",
        problemSolved: "Millions of fans fetching the exact same 3 KB match scorecard simultaneously",
        whereApplied: "Edge CDN + SSE Push Gateways",
        howItWorks: "Scorer publishes 1 ball event -> Redis updates -> Edge CDN caches 1s & SSE pushes 200B diff.",
        withoutIt: "Database and origin pods collapse on every boundary/wicket.",
        tradeoffs: "Up to 1s display delay on CDN-polling fallback clients.",
      },
    ],
  },

  "sd-lld-case-10": {
    capacityBreakdown: {
      registeredUsers: "50M cardholders / 100K ATM terminals",
      dau: "5M daily ATM transactions",
      concurrentUsers: "1,000 - 1M across global ATM switch network",
      avgRps: "~100 - 500 ATM TPS",
      peakRps: "~5,000 ATM TPS (holiday cash rush)",
      readWriteRatio: "1 : 2 (PIN auth + atomic debit + cassette audit)",
      storageEstimate: "~5 TB/year transaction & camera/dispense logs",
      bandwidthEstimate: "~5 MB/s encrypted ISO-8583 / mTLS traffic",
      assumptionsAndMath: [
        "100K concurrent ATM sessions / 20s per withdrawal ≈ 5,000 peak TPS.",
        "Every withdrawal requires strict ACID balance lock + hardware dispense confirmation.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 TPS",
        architectureSummary: "ATM Switch API + PostgreSQL ACID account ledger + State-machine terminal.",
        componentsAddedOrScaled: ["Switch App + PostgreSQL"],
        bottleneckSolved: "Exact cash dispensing & rollback on hardware jam.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~1,500 TPS",
        architectureSummary: "mTLS API Gateway + HSM PIN Verification + Two-Phase Hold/Confirm Withdrawal + Idempotency Keys.",
        componentsAddedOrScaled: [
          "HSM cluster validates encrypted PIN blocks off main app CPUs",
          "Idempotency key prevents double-debit on ATM power loss/retry",
          "Kafka streams ATM cash-level alerts for armored replenishment",
        ],
        bottleneckSolved: "Secures PIN verification and prevents partial cash-dispense discrepancies.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~5,000+ TPS",
        architectureSummary: "Multi-Region Active-Active Switch + Sharded Core Ledger + Automated Reversal Saga.",
        componentsAddedOrScaled: [
          "Regional switches route to nearest bank clearing node",
          "Automated Saga reverses held funds if ATM dispenser fails to confirm cash out",
        ],
        bottleneckSolved: "Zero lost funds during hardware jams or inter-bank timeouts.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Hold-Before-Dispense + Automated Reversal Saga",
        problemSolved: "Account debited when ATM hardware jams mid-dispense",
        whereApplied: "ATM Hardware Controller <-> Switch Service <-> Core Ledger",
        howItWorks: "Hold balance first -> dispense cash -> commit on sensor ACK or trigger compensating credit on jam.",
        withoutIt: "Customers lose money on hardware jams and require manual bank disputes.",
        tradeoffs: "Funds stay briefly in `PENDING` state during 10s mechanical dispense.",
      },
    ],
  },

  "sd-lld-case-11": {
    capacityBreakdown: {
      registeredUsers: "20M library members across 5,000 branches",
      dau: "2M DAU",
      concurrentUsers: "1,000 - 1M concurrent catalog searchers & kiosks",
      avgRps: "~2,000 search RPS | ~100 checkout/return TPS",
      peakRps: "~15,000 RPS (university semester start)",
      readWriteRatio: "20 : 1 (Catalog search vs book loan mutations)",
      storageEstimate: "~2 TB catalog, ISBNs & loan history",
      bandwidthEstimate: "~20 MB/s search JSON + cover thumbnails on CDN",
      assumptionsAndMath: [
        "100K concurrent students searching ~1.2 times/min -> (100K × 1.2) / 60 = 2,000 RPS.",
        "Physical `BookItem` barcode row locks ensure 1 physical copy cannot be loaned to 2 members.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 RPS",
        architectureSummary: "Library App + PostgreSQL full-text search & `BookItem` loan locks.",
        componentsAddedOrScaled: ["App Pod + PostgreSQL"],
        bottleneckSolved: "Prevents double-loaning the same physical book copy.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~2,500 RPS",
        architectureSummary: "Elasticsearch Book Catalog Search + Redis Availability Cache + Scheduled Fine/Reminder Jobs.",
        componentsAddedOrScaled: [
          "Elasticsearch powers fast title/author/subject faceted search",
          "Redis caches popular ISBN summaries & branch counts",
          "Kafka notifies waitlisted members when a reserved book is returned",
        ],
        bottleneckSolved: "Offloads heavy wildcard book searches from PostgreSQL.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~15,000+ RPS",
        architectureSummary: "Multi-Branch Read Replicas + Sharded Loan DB (`branch_id`) + CDN Catalog Assets.",
        componentsAddedOrScaled: [
          "Sharded by `branch_id` isolates university/city library systems",
          "CDN serves book covers and digital previews globally",
        ],
        bottleneckSolved: "Handles university enrollment rushes without slowing down checkouts.",
      },
    ],
    scalingDecisions: [
      {
        technique: "Elasticsearch Catalog + PostgreSQL `BookItem` Row Lock",
        problemSolved: "Slow SQL `LIKE` searches slowing down physical barcode checkouts",
        whereApplied: "Search Service vs Checkout Service",
        howItWorks: "Search hits Elasticsearch; checkout locks exact `BookItem` barcode in PostgreSQL.",
        withoutIt: "Heavy search queries contend with checkout transactions.",
        tradeoffs: "New book arrivals take ~1s to appear in Elasticsearch.",
      },
    ],
  },

  "sd-lld-case-12": {
    capacityBreakdown: {
      registeredUsers: "100M chess players",
      dau: "15M DAU",
      concurrentUsers: "1,000 - 1M concurrent blitz/bullet players",
      avgRps: "~40,000 chess moves/s",
      peakRps: "~200,000 moves/s (with <50ms move clock precision)",
      readWriteRatio: "2 : 1 (Move validation + spectator broadcast)",
      storageEstimate: "~15 TB/year PGN game archives & ELO history",
      bandwidthEstimate: "~40 MB/s WebSocket move + clock sync frames",
      assumptionsAndMath: [
        "1M concurrent bullet players moving every 5s -> 1,000,000 / 5 = 200,000 peak moves/s.",
        "Board state (`64-square array + castling/en-passant + clocks`) ≈ 128B in RAM.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~200 moves/s",
        architectureSummary: "2 WebSocket game servers + PostgreSQL PGN archive.",
        componentsAddedOrScaled: ["WebSocket App + PostgreSQL"],
        bottleneckSolved: "Legal move validation and authoritative server clocks.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~40,000 moves/s",
        architectureSummary: "Consistent-Hashed Game Engine Pods + Redis ELO Matchmaking ZSET + Spectator Pub/Sub.",
        componentsAddedOrScaled: [
          "Both players route to 1 sticky Game Pod holding board + millisecond clock in RAM",
          "Redis ZSET matches players within ±50 ELO in <100ms",
          "Spectator broadcasts fan out via Redis Pub/Sub so players aren't slowed down",
        ],
        bottleneckSolved: "Eliminates database round-trips from 1-minute bullet chess moves.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~200,000+ moves/s",
        architectureSummary: "Regional Edge WebSocket Gateways + Kafka Stockfish Anti-Cheat Pipeline + Sharded PGN Store.",
        componentsAddedOrScaled: [
          "Regional routing guarantees <30ms clock-lag compensation",
          "Kafka streams finished games to async Stockfish engine analysis",
        ],
        bottleneckSolved: "Scales to 500K concurrent matches with zero clock drift or engine lag.",
      },
    ],
    scalingDecisions: [
      {
        technique: "In-Memory Authoritative Game Pod + Separate Spectator Pub/Sub",
        problemSolved: "100K tournament spectators slowing down Grandmaster move clocks",
        whereApplied: "Game Engine Pod -> Pub/Sub -> Spectator Gateways",
        howItWorks: "Players stay on low-latency primary loop; moves publish async to spectator fanout nodes.",
        withoutIt: "Spectator fanout stalls player move ACKs and causes flag losses.",
        tradeoffs: "Spectators see moves ~100ms behind live players.",
      },
    ],
  },

  "sd-lld-case-13": {
    capacityBreakdown: {
      registeredUsers: "500K smart IoT vending machines",
      dau: "3M daily vends",
      concurrentUsers: "1,000 - 1M concurrent IoT machines & mobile-pay buyers",
      avgRps: "~1,000 telemetry/vend RPS",
      peakRps: "~10,000 RPS (commuter station rush)",
      readWriteRatio: "1 : 3 (Inventory telemetry & cashless payment writes)",
      storageEstimate: "~3 TB/year telemetry, restock alerts & ledger",
      bandwidthEstimate: "~10 MB/s MQTT/HTTPS payloads",
      assumptionsAndMath: [
        "500K machines heartbeating every 60s ≈ 8,333 telemetry RPS + ~500 cashless QR vend TPS.",
        "Machine-local State pattern enforces exact dispense before cloud ledger sync.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~50 RPS",
        architectureSummary: "Local embedded machine controller + cloud REST API + PostgreSQL.",
        componentsAddedOrScaled: ["Embedded Controller + Cloud API + PostgreSQL"],
        bottleneckSolved: "Clean State-pattern dispense & coin-change safety.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~3,000 RPS",
        architectureSummary: "MQTT IoT Gateway + Payment QR Service + Redis Machine Online Status + Kafka Telemetry.",
        componentsAddedOrScaled: [
          "MQTT maintains lightweight persistent connections to 100K machines",
          "Redis caches QR payment session state (60s TTL)",
          "Kafka emits low-stock alerts to route restock trucks",
        ],
        bottleneckSolved: "Prevents polling storms from hundreds of thousands of machines.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~10,000+ RPS",
        architectureSummary: "Regional IoT Brokers + Outbox Payment Refund Saga + Time-Series Temperature/Health DB.",
        componentsAddedOrScaled: [
          "Auto-refund Saga triggers if spiral motor sensor detects drop failure",
          "TimescaleDB tracks compressor temperature across 500K+ machines",
        ],
        bottleneckSolved: "Zero lost mobile payments on mechanical vend jams.",
      },
    ],
    scalingDecisions: [
      {
        technique: "MQTT Persistent Gateway + Drop-Sensor Refund Saga",
        problemSolved: "Polling overhead and unrefunded QR payments when item jams",
        whereApplied: "IoT Machine -> MQTT Gateway -> Payment Saga",
        howItWorks: "IR drop sensor confirms item fall before finalizing payment capture; otherwise voids hold.",
        withoutIt: "Customers get charged when snacks get stuck on the coil.",
        tradeoffs: "Requires reliable offline retry queue on cellular-connected machines.",
      },
    ],
  },

  "sd-lld-case-14": {
    capacityBreakdown: {
      registeredUsers: "30M renters / 15K rental branches",
      dau: "2M DAU",
      concurrentUsers: "1,000 - 1M concurrent searchers & kiosk check-ins",
      avgRps: "~5,000 search RPS | ~300 booking TPS",
      peakRps: "~30,000 RPS (holiday travel peaks)",
      readWriteRatio: "20 : 1 (Date-range availability search vs reservations)",
      storageEstimate: "~5 TB/year fleet, reservations & damage logs",
      bandwidthEstimate: "~40 MB/s search JSON + vehicle inspection photos on S3/CDN",
      assumptionsAndMath: [
        "100K concurrent travelers running ~3 availability searches/min -> (100K × 3) / 60 = 5,000 RPS.",
        "Interval overlap locking on `(vehicle_id, [pickup, dropoff])` prevents double-booking.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~100 RPS",
        architectureSummary: "App server + PostgreSQL `EXCLUDE USING gist` date-range constraint.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL"],
        bottleneckSolved: "Database-enforced zero overlapping rentals for any car.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~5,000 RPS",
        architectureSummary: "Elasticsearch Branch Fleet Search + Redis Rate/Pricing Cache + S3/CDN Inspection Photos.",
        componentsAddedOrScaled: [
          "Elasticsearch indexes available car classes by airport/city",
          "Redis caches dynamic pricing & branch fleet counts",
          "PostgreSQL Read Replicas handle customer trip lookups",
        ],
        bottleneckSolved: "Removes heavy date-overlap search scans from transactional booking DB.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~30,000+ RPS",
        architectureSummary: "Region/Branch-Sharded Booking DB + Kafka Telematics/Damage Pipeline + Saga Payment Hold.",
        componentsAddedOrScaled: [
          "Sharded by `branch_region` isolates airport rush spikes",
          "Kafka syncs vehicle odometer/fuel IoT return checks with billing",
        ],
        bottleneckSolved: "Zero double-booked cars during holiday airport surges.",
      },
    ],
    scalingDecisions: [
      {
        technique: "PostgreSQL Range Exclusion + Search/Booking Split",
        problemSolved: "Two customers booking the exact same car for overlapping dates",
        whereApplied: "Elasticsearch (Search) vs PostgreSQL (Booking Commit)",
        howItWorks: "Search reads cached availability; final booking commits inside a `gist` range exclusion constraint.",
        withoutIt: "Race conditions double-book cars and leave travelers stranded at airports.",
        tradeoffs: "Rare stale search hits fail gracefully at booking confirm.",
      },
    ],
  },

  "sd-lld-case-16": {
    capacityBreakdown: {
      registeredUsers: "100M travelers / 500K hotels",
      dau: "10M DAU",
      concurrentUsers: "1,000 - 1M concurrent hotel searchers",
      avgRps: "~15,000 search RPS | ~500 reservation TPS",
      peakRps: "~80,000 RPS (holiday & conference peaks)",
      readWriteRatio: "30 : 1 (Availability search vs room-night writes)",
      storageEstimate: "~15 TB/year per-night room inventory, rates & bookings",
      bandwidthEstimate: "~120 MB/s search API + CDN hotel galleries",
      assumptionsAndMath: [
        "100K concurrent travelers running ~9 searches/min -> (100K × 9) / 60 = 15,000 RPS.",
        "Per-night inventory row `(hotel_id, room_type, date)` enables O(nights) atomic reservation.",
      ],
    },
    trafficEvolution: [
      {
        stage: "Stage 1: Initial",
        concurrentUsers: "1,000 Concurrent",
        rps: "~150 RPS",
        architectureSummary: "App server + PostgreSQL `room_inventory(hotel_id, room_type, night_date, available)`.",
        componentsAddedOrScaled: ["App Pods + PostgreSQL"],
        bottleneckSolved: "Exact multi-night availability & overbooking protection.",
      },
      {
        stage: "Stage 2: Growth",
        concurrentUsers: "100,000 Concurrent",
        rps: "~15,000 RPS",
        architectureSummary: "Elasticsearch Geo/Filter Search + Redis Availability & Rate Cache + CDN Photos + Read Replicas.",
        componentsAddedOrScaled: [
          "Elasticsearch powers geo-radius, amenity, and price filtering",
          "Redis caches room availability counts (invalidated via CDC on booking)",
          "S3 + CDN serves high-res hotel photos globally",
        ],
        bottleneckSolved: "Stops multi-night inventory joins from slowing down search pages.",
      },
      {
        stage: "Stage 3: Hyperscale",
        concurrentUsers: "1,000,000 Concurrent",
        rps: "~80,000+ RPS",
        architectureSummary: "Hotel-ID Sharded Inventory DB + Redis TTL Checkout Hold + Kafka Channel-Manager Sync + Saga Payment.",
        componentsAddedOrScaled: [
          "Sharding by `hotel_id` keeps all nights of a booking on 1 DB shard",
          "Kafka syncs external OTAs (Expedia/Booking.com) in near real time",
        ],
        bottleneckSolved: "Scales global peak travel bookings with zero cross-shard distributed locks.",
      },
    ],
    scalingDecisions: [
      {
        technique: "`hotel_id` Sharding + Per-Night Inventory Counter",
        problemSolved: "Expensive date-range `BETWEEN` scans and cross-shard locks on multi-night stays",
        whereApplied: "Inventory Service -> Sharded PostgreSQL",
        howItWorks: "Shards by `hotel_id`; atomic `UPDATE` decrements `available` for each `night_date` in 1 local TX.",
        withoutIt: "Range-lock scans deadlock under high booking concurrency.",
        tradeoffs: "Stays >30 nights touch 30 rows in 1 shard (still <5ms).",
      },
    ],
  },
};
