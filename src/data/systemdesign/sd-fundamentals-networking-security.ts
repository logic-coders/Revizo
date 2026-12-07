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
        "**HLD (High-Level Design)** defines macro distributed architecture—services, databases, caches, queues, load balancers, sharding, and data flows to satisfy scale & **Non-Functional Requirements (NFRs: Availability 99.99%, P99 Latency, QPS Throughput, Consistency, Durability)**. **LLD (Low-Level Design)** models micro code—SOLID classes, interfaces, design patterns, DB table columns, and concurrency locks fulfilling **Functional Requirements (FRs: 'what features the user invokes')**. For capacity estimation, remember: `1 day ≈ 86,400 sec ≈ 10^5 sec` (divide daily volume by `10^5` for average QPS, multiply by **3x–5x** for Peak QPS!), `1M req/day ≈ 12 QPS`, and read-heavy ratios (`100:1`) dictate aggressive caching.",
      whyItExists:
        "Every senior System Design interview begins by pinning FRs, NFRs (read/write QPS, consistency vs availability), and rough sizing so your DB choice (e.g., 1 Postgres node vs 20 Cassandra nodes) is mathematically justified.",
      whatItIs:
        "Architectural scoping framework bridging product behavior (FR), scale constraints (NFR), and order-of-magnitude storage/bandwidth estimation.",
      mentalModel:
        "HLD is the city urban master plan (highways, power grid, reservoirs for 10M residents). LLD is the structural plumbing/wiring blueprint inside one apartment building.",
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
        "Never spend 15 minutes over-calculating bytes to 3 decimals—use estimation purely to uncover bottlenecks (e.g., 150k read QPS exceeds single Postgres -> needs Redis + Read Replicas; 365 TB needs sharding/object storage).",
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
        "**Latency** is the duration to process *one* request (`P99 = 45ms`); **Throughput** is the total requests completed per unit time (`50,000 RPS`). Note **Little's Law (`L = λ * W`)**: concurrency rises linearly with latency! **Vertical Scaling** upgrades CPU/RAM on one machine (zero distributed complexity, hits hardware ceiling & SPOF); **Horizontal Scaling** adds stateless nodes behind a Load Balancer (infinite elastic ceiling, introduces consensus/sharding complexity). **PACELC** extends CAP: **If Partitioned (`P`), choose Availability (`A`) vs Consistency (`C`); ELSE (`E`, normal healthy network!), choose Latency (`L`) vs Consistency (`C`)**.",
      whyItExists:
        "CAP only describes rare network partition failures; **PACELC** captures the everyday decision (why DynamoDB/Cassandra stay fast `PA/EL` while Spanner/CockroachDB pay cross-datacenter Paxos latency `PC/EC`).",
      whatItIs:
        "Foundational scaling physics, queuing bottlenecks (`Little's Law`), and normal-operation latency vs consistency guarantees.",
      mentalModel:
        "Latency = how fast ONE sports car finishes a highway lap. Throughput = how many cars per hour cross the toll plaza across 10 lanes. Adding lanes boosts throughput without changing one car's top speed!",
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
        "Tail latency (`P99` / `P99.9`) dominates distributed architectures: if a page fans out synchronously to 20 microservices each with 1% slow probability, `1 - 0.99^20 ≈ 18%` of user page loads hit P99 tail latency (**tail-at-scale amplification**)! Mitigate with **Hedged Requests** and **Request Coalescing**.",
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
              "When resolving `api.revizo.dev`, the browser checks Browser/OS Cache -> Recursive Resolver (ISP/1.1.1.1) -> Root Nameserver (`.`) -> TLD Nameserver (`.dev`) -> Authoritative Nameserver—returning an IP with a **TTL**. CDNs leverage **GeoDNS / BGP Anycast** (multiple global PoPs announce the *exact same IP*, and BGP routes users to the topologically closest edge node!). **Pull CDN** fetches & caches assets lazily on first origin miss (zero waste on unviewed content; default for web/API assets); **Push CDN** proactively uploads content to edge PoPs (great for huge static video libraries / OS updates where first-user latency must be zero, higher storage cost).",
            whyItExists:
              "Understanding DNS TTL prevents 'why did our failover DNS flip take 45 minutes?' and CDN Push vs Pull dictates video/image bandwidth cost.",
            whatItIs:
              "Hierarchical DNS lookup mechanics paired with edge CDN distribution and origin shielding.",
            mentalModel:
              "**Pull CDN** is a local neighborhood bookstore ordering a book from the publisher ONLY when the first customer asks for it, then keeping extra copies on the shelf. **Push CDN** ships boxes of a blockbuster Harry Potter release to every local store *before* launch day.",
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
              "Relying purely on DNS for instant failover fails because corporate resolvers and legacy JVMs ignore short 10s TTLs—BGP Anycast or AWS Global Accelerator routes cleanly at L3/L4 without DNS delay.",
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
              "A **Forward Proxy** sits in front of **clients** on their behalf (hiding client identity, corporate firewall filtering, outbound Squid proxy). A **Reverse Proxy** sits in front of **origin servers** (Nginx, Envoy, ALB)—handling **TLS Termination**, L7 path routing (`/orders` -> OrderSvc), WAF, compression, and caching so backends see clean internal requests. **L4 Load Balancers** (NLB/IPVS) inspect only IP+TCP port (`100Gbps+`, passes encrypted TLS packets blindly), whereas **L7 Load Balancers** (ALB/Envoy) decrypt HTTP headers/cookies/URIs for smart routing and sticky sessions.",
            whyItExists:
              "Choosing L4 vs L7 directly determines raw PPS capacity vs smart canary/path routing and WebSocket/gRPC behavior.",
            whatItIs:
              "Traffic proxy topologies across client-side protection, server-side ingress, and OSI Layer 4 vs Layer 7 packet inspection.",
            mentalModel:
              "**Forward Proxy** = your personal lawyer mailing letters with their return address so the recipient doesn't know yours. **Reverse Proxy** = a corporate mailroom receptionist who opens every envelope, scans for malware (`WAF`), removes the security seal (`TLS Termination`), and delivers each letter to the right department (`/billing` vs `/auth`).",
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
              "If terminating TLS at the Reverse Proxy, always forward `X-Forwarded-For` / `Forwarded` headers (strictly stripped/overwritten from untrusted clients!) so backend services see the real client IP and `https` scheme.",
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
              "**HTTP/1.1** suffered from HTTP **Head-of-Line (HoL) Blocking** (1 request at a time per TCP connection -> browsers opened 6 connections/domain), verbose text headers, and repeated 3-way TCP + TLS handshakes without `Keep-Alive`. **HTTP/2** introduces **binary framing + single-TCP stream multiplexing** (many parallel requests/responses over 1 socket) + **HPACK header compression**—yet remains vulnerable to **TCP-level HoL Blocking** (1 lost IP packet stalls ALL HTTP/2 streams!). **HTTP/3** replaces TCP with **QUIC over UDP**, giving independent per-stream recovery (`0-RTT` reconnects) so one lost packet only stalls that single stream! Backends MUST enable **Connection Pooling & Keep-Alive** so microservices reuse warm sockets instead of hitting `TIME_WAIT` ephemeral port exhaustion (`65k` ports!).",
            whyItExists:
              "Microservices opening a fresh `HttpClient` per request exhaust Linux ephemeral ports (`TIME_WAIT` holds sockets 60s!) and add 3–4 RTTs of TCP+TLS overhead to every internal call.",
            whatItIs:
              "Evolution of HTTP transport framing from HTTP/1.1 -> HTTP/2 -> HTTP/3 QUIC plus OS socket lifecycle management.",
            mentalModel:
              "HTTP/1.1 = single-lane drive-thru window where slow order #1 blocks every car behind it. HTTP/2 = multi-cashier counter sharing one delivery conveyor belt (if the belt jams, everyone waits -> TCP HoL). HTTP/3 QUIC = independent courier scooters—one flat tire never delays other orders!",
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
              "QUIC encrypts transport headers (`UDP port 443`) making some corporate firewalls throttle UDP—always support graceful fallback `HTTP/3 -> HTTP/2` via `Alt-Svc` header.",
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
              "**APIs**: **REST (HTTP + JSON)** wins for public/external browser APIs (cacheable, universal, human-readable); **gRPC (HTTP/2 + Protobuf)** wins for internal service-to-service traffic (~5x smaller binary payloads, strict schema evolution, bidirectional streaming); **GraphQL** solves mobile over/under-fetching across nested aggregates (at the cost of complex N+1 batching with DataLoader and no simple HTTP GET CDN caching). **Real-Time Push**: **Short/Long Polling** wastes bandwidth/headers on quiet intervals; **SSE** (`text/event-stream`) gives super-simple automatic-reconnect **server -> client** HTTP push (stock tickers, AI ChatGPT streaming!); **WebSockets** maintain full **bidirectional** persistent TCP frames (chat apps, multiplayer games, live location).",
            whyItExists:
              "Choosing WebSockets for a one-way live Cricket scoreboard or notifications when SSE works cleanly over standard HTTP/2 load balancers wastes connection management complexity!",
            whatItIs:
              "Protocol selection matrix across request/response RPC paradigms and real-time server push models.",
            mentalModel:
              "Long Polling = calling the pizza shop and waiting silently on hold until baked. **SSE** = tuning into a radio broadcast (server pushes updates one-way automatically; reconnects with `Last-Event-ID`). **WebSockets** = keeping an open two-way phone call for live back-and-forth talk.",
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
              "GraphQL makes HTTP rate-limiting and CDN edge caching harder (every query hits `POST /graphql`), requiring Query Complexity Depth Limits (`maxDepth=7`) to prevent malicious nested DoS queries.",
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
              "**API Gateway** sits at the **North-South Edge** (handling TLS termination, JWT auth, rate limiting, request transformation, and BFF aggregation for external clients). **Service Discovery** (`CoreDNS`, `Eureka`, `Consul`) maps logical names (`payment-svc`) to dynamic ephemeral container IPs (**East-West traffic**). **Service Mesh (Istio/Linkerd + Envoy Sidecar)** injects an out-of-process proxy beside every pod—handling **East-West mTLS rotation, L7 gRPC load balancing, retries, timeouts, and OTel tracing** transparently without embedding bloated SDKs inside polyglot apps!",
            whyItExists:
              "Explains North-South vs East-West architecture clearly so you don't route internal service-to-service traffic awkwardly back out through the public API Gateway.",
            whatItIs:
              "Control-plane vs Data-plane separation across ingress Gateways, dynamic Registries, and Sidecar Meshes.",
            mentalModel:
              "API Gateway = airport customs & border security (North-South). Service Discovery = air-traffic directory tracking which runway each plane is on. Service Mesh = a dedicated security & telemetry co-pilot riding right next to every pilot (East-West).",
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
              "Sidecar Service Meshes consume extra RAM/CPU per pod (~50–100MB Envoy sidecar × 500 pods) and add ~1–2ms proxy hop—for small clusters (< 20 services), Kubernetes Services + Resilience4j suffices cleanly (or newer **Sidecar-less Istio Ambient Mesh**).",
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
        "**B+ Trees** (PostgreSQL, MySQL InnoDB) update balanced sorted disk pages **in-place** (`O(log N)` read via ~3–4 hops since internal nodes cache high branching factors; writes require random 16KB page updates + WAL). **LSM-Trees** (Cassandra, RocksDB, ScyllaDB) append writes sequentially into an in-memory **MemTable** (+ WAL) and flush immutable sorted **SSTables** merged later by background **Compaction**—turning random writes into **sequential disk speed (10x write throughput!)** at the cost of checking MemTable + **Bloom Filters** across multiple SSTables on reads (**Read/Space Amplification**). For SQL indexes `(tenant_id, status, created_at)`, queries MUST follow the **Leftmost Prefix Rule** (filtering `status` alone without `tenant_id` bypasses the composite B+ Tree!).",
      whyItExists:
        "Justifies **why** Cassandra/ScyllaDB crush write-heavy telemetry/messaging workloads (`Discord`, `WhatsApp` chat logs) while PostgreSQL/InnoDB excel on balanced OLTP reads & range scans.",
      whatItIs:
        "Disk I/O data structures underlying modern relational vs NoSQL databases plus composite index selectivity & safe denormalization.",
      mentalModel:
        "**B+ Tree** = neatly alphabetically filed library shelves—super fast to look up a book, slower if inserting randomly forces shifting heavy shelves. **LSM-Tree** = tossing new receipts instantly onto a desk inbox (`MemTable`) and sorting them into clean yearly binders every night (`Compaction`).",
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
        "**Denormalization** duplicates read fields (`author_name` inside `posts`) to kill expensive runtime `JOIN`s across sharded databases—paying write-time async fan-out complexity (via Outbox/Kafka) whenever a user edits their display name.",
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
        "**5 Strategies**: (1) **Cache-Aside (Lazy Loading)**: app reads Cache -> on miss loads DB & populates Cache (most common with Redis). (2) **Read-Through**: cache library itself loads DB transparently. (3) **Write-Through**: write updates Cache + DB synchronously (stronger read consistency, slower writes). (4) **Write-Back (Write-Behind)**: write updates Cache only & acks immediately; background worker flushes batched writes to DB asynchronously (**fastest writes, risks data loss on cache node crash!**). (5) **Write-Around**: write bypasses Cache straight to DB; subsequent reads fill Cache (avoids polluting cache with write-once cold logs). **4 Failure Modes**: **Stampede (Thundering Herd)** -> fix with **Singleflight / Distributed Mutex Lease**; **Penetration (missing fake IDs hammering DB)** -> fix with **Bloom Filter + Null-Value short TTL caching**; **Avalanche (mass simultaneous TTL expiry)** -> fix with **Randomized Jitter TTL**; **Hot Key (celebrity item melting 1 Redis shard)** -> fix with **L1 Local In-Process Cache (Caffeine) + Key Salting (`key#0..N`)**.",
      whyItExists:
        "Virtually every HLD interview fails candidates who casually say 'add Redis' without handling Cache Stampedes, Hot Keys (Taylor Swift effect), or DB-vs-Cache race inconsistencies.",
      whatItIs:
        "Complete taxonomy of read/write caching topologies and production resilience countermeasures.",
      mentalModel:
        "Cache-Aside = chef checking pantry first, then grocery store. Write-Back = writing orders on a sticky pad (`RAM`) and updating the main ledger book every 5 minutes (blazing fast, risky if pad burns!). **Stampede** = 10,000 fans rushing the exact same store aisle when the 12:00 PM TTL expires simultaneously.",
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
        "`Write-Back` turns random micro-updates (like viral video view counts) into high-efficiency batched DB writes, yet should NEVER be used for financial balances unless backed by persistent WAL.",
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
        "**Traditional Message Queues (RabbitMQ / SQS)** push/pop discrete tasks routed via exchanges—deleting messages immediately upon consumer `ACK` (best for background job queues, priority queues, complex per-message routing). **Distributed Event Logs (Kafka / Pulsar)** persist immutable append-only partitioned logs retained for days/months allowing **multiple independent Consumer Groups** to read and **replay** events at arbitrary offsets (**best for event streaming, CDC, analytics, microservices choreography**). Guarantee **Ordering** per entity using partition keys (`partitionKey = orderId`), isolate poison messages after bounded retries via **Exponential Retry Topics + Dead Letter Queue (DLQ)**, and make consumers **Idempotent** via unique `eventId` deduplication tables or Redis `SETNX`.",
      whyItExists:
        "Interviewers push back hard if you drop Kafka everywhere ('why not SQS for simple email worker tasks?') or ignore how one poisoned JSON payload blocks a Kafka partition forever.",
      whatItIs:
        "Architectural selection criteria between ephemeral task queues (`RabbitMQ/SQS`) and replayable partitioned event logs (`Kafka`).",
      mentalModel:
        "**RabbitMQ/SQS** is an office inbox tray: once a worker picks up a task slip and marks it done (`ACK`), it goes in the shredder. **Kafka** is a public security-camera tape retained 7 days: Order Service, Analytics, and Fraud Team all watch the same tape independently at their own timestamp (`offset`).",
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
        "Sharding by `entityId` guarantees per-entity order, yet a viral celebrity user creates a **Hot Partition** lag spike—mitigate with priority lanes or relaxed causal timestamps if strict ordering isn't required.",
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
        "Physical wall clocks drift asymmetrically over NTP (even jumping **backward** on leap seconds/step resets—never order distributed events by `System.currentTimeMillis()`!). **Lamport Clocks** assign monotonic logical counters tracking partial causal order (`A -> B => L(A) < L(B)`), while **Vector Clocks** (`[node1:2, node2:1]`) explicitly detect **concurrent conflicting writes** for Dynamo-style conflict resolution. Google Spanner uses GPS + Atomic Clocks (**TrueTime**) bounding clock uncertainty `ε < 7ms` (`commit-wait`) for global **External Consistency**. In quorum replication (`N` replicas, write quorum `W`, read quorum `R`), **`R + W > N`** guarantees overlap so reads see the latest write (e.g., `N=3, W=2, R=2`). Prevent **Split-Brain** (two nodes both acting Primary) using **Odd-Node Quorum Consensus (`Raft`) + Fencing Tokens**!",
      whyItExists:
        "Understanding why `last-write-wins` (`LWW`) silently loses user updates under NTP clock skew separates senior distributed engineers from beginners.",
      whatItIs:
        "Logical & physical causality ordering models (`Lamport`, `Vector`, `TrueTime`), tunable quorum math, and dual-primary Split-Brain mitigation.",
      mentalModel:
        "**NTP wall clocks** are cheap wristwatches that run fast or slow—don't judge who shot first by timestamps! **Vector Clocks** keep an independent tally sheet per node so if Alice edited offline while Bob edited offline, neither update silently erases the other (`sibling conflict`). **Quorum `R + W > N`** means if 2 of 3 judges sign a ruling (`W=2`) and you poll any 2 judges (`R=2`), at least 1 judge was in the winning room!",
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
        "**Fencing Tokens** are essential after Leader Lease pauses (e.g., long GC pause on Old Leader): storage layer rejects writes carrying an older epoch token `< highestSeenToken` even if Old Leader wakes up thinking it still owns the lock!",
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
              "Defense-in-depth stacks security across 4 rings: **(1) Edge L3/L4/L7**: BGP Anycast + SYN Cookies absorb volumetric L3/L4 DDoS floods, **WAF** blocks SQLi/XSS payloads, and **Redis/Envoy Token-Bucket Rate Limiting** stops L7 credential stuffing & API scraping. **(2) AuthN / AuthZ**: Short-lived signed **JWTs** (validated offline at Gateway via asymmetric `RS256`/`EdDSA` JWKS public keys) + **OAuth2 Scopes / RBAC / ABAC** inside services. **(3) Encryption**: **TLS 1.3** in transit (plus **mTLS** inside zero-trust clusters) and **AES-256 Envelope Encryption** via **KMS** at rest (never store raw encryption keys beside ciphertext!). **(4) Secrets Management**: Dynamic short-lived credentials leased from **HashiCorp Vault / AWS Secrets Manager**—never commit keys in Git or plaintext `application.yml`!",
            whyItExists:
              "System Design HLD rubrics specifically expect a concrete Security section covering edge DDoS mitigation, PII encryption, and auth flow—not hand-wavy 'use HTTPS'.",
            whatItIs:
              "Layered network, identity, cryptographic, and secret-lifecycle security architecture for Internet-scale platforms.",
            mentalModel:
              "Castle defense: Moat & drawbridge (`Cloudflare Anycast + WAF`) absorb cannon volleys before they reach the gate; Passports (`JWT/OIDC`) check visitor clearance; Sealed armored trucks (`TLS 1.3 + mTLS`) guard corridors; Safety deposit boxes use dual-key **Envelope Encryption** (`KMS` Master Key unlocking per-tenant DEKs).",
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
              "Stateless JWTs prevent immediate logout revocation cleanly without checking state—mitigate by keeping Access JWTs short (`5–15 min`), storing a compact Redis revocation JTI list for high-risk logouts, or terminating browser sessions in a **BFF (Backend-for-Frontend)** holding `HttpOnly` encrypted cookies!",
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
              "**`RPO` (Recovery Point Objective)** is the **maximum tolerable data loss** measured in time (`RPO = 0` means zero lost committed writes via synchronous replication; `RPO = 15m` via async log shipping). **`RTO` (Recovery Time Objective)** is the **maximum tolerable downtime** until service returns (`RTO < 30s` Active-Active vs `RTO = 4h` Backup & Restore). **Multi-AZ** survives datacenter power/rack failures with synchronous `< 2ms` replication. **Multi-Region** survives full regional outages: **Active-Active** (every region serves live writes—lowest RTO `< 10s`, requires CRDTs/conflict resolution or regional user home-sharding), **Warm Standby / Active-Passive** (scaled-down replica promoted in minutes), and **Backup & Restore** (cheapest, hours of RTO—and REMEMBER: an untested backup is NOT a backup!).",
            whyItExists:
              "Senior interviews test concrete numbers (`99.99%` uptime, `RPO/RTO`, cross-region replication lag vs write latency) and **Chaos / GameDay** verification.",
            whatItIs:
              "Architectural resilience blueprint balancing data-loss tolerance (`RPO`), recovery speed (`RTO`), and multi-region CAP costs.",
            mentalModel:
              "**RPO** = how many minutes since you hit `Ctrl+S` (Data Loss tolerance). **RTO** = how long until your replacement laptop finishes booting (`Downtime tolerance`).",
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
              "Achieving `RPO = 0` across distant continents (`us-east` <-> `eu-west`) forces synchronous cross-ocean Paxos consensus (`~80–150ms` added to EVERY write)—most global apps instead home-shard users to their nearest continent (`Home Region Routing`) or use async cross-region replication (`RPO < 5s`) with synchronous **Multi-AZ (`RPO = 0`)** inside the region.",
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
