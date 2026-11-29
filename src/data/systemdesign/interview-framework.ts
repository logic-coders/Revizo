import { Category } from "@/types";

export const interviewFrameworkCategory: Category = {
  id: "sd-interview-framework",
  title: "System Design Interview Playbook & Capacity Estimation",
  subTopics: [
    {
      id: "sd-interview-strategy",
      title: "45-Minute Interview Blueprint & Process",
      questions: [
        {
          id: "sd-framework-1",
          question: "How should you pace a 45-minute System Design interview step-by-step?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A winning 45-minute system design interview follows five disciplined phases: clarify requirements first, run quick capacity math, sketch the high-level architecture, deep-dive on core scaling bottlenecks, and wrap up with failure modes and trade-offs.",
            mentalModel: "Think of steering a ship out of fog:\n• Map destinations first (**Requirements**), calculate fuel/cargo (**Capacity Math**), plot main shipping lanes (**High-Level Design**), navigate narrow straits (**Bottleneck Deep Dive**), and check lifeboats (**Failures**).",
            whatItIs: "**45-Minute Interview Pacing Blueprint Step-by-Step:**\n\n1. **Clarify & Scope Requirements (Minutes 0–5)**: Lock down 3–4 core functional features plus strict NFR SLAs (DAU, latency, consistency) before drawing any boxes.\n2. **Back-of-the-Envelope Math (Minutes 5–10)**: Convert DAU into Read/Write QPS, Peak QPS, storage, and cache RAM to justify database/caching choices numerically.\n3. **API Contracts & High-Level Architecture (Minutes 10–22)**: Define clean REST/gRPC endpoints, core data model, and end-to-end happy-path request flow.\n4. **Targeted Bottleneck Deep Dive (Minutes 22–38)**: Dive deep where the system breaks first — hot shards, celebrity fan-out, write locking, or geospatial indexing.\n5. **Failure Modes, Monitoring & Trade-offs (Minutes 38–45)**: Walk through SPOFs, DLQs, circuit breakers, alerting, and explicit next improvements.",
            whyItExists: "Most candidates fail system design interviews from poor pacing—drawing buzzword boxes blindly for 25 minutes without sizing load or proving consistency.",
            flowDiagram: {
              "title": "45-Minute Senior System Design Interview Flow",
              "subtitle": "Time-boxed execution rubric expected at Staff / Senior engineering loops",
              "steps": [
                {
                  "step": 1,
                  "title": "0-5m: Scope FR & NFR",
                  "desc": "Lock 3 core features, DAU, p99 latency & consistency tier"
                },
                {
                  "step": 2,
                  "title": "5-10m: Capacity Math",
                  "desc": "Estimate Avg/Peak QPS, 5-year storage & 20% hot cache RAM"
                },
                {
                  "step": 3,
                  "title": "10-22m: HLD & API Contracts",
                  "desc": "Draw happy-path boxes, schema & REST/gRPC endpoints"
                },
                {
                  "step": 4,
                  "title": "22-38m: Deep Dive Bottlenecks",
                  "desc": "Solve sharding, locks, fan-out, caching or consensus"
                },
                {
                  "step": 5,
                  "title": "38-45m: Resilience & Trade-Offs",
                  "desc": "Eliminate SPOFs, add DLQs/metrics & state trade-offs"
                }
              ],
              "terminalTitle": "Golden Pacing Rule",
              "terminalDesc": "Drive the whiteboard proactively; pause at each phase to confirm interviewer alignment."
            },
            codeDemo: {
              language: "markdown",
              code: `⏱️ 45-Minute System Design Schedule:

00:00 - 05:00 (5 min)  -> Requirements & Clarification
  * Functional Requirements (Top 3 features ONLY)
  * Non-Functional Requirements (Latency, Availability, Consistency, Scale)
  * Out-of-Scope (Explicitly state what you will NOT build today)

05:00 - 10:00 (5 min)  -> Capacity Estimation & Math
  * Daily Active Users (DAU), Read/Write QPS & Peak QPS
  * Network Ingress/Egress Bandwidth
  * Storage for 5 years & Memory/Cache sizing (80/20 rule)

10:00 - 22:00 (12 min) -> High-Level Design (HLD)
  * REST/gRPC API contracts & Data Models
  * End-to-end Request Flow: Client -> CDN/DNS -> API Gateway -> App Server -> DB/Cache

22:00 - 38:00 (16 min) -> Deep Dive & Bottleneck Resolution
  * Zoom in on the 2 hardest components (e.g., Hot Partitioning, Distributed Locking, Fan-out)
  * Concurrency, replication lag, idempotency, data consistency

38:00 - 45:00 (7 min)  -> Failure Modes, Monitoring & Wrap-Up
  * Single Points of Failure (SPOFs), DR, Chaos Engineering, Metrics & Alerts`,
              explanation: "Sticking to this timeline prevents running out of time before addressing core distributed system challenges."
            },
            tradeoffs: "**Never Spend > 8 Mins on Math:**\n• Quick order-of-magnitude math unlocks architecture choices\n• Spending 15 minutes calculating exact bytes starves the real deep dive.",
            followUpQuestions: [
              {
                "question": "What should you do if the interviewer stays silent?",
                "answer": "Interviewers often stay silent to test if you can drive the design. Explicitly state assumptions, propose options with trade-offs, and check in: I'll proceed with an asynchronous write-behind cache for sub-10ms latency; does this sound aligned with your expectations?"
              },
              {
                "question": "How do you recover if you realize mid-interview your initial DB choice won't scale?",
                "answer": "Acknowledge it openly right away—interviewers love adaptability: Looking at our 100k writes/sec calculation, a single Postgres primary will bottleneck on WAL locks, so let's pivot trips to Cassandra/sharded storage while keeping billing in SQL."
              }
            ],
            usedInProduction: "Standard evaluation rubric at Google (L5/L6), Meta (E5/E6), Amazon (SDE III / Principal), and Uber.",
            relatedTopics: ["Requirements Engineering", "Capacity Estimation", "Trade-off Communication"]
          }
        },
        {
          id: "sd-framework-2",
          question: "How do you systematically identify and frame Functional vs Non-Functional Requirements?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Functional Requirements (FRs) define WHAT core user features and APIs the system provides. Non-Functional Requirements (NFRs) define HOW WELL the system runs at scale—latency SLAs, availability targets, consistency guarantees, and durability.",
            mentalModel: "• **FR**: Engine, brakes, and steering wheel (what the car actually does).\n• **NFR**: Top speed, fuel efficiency, and crash rating (how well it performs under highway load).",
            whatItIs: "**How to Scope Requirements in the First 5 Minutes Step-by-Step:**\n\n1. **Pick 3 Core Functional Flows**: Narrow broad prompts (like Design Uber) down to core flows (`Request Ride`, `Location Ping`, `Match Driver`) and defer auth/reviews.\n2. **Quantify Non-Functional SLAs**: Pin down DAU, Read/Write QPS skew, p99 latency budget (`< 100ms`), and target uptime (`99.99%`).\n3. **Classify Consistency Needs per Flow**: Specify where strong ACID is non-negotiable (booking lock, payment) vs where eventual consistency wins (driver map dot, analytics).",
            whyItExists: "Vague one-line interview prompts intentionally test whether you identify the 20% of requirements driving 80% of distributed complexity.",
            comparisonTable: {
              title: "Functional Requirements (FR) vs Non-Functional Requirements (NFR)",
              headers: ["Dimension", "Functional Requirements (FR)", "Non-Functional Requirements (NFR)"],
              rows: [
                ["Definition", "WHAT the system must do from an end-user perspective", "HOW WELL the system must perform its tasks under scale"],
                ["Primary Focus", "Core features, user workflows, API inputs & outputs", "Latency SLAs, High Availability, Consistency, Throughput, Durability"],
                ["Evaluation Metric", "Pass / Fail behavior tests, feature acceptance", "Numbers: p99 latency < 50ms, 99.999% availability, 10M DAU"],
                ["System Impact", "Dictates service boundaries & database schema", "Dictates caching, replication, sharding, consensus, and CAP choices"],
                ["Interview Role", "Scope to 3-4 features to prevent unbounded rabbit holes", "The primary differentiator between Mid-level and Staff Engineer answers"]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `Example: Design a Ride-Hailing Platform (Uber)

Functional Requirements (Scope to 3-4):
1. Rider requests ride with pickup & drop-off locations.
2. System matches rider with nearby available drivers in real-time (< 30s).
3. Driver accepts/rejects ride.
4. Real-time location tracking of driver for rider during trip.

Non-Functional Requirements (The ILITIEs):
1. High Availability (99.999%): Service must not go down; riders must always hail a ride.
2. Ultra-Low Latency (< 100ms): Driver location updates every 4 seconds.
3. Eventual Consistency: Driver location updates can tolerate slight lag.
4. Strong Consistency: Financial transactions and ride state transitions (avoid double-booking drivers).
5. Scalability: 50M DAU, 1M concurrent active drivers worldwide.`,
              explanation: "Distinguishing between where strong consistency is mandatory (ride state) vs where eventual consistency is acceptable (location ping) demonstrates senior-level judgment."
            },
            tradeoffs: "• **Feature Creep Kills Depth**: Designing comments, promo codes, and OAuth leaves zero time to solve real sharding and concurrency bottlenecks.",
            followUpQuestions: [
              {
                "question": "How do you handle an interviewer who asks for too many features?",
                "answer": "Prioritize: To ensure we design a resilient, deeply scalable architecture today, let's prioritize ride matching and location tracking first. If time permits, we'll design surge pricing and payment settlement."
              },
              {
                "question": "How do you estimate Consistency requirements per feature?",
                "answer": "Split features explicitly: Payments, ticket locks, and auth demand Strong Consistency; likes, follower counts, view metrics, and feed delivery perform much faster with Eventual Consistency."
              }
            ],
            usedInProduction: "Used in PRDs (Product Requirement Documents) and RFCs across tech companies to scope milestones.",
            relatedTopics: ["System Scoping", "CAP Theorem", "SLA / SLO Definition"]
          }
        },
        {
          id: "sd-framework-3",
          question: "What are the essential Latency Numbers Every Programmer Should Know for back-of-the-envelope estimation?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Memorizing order-of-magnitude hardware and network latencies lets you validate architectures instantly on a whiteboard: RAM reads (~100 ns) are ~1,000x faster than SSD random reads (~100 us), while same-AZ network calls take ~0.5 ms and cross-country trips take 50–100 ms.",
            mentalModel: "Scaled to human time (`1 CPU cycle = 1s`):\n• **RAM Lookup**: Walking 3 minutes to your fridge.\n• **SSD Random Read**: Walking 1.5 days to town.\n• **Cross-Continent RTT**: Taking a multi-year voyage across the ocean.",
            whatItIs: "**Core Order-of-Magnitude Latencies to Apply Step-by-Step:**\n\n1. **RAM vs Disk Gap**: L1 Cache (`0.5 ns`) -> Main RAM (`100 ns`) -> SSD random read (`100 us`) -> HDD seek (`10 ms`). Always cache hot loops in Redis/RAM.\n2. **Network Distance Boundaries**: Same datacenter RTT (`0.5 ms`) -> US East-to-West fiber RTT (`60–100 ms`). Avoid chatty cross-region RPCs.\n3. **Bandwidth Benchmarks**: Reading `1 MB` sequentially from RAM (`~250 us`) vs SSD (`~1 ms`) vs `1 Gbps` network (`~10 ms`).",
            whyItExists: "Allows instant verification on whether chaining 10 DB calls or sync cross-continent writes breaks a `50ms` p99 SLA.",
            comparisonTable: {
              "title": "Latency Numbers Every System Designer Must Know",
              "headers": [
                "Operation",
                "Approximate Latency",
                "Architectural Takeaway"
              ],
              "rows": [
                [
                  "L1 Cache Reference",
                  "0.5 ns",
                  "Fits inside CPU register loops"
                ],
                [
                  "Mutex Lock / Unlock",
                  "20–25 ns",
                  "Negligible unless heavy lock contention"
                ],
                [
                  "Main Memory (RAM) Reference",
                  "100 ns",
                  "1,000x faster than SSD; powers Redis caches"
                ],
                [
                  "NVMe SSD Random Read",
                  "50–100 us",
                  "Great for indexed OLTP point queries"
                ],
                [
                  "Same-Datacenter Network RTT",
                  "0.5 ms",
                  "Microservices should batch/keep hops compact"
                ],
                [
                  "HDD Rotational Seek",
                  "5–10 ms",
                  "Avoid random reads; append sequentially instead"
                ],
                [
                  "Cross-Country Fiber RTT (NYC <-> SF)",
                  "60–80 ms",
                  "Use CDNs, edge PoPs & async multi-region replication"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `Latency Hierarchy (Orders of Magnitude):

Level 1 Cache (L1):        0.5 ns
Branch mispredict:         5 ns
L2 Cache:                  7 ns
Mutex lock/unlock:         25 ns
Main Memory (RAM):         100 ns        (0.1 µs)
Compress 1KB with Zstandard: 3 µs
Send 1KB over 10 Gbps network: 10 µs
Read 4KB randomly from SSD:  150 µs       (0.15 ms)
Read 1MB sequentially from RAM: 250 µs   (0.25 ms)
Same-datacenter Network RTT:   500 µs   (0.5 ms)
Read 1MB sequentially from SSD: 1 ms
Disk Seek (HDD random):        10 ms
Read 1MB sequentially from HDD: 20 ms
Cross-ocean Network RTT (US->EU): 150 ms`,
              explanation: "Memory is ~1,000x faster than SSD random reads, and SSDs are ~100x faster than rotational HDDs."
            },
            tradeoffs: "• **Storage Hierarchy Cost**: DRAM costs `$3–5/GB`, NVMe SSD costs `~$0.08/GB`, and Object Storage (S3) costs `~$0.02/GB` — tier hot vs cold data accordingly.",
            followUpQuestions: [
              {
                "question": "How does this affect database design?",
                "answer": "It dictates B-Trees (optimized to match 4KB/8KB SSD page boundaries) vs LSM-Trees (turning random writes into sequential memory append logs followed by sequential disk flushes)."
              },
              {
                "question": "Why does sequential disk/SSD I/O rival random memory access speed?",
                "answer": "Sequential streams avoid mechanical seek / SSD flash translation lookups and maximize hardware OS prefetch buffers—this exact property makes Kafka's disk-backed log handle 1M+ messages/sec."
              }
            ],
            usedInProduction: "Calculated by Google Site Reliability Engineering (SRE) and performance engineering teams when drafting capacity plans.",
            relatedTopics: ["Storage Hierarchy", "Network Latency", "SSD vs HDD Performance"]
          }
        },
        {
          id: "sd-framework-4",
          question: "How do you calculate QPS, Peak QPS, and the Read/Write Ratio in Back-of-the-Envelope estimations?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use `86,400 ~= 100,000 (10^5)` seconds per day for fast interview estimation: `Average QPS = Daily Requests / 10^5`, and `Peak QPS = Average QPS * Peak Factor` (usually `2x–5x`).",
            mentalModel: "You never size a highway bridge for calm 3 AM traffic — you size lanes for rush hour spikes (`2x–5x` Peak Factor).",
            whatItIs: "**3-Step Back-of-the-Envelope QPS Estimation:**\n\n1. **Compute Daily Requests**: Multiply Monthly/Daily Active Users by average actions per user (`10M DAU * 10 reqs = 100M/day`).\n2. **Divide by `10^5` Seconds/Day**: `100M / 100,000 = 1,000 Avg QPS` (staying within 15% of exact `86,400`).\n3. **Apply Read/Write Ratio & Peak Multiplier**: Split reads vs writes (`10:1` or `100:1`) and multiply by `2x–5x` peak burst (or `10x–50x` for ticket drops).",
            whyItExists: "Proves concretely whether a single Postgres primary (`~5k–10k QPS`) handles the load or if caching, read replicas, and sharding are required.",
            comparisonTable: {
              "title": "Quick Interview Math Conversion Shortcuts",
              "headers": [
                "Shortcut",
                "Exact Value",
                "Mental Approximation"
              ],
              "rows": [
                [
                  "Seconds per Day",
                  "86,400",
                  "`10^5` (`100,000`) — divide daily reqs by `10^5` for Avg QPS"
                ],
                [
                  "Bytes to Network Bits",
                  "1 Byte = 8 bits",
                  "Multiply `MB/s` x `10` for quick `Mbps` bandwidth sizing"
                ],
                [
                  "5 Years in Days",
                  "1,825 days",
                  "Multiply daily storage x `2,000` (leaves clean headroom)"
                ],
                [
                  "Peak Burst Factor",
                  "Varies by app",
                  "`2x–3x` typical consumer; `10x–50x` flash drops"
                ]
              ]
            },
            codeDemo: {
              language: "text",
              code: `Standard Mental Math Shortcuts:
* 1 Day = 86,400 seconds ≈ 100,000 seconds (10^5)
* 100 Million requests / day ≈ 1,000 requests / second (QPS)
* 1 Billion requests / day ≈ 10,000 QPS

Example: Twitter / X Feed
- DAU: 300 Million
- Average user reads 50 tweets/day, posts 2 tweets/day
- Total Reads/day = 300M * 50 = 15 Billion reads
- Total Writes/day = 300M * 2 = 600 Million writes
- Read/Write Ratio = 15B : 600M = 25:1 (Heavy Read-Dominant System!)

Calculations:
- Read QPS = 15,000,000,000 / 100,000 = 150,000 QPS
- Write QPS = 600,000,000 / 100,000 = 6,000 QPS
- Peak Read QPS (2x factor) = 300,000 QPS
- Peak Write QPS (2x factor) = 12,000 QPS`,
              explanation: "Using 100,000 seconds makes mental division trivial in high-pressure interviews while staying within 15% accuracy."
            },
            tradeoffs: "**Avoid Static Peak Over-Provisioning:**\n• Provisioning 5x hardware 24/7 burns budget\n• Use auto-scaling + load shedding to bridge burst gaps.",
            followUpQuestions: [
              {
                "question": "What peak factor should you assume for flash sale or ticket drop systems?",
                "answer": "For events like Black Friday or Taylor Swift ticket drops, peak factors can reach 10x to 50x normal baseline traffic."
              },
              {
                "question": "How do you sanity-check whether one PostgreSQL instance can handle your QPS?",
                "answer": "As a rule of thumb, one tuned Postgres node serves ~5,000–10,000 simple indexed read QPS and ~1,000–3,000 transactional write QPS—anything beyond needs caching, read replicas, or sharding."
              }
            ],
            usedInProduction: "All auto-scaling policies on AWS EC2/ECS and GCP compute groups are derived from peak QPS projections.",
            relatedTopics: ["Capacity Estimation", "Autoscaling", "Traffic Shaping"]
          }
        },
        {
          id: "sd-framework-5",
          question: "How do you calculate 5-year storage capacity and network ingress/egress bandwidth?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Compute `Daily Storage = Daily Writes * Payload Size`, multiply by `2,000` (`365 * 5` rounded) for 5-year storage, and calculate ingress/egress bandwidth by multiplying Write/Read QPS by average payload size.",
            mentalModel: "Imagine storage as the water volume filling a pool over 5 years, while ingress/egress bandwidth is the diameter of the inflow and outflow pipes per second.",
            whatItIs: "**4-Step Storage & Bandwidth Estimation:**\n\n1. **Size Single Record**: Add row text, IDs, timestamps, and metadata (`~500 bytes` tweet; `~2 MB` compressed photo).\n2. **Calculate Daily & 5-Year Volume**: `Daily = Write Count * Item Size`. Multiply by `~2,000` (`365 * 5` rounded) and multiply by `3x` replication factor for total provisioned disk.\n3. **Split Hot DB vs Cold Object Store**: Store structured metadata/links in SQL/NoSQL and heavy binary media (`MB/GB`) in S3 + CDN.\n4. **Compute Network Bandwidth**: Multiply `Read QPS * Payload Size * 8 bits` for outbound Mbps/Gbps egress capacity.",
            whyItExists: "Demonstrates sharp distinction between expensive transactional NVMe SSD (`GBs/TBs`), cheap object storage (`PBs`), and CDN egress bottlenecks.",
            codeDemo: {
              language: "text",
              code: `Example: Photo Sharing Service (Instagram)
- 10 Million new photos uploaded / day
- Average image file size: 2 MB
- Metadata per photo: 2 KB

1. Storage Calculations:
- Daily Media Storage = 10M * 2 MB = 20 TB / day
- 5-Year Media Storage = 20 TB * 365 * 5 ≈ 36.5 Petabytes (PB)
- Daily Metadata = 10M * 2 KB = 20 GB / day
- 5-Year Metadata = 20 GB * 2,000 days = 40 TB

Architectural Decision:
-> Store 36.5 PB media in Object Storage (AWS S3 / GCS) behind a CDN.
-> Store 40 TB structured metadata in Sharded Relational DB or Cassandra.

2. Bandwidth Calculations:
- Ingress Bandwidth = 10M photos / 100,000s * 2 MB = 100 photos/s * 2 MB = 200 MB/s (1.6 Gbps)
- Read:Write ratio is 100:1 -> Egress Bandwidth = 200 MB/s * 100 = 20 GB/s (160 Gbps)
Decision: CDN caching is mandatory to offload 95%+ of egress from origin servers.`,
              explanation: "Notice how bandwidth converts from Bytes to bits (multiply by 8) when talking about network pipe capacity."
            },
            tradeoffs: "• **Replication & Compaction Margin**: Don't size raw disk blindly — account for 3x database replicas and keeping ~30% free disk headroom.",
            followUpQuestions: [
              {
                "question": "How do you account for replication factor in storage sizing?",
                "answer": "Always multiply raw storage by the replication factor (typically 3x in distributed databases like Cassandra/HDFS or Kafka)."
              },
              {
                "question": "How do you estimate storage sizes for different media types quickly?",
                "answer": "Text/JSON row ~= `500 B–1 KB`; compressed WebP photo ~= `200 KB–500 KB`; 1 minute of 1080p compressed H.264 video ~= `30–60 MB`."
              }
            ],
            usedInProduction: "FinOps and Cloud infrastructure budgeting across AWS/Azure.",
            relatedTopics: ["S3 Object Storage", "CDN Architecture", "Bandwidth Sizing"]
          }
        },
        {
          id: "sd-framework-6",
          question: "How do you calculate Memory Cache capacity using the Pareto 80/20 principle?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Following the Pareto 80/20 rule (where 20% of popular items absorb 80% of traffic), size your Redis or Memcached cluster to hold roughly 20% of one day's active read working set.",
            mentalModel: "Keep the top 20% bestselling library books right behind the front checkout desk (RAM), leaving the quiet 80% tail in deep warehouse stacks (SSD/S3).",
            whatItIs: "**3-Step Cache Memory Sizing Formula:**\n\n1. **Compute Daily Read Bytes**: Multiply `Read QPS * 10^5 * Payload Size` (using unique hot reads if known).\n2. **Take 20% Hot Working Set**: Multiply daily read footprint by `0.2` to target an `80%+` cache hit ratio.\n3. **Add 20–30% Overhead + Replicas**: Pad raw data size for Redis dict/jemalloc pointer overhead (`~25%`) and replicate per shard (`Primary + Replica`) when picking `r6g` instance counts.",
            whyItExists: "DRAM is ~50x costlier than disk — sizing cache blindly for 100% of historical data wastes huge engineering budgets.",
            codeDemo: {
              language: "text",
              code: `Example: Twitter Home Timeline Cache Sizing

Parameters:
- DAU: 200 Million
- Each user fetches timeline 10 times a day
- Timeline size cached: 500 Tweet IDs per user
- ID size = 8 bytes (int64) -> 500 * 8 bytes = 4 KB per user timeline

Daily Cache Requirement:
- 100% of Active User Timelines = 200M * 4 KB = 800 GB

Applying the 80/20 Rule:
- Hot users active multiple times / day = 20% of 200M = 40M users
- Cache Size for 80% hit rate = 40M * 4 KB = 160 GB of RAM

Cluster Hardware Sizing:
- Reserve 30% buffer for Redis metadata overhead & memory fragmentation
- Total RAM needed = 160 GB * 1.3 ≈ 208 GB
- Using standard AWS r6g.2xlarge nodes (64 GB RAM each):
  Number of cache instances = 208 GB / 64 GB ≈ 4 nodes (+ 4 replicas for HA)`,
              explanation: "Factoring in Redis internal metadata overhead (jemalloc fragmentation + pointers) prevents unexpected OOM (Out Of Memory) evictions."
            },
            tradeoffs: "• **Diminishing Hit Returns**: Pushing cache hit rates from `80% -> 95%` often requires `3x–4x` more RAM due to long-tail distribution.",
            followUpQuestions: [
              {
                "question": "What happens when cache memory gets full?",
                "answer": "The eviction policy takes over: volatile-lru, allkeys-lru, or LFU depending on whether all keys or only TTL keys are eligible."
              },
              {
                "question": "Why should cache sizing always leave 25–30% RAM headroom?",
                "answer": "Redis needs memory beyond raw payload bytes for hash dict pointers, jemalloc fragmentation, copy-on-write fork snapshots (`bgsave`), and replication output buffers."
              }
            ],
            usedInProduction: "Redis Enterprise and AWS ElastiCache sizing calculators.",
            relatedTopics: ["Cache Eviction Policies", "Redis Cluster", "Pareto 80/20"]
          }
        },
        {
          id: "sd-framework-7",
          question: "How do you systematically structure API Design and endpoint contracts in an interview?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Define clear REST or gRPC contracts matching every scoped functional requirement: specify HTTP verb + versioned resource path, auth & Idempotency-Key headers, clean JSON/Protobuf schemas, status codes, and cursor-based pagination.",
            mentalModel: "API schemas act as the legal blueprint between client apps, gateways, and microservices so frontend and backend scale cleanly in parallel.",
            whatItIs: "**5 Checklist Steps for Interview API Contracts:**\n\n1. **Resource Verbs & Versioning**: Prefix cleanly (`/v1/orders`, `POST` create, `GET` fetch, `PATCH` partial edit).\n2. **Mandatory Headers**: Include `Authorization: Bearer <JWT>` and `Idempotency-Key: <UUID>` on mutating `POST` calls.\n3. **Minimal Typed Payloads**: State only necessary request/response fields cleanly.\n4. **Meaningful Status Codes**: Call out `200`/`201`, `400` validation, `409` conflict, `429` rate-limit (`Retry-After`), and `503` load-shedding.\n5. **Use Cursor/Keyset Pagination**: Pass `?cursor=last_id&limit=20` (`WHERE id < cursor`) rather than `OFFSET` scans.",
            whyItExists: "Avoids `OFFSET 1000000` full-table scans, prevents double-charge retry bugs, and establishes exact input/output contracts early.",
            codeDemo: {
              language: "markdown",
              code: `POST /api/v1/posts
Headers:
  Authorization: Bearer <jwt_token>
  Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
  Content-Type: application/json
Request Body:
{
  "content": "Designing scalable distributed systems!",
  "media_ids": ["img_091248", "img_091249"],
  "visibility": "PUBLIC"
}
Response: 201 Created
{
  "post_id": "pst_8931238472",
  "author_id": "usr_10283",
  "created_at": 1730000000,
  "status": "PUBLISHED"
}

GET /api/v1/users/{userId}/timeline?limit=20&cursor=pst_8931238472
Response: 200 OK
{
  "items": [ ... ],
  "next_cursor": "pst_8930001122",
  "has_more": true
}`,
              explanation: "Always use Keyset/Cursor-based pagination instead of Offset/Limit for large, real-time datasets to avoid skipping/duplicating items and high DB seek costs."
            },
            tradeoffs: "• **Cursor Limitation**: Keyset pagination delivers fast `O(log N)` seeks and stops duplicate scroll items on live feeds, but cannot jump straight to arbitrary Page 42.",
            followUpQuestions: [
              {
                "question": "Why is cursor pagination superior to offset pagination?",
                "answer": "Offset pagination (OFFSET 1000000 LIMIT 20) forces the database to scan and discard 1,000,000 rows. Cursor pagination (WHERE id < cursor LIMIT 20) uses index B-Tree direct seek in O(log N) time."
              },
              {
                "question": "How do you version REST APIs cleanly in production?",
                "answer": "Use explicit URI major versioning (`/v1/orders`, `/v2/orders`) for clean gateway routing and CDN/log visibility, keeping minor fields strictly additive inside a major version."
              }
            ],
            usedInProduction: "Standard Stripe, GitHub, and Twitter v2 public developer APIs.",
            relatedTopics: ["RESTful API", "Keyset Pagination", "Idempotency Keys"]
          }
        },
        {
          id: "sd-framework-8",
          question: "How do you choose between SQL and NoSQL databases systematically?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Choose SQL (PostgreSQL/MySQL) for relational joins, strict schemas, and multi-row ACID correctness. Choose NoSQL engines—Cassandra for high-volume append writes, DynamoDB/Redis for O(1) key lookups, MongoDB for evolving JSON documents, or Neo4j for deep graph paths.",
            mentalModel: "• **SQL**: Precision accounting ledger enforcing strict balance laws.\n• **NoSQL**: Elastic specialized containers engineered for extreme write scale, low-ms key lookup, or graph hops.",
            whatItIs: "**4-Step Database Decision Sequence:**\n\n1. **Does Data Need Multi-Row ACID Guarantees?** Financial balances, seat reservations, or strict relational integrity default to **PostgreSQL / MySQL**.\n2. **Is Write Throughput Exceeding Single-Primary Limits?** Append-heavy time-series, IoT metrics, or chat history scale horizontally on **Cassandra / ScyllaDB**.\n3. **Are Lookups Strictly Key-Value or Nested Document?**\n  - Sessions/carts -> **Redis / DynamoDB**\n  - Flexible CMS catalogs -> **MongoDB**.\n4. **Adopt Pragmatic Polyglot Combinations**: Pair SQL as primary ledger alongside Redis for sub-ms reads and Elasticsearch for full-text search.",
            whyItExists: "Picking the wrong storage paradigm creates painful bottlenecks later—like running unindexed text search in Postgres or joins in Cassandra.",
            comparisonTable: {
              "title": "Database Selection Decision Matrix",
              "headers": [
                "Database Type",
                "Key Access Pattern",
                "Consistency / SLA",
                "Best Real-World Examples"
              ],
              "rows": [
                [
                  "Relational (PostgreSQL / MySQL)",
                  "Complex JOINs, foreign keys, secondary indexes",
                  "Strict ACID & multi-row transactions",
                  "Banking ledgers, Orders, Ticket bookings, User billing"
                ],
                [
                  "Key-Value (Redis / DynamoDB)",
                  "O(1) primary key `GET` / `PUT` / counters",
                  "Sub-millisecond cache or single-digit ms SLA",
                  "Sessions, Rate limiters, Shopping carts, Leaderboards"
                ],
                [
                  "Wide-Column (Cassandra / ScyllaDB)",
                  "Heavy sequential appends & time-range scans",
                  "Tunable Quorum (`AP / PA-EL` high write scale)",
                  "IoT sensor metrics, Messaging history, Telemetry logs"
                ],
                [
                  "Document Store (MongoDB / Couchbase)",
                  "Nested JSON structures & variable attributes",
                  "Single-doc ACID; flexible dynamic schema",
                  "E-commerce product catalogs, CMS articles, User prefs"
                ],
                [
                  "Graph DB (Neo4j / AWS Neptune)",
                  "Multi-hop friend/network traversals",
                  "Low-ms edge-traversal pathfinding",
                  "Social friend recommendations, Fraud detection rings"
                ]
              ]
            },
            codeDemo: {
              "language": "text",
              "code": "Polyglot Persistence Decision Flow (E-Commerce Example):\n\nIncoming Request\n ├── Checkout & Ledger Transfer ──▶ PostgreSQL (Strict ACID + Row Locks)\n ├── Product Search (\"blue shoes\")▶ Elasticsearch (Inverted Index + BM25)\n ├── Active Session & Cart         ▶ Redis Cluster (< 1ms O(1) Hashes)\n ├── Order Event Analytics Stream  ▶ Apache Kafka ─▶ Cassandra / ClickHouse\n └── Fraud Network Investigation   ▶ Neo4j Graph Traversal",
              "explanation": "Modern large-scale platforms pair relational stores for transactional truth with purpose-built caches, search engines, and event logs."
            },
            tradeoffs: "• **Giving Up Joins in NoSQL**: Horizontal scale and AP uptime force application-side denormalization and eventual consistency reconciliation.",
            followUpQuestions: [
              {
                "question": "Can NewSQL databases (like CockroachDB, Spanner) replace both?",
                "answer": "NewSQL provides horizontal scaling + ACID transactions, but at higher compute costs, higher write latency due to distributed consensus (Raft/Paxos), and operational complexity."
              },
              {
                "question": "What is Postgres JSONB and when does it remove the need for MongoDB?",
                "answer": "PostgreSQL `JSONB` stores binary indexed JSON inside relational rows with GIN indexes—ideal when 80% of schema is relational (orders/users) and 20% has variable product attributes."
              }
            ],
            usedInProduction: "Uber uses MySQL + Schemaless (built on MySQL) for trips, and Cassandra for location telemetry.",
            relatedTopics: ["SQL vs NoSQL", "ACID vs BASE", "Polyglot Persistence"]
          }
        },
        {
          id: "sd-framework-9",
          question: "How do you detect and eliminate Single Points of Failure (SPOFs) in an architecture?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A Single Point of Failure (SPOF) is any un-replicated node, database, zone, or proxy whose crash halts the entire system. Eliminate SPOFs with N+1 redundancy at every layer, multi-Availability-Zone deployment, health-checked failover, and graceful degradation.",
            mentalModel: "Commercial airliners run twin engines, redundant hydraulics, and backup batteries so no single failure forces an emergency landing.",
            whatItIs: "**4-Step SPOF Elimination Checklist for Any Diagram:**\n\n1. **Audit Every Box Left-to-Right**: Ask of Load Balancers, App Pods, Redis, Kafka, and Primary DB: What breaks if this dies right now?\n2. **Eliminate Single Boxes via Multi-AZ Pairs**: Deploy Active/Active DNS + LBs, stateless app replicas across `>= 2` Availability Zones, and Sync/Async DB standby replicas.\n3. **Automate Safe Leader Promotion**: Use quorum health probes (`etcd`, Patroni, Redis Sentinel) with fencing to prevent manual pager delays or split-brain.\n4. **Isolate Downstream Failures**: Wrap non-critical dependencies (recommendations/ads) in timeouts and Circuit Breakers so partial failure never crashes checkout.",
            whyItExists: "Single nodes, racks, power buses, and cloud Availability Zones suffer brownouts and reboots continuously in production.",
            codeDemo: {
              language: "markdown",
              code: `SPOF Elimination Checklist:

1. DNS Tier:
   - Vulnerability: Single DNS provider goes down (e.g., Dyn DDoS attack).
   - Fix: Dual-DNS provider setup (e.g., Route53 + Cloudflare NS delegation).

2. Load Balancer Tier:
   - Vulnerability: Active LB crashes.
   - Fix: VRRP / Keepalived with redundant standby LB sharing a Floating Virtual IP (VIP).

3. Application Servers:
   - Vulnerability: App server crashes on OOM.
   - Fix: Stateless instances behind auto-scaling groups across 3 Availability Zones (AZs).

4. Database Tier:
   - Vulnerability: Primary DB disk fails.
   - Fix: Primary-Replica replication with automated failover via Raft/Patroni/Orchestrator.

5. Caching Tier:
   - Vulnerability: Redis node fails, slamming database (Cache Stampede).
   - Fix: Redis Cluster with Master-Replica pairs and Sentinel automated failover.`,
              explanation: "Always trace every box in your diagram and ask: What happens if this box dies right now?"
            },
            tradeoffs: "• **2x–3x Cost & Replication Complexity**: Redundancy doubles or triples baseline infrastructure spend and requires chaos drills to verify failover actually works.",
            followUpQuestions: [
              {
                "question": "What is Split-Brain syndrome during automated database failover?",
                "answer": "When network partition isolates the primary, the replica promotes itself to primary. If the old primary continues accepting writes, data divergence occurs. Solved using quorum leases (etcd/Consul) or STONITH."
              },
              {
                "question": "What is the difference between High Availability (Multi-AZ) and Disaster Recovery (Multi-Region)?",
                "answer": "Multi-AZ survives individual rack/power/datacenter outages in one metro with `< 30s` automatic failover. Multi-Region survives total regional cloud outages or fiber blackouts across continents."
              }
            ],
            usedInProduction: "Netflix Chaos Monkey randomly terminates AWS instances in production to prove no SPOFs exist.",
            relatedTopics: ["High Availability", "Failover Strategies", "Chaos Engineering"]
          }
        },
        {
          id: "sd-framework-10",
          question: "How do you handle the Hot Partition (Celebrity Problem) in distributed systems?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A Hot Partition (Celebrity Problem) happens when skewed Zipfian traffic floods a single database shard, Kafka partition, or Redis key. Mitigate it using key salting, in-memory local L1 caches, dedicated read replicas, and hybrid Push/Pull fan-out.",
            mentalModel: "Sending 100,000 concertgoers through Gate 1 breaks the turnstile — spreading them across Gates `1A–1T` (Key Salting) keeps crowds flowing smoothly.",
            whatItIs: "**4 Proven Techniques to Break Hot Partition Bottlenecks Step-by-Step:**\n\n1. **Salted Write Sharding**: Append a random integer suffix (`celebrity_101#0` .. `celebrity_101#19`) to fan intense writes across `20` shards, summing partial counts on read.\n2. **Local App-Node L1 Cache**: Cache celebrity objects (`10–30s` TTL) inside each API pod's RAM (Caffeine) so millions of reads never even hit Redis Cluster.\n3. **Hybrid Fan-Out (Twitter Pattern)**:\n  - Push posts for normal users (`Fan-out on Write`)\n  - Pull celebrity posts at read time (`Fan-out on Read`).\n4. **Split Kafka Hot Keys Safely**: Avoid keying metrics solely by `user_id` if VIP accounts hold 80% of traffic.",
            whyItExists: "Consistent hashing spreads distinct keys evenly, yet real human networks follow power laws where 0.01% of accounts trigger 50% of traffic.",
            comparisonTable: {
              "title": "Hot Partition (Celebrity Key) Mitigation Matrix",
              "headers": [
                "Technique",
                "Fixes Read Heat?",
                "Fixes Write Heat?",
                "Complexity / Cost"
              ],
              "rows": [
                [
                  "Salted Partition Keys (`key#0..19`)",
                  "Moderate (needs scatter read)",
                  "Yes (spreads writes 20x)",
                  "Medium (client scatter-gather reads)"
                ],
                [
                  "Local In-Memory L1 Cache (Caffeine)",
                  "Yes (shields Redis completely)",
                  "No",
                  "Low (short 5–15s TTL staleness)"
                ],
                [
                  "Hybrid Push/Pull Fan-out",
                  "Yes",
                  "Yes (skips 50M write spikes)",
                  "Medium (author tier lookup + feed merge)"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Salting Hot Keys for High-Throughput Distributed Counters
public class HotKeySalter {
    private static final int SALT_RANGE = 20; // 20 sub-keys

    // Writing: Distribute increments across 20 distinct Redis keys
    public void incrementHotCounter(String hotKey) {
        int randomSalt = ThreadLocalRandom.current().nextInt(SALT_RANGE);
        String saltedKey = hotKey + ":" + randomSalt;
        redisClient.incr(saltedKey); // Parallel writes to 20 different shards!
    }

    // Reading: Aggregate across all 20 sub-keys
    public long getHotCounterValue(String hotKey) {
        List<String> keys = new ArrayList<>();
        for (int i = 0; i < SALT_RANGE; i++) {
            keys.add(hotKey + ":" + i);
        }
        List<String> values = redisClient.mget(keys.toArray(new String[0]));
        return values.stream()
                     .filter(Objects::nonNull)
                     .mapToLong(Long::parseLong)
                     .sum();
    }
}`,
              explanation: "Salting divides 200,000 QPS hot writes across 20 nodes (10,000 QPS each), preventing any single node from burning out."
            },
            tradeoffs: "• **Faster Writes, Slower Aggregated Reads**: Salting eliminates hot write stalls cleanly, requiring scatter-gather reads over the `N` salted buckets.",
            followUpQuestions: [
              {
                "question": "How does Twitter handle celebrity fan-out specifically?",
                "answer": "Twitter uses a hybrid model: ordinary users push tweets into follower timelines (Fan-out on Write). Celebrities do NOT push; followers merge celebrity tweets on-demand when loading their feed (Fan-out on Read)."
              },
              {
                "question": "How do you handle Hot Partitions inside Apache Kafka specifically?",
                "answer": "Avoid partitioning solely by `user_id` if VIP accounts hold huge volume spikes; add a composite bounded key or random round-robin partitioning when strict ordering isn't required."
              }
            ],
            usedInProduction: "Twitter timeline generation, Instagram live video comments, and Amazon Prime Day flash deals.",
            relatedTopics: ["Consistent Hashing", "Fan-out on Write vs Read", "Distributed Counters"]
          }
        }
      ]
    },
    {
      id: "sd-interview-deep-dives",
      title: "Architecture Strategy & Trade-off Presentation",
      questions: [
        {
          id: "sd-framework-11",
          question: "How should you articulate architectural trade-offs to score top marks in Senior/Staff interviews?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Frame every design choice explicitly around priorities, drawbacks, and mitigations: We picked Option A over B to optimize X, accepting downside Y, which we mitigate via Z. Distributed architecture has no universal best answer—only deliberate trade-offs.",
            mentalModel: "An architect presents an engineering invoice: every improvement in speed, safety, or uptime carries an explicit bill in latency, complexity, or cloud cost.",
            whatItIs: "**3-Step Senior Communication Template:**\n\n1. **State Options Considered**: Briefly name the two viable paths (e.g., Cassandra vs sharded PostgreSQL; Push vs Pull).\n2. **Tie Choice Directly to NFRs**: Explain *why* A wins for this prompt's SLA (e.g., write throughput / ACID constraint / latency target).\n3. **Name the Downside & Mitigation**: Acknowledge what A sacrifices and how you patch it (e.g., async lag -> Read-Your-Own-Writes; Redis cache miss -> SingleFlight lock).",
            whyItExists: "Staff/Senior graders assess judgment under constraints—candidates repeating buzzwords like always use Kafka sound scripted.",
            codeDemo: {
              language: "markdown",
              code: `Trade-off Articulation Formula:

❌ Junior Answer:
"We will use Apache Kafka here because it's super fast and handles lots of messages."

✅ Senior / Staff Answer:
"For our payment event pipeline, we have two primary options:
1. RabbitMQ (AMQP broker with granular routing and broker-tracked acknowledgments).
2. Apache Kafka (Distributed append-only commit log with consumer-managed offsets).

Decision:
We choose Kafka because our non-functional requirement demands high write throughput
(50,000 msgs/sec) and event replayability for downstream fraud analytics and auditing.

Drawback Accepted:
Kafka does not offer per-message dead-letter routing or individual message ACKs out-of-the-box.

Mitigation:
We will handle poison-pill messages at the consumer level by publishing unprocessable events
to a separate retry-and-DLQ Kafka topic with an exponential backoff consumer."`,
              explanation: "This structured rationale shows deep operational empathy and architectural maturity."
            },
            tradeoffs: "**Focus Trade-Off Depth on Core Forks:**\n• Don't waste 5 minutes debating JSON vs YAML\n• Focus deep trade-off comparisons on DB, Partitioning, Caching, and Consistency.",
            followUpQuestions: [
              {
                "question": "What if the interviewer challenges your decision?",
                "answer": "Do not get defensive. Welcome the challenge: That is a valid point. If our write volume drops below 2,000 QPS and complex topic routing becomes the dominant requirement, RabbitMQ would significantly simplify operations."
              },
              {
                "question": "What is an Architecture Decision Record (ADR)?",
                "answer": "A short markdown doc capturing Context, Decision made, Alternatives rejected, and Accepted Trade-Offs—the exact structured thinking expected in senior design interviews."
              }
            ],
            usedInProduction: "Standard format for Architecture Decision Records (ADRs) at Spotify, Netflix, and Amazon.",
            relatedTopics: ["Architecture Decision Records", "Communication Skills", "Interview Rubrics"]
          }
        },
        {
          id: "sd-framework-12",
          question: "How do you choose between Push (Fan-out on Write) vs Pull (Fan-out on Read) models?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Push (Fan-out on Write) pre-writes posts into every follower's timeline for O(1) fast reads, at steep write cost for huge follower counts. Pull (Fan-out on Read) queries followed authors dynamically at load time, keeping writes O(1) while making read aggregation slower.",
            mentalModel: "• **Push**: Newspaper boy leaving editions on every subscriber porch before dawn (fast breakfast pickup, huge work per issue).\n• **Pull**: Readers walking to the central kiosk when hungry (zero morning delivery, busy kiosk line).",
            whatItIs: "**Industry-Standard Hybrid Fan-Out Architecture Step-by-Step:**\n\n1. **Classify Authors Dynamically**:\n  - Track follower count\n  - Treat `< 25k` followers as normal users and `>= 25k` (celebrities/brands) as VIPs.\n2. **Push Path (Normal Authors)**: Post service writes to DB, emits Kafka event, and async workers `LPUSH` post ID into active followers' Redis timeline lists.\n3. **No Push for Celebrities**: When a star with 50M followers posts, skip writing 50M Redis entries — save once in celebrity timeline.\n4. **Merge on Client Timeline Read**: Read precomputed Redis feed (`~5ms`) + pull latest celebrity posts followed by that user -> merge/sort top items by score/timestamp in memory.",
            whyItExists: "Pure Push explodes write IOPS and queues when celebrities tweet; pure Pull stalls feed renders if someone follows 3,000 creators.",
            comparisonTable: {
              title: "Push (Fan-out on Write) vs Pull (Fan-out on Read) Comparison",
              headers: ["Dimension", "Push (Fan-out on Write)", "Pull (Fan-out on Read)"],
              rows: [
                ["Write Latency", "High: O(N) writes where N = number of followers", "Ultra-Low: O(1) single write to author table"],
                ["Read Latency", "Ultra-Low: O(1) fetch from precomputed timeline cache", "High: O(M) multi-query fan-in where M = followees"],
                ["Storage Overhead", "Massive: post IDs duplicated across millions of user feeds", "Minimal: single copy of post stored in database"],
                ["Hot Key Sensitivity", "Vulnerable to celebrities / influencers (huge write spikes)", "Vulnerable to users following thousands of active creators"],
                ["Resource Bottleneck", "Write IOPS & asynchronous worker pool capacity", "Read query aggregation & database CPU / cache load"],
                ["Industry Recommendation", "Normal users (<25k followers) in hybrid architectures", "Celebrities (>25k followers) aggregated at read time"]
              ]
            },
            codeDemo: {
              "language": "text",
              "code": "Hybrid Push + Pull Timeline Pipeline (Twitter / Instagram Standard):\n\nWrite Path:\n ├── Normal Author (< 25k followers) ──▶ Save DB ──▶ Kafka Fan-Out Workers ──▶ LPUSH Follower Redis Feeds\n └── Celebrity Author (> 25k followers) ▶ Save DB + Author Cache ONLY (Zero follower fan-out!)\n\nRead Path (GET /v1/timeline):\n 1. Fetch precomputed Redis feed for User U           (~2ms O(1))\n 2. Query cached posts of VIP accounts U follows      (~5ms scatter)\n 3. Merge + Rank Top 50 posts in memory ──▶ Return Feed (< 30ms total)",
              "explanation": "Combining Push for everyday users with Pull for viral accounts protects Redis clusters while keeping user feed loads sub-50ms."
            },
            tradeoffs: "• **Added Feed Merger Logic + Inactive Eviction**: Skip pushing into Redis feeds of users offline `> 14 days` to conserve RAM, hydrating lazily upon return.",
            followUpQuestions: [
              {
                "question": "How do you handle inactive users in a Push model to save Redis RAM?",
                "answer": "Do not fan out to users who haven't logged in for 14+ days. When an inactive user logs back in, trigger a cold-start feed rebuild."
              },
              {
                "question": "How do you migrate an ordinary user who suddenly goes viral past 25k followers cleanly?",
                "answer": "Detect follower threshold crossings via social-graph counters, update the author tier flag in metadata cache, stop pushing new posts into Redis follower lists, and serve future reads via VIP Pull."
              }
            ],
            usedInProduction: "Twitter Home Timeline, Instagram Feed, LinkedIn Activity Stream.",
            relatedTopics: ["Fan-out on Write", "Fan-out on Read", "Timeline Generation"]
          }
        },
        {
          id: "sd-framework-13",
          question: "How do you design for Idempotency across distributed payment and ordering workflows?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Distributed idempotency guarantees repeated retries produce the exact same state change and response as the first call. Clients attach a unique `Idempotency-Key` UUID per action, which servers record atomically with status and replay the cached result on duplicates.",
            mentalModel: "Pressing an elevator button 10 times registers only one dispatch — nine frustrated retries return the same lit indicator without sending 10 empty elevator cars.",
            whatItIs: "**4-Step Distributed Workflow Idempotency Pattern:**\n\n1. **Client Creates Unique Key**:\n  - Generate a UUID per checkout/transfer session before first HTTP attempt\n  - Preserve across mobile timeouts.\n2. **Atomic Lock / DB Insert Claim**: Execute atomic SQL `INSERT ... ON CONFLICT DO NOTHING` or Redis `SET NX` marking key `IN_PROGRESS`.\n3. **Guard Against Payload Mutation**: Store request hash alongside key so reusing a key with different dollar amount throws `422 Unprocessable Entity`.\n4. **Cache Result Atomically**: Commit ledger mutation + update key state to `COMPLETED` + cached HTTP JSON so future retries reply immediately.",
            whyItExists: "Mobile drops and gateway timeouts frequently hide `HTTP 200 OK` responses — without idempotency, retries double-bill wallets and duplicate shipments.",
            flowDiagram: {
              "title": "Distributed API Idempotency Guard",
              "subtitle": "Preventing double-billing across client timeouts and network retries",
              "steps": [
                {
                  "step": 1,
                  "title": "Client Sends Idempotency-Key",
                  "desc": "Unique UUID attached in HTTP header for payment request"
                },
                {
                  "step": 2,
                  "title": "Atomic Claim in DB / Redis",
                  "desc": "Check key status atomically before executing business logic"
                }
              ],
              "branches": {
                "condition": "Idempotency State",
                "options": [
                  {
                    "label": "First Attempt (New Key)",
                    "badgeText": "Execute",
                    "color": "green",
                    "steps": [
                      {
                        "step": "3a",
                        "title": "Process Charge & Commit",
                        "desc": "Save response body with key status COMPLETED"
                      }
                    ]
                  },
                  {
                    "label": "Duplicate Retry (Completed)",
                    "badgeText": "Replay Cached",
                    "color": "blue",
                    "steps": [
                      {
                        "step": "3b",
                        "title": "Return Stored JSON",
                        "desc": "Skip gateway charge completely; return original HTTP 200"
                      }
                    ]
                  }
                ]
              },
              "terminalTitle": "SQL Unique Index Backstop",
              "terminalDesc": "Always enforce `UNIQUE(idempotency_key)` in SQL alongside Redis fast lookups."
            },
            codeDemo: {
              language: "java",
              code: `// Idempotency Filter / Interceptor Pattern in Spring Boot
@Component
public class IdempotencyHandler {
    @Autowired private StringRedisTemplate redis;
    @Autowired private PaymentService paymentService;

    public PaymentResponse handlePayment(String idempotencyKey, PaymentRequest req) {
        String lockKey = "idemp:" + idempotencyKey;
        // Step 1: Atomic SETNX with 120s TTL to acquire exclusive processing lock
        Boolean acquired = redis.opsForValue().setIfAbsent(lockKey, "IN_PROGRESS", Duration.ofSeconds(120));
        
        if (Boolean.FALSE.equals(acquired)) {
            // Step 2: Request already exists! Wait or return cached result
            String status = redis.opsForValue().get(lockKey);
            if ("IN_PROGRESS".equals(status)) {
                throw new ConcurrentRequestException("Transaction currently processing. Please wait.");
            }
            return deserializeCachedResponse(status); // Return original success response!
        }

        try {
            // Step 3: Execute core business logic
            PaymentResponse response = paymentService.executeCharge(req);
            // Step 4: Cache final result in Redis with 24h TTL
            redis.opsForValue().set(lockKey, serialize(response), Duration.ofHours(24));
            return response;
        } catch (Exception ex) {
            redis.delete(lockKey); // Release lock on fatal error so user can retry
            throw ex;
        }
    }
}`,
              explanation: "Redis SETNX provides the atomic check-and-set primitive needed to prevent race conditions during retry bursts."
            },
            tradeoffs: "• **Storage Retention vs Recovery**: Back Redis idempotency caches with SQL unique constraints (`UNIQUE(user_id, idempotency_key)`) and expire keys cleanly after `24h–7d`.",
            followUpQuestions: [
              {
                "question": "What if Redis crashes while storing idempotency keys?",
                "answer": "Back up idempotency with a unique constraint in the SQL database: `UNIQUE KEY uk_idempotency_key (idempotency_key)`."
              },
              {
                "question": "How should clients generate safe Idempotency Keys?",
                "answer": "Generate a fresh UUID v4/v7 strictly when the user clicks Pay/Submit (stored in client UI state until confirmed), NOT on automatic network retry loops—retries must reuse the original key!"
              }
            ],
            usedInProduction: "Stripe Charges API, PayPal Payment Gateway, Amazon Order Placement Service.",
            relatedTopics: ["Distributed Locks", "Network Retries", "Two-Phase Commit"]
          }
        },
        {
          id: "sd-framework-14",
          question: "How do you design a robust Disaster Recovery (DR) plan with RPO and RTO objectives?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "RPO (Recovery Point Objective) caps maximum acceptable data loss measured in time (such as 5 minutes of writes). RTO (Recovery Time Objective) caps maximum downtime before restoration—driving choices from cold S3 backups to warm standby or active-active multi-region.",
            mentalModel: "• **RPO**: How many hours of photos vanish since last midnight phone backup if your phone drops into water.\n• **RTO**: How many minutes or hours it takes to buy a replacement phone and finish restoring.",
            whatItIs: "**How to Match RPO / RTO Targets to DR Architecture Step-by-Step:**\n\n1. **Classify Service Tier**:\n  - Non-critical reporting (`RTO 24h`) uses cheap nightly backups\n  - Tier-1 banking (`RTO < 1m`, `RPO ~0`) requires multi-region replication.\n2. **Eliminate Single-Region Failure Risk**: Use **Warm Standby** (live scaled-down DB replica + ECS cluster) or **Multi-Region Active-Active**.\n3. **Automate DNS Failover**: Configure Route53 / Cloudflare GSLB health checks to drain traffic cleanly out of unhealthy regions.\n4. **Practice Regular GameDays**: Regularly sever network traffic to Region A in drills because untested DR scripts break on stale IAM/DNS rules.",
            whyItExists: "Major cloud regions (including `us-east-1`) experience multi-hour outages; financial and SaaS SLAs require pre-engineered continuity.",
            comparisonTable: {
              "title": "Disaster Recovery (DR) Tiers: RPO, RTO & Cost",
              "headers": [
                "DR Strategy",
                "RPO (Max Data Loss)",
                "RTO (Max Downtime)",
                "Cost",
                "Operational Complexity"
              ],
              "rows": [
                [
                  "1. Backup & Restore",
                  "Hours – 24h",
                  "Hours – Days",
                  "$",
                  "Low (Automated S3 snapshots restored on disaster)"
                ],
                [
                  "2. Pilot Light",
                  "Minutes",
                  "< 1 Hour",
                  "$$",
                  "Medium (Core DB replicating; compute spins up on failover)"
                ],
                [
                  "3. Warm Standby",
                  "Seconds – Minutes",
                  "< 5 Minutes",
                  "$$$",
                  "High (Scaled-down cluster already live in Region B)"
                ],
                [
                  "4. Multi-Region Active-Active",
                  "Near 0 seconds",
                  "Near 0 ms",
                  "$$$$$",
                  "Very High (Global traffic + conflict handling via CRDT/Pinning)"
                ]
              ]
            },
            codeDemo: {
              "language": "text",
              "code": "Multi-Region Active-Active Architecture Stack:\n\n1. Global Server Load Balancing (GSLB)\n   └── Route53 Latency-Based DNS / Anycast BGP routes EU users -> eu-central, US -> us-east\n2. Automated Region Health Probes\n   └── Health check fails 3x consecutive probes -> drain DNS weights away from degraded region (< 30s)\n3. Cross-Region Data Sync\n   └── Aurora Global Database / DynamoDB Global Tables + Kafka MirrorMaker 2\n4. Conflict Prevention Strategy\n   └── Pin user writes by Home Region OR use CRDTs / HLC Last-Write-Wins",
              "explanation": "Active-Active achieves near-zero failover downtime by serving live production traffic concurrently across independent cloud regions."
            },
            tradeoffs: "• **Exponential Cost & WAN Latency Curve**: Dropping RPO/RTO near zero multiplies cloud spend by `2x–4x` and incurs speed-of-light replication delays (`~70ms` cross-continent).",
            followUpQuestions: [
              {
                "question": "How do you test a Disaster Recovery plan safely?",
                "answer": "Run regular GameDay simulations: intentionally sever network traffic to Region A and verify that Region B seamlessly absorbs all load without data corruption."
              },
              {
                "question": "How do you avoid DNS caching delays during Multi-Region Disaster Recovery failover?",
                "answer": "Set low DNS TTL (`30–60s`) on Route53 health-checked endpoints and prefer BGP Anycast Edge IPs (Cloudflare/Global Accelerator) which evacuate regions in under 5–10 seconds."
              }
            ],
            usedInProduction: "Netflix active-active multi-region failover, AWS S3 cross-region replication, Google Spanner multi-continent instances.",
            relatedTopics: ["High Availability", "Multi-Region Replication", "Route53 DNS Failover"]
          }
        },
        {
          id: "sd-framework-15",
          question: "How do you design a Content Delivery Network (CDN) caching and invalidation strategy?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "CDNs accelerate global delivery by caching images, video chunks, JS bundles, and public APIs at edge servers near users. Combine immutable content-hashed asset URLs with Cache-Control headers, Stale-While-Revalidate, and selective CDN purge APIs.",
            mentalModel: "Stocking neighborhood retail stores worldwide instead of forcing every shopper globally to fly to one New York warehouse.",
            whatItIs: "**4 CDN Caching & Invalidation Rules Step-by-Step:**\n\n1. **Separate Immutable Assets (`Cache-Forever`)**: Version filenames with build hashes (`app.9f2a1.js`) and set `Cache-Control: public, max-age=31536000, immutable`.\n2. **Use `s-maxage` + `stale-while-revalidate` for Dynamic APIs**: Edge serves stale payload in `< 10ms` while quietly refreshing origin in background.\n3. **Shield Origin Against Stampedes**: Turn on Origin Shield + Request Collapsing so 100 edge PoPs collapsing onto expired keys send 1 origin request.\n4. **Never Cache Authenticated Cookies/PII**: Strip auth headers carefully on public routes or risk leaking one user's response across shared edge nodes.",
            whyItExists: "Origin servers buckle under uncompressed media bursts, while cross-ocean fiber round-trips add `150–250ms` baseline latency.",
            codeDemo: {
              language: "http",
              code: `// HTTP Response Headers for High-Performance Edge Caching

// 1. Static Immutable Assets (Bundles, Images with Hash):
Cache-Control: public, max-age=31536000, immutable
// Edge & Browser will cache for 1 full year without ever hitting origin!

// 2. Dynamic Semi-Static Content (e.g. User Public Profile):
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=86400
// s-maxage=300: CDN edge caches for 5 minutes
// max-age=60: Browser caches for 1 minute
// stale-while-revalidate: Serve stale copy immediately while asynchronously fetching fresh data!

// 3. Sensitive User Data (Banking, Cart):
Cache-Control: private, no-cache, no-store, must-revalidate`,
              explanation: "`stale-while-revalidate` eliminates edge cache misses by serving stale content instantly while a background fetch updates the edge cache."
            },
            tradeoffs: "• **Global Purge Lag**: Triggering emergency purge APIs takes `5–60 seconds` worldwide — content-hashed URLs give instant zero-purge rollouts.",
            followUpQuestions: [
              {
                "question": "What is CDN Dynamic Site Acceleration (DSA)?",
                "answer": "DSA keeps persistent pre-warmed TCP/TLS connections open between CDN edge nodes and origin servers, using optimized BGP routing to bypass public internet congestion."
              },
              {
                "question": "What is Origin Shield in CDN architectures?",
                "answer": "An extra intermediate caching tier sitting between 200+ edge PoPs and your origin server—collapsing 200 simultaneous regional edge cache misses into a single origin request."
              }
            ],
            usedInProduction: "Cloudflare Workers, Fastly Varnish, AWS CloudFront, Akamai Edge.",
            relatedTopics: ["Edge Computing", "HTTP Caching Headers", "Anycast Routing"]
          }
        },
        {
          id: "sd-framework-16",
          question: "How do you design a high-throughput Distributed Counter (e.g., YouTube views, TikTok likes)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Updating a single SQL counter row locks all concurrent writers behind one row lock, stalling around ~1,000 QPS. Scale viral likes and video views to 100k+ QPS using Sharded Counters split across N sub-rows, Redis batch increments, or Kafka micro-batch aggregation.",
            mentalModel: "Instead of 10,000 people queueing single-file to drop coins into one piggy bank, set out 20 piggy banks (`shards 0..19`) and sum all 20 jars periodically.",
            whatItIs: "**How Sharded & Buffered Counters Scale Write Throughput Step-by-Step:**\n\n1. **Split Hot Counter into `K` Shards**: Create keys `video:88:views#0` through `video:88:views#19` instead of one contended row.\n2. **Distribute Random Increments**: Writers increment `shard = rand(0, 19)` in Redis (`INCR`), dividing lock contention by 20x.\n3. **Coalesce Writes via Kafka / Batch Timer**: Flush aggregated increments (`INCRBY delta`) to Cassandra / Postgres every `5–30` seconds rather than per-click.\n4. **Cache Read Sums**: Pre-aggregate shard totals periodically (`SUM`) into a cached read view (`< 1ms` fetch).",
            whyItExists: "Viral livestreams and breaking tweets hit 100,000+ likes/views per second—exceeding any single primary row lock limit.",
            comparisonTable: {
              "title": "Distributed Counter Scaling Approaches",
              "headers": [
                "Approach",
                "Max Throughput",
                "Accuracy",
                "When to Use"
              ],
              "rows": [
                [
                  "Single SQL Row Increment",
                  "~500–1,000 QPS",
                  "Strict ACID",
                  "Low-traffic counters or strict wallet balances"
                ],
                [
                  "Redis Buffered Async Flush",
                  "50,000–100,000 QPS per key",
                  "Eventual (1–5s flush risk)",
                  "Standard likes / reactions / page counters"
                ],
                [
                  "Sharded Counters (`N` buckets)",
                  "Millions QPS (`N x 50k`)",
                  "Strong or Eventual",
                  "Viral YouTube views, live streams, Prime Day clicks"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Micro-Batching Distributed Counter with Redis & Scheduled DB Flush
@Service
public class DistributedViewCounter {
    @Autowired private StringRedisTemplate redis;
    @Autowired private VideoRepository videoRepo;

    // Fast Path: Sub-millisecond write to Redis In-Memory Hash
    public void recordView(String videoId) {
        redis.opsForHash().increment("video_views_buffer", videoId, 1);
    }

    // Background Worker: Flushes accumulated counts to DB every 5 seconds
    @Scheduled(fixedRate = 5000)
    public void flushViewsToDatabase() {
        Map<Object, Object> buffer = redis.opsForHash().entries("video_views_buffer");
        if (buffer.isEmpty()) return;

        // Atomically reset buffer so new increments go to fresh batch
        redis.delete("video_views_buffer");

        // Single batch update to PostgreSQL / Cassandra
        List<VideoViewUpdate> updates = buffer.entrySet().stream()
            .map(e -> new VideoViewUpdate((String) e.getKey(), Long.parseLong((String) e.getValue())))
            .collect(Collectors.toList());

        videoRepo.batchIncrementViews(updates);
    }
}`,
              explanation: "Batching 5,000 writes into 1 bulk database query reduces database I/O by 99.9%."
            },
            tradeoffs: "• **Brief Eventual Lag & RAM Window**: Coalescing buffers risk losing `1–5s` of buffered views if Redis dies without AOF, acceptable for likes/views (use ACID ledger instead for bank balances).",
            followUpQuestions: [
              {
                "question": "How does YouTube prevent view count fraud?",
                "answer": "Initial view counts are incremented quickly; past ~300 views, counts enter a verification pipeline where IP anomalies, watch duration, and bot signatures are audited before updating public counters."
              },
              {
                "question": "How do you prevent read queries from slowing down when aggregating 100 counter shards?",
                "answer": "Store `10–20` shards per hot entity rather than `1,000`, and cache the periodic `SUM()` total in Redis for `1–5` seconds (`~100%` of viewers hit cached aggregate)."
              }
            ],
            usedInProduction: "YouTube video view counter, Twitter like counter, Reddit upvote system.",
            relatedTopics: ["Redis INCRBY", "Write Buffering", "Eventual Consistency"]
          }
        },
        {
          id: "sd-framework-17",
          question: "How do you design a secure Role-Based Access Control (RBAC) and Permission System?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Implement Role-Based Access Control (RBAC) with four normalized entities: Users, Roles, Permissions, and mapping joins. At scale, cache resolved permissions in short-lived signed JWT claims or evaluate policies locally at edge gateways via Open Policy Agent (OPA) or ReBAC graphs like Google Zanzibar.",
            mentalModel: "Think of airport security badges:\n• A **Pilot** badge (Role) bundles cockpit + tarmac Permissions.\n• A **Passenger** badge bundles only terminal + gate access.",
            whatItIs: "**How Distributed Authorization Scales Beyond Monolith DB Joins Step-by-Step:**\n\n1. **Normalize Core Model**: Decouple `Users -> User_Roles -> Roles -> Role_Permissions -> Permissions` so permission edits update thousands of users instantly.\n2. **Avoid Cross-Service DB Auth Calls**: Include role/scope claims inside short-lived (`5–15m`) stateless JWTs verified via public JWKS keys at the API Gateway.\n3. **Handle Fine-Grained Document Ownership (ReBAC / Zanzibar)**: When rules depend on per-file sharing (`Alice is Editor of Doc_99`), store relationship tuples `(doc:99#editor@alice)` in a fast graph engine (SpiceDB / Zanzibar).\n4. **Cache & Invalidate on Role Revocation**: Push Redis permission revocation events on admin demotions so compromised tokens invalidate immediately.",
            whyItExists: "Scattered `if (user.isAdmin())` checks cause IDOR bugs, broken multi-tenant isolation, and impossible SOC2/compliance audits.",
            comparisonTable: {
              "title": "Authorization Paradigms: RBAC vs ABAC vs ReBAC",
              "headers": [
                "Model",
                "Policy Basis",
                "Strengths",
                "Industry Example"
              ],
              "rows": [
                [
                  "RBAC (Role-Based)",
                  "Static user roles -> permissions",
                  "Simple auditing & JWT claims",
                  "SaaS Admin / Viewer / Editor teams"
                ],
                [
                  "ABAC (Attribute-Based)",
                  "Runtime rules (`env`, IP, time, tag)",
                  "Rich contextual security (`OPA`)",
                  "Healthcare / Banking geo/time access rules"
                ],
                [
                  "ReBAC (Graph / Zanzibar)",
                  "Object-user graph relationships",
                  "Fast nested folder/doc sharing at scale",
                  "Google Drive, GitHub, Figma permissions"
                ]
              ]
            },
            codeDemo: {
              language: "sql",
              code: `-- Relational Schema for Enterprise RBAC
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    organization_id UUID NOT NULL
);

CREATE TABLE roles (
    id VARCHAR(50) PRIMARY KEY, -- 'ORG_ADMIN', 'EDITOR', 'VIEWER'
    description TEXT
);

CREATE TABLE permissions (
    id VARCHAR(100) PRIMARY KEY -- 'documents:create', 'documents:delete', 'billing:view'
);

CREATE TABLE role_permissions (
    role_id VARCHAR(50) REFERENCES roles(id),
    permission_id VARCHAR(100) REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id),
    role_id VARCHAR(50) REFERENCES roles(id),
    PRIMARY KEY (user_id, role_id)
);`,
              explanation: "De-coupling users from permissions through roles allows adding or removing capabilities across thousands of users instantly."
            },
            tradeoffs: "**RBAC Role Explosion:**\n• Modeling every document/tenant quirk creates thousands of micro-roles\n• Switch to **ABAC / ReBAC** when permissions depend dynamically on resource attributes or hierarchy.",
            followUpQuestions: [
              {
                "question": "What is Google Zanzibar?",
                "answer": "Google's global authorization system powering Drive, YouTube, and Cloud. It models relationships as a directed graph of tuples `(object#relation@user)` and resolves permissions via graph traversal."
              },
              {
                "question": "When should you upgrade from RBAC to ABAC or Google Zanzibar ReBAC?",
                "answer": "Upgrade when rules depend on resource relationships (`Alice is Editor of Doc_42` inherited via `Folder_7`) or dynamic runtime attributes (`time < 5PM && country == US`) where static roles explode."
              }
            ],
            usedInProduction: "AWS IAM, GitHub organization permissions, Auth0, Okta, and Google Cloud IAM.",
            relatedTopics: ["RBAC vs ABAC", "JWT Token Claims", "Google Zanzibar"]
          }
        },
        {
          id: "sd-framework-18",
          question: "How do you design a distributed Task Scheduler (like Quartz / Celery / Cron)?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A distributed task scheduler persists job schedules in durable storage, partitions or polls upcoming due tasks using Redis Sorted Sets (`score = runAtTimestamp`) or Timing Wheels, claims execution uniquely via leases/locks, and dispatches work reliably to stateless worker pools.",
            mentalModel: "Like airport air traffic dispatch:\n• Every scheduled departure sits ordered by departure minute on the control board\n• As time strikes, the tower locks one gate/runway exclusively and dispatches ground crew.",
            whatItIs: "**5-Step Architecture of a Fault-Tolerant Distributed Scheduler:**\n\n1. **Durable Job Definition Store**: Persist cron rules, retry policy, and `next_run_at` index in PostgreSQL / DynamoDB.\n2. **Shard Time-Ordered Poll Queues**: Partition upcoming `next 60s` jobs into Redis Sorted Sets (`ZADD`, `ZRANGEBYSCORE now`) or O(1) **Hierarchical Timing Wheels**.\n3. **Atomic Lease Claim**: Coordinator pops due job atomically (`ZREM` / DB optimistic version `UPDATE ... WHERE version = v`) so duplicate pollers never double-fire.\n4. **Publish & Execute on Worker Pool**:\n  - Push task onto Kafka/SQS\n  - Horizontally scaled workers execute with idempotency tokens.\n5. **Heartbeat & Zombie Recovery**: If a worker crashes mid-job past its lease TTL, a reaper resets state and reschedules with backoff.",
            whyItExists: "Single-host `crontab` dies completely when an instance reboots and provides no retries, concurrency guards, or cluster scaling.",
            codeDemo: {
              language: "java",
              code: `// Distributed Task Poller using Redis Sorted Set (ZSET)
public class RedisTaskScheduler {
    @Autowired private StringRedisTemplate redis;
    private static final String TASK_ZSET_KEY = "delayed_tasks";

    // Schedule task to run at epoch timestamp
    public void scheduleTask(String taskId, long executionTimeMillis) {
        redis.opsForZSet().add(TASK_ZSET_KEY, taskId, (double) executionTimeMillis);
    }

    // Poller loop running across worker nodes
    public void pollAndDispatchReadyTasks() {
        long now = System.currentTimeMillis();
        // Step 1: Fetch tasks where score (executionTime) <= current time
        Set<String> readyTasks = redis.opsForZSet().rangeByScore(TASK_ZSET_KEY, 0, now, 0, 50);

        for (String taskId : readyTasks) {
            // Step 2: Atomically remove from ZSET to claim task (prevents race condition across nodes)
            Long removed = redis.opsForZSet().remove(TASK_ZSET_KEY, taskId);
            if (removed != null && removed > 0) {
                // Successfully claimed! Dispatch to worker queue
                kafkaTemplate.send("task-execution-topic", taskId);
            }
        }
    }
}`,
              explanation: "Using `ZREVRANGEBYSCORE` with atomic `ZREM` ensures multiple poller nodes do not pick up the same scheduled task."
            },
            tradeoffs: "• **DB Polling Bottleneck**: Naive `SELECT * WHERE run_at <= NOW()` every 100ms crushes SQL under 1M+ jobs — shard poll buckets by time/hash or adopt Temporal / Timing Wheels.",
            followUpQuestions: [
              {
                "question": "What is a Hierarchical Timing Wheel?",
                "answer": "A circular buffer of timer buckets representing seconds, minutes, and hours (like a clock). Inserting and canceling tasks takes O(1) time without scanning sorted lists."
              },
              {
                "question": "How do Workflow Orchestrators (Temporal / Uber Cadence) improve plain task schedulers?",
                "answer": "Instead of chaining brittle cron triggers manually across failures, Temporal persists durable execution state and automatically resumes multi-step sagas with timers, retries, and signals."
              }
            ],
            usedInProduction: "Uber Cherami / Cadence (now Temporal), Airbnb Chronos, Celery Beat, Quartz Scheduler.",
            relatedTopics: ["Redis Sorted Sets", "Timing Wheels", "Distributed Locks"]
          }
        },
        {
          id: "sd-framework-19",
          question: "How do you design a Distributed Webhook Delivery Engine with retry backoff?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A reliable webhook delivery engine decouples event generation via Kafka/queues, signs HTTP POST bodies with HMAC-SHA256 secrets, enforces strict timeouts against slow customer servers, and retries failed deliveries across Exponential Backoff + Full Jitter topics ending in a Dead Letter Queue.",
            mentalModel: "Think of certified parcel couriers:\n• Dispatch attempts drop-off\n• If nobody answers, courier leaves a note, waits 1h -> 4h -> 12h with randomized arrival times, and pauses delivery if the building stays closed all week.",
            whatItIs: "**5-Step Webhook Delivery Pipeline:**\n\n1. **Durable Ingest Queue**: Core checkout writes transaction -> emits webhook event to Kafka so customer downtime never blocks core APIs.\n2. **Sign Payload (`HMAC-SHA256` + Timestamp)**: Compute `HMAC(secret, timestamp + '.' + rawBody)` in headers (`X-Signature`) so receivers prevent spoofing and replay attacks.\n3. **Isolated Dispatcher with Tight Timeouts**: Enforce strict `2s` connect + `5s` read timeouts and block internal SSRF private IPs (`169.254.169.254`, `10.0.0.0/8`).\n4. **Exponential Backoff + Full Jitter**: Retry `5xx`/timeouts on escalating delayed topics (`1m -> 5m -> 30m -> 2h -> 12h + jitter`) per tenant.\n5. **Tenant Circuit Breaker & Auto-Disable**:\n  - Isolate slow customers per partition/queue so one broken tenant never starves healthy customers\n  - Pause & email admins after 3 days of 100% failure.",
            whyItExists: "Customer webhook servers regularly go offline, stall for 30s, or misroute traffic — synchronous webhooks inside checkout APIs would take down your entire platform.",
            flowDiagram: {
              "title": "Resilient Webhook Delivery & Security Pipeline",
              "subtitle": "Isolating unreliable third-party endpoints from core services",
              "steps": [
                {
                  "step": 1,
                  "title": "Core Event -> Kafka Topic",
                  "desc": "Decouples payment/order commit from outbound HTTP calls"
                },
                {
                  "step": 2,
                  "title": "Sign HMAC-SHA256 & SSRF Check",
                  "desc": "Attach timestamp signature; verify URL is not internal IP"
                },
                {
                  "step": 3,
                  "title": "Outbound POST (5s Timeout)",
                  "desc": "Worker delivers JSON event to customer endpoint"
                }
              ],
              "branches": {
                "condition": "Customer Endpoint Response",
                "options": [
                  {
                    "label": "HTTP 2xx Fast",
                    "badgeText": "Delivered",
                    "color": "green",
                    "steps": [
                      {
                        "step": "4a",
                        "title": "Mark Delivered",
                        "desc": "Record latency metrics & log success"
                      }
                    ]
                  },
                  {
                    "label": "Timeout / HTTP 5xx",
                    "badgeText": "Backoff + Jitter",
                    "color": "amber",
                    "steps": [
                      {
                        "step": "4b",
                        "title": "Delay Retry Queue",
                        "desc": "1m -> 5m -> 30m -> 6h with per-tenant isolation"
                      }
                    ]
                  },
                  {
                    "label": "Exhausted (e.g. 72h Fail)",
                    "badgeText": "DLQ + Trip",
                    "color": "red",
                    "steps": [
                      {
                        "step": "4c",
                        "title": "Move to DLQ & Notify Tenant",
                        "desc": "Disable broken webhook URL; preserve events for manual replay"
                      }
                    ]
                  }
                ]
              },
              "terminalTitle": "SSRF Security Essential",
              "terminalDesc": "Always resolve DNS and reject loopback/private VPC CIDR IPs right before opening outbound socket."
            },
            codeDemo: {
              language: "java",
              code: `// HMAC-SHA256 Signature Header for Webhook Security
public class WebhookSigner {
    public static String computeSignature(String payload, String secret) throws Exception {
        Mac sha256Hmac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        sha256Hmac.init(secretKey);
        byte[] hash = sha256Hmac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        return Hex.encodeHexString(hash);
    }
}
// Dispatched HTTP Request:
// POST https://customer.com/webhooks
// X-Webhook-Signature: t=1730000000,v1=5d41402abc4b2a76b9719d911017c592
// X-Webhook-Id: evt_123456789`,
              explanation: "Including a timestamp `t` and HMAC prevents replay attacks by malicious interceptors."
            },
            tradeoffs: "• **Strict Ordering vs Head-of-Line Blocking**: Pausing customer B's retry queue guarantees FIFO delivery but delays newer webhooks during temporary outages.",
            followUpQuestions: [
              {
                "question": "What is Exponential Backoff with Full Jitter?",
                "answer": "Instead of retrying at exact intervals (2s, 4s, 8s) which causes thundering herd synchronization, multiply by random jitter: `sleep = random(0, min(max_backoff, base * 2^attempt))`."
              },
              {
                "question": "What is SSRF vulnerability in custom user Webhooks and how do you block it?",
                "answer": "Attackers register `http://169.254.169.254/latest/meta-data/` hoping your worker fetches internal AWS secrets. Resolve DNS cleanly right before connect, block private/link-local CIDRs, and route through an isolated egress proxy."
              }
            ],
            usedInProduction: "Stripe Webhooks, GitHub Webhook Delivery, Shopify Notifications, Twilio Event Streams.",
            relatedTopics: ["HMAC Verification", "Exponential Backoff", "Dead Letter Queue"]
          }
        },
        {
          id: "sd-framework-20",
          question: "How do you achieve Zero-Downtime Database Migrations in production?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Execute zero-downtime live schema changes using the 4-phase Expand and Contract pattern: expand schema additively (never drop/rename live columns), dual-write to both fields, batch-backfill old rows safely, then switch reads before contracting old columns.",
            mentalModel: "Swapping an airplane engine mid-flight:\n• Bolt Engine 2 beside Engine 1 (**Expand**), run both together (**Dual-Write**), shift full thrust (**Switch Reads**), then safely detach Engine 1 (**Contract**).",
            whatItIs: "**4-Phase Expand & Contract Migration Sequence:**\n\n1. **Phase 1 — Expand (`Additive Non-Blocking DDL`)**: Add `new_mobile VARCHAR NULL` cleanly (avoiding table-wide `ACCESS EXCLUSIVE` write locks).\n2. **Phase 2 — Dual-Write Deploy**: Deploy app writing BOTH old `phone` and `new_mobile` simultaneously on every insert/update.\n3. **Phase 3 — Chunked Background Backfill**: Run throttled batch jobs (`UPDATE ... LIMIT 1000`, sleeping `50ms`) to migrate historical nulls without replication lag spikes or InnoDB lock stalls *(or use GitHub `gh-ost` binlog shadow-copy swaps)*.\n4. **Phase 4 — Switch Reads & Contract**: Flip app reads to `new_mobile`, verify zero nulls/errors, stop dual-writing, and finally drop legacy `phone`.",
            whyItExists: "Naive `ALTER TABLE RENAME COLUMN` or table-rewrite locks stall every live read/write query for minutes across multi-hundred-GB production tables.",
            flowDiagram: {
              "title": "Zero-Downtime Expand & Contract Database Migration",
              "subtitle": "Modifying 100GB+ live production schemas without table lock outages",
              "steps": [
                {
                  "step": 1,
                  "title": "1. Expand Schema",
                  "desc": "Add nullable column / shadow table cleanly (zero lock)"
                },
                {
                  "step": 2,
                  "title": "2. Dual-Write App Deploy",
                  "desc": "All new traffic writes BOTH old & new fields"
                },
                {
                  "step": 3,
                  "title": "3. Throttled Batch Backfill",
                  "desc": "Copy old rows in tiny chunks avoiding replication lag"
                },
                {
                  "step": 4,
                  "title": "4. Switch Reads -> Contract",
                  "desc": "Serve strictly from new column, stop dual-write & drop legacy field"
                }
              ],
              "terminalTitle": "Rolling Deploy Safety",
              "terminalDesc": "Old and new app containers run side-by-side cleanly between Phases 2 and 4."
            },
            codeDemo: {
              language: "markdown",
              code: `4-Step Expand and Contract Roadmap:

Phase 1: Expand (Deploy v1.1)
  * SQL: ADD COLUMN mobile_number VARCHAR(20) DEFAULT NULL;
  * Old code v1.0 continues running without errors.

Phase 2: Dual-Write (Deploy v1.2)
  * App writes new user phone numbers to BOTH phone AND mobile_number.
  * App continues reading from old 'phone' column.

Phase 3: Backfill Historical Data (Background Job)
  * Run batch updater:
    UPDATE users SET mobile_number = phone 
    WHERE mobile_number IS NULL AND id BETWEEN 1 AND 10000;
  * Sleep 50ms between batches to avoid saturating replication lag and disk I/O.

Phase 4: Contract (Deploy v1.3 & Cleanup)
  * Switch application reads from 'phone' to 'mobile_number'.
  * Stop writing to old 'phone' column.
  * Drop old column after 1 week: ALTER TABLE users DROP COLUMN phone;`,
              explanation: "At no point during this 4-step sequence is the database table locked or the application unavailable."
            },
            tradeoffs: "• **Multi-Deploy Discipline**: Requires 2–3 incremental releases across days and rollback-compatible readers (N and N-1 containers coexist cleanly during K8s rolling deploys).",
            followUpQuestions: [
              {
                "question": "How do tools like GitHub's gh-ost or pt-online-schema-change work?",
                "answer": "They create an empty shadow copy of the table, apply the schema alter, continuously copy binlog delta events from the original table to the shadow table, and perform an atomic cut-over swap."
              },
              {
                "question": "What is a Lock Timeout guard during production DDL execution?",
                "answer": "Even non-blocking `ALTER` statements queue behind long active queries and block everyone behind them (`lock_timeout` cascade). Always wrap migrations in `SET lock_timeout = '2s'` and retry safely if contended."
              }
            ],
            usedInProduction: "GitHub gh-ost, Shopify database platform team, Stripe migrations.",
            relatedTopics: ["Expand and Contract", "Schema Migrations", "Table Locking"]
          }
        },
        {
          id: "sd-framework-21",
          question: "How do you design a Real-Time Collaborative Editing system (like Google Docs)?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Real-time collaborative editors prevent concurrent keystrokes from scrambling documents using Operational Transformation (OT), where a central server transforms overlapping index offsets, or CRDTs, which attach globally ordered character IDs so peers merge offline or concurrently with zero central server coordination.",
            mentalModel: "• **OT**: Court stenographer adjusting everyone's insertion offsets sequentially so everyone matches.\n• **CRDT**: Numbered puzzle tiles that interlock identically no matter who snaps pieces together offline first.",
            whatItIs: "**How Real-Time Collaborative Sync Executes Step-by-Step:**\n\n1. **Optimistic Local Edit (`0ms` UI lag)**: Keystrokes apply immediately to the user's local document tree while shipping tiny delta operations over WebSockets.\n2. **OT Sequence Path (Google Docs)**: Central doc coordinator receives conflicting `Insert(pos 5, 'X')` and `Delete(pos 4)` -> rewrites positions against acknowledged server revision numbers and broadcasts transformed deltas.\n3. **CRDT Sequence Path (Figma / Yjs)**:\n  - Each character gets an immutable fractional ID (`pos_a < new_id < pos_b`, e.g. YATA/Logoot)\n  - Replicas merge operations in any order via commutative rules.\n4. **Snapshot & Compaction**: Periodically flush delta ops into compact document snapshots so opening 5-year-old docs avoids replaying 1 million keystrokes.",
            whyItExists: "Without deterministic causal position convergence, two users editing different lines simultaneously corrupt cursor indices and lose edits.",
            comparisonTable: {
              "title": "Operational Transformation (OT) vs CRDTs in Collaboration",
              "headers": [
                "Dimension",
                "Operational Transformation (OT)",
                "CRDTs (Yjs / Automerge)"
              ],
              "rows": [
                [
                  "Authority Model",
                  "Requires central coordinator server per doc",
                  "Decentralized / peer-to-peer capable"
                ],
                [
                  "Offline Reconnection",
                  "Hard if long-diverged edit queues conflict",
                  "Native offline-first merge guaranteed"
                ],
                [
                  "Memory Overhead",
                  "Compact raw text + op log snapshots",
                  "Higher (unique character IDs + deleted tombstones)"
                ],
                [
                  "Implementation Bug Risk",
                  "Subtle transform corner cases hard to verify",
                  "Mathematically guaranteed convergence via merge laws"
                ],
                [
                  "Production Users",
                  "Google Docs",
                  "Figma (property CRDTs), Apple Notes, Notion/Linear sync"
                ]
              ]
            },
            codeDemo: {
              language: "text",
              code: `Operational Transformation (OT) vs CRDT:

1. Operational Transformation (Google Docs):
   - User A types 'X' at pos 3 -> Op A: Insert(3, 'X')
   - User B deletes char at pos 1 -> Op B: Delete(1)
   - Both send ops to Central Server.
   - Server transforms Op A against Op B:
     Since Op B deleted a char before pos 3, Op A's target shifted left!
     Transformed Op A' = Insert(2, 'X').
   - Server broadcasts transformed ops to all clients.

2. CRDT (Conflict-Free Replicated Data Types - Figma / Apple Notes):
   - Every character is given an immutable, globally unique fractional ID:
     Letter 'C' at ID [0.1, User1], Letter 'A' at ID [0.2, User2], Letter 'T' at ID [0.3, User1]
   - Inserting between 'C' and 'A' creates ID [0.15, User3].
   - Characters are sorted deterministically by fractional index.
   - Merging requires no central server lock; commutativity ensures identical state.`,
              explanation: "CRDTs support offline editing and peer-to-peer WebRTC synchronization without requiring an active server connection."
            },
            tradeoffs: "• **OT:** OT saves RAM (`minimal per-character metadata`) but demands central revision sequencing\n• **CRDT Memory:** CRDT handles seamless offline P2P sync cleanly at the cost of tombstone memory overhead.",
            followUpQuestions: [
              {
                "question": "What is a Tombstone in CRDT text editing?",
                "answer": "When a user deletes a character, the system doesn't erase it from memory; it marks it as a tombstone (invisible) to maintain valid positional coordinates for other concurrent edits."
              },
              {
                "question": "How do collaborative editors track 50 live user cursors without blowing up DB writes?",
                "answer": "Cursor coordinates and User is typing presence never hit PostgreSQL or CRDT history logs—they broadcast purely as ephemeral WebSocket frames via Redis Pub/Sub."
              }
            ],
            usedInProduction: "Google Docs (OT), Figma (Custom CRDT), Apple Notes (CRDT), Notion.",
            relatedTopics: ["Operational Transformation", "CRDTs", "WebSocket Synchronization"]
          }
        },
        {
          id: "sd-framework-22",
          question: "How do you design a Session Management system for millions of concurrent users?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Scale authentication to millions of users cleanly via three patterns: centralized HttpOnly cookie sessions backed by Redis Cluster (instant revocation), stateless cryptographically signed JWTs (zero DB hit, tricky revocation), or short-lived access JWTs paired with revocable Refresh Tokens in Redis.",
            mentalModel: "• **Redis Session**: Coat-check claim ticket — instant instant coat swap/cancel anytime at desk.\n• **Stateless JWT**: Stamped passport valid anywhere until expiration date.\n• **Hybrid**: Short 15-min VIP day pass backed by a revocable central registry.",
            whatItIs: "**Industry-Standard Hybrid Session Flow Step-by-Step:**\n\n1. **Authenticate & Issue Token Pair**: Auth service verifies password/MFA and returns short-lived **Access JWT** (`10–15m`) + opaque high-entropy **Refresh Token** stored hashed in Redis/DB (`7–30d`).\n2. **Stateless Edge Verification**: Every microservice / API Gateway verifies the Access JWT signature locally via cached public JWKS key (`0ms` DB lookup).\n3. **Rotate & Revoke on Refresh**: Before expiry, client exchanges Refresh Token -> server checks revocation status in Redis, rotates Refresh Token (detecting reuse theft!), and mints a fresh 15m JWT.\n4. **Instant Force Logout / Ban**: Delete Refresh Token in Redis (and add rare banned JTIs to compact bloom/deny cache) so compromised devices lose access quickly.",
            whyItExists: "Pure local server sessions break autoscaling (`sticky sessions`), while pure long-lived JWTs leave admins powerless to log out stolen devices immediately.",
            comparisonTable: {
              "title": "Session Architecture Patterns at Scale",
              "headers": [
                "Architecture",
                "Server Lookup per Request?",
                "Instant Logout / Revoke?",
                "Best Fit"
              ],
              "rows": [
                [
                  "Stateful Cookie + Redis Cluster",
                  "Yes (`<1ms` Redis `GET`)",
                  "Instant (`DEL session_key`)",
                  "Banking apps, enterprise dashboards needing instant freeze"
                ],
                [
                  "Pure Stateless JWT (Long TTL)",
                  "No (local public-key verify)",
                  "Poor (valid until JWT expires)",
                  "Short machine-to-machine or internal read services"
                ],
                [
                  "Hybrid (Short 15m JWT + Redis Refresh)",
                  "No on API calls; Yes every 15m refresh",
                  "Fast (`~15m` max lag or instant w/ JTI deny list)",
                  "Consumer mobile/SPA apps at scale (Netflix, Spotify)"
                ]
              ]
            },
            codeDemo: {
              language: "markdown",
              code: `Modern Hybrid Session Architecture (Industry Standard):

1. Client Login:
   - Client sends credentials (email/password).
   - Auth Service validates and returns:
     * Access Token (JWT): 15-minute expiration, contains user_id & permissions.
     * Refresh Token (UUID v4): 30-day expiration, stored in Redis:
       Key: "refresh_token:<uuid>" -> Value: "{user_id, device_fingerprint}"

2. API Requests:
   - Client passes Access Token in Authorization header: Bearer <jwt>.
   - Microservices validate JWT signature locally using Public RSA Key (0 DB I/O!).

3. Token Expiration:
   - When Access Token expires after 15 mins, client calls /auth/refresh with Refresh Token.
   - Auth service checks Redis. If valid, issues a new 15-min JWT.

4. Instant Logout / Security Revocation:
   - To kick a compromised user, delete their Refresh Token from Redis.
   - The user is permanently locked out within 15 minutes without maintaining a massive JWT blacklist.`,
              explanation: "Short-lived JWTs give the speed of stateless tokens while Redis refresh tokens give administrators instant revocation power."
            },
            tradeoffs: "• **Security Flags Matter**: Always deliver browser tokens in `HttpOnly`, `Secure`, `SameSite=Lax/Strict` cookies to neutralize XSS JavaScript token theft.",
            followUpQuestions: [
              {
                "question": "Why should session tokens always use HttpOnly and SameSite cookie flags?",
                "answer": "`HttpOnly` prevents JavaScript access, completely neutralizing Cross-Site Scripting (XSS) session theft. `SameSite=Strict/Lax` prevents Cross-Site Request Forgery (CSRF)."
              },
              {
                "question": "What is Refresh Token Rotation Reuse Detection?",
                "answer": "If an attacker steals and uses a one-time Refresh Token after (or before) the real client refreshes it, seeing the old already-rotated token alerts auth servers to revoke the entire token family immediately."
              }
            ],
            usedInProduction: "OAuth2 / OIDC protocols, Auth0, AWS Cognito, Netflix account authentication.",
            relatedTopics: ["JWT vs Session Cookies", "OAuth2 Flow", "Redis Session Store"]
          }
        },
        {
          id: "sd-framework-23",
          question: "How do you design a Scalable Full-Text Search Engine (like Elasticsearch)?",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Full-text search engines invert the document-to-word mapping into an Inverted Index connecting every normalized keyword directly to sorted Posting Lists of matching document IDs. Distributed search engines like Elasticsearch shard these immutable segments across nodes and execute Scatter-Gather queries ranked with BM25.",
            mentalModel: "A textbook's back index:\n• Flip straight to Distributed Systems -> see `[pages 42, 118, 209]` immediately instead of reading 1,000 pages front to back.",
            whatItIs: "**How Distributed Search Indexing & Queries Execute Step-by-Step:**\n\n1. **Ingest & Analyze Text**: Tokenize text into words, strip HTML, lowercase, filter stop-words (`the`, `a`), and stem roots (`running -> run`).\n2. **Build Sorted Term Dictionary & Postings**: Store normalized terms in a fast FST trie pointing to compressed sorted lists of `(DocID, TermFreq, WordPositions)`.\n3. **Flush Immutable Segments Periodically**: Flush RAM buffers to disk every `1s` (making writes searchable) and compact small segments cleanly in background.\n4. **Execute Distributed Scatter-Gather**: Coordinator queries all shards in parallel, intersects sorted posting lists (`O(A + B)`), fetches local top-K BM25 scores, then gathers full docs for the final global Top-K winners.",
            whyItExists: "SQL `LIKE '%term%'` forces full table scans over billions of rows; inverted indexes deliver sub-20ms ranked search with typos and highlights.",
            comparisonTable: {
              "title": "Inverted Index Sample Mapping",
              "headers": [
                "Normalized Term",
                "Posting List (DocID, Term Frequency, Word Position)",
                "Search Behavior"
              ],
              "rows": [
                [
                  "`database`",
                  "`[(Doc 2, tf=1, pos=1)]`",
                  "O(1) term seek via FST Trie"
                ],
                [
                  "`distributed`",
                  "`[(Doc 1, tf=1, pos=0)]`",
                  "Compressed Roaring Bitmap / gap encoding"
                ],
                [
                  "`scale`",
                  "`[(Doc 1, tf=1, pos=2), (Doc 2, tf=1, pos=2)]`",
                  "Intersects with `distributed` -> `[Doc 1]` in microseconds"
                ]
              ]
            },
            codeDemo: {
              "language": "text",
              "code": "Full-Text Search Indexing & Scatter-Gather Query Pipeline:\n\nInput Docs:\n  Doc 1: \"Distributed systems scale horizontally\"\n  Doc 2: \"Relational databases scale vertically\"\n\n1. Text Analysis Pipeline\n   \"Distributed systems scale horizontally\" ──▶ [\"distributed\", \"system\", \"scale\", \"horizont\"]\n\n2. Scatter-Gather Search (\"distributed AND scale\")\n   Client ──▶ Coordinator Node\n                ├── Fan-Out to Shard 0..N in parallel\n                │    └── Look up \"distributed\" [Doc 1] ∩ \"scale\" [Doc 1, Doc 2] = [Doc 1]\n                └── Gather Top-K BM25 scores ──▶ Return ranked Doc 1 JSON (< 15ms)",
              "explanation": "Lucene intersects sorted DocID arrays in linear two-pointer time and shards indexes transparently across clusters."
            },
            tradeoffs: "• **Deep Pagination Penalty & Refresh Lag**: Document updates rewrite soft-deleted immutable segments (~1s refresh lag), and `from=100000` queries force scatter-gather heaps — use `search_after` cursor tokens instead.",
            followUpQuestions: [
              {
                "question": "What is BM25 ranking algorithm?",
                "answer": "BM25 is the industry-standard probabilistic relevance scoring algorithm based on Term Frequency (TF) and Inverse Document Frequency (IDF) with document length normalization."
              },
              {
                "question": "How do you handle Fuzzy Typo Search and Autocomplete in Elasticsearch?",
                "answer": "Index edge N-grams (`ap, app, appl, apple`) or Prefix FST completion suggesters for `< 20ms` autocomplete, and Levenshtein Edit-Distance 1–2 (`fuzziness: AUTO`) for typos."
              }
            ],
            usedInProduction: "Elasticsearch, Apache Solr, Amazon OpenSearch, Lucene.",
            relatedTopics: ["Inverted Index", "BM25 Ranking", "Scatter-Gather Pattern"]
          }
        },
        {
          id: "sd-framework-24",
          question: "How do you design a distributed Asset Transcoding and Media Processing Pipeline?",
          difficulty: "Hard",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Video transcoding pipelines accept large user uploads directly into S3 via Pre-Signed URLs, split video streams along keyframe boundaries into short chunks, encode chunks across parallel FFmpeg worker pools into multi-bitrate HLS/DASH renditions, and serve segments through edge CDNs.",
            mentalModel: "Like assembling a film print on a parallel factory line:\n• Slice a 2-hour movie into 700 ten-second reels, hand reels to 700 editors simultaneously to render 4K/1080p/480p versions, and bind one master playlist index.",
            whatItIs: "**6-Step Parallel Media Transcoding Pipeline:**\n\n1. **Direct S3 Pre-Signed Upload**: Client requests signed upload URL from API and streams raw 4K MP4 directly to Object Storage, bypassing app server bandwidth.\n2. **Event Trigger into DAG Queue**: `S3 ObjectCreated` triggers Kafka/SQS pipeline with job tracking metadata.\n3. **Keyframe-Aligned Video Split**: Splitter inspects GOP I-frames (every `4–10s`) and splits video cleanly without audio/video drift.\n4. **Parallel GPU/CPU Worker Transcoding**: Spot/GPU worker fleets encode chunks simultaneously via FFmpeg into codecs (`H.264`, `VP9`, `AV1`) and resolutions (`1080p`, `720p`, `480p`, `360p`).\n5. **Generate Master HLS/DASH Manifest**: Assembler builds `.m3u8` / `.mpd` playlist linking segmented `.ts`/`.m4s` files.\n6. **Global CDN Adaptive Delivery (ABR)**: Players download tiny segments via CDN and upgrade/downgrade bitrate mid-playback automatically based on user Wi-Fi speed.",
            whyItExists: "Single-machine serial transcoding of a 2-hour 4K movie takes hours; keyframe chunk parallelism shrinks upload-to-live readiness to minutes.",
            flowDiagram: {
              "title": "Parallel Video Processing & HLS Delivery Pipeline",
              "subtitle": "S3 Pre-Signed Uploads -> Keyframe Chunking -> ABR Streaming",
              "steps": [
                {
                  "step": 1,
                  "title": "Pre-Signed Upload to S3 Raw Bucket",
                  "desc": "Offloads heavy GB uploads away from API gateway"
                },
                {
                  "step": 2,
                  "title": "Keyframe Splitter (10s Chunks)",
                  "desc": "Slices video along I-frames preventing audio desync"
                },
                {
                  "step": 3,
                  "title": "Parallel FFmpeg Transcode Fleet",
                  "desc": "Produces 1080p, 720p, 480p segments concurrently"
                },
                {
                  "step": 4,
                  "title": "Manifest Stitcher + Edge CDN",
                  "desc": "Publishes `.m3u8` master playlist for ABR clients"
                }
              ],
              "terminalTitle": "Adaptive Bitrate (ABR)",
              "terminalDesc": "Players seamlessly drop from 1080p to 480p on next chunk if mobile bandwidth dips."
            },
            codeDemo: {
              language: "markdown",
              code: `Media Transcoding Pipeline Architecture:

1. Direct Upload:
   Client -> API Gateway -> Generates S3 Pre-Signed URL
   Client -> S3: Direct multipart upload (bypasses app server memory!)

2. Event Notification:
   S3 -> EventBridge / SQS: "raw_video_uploaded.mp4"

3. Parallel DAG Workflow (AWS Step Functions / Temporal):
   [Raw Video]
       │
       ▼
   [Video Chunker (FFmpeg)] -> Splits video into 10-second .ts chunks
       │
       ├──────────────┬──────────────┬──────────────┐
       ▼              ▼              ▼              ▼
   Chunk 001      Chunk 002      Chunk 003     ... Chunk N
   [Worker Pool: GPU spot instances running FFmpeg transcode]
   - 1080p @ 4.5 Mbps
   - 720p  @ 2.2 Mbps
   - 480p  @ 800 Kbps
       │              │              │              │
       └──────────────┴──────────────┴──────────────┘
       │
       ▼
   [Playlist Generator] -> Compiles master.m3u8 index file
       │
       ▼
   [Output S3 Bucket] -> Invalidation trigger to CloudFront CDN`,
              explanation: "Direct S3 pre-signed uploads prevent multiterabyte video streams from exhausting application server bandwidth."
            },
            tradeoffs: "• **Storage Explosion vs Compute-On-Demand**: Pre-encoding 10 bitrates x 3 codecs multiplies storage footprint 15x — only pre-render top resolutions or encode niche 4K profiles lazily on demand.",
            followUpQuestions: [
              {
                "question": "What is Adaptive Bitrate Streaming (ABR)?",
                "answer": "ABR client players continuously measure local Wi-Fi/cellular bandwidth and switch dynamically between 1080p, 720p, or 480p chunks every 5-10 seconds without buffering."
              },
              {
                "question": "Why use MPEG-DASH / HLS chunking instead of progressive MP4 streaming?",
                "answer": "Progressive MP4 locks bitrate upfront; chunked `4–10s` HLS/DASH segments allow instant seeking without downloading half the movie and seamless mid-playback quality upgrades/downgrades."
              }
            ],
            usedInProduction: "YouTube video ingestion, Netflix Archer transcoding platform, TikTok media pipeline.",
            relatedTopics: ["HLS & DASH Protocols", "Pre-Signed URLs", "Adaptive Bitrate Streaming"]
          }
        },
        {
          id: "sd-framework-25",
          question: "What are the common Red Flags that instantly disqualify candidates in System Design interviews?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Candidates most commonly fail senior system design interviews by jumping straight to drawing boxes before scoping requirements, dropping buzzwords (Kafka/Redis) without quantitative justification, ignoring single points of failure or data races, or reacting defensively instead of collaborating on trade-offs.",
            mentalModel: "Think of the 45-minute loop as pairing on a high-stakes production architecture incident — interviewers ask would I trust this teammate running critical on-call systems?",
            whatItIs: "**Top 7 Interview Red Flags (and Exact Self-Corrections):**\n\n1. **Jumping to Boxes Without Questions**: *Fix*: Spend 4–5 minutes confirming 3 core FRs, scale numbers, and consistency targets first.\n2. **Unjustified Tech Buzzwords**: *Fix*: Always justify components with math/requirements (`We add Redis because read QPS is 80k vs single-Postgres 8k ceiling`).\n3. **Zero Capacity Check**: *Fix*: Run 3 minutes of QPS + Storage math early.\n4. **Overlooked SPOFs**: *Fix*: Proactively explain failover of LBs, caches, and DB primaries.\n5. **Blindness to Hot Keys & Race Conditions**: *Fix*: Call out double-booking locks, celebrity fan-out, and idempotency keys proactively.\n6. **Defensiveness Under Challenge**: *Fix*: Treat hints as collaborative pivots (`Great point—with 10x lower write rate, Postgres beats Cassandra here`).\n7. **Silent Whiteboarding**: *Fix*: Narrate reasoning aloud cleanly while sketching.",
            whyItExists: "Technical mastery alone fails if engineers skip ambiguous requirement discovery or treat interviews as solo memorization exams.",
            codeDemo: {
              language: "markdown",
              code: `Candidate Red Flags vs Senior Signals:

🚩 Red Flag 1: "Let's put Kafka, Redis, Elasticsearch, and Cassandra here!"
✅ Senior Signal: "Let's start with a simple PostgreSQL database. At 5,000 write QPS, PostgreSQL will hit disk I/O limits, so this is when we introduce Kafka to buffer writes."

🚩 Red Flag 2: Stays silent for 3 minutes drawing boxes.
✅ Senior Signal: Think aloud continuously: "I'm thinking about whether we should fan-out on read or write. Given our 100:1 read ratio, fan-out on write is attractive, but celebrity accounts require special handling."

🚩 Red Flag 3: Ignores failures ("The database will just write it").
✅ Senior Signal: Proactively plans for failure: "If this worker crashes halfway through charging the card, we need an idempotency key and a dead-letter queue to prevent double charges."

🚩 Red Flag 4: Argues obstinately when the interviewer points out a flaw.
✅ Senior Signal: "That's a great catch. I hadn't factored in the cross-region replication lag. We can address that with quorum reads or sticky regional routing."`,
              explanation: "Senior candidates treat the interviewer as a collaborative peer tackling a complex architecture problem together."
            },
            tradeoffs: "**Concise Clarity Over Verbose Trivia:**\n• Explaining your thought process clearly wins\n• Burning 10 minutes lecturing TCP handshake headers wastes vital architecture time.",
            followUpQuestions: [
              {
                "question": "How should you conclude the final 3 minutes of a system design interview?",
                "answer": "Summarize: To recap, our architecture satisfies the 100M DAU requirement with sub-50ms latency using X caching. If we had more time, the two areas I would strengthen next are automated multi-region DR failover and telemetry metrics."
              },
              {
                "question": "What questions are strongest to ask in the opening 4 minutes?",
                "answer": "Focus strictly on scale & correctness drivers: Daily Active Users, Read vs Write ratio, latency SLA, strict vs eventual consistency per flow, and peak burst traffic expectations."
              }
            ],
            usedInProduction: "Google, Meta, and Amazon Staff Bar Raiser evaluation standards.",
            relatedTopics: ["Interview Strategy", "Communication Skills", "Bar Raiser Evaluation"]
          }
        }
      ]
    }
  ]
};
