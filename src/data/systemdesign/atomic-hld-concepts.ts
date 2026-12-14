import { ComparisonTable, Question } from "@/types";

function hldConcept(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  data: {
    quickAnswer: string;
    mentalModel: string;
    whyItExists: string;
    whatItIs: string;
    internalWorking?: string;
    code?: string;
    codeLang?: string;
    codeExp?: string;
    comparisonTable?: ComparisonTable;
    tradeoffs: string;
    usedInProduction: string;
    takeaways: string[];
    related: { title: string; id: string }[];
  }
): Question {
  return {
    id,
    question: title,
    difficulty,
    frequency: 5,
    lastVerified: "2026-12-15",
    questionType: "Concept",
    answer: {
      quickAnswer: data.quickAnswer,
      mentalModel: data.mentalModel,
      whyItExists: data.whyItExists,
      whatItIs: data.whatItIs,
      internalWorking: data.internalWorking,
      codeDemo: data.code
        ? {
            language: data.codeLang || "text",
            code: data.code,
            explanation: data.codeExp,
          }
        : { language: "text", code: "" },
      comparisonTable: data.comparisonTable,
      tradeoffs: data.tradeoffs,
      usedInProduction: data.usedInProduction,
      importantTakeaways: data.takeaways,
      relatedTopics: data.related,
    },
  };
}

export const atomicHldConcepts: Question[] = [
  // --- Core Principles & Scalability ---
  hldConcept("hld-atomic-hld-vs-lld", "HLD vs LLD", "Easy", {
    quickAnswer:
      "**High-Level Design (HLD)** defines the macro system architecture (services, databases, caches, queues, load balancers, scaling, and data flow), whereas **Low-Level Design (LLD)** zooms inside a service to design classes, interfaces, relationships, design patterns, and working code.",
    mentalModel:
      "HLD is the city urban plan (highways, power grid, water pipelines, hospitals); LLD is the detailed structural blueprint of a single hospital building (rooms, elevators, wiring).",
    whyItExists:
      "Jumping straight into Java classes before agreeing on QPS, storage, and distributed bottlenecks leads to code that fails at scale. Separating HLD from LLD lets teams validate scalability first and clean maintainability second.",
    whatItIs:
      "1. **HLD Scope:** Microservices vs Monolith, SQL vs NoSQL, Redis, Kafka, CDN, Sharding, CAP trade-offs.\n2. **LLD Scope:** SOLID principles, UML Class/Sequence diagrams, Strategy/Factory/State patterns, concurrency locks, and Java/C++ code.",
    comparisonTable: {
      title: "HLD vs LLD Comparison",
      headers: ["Dimension", "High-Level Design (HLD)", "Low-Level Design (LLD)"],
      rows: [
        ["Focus", "Macro architecture & distributed components", "Classes, interfaces, methods & concurrency"],
        ["Outputs", "Architecture diagram, API contracts, DB schema, scaling plan", "UML Class/Sequence diagrams, Design Patterns, Java code"],
        ["Key Concerns", "Latency, Throughput, CAP, Availability, Sharding", "SOLID, Coupling/Cohesion, Extensibility, Thread safety"],
      ],
    },
    tradeoffs: "Never mix deep class-level boilerplate into the HLD phase of a 45-minute interview; finish HLD components first, then zoom into LLD on one core service.",
    usedInProduction: "RFC architecture reviews (HLD) followed by implementation design docs (LLD).",
    takeaways: ["HLD = boxes & arrows across machines; LLD = classes & patterns inside a service.", "Always start interviews with HLD requirements before diving into LLD."],
    related: [
      { title: "Functional vs Non-Functional Requirements", id: "hld-atomic-fr-nfr" },
      { title: "Capacity Estimation", id: "hld-atomic-capacity" },
    ],
  }),

  hldConcept("hld-atomic-fr-nfr", "Functional vs Non-Functional Requirements (FR & NFR)", "Easy", {
    quickAnswer:
      "**Functional Requirements (FR)** define *what* features the system must perform (`shorten URL`, `send message`), while **Non-Functional Requirements (NFR)** define *how well* it performs under load (`<15ms latency`, `99.99% availability`, `zero overselling`).",
    mentalModel:
      "For a car, FRs are 'must drive, steer, and brake'; NFRs are '0–60 mph in 4s, 5-star crash safety, 30 mpg fuel efficiency'.",
    whyItExists:
      "FRs give you API endpoints and DB tables, while NFRs drive 90% of your architectural choices (Redis caching, sharding, Multi-AZ failover, CP vs AP).",
    whatItIs:
      "- **FR examples (URL Shortener):** Create short link, redirect to long URL, expire links.\n- **NFR examples:** Read latency `<15ms`, 100:1 read/write ratio, 99.99% uptime, Eventual vs Strong consistency.",
    code: `NFR -> Architectural Decision Mapping:
- Low Latency (<20ms)   -> CDN + Redis Cache + DB Indexes
- High Availability     -> Stateless pods + Multi-AZ Replication + Health Checks
- High Write Throughput -> Sharding + Kafka async buffering
- Zero Overselling      -> Pessimistic/Optimistic DB locks or Redis Lua`,
    codeExp: "Always tie every NFR explicitly to an architectural component in interviews.",
    tradeoffs: "Supporting too many non-critical FRs early wastes interview time; agree on 3–4 MVP FRs in the first 3 minutes.",
    usedInProduction: "PRD (Product Requirements Document) & SLA/SLO engineering contracts.",
    takeaways: ["FR = what the system does; NFR = scale, speed, reliability, consistency.", "Every box in your architecture diagram must trace back to an NFR."],
    related: [
      { title: "HLD vs LLD", id: "hld-atomic-hld-vs-lld" },
      { title: "Capacity Estimation", id: "hld-atomic-capacity" },
    ],
  }),

  hldConcept("hld-atomic-capacity", "Capacity Estimation (Back-of-the-Envelope Math)", "Easy", {
    quickAnswer:
      "**Capacity Estimation** calculates approximate **QPS (Queries Per Second)**, **Peak QPS**, **Storage**, **Memory (Cache)**, and **Bandwidth** in 2 minutes using simple round numbers so your database and caching choices match real scale.",
    mentalModel:
      "Before building a bridge, engineers estimate daily cars, peak rush-hour load, and steel tonnage — you don't need exact decimals, just order-of-magnitude accuracy.",
    whyItExists:
      "10 QPS fits on one PostgreSQL node; 100,000 QPS requires Redis + horizontal sharding. Math justifies why you introduce caches or queues.",
    whatItIs:
      "- **Key Shortcuts:** `1 day ≈ 86,400s ≈ 10^5s` | `1M req/day ≈ 12 RPS` | `Peak QPS ≈ 2–5x Avg QPS`.\n- **80-20 Cache Rule:** Cache the hottest 20% of daily traffic in Redis RAM.",
    code: `Example (100M DAU, 5 reads/day, 1 KB/item):
1. Daily Reads = 100M * 5 = 500M reads/day
2. Avg Read QPS = 500M / 100,000s = 5,000 QPS (Peak ~15,000 QPS)
3. Daily Storage = 10M writes * 1 KB = 10 GB/day -> ~3.6 TB/year
4. 20% Hot Cache RAM = 0.2 * 10 GB = 2 GB (easily fits in 1 Redis node!)`,
    codeExp: "Keep arithmetic round (100,000 seconds/day) so mental math takes under 90 seconds.",
    tradeoffs: "Never spend 10 minutes calculating exact bytes in an interview; derive QPS, Storage, and Cache RAM quickly and move to architecture.",
    usedInProduction: "Infrastructure sizing, AWS RDS/Redis instance provisioning, and load-testing targets.",
    takeaways: ["86,400s ≈ 10^5s makes dividing millions per day instant.", "Estimate QPS, Peak QPS, Storage (5 yr), and Hot Cache RAM."],
    related: [
      { title: "Latency vs Throughput", id: "hld-atomic-latency-throughput" },
      { title: "Vertical vs Horizontal Scaling", id: "hld-atomic-scaling" },
    ],
  }),

  hldConcept("hld-atomic-latency-throughput", "Latency vs Throughput", "Easy", {
    quickAnswer:
      "**Latency** is how long a single request takes from start to response (measured in `ms` via percentiles like `p95`, `p99`), while **Throughput** is how many requests the system completes per second (`RPS` / `TPS`).",
    mentalModel:
      "A sports car crosses a tunnel in 10 seconds (**low latency**), while a 20-lane highway tunnel moves 50,000 cars per hour (**high throughput**).",
    whyItExists:
      "Optimizing throughput alone (e.g., giant batching) can ruin latency; optimizing only single-request speed ignores saturation under 10k concurrent users.",
    whatItIs:
      "- **Tail Latency (`p99`):** Average latency hides bad user experiences. Always measure `p95`/`p99` (the slowest 5%/1% of requests).\n- **High Latency + Low Throughput:** System overloaded / queuing.\n- **Low Latency + High Throughput:** Caching + horizontal parallelism.",
    code: `Why Averages Lie:
- 99 requests take 10ms, 1 request hits GC pause = 2,000ms.
- Average = 30ms (looks fine!), p99 = 2,000ms (users complain!).
Always quote p95 / p99 in NFRs.`,
    codeExp: "Percentiles expose tail spikes caused by GC pauses, slow SQL queries, or lock contention.",
    tradeoffs: "Batching messages increases Kafka throughput (10x) at the expense of +5–20ms latency per batch.",
    usedInProduction: "RED metrics dashboards (Rate, Errors, Duration p50/p95/p99).",
    takeaways: ["Latency = time per request; Throughput = requests per unit time.", "Monitor p95 and p99, never averages alone."],
    related: [
      { title: "Vertical vs Horizontal Scaling", id: "hld-atomic-scaling" },
      { title: "Monitoring, Metrics & SLIs/SLOs", id: "hld-atomic-monitoring-slos" },
    ],
  }),

  hldConcept("hld-atomic-scaling", "Vertical Scaling vs Horizontal Scaling", "Easy", {
    quickAnswer:
      "**Vertical Scaling (Scale Up)** upgrades one machine with more CPU, RAM, or faster NVMe SSDs; **Horizontal Scaling (Scale Out)** adds more commodity machines behind a Load Balancer.",
    mentalModel:
      "Vertical scaling is upgrading a delivery bicycle to a freight truck; horizontal scaling is hiring a fleet of 50 vans sharing the road.",
    whyItExists:
      "A single server eventually hits hardware limits and creates a Single Point of Failure (SPOF). Horizontal scaling removes both ceilings.",
    whatItIs:
      "- **Vertical Scaling:** Zero code changes, no distributed network complexity, limited by largest hardware instance and reboot downtime.\n- **Horizontal Scaling:** Virtually limitless capacity and high availability, requires stateless servers, load balancers, and database sharding.",
    comparisonTable: {
      title: "Vertical vs Horizontal Scaling",
      headers: ["Dimension", "Vertical (Scale Up)", "Horizontal (Scale Out)"],
      rows: [
        ["Hardware Ceiling", "Bounded by single machine specs", "Virtually unlimited nodes"],
        ["Single Point of Failure", "Yes (1 node down = total outage)", "No (healthy nodes take over)"],
        ["App Architecture", "Works with stateful apps", "Requires stateless servers + LB"],
        ["Data Consistency", "Easy local ACID transactions", "Needs replication / sharding / CAP"],
      ],
    },
    tradeoffs: "Relational databases often scale vertically first (plus read replicas) before paying the operational cost of horizontal sharding.",
    usedInProduction: "Web tiers scale horizontally via K8s HPA; relational primary DBs often scale vertically up to multi-TB limits.",
    takeaways: ["Vertical = bigger box (simple, SPOF); Horizontal = more boxes (resilient, needs statelessness).", "Pair horizontal scaling with Load Balancers and externalized state."],
    related: [
      { title: "Stateful vs Stateless Services", id: "hld-atomic-stateful-stateless" },
      { title: "Elasticity & Cloud Auto-Scaling", id: "hld-scale-6" },
    ],
  }),

  hldConcept("hld-atomic-stateful-stateless", "Stateful vs Stateless Services", "Easy", {
    quickAnswer:
      "A **Stateless** service stores zero user session state in local pod RAM so *any* instance can serve *any* request identically; a **Stateful** service keeps session or partition data pinned in memory/disk on specific nodes.",
    mentalModel:
      "A stateless fast-food counter reads your order receipt fresh each time (any cashier works); a stateful bartender remembers your running tab at Seat 4 (you must return to the same bartender).",
    whyItExists:
      "Stateless pods can auto-scale from 4 to 400 and survive sudden crashes without losing user sessions.",
    whatItIs:
      "- **How to Make a Service Stateless:** Move sessions to **Redis**, JWT tokens on client, uploaded files to **S3**, and DB state to **PostgreSQL/DynamoDB**.\n- **When Stateful Is Needed:** WebSocket Chat Gateways (holding live TCP sockets) or Databases/Redis shards.",
    code: `Stateful Anti-Pattern:
  HttpSession stored in Server A RAM -> if Server A crashes or LB sends next request to Server B, user is logged out!
Stateless Fix:
  Session / JWT + Redis Session Store -> LB routes freely across Servers A, B, C.`,
    codeExp: "Externalizing session state to Redis decouples user logins from individual compute pods.",
    tradeoffs: "Stateless requests pay a sub-millisecond Redis/JWT lookup instead of local RAM access, gaining massive horizontal elasticity.",
    usedInProduction: "Stateless Spring Boot REST APIs (EKS) + Redis session store vs Stateful WebSocket gateways.",
    takeaways: ["Keep app/API servers stateless wherever possible.", "Externalize session state to Redis, files to S3, and durable state to DB."],
    related: [
      { title: "Vertical vs Horizontal Scaling", id: "hld-atomic-scaling" },
      { title: "Layer 4 vs Layer 7 Load Balancers", id: "hld-scale-2" },
    ],
  }),

  // --- Networking & Communication ---
  hldConcept("hld-atomic-dns-anycast", "DNS Resolution & Anycast Routing", "Easy", {
    quickAnswer:
      "**DNS (Domain Name System)** translates human domain names (`api.revizo.com`) into IP addresses via hierarchical caching (Browser -> OS -> ISP Resolver -> Root -> TLD -> Authoritative NS), while **Anycast / GeoDNS** routes users to the nearest healthy data center.",
    mentalModel:
      "DNS is the internet's globally cached phonebook; GeoDNS gives callers in Tokyo the Tokyo office number and callers in London the London number.",
    whyItExists:
      "Humans cannot remember changing cloud IPs, and global apps need automatic traffic steering to the closest healthy region.",
    whatItIs:
      "1. Browser checks local cache -> OS resolver -> ISP recursive resolver.\n2. On miss: Root (`.`) -> TLD (`.com`) -> Authoritative DNS returns `A`/`AAAA` IP with **TTL**.\n3. **Anycast BGP:** Multiple edge POPs advertise the same IP; BGP routes packets to the topologically closest POP.",
    tradeoffs: "High DNS TTL cuts lookup latency but slows emergency failover (browsers keep hitting dead IPs until TTL expires); use low TTL (30–60s) on critical APIs.",
    usedInProduction: "AWS Route 53 latency-based routing, Cloudflare Anycast edge.",
    takeaways: ["DNS translates hostnames to IPs across multi-level caches.", "Short DNS TTLs accelerate failover; Anycast steers users to nearest POPs."],
    related: [
      { title: "Content Delivery Networks (Push vs Pull CDN)", id: "hld-cache-5" },
      { title: "Forward vs Reverse Proxy", id: "hld-atomic-proxies" },
    ],
  }),

  hldConcept("hld-atomic-proxies", "Forward Proxy vs Reverse Proxy", "Easy", {
    quickAnswer:
      "A **Forward Proxy** sits in front of **clients** to act on their behalf (privacy, corporate filtering, caching), whereas a **Reverse Proxy** sits in front of **backend servers** to terminate TLS, balance load, compress responses, and hide internal IPs.",
    mentalModel:
      "A Forward Proxy is a personal assistant shopping on behalf of you (the store doesn't know who you are); a Reverse Proxy is a corporate receptionist routing visitors to internal departments.",
    whyItExists:
      "Exposing raw application servers directly to the public internet leaks topology, forces every app to manage TLS certs, and offers no centralized DDoS protection.",
    whatItIs:
      "- **Forward Proxy:** Protects/controls outbound client traffic (Squid, Corporate VPN).\n- **Reverse Proxy:** Protects/scales inbound server traffic (Nginx, Envoy, HAProxy, Cloudflare).",
    comparisonTable: {
      title: "Forward Proxy vs Reverse Proxy",
      headers: ["Dimension", "Forward Proxy", "Reverse Proxy"],
      rows: [
        ["Sits In Front Of", "Clients (Users / Employees)", "Backend Servers"],
        ["Hides Identity Of", "The Client from external websites", "Backend Server topology from clients"],
        ["Primary Uses", "VPN, firewall filtering, outbound audit", "Load balancing, TLS termination, WAF, caching"],
      ],
    },
    tradeoffs: "Adds one network hop (~0.5–1ms) in exchange for security, SSL offloading, and zero-downtime server swaps.",
    usedInProduction: "Nginx, Envoy, AWS ALB sitting in front of Spring Boot / Node backends.",
    takeaways: ["Forward = client-side proxy; Reverse = server-side proxy.", "Every production HLD places a Reverse Proxy / Load Balancer in front of app servers."],
    related: [
      { title: "API Gateway", id: "hld-atomic-api-gateway" },
      { title: "Layer 4 vs Layer 7 Load Balancers", id: "hld-scale-2" },
    ],
  }),

  hldConcept("hld-atomic-tls-termination", "HTTPS & TLS Termination", "Medium", {
    quickAnswer:
      "**TLS Termination** decrypts incoming HTTPS traffic once at the **Load Balancer / Reverse Proxy** using hardware acceleration, forwarding plain HTTP/gRPC (or internal mTLS) to backend pods inside the private VPC.",
    mentalModel:
      "Airport security checks and unseals luggage once at the terminal gate so internal airline gates don't have to repeat the full scan at every desk.",
    whyItExists:
      "Centralizing TLS certificates on edge load balancers avoids managing certs across 500 ephemeral backend containers and relieves CPU decryption overhead.",
    whatItIs:
      "1. Client completes TLS 1.3 handshake (`1-RTT`) with Edge LB.\n2. LB terminates external TLS and forwards over private VPC (or **mTLS** inside a Zero-Trust service mesh).",
    tradeoffs: "Standard TLS termination leaves hops inside the VPC unencrypted; regulated FinTech/healthcare clusters upgrade internal hops to **mTLS**.",
    usedInProduction: "AWS ACM on ALB/CloudFront; Istio/Envoy mTLS inside Kubernetes.",
    takeaways: ["Terminate public TLS at the Load Balancer / Edge.", "Use internal mTLS for Zero-Trust FinTech or compliance workloads."],
    related: [
      { title: "Forward vs Reverse Proxy", id: "hld-atomic-proxies" },
      { title: "API Security, OAuth 2.0 & JWT", id: "hld-atomic-api-security" },
    ],
  }),

  hldConcept("hld-atomic-api-gateway", "API Gateway", "Easy", {
    quickAnswer:
      "An **API Gateway** is a specialized L7 single entry point for microservices handling **request routing**, **JWT authentication**, **rate limiting**, **CORS**, **protocol translation** (REST -> gRPC), and **circuit breaking**.",
    mentalModel:
      "An API Gateway is an airport concourse: all passengers pass one passport/security checkpoint before walking to specialized terminal gates (`Order`, `Payment`, `Catalog`).",
    whyItExists:
      "Without a gateway, every microservice must reimplement auth, rate limiting, and TLS, and mobile clients would have to track 30 internal hostnames.",
    whatItIs:
      "- Cross-cutting concerns handled once: AuthN/Z, Rate Limiting, Request Aggregation, Logging/Tracing ID injection.\n- Keeps business microservices clean and focused solely on domain logic.",
    tradeoffs: "Can become a single bottleneck or 'god monolith' if business logic leaks into gateway scripts — keep only cross-cutting edge policies in the gateway.",
    usedInProduction: "Kong, AWS API Gateway, Envoy, Spring Cloud Gateway.",
    takeaways: ["API Gateway = single edge entry for routing, auth, and rate limiting.", "Deploy multi-instance behind L4 LB so the gateway is never a SPOF."],
    related: [
      { title: "Service Discovery & Service Mesh", id: "hld-atomic-service-discovery" },
      { title: "Forward vs Reverse Proxy", id: "hld-atomic-proxies" },
    ],
  }),

  hldConcept("hld-atomic-service-discovery", "Service Discovery & Service Mesh", "Medium", {
    quickAnswer:
      "**Service Discovery** (Eureka, Consul, CoreDNS/K8s) dynamically tracks healthy IP:port instances of auto-scaling microservices, while a **Service Mesh** (Envoy/Istio sidecar) handles east-west mTLS, retries, timeouts, and observability transparently.",
    mentalModel:
      "Service Discovery is a live dynamic company directory that immediately removes an employee's desk number when pods scale down; Service Mesh is a standard phone adapter handling encryption and retries automatically.",
    whyItExists:
      "In Kubernetes and cloud auto-scaling, pod IPs are ephemeral and change every minute — hardcoding IP addresses fails immediately.",
    whatItIs:
      "- **Client-Side Discovery:** Client queries registry and load-balances locally.\n- **Server-Side Discovery:** Client calls fixed VIP/DNS name (`payment-svc.cluster.local`), and K8s kube-proxy/LB routes to healthy pods.\n- **Service Mesh:** Out-of-process sidecar proxy per pod handles mTLS, circuit breaking, and tracing for any language.",
    tradeoffs: "Sidecar Service Meshes add ~1–2ms per hop and memory per pod; worth it at 20+ polyglot services, overkill for 3 services.",
    usedInProduction: "Kubernetes CoreDNS/Services + Envoy/Istio in large microservice platforms.",
    takeaways: ["Never hardcode pod IPs; rely on Service Discovery.", "Service Mesh offloads retries, mTLS, and telemetry from app code."],
    related: [
      { title: "API Gateway", id: "hld-atomic-api-gateway" },
      { title: "REST vs gRPC vs GraphQL", id: "hld-queue-3" },
    ],
  }),

  hldConcept("hld-atomic-http-versions", "HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)", "Medium", {
    quickAnswer:
      "**HTTP/1.1** suffers from head-of-line (HoL) blocking over text connections; **HTTP/2** adds binary framing and **stream multiplexing** over one TCP connection; **HTTP/3 (QUIC)** moves transport onto **UDP** to eliminate TCP HoL blocking and enable 0-RTT mobile handshakes.",
    mentalModel:
      "HTTP/1.1 is a 1-lane checkout queue; HTTP/2 puts 10 cashiers on one conveyor belt (still stalls if TCP drops 1 packet); HTTP/3 gives each stream an independent UDP lane.",
    whyItExists:
      "Modern apps fetch dozens of API calls and assets concurrently; TCP stalls on lossy 4G/5G mobile networks degrade HTTP/2 unless QUIC is used.",
    whatItIs:
      "- **HTTP/1.1:** 6 concurrent TCP connections per domain, uncompressed headers.\n- **HTTP/2:** Single TCP connection, binary framing, HPACK header compression, server push.\n- **HTTP/3 (QUIC):** UDP-based, independent streams (no cross-stream packet loss stall), built-in TLS 1.3.",
    comparisonTable: {
      title: "HTTP Evolution",
      headers: ["Protocol", "Transport", "Multiplexing", "Key Advantage"],
      rows: [
        ["HTTP/1.1", "TCP", "No (1 req/conn at a time)", "Universal legacy compatibility"],
        ["HTTP/2", "TCP", "Yes (single TCP conn)", "Header compression + gRPC support"],
        ["HTTP/3", "QUIC (UDP)", "Yes (independent streams)", "Zero TCP HoL blocking on lossy mobile networks"],
      ],
    },
    tradeoffs: "Some strict corporate firewalls still block UDP port 443, so CDNs negotiate HTTP/3 with automatic fallback to HTTP/2.",
    usedInProduction: "Cloudflare, YouTube/Google Edge, and internal gRPC over HTTP/2.",
    takeaways: ["Use HTTP/2 for internal gRPC microservices.", "Enable HTTP/3 on public CDNs for faster mobile performance."],
    related: [
      { title: "Connection Pooling & HTTP Keep-Alive", id: "hld-atomic-conn-pool" },
      { title: "REST vs gRPC vs GraphQL", id: "hld-queue-3" },
    ],
  }),

  hldConcept("hld-atomic-conn-pool", "TCP Connection Pooling & HTTP Keep-Alive", "Easy", {
    quickAnswer:
      "**HTTP Keep-Alive & Connection Pooling** reuse already-established TCP+TLS sockets across thousands of requests instead of paying expensive TCP 3-way + TLS handshakes and exhausting OS ephemeral ports.",
    mentalModel:
      "Instead of dialing a colleague, saying one sentence, hanging up, and redialing 1,000 times (`short-lived TCP`), keep one open conference line running all day (`pooled connection`).",
    whyItExists:
      "Creating a new TCP+TLS connection per request adds 30–100ms latency AND leaves closed sockets stuck in `TIME_WAIT` until port exhaustion (65,535 limit) crashes traffic.",
    whatItIs:
      "- **Keep-Alive:** Leaves TCP connection open after HTTP response.\n- **Connection Pool (HikariCP / Apache HttpClient):** Pre-warms and bounds reusable sockets to downstream DBs and services.",
    tradeoffs: "Idle pooled connections consume server RAM/file descriptors — tune pool sizes and idle timeouts carefully.",
    usedInProduction: "HikariCP for PostgreSQL, Envoy upstream pools, OkHttp client pools.",
    takeaways: ["Always reuse TCP+TLS connections via pools.", "Prevents TIME_WAIT ephemeral port exhaustion under high RPS."],
    related: [
      { title: "Database Connection Pool Sizing & Exhaustion", id: "hld-db-7" },
      { title: "HTTP/1.1 vs HTTP/2 vs HTTP/3", id: "hld-atomic-http-versions" },
    ],
  }),

  hldConcept("hld-atomic-websockets-sse", "WebSockets vs Server-Sent Events (SSE) vs Long Polling", "Medium", {
    quickAnswer:
      "Use **WebSockets** for low-latency **bidirectional** real-time apps (chat, multiplayer games), **Server-Sent Events (SSE)** for simple **server-to-client** streaming over HTTP (AI tokens, live scorecards), and **Long Polling** only as a legacy fallback.",
    mentalModel:
      "Long Polling = calling every 30s to ask 'any news yet?'; SSE = subscribing to a one-way radio broadcast; WebSockets = an open two-way phone call.",
    whyItExists:
      "Standard HTTP request/response cannot push server events instantaneously without wasteful polling.",
    whatItIs:
      "- **WebSockets (`wss://`):** Full-duplex persistent TCP frame channel. Stateful -> requires Redis session registry across gateway pods.\n- **SSE (`text/event-stream`):** Lightweight one-way HTTP push with automatic browser reconnect (`Last-Event-ID`).\n- **Long Polling:** Server holds HTTP request open until data arrives, then client immediately opens a new one.",
    comparisonTable: {
      title: "Real-Time Push Protocols",
      headers: ["Protocol", "Direction", "Infra Complexity", "Best For"],
      rows: [
        ["WebSockets", "Bidirectional (2-way)", "High (stateful gateway + Redis registry)", "WhatsApp, Slack, Multiplayer Games"],
        ["SSE", "Server -> Client (1-way)", "Low (standard HTTP/2 + CDN friendly)", "LLM streaming, Cricbuzz live scores, Stock tickers"],
        ["Long Polling", "Simulated push", "Low-Medium (repeated HTTP headers)", "Legacy fallback / Dropbox metadata check"],
      ],
    },
    tradeoffs: "WebSockets require sticky gateway routing and connection draining on deploys; pick SSE whenever the client only listens.",
    usedInProduction: "WhatsApp/Discord (WebSockets), ChatGPT & Live Tickers (SSE).",
    takeaways: ["2-way live interaction -> WebSockets.", "1-way live updates -> SSE (simpler over HTTP/2)."],
    related: [
      { title: "Stateful vs Stateless Services", id: "hld-atomic-stateful-stateless" },
      { title: "REST vs gRPC vs GraphQL", id: "hld-queue-3" },
    ],
  }),

  // --- Database Design ---
  hldConcept("hld-atomic-indexing", "Database Indexing & Composite Index Rules", "Medium", {
    quickAnswer:
      "A **Database Index** is an auxiliary B+ Tree data structure storing sorted key pointers so queries jump straight to matching rows in `O(log N)` instead of doing `O(N)` full table scans.",
    mentalModel:
      "An index is the alphabetical index at the back of a 1,000-page textbook: instead of flipping every page to find 'Quorum', you look up 'Q' and jump directly to page 412.",
    whyItExists:
      "Without indexes, a `WHERE user_id = ?` query on 100M rows scans gigabytes from disk and stalls the entire database.",
    whatItIs:
      "- **Primary (Clustered) Index:** Sorts the actual table rows by PK.\n- **Secondary Index:** Points from indexed column(s) back to PK.\n- **Leftmost Prefix Rule (`(a, b, c)`):** Helps queries on `(a)`, `(a, b)`, and `(a, b, c)`, NOT `(b)` or `(c)` alone.\n- **Covering Index:** Includes all `SELECT`ed columns so the DB avoids a second table lookup.",
    code: `-- Composite index ordered Equality first, Range last:
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);
-- Uses index: WHERE user_id = 42 AND created_at > '2026-01-01'
-- Misses leftmost prefix: WHERE created_at > '2026-01-01'`,
    codeExp: "Put equality filters (`user_id =`) before range filters (`created_at >`) in composite indexes.",
    tradeoffs: "Every extra index speeds up `SELECT`s but slows down `INSERT`/`UPDATE`/`DELETE` and consumes RAM.",
    usedInProduction: "PostgreSQL & MySQL query tuning; verified via `EXPLAIN ANALYZE`.",
    takeaways: ["Indexes turn O(N) scans into O(log N) seeks.", "Remember the Leftmost Prefix Rule and put equality columns before range columns."],
    related: [
      { title: "B+ Trees vs LSM-Tree Storage Engines", id: "hld-db-4" },
      { title: "Denormalization & Query Optimization", id: "hld-atomic-denormalization" },
    ],
  }),

  hldConcept("hld-atomic-denormalization", "Denormalization & Query Optimization", "Medium", {
    quickAnswer:
      "**Denormalization** intentionally duplicates or precomputes related columns inside one table/document (e.g., storing `author_name` directly on `posts` or keeping a `group_balance` summary table) to avoid expensive multi-table `JOIN`s at massive read scale.",
    mentalModel:
      "Normalized tables are like storing ingredients in 5 separate jars; denormalization keeps pre-mixed spice packs on the counter for 10x faster cooking during dinner rush.",
    whyItExists:
      "Across sharded databases or billion-row feeds, distributed `JOIN`s across network partitions destroy latency.",
    whatItIs:
      "- **Techniques:** Duplicating read-heavy fields (`user_name`), Materialized Views / Summary tables (`net_balances` in Splitwise), Precomputed JSON payloads.\n- Requires propagating updates cleanly (often asynchronously via Kafka) when source fields change.",
    tradeoffs: "Trades extra disk space and complex write-fanout updates for fast `O(1)` single-partition reads.",
    usedInProduction: "NoSQL document modeling (MongoDB/DynamoDB) and read-optimized SQL dashboards.",
    takeaways: ["Normalize first for data integrity; denormalize selectively for hot read paths.", "Materialized counters/balances eliminate slow `SUM()` aggregations."],
    related: [
      { title: "SQL vs NoSQL Databases", id: "hld-db-2" },
      { title: "Horizontal Database Sharding & Shard Keys", id: "hld-db-1" },
    ],
  }),

  hldConcept("hld-atomic-partitioning-sharding", "Partitioning vs Sharding", "Medium", {
    quickAnswer:
      "**Partitioning** splits a huge table into smaller logical chunks (e.g., monthly tables) **within one database server**, while **Sharding** splits data across **multiple independent database servers** (each holding a disjoint subset of rows).",
    mentalModel:
      "Partitioning is organizing one big filing cabinet into labeled monthly drawers; sharding is placing 10 separate filing cabinets in 10 different rooms.",
    whyItExists:
      "Table partitioning keeps local B+ Tree indexes small and archival fast; horizontal sharding removes the single-server write/storage ceiling.",
    whatItIs:
      "- **Vertical Partitioning:** Split wide columns (move large `bio`/`avatar` blobs to another table/S3).\n- **Horizontal Partitioning (Sharding):** Split rows across nodes by a **Shard Key** (Range, Hash, or Directory).\n- **Cross-Shard Pain:** `JOIN`s and distributed transactions across shards are slow — choose a Shard Key that keeps queries local (`user_id`, `tenant_id`, `group_id`).",
    tradeoffs: "Sharding unlocks massive write scale but complicates resharding, cross-shard joins, and global secondary indexes.",
    usedInProduction: "PostgreSQL declarative table partitioning (single node) vs Vitess / Citus / DynamoDB (multi-node sharding).",
    takeaways: ["Partitioning = same DB node; Sharding = across multiple DB servers.", "Avoid sharding until vertical scaling + read replicas + caching are exhausted."],
    related: [
      { title: "Horizontal Database Sharding & Shard Keys", id: "hld-db-1" },
      { title: "Replication Lag & Read-Your-Own-Writes", id: "hld-db-3" },
    ],
  }),

  // --- Caching ---
  hldConcept("hld-atomic-cache-aside", "Cache-Aside (Lazy Loading)", "Easy", {
    quickAnswer:
      "In **Cache-Aside**, the **application code** manages both Cache and Database: on read, check Redis first; on miss, fetch from DB, write to Redis with TTL, and return; on write, update DB and **invalidate (delete)** the cache key.",
    mentalModel:
      "A student checks sticky notes on their desk (Cache) first; if missing, opens the textbook (DB), copies the formula onto a sticky note for next time, and discards outdated notes when the textbook updates.",
    whyItExists:
      "Only data that is actually requested gets cached (no wasted RAM), and if Redis fails, the application still falls back to the database gracefully.",
    whatItIs:
      "1. Read `cache.get(key)` -> Hit returns immediately.\n2. Miss -> Query DB -> `cache.set(key, val, TTL)` -> Return.\n3. Update -> Write DB -> `cache.delete(key)` (deleting avoids race-condition stale updates better than overwriting).",
    code: `public Product getProduct(String id) {
    Product cached = redis.get("prod:" + id);
    if (cached != null) return cached;       // Cache Hit
    Product fromDb = db.findById(id);        // Cache Miss
    if (fromDb != null) redis.setex("prod:" + id, 300, fromDb);
    return fromDb;
}`,
    codeExp: "Application explicitly reads cache, falls back to DB on miss, and populates cache.",
    tradeoffs: "First request after miss pays a cold-cache DB round-trip; brief stale window possible between DB write and cache delete.",
    usedInProduction: "Default pattern for Redis + PostgreSQL/MySQL across 90% of web backends.",
    takeaways: ["Cache-Aside = App coordinates Redis + DB; caches only hot accessed keys.", "On writes, delete the cache key instead of updating it to reduce race conditions."],
    related: [
      { title: "Write-Through Caching", id: "hld-atomic-write-through" },
      { title: "Cache Penetration, Stampede & Avalanche", id: "hld-cache-3" },
    ],
  }),

  hldConcept("hld-atomic-read-through", "Read-Through Caching", "Easy", {
    quickAnswer:
      "In **Read-Through Caching**, the **cache provider itself** sits inline in front of the DB: the application only talks to the cache, and on a miss the cache transparently fetches from the DB, caches it, and returns it.",
    mentalModel:
      "Unlike Cache-Aside where *you* run to the library on a miss, Read-Through hires a librarian (the cache layer) who always fetches and shelves missing books for you.",
    whyItExists:
      "Removes boilerplate cache-miss/DB-fallback logic from application services and consolidates single-flight DB loading inside one cache tier.",
    whatItIs:
      "- App calls `cache.get(key)` only.\n- Cache library/proxy (`Caffeine LoadingCache`, DynamoDB DAX) handles DB loader callback on miss.",
    tradeoffs: "Requires a cache tier/library that understands your DB schema or loader plugin (unlike generic Redis).",
    usedInProduction: "AWS DynamoDB DAX, Caffeine `LoadingCache` in Java, CDN origin pull.",
    takeaways: ["App reads only from cache; cache loads from DB on miss.", "Ideal for read-heavy KV stores and in-process LoadingCache."],
    related: [
      { title: "Cache-Aside (Lazy Loading)", id: "hld-atomic-cache-aside" },
      { title: "Write-Through Caching", id: "hld-atomic-write-through" },
    ],
  }),

  hldConcept("hld-atomic-write-through", "Write-Through Caching", "Easy", {
    quickAnswer:
      "In **Write-Through**, every write updates the **cache and the database synchronously** in the same operation before acknowledging success, keeping the cache 100% consistent with the database.",
    mentalModel:
      "Writing simultaneously with carbon copy paper: both the top sheet (Cache) and bottom sheet (Database) record the exact same entry at once.",
    whyItExists:
      "Eliminates stale-read windows and cache-miss penalties on newly written data.",
    whatItIs:
      "1. App writes `val` to Cache.\n2. Cache synchronously writes `val` to DB and waits for DB commit.\n3. Cache updates memory and returns `200 OK`.",
    tradeoffs: "Higher write latency (2 synchronous hops) and wastes cache RAM on rarely-read written keys unless paired with eviction/TTL.",
    usedInProduction: "Financial/session state caches where stale reads are unacceptable.",
    takeaways: ["Write-Through = synchronous write to Cache + DB.", "Zero stale reads, higher write latency."],
    related: [
      { title: "Write-Back (Write-Behind) Caching", id: "hld-atomic-write-back" },
      { title: "Write-Around Caching", id: "hld-atomic-write-around" },
    ],
  }),

  hldConcept("hld-atomic-write-back", "Write-Back (Write-Behind) Caching", "Medium", {
    quickAnswer:
      "In **Write-Back (Write-Behind)**, writes update **only the in-memory cache immediately** and return `200 OK`, while background workers asynchronously batch and flush dirty entries to the database later.",
    mentalModel:
      "Taking rapid notes on a whiteboard (Cache) during a fast lecture and transcribing them neatly into your permanent notebook (DB) once every 5 minutes.",
    whyItExists:
      "Turns 100,000 tiny random disk writes/sec (e.g., viral view/like counters or GPS state) into coalesced batch DB writes with sub-millisecond caller latency.",
    whatItIs:
      "- Multiple writes to the same key coalesce in memory before hitting DB once.\n- **Risk:** If the cache node crashes before flushing to DB, un-flushed writes in RAM are **permanently lost**.",
    tradeoffs: "Blazing write speed at the risk of data loss on sudden cache crash — NEVER use for bank balances or orders!",
    usedInProduction: "YouTube view counters, CPU L1/L2 caches, OS Page Cache, high-speed telemetry.",
    takeaways: ["Write-Back = instant cache write + async batch DB flush.", "Great for loss-tolerant counters; unsafe for critical ACID writes."],
    related: [
      { title: "Write-Through Caching", id: "hld-atomic-write-through" },
      { title: "Cache-Aside (Lazy Loading)", id: "hld-atomic-cache-aside" },
    ],
  }),

  hldConcept("hld-atomic-write-around", "Write-Around Caching", "Easy", {
    quickAnswer:
      "In **Write-Around**, writes go **directly to the database bypassing the cache entirely**; items enter the cache only when a subsequent read triggers a miss (often paired with Cache-Aside).",
    mentalModel:
      "Archiving new invoices straight into the back-room file cabinet (DB) without cluttering your front desk (Cache) until someone actually asks to inspect one.",
    whyItExists:
      "Bulk data imports or write-once/rarely-read logs (like audit events) would otherwise evict genuinely hot user keys out of Redis.",
    whatItIs:
      "1. Write -> Database directly (Cache untouched).\n2. Read -> Cache-Aside fetches from DB only if actually requested.",
    tradeoffs: "Immediately reading a newly written record incurs one cache miss, unless you explicitly warm hot items.",
    usedInProduction: "Audit log ingestion, bulk catalog uploads paired with Cache-Aside reads.",
    takeaways: ["Write-Around bypasses cache on write so cold writes don't pollute hot RAM.", "Standard companion to Cache-Aside."],
    related: [
      { title: "Cache-Aside (Lazy Loading)", id: "hld-atomic-cache-aside" },
      { title: "Write-Back (Write-Behind) Caching", id: "hld-atomic-write-back" },
    ],
  }),

  hldConcept("hld-atomic-hot-keys", "Hot Keys in Distributed Caches", "Medium", {
    quickAnswer:
      "A **Hot Key** occurs when a single viral key (like a celebrity post or flash-sale SKU) routes 100% of its traffic to **one Redis shard**, saturating that single node's CPU/NIC even though the rest of the cluster is idle.",
    mentalModel:
      "Opening 20 checkout lanes at a supermarket, but 5,000 shoppers all try to buy from Lane 3 because only Lane 3 holds the concert tickets.",
    whyItExists:
      "Consistent hashing guarantees one shard owns one key, so horizontal Redis sharding does NOT protect against single-key hotspots.",
    whatItIs:
      "**3 Fixes:**\n1. **L1 In-Process Cache:** Cache the hot key for 5–10s inside each app pod's RAM (Caffeine).\n2. **Key Replication (Salting):** Store `hot_key#0`..`hot_key#9` across 10 shards and pick a random suffix on read.\n3. **Read Replicas:** Route reads across Redis replicas.",
    tradeoffs: "In-process L1 caches cut Redis load by 100x but allow up to 5–10s staleness across pods.",
    usedInProduction: "URL Shortener viral links, Instagram celebrity posts, Amazon Prime Day SKUs.",
    takeaways: ["Sharding fixes total data volume, NOT single-key hotspots.", "Solve Hot Keys with short-TTL L1 local cache or salted replicated keys."],
    related: [
      { title: "Cache Penetration, Stampede & Avalanche", id: "hld-cache-3" },
      { title: "Redis vs Memcached", id: "hld-cache-4" },
    ],
  }),

  // --- Messaging & Distributed Systems ---
  hldConcept("hld-atomic-msg-ordering", "Message Ordering Guarantees in Kafka & Queues", "Medium", {
    quickAnswer:
      "In Apache Kafka, strict FIFO ordering is guaranteed **within a single partition**, NOT globally across a topic. Route all related events (`order_id` or `chat_id`) to the same partition via a deterministic **Partition Key**.",
    mentalModel:
      "A bank with 4 teller windows cannot guarantee order across customers in different lines, so you put all updates for Account #42 in Line #2 so they execute in exact sequence.",
    whyItExists:
      "`OrderPaid` arriving before `OrderCreated` breaks state machines if related events scatter across parallel partitions.",
    whatItIs:
      "1. Set **Partition Key = `entity_id`** (`chat_id`, `order_id`, `user_id`).\n2. Producer computes `hash(key) % numPartitions` -> all events for that entity land in the same ordered log.\n3. **Max Parallelism:** One partition can be consumed by at most **1 consumer thread** inside a Consumer Group.",
    tradeoffs: "Global ordering (1 partition) throttles throughput to 1 consumer; per-entity key partitioning balances strict ordering with parallel scale.",
    usedInProduction: "WhatsApp per-chat ordering, E-Commerce order lifecycle, Banking CDC streams.",
    takeaways: ["Ordering in Kafka is per-partition, driven by the Partition Key.", "Avoid producer retries reordering batches by enabling `enable.idempotence=true`."],
    related: [
      { title: "RabbitMQ vs Apache Kafka Architecture", id: "hld-queue-1" },
      { title: "Idempotent APIs & Idempotency Keys", id: "hld-queue-4" },
    ],
  }),

  hldConcept("hld-atomic-cap", "CAP Theorem", "Medium", {
    quickAnswer:
      "The **CAP Theorem** states that during a **Network Partition (P)** when nodes cannot communicate across a split, a distributed data store must choose between **Consistency (C — reject or stall writes until synced)** or **Availability (A — keep serving every node, risking stale data)**.",
    mentalModel:
      "Two bank ATMs lose their fiber connection between New York and London (**Partition**). ATM London must decide: shut down withdrawals (**CP — stay consistent**) or keep dispensing cash offline and reconcile later (**AP — stay available**).",
    whyItExists:
      "Real cloud networks drop packets and sever fiber links unexpectedly. Every distributed database must decide how to behave during splits.",
    whatItIs:
      "- **Partition Tolerance (P):** Non-negotiable in distributed systems because networks always fail occasionally.\n- **CP Systems (ZooKeeper, etcd, HBase, Spanner):** Reject minority-side writes during a split so linearizability holds.\n- **AP Systems (Cassandra, DynamoDB eventual):** Accept reads/writes on both sides and resolve conflicts later (Last-Write-Wins / Vector Clocks).",
    tradeoffs: "Do NOT memorize databases blindly — you can configure **Quorums (`R + W > N`)** in Cassandra/DynamoDB to tune per-query CP vs AP behavior!",
    usedInProduction: "Banking/Inventory seat locks (CP) vs Social feeds/DNS/Caching (AP).",
    takeaways: ["Networks always partition, so real choices are CP vs AP during failures.", "CAP says nothing about latency during normal operation — that is PACELC."],
    related: [
      { title: "PACELC Theorem", id: "hld-atomic-pacelc" },
      { title: "Consistency Models", id: "hld-atomic-consistency-models" },
    ],
  }),

  hldConcept("hld-atomic-pacelc", "PACELC Theorem", "Medium", {
    quickAnswer:
      "**PACELC** extends CAP by stating: **If there is a Partition (P)**, trade **Availability (A) vs Consistency (C)**; **Else (E — during normal healthy operation)**, trade **Latency (L) vs Consistency (C)**.",
    mentalModel:
      "CAP only plans for an earthquake (network split); PACELC explains the everyday commute trade-off: do we wait 80ms for every cross-continent replica to ACK (**PC/EC**), or reply in 2ms locally (**PA/EL**)?",
    whyItExists:
      "In 99.9% of uptime there is no partition, yet databases still differ wildly on latency vs strict consistency.",
    whatItIs:
      "- **PC/EC (Spanner, CockroachDB):** Consistent under partition AND pays consensus/quorum latency normally.\n- **PA/EL (DynamoDB eventual, Cassandra default):** Always available AND returns fast local responses without synchronous cross-node waiting.\n- **PA/EC (MongoDB primary reads / tunable quorum):** Available on split if desired, consistent reads normally.",
    tradeoffs: "Synchronous cross-region replication guarantees strong reads everywhere at the cost of 50–150ms write latency.",
    usedInProduction: "Justifying DynamoDB vs Spanner vs PostgreSQL in HLD interviews.",
    takeaways: ["PACELC = CAP during Partition (P), plus Latency vs Consistency Else (E).", "Mention PACELC to show deep senior-level DB trade-off thinking."],
    related: [
      { title: "CAP Theorem", id: "hld-atomic-cap" },
      { title: "Quorum Reads & Writes (R + W > N)", id: "dist-cap-4" },
    ],
  }),

  hldConcept("hld-atomic-consistency-models", "Consistency Models (Strong, Linearizable, Causal & Eventual)", "Medium", {
    quickAnswer:
      "**Consistency Models** define the exact visibility contract after a write: **Strong/Linearizable** guarantees every reader globally sees the latest committed write immediately; **Causal** preserves cause-and-effect order; **Eventual** promises all replicas converge given time with no new writes.",
    mentalModel:
      "Linearizable = live PA announcement everyone hears at once; Causal = a comment always appears after the post it replies to; Eventual = gossip spreading across town until everyone knows by evening.",
    whyItExists:
      "Paying the latency cost of Linearizability for a YouTube like counter wastes 10x capacity, while Eventual Consistency on a bank balance causes overdrafts.",
    whatItIs:
      "1. **Linearizability (Strongest single-object):** Real-time global order (etcd, ZooKeeper, Raft quorum).\n2. **Read-Your-Own-Writes:** A user always sees their own edits right away (route writer's reads to Primary briefly).\n3. **Causal Consistency:** Operations causally linked stay ordered.\n4. **Eventual Consistency:** Replicas sync asynchronously (DNS, Cassandra default, Social Feeds).",
    tradeoffs: "Stronger consistency requires synchronous coordination (higher latency, lower availability under partition).",
    usedInProduction: "Banking/Seat Booking (Linearizable/ACID) vs News Feeds/Views/CDN (Eventual).",
    takeaways: ["Match consistency strength per feature: CP/Strong for money/locks, Eventual for feeds/counts.", "Read-Your-Own-Writes prevents user confusion with minimal cost."],
    related: [
      { title: "Database Replication Lag & Read-Your-Own-Writes", id: "hld-db-3" },
      { title: "CAP Theorem", id: "hld-atomic-cap" },
    ],
  }),

  // --- Security, Observability & Cloud ---
  hldConcept("hld-atomic-api-security", "API Security, OAuth 2.0 & JWT", "Medium", {
    quickAnswer:
      "**OAuth 2.0 + OIDC** handles delegated authorization and user authentication via an Identity Provider, issuing signed **JWT (JSON Web Token)** bearer tokens that API Gateways verify statelessly using cryptographic signatures.",
    mentalModel:
      "OAuth/OIDC is the airport check-in desk checking your passport and printing a digitally signed **boarding pass (JWT)** — every gate checks the signature without calling headquarters.",
    whyItExists:
      "Services shouldn't touch raw passwords or share one giant session DB across 50 microservices.",
    whatItIs:
      "- **JWT (`Header.Payload.Signature`):** Signed via `RS256`/`EdDSA` private key at Auth Server; verified anywhere with public JWKS key.\n- Keep Access Token TTL short (5–15 min) paired with revocable **Refresh Tokens** in HTTP-only cookies.\n- **RBAC / Scope Checks:** API Gateway enforces scopes; services enforce resource ownership (`order.userId == jwt.sub`).",
    tradeoffs: "JWTs cannot be revoked instantly without a Redis blocklist, so keep expiry short.",
    usedInProduction: "Keycloak, Auth0, Cognito + Kong/Envoy JWT filter.",
    takeaways: ["Access JWT = short-lived stateless proof; Refresh Token = long-lived & revocable.", "Never trust payload claims before verifying the signature and `exp`/`aud`/`iss`."],
    related: [
      { title: "API Gateway", id: "hld-atomic-api-gateway" },
      { title: "HTTPS & TLS Termination", id: "hld-atomic-tls-termination" },
    ],
  }),

  hldConcept("hld-atomic-ddos", "DDoS Protection & Edge Defense", "Medium", {
    quickAnswer:
      "**DDoS Protection** drops malicious volumetric (`L3/L4` SYN/UDP floods) and application-layer (`L7` HTTP floods) traffic **at the network edge (Anycast / WAF)** before packets ever reach origin servers or databases.",
    mentalModel:
      "Putting bouncers at the outer stadium perimeter (Cloudflare/Shield) stops a 100,000-person mob before they jam the building's front revolving doors.",
    whyItExists:
      "Even an auto-scaling Kubernetes cluster fails or runs up a massive cloud bill if L7 bot floods reach application pods and DBs.",
    whatItIs:
      "- **L3/L4 Defense:** Anycast scrubbing centers + SYN cookies drop volumetric packet floods.\n- **L7 Defense:** WAF rules, IP/User rate limiting, Geo-blocking, and CAPTCHA/Turnstile challenges.\n- Origin servers lock firewall security groups to accept traffic ONLY from Edge/LB IPs.",
    tradeoffs: "Aggressive WAF/rate limits risk blocking legitimate corporate NATs or mobile carrier IPs — combine IP reputation with behavioral signals.",
    usedInProduction: "Cloudflare Magic Transit/WAF, AWS Shield Advanced + WAF.",
    takeaways: ["Absorb DDoS at Anycast Edge/CDN, never inside origin app servers.", "Lock origin firewalls so attackers cannot bypass the CDN/WAF."],
    related: [
      { title: "Distributed Rate Limiting with Redis & Lua", id: "dist-lock-5" },
      { title: "DNS Resolution & Anycast Routing", id: "hld-atomic-dns-anycast" },
    ],
  }),

  hldConcept("hld-atomic-encryption-secrets", "Encryption (At Rest, In Transit) & Secrets Management", "Easy", {
    quickAnswer:
      "**Encryption in Transit** (`TLS 1.3`, `mTLS`) protects data moving over networks from eavesdropping; **Encryption at Rest** (`AES-256` with **KMS Envelope Encryption**) protects stored DB/S3 disks; **Secrets Managers** (Vault/AWS Secrets Manager) rotate DB passwords and API keys dynamically without code redeploys.",
    mentalModel:
      "In Transit = armored truck transporting cash between banks; At Rest = time-locked bank vault; KMS + Secrets Manager = the rotating key custodian.",
    whyItExists:
      "Hardcoding DB passwords in Git leaks production credentials, and unencrypted snapshots expose PII if a disk or S3 bucket is compromised.",
    whatItIs:
      "- **Envelope Encryption:** App generates a Data Encryption Key (DEK) to encrypt rows/files locally, and wraps the DEK using a Cloud KMS Master Key.\n- Zero plaintext secrets in `.env` repos or container images.",
    tradeoffs: "Client-side/row-level encryption disables server-side SQL `LIKE '%text%'` queries unless you maintain blind-index HMAC hashes.",
    usedInProduction: "AWS KMS + RDS AES-256 + HashiCorp Vault dynamic DB leases.",
    takeaways: ["TLS 1.3 for In Transit; AES-256 + KMS for At Rest.", "Never commit API keys or DB credentials to Git; use Secrets Manager with rotation."],
    related: [
      { title: "HTTPS & TLS Termination", id: "hld-atomic-tls-termination" },
      { title: "API Security, OAuth 2.0 & JWT", id: "hld-atomic-api-security" },
    ],
  }),

  hldConcept("hld-atomic-monitoring-slos", "Monitoring, RED/USE Metrics & SLIs/SLOs/SLAs", "Medium", {
    quickAnswer:
      "**Monitoring & Metrics** collect numeric time-series telemetry (**RED** for services: Rate, Errors, Duration; **USE** for infra: Utilization, Saturation, Errors) and evaluate them against **SLIs**, internal **SLOs**, and external **SLAs** using **Error Budgets**.",
    mentalModel:
      "Your car dashboard gauges (speed, RPM, engine temp) are Metrics; 'engine temp must stay below 100°C 99.9% of the time' is your SLO.",
    whyItExists:
      "Alerting on noisy symptoms like 'CPU > 75%' wakes engineers up at 3 AM when users aren't impacted. Alerting on SLO Error Budget burn catches real customer outages early.",
    whatItIs:
      "- **SLI (Indicator):** Measured ratio (e.g. `good_requests / total_requests`).\n- **SLO (Objective):** Internal target (e.g. `99.9% < 200ms over 30 days` -> 43 min/month error budget).\n- **SLA (Agreement):** Legal customer contract with refunds if breached (looser than SLO, e.g. `99.5%`).",
    tradeoffs: "Adding high-cardinality labels like `user_id` or `order_id` onto Prometheus metrics causes TSDB memory explosions — keep high-cardinality IDs in Logs/Traces, never Metric labels.",
    usedInProduction: "Prometheus + Grafana + Alertmanager across Kubernetes clusters.",
    takeaways: ["SLI = measurement, SLO = internal target, SLA = external contract.", "Never put unbounded IDs (userId) into metric labels."],
    related: [
      { title: "Centralized Logging & Distributed Tracing", id: "hld-atomic-logging-tracing" },
      { title: "Latency vs Throughput", id: "hld-atomic-latency-throughput" },
    ],
  }),

  hldConcept("hld-atomic-logging-tracing", "Centralized Logging & Distributed Tracing", "Medium", {
    quickAnswer:
      "**Centralized Logging** ships structured JSON logs from ephemeral pods to searchable stores (OpenSearch/Loki + S3), while **Distributed Tracing** (OpenTelemetry) propagates a shared `traceId` (`traceparent`) across HTTP, gRPC, and Kafka hops to pinpoint which service caused a slow request.",
    mentalModel:
      "Logs tell you *what error happened inside one room*; a Distributed Trace is a luggage barcode showing how long the bag spent at check-in, security, and baggage claim across 8 terminals.",
    whyItExists:
      "In microservices, container disks disappear when pods restart, and SSH-ing into 40 machines with `grep` is impossible during an outage.",
    whatItIs:
      "1. Gateway generates W3C `traceId`.\n2. Every HTTP/gRPC/Kafka hop forwards `traceparent` and logs `{traceId, spanId, latencyMs}` as JSON.\n3. FluentBit/OTel Collector batches and ships asynchronously (bounded buffer so logging never blocks app threads).",
    tradeoffs: "Tracing 100% of 100k RPS creates massive cost — use **Head/Tail Sampling** (keep 1% of normal requests, 100% of 5xx errors and >500ms traces).",
    usedInProduction: "OpenTelemetry + Jaeger/Tempo + OpenSearch + FluentBit.",
    takeaways: ["Every log line should carry `traceId` so metrics -> traces -> logs correlate in seconds.", "Sample normal traffic (1%), capture 100% of errors & slow tail traces."],
    related: [
      { title: "Monitoring, RED/USE Metrics & SLIs/SLOs", id: "hld-atomic-monitoring-slos" },
      { title: "Distributed Tracing across Microservices & Kafka", id: "hld-queue-5" },
    ],
  }),

  hldConcept("hld-atomic-cloud-deployment", "Cloud Deployment Strategies (Rolling, Blue-Green, Canary)", "Easy", {
    quickAnswer:
      "**Rolling Updates** replace pods incrementally with zero downtime; **Blue-Green** spins up an identical second environment and flips the Load Balancer for instant rollback; **Canary** shifts `1% -> 10% -> 100%` of live traffic while watching error/latency SLOs.",
    mentalModel:
      "Rolling = swapping bridge planks one by one while traffic drives; Blue-Green = building a parallel bridge and switching a single gate; Canary = letting 1% of cars test the new bridge first.",
    whyItExists:
      "Deploying new code simultaneously onto all servers causes downtime and blasts bugs to 100% of users at once.",
    whatItIs:
      "- All zero-downtime deployments MUST keep DB schema migrations **backward-compatible** (Expand-and-Contract pattern) because old and new code versions run simultaneously.",
    comparisonTable: {
      title: "Deployment Strategies",
      headers: ["Strategy", "Rollback Speed", "Extra Infra Cost", "Best For"],
      rows: [
        ["Rolling Update", "Medium (re-roll pods)", "Low (1 extra batch)", "Standard stateless services"],
        ["Blue-Green", "Instant (flip LB back)", "High (2x compute briefly)", "High-stakes releases needing instant rollback"],
        ["Canary", "Fast (drop 5% weight)", "Low", "Catching regressions early on 1–5% live users"],
      ],
    },
    tradeoffs: "Blue-Green doubles compute temporarily and still requires backward-compatible database schemas.",
    usedInProduction: "Kubernetes RollingUpdate, Argo Rollouts (Canary), AWS CodeDeploy (Blue-Green).",
    takeaways: ["Canary limits blast radius to 1–5% before full rollout.", "Always write backward-compatible DB migrations during zero-downtime deploys."],
    related: [
      { title: "Cloud Cost Optimization & Capacity Sizing", id: "hld-atomic-cloud-cost" },
      { title: "High Availability & Disaster Recovery Strategies", id: "sd-sec-rel-2" },
    ],
  }),

  hldConcept("hld-atomic-cloud-cost", "Cloud Cost Optimization & FinOps Sizing", "Easy", {
    quickAnswer:
      "**Cloud Cost Optimization** minimizes infrastructure spend per million requests without hurting SLOs by offloading reads to **CDN**, using **tiered storage lifecycle policies** (NVMe -> S3 Standard -> Glacier), and matching **Reserved vs Auto-Scaling vs Spot instances** to workload patterns.",
    mentalModel:
      "Don't rent 100 limousines 24/7 for a daily 1-hour rush — lease baseline buses (Reserved), hail taxis for peak (Auto-Scale), and use cheap standby vans for flexible cargo (Spot).",
    whyItExists:
      "An architecture achieving 99.99% availability at 5x the revenue per user is unsustainable in production.",
    whatItIs:
      "1. **CDN Offloading:** Raising CDN cache hit ratio from 60% -> 95% cuts origin compute and cloud egress costs massively.\n2. **Storage Tiering:** Hot data (last 7 days) in Redis/NVMe; warm in S3; cold (>90 days) in Glacier.\n3. **Compute Sizing:** Reserved/Savings Plans for steady baseline + Spot/Preemptible VMs for stateless batch/transcoding workers.",
    tradeoffs: "Spot instances can be reclaimed with 2 minutes notice — use only for idempotent queue/batch workers, never primary databases!",
    usedInProduction: "FinOps cost governance in AWS/GCP/Azure.",
    takeaways: ["CDN caching is the single biggest cost multiplier for read-heavy media apps.", "Use Spot VMs for fault-tolerant batch/Kafka workers, never stateful primaries."],
    related: [
      { title: "Content Delivery Networks (Push vs Pull CDN)", id: "hld-cache-5" },
      { title: "Cloud Deployment Strategies", id: "hld-atomic-cloud-deployment" },
    ],
  }),
];
