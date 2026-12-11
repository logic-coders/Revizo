import { Category, Question } from "@/types";

export const sdFundamentalsAdditions: Question[] = [
  {
    id: "sd-fund-1",
    question: "Compare **HLD vs LLD**, **Functional vs Non-Functional Requirements**, and walk through Back-of-the-Envelope Capacity Estimation math.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "High-Level Design (HLD) maps distributed services, databases, and caches to meet scale and reliability goals, while Low-Level Design (LLD) models classes and locks for product features. Capacity estimation turns daily traffic into QPS, storage, and RAM targets.",
      whyItExists:
        "Jumping into picking databases or writing code without defining requirements and rough traffic numbers leads to over-engineered systems or surprise bottlenecks. Estimating peak QPS and 5-year storage tells you upfront whether one primary database suffices or if you need caching, replicas, and sharding.",
      whatItIs:
        "1. **Separate Features from Scale Goals**: Capture **Functional Requirements (FRs)**—the actions users take like posting or viewing a feed—and **Non-Functional Requirements (NFRs)** like 99.99% availability, under-200ms P99 latency, and read-to-write ratios.\n2. **Split HLD and LLD Scope**: **HLD** chooses macro building blocks (API gateways, load balancers, Redis caches, sharded databases, Kafka queues) to satisfy NFRs. **LLD** designs clean SOLID classes, design patterns, table schemas, and thread-safe locks to implement FRs.\n3. **Convert Daily Traffic to QPS**: Approximate `1 day = 86,400 sec ≈ 10^5 sec` so you can divide daily counts mentally (`1M req/day ≈ 12 QPS`). Multiply average QPS by **3x–5x** for Peak QPS during traffic spikes.\n4. **Trace a Concrete Example (100M DAU Feed)**:\n• **Writes**: 2 posts/user/day = 200M writes/day -> `200M / 10^5 = ~2,000 avg QPS` (~6,000 peak QPS).\n• **Reads**: 50 timeline views/day = 5B reads/day -> `5B / 10^5 = ~50,000 avg QPS` (~150,000 peak QPS, a 25:1 read-heavy workload).\n• **Storage & Cache**: 200M posts × 1 KB = `200 GB/day` (`~365 TB` over 5 years); caching the hot 20% of daily reads needs only `~40 GB` of RAM in Redis.",
      mentalModel:
        "HLD is a city's urban master plan—highways, power grids, and water reservoirs sized for 10 million residents. LLD is the detailed plumbing and electrical blueprint inside a single apartment building.",
      comparisonTable: {
        title: "HLD vs LLD Comparison & Latency Cheat Sheet",
        headers: ["Dimension", "High-Level Design (HLD)", "Low-Level Design (LLD)"],
        rows: [
          ["Abstraction", "Services, Gateways, DBs, Caches, Kafka, CDNs", "Classes, Interfaces, Methods, Thread Locks, Design Patterns"],
          ["Primary Drivers", "NFRs: Latency, Availability (`99.99%`), QPS, Partitioning", "SOLID, Extensibility, Invariants, Race-Free Mutation"],
          ["Key Diagram", "Architecture Network Diagram (Components & Data Flows)", "UML Class Diagram & Method Sequence Diagram"],
          ["Sanity Latencies", "RAM ~100ns · Redis ~0.5ms · SSD ~1ms · Same-AZ ~1ms", "Cross-region RTT ~50–150ms (speed-of-light floor!)"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Fast Mental Capacity Math Template (Twitter/Feed Example):
DAU = 100 Million
Writes: 2 posts/user/day -> 200M writes/day / 10^5 sec = ~2,000 Write QPS (Peak 3x = ~6,000 QPS)
Reads: 50 timeline views/day -> 5B reads/day / 10^5 sec = ~50,000 Read QPS (Peak = ~150,000 QPS)

Storage (5 years):
200M writes/day * 1 KB metadata = 200 GB/day -> ~73 TB/yr -> ~365 TB over 5 years!
RAM Cache (80/20 rule - hot 20% of 1 day reads = ~40 GB metadata): fits cleanly in 1 small Redis Cluster!`,
        explanation:
          "Approximating `86,400 sec/day ≈ 100,000 (10^5)` lets you divide massive daily numbers in your head cleanly during whiteboard rounds."
      },
      tradeoffs:
        "• **Speed vs Precision**: Use order-of-magnitude rounding (`86,400 ≈ 10^5`) to spot bottlenecks quickly—never spend 15 minutes calculating exact bytes to three decimals.\n• **Workload-Driven Pivots**: Read-heavy ratios (`150k` read QPS) justify Redis caches and CDNs, whereas write-heavy ratios justify LSM-Tree databases and Kafka write buffering.",
      usedInProduction:
        "Availability math: `99.9%` = ~8.7 hrs downtime/yr; `99.99%` = ~52 min/yr; `99.999%` = ~5 min/yr—each additional 'nine' multiplies multi-region infra complexity and cost.",
      importantTakeaways: [
        "`86,400s ≈ 10^5s`; always compute **Average QPS**, **Peak QPS (3x–5x)**, **Storage (5-yr)**, and **Bandwidth**.",
        "Always check whether a workload is **read-heavy** (caching/CDN), **write-heavy** (LSM DB/Kafka buffering), or **compute/storage-heavy**."
      ],
      followUpQuestions: [
        {
          "question": "What single calculation metric determines whether you can live on 1 PostgreSQL Primary vs needing Sharding?",
          "answer": "**Write QPS + Working-Set Index Size**: once sustained writes exceed ~10k–20k TPS or hot indexes exceed single-node RAM (~500GB–1TB+), single-primary vertical scaling stalls and functional/horizontal sharding becomes mandatory."
        },
        {
          "question": "Why estimate Peak QPS at 3x–5x Average QPS (or 10x+ for Flash/Food peaks)?",
          "answer": "Traffic never distributes flatly across 24 hours; lunch/dinner rushes, push notifications, and cron bursts concentrate half a day's QPS into short spikes."
        }
      ],
      relatedTopics: [
        { title: "Latency vs Throughput & PACELC", id: "sd-fund-2" },
        { title: "CAP Theorem & Consistency Models", id: "dist-cap-1" }
      ]
    }
  },
  {
    id: "sd-fund-2",
    question: "Explain **Latency vs Throughput**, **Vertical vs Horizontal Scaling**, **PACELC**, and **ACID vs BASE** trade-offs.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Fundamentals",
    answer: {
      quickAnswer:
        "Latency is the time to process one request, while throughput is how many requests complete per second. Vertical scaling upgrades a single server, whereas horizontal scaling adds more nodes—introducing trade-offs between consistency, availability, and normal-case latency (PACELC).",
      whyItExists:
        "CAP theorem only describes rare network partition failures, ignoring how distributed databases behave every second under healthy networks. Without understanding Little's Law and PACELC, teams suffer thread-pool collapse during latency spikes or pick databases whose cross-region consensus breaks latency SLAs.",
      whatItIs:
        "1. **Latency vs Throughput & Little's Law (`L = λ × W`)**: Latency (`W`) is single-request duration (measured at P95/P99, never averages); throughput (`λ`) is total requests per second. Concurrency (`L`) scales linearly with latency: serving `5,000 RPS` at `200ms` needs `1,000` active threads, but if a slow DB pushes latency to `2.0s`, you suddenly need `10,000` threads and exhaust your pool.\n2. **Vertical vs Horizontal Scaling**: Vertical scaling adds CPU/RAM to one machine (zero distributed complexity, but hits a hardware ceiling and remains a single point of failure). Horizontal scaling adds stateless nodes behind a load balancer for elastic scale, at the cost of network consensus and data partitioning.\n3. **PACELC & ACID vs BASE**: PACELC extends CAP: if a **Partition (`P`)** occurs, pick **Availability (`A`)** or **Consistency (`C`)**; **Else (`E`)** during normal operation, pick **Latency (`L`)** or **Consistency (`C`)**. Relational **ACID** databases (`Spanner`, `CockroachDB`) pay cross-node sync latency for strong consistency (`PC/EC`), while **BASE** NoSQL stores (`DynamoDB`, `Cassandra`) stay fast locally and resolve conflicts asynchronously (`PA/EL`).\n4. **Tail-at-Scale Amplification**: If one page fans out synchronously to 20 microservices and each has a 1% chance of hitting a slow P99 response, `1 - 0.99^20 ≈ 18%` of user page loads become slow.",
      mentalModel:
        "Latency is how fast one sports car finishes a lap; throughput is how many cars per hour cross a 10-lane toll plaza. Adding lanes raises throughput without increasing a single car's top speed.",
      comparisonTable: {
        title: "ACID (Relational OLTP) vs BASE (Eventually Consistent NoSQL)",
        headers: ["Property", "ACID", "BASE"],
        rows: [
          ["Guarantees", "Atomicity, Consistency, Isolation, Durability", "Basically Available, Soft-state, Eventual consistency"],
          ["Real Examples", "PostgreSQL, MySQL InnoDB, Google Spanner", "DynamoDB (default), Cassandra, DNS, CDN edge caches"],
          ["Failure Choice", "Rejects/locks conflicting writes (`PC/EC`)", "Accepts writes across replicas and resolves conflicts asynchronously (`PA/EL`)"],
          ["Best Fit", "Bank ledgers, inventory seats, payment transactions", "Likes, view counts, shopping carts, metrics feeds"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Little's Law Bottleneck Demo:
# Target Throughput (lambda) = 5,000 RPS
# Avg Request Latency (W) = 200ms (0.2s) -> Concurrent Threads Needed (L) = 5,000 * 0.2 = 1,000 threads!
# If downstream DB slows down to W = 2.0s -> L = 5,000 * 2.0 = 10,000 active threads -> Pool Exhaustion!`,
        explanation:
          "Reducing P99 downstream latency doesn't just make pages faster—it directly prevents thread/connection pool exhaustion under high RPS."
      },
      tradeoffs:
        "• **Tail Latency Mitigation**: Hedged Requests (firing a backup read if the first exceeds P95) and Request Coalescing slash P99 fan-out spikes by 80%+ while adding only ~2–5% extra read load.\n• **Strong vs Eventual Consistency**: Synchronous multi-region consensus (`PC/EC`) guarantees zero stale reads but bakes speed-of-light RTT (~50–150ms) into every write.",
      usedInProduction:
        "Databases classify cleanly on PACELC: Spanner (`PC/EC`), DynamoDB/Cassandra (`PA/EL`), MongoDB (`PC/EC` default or configurable write/read concerns).",
      importantTakeaways: [
        "Always measure **P95 & P99**, never averages (mean hides catastrophic tail freezes!).",
        "**PACELC** explains normal non-partitioned systems: synchronous multi-region replication trades Latency (`L`) for Strong Consistency (`C`)."
      ],
      followUpQuestions: [
        {
          "question": "How do **Hedged Requests** cure P99 Tail-at-Scale latency amplification?",
          "answer": "If a read hasn't returned after the P95 threshold (e.g., 15ms), fire a duplicate hedged request to a second replica and use whichever responds first—cancelling the straggler (`2–5%` extra load cuts P99 by `80%+`!)."
        },
        {
          "question": "Where does DynamoDB sit on the PACELC spectrum by default vs Strongly Consistent Reads?",
          "answer": "Default DynamoDB is **`PA/EL`** (fast eventually consistent local reads & high availability); opting into `ConsistentRead=true` shifts reads toward **`PC/EC`**."
        }
      ],
      relatedTopics: [
        { title: "HLD vs LLD & Capacity Math", id: "sd-fund-1" },
        { title: "CAP Theorem Deep Dive", id: "dist-cap-1" }
      ]
    }
  }
];

export const sdNetworkingCategory: Category = {
  id: "sd-networking-communication",
  title: "Networking, Proxies, Protocols & Gateways",
  icon: "🌐",
  subTopics: [
    {
      id: "sd-dns-cdn-proxies-lb",
      title: "DNS, CDN (Push vs Pull), Proxies, L4/L7 Load Balancing & TLS",
      questions: [
        {
          id: "sd-net-1",
          question: "Trace end-to-end **DNS Resolution** (`Anycast`, GeoDNS, TTL pitfalls) and compare **Push CDN vs Pull CDN** with cache invalidation strategies.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "DNS translates a domain name into an IP address through cached hierarchical lookups, while BGP Anycast routes users to the nearest edge server. Pull CDNs fetch and cache files lazily on first miss, whereas Push CDNs pre-upload content to edge servers ahead of traffic.",
            whyItExists:
              "Misconfigured DNS Time-to-Live (TTL) values can trap users on a dead server for 45+ minutes during an outage, and picking the wrong CDN model wastes either origin bandwidth or edge SSD budget.",
            whatItIs:
              "1. **Hierarchical DNS Lookup**: When a browser resolves `api.revizo.dev`, it checks the Browser cache and OS stub resolver first. On a miss, your ISP or public Recursive Resolver (`1.1.1.1`) walks the hierarchy: **Root Nameserver (`.`) -> TLD Nameserver (`.dev`) -> Authoritative Nameserver**, returning an IP with a caching **TTL**.\n2. **Anycast & GeoDNS Edge Routing**: Instead of routing everyone to one origin datacenter, global CDNs use **BGP Anycast**—dozens of edge Points of Presence (PoPs) announce the exact same IP address, and internet routers automatically send each user to the topologically closest PoP.\n3. **Pull CDN vs Push CDN**:\n• **Pull CDN** (Cloudflare, CloudFront) fetches an asset from your origin only on the first cache miss, then caches it locally until TTL expiry. It wastes zero storage on unviewed files.\n• **Push CDN** pre-uploads large static assets (like Netflix video libraries or OS updates) to edge PoPs overnight so even the very first viewer gets an instant cache hit.\n4. **Origin Shield & Cache Busting**: Adding a mid-tier **Origin Shield** collapses concurrent misses from 200 edge PoPs into 1 origin fetch. Using content-hashed filenames (`app.8f9c2a.js`) with `immutable` headers removes the need for global cache purges on deploy.",
            internalWorking:
              "1. **Recursive Walk & Negative Caching**: Recursive resolvers cache both valid `A/AAAA` records for `TTL` seconds and `NXDOMAIN` misses; legacy clients and default JVMs often ignore short TTLs.\n2. **Origin Shield Coalescing**: When a popular asset expires across 200 edge PoPs simultaneously, each edge forwards its miss to 1–2 regional Origin Shield nodes, which deduplicate concurrent requests into a single S3/origin read.",
            mentalModel:
              "A Pull CDN is a neighborhood bookstore that orders a book from the publisher only when the first customer asks for it, then keeps copies on the shelf. A Push CDN ships boxes of a blockbuster release to every store before launch day.",
            flowDiagram: {
              title: "DNS Resolution & CDN Origin Shield Path",
              subtitle: "From browser URL lookup to Edge PoP hit or Origin Shield pull",
              steps: [
                { step: 1, title: "Browser -> OS -> Recursive Resolver", desc: "Checks local caches; if missed walks Root -> TLD -> Auth NS", icon: "🔍" },
                { step: 2, title: "Anycast / GeoDNS Selects Nearest Edge PoP", desc: "User hits CloudFront/Cloudflare PoP < 15ms away", icon: "🌍", highlight: true },
                { step: 3, title: "Edge PoP Cache Hit vs Origin Shield", desc: "Hit -> served immediately; Miss -> Regional Origin Shield collapses concurrent misses before calling S3", icon: "⚡" }
              ]
            },
            comparisonTable: {
              title: "Pull CDN vs Push CDN",
              headers: ["Aspect", "Pull CDN (e.g., Cloudflare / CloudFront)", "Push CDN (Pre-Seeded Edge Storage)"],
              rows: [
                ["Upload Work", "Zero upfront upload; reads origin on cache miss", "Origin pushes/syncs assets to PoPs ahead of traffic"],
                ["Storage Efficiency", "High (only requested hot items cached)", "Lower (unrequested files consume global edge SSDs)"],
                ["First Request", "Incurs 1 origin fetch RTT (use Origin Shield!)", "Instant edge cache hit for user #1"],
                ["Best For", "Dynamic images, static JS/CSS, web assets", "Small immutable artifacts, scheduled video premieres (Netflix Open Connect)"]
              ]
            },
            codeDemo: {
              language: "text",
              code: `# Immutable CDN Cache Busting + Origin Shield Best Practices:
Cache-Control: public, max-age=31536000, immutable   # For content-hashed assets (app.8f9c2a.js)
Cache-Control: s-maxage=60, stale-while-revalidate=30 # Serve slightly stale 30s while background refreshes!

# Active Failover DNS TTL Rule:
# Set TTL = 60s (NOT 86400s!) on active-passive failover records — browsers/JVM STILL cache aggressively,
# so pair DNS with BGP Anycast / Global Accelerator for instant sub-second failover!`,
              explanation:
                "Content-hash filenames (`bundle.9a1c.js`) eliminate expensive global CDN purge storms—new deploys simply reference a new URL hash!"
            },
            tradeoffs:
              "• **DNS Failover Lag**: Lowering DNS TTL to `30s` helps, but corporate resolvers and legacy JVMs still cache IPs longer—pair DNS with BGP Anycast or AWS Global Accelerator for instant sub-second failover.\n• **Pull vs Push Cost**: Pull CDNs save edge storage on long-tail files but add one origin round-trip on cold misses; Push CDNs guarantee instant hits but pay storage for unviewed items.",
            usedInProduction:
              "Netflix Open Connect uses **Push CDN** overnight inside ISP datacenters (`95%+` offloaded video traffic); Cloudflare/CloudFront default to **Pull CDN** with **Origin Shield** (tiered caching collapsing duplicate origin misses).",
            importantTakeaways: [
              "**BGP Anycast** gives edge PoPs instantaneous closest-hop routing using one global IP.",
              "Always pair Pull CDNs with **Origin Shield + Stale-While-Revalidate** + **Versioned/Hashed URLs** so deploys never serve mixed broken caches."
            ],
            followUpQuestions: [
              {
                "question": "How does CDN **Origin Shield** stop 200 global PoPs from stampeding your S3 bucket on cache miss?",
                "answer": "Instead of 200 edge PoPs hitting Origin independently on a miss, requests funnel through 1–2 regional **Origin Shield** mid-tier caches that coalesce concurrent misses into **1 single origin fetch**!"
              },
              {
                "question": "Why does changing a DNS `A` record during an outage still leave users hitting the dead IP?",
                "answer": "Client OS stubs, browser DNS caches, corporate recursive resolvers, and default JVM caches frequently ignore short DNS TTLs (`30s`)—pair failover with **BGP Anycast** or static **Anycast NLB IPs**."
              }
            ],
            relatedTopics: [
              { title: "Forward vs Reverse Proxy & L4/L7 Load Balancing", id: "sd-net-2" },
              { title: "Video Streaming HLD (Netflix / YouTube)", id: "sd-hld-case-4" }
            ]
          }
        },
        {
          id: "sd-net-2",
          question: "Compare **Forward Proxy vs Reverse Proxy**, **L4 vs L7 Load Balancing**, and where **TLS Termination** should happen.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "A forward proxy sits in front of clients to filter or hide outbound traffic, while a reverse proxy sits in front of servers to terminate TLS, cache, and route requests. L4 load balancers route fast by IP and port, whereas L7 load balancers inspect HTTP headers and paths.",
            whyItExists:
              "Placing the wrong proxy or load balancer in front of your services either bottlenecks raw packet throughput or breaks smart path routing, canary splits, and gRPC balancing. Knowing where to terminate TLS also offloads heavy cryptographic CPU work from application pods.",
            whatItIs:
              "1. **Forward Proxy (Client-Side)**: Sits between internal clients and the open internet (for example, a corporate Squid proxy). It hides client IPs, enforces outbound firewall rules, and caches shared external downloads.\n2. **Reverse Proxy (Server-Side)**: Sits in front of your backend fleet (Nginx, Envoy, AWS ALB). Clients talk only to the proxy, which handles **TLS termination**, WAF security filtering, compression, and routing (`/orders` -> Order Service).\n3. **L4 vs L7 Load Balancing**:\n• **L4 Load Balancer (AWS NLB, IPVS)**: Inspects only IP addresses and TCP/UDP ports, forwarding encrypted packets straight through at millions of packets per second.\n• **L7 Load Balancer (Envoy, ALB)**: Decrypts HTTP/gRPC traffic to inspect URLs, headers, cookies, and JWTs—enabling canary traffic splits (`5%` to v2) and per-request gRPC balancing.\n4. **Where TLS Terminates**: Standard production chains terminate public TLS at the L7 Gateway/ALB to inspect headers and reuse warm backend connections, then optionally re-encrypt inside the VPC using **mTLS** for zero-trust security.",
            mentalModel:
              "A Forward Proxy is a personal assistant mailing letters with their own return address so recipients never see yours. A Reverse Proxy is a building receptionist who opens every envelope, scans for threats (WAF), removes the security seal (TLS termination), and routes each letter to the right department.",
            comparisonTable: {
              title: "L4 Load Balancer vs L7 Load Balancer",
              headers: ["Dimension", "L4 Load Balancer (TCP/UDP — AWS NLB)", "L7 Load Balancer (HTTP/gRPC — Envoy/ALB)"],
              rows: [
                ["Inspects", "Source/Dest IP & Port ONLY", "HTTP Method, URI Path, Headers, JWT, Cookies"],
                ["TLS Handshake", "Passthrough directly to backend (or L4 TCP proxy)", "Terminates TLS at edge LB; reuses backend pools"],
                ["Throughput / Latency", "Ultra-fast kernel/NIC eBPF/IPVS (microseconds)", "Slightly higher CPU for HTTP parsing + TLS decryption"],
                ["Capabilities", "TCP multiplexing, extreme Millions RPS", "Path routing, Canary % split, Rate Limit, WAF, gRPC multiplex"]
              ]
            },
            codeDemo: {
              language: "text",
              code: `# Standard Production Ingress Chain (Defense + Speed):
Internet Client --[HTTPS/TLS 1.3]--> Cloudflare/WAF (DDoS + Bot Filter)
   --> AWS NLB (L4 Millions PPS)
   --> Envoy / Spring Cloud Gateway (L7 Reverse Proxy: TLS Terminate, JWT Validate, Rate Limit)
   --> Microservices (HTTP/2 or mTLS inside Zero-Trust VPC)`,
              explanation:
                "Terminating public internet TLS at the L7 Gateway/ALB offloads expensive RSA/ECDSA CPU math from app pods and unlocks HTTP header inspection, while optional internal **mTLS** preserves zero-trust security inside the cluster."
            },
            tradeoffs:
              "• **L4 Throughput vs L7 Intelligence**: L4 balancers handle extreme TCP throughput with microsecond overhead, but pin a persistent HTTP/2 or gRPC TCP connection to a single backend pod—always use L7 balancing for gRPC.\n• **Header Spoofing Risk**: When terminating TLS at a reverse proxy, strip any client-supplied `X-Forwarded-For` header at the outermost edge before appending the true client IP.",
            usedInProduction:
              "High-frequency financial ingestion or WebSocket gateways front clusters with an L4 NLB for raw TCP fan-out, then route HTTP traffic via L7 Envoy/ALB.",
            importantTakeaways: [
              "**Forward Proxy** protects/anonymizes **clients**; **Reverse Proxy** protects/routes **servers**.",
              "Remember **gRPC/HTTP/2 over L4**: one persistent TCP connection pins all streams to one backend pod—ALWAYS use **L7 Load Balancing** for HTTP/2 & gRPC!"
            ],
            followUpQuestions: [
              {
                "question": "Why shouldn't a Reverse Proxy blindly trust `X-Forwarded-For` sent from an external internet client?",
                "answer": "Spoofers inject fake `X-Forwarded-For: 127.0.0.1` headers to bypass IP rate limits! Your outermost trusted Edge LB MUST strip/overwrite client-sent `X-Forwarded-For` before appending the true peer IP."
              },
              {
                "question": "When should TLS terminate at Edge LB vs pass through end-to-end?",
                "answer": "Terminate public client TLS at the L7 Gateway/ALB for WAF inspection, HTTP/2 multiplexing, and cert agility—then optionally re-encrypt inside the VPC via **mTLS** (`L7 proxy + internal mTLS`)."
              }
            ],
            relatedTopics: [
              { title: "HTTP/2, HTTP/3 (QUIC) & Connection Pooling", id: "sd-net-3" },
              { title: "API Gateway & Service Discovery", id: "sd-net-5" }
            ]
          }
        },
        {
          id: "sd-net-3",
          question: "Compare **HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)** and explain why **TCP Connection Pooling + HTTP Keep-Alive** prevents port exhaustion.",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Internal Working",
          answer: {
            quickAnswer:
              "HTTP/1.1 processes one request at a time per TCP connection, while HTTP/2 multiplexes streams over one connection but stalls all of them if a TCP packet drops. HTTP/3 uses QUIC over UDP for independent stream recovery, and connection pooling reuses sockets to prevent port exhaustion.",
            whyItExists:
              "Opening a fresh HTTP client per microservice call wastes 3–4 network round trips on TCP and TLS handshakes and quickly exhausts the OS's ~65,000 ephemeral ports due to 60-second `TIME_WAIT` sockets. Understanding Head-of-Line blocking across HTTP/2 and QUIC also prevents hidden tail-latency stalls on lossy mobile networks.",
            whatItIs:
              "1. **HTTP/1.1 Limitations**: Sends verbose plain-text headers and handles one response at a time per TCP socket (**HTTP Head-of-Line blocking**), forcing browsers to open up to 6 parallel connections per domain.\n2. **HTTP/2 Multiplexing (and TCP HoL Trap)**: Introduces binary framing, **HPACK** header compression, and multiple parallel streams over one TCP connection. However, because TCP orders bytes strictly, losing 1 IP packet stalls **every** multiplexed stream until TCP retransmits (**TCP Head-of-Line blocking**).\n3. **HTTP/3 (QUIC over UDP)**: Replaces TCP with QUIC on top of UDP, giving each stream independent packet recovery (`0-RTT` reconnects and seamless Wi-Fi-to-5G handoffs via a 64-bit **Connection ID**).\n4. **Why Connection Pooling & Keep-Alive Matter**: Making `1,000` unpooled HTTP calls/sec leaves `60,000` closed sockets stuck in Linux `TIME_WAIT` for 60 seconds, exhausting ephemeral ports and crashing with `BindException`. Sharing a singleton pooled client reuses warm sockets cleanly.",
            internalWorking:
              "1. **Linux Ephemeral Port Exhaustion**: Each outbound socket uses a 4-tuple `(client_ip, ephemeral_port, server_ip, server_port)` where ephemeral ports span ~28k–60k. Closing sockets after every request keeps them in `TIME_WAIT` for 2×MSL (~60s) to catch stray packets.\n2. **QUIC Connection Migration**: Instead of binding a session to `(ClientIP, Port)`, QUIC tags packets with a cryptographic 64-bit Connection ID so switching from home Wi-Fi to cellular 5G preserves the active session without a handshake.",
            mentalModel:
              "HTTP/1.1 is a single-lane drive-thru where one slow order blocks every car behind it. HTTP/2 is a multi-cashier counter sharing one conveyor belt (if the belt jams, everyone waits). HTTP/3 QUIC is a fleet of independent courier scooters—one flat tire never delays the other orders.",
            comparisonTable: {
              title: "HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)",
              headers: ["Feature", "HTTP/1.1", "HTTP/2", "HTTP/3 (QUIC)"],
              rows: [
                ["Transport Protocol", "TCP", "TCP", "QUIC over **UDP**"],
                ["Multiplexing", "No (pipelining broken; 6 connections/host)", "Yes (many streams over 1 TCP connection)", "Yes (independent streams; NO TCP HoL!)"],
                ["Header Format", "Plain text repeated every call", "Binary + **HPACK** stateful compression", "Binary + **QPACK**"],
                ["Connection Migration", "Breaks when switching Wi-Fi -> 5G", "Breaks (bound to 4-tuple IP:port)", "Seamless **Connection ID** (Wi-Fi <-> 5G seamless!)"]
              ]
            },
            codeDemo: {
              language: "text",
              code: `# Why Ephemeral Port Exhaustion Crashes Services Without Pooling:
# Client 4-tuple: (client_ip, ephemeral_port [~28k-60k], server_ip, server_port)
# Making 1,000 new non-pooled HTTP calls/sec * 60s TIME_WAIT = 60,000 stuck sockets -> BindException!
# FIX: Persistent Connection Pool (Apache HttpClient5 / Netty / HikariCP) + Keep-Alive!`,
              explanation:
                "Wait also for the **HTTP/2 Single-Socket Concurrency Cap** (`MAX_CONCURRENT_STREAMS = 100`) vs L4 Load Balancers: pair HTTP/2 internal gRPC with L7 Envoy or multi-connection client pools."
            },
            tradeoffs:
              "• **UDP Throttling in Networks**: Some strict corporate firewalls throttle or block UDP port 443, so advertise HTTP/3 via the `Alt-Svc` header and fall back gracefully to HTTP/2 over TCP.\n• **HTTP/2 Stream Cap**: A single TCP socket caps `MAX_CONCURRENT_STREAMS` (often 100), so high-QPS internal clients should pool a small set of parallel HTTP/2 channels.",
            usedInProduction:
              "Mobile apps (Instagram, YouTube, Uber) drop P95 latencies dramatically on lossy 3G/4G networks via **HTTP/3 QUIC**; internal backend-to-backend meshes rely on **HTTP/2 + Connection Pools**.",
            importantTakeaways: [
              "HTTP/2 eliminates HTTP HoL blocking, NOT TCP HoL blocking; **HTTP/3 (QUIC)** fixes both.",
              "Always share singleton HTTP client pools (`RestClient`, `WebClient`, gRPC `ManagedChannel`)—never instantiate `new HttpClient()` per request!"
            ],
            followUpQuestions: [
              {
                "question": "What causes HTTP/2 `MAX_CONCURRENT_STREAMS` queuing stalls under sudden bursts?",
                "answer": "If a single multiplexed TCP connection caps `MAX_CONCURRENT_STREAMS = 100`, burst #101+ blocks waiting for open streams unless client pools open N parallel HTTP/2 channels."
              },
              {
                "question": "Why does HTTP/3 (QUIC) accelerate mobile app launches cleanly when switching Wi-Fi to 5G?",
                "answer": "QUIC identifies flows using a **64-bit Connection ID** rather than `(ClientIP, Port)` 4-tuple—eliminating full TCP + TLS re-handshakes across network handoffs!"
              }
            ],
            relatedTopics: [
              { title: "REST vs gRPC vs WebSockets vs SSE", id: "sd-net-4" },
              { title: "Forward vs Reverse Proxy & L4/L7", id: "sd-net-2" }
            ]
          }
        },
        {
          id: "sd-net-4",
          question: "Compare **REST vs gRPC vs GraphQL** and **WebSockets vs Server-Sent Events (SSE) vs Long Polling** for real-time communication.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Comparison",
          answer: {
            quickAnswer:
              "REST fits public cacheable APIs, gRPC gives fast binary contracts for internal microservices, and GraphQL lets clients fetch nested data in one call. For real-time updates, use Server-Sent Events (SSE) for one-way server push and WebSockets for two-way interactive streams.",
            whyItExists:
              "Maintaining stateful WebSockets for one-way notifications or live scores adds sticky-connection and fan-out complexity when standard HTTP-based SSE works natively behind load balancers. Likewise, exposing internal gRPC directly to browsers or leaving GraphQL unguarded triggers caching misses and N+1 database meltdowns.",
            whatItIs:
              "1. **Request-Response API Styles**:\n• **REST (HTTP + JSON)**: Universal, human-readable, and easy to cache at CDNs—best for public developer and web APIs.\n• **gRPC (HTTP/2 + Protobuf)**: Sends ~5x smaller binary payloads with strict `.proto` contracts and streaming—ideal for high-QPS internal microservices.\n• **GraphQL**: Lets mobile/web clients request exact nested fields in a single query, solving over-fetching (paired with **DataLoader** batching to prevent N+1 queries).\n2. **Real-Time Server Push Protocols**:\n• **Long Polling**: Client opens an HTTP `GET` that hangs until new data arrives, then immediately reconnects (high header/reconnect overhead).\n• **Server-Sent Events (SSE)**: Streams one-way `text/event-stream` updates from server to client over standard HTTP/1.1 or HTTP/2 with built-in automatic reconnect (`Last-Event-ID`). Perfect for AI token streaming and live feeds.\n• **WebSockets**: Upgrades HTTP to a full-duplex persistent TCP socket (`wss://`) for low-latency two-way communication like chat apps, multiplayer games, and collaborative cursors.",
            mentalModel:
              "Long Polling is calling a pizza shop and staying on hold until your pie is ready. SSE is tuning into a radio broadcast where updates arrive one-way automatically. WebSockets are an open two-way phone call where both sides talk freely.",
            comparisonTable: {
              title: "Real-Time Push: Long Polling vs SSE vs WebSockets",
              headers: ["Protocol", "Direction", "Transport / Browser", "Best Use Case"],
              rows: [
                ["Long Polling", "Half-duplex (repeated HTTP hold)", "Plain HTTP (`GET` hangs until event)", "Legacy fallback behind strict proxies"],
                ["SSE (Server-Sent Events)", "**Server -> Client** (1-way push)", "Standard HTTP/1.1 & HTTP/2 (`EventSource`)", "AI LLM token streaming, live scores, notifications, feeds"],
                ["WebSockets", "**Full-Duplex Bidirectional**", "Upgrades HTTP -> persistent raw TCP frames (`ws://`/`wss://`)", "WhatsApp/Slack Chat, Figma collaborative cursors, Uber driver GPS + dispatch"]
              ]
            },
            codeDemo: {
              language: "text",
              code: `// Decision Heuristic in Interviews:
// Public Developer / Web CRUD API      -> REST + JSON (HTTP CDN friendly)
// Internal High-QPS Microservices      -> gRPC + Protobuf (strict contract + low latency)
// Client-Driven Complex Nested Views   -> GraphQL (BFF layer only + DataLoader against N+1)
// 1-Way Live Server Push / LLM Tokens  -> SSE (supports auto-reconnect + HTTP/2 multiplex!)
// 2-Way Low-Latency Interactive State  -> WebSockets (Chat, Gaming, Collaborative Docs)`,
              explanation:
                "Crucial WebSocket HLD rule: WebSockets are **stateful TCP connections**—horizontal scaling requires Redis Pub/Sub or Kafka fan-out between Gateway nodes (never rely on sticky sessions alone cleanly across reconnects!)."
            },
            tradeoffs:
              "• **GraphQL Caching & Abuse**: Because GraphQL uses `POST /graphql`, standard HTTP GET CDN caching and URL rate limits do not work out of the box, requiring query depth limits (`maxDepth=7`) to stop DoS queries.\n• **Stateful WebSockets**: WebSocket connections pin clients to specific gateway pods, requiring Redis Pub/Sub or Kafka to route messages across pods.",
            usedInProduction:
              "OpenAI ChatGPT / Gemini stream tokens via **SSE**; WhatsApp, Slack, and Figma maintain edge **WebSocket Gateways** decoupled via Redis Pub/Sub / Kafka.",
            importantTakeaways: [
              "Always check whether traffic is **1-way (choose SSE!)** vs **2-way (choose WebSockets!)** before picking real-time tech.",
              "Keep **gRPC** behind your API Gateway for internal microservices; expose **REST/GraphQL** externally to browsers."
            ],
            followUpQuestions: [
              {
                "question": "Why choose **Server-Sent Events (SSE)** over WebSockets for AI token streaming & notifications?",
                "answer": "SSE works natively over standard HTTP/2 Load Balancers, provides built-in `Last-Event-ID` automatic browser reconnection, and needs zero custom bidirectional socket upgrade state."
              },
              {
                "question": "How does **DataLoader** fix GraphQL's N+1 Database catastrophe?",
                "answer": "DataLoader batches all nested field resolver keys collected within one microtask tick (`authorIds = [1, 5, 9]`) into a single `WHERE id IN (...)` query + per-request memoization!"
              }
            ],
            relatedTopics: [
              { title: "REST vs gRPC Inter-Service Trade-offs", id: "ms-com-1" },
              { title: "Design WhatsApp / Chat App HLD", id: "sd-hld-case-11" }
            ]
          }
        },
        {
          id: "sd-net-5",
          question: "Explain the roles and failure boundaries of an **API Gateway**, **Service Discovery Registry**, and **Sidecar Service Mesh (Envoy/Istio)**.",
          difficulty: "Medium",
          frequency: 4,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "An API Gateway guards external north-south traffic with TLS, auth, and rate limiting. Inside the cluster, Service Discovery maps service names to live pod IPs, while a Service Mesh uses sidecar proxies to handle mTLS, retries, and tracing for internal east-west calls.",
            whyItExists:
              "Routing internal microservice calls back out through the public API Gateway adds unnecessary latency hops and turns the gateway into a cluster-wide bottleneck. Without decoupled discovery and local token verification, an Auth Service or control-plane outage can bring down every service at once.",
            whatItIs:
              "1. **North-South Edge (API Gateway)**: Terminates public TLS, validates JWT signatures locally using cached JWKS public keys, enforces edge rate limits, and routes external requests (`/v1/orders`) to backend services.\n2. **East-West Addressing (Service Discovery)**: Registries like `CoreDNS`, `Consul`, or `Eureka` track ephemeral container IPs so `OrderService` can call `payment-svc` by logical name as pods autoscale or restart.\n3. **East-West Traffic Management (Service Mesh)**: Tools like Istio or Linkerd run an out-of-process **Envoy sidecar** beside each pod to handle internal **mTLS** certificate rotation, L7 gRPC load balancing, retries, circuit breaking, and distributed tracing across polyglot services.\n4. **Control Plane vs Data Plane Resilience**: If the Istio or Discovery control plane briefly goes offline, Envoy sidecars keep routing traffic normally using their cached endpoint snapshots—preventing a single point of failure.",
            mentalModel:
              "The API Gateway is airport customs handling external arrivals (North-South). Service Discovery is the air-traffic directory tracking which runway each plane occupies. A Service Mesh is a dedicated co-pilot riding alongside every service to handle encryption, retries, and telemetry (East-West).",
            flowDiagram: {
              title: "North-South API Gateway vs East-West Service Mesh Boundaries",
              subtitle: "Keeping internal RPCs fast and mTLS-encrypted inside the cluster",
              steps: [
                { step: 1, title: "North-South: Client -> CDN/WAF -> API Gateway", desc: "Gateway terminates public TLS, validates cached JWKS JWTs, & applies edge rate limits", icon: "🚪" },
                { step: 2, title: "East-West: Pod A -> Envoy Sidecar -> Pod B Sidecar", desc: "Resolves Endpoints from Discovery/Control Plane, wraps mTLS + L7 gRPC LB + OTel traceparent", icon: "🕸️", highlight: true }
              ]
            },
            codeDemo: {
              language: "text",
              code: `# North-South (Client -> Cluster Edge):
Client -> CDN -> WAF/L4 NLB -> API Gateway (Auth, Rate Limit, BFF Routing) -> Service A

# East-West (Service A -> Service B inside Cluster):
Service A -> [Envoy Sidecar A] ==(mTLS + L7 gRPC LB + Retry)==> [Envoy Sidecar B] -> Service B
   ^-- Controlled asynchronously by Istio Control Plane / K8s Endpoints (NEVER SPOF!)`,
              explanation:
                "Notice: if a Service Discovery control plane or Istio Control Plane goes briefly offline, existing data-plane Envoy sidecars **continue routing cleanly using cached endpoint snapshots**!"
            },
            tradeoffs:
              "• **Sidecar Resource Tax**: Running an Envoy sidecar adds ~50–100 MB of RAM and a ~1–2 ms proxy hop per pod—small clusters (< 20 services) often do fine with Kubernetes Services and app-level Resilience4j.\n• **Ambient Mesh Alternative**: Sidecar-less meshes like Istio Ambient Mesh move mTLS into a shared per-node `ztunnel` daemon to cut per-pod memory overhead.",
            usedInProduction:
              "Lyft invented Envoy; Uber, Airbnb, and Google Cloud rely on API Gateway edges + Envoy/gRPC-xDS East-West meshes.",
            importantTakeaways: [
              "Never create a **Service-to-Service circular bottleneck** by forcing East-West traffic through the external edge API Gateway.",
              "Ensure Gateway caches JWKS public keys locally—if Gateway calls Auth Service synchronously on EVERY request, Auth becomes a catastrophic SPOF!"
            ],
            followUpQuestions: [
              {
                "question": "How do Envoy / API Gateways prevent an Auth Service blip from causing a 100% outage?",
                "answer": "Validate asymmetric **JWKS-signed JWTs locally in-process** at the Gateway (caching JWKS keys cleanly in memory with background refresh) rather than making a synchronous `/introspect` RPC per API call."
              },
              {
                "question": "What is Istio **Ambient Mesh** solving compared to classic Sidecar Proxies?",
                "answer": "Removing per-pod Envoy sidecar containers into shared per-node `ztunnel` (mTLS) + optional namespace L7 waypoints slashes memory/CPU sidecar tax across large clusters."
              }
            ],
            relatedTopics: [
              { title: "Eureka vs Kubernetes Service Discovery", id: "ms-phase1-discovery-internals" },
              { title: "OAuth2, JWT & Zero-Trust mTLS", id: "ms-sec-1" }
            ]
          }
        }
      ]
    }
  ]
};

export const sdDeepTechExpansions: Question[] = [
  {
    id: "sd-db-extra-1",
    question: "Compare **B+ Tree vs LSM-Tree Storage Engines**, **Composite Index Leftmost Prefix Rules**, and **Strategic Denormalization**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "B+ Trees update balanced disk pages in place for fast, predictable reads, while LSM-Trees buffer writes sequentially in memory and merge sorted files later for high write throughput. Composite SQL indexes follow the leftmost prefix rule, so equality columns must come before range filters.",
      whyItExists:
        "Write-heavy workloads like chat logs or telemetry stall on B+ Tree random page rewrites, whereas read-heavy relational queries suffer tail-latency spikes if an LSM-Tree must scan uncompacted disk files. Misordering columns in a composite SQL index also silently triggers full table scans.",
      whatItIs:
        "1. **B+ Tree Storage Engine (PostgreSQL, MySQL InnoDB)**: Stores sorted keys in fixed 8KB–16KB disk pages inside a shallow balanced tree (usually 3–4 hops for millions of rows). Reads are fast and predictable, while writes update pages in place plus a Write-Ahead Log (WAL), creating random disk I/O.\n2. **LSM-Tree Storage Engine (Cassandra, RocksDB, ScyllaDB)**: Appends writes sequentially to a WAL and an in-memory sorted **MemTable**. Once full, the MemTable flushes as an immutable sorted **SSTable** file, and background **Compaction** merges SSTables later—converting random writes into sequential disk speed.\n3. **Composite Index Leftmost Prefix Rule**: For an index on `(tenant_id, status, created_at)`, B+ Tree pages sort first by `tenant_id`, then `status`, then `created_at`. Always put **Equality (`=`)** columns before **Range (`>`, `BETWEEN`)** columns; filtering only on `status = 'PAID'` skips the leftmost `tenant_id` prefix and falls back to a full scan.\n4. **Strategic Denormalization**: Duplicating fields like `author_name` inside `posts` eliminates slow cross-shard `JOIN`s on reads, trading write-time async updates (via Outbox/Kafka) when a user renames their profile.",
      internalWorking:
        "1. **How Bloom Filters Save LSM Reads**: Reading an LSM-Tree checks the MemTable and then SSTables from newest to oldest. Each SSTable keeps a compact in-memory **Bloom Filter** bitset that answers 'this key is definitely NOT in this file' in `O(1)` RAM, skipping unnecessary SSD seeks.\n2. **Covering Indexes (`INCLUDE`)**: Including selected columns inside the index leaf (`CREATE INDEX ... ON orders(user_id) INCLUDE (total)`) lets Postgres satisfy queries via an **Index-Only Scan** without touching table heap pages.",
      mentalModel:
        "A B+ Tree is a neatly alphabetized library shelf—fast to find any book, slower when random inserts force shifting heavy shelves. An LSM-Tree drops new receipts onto a desk inbox (MemTable) instantly and sorts them into clean yearly binders every night (Compaction).",
      comparisonTable: {
        title: "B+ Tree (OLTP RDBMS) vs LSM-Tree (Write-Heavy NoSQL)",
        headers: ["Metric", "B+ Tree (Postgres / InnoDB)", "LSM-Tree (Cassandra / RocksDB)"],
        rows: [
          ["Write Pattern", "In-place random 8KB/16KB page rewrite + WAL", "Sequential memory MemTable + append WAL (ultra-fast writes!)"],
          ["Read Pattern", "Deterministic ~3–4 tree hops (`O(log N)`)", "MemTable + Bloom Filters across N SSTable levels (higher tail read latency)"],
          ["Amplification", "Higher **Write Amplification** (full page rewrites)", "Higher **Read & Space Amplification** (background Compaction CPU/SSD wear)"],
          ["Best Fit", "Financial transactions, heavy point/range queries", "Time-series, logging, chat history, IoT high ingest"]
        ]
      },
      codeDemo: {
        language: "sql",
        code: `-- Composite Index Rule: Order columns by Equality (=) BEFORE Range (>, <, BETWEEN)!
CREATE INDEX idx_orders_lookup ON orders (tenant_id, status, created_at DESC);

-- FAST (Index Seek + Covering Scan):
SELECT id, total FROM orders WHERE tenant_id = 42 AND status = 'PAID' AND created_at >= '2026-12-01';

-- SLOW (Full Table/Index Scan — skips leftmost prefix tenant_id!):
SELECT id, total FROM orders WHERE status = 'PAID';`,
        explanation:
          "Putting a range column (`created_at > ...`) BEFORE an equality column (`status = 'PAID'`) stops B+ Tree narrow seeking right at the range column! Always order **Equality -> Sort/Range** (and add `INCLUDE (total)` for **Index-Only Covering Scans**)."
      },
      tradeoffs:
        "• **B+ Tree vs LSM Amplification**: B+ Trees pay higher **Write Amplification** rewriting 16KB pages, while LSM-Trees pay higher **Read & Space Amplification** and compaction CPU spikes.\n• **Denormalization Cost**: Copying `author_name` speeds up feed reads, but requires reliable async CDC/Kafka fan-out when the source record changes.",
      usedInProduction:
        "Discord migrated trillions of chat messages onto ScyllaDB (LSM-Tree C++) while keeping core billing/users on PostgreSQL (B+ Tree).",
      importantTakeaways: [
        "**LSM-Tree + Bloom Filters** win massive write ingestion; **B+ Tree** wins predictable read P99 and zero compaction storms.",
        "Composite SQL Indexes obey the **Leftmost Prefix Rule** (`Equality columns first, Range column last`)."
      ],
      followUpQuestions: [
        {
          "question": "How do **Bloom Filters** speed up reads inside LSM-Tree storage engines like Cassandra & RocksDB?",
          "answer": "Each SSTable maintains a tiny in-memory Bloom Filter answering **'Definitely NOT in this SSTable'** in O(1) RAM—avoiding expensive SSD seeks across old immutable SSTables!"
        },
        {
          "question": "What is a **Covering Index (`INCLUDE`)** and why does it double read throughput?",
          "answer": "Including all `SELECT` columns inside the index leaf (`CREATE INDEX ... ON orders(user_id) INCLUDE (total, status)`) lets Postgres return results directly via an **Index-Only Scan** skipping random heap page lookups!"
        }
      ],
      relatedTopics: [
        { title: "Database Sharding & Consistent Hashing", id: "hld-db-1" },
        { title: "Design Logging & Monitoring Platform", id: "sd-hld-case-24" }
      ]
    }
  },
  {
    id: "sd-cache-extra-1",
    question: "Master All 5 **Caching Patterns** (`Cache-Aside`, `Read-Through`, `Write-Through`, `Write-Back`, `Write-Around`) + **Cache Stampede, Penetration, Avalanche & Hot Key** Defenses.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Caching strategies trade read freshness for write speed: Cache-Aside loads lazily on misses, Write-Through updates cache and DB together, and Write-Back batches DB writes asynchronously. Production caches must also defend against Stampedes, Penetration, Avalanches, and Hot Keys.",
      whyItExists:
        "Simply placing Redis in front of a database fails under production load when a popular key expires and thousands of requests stampede the database at once, or when bots query nonexistent IDs. Updating the cache in the wrong order also creates stale data races that linger until keys expire.",
      whatItIs:
        "1. **The 5 Read/Write Caching Patterns**:\n• **Cache-Aside (Lazy Loading)**: Application checks cache first; on a miss it reads the DB and populates cache (standard Redis pattern).\n• **Read-Through**: The cache library itself fetches from the DB on a miss, keeping application code simple.\n• **Write-Through**: Every write updates cache and DB synchronously together—stronger read consistency, slower writes.\n• **Write-Back (Write-Behind)**: Writes update cache only and acknowledge immediately while a worker flushes batched updates to the DB asynchronously (blazing fast writes, risks data loss if the cache node crashes).\n• **Write-Around**: Writes go straight to the DB, bypassing cache so one-off cold logs do not evict hot items.\n2. **Safe Invalidation Order**: Always **update the DB first, then delete the cache key** after commit (or invalidate via Debezium CDC binlogs). Updating cache before DB or overwriting cache values can let slower concurrent threads write stale v1 data over fresh v2 data.\n3. **The 4 Production Failure Defenses**:\n• **Cache Stampede**: When a hot key expires and 10,000 callers hit the DB together, coalesce requests with **Singleflight**, a distributed mutex lease, or **XFetch** early probabilistic refresh.\n• **Cache Penetration**: When requests query missing IDs (`id = -999`), block nonexistent keys with a **Bloom Filter** and cache `NULL` placeholders with a short 60s TTL.\n• **Cache Avalanche**: Prevent mass simultaneous expiry by adding **Random Jitter** (`TTL + random(0..300s)`).\n• **Hot Key**: Protect a single Redis shard from celebrity traffic spikes using a 2-tier **L1 local Caffeine cache** (short 5s TTL) or key salting (`key#0..N`).",
      internalWorking:
        "1. **Why Overwriting Cache Races**: If Thread A writes DB `v1`, pauses before `cache.set(v1)`, and Thread B writes DB `v2` + `cache.set(v2)`, Thread A wakes up and overwrites the cache with stale `v1`. Deleting the cache key after DB commit eliminates that overwrite.\n2. **Singleflight / Request Coalescing**: Only the first goroutine/thread on a cache miss queries the database; the other 9,999 concurrent callers await the same in-flight future and share the result.",
      mentalModel:
        "Cache-Aside is a chef checking the pantry before running to the grocery store. Write-Back is jotting orders on a notepad and updating the main ledger every five minutes—super fast, unless the notepad catches fire. A Stampede is 10,000 shoppers rushing the same empty aisle the exact second a coupon expires.",
      comparisonTable: {
        title: "Caching Failure Modes & Exact Engineering Fixes",
        headers: ["Failure Mode", "Root Cause", "Exact Production Defense"],
        rows: [
          ["Cache Stampede / Thundering Herd", "Popular key TTL expires -> 10,000 threads query DB at once", "**Singleflight** request coalescing, distributed mutex lease, probabilistic early refresh (`XFetch`)"],
          ["Cache Penetration", "Malicious/buggy requests for non-existent IDs (`id=-999`) miss cache AND miss DB endlessly", "**Bloom Filter** in front of DB + Cache `NULL` placeholder with short 60s TTL"],
          ["Cache Avalanche", "100k keys seeded at deploy share identical TTL -> expire together -> DB collapses", "Add **Random Jitter** (`TTL + random(0..300s)`), HA Redis Cluster, Circuit Breaker"],
          ["Hot Key Problem", "1 viral tweet/celebrity hashes to 1 single Redis shard saturating its 100k RPS NIC", "**2-Tier Cache** (L1 local Caffeine 5s TTL + L2 Redis) OR replicate key with shard suffix `k#1..k#8`"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Correct Cache-Aside Write Invalidation Order (Prevents Stale Races!):
# BAD: Delete Cache FIRST, then Update DB (Concurrent Reader reads old DB before commit & re-poisons Cache!)
# GOOD:
# 1. Update Database FIRST -> commit transaction!
# 2. Delete (Invalidate) Cache Key AFTER commit (or stream DB binlog via Debezium -> Redis!)
# 3. Always set a bounded TTL (e.g., 15m + jitter) as ultimate self-healing safety net!`,
        explanation:
          "Updating DB first and **deleting** (rather than updating) the cache key—paired with CDC/Debezium binlog invalidation for mission-critical views—eliminates out-of-order concurrent write races."
      },
      tradeoffs:
        "• **Write-Back Durability Risk**: `Write-Back` excels for high-volume counters like video views, but should never hold financial balances unless backed by a persistent WAL.\n• **L1 Local Cache Staleness**: Adding an in-process L1 Caffeine tier solves Redis Hot Keys cleanly, at the cost of a few seconds of inconsistency across pods until the short L1 TTL expires.",
      usedInProduction:
        "Meta `TAO` / Memcache uses **Lease tokens** against Cache Stampedes; Netflix **EVCache** and DoorDash add **L1 Caffeine + L2 Redis** with randomized TTL jitter.",
      importantTakeaways: [
        "**Stampede** = hot key expires (`Singleflight`/mutex); **Penetration** = nonexistent key floods DB (`Bloom Filter + null cache`); **Avalanche** = bulk expiry/outage (`TTL Jitter`); **Hot Key** = single shard overload (`L1 Caffeine + Key Replication`).",
        "Prefer **Update DB -> Delete Cache** (plus CDC binlog for strong consistency) over blindly overwriting cache."
      ],
      followUpQuestions: [
        {
          "question": "Why does `Write-Through` + `Cache-Aside` race cleanly vs `Update DB -> Overwrite Cache`?",
          "answer": "If Thread A writes DB v1 then pauses before `cache.set(v1)`, and Thread B writes DB v2 + `cache.set(v2)`, when A wakes up it overwrites Cache with stale **v1** permanently! **Deleting** the key after DB commit + Debezium CDC avoids stale overwrite races."
        },
        {
          "question": "How does **XFetch (Probabilistic Early Expiration)** prevent Stampedes without distributed locks?",
          "answer": "As a hot key approaches expiry, individual reads stochastically recompute ahead of TTL with probability increasing near `ttl_end`—refreshing seamlessly in the background BEFORE 10k callers expire simultaneously."
        }
      ],
      relatedTopics: [
        { title: "Design a Distributed Cache (Redis Cluster)", id: "sd-hld-case-8" },
        { title: "Redis Eviction Policies (LRU vs LFU)", id: "hld-cache-2" }
      ]
    }
  },
  {
    id: "sd-msg-extra-1",
    question: "Compare **Message Queue (Point-to-Point / RabbitMQ)** vs **Event Log / Pub-Sub (Kafka)**, and how to guarantee **Ordering, Retries/DLQ & Idempotent Consumers**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Task queues like RabbitMQ and SQS route individual jobs to competing workers and delete messages after acknowledgment. Distributed event logs like Kafka store ordered, partitioned streams for days so multiple consumer groups can read independently and replay history.",
      whyItExists:
        "Deploying Kafka for simple background email jobs adds unnecessary partition overhead, while a basic task queue prevents downstream analytics or fraud services from replaying historical events. Without partition keys, non-blocking retries, and idempotent consumers, a single bad message or duplicate delivery breaks processing.",
      whatItIs:
        "1. **Point-to-Point Task Queues (RabbitMQ, AWS SQS)**: Producers push discrete tasks, competing consumers pull and process them, and each message is deleted once acknowledged (`ACK`). Best for elastic worker jobs, per-message delays, and flexible routing.\n2. **Distributed Event Logs (Kafka, Pulsar)**: Appends events to immutable, disk-backed **Partitions** retained for days or months. Multiple independent **Consumer Groups** (Billing, Analytics, Fraud) track their own read `offset` and can rewind to replay history.\n3. **Ordering via Partition Keys**: Kafka guarantees strict FIFO order only **within a single partition**. Passing `partitionKey = orderId` hashes all events for `order-42` into the same partition while other orders run in parallel across other partitions.\n4. **Non-Blocking Retries & Dead Letter Queue (DLQ)**: Never call `Thread.sleep()` inside a consumer loop—blocking exceeds `max.poll.interval.ms` and stalls the partition. Instead, publish transient failures to a delayed retry topic (`orders.retry.10s`) and route poison messages after bounded retries to `orders.DLQ`.\n5. **Idempotent Consumers**: Because networks deliver messages **At-Least-Once**, deduplicate retries using a unique `eventId` in a DB (`INSERT INTO processed_events(id) ON CONFLICT DO NOTHING`) or Redis `SETNX`.",
      internalWorking:
        "1. **Partition-to-Consumer Mapping**: Inside a single Kafka Consumer Group, at most one consumer reads a given partition at a time—meaning max parallelism equals the topic's partition count.\n2. **Why Inline Retries Cause Rebalances**: If a consumer pauses too long retrying a failing message inline, the broker assumes the consumer died (`max.poll.interval.ms`), triggers a Consumer Group rebalance, and redelivers the poison message to another pod.",
      mentalModel:
        "RabbitMQ/SQS is an office inbox tray: once a worker completes a slip and marks it done, it goes in the shredder. Kafka is a 7-day security-camera tape: Order Service, Analytics, and Fraud can all watch the exact same tape independently at their own timestamp.",
      comparisonTable: {
        title: "RabbitMQ / SQS vs Apache Kafka",
        headers: ["Dimension", "Task Queue (RabbitMQ / AWS SQS)", "Distributed Log (Apache Kafka)"],
        rows: [
          ["Retention After Ack", "Deleted immediately on `ACK`", "Retained by time/size (`7 days`) — **Replayable!**"],
          ["Scaling Consumers", "Competing workers pull any message effortlessly", "Strict **1 Consumer per Partition** inside 1 Consumer Group"],
          ["Ordering Guarantee", "Broken if multiple workers pull 1 queue (use SQS FIFO `MessageGroupId`)", "Strict FIFO **within each Partition** (`key = entityId`)"],
          ["Throughput Sweet Spot", "Tens of thousands msg/sec; rich per-message routing/TTL", "Millions msg/sec via sequential disk + zero-copy Page Cache"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Non-Blocking Retry + DLQ Pattern in Event-Driven Systems:
[orders.events] -> Consumer fails transient error -> Publish to [orders.retry.10s]
  -> Fails 3 times -> Route to [orders.DLQ] + PagerDuty Alert!
# Crucially: DO NOT Thread.sleep() inside the main Kafka consumer loop (stops entire partition + triggers rebalance!)`,
        explanation:
          "Never block a Kafka consumer thread longer than `max.poll.interval.ms` (default 5 min) retrying inline—push transient failures to staged delay/retry topics so healthy events on that partition keep flowing."
      },
      tradeoffs:
        "• **Hot Partition Bottleneck**: Keying by `tenantId` preserves order, but one viral enterprise tenant can saturate Partition #3 while others sit idle—mitigate with sub-key salting (`tenant#0..3`) or isolated VIP topics.\n• **Operational Weight**: SQS/RabbitMQ scale competing workers effortlessly without pre-sizing partition counts, whereas Kafka shines for high-throughput replayable event streams.",
      usedInProduction:
        "Uber uses Kafka for real-time trip/surge telemetry + tiered non-blocking retry topics (`uForwarder`); background transactional webhooks and thumbnail jobs fit cleanly on AWS SQS.",
      importantTakeaways: [
        "Pick **Kafka** when you need replayability, multi-subscriber fan-out, stream processing, or millions/sec ordered throughput; pick **SQS/RabbitMQ** for classic elastic job-worker queues.",
        "Always pair `At-Least-Once` delivery with an **Idempotent Consumer** (`INSERT INTO processed_events(id) ON CONFLICT DO NOTHING`)."
      ],
      followUpQuestions: [
        {
          "question": "How do you guarantee strict ordering when scaling beyond 1 consumer?",
          "answer": "Partition by entity key (`partition = hash(orderId) % N`)—all events for `order-42` hit Partition #3 processed sequentially by 1 consumer, while `order-43` runs concurrently on Partition #7!"
        },
        {
          "question": "What if a hot tenant (`tenant_mega`) saturates Partition #3 while all other partitions sit empty?",
          "answer": "Use **Sub-Key Sharding** (`tenant_mega#0..#3` when order doesn't span all events globally) or isolate VIP noisy tenants onto dedicated topics."
        }
      ],
      relatedTopics: [
        { title: "Kafka Internals, ISR & Exactly-Once", id: "ms-phase1-kafka-internals" },
        { title: "Event Ordering & Backpressure", id: "ms-com-8" }
      ]
    }
  },
  {
    id: "sd-dist-extra-1",
    question: "Explain **Distributed Clocks** (`NTP Drift`, `Lamport Timestamps`, `Vector Clocks`, Google `TrueTime`), **Dynamo Quorums (`R + W > N`)**, and **Split-Brain Prevention**.",
    difficulty: "Hard",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Physical clocks drift and can jump backward, so distributed systems use Lamport clocks, Vector Clocks, or bounded TrueTime to establish event order. Quorum replication sets `R + W > N` so reads overlap the latest write, while Raft terms and fencing tokens prevent split-brain.",
      whyItExists:
        "Ordering distributed writes using `System.currentTimeMillis()` under Last-Write-Wins silently drops user updates whenever server clocks skew over NTP. Likewise, a leader frozen during a long garbage-collection pause can wake up and overwrite newer data unless storage enforces monotonic fencing tokens.",
      whatItIs:
        "1. **Why Physical Wall Clocks Fail**: NTP clocks drift by 10–250ms and can step backward on leap seconds or clock resets—never trust wall-clock timestamps to order distributed concurrency.\n2. **Logical & Bounded Time Models**:\n• **Lamport Clocks**: Monotonic logical counters proving causal order (`A -> B` implies `L(A) < L(B)`), though they cannot tell if two events were truly concurrent.\n• **Vector Clocks**: Maintain a counter per node (`[node1:2, node2:1]`) so incomparable vectors explicitly detect **concurrent conflicting writes** (Dynamo shopping carts).\n• **Google TrueTime**: Pairs GPS and atomic clocks to bound uncertainty `ε < 7ms`, waiting out `commit-wait` to guarantee global external consistency in Spanner.\n3. **Dynamo Quorum Math (`R + W > N`)**: Across `N` replicas, requiring write quorum `W` plus read quorum `R` to exceed `N` (such as `N=3, W=2, R=2`) ensures at least one read node holds the latest write. Background **Read Repair** and **Merkle Trees** sync any stale replicas.\n4. **Split-Brain & Fencing Tokens**: Run consensus clusters with odd sizes (`2F + 1`, like 3 or 5 nodes) so only one majority partition can elect a leader. Pass a monotonically increasing **Fencing Token** (like a Raft Term) on every storage write so slow stale leaders are rejected.",
      internalWorking:
        "1. **Fencing Token Trace**: Client A acquires Lock Token `#33`, then stalls for 15 seconds in a JVM Stop-the-World GC pause. The lease expires and Client B acquires Token `#34` and writes to storage. When Client A wakes up and sends its write with Token `#33`, the storage layer rejects it because `33 < highestSeenToken (34)`.\n2. **Merkle Tree Anti-Entropy**: Replicas exchange compact hash trees of key ranges rather than full datasets, pinpointing and repairing only divergent keys.",
      mentalModel:
        "NTP wall clocks are cheap wristwatches running slightly fast or slow—don't judge who finished first by looking at them. Vector Clocks give each node its own tally sheet so offline edits never silently erase each other. Quorum `R + W > N` means if 2 of 3 judges sign a ruling (`W=2`) and you ask any 2 judges (`R=2`), at least 1 was in the room.",
      comparisonTable: {
        title: "Distributed Time & Ordering Models",
        headers: ["Mechanism", "What It Proves", "Detects Concurrent Conflicts?", "Real-World User"],
        rows: [
          ["Physical Clock (NTP)", "Approximate wall time (±10–250ms skew!)", "No (LWW silently drops concurrent writes)", "Logs & approximate TTLs only"],
          ["Lamport Clock (HL)", "If `A -> B` causally, `C(A) < C(B)`", "No (cannot distinguish `A||B` concurrency)", "Monotonic distributed sequence versions"],
          ["Vector Clock", "Exact causal happened-before vs concurrency", "**Yes** (incomparable vectors = conflict!)", "Amazon Dynamo Carts, Riak, CRDTs"],
          ["TrueTime (GPS+Atomic)", "Strict physical time interval `[earliest, latest]`", "Serializes globally via commit-wait", "Google Spanner (`External Consistency`)"]
        ]
      },
      codeDemo: {
        language: "text",
        code: `# Tunable Dynamo Quorum Examples (N = 3 Replicas):
# Strong Quorum Consistency: W = 2, R = 2 -> (2 + 2 = 4 > 3)! Survives 1 dead node!
# Ultra-Fast Writes (Eventual): W = 1, R = 3 (or R = 1, sloppy quorum with Read Repair + Merkle Tree Anti-Entropy)
# Edge Case Trap: Even with R + W > N, a partial sloppy write + concurrent read can still hit stale data without Version/Read-Repair!`,
        explanation:
          "Pair quorum reads with **Read Repair** (coordinator fixes stale responder asynchronously) and background **Merkle Tree Anti-Entropy** to sync quiet replicas."
      },
      tradeoffs:
        "• **Quorum Latency vs Availability**: Strong quorum (`W=2, R=2` on `N=3`) survives 1 dead node safely, whereas `W=1` boosts write speed during partitions at the cost of temporary stale reads resolved via Hinted Handoff and Read Repair.\n• **Fencing Storage Requirement**: Distributed locks (even Redlock) cannot guarantee mutual exclusion unless the downstream storage engine actually validates monotonic Fencing Tokens.",
      usedInProduction:
        "Kafka KRaft, etcd, Consul, and CockroachDB use **Raft** (`2F + 1` nodes tolerating `F` crashes) + monotonically increasing Raft **Terms** as Fencing Tokens to prevent Split-Brain permanently.",
      importantTakeaways: [
        "NEVER use `System.currentTimeMillis()` for distributed concurrency ordering—use **monotonic sequence tokens**, **Raft Terms**, **HLTs**, or **UUIDv7**.",
        "To survive `F` crash failures cleanly without Split-Brain, run **`2F + 1`** consensus nodes (3 nodes survive 1 failure; 5 nodes survive 2)."
      ],
      followUpQuestions: [
        {
          "question": "How do Amazon Dynamo / Cassandra fix divergence if `W=1` accepts writes during a Sloppy Quorum?",
          "answer": "Via **Hinted Handoff** (temporary node forwards missed writes once home node recovers), **Read Repair** (on read conflict), and background **Merkle Tree Anti-Entropy** sync!"
        },
        {
          "question": "Why can't `Redlock` (Redis distributed lock) alone guarantee storage mutual exclusion without a **Fencing Token**?",
          "answer": "If Client A acquires lock #33, freezes for a 15-second JVM GC pause (while lock expires and Client B acquires lock #34), Client A wakes up and overwrites storage unless Storage rejects tokens `< 34`!"
        }
      ],
      relatedTopics: [
        { title: "Consensus: Raft vs Paxos", id: "dist-cap-2" },
        { title: "Distributed Locks & Fencing Tokens", id: "dist-lock-1" }
      ]
    }
  }
];

export const sdSecurityReliabilityCategory: Category = {
  id: "sd-security-reliability",
  title: "Security, DDoS, High Availability & Disaster Recovery",
  icon: "🔐",
  subTopics: [
    {
      id: "sd-security-ha-dr",
      title: "API Security, Encryption, Rate Limiting/DDoS & Disaster Recovery (RPO/RTO)",
      questions: [
        {
          id: "sd-sec-rel-1",
          question: "Design End-to-End **API Security & DDoS Protection** across layers: Edge L3/L4/L7 Defenses, **OAuth2/JWT**, **Encryption at Rest vs In Transit**, and **Secrets Rotation**.",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "Defense-in-depth protects APIs across four layers: edge DDoS and rate limiting, short-lived JWT and OAuth2 identity checks, TLS 1.3 and envelope encryption for data, and dynamic secrets rotation via Vault or KMS.",
            whyItExists:
              "Relying solely on HTTPS leaves systems vulnerable to L7 credential stuffing, SQL injection, leaked database backups, and hardcoded secrets in repositories. Stacking edge filtering, local token verification, and KMS envelope encryption ensures no single failure exposes user data.",
            whatItIs:
              "1. **Ring 1 — Edge L3/L4/L7 Protection**: BGP Anycast and SYN cookies absorb volumetric L3/L4 floods, a **WAF** blocks SQLi/XSS payloads, and Redis/Envoy Token-Bucket rate limiters stop L7 scraping and credential stuffing.\n2. **Ring 2 — Identity (AuthN & AuthZ)**: Issue short-lived asymmetric **JWTs** (`RS256` or `EdDSA`) so the API Gateway validates signatures locally against cached JWKS public keys without hitting Auth Service on every call, enforcing OAuth2 scopes and RBAC/ABAC downstream.\n3. **Ring 3 — Data In Transit & At Rest**: Encrypt client traffic with **TLS 1.3** and internal service calls with **mTLS**. At rest, use **Envelope Encryption**: encrypt payloads locally with a fast random 256-bit Data Encryption Key (**DEK**), wrap only that 32-byte DEK with a **KMS** Master Key, and store `[Ciphertext + EncryptedDEK]` together.\n4. **Ring 4 — Secrets Rotation**: Lease dynamic short-lived database credentials from HashiCorp Vault or AWS Secrets Manager rather than storing static secrets in Git or config files.",
            mentalModel:
              "Think of a layered fortress: a moat and drawbridge (Anycast + WAF) stop attacks before they reach the gate, passports (JWTs) verify clearance, armored trucks (TLS 1.3 + mTLS) protect corridors, and safety deposit boxes use dual-key Envelope Encryption (KMS unlocking per-record DEKs).",
            flowDiagram: {
              title: "4-Ring API Security, DDoS Mitigation & Envelope Encryption Flow",
              subtitle: "Defense-in-depth from internet edge down to KMS-encrypted storage",
              steps: [
                { step: 1, title: "Ring 1 Edge: Anycast + WAF + Redis Token-Bucket", desc: "Absorbs L3/L4 floods & L7 bots before hitting compute", icon: "🌐" },
                { step: 2, title: "Ring 2 Identity: TLS 1.3 + Signed JWT / OAuth2 Scopes + mTLS", desc: "Authenticates caller & authorizes service-to-service traffic", icon: "🪪", highlight: true },
                { step: 3, title: "Ring 3 Storage: Envelope Encryption (AES-256 DEK + KMS CMK)", desc: "Encrypts data locally with fast DEK wrapped by rotatable KMS Master Key", icon: "🔐" }
              ]
            },
            codeDemo: {
              language: "text",
              code: `# Envelope Encryption Pattern (KMS + Data Encryption Key):
# 1. Generate local random 256-bit DEK (Data Encryption Key) in memory
# 2. Encrypt 10MB file / PII row swiftly with AES-256-GCM(DEK) -> fast local CPU!
# 3. Ask AWS KMS / Vault to encrypt ONLY the 32-byte DEK using KMS CMK -> EncryptedDEK
# 4. Store [Ciphertext + EncryptedDEK] together; wipe plaintext DEK from RAM!
# Benefit: Zero large payload trips over KMS network AND effortless Master Key rotation!`,
              explanation:
                "Envelope encryption keeps PII safe even if a `.bak` database snapshot leaks onto S3—without KMS IAM authorization to decrypt `EncryptedDEK`, the backup bytes are unreadable."
            },
            tradeoffs:
              "• **JWT Revocation vs Statelessness**: Stateless JWTs cannot be revoked instantly on logout—mitigate with short 5–15 minute Access JWTs, a compact Redis `jti` revocation list, or a BFF holding `HttpOnly` encrypted cookies.\n• **Envelope Encryption Speed**: Wrapping only a 32-byte DEK via KMS avoids sending megabytes over the network and lets you rotate a Master Key in seconds.",
            usedInProduction:
              "Stripe, FinTech systems, and AWS S3 Server-Side Encryption (`SSE-KMS`) rely on **Envelope Encryption**, WAF + Anycast DDoS shields, and **Vault dynamic DB leases**.",
            importantTakeaways: [
              "Always separate **In-Transit (`TLS 1.3 / mTLS`)** from **At-Rest (`AES-256 Envelope Encryption + KMS`)**.",
              "Protect against **L7 DDoS** using multi-key rate limiting (IP + `userId` + API Route) and Bot/CAPTCHA challenges at the edge."
            ],
            followUpQuestions: [
              {
                "question": "How does **Envelope Encryption** accelerate rotating a compromised Master Key?",
                "answer": "You only re-encrypt the tiny **32-byte encrypted DEKs** under the new KMS Master Key (seconds!) rather than re-encrypting petabytes of S3 objects or DB rows."
              },
              {
                "question": "Why combine **WAF + Edge Token Bucket + Proof-of-Work / CAPTCHA** against credential stuffing?",
                "answer": "Rate limiting by IP alone fails against residential botnets; layering velocity per `username/email` + WAF bot scoring isolates brute-force attempts cleanly."
              }
            ],
            relatedTopics: [
              { title: "BCrypt, Refresh Token Rotation & OIDC", id: "sb-phase1-sec-pwd" },
              { title: "Design a Distributed Rate Limiter", id: "sd-hld-case-2" }
            ]
          }
        },
        {
          id: "sd-sec-rel-2",
          question: "Design **High Availability (HA)** and **Disaster Recovery (DR)**: Compare Multi-AZ vs Multi-Region Active-Active vs Pilot-Light, **`RPO` vs `RTO`**, and Health/Backup Verification.",
          difficulty: "Hard",
          frequency: 5,
          lastVerified: "2026-12-07",
          questionType: "Design-Based",
          answer: {
            quickAnswer:
              "RPO defines the maximum data loss you can tolerate in time, while RTO defines how quickly the system must recover after an outage. Multi-AZ protects against single-datacenter failures with zero data loss, whereas Multi-Region setups survive full regional blackouts.",
            whyItExists:
              "Treating replication as a complete disaster plan leaves teams exposed when a cloud region goes dark, a bad `DROP TABLE` replicates across every availability zone in milliseconds, or misconfigured Kubernetes liveness probes restart healthy pods into a cascading outage during a brief DB blip.",
            whatItIs:
              "1. **Core Metrics (`RPO` vs `RTO`)**:\n• **RPO (Recovery Point Objective)**: Maximum tolerable data loss measured in time (`RPO = 0` means zero lost committed writes via sync replication; `RPO = 15m` via async log shipping).\n• **RTO (Recovery Time Objective)**: Maximum tolerable downtime until service returns (`RTO < 30s` for Active-Active vs hours for Backup & Restore).\n2. **Multi-AZ vs Multi-Region Tiers**:\n• **Multi-AZ (Sync `< 2ms` replication across 3+ zones)**: Protects against rack, power, or single-datacenter failures with `RPO = 0`.\n• **Backup & Restore**: Cheapest regional option, hours of RTO.\n• **Pilot Light / Warm Standby**: Async WAL shipping keeps a scaled-down replica ready to promote in 5–20 minutes.\n• **Multi-Region Active-Active**: Every region serves live traffic (`RTO < 10s`), using geo-pinned Home Regions or CRDTs to resolve concurrent writes.\n3. **Operational Guardrails**: Check DB connectivity only in Kubernetes **Readiness** probes (never **Liveness** probes, or a brief DB failover restarts every pod), maintain immutable air-gapped **WORM backups** against ransomware or accidental drops, and run regular DR GameDays.",
            mentalModel:
              "RPO is how many minutes have passed since you last hit Ctrl+S (how much work you lose). RTO is how long it takes a replacement laptop to boot up and get you back online.",
            comparisonTable: {
              title: "Disaster Recovery & Multi-Region Topologies",
              headers: ["Topology", "Target RPO", "Target RTO", "Cost & Engineering Complexity"],
              rows: [
                ["Backup & Restore (Cold)", "Hours (last snapshot)", "Hours (provision infra + restore)", "Lowest cost (1x); internal/batch tools"],
                ["Pilot Light / Warm Standby", "Seconds – Minutes (async WAL stream)", "5–20 minutes (promote + scale up)", "Moderate cost; solid balance for Tier-1 SaaS"],
                ["Multi-Region Active-Passive", "Seconds (async) or 0 (sync quorum)", "< 1–2 minutes (automated failover)", "~2x cost; verify no Split-Brain during DNS/LB flip"],
                ["Multi-Region Active-Active", "Near 0 (geo-pinned) or CRDT merge", "**Seconds** (edge LB routes around dead region)", "2x+ cost; hard conflict/data-residency challenges"]
              ]
            },
            codeDemo: {
              language: "text",
              code: `# Production HA/DR Guardrails Checklist:
# 1. Eliminate EVERY Single Point of Failure (N+1 redundancy across >= 3 Availability Zones!)
# 2. Liveness vs Readiness Probes:
#    - NEVER check downstream DB inside LivenessProbe! (DB hiccup restarts ALL healthy app pods -> death spiral!)
#    - Check DB/Kafka readiness ONLY inside ReadinessProbe (removes failing pod safely from Load Balancer).
# 3. Automated Monthly DR GameDays: Restore snapshot into isolated sandbox + simulate full AZ/Region blackhole!`,
              explanation:
                "Checking Postgres connectivity inside a Kubernetes `livenessProbe` turns a 5-second DB failover into a catastrophic cascading reboot storm across every app pod!"
            },
            tradeoffs:
              "• **Cross-Ocean `RPO = 0` Latency**: Synchronous consensus across continents (`us-east` <-> `eu-west`) adds ~80–150ms to every write—most global apps instead keep `RPO = 0` inside Multi-AZ and use async cross-region replication (`RPO < 5s`) or User Home-Region pinning.\n• **Active-Active Complexity**: Instant regional failover comes at ~2x infrastructure cost and requires careful conflict resolution.",
            usedInProduction:
              "Netflix **Chaos Kong** routinely evacuates live traffic out of an entire AWS Region (`us-east-1`) in minutes without user disruption; financial cores use **CockroachDB / Spanner** or **3-AZ Synchronous + Cross-Region Async DR**.",
            importantTakeaways: [
              "Define **`RPO`** (data loss) and **`RTO`** (recovery time) explicitly for every stateful Tier-1 service.",
              "**Multi-AZ** protects against rack/datacenter failures (`RPO = 0`); **Multi-Region** protects against full cloud-region blackouts.",
              "An **untested backup** is wishful thinking—automate restore drills and immutable/air-gapped WORM snapshots against ransomware!"
            ],
            followUpQuestions: [
              {
                "question": "Why does Active-Active Multi-Region require **Conflict Resolution (CRDT / Home Sharding)**?",
                "answer": "If User in London and User in NY write the same row simultaneously (~70ms speed-of-light RTT apart), asynchronous cross-region sync creates diverging states unless pinned by User Home Region or merged deterministically via CRDTs."
              },
              {
                "question": "What is an **Immutable / Air-Gapped WORM Backup** and why does `RPO = 0` not replace backups?",
                "answer": "Replication replicates accidental `DROP TABLE` or ransomware instantaneously across all 3 AZs (`RPO = 0` preserves corruption!)—only immutable point-in-time WORM snapshots allow time-travel recovery!"
              }
            ],
            relatedTopics: [
              { title: "HLD Fundamentals & Availability Nines", id: "sd-fund-1" },
              { title: "Fault Tolerance, Circuit Breakers & Bulkheads", id: "dist-resil-1" }
            ]
          }
        }
      ]
    }
  ]
};
