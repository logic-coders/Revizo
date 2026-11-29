import { Category } from "@/types";

export const hldFundamentalsCategory: Category = {
  id: "hld-fundamentals",
  title: "High-Level Design (HLD) Fundamentals",
  subTopics: [
    {
      id: "scalability-load-balancing",
      title: "Scalability & Load Balancing",
      questions: [
        {
          id: "hld-scale-1",
          question: "What is the difference between Vertical and Horizontal Scaling, and how do you make a service stateless?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Vertical scaling upgrades CPU, RAM, or disk on a single server, hitting hard hardware ceilings and single points of failure. Horizontal scaling adds commodity servers behind a load balancer, which requires keeping app tiers stateless by offloading session data to Redis or a database.",
            mentalModel: "• **Vertical scaling**: Hiring one bodybuilder to carry 10 bricks — eventually physical limits stop them.\n• **Horizontal scaling**: Hiring 10 regular builders working side-by-side behind one coordinator.",
            whatItIs: "**How Stateless Horizontal Scaling Works Step-by-Step:**\n\n1. **Externalize User Session State**: Remove in-memory HTTP sessions and move login/cart state to shared Redis or JWT tokens.\n2. **Place Load Balancer at Edge**: Put an L7 load balancer or ingress controller in front of identical container replicas.\n3. **Route Any Request Anywhere**: Because instances hold zero user-specific memory, any request can land on any healthy node safely.\n4. **Autoscale Out or In Without Drops**: Add or drain container instances on traffic spikes without logging active users out.",
            whyItExists: "Single servers top out on sockets, cores, and cost; distributed services need elastic capacity without SPOFs.",
            comparisonTable: {
              title: "Vertical Scaling (Scale-Up) vs Horizontal Scaling (Scale-Out)",
              headers: ["Dimension", "Vertical Scaling (Scale-Up)", "Horizontal Scaling (Scale-Out)"],
              rows: [
                ["Scaling Approach", "Upgrade hardware (CPU, RAM, NVMe) on 1 machine", "Add commodity VM/container instances behind a Load Balancer"],
                ["Ceiling / Capacity", "Hard physical ceiling (socket / RAM bus limit)", "Theoretically unlimited horizontal elasticity"],
                ["Downtime Risk", "Requires reboot / maintenance window to resize", "Zero downtime (rolling deployments & dynamic autoscaling)"],
                ["Fault Tolerance", "Single Point of Failure (SPOF); server crash kills app", "High Availability (HA); traffic fails over to healthy nodes"],
                ["Cost Curve", "Exponentially expensive for ultra high-end hardware", "Linear & cost-effective using standard cloud instances"],
                ["Session State", "Can keep state in local server heap memory", "Requires 100% Stateless architecture (state in Redis/DB)"],
                ["Network Latency", "Zero distributed network hops (all in-memory)", "Small network hop to centralized cache (Redis: <1ms)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// ❌ STATEFUL ANTI-PATTERN (Breaks horizontal scaling)\n@RestController\npublic class CartController {\n    // Bound to local server JVM heap! If server crashes or LB routes to node 2, cart is lost!\n    private Map<String, List<Item>> userCarts = new ConcurrentHashMap<>();\n}\n\n// ✅ STATELESS BEST PRACTICE (Scales to infinity)\n@RestController\npublic class CartController {\n    private final RedisTemplate<String, CartDto> redisTemplate;\n\n    @PostMapping(\"/cart/add\")\n    public ResponseEntity<Void> addToCart(@AuthenticationPrincipal User user, @RequestBody Item item) {\n        // State lives in shared Redis cluster accessible by all 100 app instances\n        redisTemplate.opsForList().rightPush(\"cart:\" + user.getId(), item);\n        return ResponseEntity.ok().build();\n    }\n}"
            },
            tradeoffs: "• **Extra Network Hop**: Statelessness adds `< 1ms` cache or DB round-trips compared to local JVM heap memory.\n• **Operational Overhead**: Early startups (`< 5,000 DAU`) scale faster and cheaper vertically before adding distributed load balancing.",
            theyMightAskNext: [
              {
                "question": "What are Sticky Sessions and why are they considered an architectural anti-pattern?",
                "answer": "Sticky sessions (session affinity) configure the load balancer to route all requests from a specific user IP/cookie to the same physical server. It causes uneven traffic distribution, prevents autoscaling down, and loses user data when a node crashes."
              },
              {
                "question": "How do you drain in-flight requests cleanly during horizontal scale-in?",
                "answer": "Use Graceful Shutdown: fail Readiness probe immediately (Load Balancer stops sending new requests), wait for active HTTP/DB requests up to a 30s termination grace period, then exit cleanly."
              }
            ],
            usedInProduction: "Standard architecture for Netflix and Uber: edge API services are 100% stateless, scaling from 200 to 2,000 EC2 instances dynamically during peak evening hours.",
            relatedTopics: ["Load Balancing", "Redis Caching", "Microservices"]
          }
        },
        {
          id: "hld-scale-2",
          question: "What is the difference between Layer 4 (L4) and Layer 7 (L7) Load Balancers?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Layer 4 load balancers route packets rapidly using only IP address and TCP/UDP port without reading application payloads. Layer 7 load balancers terminate TLS and inspect URLs, headers, and cookies to perform content-based routing, auth checks, and rate limiting.",
            mentalModel: "• **L4 Balancer**: Post office sorting letters strictly by the outer ZIP code (ultra-fast, blind to contents).\n• **L7 Balancer**: Office clerk opening each envelope to route invoices vs VIP support requests.",
            whatItIs: "**How L4 and L7 Load Balancing Fit Together Step-by-Step:**\n\n1. **L4 Transport Routing**: Client packet hits L4 edge (AWS NLB / Linux IPVS), which maps `(clientIP, port)` to a healthy target IP at NIC speed.\n2. **L7 Application Termination**: Traffic reaches an L7 proxy (ALB, NGINX, Envoy), which decrypts TLS (`HTTPS`) and parses HTTP/gRPC headers.\n3. **Smart Rule Matching**: L7 inspects `/api/video` vs `/api/auth`, cookies, or JWT claims to route to specialized microservices.\n4. **Two-Tier Enterprise Pattern**: Edge uses L4 for massive DDoS/packet throughput forwarding directly into L7 ingress proxies.",
            whyItExists: "Balances raw multi-million-PPS TCP throughput at L4 against intelligent HTTP routing and WAF enforcement at L7.",
            comparisonTable: {
              title: "Layer 4 (Transport) vs Layer 7 (Application) Load Balancers",
              headers: ["Dimension", "Layer 4 (L4) Load Balancer", "Layer 7 (L7) Load Balancer"],
              rows: [
                ["OSI Layer", "Transport Layer (TCP / UDP)", "Application Layer (HTTP, HTTPS, gRPC, WebSocket)"],
                ["Inspection Depth", "Packet headers only (IP + Port); payload is blind", "Deep packet inspection (Headers, Cookies, URL Path, Body)"],
                ["Routing Capability", "IP hash, Round-Robin, Least Connections", "Path-based routing (/api/video vs /api/auth), Header routing"],
                ["TLS / SSL", "TLS Passthrough (cannot decrypt traffic)", "TLS Termination & SSL offloading at edge"],
                ["Throughput & Latency", "Ultra-fast; millions of packets/sec with minimal latency", "Slightly higher latency (must decrypt & buffer HTTP frames)"],
                ["Resource Usage", "Minimal CPU & RAM overhead", "Higher CPU consumption (SSL decryption & string parsing)"],
                ["Sticky Sessions", "Client IP address affinity only", "Cookie-based sticky sessions and JWT inspection"],
                ["Industry Standards", "AWS NLB, Linux IPVS, HAProxy (TCP mode)", "AWS ALB, NGINX, Envoy, Traefik, Kong"]
              ]
            },
            codeDemo: {
              language: "nginx",
              code: "# Layer 7 Routing in NGINX (Content-Based Routing)\nhttp {\n    upstream auth_service {\n        server 10.0.1.10:8080;\n        server 10.0.1.11:8080;\n    }\n    upstream order_service {\n        server 10.0.2.10:8080;\n        server 10.0.2.11:8080;\n    }\n\n    server {\n        listen 80;\n        # Route based on HTTP URL Path (L7 feature)\n        location /api/v1/auth/ {\n            proxy_pass http://auth_service;\n        }\n        location /api/v1/orders/ {\n            proxy_pass http://order_service;\n        }\n    }\n}"
            },
            tradeoffs: "• **CPU Cost at L7**: TLS termination and HTTP parsing burn significantly more CPU and RAM than L4 packet forwarding.\n• **Cookie Affinity Only at L7**: L4 cannot read HTTP cookies — it only sees source IPs (which collide behind corporate NATs).",
            theyMightAskNext: [
              {
                "question": "Can an L4 load balancer perform sticky sessions based on HTTP cookies?",
                "answer": "No. Cookies exist in HTTP headers at Layer 7. L4 can only perform affinity based on Client IP address."
              },
              {
                "question": "Why use TLS Termination at the L7 Load Balancer instead of passing HTTPS through to app pods?",
                "answer": "Centralizing TLS termination offloads heavy RSA/ECDSA handshake CPU to edge proxies, unlocks L7 URL/cookie inspection and WAF filtering, and simplifies SSL certificate rotation."
              }
            ],
            usedInProduction: "• AWS ALB routes path-based microservices\n• Cloudflare uses L4 Maglev/XDP for DDoS mitigation and L7 Envoy for WAF and caching.",
            relatedTopics: ["Reverse Proxy", "API Gateway", "TLS Termination"]
          }
        },
        {
          id: "hld-scale-3",
          question: "Can you compare the common Load Balancing Algorithms: Round Robin, Least Connections, and Consistent Hashing?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Round Robin cycles evenly across servers for uniform tasks, while Least Connections routes to whichever server holds the fewest active sockets for variable or long-lived traffic. Consistent Hashing maps request keys onto a hash ring so keys stick to the same server with minimal disruption when nodes scale.",
            mentalModel: "• **Round Robin**: Dealing cards clockwise one by one.\n• **Least Connections**: Picking the grocery checkout lane with the fewest carts right now.\n• **Consistent Hashing**: Mapping customers A–Z to fixed desks so adding one desk moves only a sliver of callers.",
            whatItIs: "**How Consistent Hashing Minimizes Rebalancing Step-by-Step:**\n\n1. **Map Nodes to `0 .. 2^32 - 1` Ring**: Hash each server IP multiple times (`100–200` Virtual Nodes) onto a circular ring to avoid uneven gaps.\n2. **Hash Incoming Request Key**: Compute `hash(userId)` or `hash(cacheKey)` onto the same circle.\n3. **Walk Clockwise to First Node**: Send the request to the first virtual node encountered clockwise.\n4. **Add or Remove 1 Server Safely**: Only keys sitting in the slice adjacent to the changed node move (`~K/N` keys instead of `100%` under modulo hashing).",
            whyItExists: "Standard `hash(key) % N` invalidates nearly every cache entry when `N` changes, whereas poor LB algorithms create CPU hot-spots.",
            comparisonTable: {
              "title": "Load Balancing Algorithms Compared",
              "headers": [
                "Algorithm",
                "Routing Basis",
                "Node Scaling Impact",
                "Best Production Fit"
              ],
              "rows": [
                [
                  "Round Robin / Weighted RR",
                  "Sequential rotation across instances",
                  "Simple slot add/remove",
                  "Stateless web APIs with uniform quick requests"
                ],
                [
                  "Least Connections",
                  "Lowest live active socket count",
                  "Adapts automatically to slow nodes",
                  "WebSockets, DB proxies, variable compute APIs"
                ],
                [
                  "Consistent Hashing",
                  "Hash ring key affinity + Virtual Nodes",
                  "Moves only `~1/N` keys on resize",
                  "Distributed caches (Memcached/Redis), sticky shards"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Consistent Hashing Concept in Java (TreeMap based ring)\npublic class ConsistentHashRouter<T> {\n    private final SortedMap<Long, T> ring = new TreeMap<>();\n    private final int numberOfReplicas; // Virtual nodes\n\n    public ConsistentHashRouter(int numberOfReplicas, Collection<T> nodes) {\n        this.numberOfReplicas = numberOfReplicas;\n        for (T node : nodes) add(node);\n    }\n\n    public T get(String key) {\n        if (ring.isEmpty()) return null;\n        long hash = hash(key);\n        if (!ring.containsKey(hash)) {\n            SortedMap<Long, T> tailMap = ring.tailMap(hash);\n            hash = tailMap.isEmpty() ? ring.firstKey() : tailMap.firstKey();\n        }\n        return ring.get(hash);\n    }\n}"
            },
            tradeoffs: "• **Uniform vs Variable Workloads**: Round Robin overloads nodes if one request takes 10s while others take 5ms — use Least Connections instead.\n• **Skew Without Vnodes**: Always configure Virtual Nodes (`100+` per box) so physical servers share ring arcs evenly.",
            theyMightAskNext: [
              {
                "question": "Why are Virtual Nodes essential in Consistent Hashing?",
                "answer": "Without virtual nodes, servers map to uneven arcs on the hash ring, causing severe traffic skew. Virtual nodes (e.g. 100-200 points per physical machine) distribute load evenly across all nodes."
              },
              {
                "question": "How does Bounded-Load Consistent Hashing protect viral keys?",
                "answer": "Introduced by Google (Vimeo/Maglev), if a target shard exceeds `1.25x` average cluster load during a hot spike, consistent hashing spills excess reads deterministically onto the next clockwise ring node."
              }
            ],
            usedInProduction: "Consistent hashing is the core routing algorithm in Apache Cassandra, Amazon DynamoDB, Akamai CDN, and Memcached client drivers.",
            relatedTopics: ["Consistent Hashing", "Distributed Caching", "L4 vs L7 Load Balancing"]
          }
        },
        {
          id: "hld-scale-4",
          question: "What is the difference between a Reverse Proxy, a Forward Proxy, and an API Gateway?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A Forward Proxy acts on behalf of clients to filter outbound internet traffic and mask client IPs. A Reverse Proxy fronts backend servers to terminate SSL and balance load, while an API Gateway extends a reverse proxy with microservice authentication, rate limiting, and protocol translation.",
            mentalModel: "• **Forward Proxy**: Executive assistant dialing outbound calls so outsiders only see the company number.\n• **Reverse Proxy**: Building lobby receptionist directing guests to internal floors.\n• **API Gateway**: Airport terminal validating boarding passes, tickets, and baggage before gate entry.",
            whatItIs: "**Traffic Paths Through Each Proxy Layer:**\n\n1. **Forward Proxy Path (Client-Side)**: `Client -> Forward Proxy -> Internet -> Target Server`. Masks client IP and enforces corporate egress firewalls.\n2. **Reverse Proxy Path (Server-Side)**: `Client -> Internet -> Reverse Proxy -> App Pool`. Terminates TLS, serves cached assets, and hides backend IPs.\n3. **API Gateway Path (Microservices)**: `Client -> API Gateway (JWT Auth + Rate Limit + Canary Route) -> Domain Services`. Centralizes cross-cutting API concerns cleanly.",
            whyItExists: "Prevents teams from duplicating SSL, JWT validation, throttling, and logging inside dozens of individual microservices.",
            comparisonTable: {
              title: "Forward Proxy vs Reverse Proxy vs API Gateway",
              headers: ["Feature", "Forward Proxy", "Reverse Proxy", "API Gateway"],
              rows: [
                ["Protects", "Client", "Server", "Microservices"],
                ["Network Location", "Client-side private network / edge", "Server edge / DMZ", "Microservices ingress entry"],
                ["Primary Purpose", "Client anonymity, egress content filtering, cache", "Ingress traffic security, SSL termination, load balancing", "JWT authentication, rate limiting, routing, canary"],
                ["Protocol Handling", "Forward HTTP/HTTPS, SOCKS", "L4/L7 TCP, HTTP/1.1, HTTP/2", "REST, gRPC, WebSocket, GraphQL translation"],
                ["Real-World Examples", "Squid, Apache Traffic Server", "NGINX, HAProxy, Traefik, Envoy", "Kong, Spring Cloud Gateway, AWS API Gateway"]
              ]
            },
            codeDemo: {
              language: "nginx",
              code: `# NGINX Reverse Proxy & Upstream Load Balancing Configuration
upstream backend_microservices {
    server app-node1.internal:8080 weight=3;
    server app-node2.internal:8080 weight=2;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name api.revizo.com;

    # SSL Termination at edge
    ssl_certificate     /etc/ssl/certs/api.crt;
    ssl_certificate_key /etc/ssl/private/api.key;

    location /api/v1/orders {
        proxy_pass http://backend_microservices;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}`
            },
            tradeoffs: "• **Keep Business Logic Out**: Embedding heavy orchestration or database joins inside an API Gateway turns it into a fragile monolith bottleneck.\n**Extra Hop Latency:**\n• Adds `1–5ms` hop overhead\n• Run redundant multi-AZ gateways to eliminate SPOFs.",
            theyMightAskNext: [
              {
                "question": "What is the Backend For Frontend (BFF) pattern?",
                "answer": "Creating dedicated API gateways tailored to specific client interfaces (e.g., one BFF for mobile iOS/Android optimizing for low bandwidth, and another BFF for desktop web)."
              },
              {
                "question": "Should API Gateways perform JWT validation or forward raw tokens downstream?",
                "answer": "Validate signature and rate limits at the edge API Gateway to block malicious unauthenticated requests immediately, then pass verified identity claims via compact signed internal headers (`X-User-Id`)."
              }
            ],
            usedInProduction: "• Netflix Zuul / Spring Cloud Gateway act as API gateways routing to 1,000+ microservices\n• NGINX sits in front as the reverse proxy.",
            relatedTopics: ["L4 vs L7 Load Balancing", "Rate Limiting", "Spring Cloud Gateway"]
          }
        },
        {
          id: "hld-scale-5",
          question: "How do Active-Active and Active-Passive High Availability (HA) architectures differ?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Active-Passive runs one live primary server while keeping a standby node synced and idle until automatic failover promotes it. Active-Active spreads live traffic across multiple active nodes or regions concurrently, eliminating idle hardware and delivering near-zero failover downtime.",
            mentalModel: "• **Active-Passive**: Carrying a spare tire in your trunk — you pull over to swap it after a flat.\n• **Active-Active**: Twin-engine jet flying on both engines simultaneously — losing one causes zero stall.",
            whatItIs: "**How Failover Works in Active-Passive vs Active-Active:**\n\n1. **Active-Passive Flow**:\n  - Primary serves 100% of writes\n  - Standby mirrors WAL logs continuously. Heartbeat timeout (`10–30s`) triggers leader promotion and DNS/VIP update.\n2. **Active-Active Flow**: Anycast DNS / Global LB distributes live reads and writes across multiple instances or continents simultaneously.\n3. **Conflict Handling**: Active-Active must either partition writes by user home region or reconcile simultaneous multi-master writes via CRDTs/LWW.",
            whyItExists: "Single servers crash regularly; enterprises need four-nines (`99.99%`, `~52m/yr`) or five-nines uptime guarantees.",
            comparisonTable: {
              title: "Active-Passive vs Active-Active High Availability",
              headers: ["Dimension", "Active-Passive (Master-Standby)", "Active-Active (Multi-Master)"],
              rows: [
                ["Traffic Handling", "1 primary active, 1 standby idle", "All nodes actively process live traffic"],
                ["Hardware Utilization", "50% wasted capacity (standby idle)", "100% compute utilization across all nodes"],
                ["Failover Time (RTO)", "Seconds to minutes (requires promotion)", "Near 0 ms (immediate traffic redirection)"],
                ["Data Loss Risk (RPO)", "Minimal with sync replication; potential lag with async", "Risk of write conflicts / split-brain state"],
                ["System Complexity", "Low (single master writer, standard replicas)", "Very High (conflict resolution, CRDTs, multi-region sync)"],
                ["Consistency Model", "Strong Consistency (linearizable writes)", "Eventual Consistency (Last-Write-Wins / vector clocks)"],
                ["Primary Use Cases", "Banking ledgers, relational OLTP databases", "Global CDN, DNS, multi-region payment gateways (Visa)"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: `# Keepalived / HAProxy VRRP Configuration for Active-Passive Failover
vrrp_script check_haproxy {
    script "killall -0 haproxy"
    interval 2
    weight 2
}

vrrp_instance VI_1 {
    state MASTER            # BACKUP on passive node
    interface eth0
    virtual_router_id 51
    priority 101            # Priority 100 on passive standby
    virtual_ipaddress {
        192.168.1.100       # Floating Virtual IP (VIP) transfers on failure
    }
    track_script {
        check_haproxy
    }
}`
            },
            tradeoffs: "• **Active-Passive**: Simple linearizable strong consistency, but 50% hardware sits idle and failover takes seconds.\n• **Active-Active**: Near-zero RTO and full hardware use, but concurrent multi-region database writes risk write conflicts.",
            theyMightAskNext: [
              {
                "question": "What is Split-Brain in High Availability clusters?",
                "answer": "A network partition where the active and passive nodes lose communication. Both assume the other is dead, and both promote themselves to active master, corrupting the database with divergent conflicting writes."
              },
              {
                "question": "What is Quorum Witness / Tie-Breaker in 2-Node Active-Passive clusters?",
                "answer": "Without a 3rd witness node in a separate AZ, losing the link between Node A and Node B causes both to assume the other died (Split-Brain). A witness breaks ties cleanly via quorum."
              }
            ],
            usedInProduction: "• Banking databases use Active-Passive with automated failover for strict ACID safety\n• Global payment networks (Visa/Mastercard) use multi-region Active-Active.",
            relatedTopics: ["CAP Theorem", "Consensus Algorithms", "Database Replication"]
          }
        },
        {
          id: "hld-scale-6",
          question: "How do Cloud Auto-Scaling and Health Checks prevent service flapping during traffic surges?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Auto-scaling dynamically adjusts compute replicas from load metrics like RPS or p99 latency, while cooldown windows and hysteresis thresholds stop servers from rapidly booting and terminating (flapping). Distinct liveness and readiness health checks ensure traffic only reaches warmed instances.",
            mentalModel: "Like a smart thermostat with a deadband:\n• Turning heat on at `68°F` and off at `72°F` prevents rapid on/off clicking at `70°F`.\n• Cooldown periods work identically for server fleets.",
            whatItIs: "**How Healthy Auto-Scaling Avoids Flapping Step-by-Step:**\n\n1. **Pick Right Scaling Signal**: Prefer Request Per Second (RPS) or queue depth over raw CPU, since I/O-bound services exhaust threads long before CPU hits 70%.\n2. **Gate Traffic via Separate Probes**:\n  - Fail **Readiness** checks while warming caches (pauses routing without reboot)\n  - Fail **Liveness** checks only on deadlocked crashes.\n3. **Trigger Asymmetric Scale-Out / Scale-In**:\n  - Scale out aggressively within seconds\n  - Stabilize scale-in with `300s` cooldown stabilization windows.\n4. **Handle Flash Spikes Early**: Pair scheduled pre-warming ahead of known launches since cold VMs take 3–5 minutes to boot.",
            whyItExists: "Traffic varies 5–10x between noon peaks and 3 AM lows; static sizing wastes money or crashes during viral bursts.",
            comparisonTable: {
              "title": "Kubernetes Health Probes & Auto-Scaling Controls",
              "headers": [
                "Control",
                "Purpose",
                "Failure Action",
                "Best Metric / Rule"
              ],
              "rows": [
                [
                  "Startup Probe",
                  "Protects slow JVM/Spring boot initialization",
                  "Delays liveness/readiness until ready",
                  "Poll every 5s up to ~60-120s boot time"
                ],
                [
                  "Readiness Probe",
                  "Checks downstream DB/cache readiness",
                  "Removes pod IP from Load Balancer safely",
                  "Shallow DB/dependency ping; zero pod kill"
                ],
                [
                  "Liveness Probe",
                  "Detects deadlocked/stuck process",
                  "Restarts container automatically",
                  "Lightweight internal loop check ONLY (no external DB)"
                ],
                [
                  "Cooldown / Hysteresis",
                  "Stabilizes replica count oscillation",
                  "Ignores scale-in briefly after scale-out",
                  "Scale out fast (`0-30s`), scale down slow (`300s`)"
                ]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# Kubernetes HPA with Flapping Stabilization Window\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: order-service-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: order-service\n  minReplicas: 5\n  maxReplicas: 50\n  metrics:\n    - type: Resource\n      resource:\n        name: cpu\n        target:\n          type: Utilization\n          averageUtilization: 70\n  behavior:\n    scaleDown:\n      stabilizationWindowSeconds: 300 # Wait 5 minutes before scaling in to prevent flapping!"
            },
            tradeoffs: "• **Scale-In Delay Cost**: Longer stabilization cooldown windows keep cloud billing slightly higher after peaks to protect stability.\n• **Aggressive Liveness Anti-Pattern**: Tight liveness timeouts reboot slow healthy pods during GC pauses, triggering cascading cluster storms.",
            theyMightAskNext: [
              {
                "question": "What metrics are best for auto-scaling web services?",
                "answer": "Avoid relying solely on CPU utilization; use Request Count Per Target (RPS) or concurrency queue depth, as I/O-bound services can run out of threads while CPU remains at only 30%."
              },
              {
                "question": "Why should Readiness probes never check external third-party APIs?",
                "answer": "If Stripe goes slow for 5 seconds and your Readiness probe marks every app pod unready, your load balancer removes 100% of pods—turning a partial third-party glitch into a full outage!"
              }
            ],
            usedInProduction: "Standard in all Kubernetes production clusters managing millions of pods on AWS EKS and Google GKE.",
            relatedTopics: ["Kubernetes Probes", "Graceful Shutdown", "Vertical vs Horizontal Scaling"]
          }
        }
      ]
    },
    {
      id: "caching-cdn",
      title: "Distributed Caching & CDN",
      questions: [
        {
          id: "hld-cache-1",
          question: "What are the 4 primary Caching Strategies: Cache-Aside, Write-Through, Write-Back, and Write-Around?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Cache-Aside lets the app read cache first and lazy-load misses from the database, whereas Write-Through updates cache and database synchronously together. Write-Back buffers writes inside cache for async DB flushing at extreme speed, and Write-Around writes straight to DB so cold bulk data never pollutes RAM.",
            mentalModel: "**Cache-Aside:**\n• Check your desk first\n• If missing, walk to archive and leave a copy on your desk.\n• **Write-Through**: Hand paper to an assistant who files both desk copy and vault together.\n• **Write-Back**: Drop papers into an outbox basket for batched night filing.\n• **Write-Around**: Walk cold invoices directly to archive storage.",
            whatItIs: "**Read & Write Flow in Each Caching Strategy Step-by-Step:**\n\n1. **Cache-Aside (Lazy Loading)**: App checks Redis; on miss, reads DB, writes value to Redis with TTL, and returns result. On write, update DB then **delete** cache key.\n2. **Write-Through**:\n  - App always writes to Cache layer\n  - Cache synchronously writes DB before confirming `200 OK` (reads are cache-warm).\n3. **Write-Back (Write-Behind)**:\n  - App writes only to Redis (`< 1ms`)\n  - Background workers coalesce duplicate edits and asynchronously flush batches to DB.\n4. **Write-Around**: Large infrequent writes go straight to DB bypassing Redis entirely, leaving hot read cache unpolluted.",
            whyItExists: "Memory stores serve `100,000+ QPS` under `1ms`, lifting pressure off disk-bound databases capping around `1,000–5,000 QPS`.",
            comparisonTable: {
              "title": "4 Caching Strategies Compared",
              "headers": [
                "Strategy",
                "Read Speed",
                "Write Speed",
                "Consistency / Risk",
                "Best Production Use Case"
              ],
              "rows": [
                [
                  "Cache-Aside (Lazy)",
                  "Slow on cold miss; `<1ms` warm",
                  "Standard DB write + key delete",
                  "Stale window until TTL / delete",
                  "90% of general web apps (profiles, feeds, catalogs)"
                ],
                [
                  "Write-Through",
                  "Always fast (cache pre-warmed)",
                  "Slower (sync double write)",
                  "Strong cache-DB alignment",
                  "Configs, feature flags, moderate-write hot reads"
                ],
                [
                  "Write-Back (Behind)",
                  "Ultra-fast (`<1ms` from RAM)",
                  "Ultra-fast (`<1ms` coalesced)",
                  "Risk of data loss if cache dies",
                  "Video view counts, analytics counters, IoT ingestion"
                ],
                [
                  "Write-Around",
                  "Slow on recently written keys",
                  "Fast DB append",
                  "Avoids polluting hot RAM",
                  "Audit logs, rarely-read historical uploads"
                ]
              ]
            },
            flowDiagram: {
              "title": "Cache-Aside Read Miss & Safe Write Invalidation",
              "subtitle": "Preventing stale reads when multiple instances update rows concurrently",
              "steps": [
                {
                  "step": 1,
                  "title": "Read Requests Key user:101",
                  "desc": "Service checks Redis before touching database"
                }
              ],
              "branches": {
                "condition": "Redis Lookup Result",
                "options": [
                  {
                    "label": "Cache Hit (~95%)",
                    "badgeText": "< 1ms",
                    "color": "green",
                    "steps": [
                      {
                        "step": "2a",
                        "title": "Return Cached JSON",
                        "desc": "Database receives zero load"
                      }
                    ]
                  },
                  {
                    "label": "Cache Miss (~5%)",
                    "badgeText": "Lazy Load",
                    "color": "blue",
                    "steps": [
                      {
                        "step": "2b",
                        "title": "Query DB & Populate Cache",
                        "desc": "Read PostgreSQL row, write Redis with TTL + jitter"
                      }
                    ]
                  }
                ]
              },
              "postBranchSteps": [
                {
                  "step": 3,
                  "title": "On Mutation: Update DB -> DEL Key",
                  "desc": "Delete stale key (never overwrite) to prevent write races"
                }
              ],
              "terminalTitle": "Delete Beats Update",
              "terminalDesc": "Deleting cache keys lets the next reader populate authoritative DB state cleanly."
            },
            codeDemo: {
              language: "java",
              code: "// 1. Cache-Aside Pattern (Most Common)\npublic User getUser(Long id) {\n    String key = \"user:\" + id;\n    User cached = redis.get(key);\n    if (cached != null) return cached;\n\n    User user = database.findById(id);\n    if (user != null) {\n        redis.setex(key, 3600, user); // TTL 1 hour\n    }\n    return user;\n}\n\n// Write mutation with Cache-Aside: Best practice is EVICT (delete), not update!\npublic void updateUser(User user) {\n    database.save(user);\n    redis.delete(\"user:\" + user.getId()); // Evict to prevent race conditions\n}"
            },
            tradeoffs: "• **Write-Back Data Loss Window**: Fastest possible write throughput, but cache crash before async DB flush loses unpersisted mutations.\n• **Delete > Update on Cache-Aside**: Updating cache instead of deleting after DB writes causes permanent stale race overwrites under concurrent requests.",
            theyMightAskNext: [
              {
                "question": "In Cache-Aside, why should you DELETE the cache key on update rather than UPDATE it?",
                "answer": "To avoid race conditions: if Thread A updates DB then updates Cache, and Thread B updates DB concurrently, the cache can end up with Thread A's stale value permanently. Deleting the key forces the next read to fetch the latest DB state."
              },
              {
                "question": "Why should you always set a TTL even on Cache-Aside entries?",
                "answer": "If an app node crashes between updating PostgreSQL and sending `redis.del()`, stale data lingers forever unless bounded by a safety-net TTL."
              }
            ],
            usedInProduction: "• Cache-Aside is used in 90% of web apps\n• Write-Back is used for high-frequency write operations like real-time view counts, click tracking, and IoT sensor streams.",
            relatedTopics: ["Cache Eviction Policies", "Cache Stampede", "Redis vs Memcached"]
          }
        },
        {
          id: "hld-cache-2",
          question: "How do Cache Eviction Policies (LRU, LFU, FIFO, ARC) work and when should you choose each?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Cache eviction policies free RAM when full: LRU discards entries untouched the longest, LFU evicts keys accessed fewest times overall, FIFO removes oldest arrivals, and ARC or W-TinyLFU dynamically combine recency and frequency for top hit ratios.",
            mentalModel: "• **LRU**: Donate clothes you haven't worn in a year.\n**LFU:**\n• Keep clothes worn 50 times yearly\n• Drop one-hit items.\n• **FIFO**: Grocery shelf rotating strictly by expiration arrival date.",
            whatItIs: "**How Core Eviction Algorithms Work Internally:**\n\n1. **LRU (`HashMap` + Doubly Linked List)**:\n  - Move accessed keys to head in `O(1)`\n  - Evict tail on capacity limit. *(Redis approximates this cheaply by sampling 5 random keys instead of maintaining full pointer lists.)*\n2. **LFU (Frequency Buckets / Count-Min Sketch)**:\n  - Increment access count per hit (with periodic decay so old stale legends don't camp forever)\n  - Evict lowest counter.\n3. **W-TinyLFU (Java Caffeine)**: Filters incoming items with a compact frequency sketch so one-off batch scans never pollute hot working RAM.",
            whyItExists: "DRAM is ~50x costlier than NVMe SSD; finite cache memory requires smart eviction to maximize hit rates.",
            comparisonTable: {
              "title": "Cache Eviction Policies Compared",
              "headers": [
                "Policy",
                "Evicts Which Key?",
                "Data Structure / Complexity",
                "Vulnerability",
                "Used By"
              ],
              "rows": [
                [
                  "LRU",
                  "Longest time since last read",
                  "HashMap + DLL (`O(1)`)",
                  "Full table batch scan pollutes cache",
                  "Redis (`allkeys-lru`), Memcached slabs"
                ],
                [
                  "LFU",
                  "Fewest total hits (with decay)",
                  "Frequency list / Count-Min Sketch",
                  "Legacy hot keys stick around if un-decayed",
                  "Redis (`allkeys-lfu`), CDN hot tiers"
                ],
                [
                  "FIFO",
                  "Oldest inserted key",
                  "Simple circular queue (`O(1)`)",
                  "Evicts actively popular older keys blindly",
                  "Simple ring buffers / embedded caches"
                ],
                [
                  "W-TinyLFU / ARC",
                  "Adaptive recency + frequency winner",
                  "Admission window + Count-Min Sketch",
                  "Slightly complex tuning",
                  "Java Caffeine, ZFS ARC"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// LRU Cache Implementation using Java LinkedHashMap\npublic class LRUCache<K, V> extends LinkedHashMap<K, V> {\n    private final int capacity;\n\n    public LRUCache(int capacity) {\n        // accessOrder = true enables LRU (default is insertion-order)\n        super(capacity, 0.75f, true);\n        this.capacity = capacity;\n    }\n\n    @Override\n    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {\n        return size() > capacity; // Automatically evicts least recently accessed entry\n    }\n}"
            },
            tradeoffs: "• **LRU Scan Pollution**: A single analytics query scanning 5M cold rows evicts genuinely hot application keys.\n• **LFU Cold-Start Bias**: Newly inserted hot items start with frequency `1` and risk instant eviction unless protected by a TinyLFU admission window.",
            theyMightAskNext: [
              {
                "question": "How does Redis implement LRU memory eviction?",
                "answer": "Redis does NOT use true LRU (which consumes extra memory for pointers). It uses an Approximated LRU algorithm: it samples 5 random keys and evicts the best candidate among the sample, achieving 99% accuracy with zero pointer overhead."
              },
              {
                "question": "How does Segmented LRU protect hot caches from full-scan pollution?",
                "answer": "New items enter a Probationary segment first and promote to a Protected segment only upon a second hit, preventing one-off analytics queries from evicting long-lived popular keys."
              }
            ],
            usedInProduction: "• LRU is default in Redis (`allkeys-lru`)\n• Caffeine cache in Java uses Window TinyLFU (W-TinyLFU) to beat both LRU and LFU in real-world hit ratios.",
            relatedTopics: ["Redis Caching", "Cache-Aside", "LLD LRU Cache"]
          }
        },
        {
          id: "hld-cache-3",
          question: "What are Cache Penetration, Cache Breakdown (Stampede), and Cache Avalanche, and how do you prevent each?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Cache Penetration occurs when requests for non-existent IDs repeatedly miss cache and hammer the database, while Cache Breakdown (Stampede) happens when one ultra-hot key expires under heavy traffic. Cache Avalanche is when thousands of keys expire at the same second and overwhelm origin stores.",
            mentalModel: "• **Penetration**: Asking a librarian 10,000 times for a nonexistent book triggers 10,000 basement trips.\n• **Stampede**: Concert ticket key expires at 12:00 and 50,000 fans stampede the box office simultaneously.\n• **Avalanche**: Every neighborhood alarm rings at 7:00:00 AM jamming the highway at once.",
            whatItIs: "**How to Defend Against Each Cache Failure Mode Step-by-Step:**\n\n1. **Stop Penetration (`missing IDs`)**: Place an in-memory **Bloom Filter** at the API gateway rejecting unknown IDs instantly, or cache empty `NULL` markers with short 30–60s TTL.\n2. **Stop Stampede / Breakdown (`1 hot key`)**:\n  - Acquire a per-key distributed mutex (`SingleFlight` / Redlock) so only **one** thread queries DB and refills cache while peers wait briefly\n  - Or refresh popular keys proactively before expiry.\n3. **Stop Avalanche (`synchronized expiry`)**: Add random **TTL Jitter** (`ttl = 3600 + random(0, 300)`) on every insert so keys trickle out evenly over time.",
            whyItExists: "Prevents sudden cache misses from unleashing 50x–100x read spikes that overload database connections and cascade sitewide.",
            comparisonTable: {
              "title": "Cache Penetration vs Breakdown (Stampede) vs Avalanche",
              "headers": [
                "Failure Mode",
                "Root Cause",
                "Blast Scope",
                "Primary Fix"
              ],
              "rows": [
                [
                  "Cache Penetration",
                  "Queries for keys that do NOT exist in cache or DB",
                  "Repeated DB misses bypass cache permanently",
                  "Bloom Filter check + cache short-TTL null sentinel"
                ],
                [
                  "Cache Breakdown (Stampede)",
                  "Single ultra-hot celebrity key expires under burst concurrency",
                  "Thousands of threads query identical missing row at once",
                  "SingleFlight / Mutex lock + early background refresh"
                ],
                [
                  "Cache Avalanche",
                  "Massive batch of keys expire simultaneously or Redis reboots",
                  "Entire working set slams database all at once",
                  "Randomized TTL Jitter + Redis Cluster HA + rate limits"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Prevention 1: Cache Null Object (Penetration)\nif (user == null) {\n    redis.setex(\"user:\" + id, 60, \"NULL_OBJECT\"); // Cache empty result for 60s\n}\n\n// Prevention 2: Distributed Mutex / SingleFlight (Stampede)\nString lockKey = \"lock:user:\" + id;\nif (redis.setNx(lockKey, \"1\", 5 /* seconds */)) {\n    try {\n        user = db.get(id);\n        redis.set(key, user);\n    } finally {\n        redis.del(lockKey);\n    }\n} else {\n    Thread.sleep(50);\n    return getUser(id); // Retry from cache\n}\n\n// Prevention 3: Random Jitter (Avalanche)\nint jitter = new Random().nextInt(300); // 0 - 5 min random jitter\nredis.setex(key, 3600 + jitter, value); // Spreads out expiration times!"
            },
            tradeoffs: "• **Caching `NULL`:** Caching `NULL` wastes Redis RAM under random-ID attacks\n• **Bloom Filter:** Bloom Filters protect memory at ~0.1–1% tunable false-positive cost.",
            theyMightAskNext: [
              {
                "question": "How does a Bloom Filter prevent Cache Penetration?",
                "answer": "A Bloom Filter is a space-efficient probabilistic data structure that tests set membership: it can definitively tell if an element is NOT in the database (0% false negatives), rejecting fraudulent queries with zero DB hits."
              },
              {
                "question": "How does SingleFlight stop Cache Stampede inside a service?",
                "answer": "SingleFlight (Go `x/sync/singleflight` / Java CompletableFuture cache) coalesces 5,000 concurrent requests for the same expired key on a node into ONE database query, sharing the single result across all waiters."
              }
            ],
            usedInProduction: "Standard defense in high-volume services (Twitter, e-commerce flash sales) to guarantee database uptime during celebrity tweets or viral events.",
            relatedTopics: ["Cache-Aside", "Redis vs Memcached", "Bloom Filters"]
          }
        },
        {
          id: "hld-cache-4",
          question: "When should you choose Redis vs Memcached for distributed caching?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Choose Redis when you need rich data structures (Sorted Sets, Hashes, Streams, HyperLogLogs), optional disk persistence, Lua atomic scripts, or cluster failover. Choose Memcached for pure simple string/object caching where multi-core single-box threading matters.",
            mentalModel: "• **Memcached**: Multi-lane toll booth built purely to pass simple tokens fast across CPU cores.\n• **Redis**: In-memory Swiss Army knife storing leaderboards, rate-limit sets, locks, and disk snapshots.",
            whatItIs: "**How Redis vs Memcached Differ Under the Hood:**\n\n1. **Execution Model**:\n  - Redis runs commands sequentially on one primary event loop (`O(1)` atomic operations, I/O threads for sockets since v6)\n  - Memcached runs multi-threaded across CPU cores with per-slab locks.\n2. **Data Types & Atomicity**:\n  - Memcached only gets/sets opaque serialized blobs (`GET`/`SET`/`CAS`), forcing full read-modify-write loops\n  - Redis mutates hashes, lists, and ZSET leaderboards server-side in microseconds.\n3. **Persistence & Replication**:\n  - Redis writes RDB/AOF snapshots and supports built-in Sentinel/Cluster replication\n  - Memcached is strictly ephemeral RAM.",
            whyItExists: "Choosing Memcached saves overhead for trivial blob caching, while Redis replaces extra specialized tooling for counters, queues, and locks.",
            comparisonTable: {
              title: "Redis vs Memcached Architectural Comparison",
              headers: ["Feature / Dimension", "Redis", "Memcached"],
              rows: [
                ["Data Structures", "Strings, Hashes, Lists, Sets, Sorted Sets, Bitmaps, Streams", "Pure Key-Value (Strings / raw serialized bytes only)"],
                ["Persistence", "RDB snapshots + AOF append-only log with fsync", "Pure in-memory (No disk persistence; data lost on restart)"],
                ["Threading Architecture", "Single-threaded event loop for commands (I/O threads in v6+)", "Multi-threaded with internal slab allocator (scales across all CPU cores)"],
                ["High Availability", "Native Redis Sentinel & Redis Cluster with automatic failover", "None natively (relies on client-side consistent hashing)"],
                ["Scripting & Transactions", "Lua Scripting (atomic execution), MULTI/EXEC transactions", "Atomic CAS (Check-And-Set) only"],
                ["Pub / Sub & Streaming", "Native Pub/Sub channels and Kafka-like Streams", "Not supported"],
                ["Memory Eviction", "LRU, LFU, Random, TTL-based eviction across keys", "LRU per slab class (can cause early eviction even with free RAM)"],
                ["Best Use Cases", "Leaderboards (ZSET), rate limiting, caching, distributed locks", "Pure high-throughput caching of static serialized objects"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Redis Multi-Data-Structure Usage (Spring Data Redis)
@Service
public class RedisFeatureDemo {
    @Autowired
    private StringRedisTemplate redis;

    public void demonstrateStructures() {
        // 1. Key-Value with TTL
        redis.opsForValue().set("session:user:101", "token_abc", Duration.ofMinutes(30));

        // 2. Sorted Set for Real-Time Leaderboard (O(log N))
        redis.opsForZSet().add("leaderboard:gaming", "player_alpha", 9850.0);
        redis.opsForZSet().add("leaderboard:gaming", "player_beta", 10200.0);

        // 3. Atomic Rate Limiter Counter
        Long requests = redis.opsForValue().increment("rate:ip:192.168.1.1");
    }
}`
            },
            tradeoffs: "• **Blocking Redis Event Loop**: Because Redis executes commands on one main thread, slow `O(N)` commands (`KEYS *`, giant `HGETALL` of 1M fields) stall every connected microservice — always use `SCAN` and keep values compact.",
            theyMightAskNext: [
              {
                "question": "How does Redis Sorted Set (ZSET) implement leaderboards?",
                "answer": "ZSET uses a combination of a SkipList and a HashTable, providing O(log N) element additions, removals, and rank lookups, perfect for real-time gaming or sales leaderboards."
              },
              {
                "question": "Why did Redis 6 add I/O threads if command execution stays single-threaded?",
                "answer": "Profiling showed modern clusters spent 60%+ CPU reading TCP sockets and parsing/serializing large responses, not running key lookups. I/O threads parallelize network reads/writes while command logic stays lock-free on one thread."
              }
            ],
            usedInProduction: "• Redis powers Twitter feeds, Uber driver geospatial locations, and GitHub rate limiting\n• Memcached is used by Meta for pure read caching across billions of requests.",
            relatedTopics: ["Distributed Caching", "Rate Limiting", "Cache Eviction Policies"]
          }
        },
        {
          id: "hld-cache-5",
          question: "How does a Content Delivery Network (CDN) work and how do Push vs Pull CDNs differ?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A CDN caches images, video segments, JS, and cacheable APIs across globally distributed edge servers close to users so traffic skips long cross-ocean origin trips. Pull CDNs fetch assets on first request miss dynamically, whereas Push CDNs require developers to pre-upload files directly.",
            mentalModel: "Instead of flying globally to one New York factory for shoes (`200ms`), a CDN stocks neighborhood storefronts in Mumbai, Tokyo, Frankfurt, and New York (`<10ms`).",
            whatItIs: "**How Edge CDN Delivery Executes Step-by-Step:**\n\n1. **Anycast DNS Routing**:\n  - Client resolves `cdn.app.com`\n  - BGP routes traffic automatically to the nearest healthy Edge Point of Presence (PoP).\n2. **Edge Cache Lookup**: Edge terminates TLS right next to the user and serves `HTTP 200` in `5–15ms` if warm.\n3. **Origin Pull (On Miss)**: In a Pull CDN, edge fetches missing asset once from origin (respecting `Cache-Control: s-maxage`), caches locally, and shares with future visitors.\n4. **Push Ingest Variant**: Origin or CI/CD proactively uploads huge stable blobs (OS images, game updates) directly to CDN edge buckets upfront.",
            whyItExists: "Physics caps cross-continent TCP handshakes around `150–250ms`; CDNs cut asset latency by 90% and offload 80%+ origin bandwidth.",
            comparisonTable: {
              title: "Push CDN vs Pull CDN Comparison",
              headers: ["Dimension", "Pull CDN (Origin-Pull)", "Push CDN (Direct Ingest)"],
              rows: [
                ["How It Works", "Edge server fetches content from origin on first cache miss", "Content creator explicitly uploads/pushes content to CDN storage directly"],
                ["First-Request Latency", "Slower on cache miss (origin round-trip)", "Instant cache hit (content is pre-warmed at edge)"],
                ["Storage & Cost", "Minimal cost (only requested popular assets cached)", "Higher cost (all uploaded assets stored across all edge nodes)"],
                ["Content Staleness", "Governed by Cache-Control / TTL / manual purge", "Strictly controlled by upload updates"],
                ["Traffic on Origin", "Spikes on cache miss; low for cached hits", "Near zero origin traffic (origin not involved in edge delivery)"],
                ["Best Use Cases", "Websites, blogs, e-commerce images, API responses", "Software installation ISOs, game patches, large fixed video files"]
              ]
            },
            codeDemo: {
              language: "http",
              code: "# HTTP Response Headers controlling CDN Caching\nHTTP/1.1 200 OK\nContent-Type: image/webp\n# Cache in browser for 1 year, allow public CDN edge caching, immutable asset\nCache-Control: public, max-age=31536000, immutable\nETag: \"33a64df551425fcc3c3a\"\n\n# CDN Edge Cache Status Header:\n# CF-Cache-Status: HIT  (Served directly from Cloudflare Edge)\n# CF-Cache-Status: MISS (Fetched from origin server)"
            },
            tradeoffs: "• **Origin Miss Stampedes**: Popular uncached objects expiring simultaneously can spike origin load unless Origin Shielding + Request Collapsing are turned on.\n• **Global Purge Delay**: Explicit cache invalidation APIs propagate globally in `~5–60` seconds rather than instantly.",
            theyMightAskNext: [
              {
                "question": "What is Dynamic Content Acceleration (DCA) in CDNs?",
                "answer": "Optimizing non-cacheable API traffic by keeping pre-warmed persistent TCP/TLS connections from CDN edges to the origin server, routing over private Tier-1 fiber backbones to bypass public internet congestion."
              },
              {
                "question": "What is Cache Busting for CSS/JS assets on CDNs?",
                "answer": "Append a build content hash to URLs (`bundle.9f2a1.js`) rather than relying on CDN purges; deploying new HTML points users instantly to fresh hashes while old cached files remain immutable."
              }
            ],
            usedInProduction: "Cloudflare, AWS CloudFront, and Fastly serve over 70% of all public web traffic globally.",
            relatedTopics: ["L4 vs L7 Load Balancing", "Caching Strategies", "Reverse Proxy"]
          }
        },
        {
          id: "hld-cache-6",
          question: "How do you achieve Cache Invalidation in distributed systems and why is it considered one of CS's hardest problems?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Cache invalidation ensures cached state matches source-of-truth database changes through TTL expiration, explicit cache deletion on write, content-versioned keys, or Change Data Capture (CDC) pipelines streaming commit events to caches.",
            mentalModel: "Think of correcting a printed morning newspaper:\n• **TTL**: Wait until tomorrow's recycling truck picks up yesterday's edition.\n• **Purge / CDC**: Send couriers out immediately to swap updated pages before anyone reads stale headlines.",
            whatItIs: "**Four Distributed Cache Invalidation Techniques Step-by-Step:**\n\n1. **TTL Expiration (Baseline Safety Net)**: Always attach a bounded TTL + random jitter so worst-case drift self-heals.\n2. **Update DB -> Delete Cache (`DEL`)**: Application writes PostgreSQL commit first, then deletes cache key synchronously.\n3. **Debezium CDC Event Stream (Enterprise Gold Standard)**: Capture Postgres/MySQL WAL/binlog commits -> Kafka -> Consumer reliably invalidates or refreshes Redis without Dual-Write race bugs.\n4. **Immutable Versioned Keys**: Store `product:42:v17` and bump version number cleanly instead of deleting old shared keys.",
            whyItExists: "Network timeouts between updating DB and updating cache create silent permanent mismatches (`Dual-Write Bug`) affecting prices, stock counts, and balances.",
            comparisonTable: {
              "title": "Distributed Cache Invalidation Patterns",
              "headers": [
                "Method",
                "Staleness Window",
                "Dual-Write Safe?",
                "Operational Complexity"
              ],
              "rows": [
                [
                  "TTL Expiration Only",
                  "Up to full TTL duration",
                  "N/A (Passive)",
                  "Trivial — zero extra infrastructure"
                ],
                [
                  "App Delete (`DB Write -> redis.del`)",
                  "Milliseconds (race on cache failure)",
                  "Partial (needs retry if Redis call fails)",
                  "Low — standard service-level code"
                ],
                [
                  "CDC Pipeline (Debezium -> Kafka -> Redis)",
                  "Sub-second (~100-500ms)",
                  "Yes (replays guaranteed from DB WAL)",
                  "Medium — requires Kafka + Debezium ops"
                ],
                [
                  "Versioned Key Prefix (`v2:...`)",
                  "Zero (`old` keys untouched)",
                  "Yes (atomic version switch)",
                  "Low–Medium — wastes temporary RAM until old TTL expires"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// CDC Event-Driven Cache Invalidation with Kafka\n@Component\npublic class CacheInvalidationConsumer {\n    private final RedisTemplate<String, Object> redisTemplate;\n\n    @KafkaListener(topics = \"db.cdc.users\", groupId = \"cache-invalidator\")\n    public void onUserDatabaseChange(UserChangeEvent event) {\n        // Evict specific user key when database row changes\n        String cacheKey = \"user:\" + event.userId();\n        redisTemplate.delete(cacheKey);\n        log.info(\"Evicted stale cache key: {}\", cacheKey);\n    }\n}"
            },
            tradeoffs: "**Never Run Wildcard Scans (`KEYS`):**\n• Calling `KEYS user:*` freezes single-threaded Redis\n• Index related keys in Sets or bump versioned namespace prefixes.",
            theyMightAskNext: [
              {
                "question": "What is Dual-Write Inconsistency in caching?",
                "answer": "Occurs when Application writes to DB and then writes to Cache: if the cache write fails or another thread writes concurrently in reverse order, the cache remains permanently out of sync with the database."
              },
              {
                "question": "When is Write-Through safer than Cache-Aside?",
                "answer": "For configuration flags and small strict-consistency lookups where reads must immediately reflect updates with zero delete-race windows—accepting the small write latency of synchronous cache + DB updates."
              }
            ],
            usedInProduction: "Standard at Shopify and Pinterest: Debezium CDC reads MySQL binlogs and streams invalidation events to Redis across multi-region clusters.",
            relatedTopics: ["Cache-Aside", "Transactional Outbox Pattern", "Kafka Event Streams"]
          }
        }
      ]
    },
    {
      id: "database-scaling-storage",
      title: "Database Scaling, Sharding & Storage",
      questions: [
        {
          id: "hld-db-1",
          question: "How does Horizontal Database Sharding work and how do you choose an effective Shard Key?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Horizontal sharding partitions a giant table by rows across multiple independent database servers using a deterministic Shard Key so writes and storage scale linearly. An ideal shard key distributes load evenly with high cardinality while keeping common user queries localized to a single shard.",
            mentalModel: "Splitting a collapsing 50,000-page encyclopedia into 26 volumes (`A–Z`):\n• The first letter works like the **Shard Key** guiding every lookup straight to the right shelf.",
            whatItIs: "**Three Core Sharding Approaches Step-by-Step:**\n\n1. **Choose a High-Cardinality Shard Key**: Prefer `user_id`, `tenant_id`, or `order_id` instead of low-cardinality flags (`country` or `boolean`) so traffic fans out.\n2. **Select Routing Strategy**: Route via **Hash Sharding** (consistent ring / `MurmurHash`), **Range Sharding** (dates/ID bands — fast range queries, hot tail risk), or **Directory Lookup** (routing map).\n3. **Mitigate Hot Celebrity Shards**: Append salted suffixes (`influencerId_0..9`) to hot partition keys so heavy traffic splits across shards.\n4. **Keep Queries Single-Shard**: Denormalize or colocate child rows (`orders`) with the same `user_id` shard key.",
            whyItExists: "Read replicas only scale reads; sharding is the only way to scale SQL write IOPS and surpass single-node multi-TB disk ceilings.",
            comparisonTable: {
              "title": "Database Sharding Strategies Compared",
              "headers": [
                "Strategy",
                "Distribution Uniformity",
                "Range Queries?",
                "Rebalancing Effort"
              ],
              "rows": [
                [
                  "Hash-Based / Consistent Hashing",
                  "Excellent (even spread across shards)",
                  "Poor (adjacent IDs scatter across nodes)",
                  "Low with consistent hashing / vnodes"
                ],
                [
                  "Range-Based (Date / ID Bands)",
                  "Skew risk (all new traffic hits latest shard)",
                  "Fast (contiguous scans on 1 shard)",
                  "Medium (split hot ranges manually)"
                ],
                [
                  "Directory Lookup Service",
                  "Flexible custom per-tenant placement",
                  "Depends on shard rules",
                  "Easy per-tenant migration; lookup cache is SPOF"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Application-level Hash Sharding Router\npublic class ShardRouter {\n    private final List<DataSource> shards;\n\n    public DataSource getShardForCustomer(UUID customerId) {\n        // MurmurHash3 provides uniform hash distribution\n        int hash = Hashing.murmur3_32_fixed().hashBytes(customerId.toString().getBytes()).asInt();\n        int shardIndex = Math.abs(hash) % shards.size();\n        return shards.get(shardIndex);\n    }\n}"
            },
            tradeoffs: "• **Lost Relational Convenience**: Cross-shard `JOIN`s, distributed foreign keys, and multi-shard ACID transactions become painfully slow or unavailable.\n• **Painful Re-Sharding**: Moving from 4 to 8 shards requires dual-write shadow backfill unless using consistent hashing or managed DynamoDB/Vitess/CockroachDB.",
            theyMightAskNext: [
              {
                "question": "What is the Celebrity / Hot Shard problem in sharding?",
                "answer": "If you shard by `influencer_id`, a celebrity like Elon Musk (100M followers) will direct 90% of all platform reads and writes to one single physical shard, crashing it while other shards sit idle. Fix: composite shard key (`influencer_id + random_salt`)."
              },
              {
                "question": "How do Directory-Based Sharding lookups scale without becoming a bottleneck?",
                "answer": "Cache the compact Tenant-to-Shard mapping table locally inside every API pod's RAM (since shard moves are rare) and publish map updates via etcd watches or Redis Pub/Sub."
              }
            ],
            usedInProduction: "• Instagram shards PostgreSQL by User ID using custom 64-bit ID generation\n• Slack shards MySQL databases by Workspace ID.",
            relatedTopics: ["Consistent Hashing", "SQL vs NoSQL", "Read Replicas"]
          }
        },
        {
          id: "hld-db-2",
          question: "When should you choose SQL vs NoSQL (Document, Key-Value, Columnar, Graph)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Choose SQL (PostgreSQL, MySQL) for structured schemas, relational JOINs, and strict ACID guarantees. Choose NoSQL specializations—Key-Value (Redis/DynamoDB) for O(1) speed, Document (MongoDB) for flexible JSON catalogs, Wide-Column (Cassandra) for massive append writes, or Graph (Neo4j) for multi-hop relationships.",
            mentalModel: "• **SQL**: Double-entry bank ledger enforcing strict rules.\n• **Document**: Flexible JSON filing cabinet.\n• **Key-Value**: Ultra-fast coat check rack.\n• **Columnar**: Wide write-heavy telemetry ledger.\n• **Graph**: Relationship web tracing fraud or friend hops.",
            whatItIs: "**How to Select the Right Storage Paradigm Step-by-Step:**\n\n1. **Check Transactional Invariants First**: Need multi-row atomic ACID constraints (money, seats, inventory)? Default to **PostgreSQL / MySQL**.\n2. **Evaluate Write Volume vs Joins**: If ingesting millions of IoT events or chat messages/sec with rare JOINs, pick **Cassandra / DynamoDB**.\n3. **Match Access Shape**:\n  - Rapidly changing nested schemas (`product specs`) -> **MongoDB**\n  - Sub-millisecond leaderboards/sessions -> **Redis**\n  - Multi-hop connections (`friends-of-friends`) -> **Neo4j**.\n4. **Adopt Polyglot Persistence Safely**: Pair Postgres for source-of-truth records + Redis for reads + Elasticsearch for search via CDC.",
            whyItExists: "CAP physics prevent any single storage engine from excelling equally at petabyte write ingestion, sub-ms caching, graph traversals, and multi-table ACID.",
            comparisonTable: {
              title: "SQL vs NoSQL Paradigms Comparison",
              headers: ["Database Type", "Key Technologies", "Data Model", "ACID / Consistency", "Best For", "When to Avoid"],
              rows: [
                ["Relational (SQL)", "PostgreSQL, MySQL, Oracle", "Tables, rows, fixed schemas, foreign keys", "Strict ACID, Strong Consistency", "Financial ledgers, complex joins, ERP/e-commerce checkout", "Unstructured petabyte data, massive write throughput"],
                ["Document (NoSQL)", "MongoDB, Couchbase", "JSON / BSON documents with dynamic fields", "ACID per document; tunable replica consistency", "Product catalogs, CMS, user profiles, rapidly evolving schemas", "Complex multi-table relational joins across tables"],
                ["Key-Value (NoSQL)", "Redis, DynamoDB, Aerospike", "Hash map (Key -> Value bytes/JSON)", "Eventual to Strong (configurable in DynamoDB)", "Session stores, shopping carts, caching, real-time counters", "Complex range queries, multi-attribute indexing"],
                ["Wide-Column (NoSQL)", "Apache Cassandra, ScyllaDB, HBase", "Sparse multi-dimensional sorted maps", "Tunable Quorum Consistency (BASE / AP system)", "Time-series metrics, IoT sensor streams, write-heavy audit logs", "Frequent relational updates and ad-hoc SQL aggregation queries"],
                ["Graph (NoSQL)", "Neo4j, Amazon Neptune", "Nodes, directed edges, properties", "Full ACID (Neo4j)", "Social networks, fraud detection rings, recommendation engines", "High-volume simple key-value reads, tabular report aggregations"]
              ]
            },
            codeDemo: {
              language: "sql",
              code: `-- SQL: Strict Schema & Relational Integrity with ACID Transactions
BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 100.00 WHERE account_id = 'ACC_101';
UPDATE accounts SET balance = balance + 100.00 WHERE account_id = 'ACC_202';
INSERT INTO audit_log (from_acc, to_acc, amount, created_at) VALUES ('ACC_101', 'ACC_202', 100.00, NOW());
COMMIT;

-- NoSQL (MongoDB): Flexible Denormalized Document Model
// db.orders.insertOne({
//   orderId: "ORD-9921",
//   customer: { id: "CUST-1", name: "Alice" },
//   items: [{ sku: "BOOK-1", price: 29.99, qty: 1 }],
//   status: "PAID",
//   createdAt: new Date()
// });`
            },
            tradeoffs: "• **Don't Over-Polyglot Early**: Every extra database engine adds backup automation, failover drills, monitoring, and on-call complexity — start with PostgreSQL + Redis until metrics prove another store is needed.",
            theyMightAskNext: [
              {
                "question": "What are NewSQL databases (Google Spanner, CockroachDB)?",
                "answer": "Distributed relational databases that provide both horizontal scalability (like NoSQL) AND full ACID transactions with standard SQL (using Paxos/Raft consensus and TrueTime atomic clocks)."
              },
              {
                "question": "When should you migrate from MongoDB back to PostgreSQL?",
                "answer": "When initially flexible schemas stabilize and teams find themselves enforcing complex cross-collection joins, foreign keys, and multi-row financial transactions manually in app code (`Postgres JSONB` covers remaining dynamic attributes)."
              }
            ],
            usedInProduction: "Uber uses MySQL (schemaless) for trips, Redis for driver locations, Elasticsearch for receipt search, and ClickHouse for business intelligence analytics.",
            relatedTopics: ["ACID vs BASE", "Database Sharding", "CAP Theorem"]
          }
        },
        {
          id: "hld-db-3",
          question: "What is Replication Lag in Master-Slave databases and how do you achieve Read-Your-Own-Writes consistency?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Replication Lag is the delay (typically tens to hundreds of milliseconds) before asynchronous read replicas apply commits written to the primary database. Solve the user confusion of missing recent edits using Read-Your-Own-Writes routing: direct the acting user's immediate reads back to the primary for a brief window.",
            mentalModel: "Pinning a memo on HQ bulletin board while couriers bike photocopies to branch offices — if you walk next door seconds later, the branch wall still shows yesterday's memo.",
            whatItIs: "**How to Guarantee Read-Your-Own-Writes Step-by-Step:**\n\n1. **Route Mutations to Primary**: Send all `POST`/`PUT`/`DELETE` queries exclusively to the Primary leader.\n2. **Tag User Write Timestamp / LSN**: After commit, save `last_write_ts` (or WAL Log Sequence Number) in a short-lived cookie/Redis token (`5–10s` TTL).\n3. **Pinned Primary Reads on Recent Edit**: For queries arriving within that `10s` window—or from editable user settings pages—route that specific user's reads to Primary.\n4. **Or Wait for Replica LSN Catch-Up**: Advanced routers wait until the chosen replica's `pg_last_wal_replay_lsn() >= user_write_lsn` before running `SELECT`.",
            whyItExists: "Synchronous global replica commits add latency to every write and stall whenever one read replica drops offline.",
            comparisonTable: {
              "title": "Database Replication Modes Compared",
              "headers": [
                "Mode",
                "Commit Wait",
                "Replication Lag",
                "Data Loss on Primary Crash?"
              ],
              "rows": [
                [
                  "Asynchronous (Default)",
                  "Returns immediately on primary WAL write",
                  "10ms – seconds under spike",
                  "Possible (recent uncommitted-to-replica writes)"
                ],
                [
                  "Semi-Synchronous",
                  "Waits for at least 1 replica WAL ACK",
                  "1 Local AZ RTT (~1ms)",
                  "Zero committed data loss on single node failure"
                ],
                [
                  "Synchronous All-Replicas",
                  "Waits for EVERY replica ACK",
                  "Zero lag guaranteed",
                  "Zero loss, but stalls ALL writes if 1 replica dies!"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Read-Your-Own-Writes routing via Cookie/Header Timestamp\npublic class RoutingDataSource extends AbstractRoutingDataSource {\n    @Override\n    protected Object determineCurrentLookupKey() {\n        HttpServletRequest req = getCurrentHttpRequest();\n        Long lastWriteTime = (Long) req.getSession().getAttribute(\"LAST_WRITE_TIME\");\n\n        // If user made a write in the last 5 seconds, read from MASTER to avoid stale data!\n        if (lastWriteTime != null && (System.currentTimeMillis() - lastWriteTime) < 5000) {\n            return \"MASTER\";\n        }\n        return \"REPLICA\"; // Otherwise read from cheap replica\n    }\n}"
            },
            tradeoffs: "• **Primary Load Shift**: Routing reads to primary after every action overloads Primary in heavy write-read loops like live chat — limit primary sticky windows narrowly per user or view.",
            theyMightAskNext: [
              {
                "question": "What is Monotonic Read consistency?",
                "answer": "A consistency guarantee that if a user observes a particular value at time T, they will never observe an older, stale value on subsequent reads (e.g. by preventing the load balancer from bouncing consecutive reads between fast and lagging replicas)."
              },
              {
                "question": "How does Semi-Synchronous Replication balance durability and latency?",
                "answer": "Primary waits until AT LEAST ONE standby replica persists the WAL record to disk before confirming commit to the client—preventing committed data loss on primary hardware failure without waiting on slow distant replicas."
              }
            ],
            usedInProduction: "Facebook and Twitter enforce Read-Your-Own-Writes for profile updates, tweets, and comments using user session timestamps.",
            relatedTopics: ["Database Sharding", "CAP Theorem", "Active-Active HA"]
          }
        },
        {
          id: "hld-db-4",
          question: "How do B+ Trees and Log-Structured Merge (LSM) Trees differ in database storage engines?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "B+ Trees (PostgreSQL, MySQL InnoDB) use balanced disk pages optimized for fast O(log N) reads and range scans at higher random-write cost. LSM Trees (Cassandra, RocksDB) append writes sequentially into MemTables and immutable SSTables for huge write speed using background compaction.",
            mentalModel: "• **B+ Tree**: Library shelf inserting every new book into exact alphabetical slot (fast finding, slower shelving).\n• **LSM Tree**: Fast append-only notebook entries compiled weekly into neat binders.",
            whatItIs: "**How B+ Trees vs LSM Trees Handle Reads and Writes Step-by-Step:**\n\n1. **B+ Tree Write Path**: Traverses internal branch pages to locate the target 8KB/16KB leaf page on disk, updates in place (via WAL + buffer pool), and splits full pages.\n2. **LSM Tree Write Path**: Appends sequentially to WAL and inserts into RAM **MemTable** (SkipList / Red-Black Tree) — zero random disk seek.\n3. **LSM Flush & Compaction**:\n  - Full MemTables flush as sorted read-only **SSTable** files\n  - Background jobs merge SSTables and remove deleted Tombstones.\n4. **Read Speed Difference**:\n  - B+ Tree follows 3–4 predictable page hops\n  - LSM checks MemTable + Bloom Filters across immutable SSTables.",
            whyItExists: "Sequential SSD/disk writes outperform small random page writes by 10x–50x, shaping modern OLTP vs time-series database choices.",
            comparisonTable: {
              title: "B+ Tree vs Log-Structured Merge (LSM) Tree",
              headers: ["Dimension", "B+ Tree (PostgreSQL, MySQL InnoDB)", "LSM Tree (Cassandra, RocksDB, ScyllaDB)"],
              rows: [
                ["Primary Optimization", "Optimized for fast random READS & range scans", "Optimized for extreme WRITE throughput"],
                ["Disk I/O Pattern", "Random I/O (overwrites 8KB/16KB disk pages in-place)", "Sequential I/O (appends to MemTable + WAL, flushes SSTables)"],
                ["Write Amplification", "High on small writes (overwrites entire page for 10-byte change)", "Controlled during write, occurs during background compaction"],
                ["Read Complexity", "O(log N) — checks predictable tree levels", "O(log N) across MemTable + multiple SSTable disk levels"],
                ["Index Structure", "Clustered index with B+ tree branch & leaf pages", "MemTable in RAM + immutable SSTables on disk + Bloom filters"],
                ["Compaction Overhead", "None (pages updated in place, space freed via vacuum)", "Heavy background compaction merges SSTable files (I/O spikes)"],
                ["Concurrency Model", "Fine-grained page-level latching & locks", "Lock-free appends; background thread compaction"],
                ["Ideal Workloads", "OLTP transactional CRUD, low-write e-commerce databases", "Time-series metrics, real-time messaging, append-only logs"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// Conceptual LSM-Tree Storage Engine Write Path (MemTable -> WAL -> SSTable)
public class LSMTreeEngine {
    private final ConcurrentSkipListMap<byte[], byte[]> memTable = new ConcurrentSkipListMap<>();
    private final WriteAheadLog wal;
    private final long MEMTABLE_THRESHOLD = 64 * 1024 * 1024; // 64 MB

    public synchronized void put(byte[] key, byte[] value) throws IOException {
        // 1. Fast sequential disk write to Write-Ahead Log (durability)
        wal.append(key, value);

        // 2. Insert into in-memory sorted skip list (O(log N) RAM insertion)
        memTable.put(key, value);

        // 3. Flush to immutable SSTable on disk if threshold reached
        if (memTable.size() >= MEMTABLE_THRESHOLD) {
            flushToSSTable(new ConcurrentSkipListMap<>(memTable));
            memTable.clear();
        }
    }
}`
            },
            tradeoffs: "• **LSM Compaction Spikes**: Background SSTable merging triggers temporary disk I/O latency spikes (`compaction debt`) if write bursts outpace compaction.\n• **B+ Tree Write Amplification**: Updating 10 bytes rewrites an entire 16KB InnoDB page on disk unless buffered efficiently.",
            theyMightAskNext: [
              {
                "question": "Why do LSM Trees rely on Bloom Filters?",
                "answer": "Because a key might reside in any of several SSTable files on disk. A Bloom Filter checks each SSTable in memory, avoiding expensive disk reads for SSTables that don't contain the requested key."
              },
              {
                "question": "What is Write Amplification vs Space Amplification in database engines?",
                "answer": "Write Amplification is extra SSD bytes written per 1 byte of logical user insert (e.g., B+Tree updating 16KB pages or LSM compaction rewrites). Space Amplification is extra unused/stale disk bytes kept alongside live data."
              }
            ],
            usedInProduction: "• Kafka and Cassandra use append-only sequential disk writes\n• MySQL InnoDB uses B+ Trees for relational transactions.",
            relatedTopics: ["SQL vs NoSQL", "Database Sharding", "Bloom Filters"]
          }
        },
        {
          id: "hld-db-5",
          question: "What is the difference between ACID and BASE in data storage systems?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "ACID guarantees strict all-or-nothing transactions, valid schemas, concurrency isolation, and crash durability in relational databases. BASE favors distributed high availability over immediate global agreement, letting replica states remain soft and converge eventually.",
            mentalModel: "• **ACID**: Double-entry bank vault — both debit and credit clear together or neither does.\n• **BASE**: Mailing a global newsletter — readers in Europe receive it moments before Tokyo, yet everyone matches eventually.",
            whatItIs: "**Breaking Down ACID vs BASE Guarantees:**\n\n1. **ACID (Strict Engine Correctness)**: **Atomicity** (all or rollback via Undo logs), **Consistency** (constraints always hold), **Isolation** (MVCC / locks prevent anomalies), **Durability** (fsync WAL survives power loss).\n2. **BASE (Distributed Availability)**: **Basically Available** (serves reads/writes even if minority partitions drop), **Soft State** (replicas change asynchronously without active inputs), **Eventual Consistency** (converges via read repair/gossip once writes stop).",
            whyItExists: "Cross-continent ACID locking breaks latency budgets and halts writes during fiber splits, pushing high-scale web apps toward BASE.",
            comparisonTable: {
              title: "ACID vs BASE Architecture Comparison",
              headers: ["Property Dimension", "ACID (Relational / Strong Consistency)", "BASE (Distributed / Eventual Consistency)"],
              rows: [
                ["A: Atomicity vs Basically Available", "All operations in transaction succeed or entire unit rolls back", "System prioritizes uptime and availability even during partial node failures"],
                ["C / S: Consistency vs Soft State", "Immediate consistency: data satisfies all constraints at all times", "State is fluid and can change over time without user input due to replication lag"],
                ["I / E: Isolation vs Eventual Consistency", "Concurrent transactions are isolated (preventing dirty/phantom reads)", "Data across distributed replicas converges eventually once writes cease"],
                ["D: Durability", "Committed transactions survive crashes via disk WAL / redo log", "Durability achieved through quorum replication across multiple nodes/racks"],
                ["CAP Positioning", "CP (Consistency + Partition Tolerance) or CA", "AP (Availability + Partition Tolerance)"],
                ["Data Correctness Guarantee", "Mathematical guarantee handled by database engine", "Shifted to application layer (idempotency, reconciliation, CRDTs)"],
                ["Real-World Systems", "PostgreSQL, MySQL, Oracle, Google Spanner", "Apache Cassandra, DynamoDB, Couchbase, Riak"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// ACID: Spring Declarative Relational Transaction (Rollback on error)
@Transactional(isolation = Isolation.SERIALIZABLE, rollbackFor = Exception.class)
public void transferMoney(Long fromId, Long toId, BigDecimal amount) {
    accountRepo.debit(fromId, amount);
    accountRepo.credit(toId, amount); // If this fails, entire debit is rolled back!
}

// BASE: Eventual Consistency via Asynchronous Event (Outbox Pattern)
public void checkoutOrder(Order order) {
    orderRepo.save(order); // Local immediate save
    eventPublisher.publish("order.placed", new OrderPlacedEvent(order.getId()));
    // Inventory and billing update asynchronously; eventual consistency reached in 500ms
}`
            },
            tradeoffs: "• **Complexity Shifts to App Code**: BASE systems eliminate cross-node locks at the storage tier, pushing reconciliation, idempotency, and duplicate handling into application logic.",
            theyMightAskNext: [
              {
                "question": "What does Eventual Consistency mean in practice?",
                "answer": "If no new updates are made to a given data item, all replicas will eventually return the last updated value after replication completes."
              },
              {
                "question": "Why does `I` (Isolation) default to Read Committed rather than Serializable in PostgreSQL/MySQL?",
                "answer": "Full Serializable adds tracking/rollback overhead under concurrency. Read Committed (Postgres) or Repeatable Read (MySQL InnoDB MVCC) serves 95% of CRUD fast while reserving `SERIALIZABLE` or `FOR UPDATE` for critical money/stock invariants."
              }
            ],
            usedInProduction: "• Banking ledgers use ACID\n• Amazon shopping carts, social media feeds, and YouTube view counts use BASE.",
            relatedTopics: ["CAP Theorem", "SQL vs NoSQL", "Distributed Transactions"]
          }
        },
        {
          id: "hld-db-6",
          question: "How does Polyglot Persistence work in modern cloud-native architectures?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Polyglot Persistence uses different purpose-built databases within one system so each microservice picks the storage model best matched to its workload—such as PostgreSQL for orders, Redis for caches, Elasticsearch for full-text search, and S3 for media blobs.",
            mentalModel: "A master chef's knife block:\n• Use a paring knife (Redis), bread knife (Elasticsearch), cleaver (PostgreSQL), and stockpot (S3) instead of slicing everything with one clumsy tool.",
            whatItIs: "**How Clean Polyglot Persistence Architecture Syncs Across Stores Step-by-Step:**\n\n1. **Assign Single Source of Truth**: Designate one primary datastore per domain record (e.g., PostgreSQL holds canonical `products` and `orders`).\n2. **Map Derived Stores by Access Pattern**: Project `products` into Elasticsearch for fuzzy typo search, and hot prices into Redis.\n3. **Sync Asynchronously via CDC / Outbox**: Stream WAL changes (`Debezium -> Kafka`) instead of making dual synchronous writes from HTTP endpoints.\n4. **Handle Re-Indexing Cleanly**: Rebuild derived search/cache stores directly from canonical source logs whenever schemas evolve.",
            whyItExists: "Stops teams from shoe-horning `LIKE '%term%'` full-text search, BLOB storage, or 100k RPS session counters onto one overloaded Oracle/MySQL primary.",
            comparisonTable: {
              "title": "Cross-Database Sync Patterns in Polyglot Systems",
              "headers": [
                "Pattern",
                "Reliability",
                "App Latency Impact",
                "Production Standard"
              ],
              "rows": [
                [
                  "Dual Write in App Code",
                  "Unsafe (network glitch leaves DB != Search permanently)",
                  "High (waits for both stores)",
                  "Avoid in production"
                ],
                [
                  "Transactional Outbox + Poller",
                  "Guaranteed (same local ACID transaction)",
                  "Zero synchronous overhead",
                  "Great lightweight default"
                ],
                [
                  "CDC (Debezium -> Kafka)",
                  "Guaranteed + zero app changes",
                  "Zero write latency overhead",
                  "Enterprise gold standard (Uber, Shopify)"
                ]
              ]
            },
            codeDemo: {
              language: "text",
              code: "Real-World Polyglot Architecture (E-Commerce Platform):\n\n[Client App]\n     │\n[API Gateway]\n     │\n ┌───┴──────────────────────┬──────────────────────┬────────────────────┐\n │ (Orders & Payments)      │ (Product Search)     │ (User Sessions)    │ (Product Images)\n ▼                          ▼                      ▼                    ▼\n[PostgreSQL]             [Elasticsearch]        [Redis Cluster]       [AWS S3 / CloudFront]\n- Strict ACID            - Inverted Index       - Sub-ms Latency      - Unlimited Object Store\n- Relational integrity   - Fuzzy searching      - In-memory caching   - CDN Edge Caching\n- Financial audit trail  - Faceted filters      - TTL expiration      - High durability"
            },
            tradeoffs: "• **Operational & Data Drift Cost**: Adds cross-store eventual consistency lag (`100ms–2s`), plus extra monitoring, backups, and on-call expertise per technology.",
            theyMightAskNext: [
              {
                "question": "How do you synchronize data between different databases in a polyglot architecture?",
                "answer": "Use Change Data Capture (CDC via Debezium/Kafka) to stream change events from the primary database of record (PostgreSQL) to secondary search indexes (Elasticsearch) and caches (Redis)."
              },
              {
                "question": "How does Dual-Write fail in Polyglot Persistence and how does Outbox fix it?",
                "answer": "Writing to PostgreSQL then publishing to Kafka fails if the pod crashes between calls, desyncing Elasticsearch/Redis permanently. Outbox saves the event in the SAME Postgres SQL transaction and ships it cleanly via Debezium."
              }
            ],
            usedInProduction: "Standard architecture at Netflix, Airbnb, and Amazon, where dozens of specialized datastores cooperate via event streams.",
            relatedTopics: ["SQL vs NoSQL", "Transactional Outbox Pattern", "Distributed Caching"]
          }
        },
        {
          id: "hld-db-7",
          question: "What is Database Connection Pool Exhaustion and how do you calculate optimal pool size?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Database connection pool exhaustion happens when slow queries or oversized client fleets hold all available DB sockets, stalling incoming requests in queue timeouts. Optimal active DB connections stay surprisingly small—roughly `(CPU cores * 2) + disk spindles`—with proxies like PgBouncer multiplexing burst traffic.",
            mentalModel: "Imagine 4 grocery cashiers serving 100 lanes:\n• Opening 100 checkout lines doesn't speed service\n• Cashiers spend all day sprinting between lines (CPU context switching) rather than scanning items.",
            whatItIs: "**How Connection Pooling Prevents DB Saturation Step-by-Step:**\n\n1. **Eliminate Per-Query TCP/TLS Handshakes**: HikariCP keeps warm sockets open in memory, avoiding ~30ms connection setup penalties.\n2. **Cap Pool Size Strictly (`(cores * 2) + 1`)**: A 16-core PostgreSQL server processes fastest with ~30–50 concurrent active queries rather than 2,000 competing OS processes.\n3. **Never Hold Transactions Across Network I/O**:\n  - Never call external Stripe/HTTP APIs inside `@Transactional`\n  - Release DB connection before waiting on network replies.\n4. **Add PgBouncer / RDS Proxy for Fleet Scale**: When 500 Kubernetes pods each ask for 10 connections (`5,000 total`), multiplex them cleanly at transaction boundaries onto ~50 Postgres workers.",
            whyItExists: "Every direct PostgreSQL connection allocates ~10MB RAM and triggers scheduler lock contention past a few hundred concurrent processes.",
            comparisonTable: {
              "title": "Database Connection Sizing & Protection",
              "headers": [
                "Anti-Pattern",
                "Consequence",
                "Fix"
              ],
              "rows": [
                [
                  "Opening 1 DB conn per microservice request",
                  "30ms TLS overhead + instant OOM crash on DB",
                  "Use HikariCP persistent connection pool in app"
                ],
                [
                  "Setting pool `max=200` across 50 K8s pods",
                  "10,000 competing DB processes thrash CPU",
                  "Cap per-pod pool small (`10`) + add PgBouncer proxy"
                ],
                [
                  "External REST call inside `@Transactional`",
                  "Holds scarce DB socket idle for 500–2000ms",
                  "Commit/release DB first or use Outbox pattern"
                ]
              ]
            },
            codeDemo: {
              language: "properties",
              code: "# Formula: pool_size = (CPU_cores * 2) + disk_count\n# Example: 4 Core DB server with 1 SSD = (4 * 2) + 1 = 9 to 10 connections!\n\n# HikariCP production configuration:\nspring.datasource.hikari.maximum-pool-size=20\nspring.datasource.hikari.connection-timeout=5000 # Fail fast after 5s\nspring.datasource.hikari.leak-detection-threshold=2000 # Detect long-running queries\n\n# Database Proxy for serverless/microservices: AWS RDS Proxy / PgBouncer\n# Pools 10,000 Lambda connections down to 50 physical Postgres connections"
            },
            tradeoffs: "• **Queue Timeout Under Tight Pools**: Small pools fail fast if one unindexed `SELECT` scans a table for 10s — pair tight pools with strict `statement_timeout` and fast SQL queries.",
            theyMightAskNext: [
              {
                "question": "What is PgBouncer and why is it used in PostgreSQL architectures?",
                "answer": "PgBouncer is a lightweight connection pooler that multiplexes thousands of ephemeral client connections over a small pool of persistent PostgreSQL connections, protecting the database from process-per-connection memory exhaustion."
              },
              {
                "question": "Why is HikariCP much faster than older Java connection pools?",
                "answer": "HikariCP uses `ConcurrentBag` lock-free thread-local caching (`ThreadLocal` slot reuse), pre-sized bytecode arrays (`FastList`), and zero synchronized bottlenecks."
              }
            ],
            usedInProduction: "AWS RDS Proxy and PgBouncer are standard in Kubernetes and AWS Lambda serverless architectures.",
            relatedTopics: ["HikariCP", "Transaction Management", "Microservices"]
          }
        }
      ]
    },
    {
      id: "message-queues-microservices",
      title: "Message Brokers & Asynchronous Queues",
      questions: [
        {
          id: "hld-queue-1",
          question: "What is the architectural difference between a Message Queue (RabbitMQ) and an Append-Only Event Log (Apache Kafka)?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Message Queues (RabbitMQ) route transient jobs flexibly and erase each message once a worker acknowledges it. Append-Only Event Logs (Apache Kafka) persist immutable ordered streams on disk for days or months so multiple independent consumer groups can read and replay events at their own pace.",
            mentalModel: "• **RabbitMQ**: Task inbox that shreds each sticky note as soon as a worker completes the job.\n• **Kafka**: Permanent immutable court transcript that multiple auditors can read concurrently and rewind anytime.",
            whatItIs: "**Architectural Flow: RabbitMQ vs Apache Kafka:**\n\n1. **RabbitMQ Model (Smart Broker / Dumb Consumer)**: Producer sends to Exchange -> Routing rules filter into Queue -> Broker pushes to idle workers -> Worker sends ACK -> Broker deletes message.\n2. **Kafka Model (Dumb Broker / Smart Consumer)**: Producer appends to Partition tail -> Broker stores sequentially via OS Page Cache (`sendfile` zero-copy) -> Consumer groups pull offsets in order (`offset 101, 102...`) -> Log remains intact per retention TTL.",
            whyItExists: "Task distribution needs per-message ACKs and flexible routing, while telemetry, CDC, and event sourcing demand 1M+ msg/sec durability and historical replay.",
            comparisonTable: {
              title: "RabbitMQ (Message Queue) vs Apache Kafka (Append-Only Event Log)",
              headers: ["Architectural Dimension", "RabbitMQ (AMQP Broker)", "Apache Kafka (Distributed Event Log)"],
              rows: [
                ["Core Architecture", "Smart Broker / Dumb Consumer (broker tracks delivery & ACKs)", "Dumb Broker / Smart Consumer (consumer tracks offset index)"],
                ["Message Retention", "Transient: messages are deleted immediately upon consumer ACK", "Persistent: immutable messages retained for days/months on disk"],
                ["Replayability", "No: once consumed and acknowledged, messages cannot be re-read", "Yes: consumers can rewind offset to replay historical events anytime"],
                ["Ordering Guarantees", "FIFO within a single queue; breaks on retries or multiple workers", "Strict ordering guaranteed within each individual partition"],
                ["Throughput Capacity", "10,000 – 50,000 messages / second per node", "1,000,000+ messages / second via Zero-Copy OS page cache"],
                ["Routing Capabilities", "Highly sophisticated (Topic, Direct, Fanout, Header exchanges)", "Simple routing based on message partition key hash"],
                ["Consumer Model", "Push model (broker pushes messages to available workers)", "Pull model (consumers poll partitions at their own pace)"],
                ["Best Use Cases", "Task execution, asynchronous background jobs (PDF export, emails)", "Real-time stream processing, event sourcing, telemetry, CDC pipelines"]
              ]
            },
            codeDemo: {
              language: "java",
              code: `// 1. Kafka: Replay historical events by seeking to specific offset
@KafkaListener(topics = "order-events", groupId = "analytics-group")
public void seekAndReplay(ConsumerSeekCallback callback) {
    // Rewind back to offset 0 to re-process entire event stream!
    callback.seek("order-events", 0, 0L);
}

// 2. RabbitMQ: Explicit channel acknowledgment (message deleted after ack)
@RabbitListener(queues = "task-queue", ackMode = "MANUAL")
public void handleTask(Message message, Channel channel) throws IOException {
    try {
        processTask(message);
        channel.basicAck(message.getMessageProperties().getDeliveryTag(), false);
    } catch (Exception e) {
        channel.basicNack(message.getMessageProperties().getDeliveryTag(), false, true);
    }
}`
            },
            tradeoffs: "• **Kafka Head-of-Line Partition Blocking**: Because Kafka tracks only sequential partition offsets rather than single message ACKs, failing message #5 stalls partition #5 unless routed to a Dead Letter Topic (DLT).",
            theyMightAskNext: [
              {
                "question": "How does Kafka achieve 1,000,000+ messages per second throughput?",
                "answer": "Through 4 key optimizations: Sequential disk I/O, OS Page Cache, Zero-Copy data transfer (`sendfile` system call bypassing user space), and batching of messages in memory."
              },
              {
                "question": "How do Kafka Consumer Groups achieve parallel scaling while preserving partition order?",
                "answer": "Each partition maps strictly to at most ONE consumer instance inside a group—letting `N` consumers process `N` partitions concurrently while preserving strict sequential message order per partition key."
              }
            ],
            usedInProduction: "• RabbitMQ for background job workers in Celery/Spring\n• Kafka for real-time analytics and event-driven microservices at Uber, Netflix, and LinkedIn.",
            relatedTopics: ["Kafka Spring Boot", "At-Least-Once Delivery", "Transactional Outbox Pattern"]
          }
        },
        {
          id: "hld-queue-2",
          question: "What are At-Most-Once, At-Least-Once, and Exactly-Once message delivery semantics?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "At-Most-Once commits offsets before processing so crashes may drop messages without ever duplicating them. At-Least-Once retries until consumer acknowledgment (preventing loss, risking duplicates), while Exactly-Once combines At-Least-Once transport with idempotent consumers or atomic transactions so effects apply cleanly once.",
            mentalModel: "• **At-Most-Once**: Fire-and-forget postcard — zero duplicates, lost if dropped.\n• **At-Least-Once**: Ringing a doorbell until answered — never missed, may ring twice.\n• **Exactly-Once**: Registered parcel + unique invoice tracking deduplicating repeats.",
            whatItIs: "**How Offset Commit Timing Dictates Delivery Semantics Step-by-Step:**\n\n1. **At-Most-Once (Commit Before Work)**: Consumer commits Kafka offset immediately on poll -> runs business DB write. Crash mid-work loses message permanently (`never re-delivered`).\n2. **At-Least-Once (Commit After Work)**: Consumer completes DB write + side effects -> then commits offset. Crash before ACK causes duplicate redelivery.\n3. **Effective Exactly-Once (`At-Least-Once + Idempotent Sink`)**: Store `processed_event_id` in unique SQL table or use Kafka Transactions (`initTransactions`, `sendOffsetsToTransaction`) so duplicate replays execute as safe no-ops.",
            whyItExists: "Distributed networks make packet loss and consumer ACK timeouts ambiguous — pipelines must choose between losing clicks vs double-charging wallets.",
            comparisonTable: {
              "title": "Message Delivery Semantics Compared",
              "headers": [
                "Guarantee",
                "Offset Commit Timing",
                "Message Loss?",
                "Duplicate Risk?",
                "Best Real-World Fit"
              ],
              "rows": [
                [
                  "At-Most-Once",
                  "Before processing",
                  "Yes (on worker crash)",
                  "None",
                  "Non-critical clickstream metrics, IoT temperature pings"
                ],
                [
                  "At-Least-Once",
                  "After processing + DB commit",
                  "None (retried)",
                  "Yes (rebalances / lost ACK)",
                  "Standard order processing paired with Idempotency Keys"
                ],
                [
                  "Exactly-Once (EOS)",
                  "Atomic offset + state commit",
                  "None",
                  "None effectively (deduped)",
                  "Financial transfers, stream-to-stream Kafka Flink pipelines"
                ]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Idempotent Consumer Pattern for At-Least-Once Kafka\n@KafkaListener(topics = \"payment-events\")\n@Transactional\npublic void processPayment(PaymentEvent event, Acknowledgment ack) {\n    // 1. Check idempotency table with unique message ID\n    if (processedMessageRepo.existsById(event.getMessageId())) {\n        log.warn(\"Duplicate event detected: {}. Skipping.\", event.getMessageId());\n        ack.acknowledge();\n        return;\n    }\n\n    // 2. Execute business mutation\n    walletService.debit(event.getUserId(), event.getAmount());\n\n    // 3. Record message ID in database\n    processedMessageRepo.save(new ProcessedMessage(event.getMessageId(), Instant.now()));\n    \n    // 4. Commit offset\n    ack.acknowledge();\n}"
            },
            tradeoffs: "**End-to-End EOS Illusion:**\n• Kafka Transactions guarantee Exactly-Once strictly inside Kafka-to-Kafka pipelines\n• External HTTP calls/emails still require **Idempotent Consumer** deduplication.",
            theyMightAskNext: [
              {
                "question": "How does Kafka achieve Exactly-Once Semantics (EOS) within its own ecosystem?",
                "answer": "Using transactional producers (`initTransactions`, `sendOffsetsToTransaction`) that commit produced records and consumer offsets atomically to the internal `__transaction_state` topic."
              },
              {
                "question": "Can Idempotent Consumers replace distributed Two-Phase Commit (2PC)?",
                "answer": "Yes—in 99% of microservices, combining At-Least-Once Kafka delivery with a DB unique constraint / `processed_events` table inside the local SQL transaction achieves effective Exactly-Once processing at 10x better performance and uptime than slow 2PC."
              }
            ],
            usedInProduction: "Financial services design for At-Least-Once transport + Idempotent Consumer processing at the application layer.",
            relatedTopics: ["Idempotency in Distributed APIs", "Dead Letter Queues", "Transactional Outbox Pattern"]
          }
        },
        {
          id: "hld-queue-3",
          question: "When should you choose gRPC vs REST vs GraphQL for microservice communication?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use gRPC (Protobuf over HTTP/2) for high-speed internal microservice-to-microservice communication and streaming. Choose REST (JSON over HTTP) for broad public APIs and browser simplicity, and GraphQL when complex mobile or web UIs need exact nested data fields in one single round-trip.",
            mentalModel: "• **REST**: Clear postal letter readable by everyone.\n• **gRPC**: High-speed pneumatic tube shooting compact binary capsules internally.\n• **GraphQL**: Personal shopper returning only the exact 3 fields on your checklist across departments.",
            whatItIs: "**Protocol Decision Framework Step-by-Step:**\n\n1. **East-West Internal Microservices -> Pick gRPC**: Strict `.proto` compile-time contracts, small binary payloads (5x–10x smaller than JSON), and native HTTP/2 multiplexing cut multi-hop latency.\n2. **Public / Partner APIs -> Pick REST**: Universal curl/browser debugging, standard HTTP status codes, and straightforward CDN edge caching (`GET`).\n3. **Rich Multi-Screen Clients -> Pick GraphQL**: Stops mobile over-fetching (`50 unused JSON columns`) and under-fetching (`3 waterfall REST calls`), fetching custom slices cleanly via one endpoint.",
            whyItExists: "Chaining 10 verbose JSON-over-HTTP/1.1 calls internally burns serialization CPU and stalls mobile clients over slow networks.",
            comparisonTable: {
              title: "gRPC vs REST vs GraphQL Comparison Matrix",
              headers: ["Dimension", "gRPC", "REST (HTTP/JSON)", "GraphQL"],
              rows: [
                ["Underlying Protocol", "HTTP/2 (Multiplexed binary streams)", "HTTP/1.1 or HTTP/2", "HTTP (typically POST single endpoint)"],
                ["Data Serialization", "Protocol Buffers (Compact binary format)", "JSON (Human-readable text strings)", "JSON over query documents"],
                ["Schema & Contract", "Strict contract defined in `.proto` files", "Optional OpenAPI / Swagger specifications", "Strict Schema Definition Language (SDL) with types"],
                ["Performance & Speed", "Blazing Fast (5x–10x faster serialization, low bandwidth)", "Moderate (JSON parsing and header overhead)", "Moderate (runtime query parsing & execution tree overhead)"],
                ["Streaming Support", "Bidirectional, Client-side & Server-side streaming natively", "Limited (Server-Sent Events / chunked transfer)", "Subscriptions via WebSockets"],
                ["Over/Under-Fetching", "Fixed message fields; field masks supported", "Common: returns fixed DTO payload regardless of client need", "Eliminated: client requests exact needed fields only"],
                ["Browser Compatibility", "Requires gRPC-Web proxy for frontend browser use", "Native in all web browsers and client libraries", "Native in all web browsers with GraphQL clients (Apollo/Urql)"],
                ["Best Use Cases", "Internal east-west microservice RPC, ultra-low latency systems", "Public third-party APIs, standard web/mobile CRUD backends", "Complex mobile/frontend UIs aggregating data from multiple services"]
              ]
            },
            codeDemo: {
              language: "protobuf",
              code: "// Protocol Buffer Definition for gRPC\nsyntax = \"proto3\";\n\nservice OrderService {\n    rpc GetOrder (OrderRequest) returns (OrderResponse);\n    rpc StreamOrderUpdates (OrderRequest) returns (stream OrderStatusUpdate); // Server Streaming\n}\n\nmessage OrderRequest {\n    string order_id = 1; // Compact binary tag (not string key!)\n}\n\nmessage OrderResponse {\n    string order_id = 1;\n    double amount = 2;\n    string status = 3;\n}"
            },
            tradeoffs: "• **gRPC Browser Friction**: Not readable directly in DevTools without `gRPC-Web` Envoy proxies.\n• **GraphQL N+1 & Caching**: `POST /graphql` bypasses standard HTTP URL CDN caching and risks accidental deep N+1 DB queries without **DataLoader** batching.",
            theyMightAskNext: [
              {
                "question": "Why is gRPC 5x to 10x faster than REST over JSON?",
                "answer": "1. Protocol Buffers use compact binary encoding with integer field tags instead of verbose text strings. 2. HTTP/2 multiplexing allows hundreds of requests over a single TCP connection without head-of-line blocking."
              },
              {
                "question": "How do you evolve a gRPC `.proto` schema without breaking old clients?",
                "answer": "Never change existing numeric field tags (`= 1`, `= 2`) or reuse deleted field numbers (mark `reserved 3;`). Only add new optional fields cleanly for backward compatibility."
              }
            ],
            usedInProduction: "• Google and Netflix use gRPC for 99% of internal microservice RPC calls\n• Shopify and GitHub expose GraphQL public APIs.",
            relatedTopics: ["HTTP/2 vs HTTP/3", "API Gateway", "Microservices"]
          }
        },
        {
          id: "hld-queue-4",
          question: "How do you design an Idempotent API in distributed systems using Idempotency Keys?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Idempotent APIs require clients to send a unique `Idempotency-Key` header (UUID) on mutating requests like payments. On arrival, the server checks an atomic lock/record store: new keys run and save the response, while duplicate retries return the stored result without re-charging.",
            mentalModel: "Pressing an elevator call button 10 times:\n• First press registers the trip (`key saved`)\n• Nine anxious extra presses return the exact same illuminated button without dispatching 10 extra elevators.",
            whatItIs: "**How Idempotency Keys Work End-to-End Step-by-Step:**\n\n1. **Client Generates UUID Before Attempt**: Client creates `Idempotency-Key: 9b1deb4d-...` once per checkout click and keeps the exact same key across network retries.\n2. **Atomic Claim (`INSERT` / Redis `SET NX`)**: Server atomically claims the key with status `IN_PROGRESS` (blocking parallel duplicate clicks with `409 Conflict`).\n3. **Verify Payload Fingerprint**: Reject reuse of an existing key if the request body changed (`422` protection).\n4. **Persist Outcome Atomically**: Save `COMPLETED` + response JSON (ideally in same DB transaction as payment ledger or Redis + unique DB index).\n5. **Replay Cached Response**: Subsequent retries read the stored result directly and return `200 OK` safely.",
            whyItExists: "Mobile disconnects drop HTTP `200 OK` acknowledgments mid-flight — retries without idempotency cause catastrophic double billing and duplicate shipments.",
            comparisonTable: {
              "title": "HTTP Method Idempotency Reference (RFC 7231)",
              "headers": [
                "HTTP Method",
                "Idempotent by Spec?",
                "Safe / Read-Only?",
                "Practical API Note"
              ],
              "rows": [
                [
                  "GET / HEAD / OPTIONS",
                  "Yes",
                  "Yes",
                  "Never trigger state side-effects on GET"
                ],
                [
                  "PUT",
                  "Yes",
                  "No",
                  "Full replacement — repeating PUT leaves identical target resource"
                ],
                [
                  "DELETE",
                  "Yes",
                  "No",
                  "Deleting already-deleted ID keeps target deleted (`200`/`404`)"
                ],
                [
                  "POST",
                  "No (Must Add Key)",
                  "No",
                  "Always attach `Idempotency-Key` on payments/orders/transfers"
                ]
              ]
            },
            flowDiagram: {
              "title": "Payment Idempotency Request Lifecycle",
              "subtitle": "Guaranteeing single execution across flaky network retries",
              "steps": [
                {
                  "step": 1,
                  "title": "Client POST /pay + Idempotency-Key",
                  "desc": "Retries reuse the exact same client-generated UUID"
                },
                {
                  "step": 2,
                  "title": "Check Idempotency Table / Redis",
                  "desc": "Atomic SET NX or SQL INSERT ON CONFLICT check"
                }
              ],
              "branches": {
                "condition": "Key State Found?",
                "options": [
                  {
                    "label": "New Key (First Attempt)",
                    "badgeText": "Execute Once",
                    "color": "green",
                    "steps": [
                      {
                        "step": "3a",
                        "title": "Process Charge & Save Response",
                        "desc": "Mark COMPLETED + store response JSON in DB transaction"
                      }
                    ]
                  },
                  {
                    "label": "Existing Completed Key",
                    "badgeText": "Safe Replay",
                    "color": "blue",
                    "steps": [
                      {
                        "step": "3b",
                        "title": "Return Cached Response",
                        "desc": "Skip payment gateway; return original 200 JSON immediately"
                      }
                    ]
                  },
                  {
                    "label": "Existing IN_PROGRESS Key",
                    "badgeText": "Concurrent Click",
                    "color": "amber",
                    "steps": [
                      {
                        "step": "3c",
                        "title": "Reject 409 Conflict",
                        "desc": "Prevent parallel double-click race while first request runs"
                      }
                    ]
                  }
                ]
              },
              "terminalTitle": "Double-Charge Eliminated",
              "terminalDesc": "Store an expiring `24h–7d` unique key index directly in SQL alongside business state."
            },
            codeDemo: {
              language: "java",
              code: "@PostMapping(\"/api/v1/payments\")\npublic ResponseEntity<PaymentResponse> charge(\n        @RequestHeader(\"Idempotency-Key\") String idempotencyKey,\n        @RequestBody PaymentRequest req) {\n\n    String redisKey = \"idempotency:\" + idempotencyKey;\n    // Atomic check-and-set lock\n    Boolean acquired = redis.opsForValue().setIfAbsent(redisKey, \"PROCESSING\", Duration.ofMinutes(2));\n    \n    if (Boolean.FALSE.equals(acquired)) {\n        Object cached = redis.opsForValue().get(redisKey);\n        if (\"PROCESSING\".equals(cached)) {\n            return ResponseEntity.status(409).build(); // Concurrent duplicate request\n        }\n        return ResponseEntity.ok((PaymentResponse) cached); // Return original cached response!\n    }\n\n    PaymentResponse response = paymentGateway.charge(req);\n    redis.opsForValue().set(redisKey, response, Duration.ofHours(24)); // Cache response for 24 hours\n    return ResponseEntity.ok(response);\n}"
            },
            tradeoffs: "• **Stuck `IN_PROGRESS` Recovery**: If an app container OOM-crashes after inserting `IN_PROGRESS`, attach short lock lease timeouts (`30–60s`) and rollback cleanly on failures.",
            theyMightAskNext: [
              {
                "question": "Which HTTP methods are idempotent by specification?",
                "answer": "GET, PUT, DELETE, HEAD, and OPTIONS are idempotent according to RFC 7231. POST and PATCH are non-idempotent by default."
              },
              {
                "question": "How long should you retain API Idempotency Keys?",
                "answer": "Retain keys at least longer than your client retry window—typically `24 hours` to `7 days` with Redis TTL or partitioned SQL cleanup tables—and reject mismatched bodies reusing an old key with `422`."
              }
            ],
            usedInProduction: "Standard implementation across Stripe, PayPal, and Adyen payment APIs.",
            relatedTopics: ["At-Least-Once Delivery", "Distributed Locking", "REST Controllers"]
          }
        },
        {
          id: "hld-queue-5",
          question: "How does Distributed Tracing propagate context across microservices and async Kafka queues?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Distributed Tracing links scattered microservice calls into one timeline by generating a single `TraceId` at the edge and passing W3C `traceparent` headers downstream across HTTP, gRPC, and Kafka messages, measuring each service hop as a child `SpanId`.",
            mentalModel: "An Olympic relay baton:\n• Edge generates one Trace Baton passed from API Gateway -> Order Service -> Kafka envelope -> Payment Worker, stamping timings on every leg.",
            whatItIs: "**End-to-End Trace Propagation Pipeline Step-by-Step:**\n\n1. **Edge Root Span Created**: API Gateway generates globally unique `128-bit TraceId` + initial `SpanId`.\n2. **Inject W3C Header Outbound**: HTTP/gRPC client interceptors automatically inject `traceparent: 00-{traceId}-{spanId}-01` into headers.\n3. **Propagate Through Async Brokers**:\n  - Kafka producers copy `traceparent` into `RecordHeaders`\n  - Consumers extract parent context before opening a new child `SpanId`.\n4. **Sample & Export Async**: OpenTelemetry collectors export spans cleanly out-of-band (`1%–10%` tail-based sampling on slow/5xx traces) to Jaeger, Tempo, or Datadog.",
            whyItExists: "When 1 request fans out across 30 services, isolated per-container logs cannot tell which downstream service or SQL query caused a 3-second p99 stall.",
            flowDiagram: {
              "title": "OpenTelemetry Distributed Trace Propagation",
              "subtitle": "Linking HTTP APIs and async Kafka consumers under one TraceId",
              "steps": [
                {
                  "step": 1,
                  "title": "API Gateway Creates TraceId",
                  "desc": "Starts Root Span S1; injects W3C `traceparent` HTTP header"
                },
                {
                  "step": 2,
                  "title": "Order Service Creates Span S2",
                  "desc": "Parent = S1; publishes Kafka event with traceparent RecordHeader"
                },
                {
                  "step": 3,
                  "title": "Email Worker Extracts Header",
                  "desc": "Starts Async Child Span S3 linked to exact same TraceId"
                },
                {
                  "step": 4,
                  "title": "OTel Collector Timeline",
                  "desc": "Jaeger / Grafana Tempo visualizes end-to-end waterfall latency"
                }
              ],
              "terminalTitle": "Trace vs Span",
              "terminalDesc": "`TraceId` = full customer request journey; `SpanId` = single operation inside one service."
            },
            codeDemo: {
              language: "java",
              code: "// Producer injecting Trace context into Kafka Record Headers\nProducerRecord<String, OrderEvent> record = new ProducerRecord<>(\"orders\", order.getId(), order);\n// Micrometer / OpenTelemetry automatically injects:\n// record.headers().add(\"traceparent\", \"00-4bf92f3577b34da6a3ce929d0e0e4736-...\".getBytes());\nkafkaTemplate.send(record);\n\n// Consumer automatically extracts traceparent and continues span:\n@KafkaListener(topics = \"orders\")\npublic void consume(OrderEvent event) {\n    // MDC.get(\"traceId\") matches the original HTTP request traceId from Gateway!\n    log.info(\"Processing order in background worker: {}\", event.getId());\n}"
            },
            tradeoffs: "• **Broken Context on Uninstrumented Threads**: Spawning raw `new Thread()` or async executors without wrapping MDC/OTel context drops `TraceId` links mid-request.\n**Tail Sampling Storage:**\n• Logging 100% of traces at scale explodes costs\n• Sample normal `200 OK` traffic (`1%`) and keep `100%` of errors and slow (`>500ms`) traces.",
            theyMightAskNext: [
              {
                "question": "What is the difference between TraceId and SpanId?",
                "answer": "A TraceId represents the entire end-to-end user request path across all services. A SpanId represents a single unit of contiguous work within a specific microservice."
              },
              {
                "question": "What is Tail-Based Sampling vs Head-Based Sampling in Distributed Tracing?",
                "answer": "Head sampling decides at `t=0` whether to record (losing most rare errors if sampling 1%). Tail sampling buffers spans briefly at the OTel Collector so 100% of slow (`>500ms`) or `5xx` traces keep full end-to-end detail!"
              }
            ],
            usedInProduction: "Standard observability infrastructure across all modern cloud deployments, integrated with Datadog, Honeycomb, or Grafana Tempo.",
            relatedTopics: ["Micrometer Tracing", "API Gateway", "Logging Frameworks"]
          }
        },
        {
          id: "hld-queue-6",
          question: "How do Dead Letter Queues (DLQ) and Exponential Backoff Retries isolate poison pills?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A Poison Pill is a corrupt message that crashes consumer logic in an infinite loop. Dead Letter Queues (DLQs) retry transient failures with Exponential Backoff + Jitter, then quarantine permanently failing messages aside so healthy traffic proceeds.",
            mentalModel: "Think of an airport luggage carousel:\n• A leaking jagged crate cannot keep circling the main belt forever\n• After brief checks, robotics divert it onto an inspection side-track (DLQ) so 1,000 valid suitcases clear normally.",
            whatItIs: "**How Poison Pill Isolation Pipeline Works Step-by-Step:**\n\n1. **Detect Processing Exception**: Consumer fails to deserialize or validate incoming Kafka/SQS record.\n2. **Retry Transient Failures with Backoff + Jitter**: Retry via non-blocking delayed retry topics (`1s -> 4s -> 16s + random jitter`) rather than blocking the partition thread with `Thread.sleep()`.\n3. **Exhaust `maxAttempts` -> Divert to DLQ**: After e.g. `3–5` failed attempts, publish the original bytes, error stacktrace, and timestamp into `orders.DLT`.\n4. **Commit Main Offset & Alert**: Advance primary consumer offset safely so healthy customers continue, while PagerDuty/Prometheus alerts if `DLQ depth > 0`.\n5. **Replay After Code Fix**: After deploying bugfix, run a guarded replay utility moving clean records back into primary topic.",
            whyItExists: "One malformed customer payload can freeze an entire Kafka partition and stall thousands of valid orders behind it indefinitely.",
            flowDiagram: {
              "title": "Non-Blocking Retry + Dead Letter Queue (DLQ) Pipeline",
              "subtitle": "Preventing malformed payloads from halting healthy partition throughput",
              "steps": [
                {
                  "step": 1,
                  "title": "Consumer Pulls Event",
                  "desc": "Reads message from `orders.events` partition"
                }
              ],
              "branches": {
                "condition": "Processing Outcome",
                "options": [
                  {
                    "label": "Valid Processing",
                    "badgeText": "Success",
                    "color": "green",
                    "steps": [
                      {
                        "step": "2a",
                        "title": "Commit Offset",
                        "desc": "Advance partition pointer immediately"
                      }
                    ]
                  },
                  {
                    "label": "Retryable Exception",
                    "badgeText": "Transient",
                    "color": "amber",
                    "steps": [
                      {
                        "step": "2b",
                        "title": "Delayed Retry Topic (Backoff + Jitter)",
                        "desc": "Wait 1s -> 4s -> 16s non-blockingly without pausing healthy traffic"
                      }
                    ]
                  },
                  {
                    "label": "Retries Exhausted / Schema Error",
                    "badgeText": "Poison Pill",
                    "color": "red",
                    "steps": [
                      {
                        "step": "2c",
                        "title": "Route to orders.DLT + Alert",
                        "desc": "Quarantine raw message + stacktrace; advance main offset cleanly"
                      }
                    ]
                  }
                ]
              },
              "terminalTitle": "Safe Replay Ready",
              "terminalDesc": "Monitor DLQ consumer lag at zero; replay fixed payloads once bugfix ships."
            },
            codeDemo: {
              language: "properties",
              code: "# Kafka Non-Blocking Retry & DLT Topology\n# Topic: orders\n# Retry 1: orders-retry-1000  (delay 1s)\n# Retry 2: orders-retry-2000  (delay 2s)\n# Final:   orders-dlt         (dead letter topic for manual inspection)\n\n// Java Spring Kafka Declarative Annotation:\n@RetryableTopic(\n    attempts = \"3\",\n    backoff = @Backoff(delay = 1000, multiplier = 2.0),\n    dltStrategy = DltStrategy.FAIL_ON_ERROR\n)\n@KafkaListener(topics = \"orders\")\npublic void handle(OrderEvent event) {\n    orderService.process(event);\n}"
            },
            tradeoffs: "• **Relaxes Strict Per-Key Ordering**: Shunting customer #42's failed `OrderCreated` message to DLQ lets customer #42's subsequent `OrderUpdated` event process out-of-order unless parked together.",
            theyMightAskNext: [
              {
                "question": "How do you reprocess messages from a DLQ after fixing the bug?",
                "answer": "By creating a dedicated replay consumer service or CLI script that reads messages from the DLQ topic and re-publishes them to the primary topic once the application bug is resolved."
              },
              {
                "question": "Why are non-blocking Retry Topics superior to Thread.sleep() retries in Kafka?",
                "answer": "Sleeping on a failed event pauses the entire partition thread (`max.poll.interval.ms` triggers a full Consumer Group Rebalance loop!). Forwarding failures onto `retry-10s` / `retry-5m` topics keeps healthy orders moving."
              }
            ],
            usedInProduction: "• Mandatory in every enterprise event pipeline\n• Ops teams configure Prometheus alerts when DLQ message count > 0.",
            relatedTopics: ["Kafka Error Handling", "Circuit Breakers", "At-Least-Once Delivery"]
          }
        }
      ]
    }
  ]
};
