import { SystemFlowDiagram } from "@/types";

type SimpleStep = [string, string, string]; // [title, desc, icon]

function flow(
  title: string,
  subtitle: string,
  steps: SimpleStep[],
  branches?: {
    condition: string;
    aLabel: string;
    aBadge: string;
    aColor: "green" | "blue" | "amber" | "red";
    aSteps: SimpleStep[];
    bLabel: string;
    bBadge: string;
    bColor: "green" | "blue" | "amber" | "red";
    bSteps: SimpleStep[];
  },
  postSteps?: SimpleStep[]
): SystemFlowDiagram {
  const mappedSteps = steps.map(([t, desc, icon], idx) => ({
    step: idx + 1,
    title: t,
    desc,
    icon,
    highlight: idx === 0,
  }));

  return {
    title,
    subtitle,
    steps: mappedSteps,
    ...(branches
      ? {
          branches: {
            condition: branches.condition,
            options: [
              {
                label: branches.aLabel,
                badgeText: branches.aBadge,
                color: branches.aColor,
                steps: branches.aSteps.map(([t, desc, icon], idx) => ({
                  step: idx + 1,
                  title: t,
                  desc,
                  icon,
                })),
              },
              {
                label: branches.bLabel,
                badgeText: branches.bBadge,
                color: branches.bColor,
                steps: branches.bSteps.map(([t, desc, icon], idx) => ({
                  step: idx + 1,
                  title: t,
                  desc,
                  icon,
                })),
              },
            ],
          },
        }
      : {}),
    ...(postSteps
      ? {
          postBranchSteps: postSteps.map(([t, desc, icon], idx) => ({
            step: mappedSteps.length + 1 + idx,
            title: t,
            desc,
            icon,
          })),
        }
      : {}),
  };
}

export const hldTheoryFlowDiagrams: Record<string, SystemFlowDiagram> = {
  // Core Principles
  "hld-atomic-hld-vs-lld": flow(
    "Design Progression: HLD Architecture -> LLD Implementation",
    "Top-down interview workflow from distributed components to Java classes",
    [
      ["1. Clarify FR & NFR + Capacity Math", "Agree on QPS, latency targets, and consistency", "📋"],
      ["2. High-Level Design (HLD)", "Place Load Balancer, Services, Redis Cache, Kafka & DB Shards", "🌐"],
      ["3. Low-Level Design (LLD)", "Zoom into one service: Classes, SOLID Patterns, UML & Java Code", "🧱"],
    ]
  ),
  "hld-atomic-fr-nfr": flow(
    "Requirements -> Architecture Translation",
    "Functional requirements shape APIs; Non-Functional requirements shape infra boxes",
    [
      ["Identify Functional Requirements", "Define core features & REST/gRPC endpoints", "📝"],
      ["Quantify Non-Functional Requirements", "Target p99 latency, availability %, and consistency", "⚡"],
    ],
    {
      condition: "Which NFR dominates?",
      aLabel: "Read-Heavy / Low Latency (<20ms)",
      aBadge: "Speed Path",
      aColor: "blue",
      aSteps: [["Add CDN Edge + Redis Read Cache", "Serve hot data from RAM/POPs", "🚀"]],
      bLabel: "Strict Financial Accuracy (ACID)",
      bBadge: "Safety Path",
      bColor: "amber",
      bSteps: [["Use Synchronous Multi-AZ SQL + Locks", "Enforce zero double-spending", "🔒"]],
    }
  ),
  "hld-atomic-capacity": flow(
    "Back-of-the-Envelope Estimation Pipeline",
    "Derive QPS, Peak QPS, Storage, and Cache RAM in under 2 minutes",
    [
      ["Start with DAU & Actions/Day", "Multiply DAU × daily reads/writes", "👥"],
      ["Divide by 10^5 sec/day (~86,400s)", "Compute Average QPS & Peak QPS (3x avg)", "🧮"],
      ["Compute 5-Year Storage & 20% Hot Cache", "Bytes/record × daily writes -> size DB & Redis RAM", "💾"],
    ]
  ),
  "hld-atomic-latency-throughput": flow(
    "Request Path Latency Budget & Tail Spikes",
    "Why optimizing p99 tail latency differs from raw batch throughput",
    [
      ["Client Request -> Network -> LB (2ms)", "Cumulative latency begins at edge TLS & DNS", "🌐"],
      ["App Server Compute + Cache/DB (10ms)", "Total request duration determines user-facing latency", "⚙️"],
      ["Monitor p50 / p95 / p99 Percentiles", "Catch GC pauses and SQL locks hidden by averages", "📊"],
    ]
  ),
  "hld-atomic-scaling": flow(
    "Vertical Scaling vs Horizontal Scaling",
    "Upgrading a single machine vs distributing load across a fleet",
    [
      ["Traffic Exceeds Single Node Capacity", "CPU, RAM, or NIC saturates under rising QPS", "📈"],
    ],
    {
      condition: "Scaling Strategy Choice",
      aLabel: "Scale Up (Vertical)",
      aBadge: "Bigger Box",
      aColor: "amber",
      aSteps: [["Upgrade CPU / RAM / NVMe on 1 Host", "Zero code change, but hardware ceiling & SPOF remain", "🖥️"]],
      bLabel: "Scale Out (Horizontal)",
      bBadge: "More Boxes",
      bColor: "green",
      bSteps: [["Add Stateless Pods Behind Load Balancer", "Virtually unlimited scale + fault isolation", "⚖️"]],
    }
  ),
  "hld-atomic-stateful-stateless": flow(
    "Making Application Tiers Stateless",
    "Externalize sessions to Redis so any pod can serve any request",
    [
      ["Client Sends Request + Auth Cookie/JWT", "Load Balancer picks any healthy app server", "📱"],
    ],
    {
      condition: "Where Does Session State Live?",
      aLabel: "Stateful (Pod RAM)",
      aBadge: "Fragile",
      aColor: "red",
      aSteps: [["Pod Restarts -> User Logged Out", "Requires sticky sessions and blocks auto-scaling", "⚠️"]],
      bLabel: "Stateless (Externalized Redis)",
      bBadge: "Cloud-Native",
      bColor: "green",
      bSteps: [["Read Session from Shared Redis Cluster", "Pods scale and crash safely with zero lost sessions", "⚡"]],
    }
  ),
  "hld-scale-6": flow(
    "Auto-Scaling & Health Check Control Loop",
    "Preventing premature pod kills and scale oscillation (flapping)",
    [
      ["Load Balancer Polls /health/ready", "Verifies downstream DB/cache pool connectivity", "💓"],
      ["Metrics Exceed Scale Threshold (Cooldown Window)", "HPA waits for sustained CPU/RPS spike before adding pods", "📈"],
      ["Graceful Drain on Scale-In", "Deregisters pod from LB, finishes in-flight requests, then exits", "🔄"],
    ]
  ),
  "hld-scale-5": flow(
    "Active-Active vs Active-Passive Failover",
    "Comparing multi-node high-availability topologies",
    [
      ["Health Monitor Probes Cluster Nodes", "Continuous heartbeats detect hardware or AZ failure", "💓"],
    ],
    {
      condition: "HA Deployment Topology",
      aLabel: "Active-Active",
      aBadge: "Zero Idle Waste",
      aColor: "green",
      aSteps: [["All Nodes Serve Live Traffic", "Peers absorb load immediately on failure (conflict resolution needed)", "⚡"]],
      bLabel: "Active-Passive",
      bBadge: "Simpler State",
      bColor: "blue",
      bSteps: [["Primary Serves; Standby Promotes on Failover", "Zero split writes, brief failover election pause", "🛡️"]],
    }
  ),
  "sd-hld-theory-arch-1": flow(
    "Evolution: Monolith -> Modular Monolith -> Microservices",
    "Aligning service boundaries with team scale and independent bottlenecks",
    [
      ["Stage 1: Modular Monolith", "Strict internal module interfaces + single deploy & local ACID TX", "🏛️"],
      ["Stage 2: Extract High-Load / Isolated Workers", "Pull out heavy CPU (Transcoding) or PCI Vault services first", "✂️"],
      ["Stage 3: Full Microservices", "Independent DB per service + gRPC/Kafka communication + Tracing", "🕸️"],
    ]
  ),

  // Networking
  "hld-atomic-dns-anycast": flow(
    "Hierarchical DNS Lookup & Anycast Edge Steering",
    "How api.revizo.com resolves to the closest healthy POP",
    [
      ["Check Browser -> OS -> ISP Recursive Cache", "Cache hit returns IP in <1ms; TTL controls freshness", "💻"],
      ["Query Root (.) -> TLD (.com) -> Authoritative NS", "GeoDNS / Anycast picks closest regional IP", "🌍"],
      ["Client Connects to Regional Edge IP", "Low TTL (30–60s) enables rapid disaster failover", "🚀"],
    ]
  ),
  "hld-cache-5": flow(
    "CDN Edge Delivery: Push vs Pull Model",
    "Serving static assets & video segments close to users",
    [
      ["User Requests Media / Static Asset", "Anycast routes to nearest Edge POP (<15ms RTT)", "🌍"],
    ],
    {
      condition: "CDN Cache Mode",
      aLabel: "Pull CDN (Cache-Aside Edge)",
      aBadge: "On-Demand",
      aColor: "blue",
      aSteps: [["Miss Fetches Origin Once & Caches TTL", "Zero wasted edge disk; ideal for millions of dynamic assets", "📥"]],
      bLabel: "Push CDN (Pre-Uploaded)",
      bBadge: "Origin-Pushed",
      bColor: "green",
      bSteps: [["Assets Uploaded Proactively to Edge POPs", "100% cache hit on first visit; ideal for small hot bundles", "📤"]],
    }
  ),
  "hld-atomic-proxies": flow(
    "Forward Proxy vs Reverse Proxy Traffic Flow",
    "Client-side anonymity/filtering vs Server-side protection/load-balancing",
    [
      ["Outbound Client -> Forward Proxy", "Masks client IP, enforces corporate policies, caches web", "🧑‍💻"],
      ["Public Internet -> Reverse Proxy (Nginx/Envoy)", "Terminates TLS, runs WAF, hides backend IPs, distributes load", "🛡️"],
    ]
  ),
  "hld-scale-2": flow(
    "Layer 4 (Transport) vs Layer 7 (Application) Load Balancing",
    "TCP/IP packet forwarding vs HTTP header/path-aware routing",
    [
      ["Client Traffic Arrives at Edge VIP", "Load Balancer inspects incoming connection", "🌐"],
    ],
    {
      condition: "Inspection Depth",
      aLabel: "Layer 4 LB (TCP/UDP)",
      aBadge: "Ultra-Fast",
      aColor: "blue",
      aSteps: [["Forwards by IP + Port Only", "Zero TLS decryption overhead; handles millions of raw TCP connections", "⚡"]],
      bLabel: "Layer 7 LB (HTTP/gRPC)",
      bBadge: "Smart Routing",
      bColor: "green",
      bSteps: [["Inspects URL Path, Cookies & JWT", "Routes /api/pay vs /api/search, terminates TLS, injects headers", "🧠"]],
    }
  ),
  "hld-scale-3": flow(
    "Load Balancing Server Selection Algorithms",
    "Choosing Round Robin, Least Connections, or Consistent Hashing",
    [
      ["L7 Load Balancer Receives Request", "Selects next healthy backend instance", "⚖️"],
    ],
    {
      condition: "Workload Type",
      aLabel: "Uniform Stateless Requests",
      aBadge: "Round Robin / Least Conn",
      aColor: "blue",
      aSteps: [["Weighted Round Robin / Least Connections", "Balances mixed-capacity servers & long-lived streaming ops", "🔄"]],
      bLabel: "Cache Affinity / Stateful Shards",
      bBadge: "Consistent Hashing",
      bColor: "amber",
      bSteps: [["Hash(key) on Ring with Virtual Nodes", "Minimizes cache misses when nodes join or leave", "💍"]],
    }
  ),
  "hld-atomic-tls-termination": flow(
    "Edge TLS Termination & Optional Internal mTLS",
    "Decrypt once at the edge to offload CPU from backend pods",
    [
      ["Client Completes TLS 1.3 (1-RTT) with Edge LB", "Hardware crypto decrypts HTTPS payload cleanly", "🔐"],
      ["LB Validates Public Cert & Strips External TLS", "Zero certificate management inside ephemeral backend pods", "🛡️"],
      ["Forwards to App Pods via VPC or Internal mTLS", "Zero-Trust FinTech clusters re-encrypt east-west hops", "🔒"],
    ]
  ),
  "hld-atomic-api-gateway": flow(
    "API Gateway Cross-Cutting Pipeline",
    "Single edge enforcement before traffic hits internal microservices",
    [
      ["Verify JWT Signature & Auth Scopes", "Reject unauthenticated callers with 401/403 immediately", "🔑"],
      ["Enforce Per-User Rate Limit (Redis Lua)", "Block abuse before downstream services allocate compute", "🚦"],
      ["Route Path to Upstream Service + Inject traceId", "Translates public REST to internal gRPC cleanly", "🔀"],
    ]
  ),
  "hld-atomic-service-discovery": flow(
    "Dynamic Service Discovery & Sidecar Mesh",
    "Resolving ephemeral Kubernetes pod IPs transparently",
    [
      ["Service Pod Boots & Passes Readiness Probe", "Registers ephemeral Pod IP into CoreDNS / Consul / Eureka", "🚀"],
      ["Caller Invokes Logical Service Name", "Queries local DNS/Sidecar Envoy proxy instead of hardcoded IPs", "🧭"],
      ["Sidecar Mesh Applies Retries, Circuit Breaker & mTLS", "Automatically drops unhealthy pods from endpoints", "🛡️"],
    ]
  ),
  "hld-atomic-http-versions": flow(
    "HTTP/1.1 -> HTTP/2 -> HTTP/3 (QUIC) Transport Pipeline",
    "Eliminating head-of-line blocking across TCP and UDP streams",
    [
      ["HTTP/1.1: Sequential Requests over 6 TCP Conns", "Blocked by head-of-line stalling per socket", "1️⃣"],
      ["HTTP/2: Binary Multiplexed Streams over 1 TCP", "Solves HTTP HoL, but 1 lost TCP packet stalls all streams", "2️⃣"],
      ["HTTP/3 (QUIC over UDP): Independent Streams", "Packet loss in Stream A never stalls Stream B + 0-RTT resume", "3️⃣"],
    ]
  ),
  "hld-atomic-conn-pool": flow(
    "TCP Connection Pooling vs Short-Lived Sockets",
    "Avoiding 3-way handshake overhead and TIME_WAIT port exhaustion",
    [
      ["Service Needs to Call Downstream DB / API", "Checks bounded socket pool (HikariCP / HttpClient)", "🔌"],
      ["Reuses Pre-Warmed Open TCP+TLS Socket", "Skips 3-way handshake & TLS negotiation completely", "⚡"],
      ["Returns Socket to Pool After Response", "Eliminates OS ephemeral port starvation under high RPS", "♻️"],
    ]
  ),
  "hld-queue-3": flow(
    "Choosing REST vs gRPC vs GraphQL",
    "Matching API protocol to client boundary and latency budget",
    [
      ["Inspect Caller Boundary & Payload Needs", "External browser/partner vs internal east-west microservices", "🔍"],
    ],
    {
      condition: "Communication Boundary",
      aLabel: "External Clients / Aggregate UI",
      aBadge: "REST / GraphQL",
      aColor: "blue",
      aSteps: [["REST for Public CDN-Cacheable APIs; GraphQL for Mobile", "JSON interoperability + browser tooling", "🌍"]],
      bLabel: "Internal Microservice Mesh",
      bBadge: "gRPC (Protobuf + HTTP/2)",
      bColor: "green",
      bSteps: [["Binary Protobuf Serialization & Streaming", "Up to 5-10x smaller payloads and strict .proto contracts", "⚡"]],
    }
  ),
  "hld-atomic-websockets-sse": flow(
    "Real-Time Push Flow: WebSockets vs SSE vs Long Polling",
    "How server events reach browsers instantaneously",
    [
      ["Event Happens on Backend (New Message / Score)", "Service needs instant client push without polling loop", "📡"],
    ],
    {
      condition: "Client Push Direction",
      aLabel: "Two-Way Interactive (Chat / Games)",
      aBadge: "WebSockets (WSS)",
      aColor: "green",
      aSteps: [["Upgrade HTTP -> Persistent Full-Duplex Socket", "Low latency both ways; requires Redis gateway registry", "🔌"]],
      bLabel: "One-Way Server Stream (Scores / AI)",
      bBadge: "Server-Sent Events",
      bColor: "blue",
      bSteps: [["Standard HTTP/2 Stream (text/event-stream)", "Built-in browser reconnect with Last-Event-ID", "📻"]],
    }
  ),

  // Database Design
  "hld-db-2": flow(
    "SQL vs NoSQL Selection Decision Flow",
    "Choosing Relational ACID vs Document / KV / Wide-Column / Graph",
    [
      ["Evaluate Data Shape, Relationships & Transactions", "Ask: multi-row ACID transactions vs extreme write/key-value scale?", "🧭"],
    ],
    {
      condition: "Primary Access Pattern",
      aLabel: "Complex Joins + Strict ACID",
      aBadge: "SQL (PostgreSQL / MySQL)",
      aColor: "blue",
      aSteps: [["Normalized Tables + Foreign Keys + ACID Locks", "Best for banking, orders, inventory, and reservations", "🗄️"]],
      bLabel: "Massive Key-Value / Time-Series / Flexible Docs",
      bBadge: "NoSQL (Dynamo / Cassandra / Mongo)",
      bColor: "green",
      bSteps: [["Partition-Key Sharding + High Write Throughput", "Best for chat logs, URL mappings, catalogs, feeds", "⚡"]],
    }
  ),
  "hld-atomic-indexing": flow(
    "B+ Tree Index Lookup vs Full Table Scan",
    "How leftmost-prefix composite indexes turn O(N) into O(log N)",
    [
      ["Query Arrives: WHERE user_id = 42 AND created_at > ...", "Planner checks matching composite index (user_id, created_at)", "🔍"],
      ["Traverse B+ Tree Internal Pages (3-4 hops)", "Narrows 100M rows down to exact leaf page range", "🌳"],
      ["Leaf Index Scan Returns Row Pointers / Covering Values", "Completes in <2ms instead of scanning gigabytes", "⚡"],
    ]
  ),
  "hld-db-4": flow(
    "Storage Engine Internals: B+ Tree vs LSM-Tree",
    "Read-optimized in-place page updates vs write-optimized append logs",
    [
      ["Write / Read Request Hits DB Engine", "Determines disk I/O pattern", "💾"],
    ],
    {
      condition: "Engine Architecture",
      aLabel: "B+ Tree (PostgreSQL / InnoDB)",
      aBadge: "Read-Optimized",
      aColor: "blue",
      aSteps: [["Updates Fixed 16KB Pages In-Place + WAL", "Fast predictable point & range reads; random page writes", "🌳"]],
      bLabel: "LSM-Tree (RocksDB / Cassandra)",
      bBadge: "Write-Optimized",
      bColor: "green",
      bSteps: [["Appends WAL + Sorted MemTable -> Sequential SSTables", "Massive sequential write throughput; reads check Bloom+levels", "📚"]],
    }
  ),
  "dist-search-5": flow(
    "LSM-Tree Compaction Pipeline",
    "Merging immutable SSTables in background to reclaim space & speed reads",
    [
      ["Writes Accumulate in Immutable L0 SSTables", "Multiple SSTables may hold overlapping key versions", "📦"],
      ["Compaction Worker Merge-Sorts SSTables", "Drops tombstones & overwritten versions into deeper levels", "🧹"],
      ["Size-Tiered (Fast Writes) vs Leveled (Strict Space & Reads)", "Cassandra uses Size-Tiered; RocksDB defaults to Leveled", "⚖️"],
    ]
  ),
  "hld-atomic-denormalization": flow(
    "Query Optimization via Selective Denormalization",
    "Trading extra write propagation for single-hop O(1) reads",
    [
      ["Normalized Schema Requires 4-Table Distributed JOIN", "p99 read latency spikes as tables grow & shard", "🐢"],
      ["Embed Read-Heavy Summary Fields / Materialized Balance", "e.g., store author_name on Post or net_balances per group", "📋"],
      ["Async Kafka Sync Updates Denormalized Copies", "Reads complete in a single partition lookup", "⚡"],
    ]
  ),
  "hld-db-3": flow(
    "Primary-Replica Replication & Lag Handling",
    "Achieving Read-Your-Own-Writes consistency despite async replication lag",
    [
      ["Client Executes Write -> Primary DB Commits", "Primary streams WAL/binlog asynchronously to Replicas", "📝"],
    ],
    {
      condition: "Immediate Read-After-Write by Same User",
      aLabel: "Blind Read from Lagging Replica",
      aBadge: "Stale Bug",
      aColor: "red",
      aSteps: [["Replica Hasn't Applied WAL Yet -> Old Data Returned", "User thinks their profile update disappeared!", "⚠️"]],
      bLabel: "Pin Writer Reads to Primary / LSN Check",
      bBadge: "Read-Your-Writes",
      bColor: "green",
      bSteps: [["Route Writer to Primary for 5s (or Wait for Replica LSN)", "User always sees own edits immediately", "✅"]],
    }
  ),
  "hld-atomic-partitioning-sharding": flow(
    "Single-Node Partitioning vs Multi-Node Sharding",
    "Splitting huge tables locally before distributing across servers",
    [
      ["Table Grows Beyond 100GB–1TB", "B+ Tree index maintenance and vacuuming slow down", "📊"],
      ["Step 1: Local Partitioning (e.g., Monthly Tables)", "Fits active index in RAM on 1 server with instant partition drops", "🗂️"],
      ["Step 2: Multi-Node Horizontal Sharding", "Distributes writes/storage across N independent DB servers", "🌐"],
    ]
  ),
  "hld-db-1": flow(
    "Horizontal Sharding & Hotspot Avoidance",
    "Picking a high-cardinality Shard Key that keeps queries single-shard",
    [
      ["Incoming Query Carries Shard Key (e.g., tenant_id)", "Router hashes Shard Key -> selects exact owning DB shard", "🗝️"],
      ["Executes Query on Single Target Shard", "Zero scatter-gather fan-out across 32 DBs", "🎯"],
      ["Avoid Monotonic Dates / Low-Cardinality Status Keys", "Prevents all writes hammering Shard #1 sequentially", "🚫"],
    ]
  ),
  "hld-db-5": flow(
    "ACID Transactions vs BASE Eventual Consistency",
    "Choosing strict serializability vs optimistic distributed availability",
    [
      ["Operation Executes Across Data Records", "Choose consistency & failure philosophy", "⚖️"],
    ],
    {
      condition: "Consistency Priority",
      aLabel: "ACID (Atomicity, Consistency, Isolation, Durability)",
      aBadge: "Strict Correctness",
      aColor: "blue",
      aSteps: [["All-or-Nothing Commit with Locks / MVCC", "Required for bank transfers, inventory, and seat booking", "🏦"]],
      bLabel: "BASE (Basically Available, Soft State, Eventual)",
      bBadge: "Scale & Uptime",
      bColor: "green",
      bSteps: [["Accepts Local Writes & Reconciles Replicas Async", "Ideal for social likes, analytics, and global carts", "🌍"]],
    }
  ),
  "hld-db-6": flow(
    "Polyglot Persistence Architecture",
    "Pairing the right database engine per microservice workload",
    [
      ["Decompose Platform by Data Access Pattern", "Avoid forcing search, graphs, and ledger onto 1 DB", "🧩"],
      ["PostgreSQL for Orders & Payments (ACID)", "Guarantees financial integrity via SQL transactions", "🏦"],
      ["Elasticsearch (Search) + Redis (Cache) + S3 (Media)", "Each store excels at its specialized query shape", "⚡"],
    ]
  ),
  "hld-db-7": flow(
    "Database Connection Pool Sizing & Exhaustion Prevention",
    "Why small bounded pools outperform 5,000 raw DB threads",
    [
      ["App Threads Request DB Connection from HikariCP", "Pool holds fixed optimal connections: `(cores * 2) + spindles`", "🔌"],
      ["Pool Bounds Active Context Switching on DB CPU", "DB stays fast instead of thrashing under 1,000 concurrent threads", "⚙️"],
      ["Fail Fast with Connection Timeout on Saturation", "Prevents cascading thread pile-ups across app tier", "🛡️"],
    ]
  ),
  "dist-search-7": flow(
    "Serverless Database Connection Multiplexing",
    "Shielding SQL databases when 2,000 Lambdas burst simultaneously",
    [
      ["2,000 Serverless Functions Cold-Start Simultaneously", "Direct TCP connections would crash PostgreSQL max_connections", "🚨"],
      ["Functions Connect to RDS Proxy / PgBouncer", "Lightweight connection proxy absorbs thousands of transient sockets", "🔀"],
      ["Proxy Multiplexes onto 50 Persistent DB Connections", "Keeps DB CPU stable under spiky serverless bursts", "⚡"],
    ]
  ),
  // Caching
  "hld-atomic-cache-aside": flow(
    "Cache-Aside (Lazy Loading) Read & Write Flow",
    "Application coordinates Redis lookup, DB fallback, and write invalidation",
    [
      ["App Checks Redis: GET key", "Sub-millisecond check in distributed RAM", "⚡"],
    ],
    {
      condition: "Cache Lookup Outcome",
      aLabel: "Cache Hit",
      aBadge: "<1ms",
      aColor: "green",
      aSteps: [["Return Cached Value Immediately", "DB sees zero load for hot keys", "🚀"]],
      bLabel: "Cache Miss",
      bBadge: "Fallback",
      bColor: "amber",
      bSteps: [["Query Database -> SET key TTL -> Return", "On DB update, DEL cache key to prevent stale drift", "🗄️"]],
    }
  ),
  "hld-atomic-read-through": flow(
    "Read-Through Caching Pattern",
    "Cache provider sits inline and transparently loads DB misses",
    [
      ["App Calls cache.get(key) Only", "Zero DB fallback code inside business controllers", "📱"],
      ["Cache Miss Triggers Registered Loader", "Cache tier queries DB once (coalescing concurrent misses)", "🔄"],
      ["Cache Populates RAM with TTL & Returns", "App receives unified response path", "✅"],
    ]
  ),
  "hld-atomic-write-through": flow(
    "Write-Through Synchronous Caching",
    "Zero stale reads by committing Cache and DB together",
    [
      ["App Submits Write to Cache Layer", "Writes updated payload to RAM cache first", "✍️"],
      ["Cache Synchronously Writes to Database", "Waits for DB transaction commit ACK before returning", "🗄️"],
      ["Returns Success with 100% Consistent Cache", "Next read is guaranteed a fresh cache hit", "✅"],
    ]
  ),
  "hld-atomic-write-back": flow(
    "Write-Back (Write-Behind) Async Batching",
    "Ultra-fast in-memory writes coalesced before hitting the database",
    [
      ["App Writes Update to Cache RAM Only", "Returns 200 OK in <1ms (coalesces 1,000 updates/sec)", "⚡"],
      ["Background Worker Collects Dirty Keys", "Batches coalesced increments every few seconds", "📦"],
      ["Bulk Flushes Batch to Database", "Warning: un-flushed RAM entries lost on cache node crash!", "💾"],
    ]
  ),
  "hld-atomic-write-around": flow(
    "Write-Around Caching Pattern",
    "Bypass cache on writes to keep cold bulk data from evicting hot keys",
    [
      ["Bulk / Cold Write Goes Directly to Database", "Cache RAM remains untouched — zero eviction pollution", "🗄️"],
      ["Hot Reads Still Hit Cache-Aside", "Only keys actually read by users populate Redis later", "⚡"],
    ]
  ),
  "hld-cache-2": flow(
    "Cache Eviction Policies (LRU, LFU, FIFO, W-TinyLFU)",
    "Deciding which victim entry to evict when cache memory is full",
    [
      ["PUT Request Arrives on Full Cache", "Memory exceeds max capacity -> must pick 1 victim key", "⚠️"],
    ],
    {
      condition: "Access Pattern Workload",
      aLabel: "Temporal Recency (Feeds / Sessions)",
      aBadge: "LRU (HashMap + DLL)",
      aColor: "blue",
      aSteps: [["Evict Least Recently Used Tail Node in O(1)", "Simple & fast, but vulnerable to full-table scan pollution", "🕒"]],
      bLabel: "Frequency + Scan Resistance",
      bBadge: "LFU / W-TinyLFU",
      bColor: "green",
      bSteps: [["Keep Consistently Hot Keys Even During Scans", "Used by Caffeine & Redis allkeys-lfu", "🔥"]],
    }
  ),
  "hld-cache-6": flow(
    "Distributed Cache Invalidation & Jittered TTL",
    "Preventing stale data without causing synchronized expiry storms",
    [
      ["Source DB Row Mutates", "App executes DB commit FIRST, then DEL cache key", "✍️"],
      ["Add Random Jitter to Every Key's TTL", "e.g., TTL = 300s + random(0..60s) prevents mass simultaneous expiry", "🎲"],
      ["Use Pub/Sub or CDC (Debezium) for Async Purge", "Reliable cache cleanup across regions", "📨"],
    ]
  ),
  "hld-cache-3": flow(
    "Defending Cache Penetration, Stampede & Avalanche",
    "Three classic distributed cache failure modes and their exact fixes",
    [
      ["Identify Abnormal Traffic / Expiry Pattern", "Classify whether keys are missing, single hot expiry, or mass expiry", "🚨"],
    ],
    {
      condition: "Which Failure Mode?",
      aLabel: "Penetration (Fake Missing Keys)",
      aBadge: "Bloom Filter + Null Cache",
      aColor: "amber",
      aSteps: [["Bloom Filter Rejects Nonexistent IDs in O(1)", "Short-TTL null marker stops repeated DB scans", "🛡️"]],
      bLabel: "Stampede / Avalanche (Hot Expiry)",
      bBadge: "Singleflight Lock + Jitter",
      bColor: "red",
      bSteps: [["1 Thread Rebuilds Cache via Mutex; Jitter Spreads TTL", "Shields DB from 10k duplicate queries", "🔒"]],
    }
  ),
  "hld-atomic-hot-keys": flow(
    "Mitigating Viral Hot Keys in Sharded Redis",
    "Why Consistent Hashing doesn't fix single-key CPU saturation",
    [
      ["1 Celebrity Key Attracts 200k RPS to 1 Redis Shard", "Single Redis event-loop core hits 100% CPU", "🔥"],
      ["Tier 1: Short-TTL Local L1 Cache (Caffeine, 5s)", "App pods serve 99% of reads locally without hitting Redis", "🧠"],
      ["Tier 2: Salt Key Across Shards (`key#0..N`)", "Spreads remaining reads across multiple Redis shards", "🧂"],
    ]
  ),
  "hld-cache-4": flow(
    "Redis vs Memcached Architecture Trade-offs",
    "Selecting rich data structures & persistence vs multi-threaded KV simplicity",
    [
      ["Select Distributed In-Memory Store", "Evaluate data structures, persistence, and threading needs", "⚖️"],
    ],
    {
      condition: "Workload Requirements",
      aLabel: "Rich Structures + Locks + Persistence",
      aBadge: "Redis",
      aColor: "red",
      aSteps: [["Hashes, Sorted Sets (ZSET), Lua Scripts & RDB/AOF", "Ideal for Rate Limiters, Leaderboards, Locks & Geo", "⚡"]],
      bLabel: "Pure Simple String KV Caching",
      bBadge: "Memcached",
      bColor: "blue",
      bSteps: [["Multi-Threaded Slab Allocator on Large Multi-Core Nodes", "Ultra-lean memory overhead for simple HTML/object blobs", "🧊"]],
    }
  ),

  // Messaging
  "hld-queue-1": flow(
    "Message Queue (RabbitMQ) vs Append-Only Event Log (Kafka)",
    "Smart Broker pushing & deleting vs Dumb Broker with Replayable Offsets",
    [
      ["Producer Publishes Event / Task", "Decouple producer from downstream consumer latency", "📤"],
    ],
    {
      condition: "Broker Architecture",
      aLabel: "RabbitMQ (Task Queue)",
      aBadge: "Push & Delete",
      aColor: "amber",
      aSteps: [["Broker Pushes & Deletes Message After ACK", "Rich routing exchanges; great for background RPC jobs", "🐇"]],
      bLabel: "Apache Kafka (Event Streaming Log)",
      bBadge: "Pull & Replay",
      bColor: "green",
      bSteps: [["Appends to Partition Logs Kept for Days by Offset", "Zero-copy sequential disk I/O + multiple Consumer Groups replay", "📨"]],
    }
  ),
  "hld-atomic-msg-ordering": flow(
    "Partition-Key Message Ordering in Kafka",
    "Guaranteeing causal order per entity without losing parallel throughput",
    [
      ["Set Partition Key = entityId (e.g., order_id)", "Related events share identical key", "🗝️"],
      ["Producer Computes hash(key) % numPartitions", "All events for Order #42 land in Partition #2 in order", "🎯"],
      ["1 Consumer Thread Reads Partition #2 Sequentially", "OrderCreated -> OrderPaid -> OrderShipped stay in exact FIFO", "📋"],
    ]
  ),
  "hld-queue-2": flow(
    "Delivery Semantics: At-Most-Once vs At-Least-Once vs Exactly-Once",
    "Trading latency and duplicates against guaranteed zero loss",
    [
      ["Consumer Polls Message & Processes Side Effect", "Commit timing defines failure behavior", "⚙️"],
    ],
    {
      condition: "Offset Commit Timing",
      aLabel: "Commit BEFORE Processing -> At-Most-Once",
      aBadge: "May Drop",
      aColor: "amber",
      aSteps: [["Fastest; if worker crashes mid-work, message is lost", "OK for non-critical metrics", "📉"]],
      bLabel: "Commit AFTER Processing -> At-Least-Once (+Idempotency)",
      bBadge: "Industry Standard",
      bColor: "green",
      bSteps: [["Crash triggers safe redelivery; Idempotency Key deduplicates", "Zero data loss across microservices", "✅"]],
    }
  ),

  // Distributed Systems
  "hld-atomic-cap": flow(
    "CAP Theorem During a Network Partition",
    "How a partitioned cluster chooses between rejecting writes (CP) or risking stale data (AP)",
    [
      ["Cluster Operates Normally Across Nodes A & B", "All writes replicate synchronously/asynchronously", "🟢"],
    ],
    {
      condition: "Network Fiber Splits Cluster (Partition P)!",
      aLabel: "CP (Consistency Over Availability)",
      aBadge: "Raft / Zookeeper / SQL",
      aColor: "blue",
      aSteps: [["Minority Partition Rejects Writes", "Zero split-brain corruption; used by banks & seat locks", "🔒"]],
      bLabel: "AP (Availability Over Consistency)",
      bBadge: "Cassandra / DNS",
      bColor: "green",
      bSteps: [["Both Sides Accept Traffic & Reconcile Later", "Always online; used by carts, feeds & likes", "🌍"]],
    }
  ),
  "hld-atomic-pacelc": flow(
    "PACELC Decision Tree (Partition vs Normal Operation)",
    "Why DBs still trade Latency vs Consistency even when no partition exists",
    [
      ["Inspect Cluster Network Health", "Divide system behavior into failure vs healthy path", "🧭"],
    ],
    {
      condition: "Is There a Network Partition (P)?",
      aLabel: "YES (P) -> Trade A vs C (CAP)",
      aBadge: "Failure Path",
      aColor: "red",
      aSteps: [["Choose Availability (PA) or Strict Consistency (PC)", "e.g., DynamoDB PA vs Spanner PC", "🚨"]],
      bLabel: "NO / ELSE (E) -> Trade Latency (L) vs Consistency (C)",
      bBadge: "99.9% Normal Path",
      bColor: "green",
      bSteps: [["Wait for Replicas (EC = higher latency) vs Local Fast ACK (EL)", "Explains everyday speed vs freshness", "⚡"]],
    }
  ),
  "hld-atomic-consistency-models": flow(
    "Spectrum of Distributed Consistency Models",
    "From global real-time Linearizability down to Eventual Convergence",
    [
      ["Write Committed on Primary / Coordinator", "Propagates to replicas across AZs/regions", "✍️"],
      ["Linearizable (Wait for Quorum) vs Read-Your-Own-Writes", "Strongest global guarantee vs fast user-pinned freshness", "🔒"],
      ["Causal -> Eventual Convergence", "Asynchronously converges across all global nodes with minimal latency", "🌊"],
    ]
  ),
  "dist-cap-3": flow(
    "Leader Election via ZooKeeper / etcd Ephemeral Leases",
    "Preventing dual leaders with ZooKeeper watches & lease TTLs",
    [
      ["Candidate Nodes Race to Create Ephemeral Sequential ZNode / Lease", "Only lowest-sequence / lease winner becomes Leader", "👑"],
      ["Followers Watch Predecessor ZNode (Herd-Free)", "Avoids thundering herd by watching only node N-1", "👀"],
      ["Leader Crashes -> Session Expires -> Instant Failover Election", "ZooKeeper triggers watch and next candidate promotes safely", "🔄"],
    ]
  ),
  "dist-cap-4": flow(
    "Tunable Dynamo Quorums: R + W > N",
    "Overlapping write and read node sets guarantee reading the latest value",
    [
      ["Replication Factor N = 3 Nodes Hold Each Key", "Write commits to W=2 nodes with version timestamps", "✍️"],
      ["Read Queries R=2 Nodes Simultaneously", "Since 2 + 2 > 3, at least 1 overlap node holds latest write", "🔍"],
      ["Coordinator Returns Highest Version & Triggers Read-Repair", "Brings stale replica back in sync asynchronously", "🔧"],
    ]
  ),
  "dist-cap-5": flow(
    "Detecting Concurrency Conflicts with Vector Clocks",
    "Why physical wall clocks (NTP) cannot determine causal order across servers",
    [
      ["Node A Writes Value -> Increments Counter [A:1, B:0]", "Tracks logical causal events instead of drifting wall clocks", "🕰️"],
      ["Concurrent Offline Edit on Node B -> [A:0, B:1]", "Neither vector dominates the other -> true conflict detected!", "🔀"],
      ["Return Both Siblings to Client / Merge via LWW or CRDT", "Never silently drops concurrent offline shopping cart additions", "🛒"],
    ]
  ),
  "dist-cap-6": flow(
    "Google Spanner TrueTime Uncertainty Wait",
    "How GPS + Atomic Clocks provide global external consistency",
    [
      ["Coordinator Queries TrueTime: [earliest, latest] (±7ms)", "Tightly bounded physical clock uncertainty window", "🛰️"],
      ["Assigns Commit Timestamp s = TT.now().latest", "Picks timestamp guaranteed >= real commit start", "⏱️"],
      ["Commit-Wait Until TT.after(s) Passes", "Guarantees any future global reader sees s in the past", "🌐"],
    ]
  ),
  "dist-resil-5": flow(
    "Stopping Split-Brain Locks with Monotonic Fencing Tokens",
    "Why a GC-paused lock holder cannot corrupt storage after lease expiry",
    [
      ["Client 1 Acquires Lock with Monotonic Token = 33", "Pauses 15s in Stop-the-World GC; lock TTL expires!", "⏸️"],
      ["Lock Service Grants Lock to Client 2 with Token = 34", "Client 2 writes to Storage (Storage records maxToken = 34)", "👑"],
      ["Client 1 Wakes Up & Sends Write with Stale Token = 33", "Storage rejects Token 33 < 34 -> zero data corruption!", "🛡️"],
    ]
  ),
  "dist-lock-2": flow(
    "Twitter Snowflake 64-Bit Distributed ID Layout",
    "Generating time-sortable, globally unique IDs at 4M+ IDs/sec with zero DB round-trips",
    [
      ["41 Bits: Millisecond Timestamp Since Custom Epoch", "Guarantees K-sorted chronological order (~69 years)", "⏱️"],
      ["10 Bits: Datacenter + Worker Machine ID", "Zero coordination across up to 1,024 generator nodes", "🖥️"],
      ["12 Bits: Per-Millisecond Sequence Counter (0..4095)", "Yields 4,096 unique IDs per ms per worker!", "🔢"],
    ]
  ),
  "dist-lock-3": flow(
    "CRDTs: Lock-Free Collaborative Convergence",
    "Mathematical commutativity ensures replicas converge identically in any order",
    [
      ["Users Edit Offline or Concurrently on Replicas A & B", "Each edit carries unique actor+sequence state metadata", "✍️"],
      ["Peers Broadcast Deltas When Network Reconnects", "Updates arrive out-of-order across replicas", "🔄"],
      ["Merge Function Is Associative, Commutative & Idempotent", "All replicas converge to exact same document without consensus lock", "✅"],
    ]
  ),
  "dist-lock-4": flow(
    "Gossip Protocol Cluster Membership & Heartbeats",
    "Decentralized O(log N) failure detection without a central coordinator",
    [
      ["Every 1s Each Node Picks 3 Random Peers", "Shares its heartbeat table & known cluster state", "💬"],
      ["Infection Spreads Exponentially Across 1,000+ Nodes", "Full cluster converges in ~10 rounds with zero SPOF", "🌐"],
      ["Unreachable Node Suspicion Confirmed via Peers", "Prevents single transient packet loss from false failover", "🔍"],
    ]
  ),
  "dist-lock-5": flow(
    "Atomic Distributed Rate Limiting via Redis Lua",
    "Sliding Window Counter executed atomically in 1 round-trip",
    [
      ["Request Hits API Gateway with Key (userId:endpoint)", "Gateway executes pre-loaded Redis Lua SHA script", "🚦"],
      ["Lua Reads Prev & Current Window Counters Atomically", "No race condition between concurrent pod checks", "⚙️"],
      ["Weighted Count < Limit -> INCR & Forward; Else 429", "Sub-2ms overhead with circuit-breaker fail-open fallback", "✅"],
    ]
  ),
  "dist-lock-6": flow(
    "Write Skew Anomaly & Serializable Snapshot Isolation (SSI)",
    "When two transactions read the same snapshot and update disjoint rows",
    [
      ["Invariant: At Least 1 Doctor Must Remain On-Call (Currently 2)", "Doctor A & B both start Snapshot TX and read count == 2", "🏥"],
      ["Doctor A Sets A=OFF; Doctor B Sets B=OFF (Disjoint Rows!)", "Standard Snapshot Isolation allows both -> 0 doctors on call!", "🚨"],
      ["SSI Tracks RW-Antidependency Cycles & Aborts 1 TX", "Enforces true serializability without coarse table locks", "🛡️"],
    ]
  ),
  "dist-search-6": flow(
    "Multi-Region Active-Active Replication & Conflict Resolution",
    "Serving users locally in US & EU while handling concurrent edits",
    [
      ["GeoDNS Routes EU User to Frankfurt DB, US User to Virginia DB", "Low-latency local writes in both continents", "🌍"],
      ["Async Cross-Ocean Replication Streams Changes", "WAN RTT (80ms) means temporary divergence during concurrent writes", "🌊"],
      ["Resolve Conflicts via LWW, CRDTs, or Home-Region Pinning", "Pin financial writes per user home-region to avoid double-spend", "⚖️"],
    ]
  ),
  "dist-search-2": flow(
    "Geospatial Indexing: Geohash, Google S2 & Uber H3",
    "Mapping 2D (lat, lng) coordinates into 1D Redis/B-Tree prefix keys",
    [
      ["Receive (Lat, Lng) Coordinate", "2D range queries (lat BETWEEN & lng BETWEEN) scan SQL slowly", "📍"],
      ["Project onto Space-Filling Curve / Hexagonal H3 Cell", "Encodes 2D neighborhood into a single string/integer Cell ID", "🐝"],
      ["Query Target Cell + Immediate 6/8 Neighbor Cells", "Finds nearby drivers or restaurants in <2ms from Redis", "⚡"],
    ]
  ),
  "dist-search-4": flow(
    "Bloom Filter vs Cuckoo Filter Membership Gate",
    "Rejecting guaranteed-missing keys in O(k) RAM before touching disk/DB",
    [
      ["Incoming Lookup for Key X (e.g., Cache Penetration Check)", "Hash X with k independent hash functions -> check k bit slots", "🔎"],
    ],
    {
      condition: "Are All k Bit Positions Set to 1?",
      aLabel: "Any Bit == 0 -> Definitely NOT Present (100%)",
      aBadge: "Zero DB Hit!",
      aColor: "green",
      aSteps: [["Immediately Return 404 / Null", "Drops 99% of malicious bot scans in RAM", "🛡️"]],
      bLabel: "All Bits == 1 -> Probably Present (~1% False Positive)",
      bBadge: "Verify Storage",
      bColor: "blue",
      bSteps: [["Query Cache / SSTable / DB to Confirm", "Note: Cuckoo Filters also support safe key deletion!", "✅"]],
    }
  ),

  // Security, Reliability, Observability & Cloud
  "hld-atomic-api-security": flow(
    "OAuth 2.0 + Stateless JWT Verification at Edge",
    "Centralized login issuing short-lived cryptographic bearer tokens",
    [
      ["User Logs In with Identity Provider (OIDC)", "IdP validates credentials/MFA and signs RS256 Access JWT (15m TTL)", "🔐"],
      ["Client Sends Authorization: Bearer <JWT>", "API Gateway verifies signature locally against cached public JWKS", "🛡️"],
      ["Microservice Enforces Resource Ownership", "Verifies jwt.sub == resource.ownerId before returning data", "✅"],
    ]
  ),
  "hld-atomic-ddos": flow(
    "Layered Edge DDoS Mitigation Pipeline",
    "Absorbing volumetric L3/L4 floods and L7 bot spikes at the edge",
    [
      ["Volumetric L3/L4 Flood Hits Anycast Scrubbing Edge", "SYN cookies & BGP flowspec drop malformed packets globally", "🌊"],
      ["L7 HTTP Bot Traffic Evaluated by WAF & Rate Limits", "Challenges suspicious bots before traffic crosses into VPC", "🛡️"],
      ["Origin Security Group Whitelists Edge/LB IPs Only", "Clean authenticated requests reach origin app tier safely", "✅"],
    ]
  ),
  "hld-atomic-encryption-secrets": flow(
    "Envelope Encryption & Dynamic Secret Rotation",
    "Protecting data in transit, at rest, and credentials at runtime",
    [
      ["In Transit: TLS 1.3 + Internal mTLS", "Prevents packet sniffing across internet & internal cluster hops", "🔒"],
      ["At Rest: App Generates DEK Wrapped by Cloud KMS Master Key", "Fast local AES-256 encryption + centralized KMS key audit", "🗝️"],
      ["Dynamic Credentials via Vault / Secrets Manager", "Short-lived DB leases rotate automatically without restarts", "♻️"],
    ]
  ),
  "sd-sec-rel-2": flow(
    "High Availability & Disaster Recovery Escalation",
    "Surviving single pod crashes, entire AZ blackouts, and regional disasters",
    [
      ["Single Pod / Node Failure -> Same-AZ LB Failover", "Health check removes pod in seconds (zero user impact)", "🔄"],
      ["Full Availability Zone Failure -> Multi-AZ Standby Promotes", "Synchronous AZ replication gives ~0 data loss (RPO ≈ 0)", "🏢"],
      ["Entire Region Outage -> GeoDNS Fails Over to DR Region", "Warm Pilot-Light / Active-Active region absorbs traffic per RTO target", "🌍"],
    ]
  ),
  "dist-resil-3": flow(
    "Understanding RPO (Data Loss) vs RTO (Recovery Time)",
    "Measuring the exact cost and replication strategy behind recovery SLAs",
    [
      ["Normal Operations: Replicate & Snapshot Continuously", "Replication cadence sets worst-case RPO", "⏱️"],
      ["Disaster Strikes at Time T0", "Defines Recovery Point Objective (max data lost before T0)", "💥"],
      ["System Restored Live at Time T1", "T1 - T0 defines Recovery Time Objective (max outage duration)", "🚀"],
    ]
  ),
  "dist-resil-2": flow(
    "Load Shedding & Backpressure to Prevent Cascading Meltdowns",
    "Dropping excess low-priority requests instead of letting queues OOM all pods",
    [
      ["Traffic Surges 5x Beyond Healthy Saturation", "Latency climbs -> threads wait -> retry storms multiply load", "📈"],
      ["Constrained Service Sheds Non-Critical Requests (503/429)", "e.g., drops recommendations/analytics while preserving checkout", "✂️"],
      ["Propagates Backpressure Upstream / Adaptive Concurrency Limit", "Healthy core capacity stays responsive at <50ms p99", "🛡️"],
    ]
  ),
  "dist-resil-1": flow(
    "Crash Fault Tolerance (CFT) vs Byzantine Fault Tolerance (BFT)",
    "Handling honest crashed nodes vs malicious lying nodes",
    [
      ["Nodes Vote on State Transition in Distributed Cluster", "Determine trust model of cluster peers", "⚖️"],
    ],
    {
      condition: "Node Failure Threat Model",
      aLabel: "CFT (Raft / Paxos — Honest Crashes)",
      aBadge: "Needs 2f + 1 Nodes",
      aColor: "blue",
      aSteps: [["Trusted Cloud VPC; Nodes Only Crash/Restart", "Majority (3 of 5) tolerates f=2 crashes cleanly", "🖥️"]],
      bLabel: "BFT (PBFT / Blockchains — Untrusted Peers)",
      bBadge: "Needs 3f + 1 Nodes",
      bColor: "amber",
      bSteps: [["Nodes May Forge Votes or Equivocate", "Requires 3f+1 quorum and heavy multi-round signatures", "🔐"]],
    }
  ),
  "dist-resil-4": flow(
    "Chaos Engineering Scientific Verification Loop",
    "Proving fault-tolerance claims in production before real outages strike",
    [
      ["1. Define Steady-State SLO Hypothesis", "e.g., Error rate stays < 0.1% if 1 Redis replica dies", "📊"],
      ["2. Inject Controlled Fault in Small Blast Radius", "Terminate pod, add 200ms network jitter, or fill disk via Chaos Mesh", "🐒"],
      ["3. Verify Auto-Failover & Fix Uncovered Gaps", "Abort immediately if user SLO degrades beyond threshold", "🔧"],
    ]
  ),
  "hld-atomic-monitoring-slos": flow(
    "Metrics -> SLIs -> SLO Error Budget Alerting",
    "Alerting on user-facing SLO burn rate instead of noisy CPU spikes",
    [
      ["Services Expose Prometheus RED Metrics", "Rate, Errors, and Latency Histograms (p50/p95/p99)", "📈"],
      ["Compute SLI & Compare Against Monthly SLO", "e.g., 99.9% SLO leaves a 43-minute monthly Error Budget", "🎯"],
      ["Page On-Call Only When Error Budget Burns Fast", "Cuts 3 AM false alarms while catching real regressions early", "🔔"],
    ]
  ),
  "hld-atomic-logging-tracing": flow(
    "End-to-End OpenTelemetry Tracing & Centralized Logging",
    "Following a single request ID across microservices and Kafka",
    [
      ["API Gateway Generates W3C traceparent Header", "Attaches shared traceId to downstream HTTP/gRPC/Kafka headers", "🏷️"],
      ["Every Service Logs JSON with {traceId, spanId}", "FluentBit / OTel Collector ships batches asynchronously", "📤"],
      ["Tail-Sample Errors & Slow p99 Traces into Jaeger", "Pinpoints exact slow SQL query or lock in seconds", "🔍"],
    ]
  ),
  "hld-atomic-cloud-deployment": flow(
    "Zero-Downtime Canary Deployment Rollout",
    "Validating new builds on 1% live traffic before full fleet shift",
    [
      ["Run Backward-Compatible DB Schema Migration", "Expand-and-Contract keeps v1 & v2 code compatible", "🗄️"],
      ["Route 1% -> 5% -> 25% Live Traffic to Canary Pods", "LB / Argo Rollouts monitors error rate & p99 latency continuously", "🐤"],
    ],
    {
      condition: "Canary SLO Check",
      aLabel: "Metrics Healthy -> Promote to 100%",
      aBadge: "Success",
      aColor: "green",
      aSteps: [["Gradually Drain v1 Pods & Complete Rollout", "Zero downtime experienced globally", "✅"]],
      bLabel: "5xx Spikes -> Instant Auto-Rollback",
      bBadge: "Blast Radius <= 5%",
      bColor: "red",
      bSteps: [["Shift 100% Traffic Back to v1 Immediately", "95% of users never saw the regression", "🛡️"]],
    }
  ),
  "hld-atomic-cloud-cost": flow(
    "Cloud FinOps Optimization Levers",
    "Cutting infrastructure spend 3-5x without sacrificing latency or SLOs",
    [
      ["Raise CDN Cache Hit Ratio > 90%", "Slashes origin compute & expensive cloud data-egress bills", "🌐"],
      ["Apply Storage Tiering Policies", "Hot data in Redis/NVMe -> Warm in S3 -> Cold >90d in Glacier", "🧊"],
      ["Match Compute Purchasing to Workloads", "Reserved for baseline + Auto-Scale + Spot VMs for batch/Kafka", "💰"],
    ]
  ),
  "dist-resil-6": flow(
    "MapReduce / Spark Distributed Shuffle Pipeline",
    "Processing petabytes in parallel across commodity workers",
    [
      ["Map Stage: Read Input Splits Locally & Emit (Key, Val)", "Runs embarrassingly parallel across local data partitions", "🗺️"],
      ["Shuffle Stage: Hash-Partition & Transfer Same Keys Together", "Most expensive network & disk I/O stage — minimize via Combiners!", "🔀"],
      ["Reduce Stage: Aggregate Grouped Values & Write Results", "Outputs final analytics / Trie / ML feature tables to S3", "📊"],
    ]
  ),
};
