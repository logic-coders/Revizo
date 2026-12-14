import { SDVisualDiagram } from "@/types";

export const sdRichVisualsPart1: Record<string, SDVisualDiagram[]> = {
  // =========================================================================
  // 1. CORE PRINCIPLES & SCALABILITY
  // =========================================================================
  "hld-atomic-hld-vs-lld": [
    {
      kind: "dual-topology",
      title: "HLD (Macro Distributed System) vs LLD (Micro Class Design)",
      subtitle: "Press Play to compare cross-network HLD topology against in-process LLD object design",
      leftPanel: {
        label: "High-Level Design (HLD)",
        badge: "Across Services",
        tone: "accent",
        nodes: [
          { id: "c", label: "Clients", sub: "Edge / CDN", shape: "client", x: 54, y: 148 },
          { id: "gw", label: "LB + Gateway", sub: "Rate Limit", shape: "shield", x: 138, y: 92 },
          { id: "svc", label: "App + Kafka", sub: "Stateless Pods", shape: "server", x: 224, y: 52 },
          { id: "db", label: "Cache + DB", sub: "Sharded Store", shape: "db", x: 314, y: 96 },
        ],
        edges: [
          { from: "c", to: "gw", label: "HTTPS", tone: "accent" },
          { from: "gw", to: "svc", label: "Route RPC", tone: "accent" },
          { from: "svc", to: "db", label: "Read / Write", tone: "success" },
        ],
        caption: "Focuses on scale math, bottlenecks, consistency models, and infrastructure.",
      },
      rightPanel: {
        label: "Low-Level Design (LLD)",
        badge: "Inside 1 Service",
        tone: "success",
        nodes: [
          { id: "ctrl", label: "Controller", sub: "Entry / API", shape: "server", x: 65, y: 112 },
          { id: "iface", label: "SpotStrategy", sub: "<<interface>>", shape: "shield", x: 185, y: 50 },
          { id: "impl", label: "ParkingLot", sub: "SOLID + Lock", shape: "server", x: 185, y: 165 },
          { id: "ent", label: "TicketEntity", sub: "Final Record", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "ctrl", to: "iface", label: "Depends on", dashed: true, tone: "success" },
          { from: "ctrl", to: "impl", label: "park(vehicle)", tone: "accent" },
          { from: "impl", to: "ent", label: "Issues", tone: "success" },
        ],
        caption: "Focuses on maintainability, loose coupling, extensible classes, and clean code.",
      },
    },
  ],

  "hld-atomic-latency-throughput": [
    {
      kind: "sequence",
      title: "Where Latency Accumulates vs Tail Spikes (p99)",
      subtitle: "Cumulative hop time determines p99 latency; async/parallel batching boosts throughput",
      actors: ["Client", "Edge / LB", "App Pod", "Redis / DB"],
      messages: [
        { step: 1, from: 0, to: 1, label: "HTTPS Request", note: "DNS + TLS ~15ms", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Route to Pod", note: "LB hop ~2ms", tone: "accent" },
        { step: 3, from: 2, to: 3, label: "Query Cache / DB", note: "Redis 1ms vs Slow SQL 450ms (p99)", tone: "warn" },
        { step: 4, from: 2, to: 0, label: "Return Response", note: "Measure p95/p99, never average!", tone: "success", dashed: true },
      ],
    },
  ],

  "hld-atomic-scaling": [
    {
      kind: "dual-topology",
      title: "Vertical Scaling (Scale Up) vs Horizontal Scaling (Scale Out)",
      subtitle: "Compare single mega-server limits against distributed horizontal auto-scaling fleets",
      leftPanel: {
        label: "Vertical (Scale Up)",
        badge: "1 Big Server",
        tone: "warn",
        nodes: [
          { id: "c", label: "All Users", sub: "50k RPS Burst", shape: "client", x: 65, y: 112 },
          { id: "big", label: "128 vCPU Box", sub: "Reboot Ceiling", shape: "server", x: 185, y: 112 },
          { id: "db", label: "Local Storage", sub: "Single Point Fail", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "c", to: "big", label: "100% Load", tone: "warn" },
          { from: "big", to: "db", label: "I/O Ceiling", tone: "danger" },
        ],
        caption: "No code rewrite needed, but expensive at top tiers & remains a Single Point of Failure.",
      },
      rightPanel: {
        label: "Horizontal (Scale Out)",
        badge: "Many Servers",
        tone: "success",
        nodes: [
          { id: "c", label: "Users", sub: "Auto-Scaled", shape: "client", x: 65, y: 112 },
          { id: "lb", label: "Load Balancer", sub: "Health Probes", shape: "shield", x: 185, y: 112 },
          { id: "p1", label: "Pod 1", sub: "Active", shape: "server", x: 305, y: 50 },
          { id: "p2", label: "Pod 2..N", sub: "Resilient Fleet", shape: "server", x: 305, y: 165 },
        ],
        edges: [
          { from: "c", to: "lb", label: "HTTPS", tone: "accent" },
          { from: "lb", to: "p1", label: "50% Load", tone: "success" },
          { from: "lb", to: "p2", label: "50% Load", tone: "success" },
        ],
        caption: "Virtually limitless scale and fault tolerance; requires stateless app design.",
      },
    },
  ],

  "hld-atomic-stateful-stateless": [
    {
      kind: "dual-topology",
      title: "Stateful Pod (Session Loss) vs Stateless Pod + Redis",
      subtitle: "Moving session state out of pod RAM lets any server handle any request",
      leftPanel: {
        label: "Stateful Pod (Fragile)",
        badge: "Pinned RAM",
        tone: "danger",
        nodes: [
          { id: "u", label: "User (cookie)", sub: "Logged in Pod A", shape: "client", x: 65, y: 112 },
          { id: "lb", label: "Load Balancer", sub: "Routes Next Req", shape: "shield", x: 185, y: 112 },
          { id: "pa", label: "Pod A RAM", sub: "Has Session!", shape: "server", x: 305, y: 50 },
          { id: "pb", label: "Pod B RAM", sub: "401 Miss!", shape: "server", x: 305, y: 165 },
        ],
        edges: [
          { from: "u", to: "lb", label: "Req #2", tone: "accent" },
          { from: "lb", to: "pa", label: "Pinned Only", dashed: true, tone: "warn" },
          { from: "lb", to: "pb", label: "401 Error!", tone: "danger" },
        ],
        caption: "Blocks clean auto-scaling and fails on rolling restarts.",
      },
      rightPanel: {
        label: "Stateless + Redis",
        badge: "Cloud-Native",
        tone: "success",
        nodes: [
          { id: "u", label: "User", sub: "Any Request", shape: "client", x: 65, y: 112 },
          { id: "pa", label: "Pod A", sub: "Stateless", shape: "server", x: 185, y: 50 },
          { id: "pb", label: "Pod B", sub: "Stateless", shape: "server", x: 185, y: 165 },
          { id: "red", label: "Redis Cluster", sub: "Shared Session", shape: "cache", x: 305, y: 112 },
        ],
        edges: [
          { from: "u", to: "pa", label: "Req #1", tone: "success" },
          { from: "u", to: "pb", label: "Req #2", tone: "success" },
          { from: "pa", to: "red", label: "GET sess", dashed: true, tone: "accent" },
          { from: "pb", to: "red", label: "200 OK!", tone: "success" },
        ],
        caption: "Pods scale up/down cleanly behind any Load Balancer.",
      },
    },
  ],

  "hld-scale-6": [
    {
      kind: "sequence",
      title: "Auto-Scaling Health Probes & Graceful Drain",
      subtitle: "Cooldown windows prevent flapping; graceful drain prevents 502 errors on scale-in",
      actors: ["Load Balancer", "Autoscaler", "App Pod N"],
      messages: [
        { step: 1, from: 0, to: 2, label: "GET /health/ready", note: "Verifies DB & Redis pool connectivity", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Sustained Load -> Scale Out", note: "Cooldown prevents flapping", tone: "warn" },
        { step: 3, from: 0, to: 2, label: "Drain Before SIGTERM", note: "Remove from LB first, finish in-flight calls", tone: "success" },
      ],
    },
  ],

  "hld-scale-5": [
    {
      kind: "dual-topology",
      title: "Active-Active vs Active-Passive High Availability",
      subtitle: "All nodes serving live traffic vs hot-standby failover promotion",
      leftPanel: {
        label: "Active-Active Topology",
        badge: "Zero Idle Waste",
        tone: "success",
        nodes: [
          { id: "geo", label: "Geo DNS / LB", sub: "Splits 50/50", shape: "cloud", x: 65, y: 112 },
          { id: "r1", label: "Region East", sub: "Live Writes", shape: "server", x: 195, y: 50 },
          { id: "r2", label: "Region West", sub: "Live Writes", shape: "server", x: 195, y: 165 },
          { id: "sync", label: "Conflict Sync", sub: "CRDT / LWW", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "geo", to: "r1", label: "50% Load", tone: "success" },
          { from: "geo", to: "r2", label: "50% Load", tone: "success" },
          { from: "r1", to: "sync", label: "Merge", dashed: true, tone: "warn" },
          { from: "r2", to: "sync", label: "Merge", dashed: true, tone: "warn" },
        ],
        caption: "Full hardware utilization and instant failover; requires conflict handling.",
      },
      rightPanel: {
        label: "Active-Passive Topology",
        badge: "Single Writer",
        tone: "accent",
        nodes: [
          { id: "lb", label: "Router / LB", sub: "Health Check", shape: "shield", x: 60, y: 112 },
          { id: "pri", label: "Primary DB", sub: "100% Writes", shape: "db", x: 180, y: 112 },
          { id: "std", label: "Hot Standby", sub: "Promotes Fast", shape: "db", x: 305, y: 50 },
          { id: "f", label: "Fencing Lease", sub: "No Split-Brain", shape: "shield", x: 305, y: 165 },
        ],
        edges: [
          { from: "lb", to: "pri", label: "Active R/W", tone: "success" },
          { from: "pri", to: "std", label: "WAL Stream", tone: "accent" },
          { from: "pri", to: "f", label: "Lease Guard", dashed: true, tone: "warn" },
        ],
        caption: "Simpler single-leader consistency with brief promotion pause.",
      },
    },
  ],

  "sd-hld-theory-arch-1": [
    {
      kind: "dual-topology",
      title: "Modular Monolith vs Microservices",
      subtitle: "Split services only when team scale or independent workloads justify network overhead",
      leftPanel: {
        label: "Modular Monolith",
        badge: "1 Deployable",
        tone: "accent",
        nodes: [
          { id: "gw", label: "Load Balancer", sub: "HTTP Edge", shape: "shield", x: 65, y: 112 },
          { id: "app", label: "Single JVM", sub: "Order|Bill|Inv", shape: "server", x: 185, y: 112 },
          { id: "db", label: "1 ACID DB", sub: "Local Joins", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "gw", to: "app", label: "HTTPS", tone: "accent" },
          { from: "app", to: "db", label: "Local ACID TX", tone: "success" },
        ],
        caption: "Fast iteration and simple ACID transactions.",
      },
      rightPanel: {
        label: "Microservices",
        badge: "Independent Scale",
        tone: "success",
        nodes: [
          { id: "gw", label: "API Gateway", sub: "Auth + Route", shape: "shield", x: 60, y: 112 },
          { id: "ord", label: "Order Svc", sub: "gRPC + Kafka", shape: "server", x: 180, y: 112 },
          { id: "vid", label: "Video Worker", sub: "GPU Scale x20", shape: "server", x: 305, y: 50 },
          { id: "db", label: "DB Per Service", sub: "Eventual Saga", shape: "db", x: 305, y: 165 },
        ],
        edges: [
          { from: "gw", to: "ord", label: "/orders", tone: "accent" },
          { from: "ord", to: "vid", label: "Kafka Event", dashed: true, tone: "warn" },
          { from: "ord", to: "db", label: "Private DB", tone: "success" },
        ],
        caption: "Solves independent burst scaling and compliance isolation.",
      },
    },
  ],

  // =========================================================================
  // 2. NETWORKING & COMMUNICATION (12)
  // =========================================================================
  "hld-atomic-dns-anycast": [
    {
      kind: "topology",
      title: "Anycast BGP Routing to Shared IP (8.8.8.8)",
      subtitle: "Press Play to walk through shortest-path routing AND alternative BGP failover paths across all 7 nodes",
      viewBoxWidth: 800,
      viewBoxHeight: 330,
      nodes: [
        { id: "srvNear", label: "Server A", sub: "8.8.8.8 (West)", shape: "server", x: 100, y: 70, tone: "success" },
        { id: "client", label: "Client", sub: "Calls 8.8.8.8", shape: "client", x: 100, y: 235, tone: "accent" },
        { id: "as2", label: "AS XX2", shape: "cloud", x: 300, y: 75, tone: "success" },
        { id: "as1", label: "AS XX1", shape: "cloud", x: 300, y: 235, tone: "accent" },
        { id: "as4", label: "AS XX4", shape: "cloud", x: 500, y: 75, tone: "neutral" },
        { id: "as3", label: "AS XX3", shape: "cloud", x: 500, y: 235, tone: "neutral" },
        { id: "srvFar", label: "Server B", sub: "8.8.8.8 (East)", shape: "server", x: 690, y: 155, tone: "neutral" },
      ],
      edges: [
        { from: "client", to: "as1", label: "1. Enter ISP", tone: "accent" },
        { from: "as1", to: "as2", label: "2. Shortest hop", tone: "success" },
        { from: "as2", to: "srvNear", label: "3. Nearest POP", tone: "success" },
        { from: "as1", to: "as3", label: "Alt route", bidirectional: true, dashed: true, tone: "neutral" },
        { from: "as3", to: "as4", bidirectional: true, dashed: true, tone: "neutral" },
        { from: "as2", to: "as4", bidirectional: true, dashed: true, tone: "neutral" },
        { from: "as4", to: "srvFar", label: "Failover POP", dashed: true, tone: "warn" },
      ],
      steps: [
        { title: "1. Client Sends Packet to 8.8.8.8", desc: "Traffic enters local carrier AS XX1.", activeNodeIds: ["client", "as1"], activeEdgeIndices: [0] },
        { title: "2. BGP Evaluates Shortest AS Path", desc: "AS XX1 sees AS XX2 as 1 hop away (faster than xx1 -> xx3 -> xx4).", activeNodeIds: ["as1", "as2"], activeEdgeIndices: [1] },
        { title: "3. Nearest Server A Handles Request", desc: "Shortest path: xx1 -> xx2 delivers low-latency response from Server A.", activeNodeIds: ["as2", "srvNear"], activeEdgeIndices: [2] },
        { title: "4. BGP Peering Across Alternate AS Paths", desc: "Peers exchange BGP announcements across AS XX1 <-> AS XX3 <-> AS XX4 and AS XX2 <-> AS XX4.", activeNodeIds: ["as1", "as3", "as4", "as2"], activeEdgeIndices: [3, 4, 5] },
        { title: "5. Automatic Failover to Server B", desc: "If Server A withdraws 8.8.8.8, BGP re-routes seamlessly to East Server B.", activeNodeIds: ["as4", "srvFar"], activeEdgeIndices: [6] },
      ],
      callout: "Shortest Path: **8.8.8.8 AS path xx1 → xx2**; alternate peering links (`xx1 ↔ xx3 ↔ xx4`) provide automatic regional failover.",
    },
    {
      kind: "resolution-flow",
      title: "How DNS Resolution Works (Lookup + Cache Bypass)",
      subtitle: "Press Play to trace all 6 steps and see how cached IPs skip the Root -> TLD -> Auth chain",
      steps: [
        { step: 1, actorIcon: "🔎", actorLabel: "example.com", actorSub: "User Request", actionTitle: "Browser Request", edgeToNextLabel: "Check local cache" },
        { step: 2, actorIcon: "📁", actorLabel: "Local Cache", actorSub: "Browser / OS hosts", actionTitle: "Local Cache Check", edgeToNextLabel: "Miss -> query resolver" },
        { step: 3, actorIcon: "🖥️", actorLabel: "Recursive Resolver", actorSub: "ISP / 8.8.8.8", actionTitle: "Resolver Queried", edgeToNextLabel: "Miss -> iterative chain" },
        { step: 4, actorIcon: "🌲", actorLabel: "Root → TLD → Auth", actorSub: ". → .com → Auth NS", actionTitle: "DNS Hierarchy Chain", edgeToNextLabel: "Auth NS answers" },
        { step: 5, actorIcon: "📦", actorLabel: "DNS Records", actorSub: "A, AAAA, CNAME + TTL", actionTitle: "IP Record Returned", edgeToNextLabel: "Store for TTL" },
        { step: 6, actorIcon: "💻", actorLabel: "Connection", actorSub: "TCP + TLS Handshake", actionTitle: "Connect to Server" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 6, label: "Cache Hit (<1ms)", tone: "success" },
        { fromStep: 3, toStep: 6, label: "Resolver Hit (Fast)", tone: "warn" },
      ],
      footerNote: "TTL controls how long Steps 2 & 3 cache the resolved IP before refreshing from Step 4.",
    },
  ],

  "hld-cache-5": [
    {
      kind: "topology",
      title: "CDN Edge POP Delivery: Edge Hit vs Origin Pull",
      subtitle: "Complete 3-node CDN flow from Tokyo User -> Tokyo Edge POP -> US-East Origin",
      viewBoxWidth: 780,
      viewBoxHeight: 290,
      nodes: [
        { id: "u", label: "User (Tokyo)", shape: "client", x: 110, y: 145, tone: "accent" },
        { id: "pop", label: "CDN POP", sub: "Tokyo Edge", shape: "cache", x: 390, y: 145, tone: "success" },
        { id: "s3", label: "Origin S3 / LB", sub: "US-East", shape: "server", x: 670, y: 145, tone: "warn" },
      ],
      edges: [
        { from: "u", to: "pop", label: "1. Edge Hit <15ms", tone: "success" },
        { from: "pop", to: "s3", label: "2. Miss Pull Origin", dashed: true, tone: "warn" },
      ],
      steps: [
        { title: "1. User Connects to Nearest CDN POP", desc: "Anycast routes Tokyo user directly to Tokyo Edge POP.", activeNodeIds: ["u", "pop"], activeEdgeIndices: [0] },
        { title: "2. Cold Miss Fetches Origin Once", desc: "On cache miss, Edge POP pulls from Origin S3/LB and caches for all nearby users.", activeNodeIds: ["pop", "s3"], activeEdgeIndices: [1] },
      ],
    },
  ],

  "hld-atomic-proxies": [
    {
      kind: "topology",
      title: "Forward Proxy (Client Side) vs Reverse Proxy (Server Side)",
      subtitle: "Press Play to follow a request from client firewall through the internet into origin servers",
      viewBoxWidth: 820,
      viewBoxHeight: 280,
      nodes: [
        { id: "emp", label: "Client", shape: "client", x: 90, y: 135, tone: "accent" },
        { id: "fp", label: "Forward Proxy", sub: "Hides Client", shape: "shield", x: 255, y: 135, tone: "warn" },
        { id: "net", label: "Internet", shape: "cloud", x: 420, y: 135, tone: "neutral" },
        { id: "rp", label: "Reverse Proxy", sub: "Nginx / Envoy", shape: "shield", x: 585, y: 135, tone: "success" },
        { id: "srv", label: "Origin Pool", shape: "server", x: 735, y: 135, tone: "success" },
      ],
      edges: [
        { from: "emp", to: "fp", label: "Filter", tone: "warn" },
        { from: "fp", to: "net", label: "Mask IP", tone: "neutral" },
        { from: "net", to: "rp", label: "TLS + WAF", tone: "success" },
        { from: "rp", to: "srv", label: "Balance", tone: "success" },
      ],
    },
  ],

  "hld-scale-2": [
    {
      kind: "dual-topology",
      title: "Layer 4 (TCP/UDP) vs Layer 7 (HTTP/gRPC) Load Balancing",
      subtitle: "Compare packet-level L4 speed against content-aware L7 routing",
      leftPanel: {
        label: "Layer 4 Load Balancer",
        badge: "IP + Port Only",
        tone: "accent",
        nodes: [
          { id: "c", label: "Client Socket", sub: "Encrypted TCP", shape: "client", x: 65, y: 112 },
          { id: "l4", label: "NLB (L4 NAT)", sub: "Reads IP:Port", shape: "shield", x: 185, y: 112 },
          { id: "s1", label: "Proxy Pod 1", sub: "Terminates TLS", shape: "server", x: 305, y: 50 },
          { id: "s2", label: "Proxy Pod 2", sub: "Terminates TLS", shape: "server", x: 305, y: 165 },
        ],
        edges: [
          { from: "c", to: "l4", label: "SYN 443", tone: "accent" },
          { from: "l4", to: "s1", label: "Wire Speed", tone: "success" },
          { from: "l4", to: "s2", label: "Hash Flow", dashed: true, tone: "accent" },
        ],
        caption: "Ideal for fronting WebSockets, DB proxies, or L7 Gateways.",
      },
      rightPanel: {
        label: "Layer 7 Load Balancer",
        badge: "HTTP Path Aware",
        tone: "success",
        nodes: [
          { id: "c", label: "HTTPS Client", sub: "GET /pay + JWT", shape: "client", x: 65, y: 112 },
          { id: "l7", label: "ALB / Envoy", sub: "Decrypts TLS", shape: "shield", x: 185, y: 112 },
          { id: "pay", label: "Pay Service", sub: "Routes /pay/*", shape: "server", x: 305, y: 50 },
          { id: "img", label: "Media Pod", sub: "Routes /cdn/*", shape: "server", x: 305, y: 165 },
        ],
        edges: [
          { from: "c", to: "l7", label: "TLS + Path", tone: "accent" },
          { from: "l7", to: "pay", label: "/pay -> Auth", tone: "success" },
          { from: "l7", to: "img", label: "/img -> Media", tone: "warn" },
        ],
        caption: "Standard microservice edge router (ALB, Envoy, Nginx).",
      },
    },
  ],

  "hld-scale-3": [
    {
      kind: "bit-ring",
      title: "Consistent Hashing Ring (Clockwise Key Assignment)",
      subtitle: "Press Play to watch each key hash onto the ring and walk clockwise to its owning shard",
      mode: "hash-ring",
      ringNodes: [
        { angleDeg: 25, label: "Node A (cache-1)", tone: "accent" },
        { angleDeg: 145, label: "Node B (cache-2)", tone: "success" },
        { angleDeg: 265, label: "Node C (cache-3)", tone: "warn" },
      ],
      ringKeys: [
        { angleDeg: 5, label: "key:user_19", target: "Node A (clockwise 25°)" },
        { angleDeg: 95, label: "key:sess_84", target: "Node B (clockwise 145°)" },
        { angleDeg: 210, label: "key:url_a9X", target: "Node C (clockwise 265°)" },
      ],
    },
  ],

  "hld-atomic-tls-termination": [
    {
      kind: "topology",
      title: "Edge TLS 1.3 Termination & Internal VPC / mTLS",
      subtitle: "Decrypt public HTTPS once at Load Balancer to offload CPU from backend pods",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "c", label: "Browser", sub: "HTTPS TLS 1.3", shape: "client", x: 115, y: 135, tone: "accent" },
        { id: "lb", label: "Edge LB", sub: "Terminates TLS", shape: "shield", x: 390, y: 135, tone: "success" },
        { id: "pod", label: "Backend Pod", sub: "VPC / mTLS", shape: "server", x: 665, y: 135, tone: "warn" },
      ],
      edges: [
        { from: "c", to: "lb", label: "TLS 1.3 (1-RTT)", tone: "accent" },
        { from: "lb", to: "pod", label: "Private VPC / mTLS", tone: "success" },
      ],
    },
  ],

  "hld-atomic-api-gateway": [
    {
      kind: "topology",
      title: "API Gateway Authentication & Microservice Routing",
      subtitle: "Press Play to trace gateway enforcement and routing across all 3 upstream services",
      viewBoxWidth: 800,
      viewBoxHeight: 350,
      nodes: [
        { id: "mob", label: "Mobile / Web", shape: "client", x: 100, y: 175, tone: "accent" },
        { id: "gw", label: "API Gateway", sub: "JWT + Rate Limit", shape: "shield", x: 350, y: 175, tone: "success" },
        { id: "ord", label: "Order Svc", sub: "/v1/orders", shape: "server", x: 650, y: 55, tone: "accent" },
        { id: "pay", label: "Payment Svc", sub: "/v1/pay", shape: "server", x: 650, y: 175, tone: "warn" },
        { id: "cat", label: "Catalog gRPC", sub: "/v1/items", shape: "server", x: 650, y: 290, tone: "neutral" },
      ],
      edges: [
        { from: "mob", to: "gw", label: "HTTPS + JWT", tone: "accent" },
        { from: "gw", to: "ord", label: "REST", tone: "accent" },
        { from: "gw", to: "pay", label: "mTLS", tone: "warn" },
        { from: "gw", to: "cat", label: "gRPC", tone: "success" },
      ],
    },
  ],

  "hld-atomic-service-discovery": [
    {
      kind: "sequence",
      title: "Dynamic Service Discovery & Sidecar Resolution",
      subtitle: "Resolving ephemeral pod IPs automatically as autoscaling adds or drains pods",
      actors: ["Payment Pod", "Registry", "Envoy Sidecar", "Order Pod"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Ready -> Register 10.0.4.12", note: "Ephemeral IP added to CoreDNS / Consul", tone: "success" },
        { step: 2, from: 3, to: 2, label: "Call payment-svc.local", note: "App uses logical DNS, never raw IPs", tone: "accent" },
        { step: 3, from: 2, to: 1, label: "Sync Healthy Endpoints", note: "Caches active pod list locally", tone: "accent" },
        { step: 4, from: 2, to: 0, label: "Forward via mTLS + Retries", note: "Transparent timeout & circuit breaker", tone: "success" },
      ],
    },
  ],

  "hld-atomic-http-versions": [
    {
      kind: "packet-lanes",
      title: "HTTP/1.1 vs HTTP/2 (TCP Multiplexing) vs HTTP/3 (QUIC over UDP)",
      subtitle: "Press Play to see why 1 dropped packet stalls all HTTP/2 streams on TCP, while QUIC isolates streams",
      leftEntity: "Server",
      rightEntity: "Browser",
      lanes: [
        {
          name: "HTTP/1.1 (Sequential)",
          sub: "Text over 1 TCP",
          tone: "warn",
          verdict: "Serial Blocking",
          packets: [
            { label: "HTML OK", state: "ok" },
            { label: "CSS Wait", state: "wait" },
            { label: "JS Wait", state: "wait" },
          ],
          explanation: "Only 1 request is served per TCP socket at a time; browsers open up to 6 sockets to work around queuing.",
        },
        {
          name: "HTTP/2 (1 TCP Conn)",
          sub: "Multiplexed Frames",
          tone: "danger",
          verdict: "TCP HoL Stall!",
          packets: [
            { label: "S1 Dropped!", state: "lost" },
            { label: "S2 Stalled", state: "stalled" },
            { label: "S3 Stalled", state: "stalled" },
          ],
          explanation: "Streams 1-3 share 1 kernel TCP sequence. When Packet S1 drops, the OS stalls Streams 2 and 3 waiting for retransmission.",
        },
        {
          name: "HTTP/3 (QUIC / UDP)",
          sub: "0-RTT + TLS 1.3",
          tone: "success",
          verdict: "Streams Isolated",
          packets: [
            { label: "S1 Retry", state: "lost" },
            { label: "S2 Fast OK", state: "ok" },
            { label: "S3 Fast OK", state: "ok" },
          ],
          explanation: "Each QUIC stream tracks delivery independently over UDP: dropping S1 never stalls Stream 2 or Stream 3 on lossy mobile links.",
        },
      ],
    },
  ],

  "hld-atomic-conn-pool": [
    {
      kind: "sequence",
      title: "TCP Connection Pool Reuse vs Short-Lived Handshakes",
      subtitle: "Skip repeated SYN/ACK + TLS round-trips and prevent TIME_WAIT port exhaustion",
      actors: ["App Thread", "HikariCP Pool", "Database / API"],
      messages: [
        { step: 1, from: 1, to: 2, label: "Boot: Warm 20 Persistent Sockets", note: "Pay TCP + TLS handshake ONCE at startup", tone: "accent" },
        { step: 2, from: 0, to: 1, label: "Borrow Idle Connection (~0.01ms)", note: "Zero handshake overhead per call", tone: "success" },
        { step: 3, from: 0, to: 2, label: "Execute SQL / HTTP Request", note: "Saves 30–100ms per query", tone: "success" },
        { step: 4, from: 0, to: 1, label: "Return Socket to Pool", note: "Prevents TIME_WAIT ephemeral port exhaustion", tone: "accent", dashed: true },
      ],
    },
  ],

  "hld-queue-3": [
    {
      kind: "dual-topology",
      title: "REST/JSON vs gRPC/Protobuf Communication",
      subtitle: "Public web ergonomics vs low-latency binary internal microservice RPC",
      leftPanel: {
        label: "REST / GraphQL over HTTP",
        badge: "Public Edge",
        tone: "accent",
        nodes: [
          { id: "web", label: "Web / Mobile", sub: "Browser Friendly", shape: "client", x: 65, y: 112 },
          { id: "cdn", label: "CDN / Gateway", sub: "GET Cacheable", shape: "cloud", x: 185, y: 112 },
          { id: "api", label: "Public API", sub: "Verbose JSON", shape: "server", x: 305, y: 112 },
        ],
        edges: [
          { from: "web", to: "cdn", label: "GET /orders", tone: "accent" },
          { from: "cdn", to: "api", label: "JSON Text", tone: "success" },
        ],
        caption: "Default choice at the public API Gateway.",
      },
      rightPanel: {
        label: "gRPC over HTTP/2",
        badge: "Internal Mesh",
        tone: "success",
        nodes: [
          { id: "ord", label: "Order Svc", sub: "Proto Stub", shape: "server", x: 65, y: 112 },
          { id: "h2", label: "HTTP/2 Pipe", sub: "Bi-Di Stream", shape: "shield", x: 185, y: 112 },
          { id: "pay", label: "Pay Engine", sub: "Binary Bytes", shape: "server", x: 305, y: 112 },
        ],
        edges: [
          { from: "ord", to: "h2", label: "0x0A Proto", tone: "success" },
          { from: "h2", to: "pay", label: "Strict Schema", tone: "success" },
        ],
        caption: "Default choice for high-throughput service-to-service RPC.",
      },
    },
  ],

  "hld-atomic-websockets-sse": [
    {
      kind: "sequence",
      title: "WebSockets (2-Way Duplex) vs SSE (1-Way Stream)",
      subtitle: "Compare bidirectional sockets against simple server-push HTTP/2 streaming",
      actors: ["Client App", "Edge Gateway", "Backend Engine"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Upgrade WSS (or GET /events SSE)", note: "Long-lived TCP connection established", tone: "accent" },
        { step: 2, from: 2, to: 0, label: "Push Real-Time Server Events", note: "Sub-50ms push with zero polling", tone: "success" },
        { step: 3, from: 0, to: 2, label: "WSS Only: Bidirectional Client Frames", note: "Pick SSE when client only listens (scores, LLM)", tone: "warn" },
      ],
    },
  ],

  // =========================================================================
  // 3. DATABASE DESIGN (13)
  // =========================================================================
  "hld-db-2": [
    {
      kind: "dual-topology",
      title: "SQL Relational (ACID) vs NoSQL Distributed Engines",
      subtitle: "Choose based on transaction invariants, query flexibility, and write topology",
      leftPanel: {
        label: "SQL (PostgreSQL / MySQL)",
        badge: "ACID + Joins",
        tone: "accent",
        nodes: [
          { id: "tx", label: "TX Manager", sub: "Begin / Commit", shape: "shield", x: 65, y: 112 },
          { id: "u", label: "Users Table", sub: "PK: id (B+)", shape: "db", x: 195, y: 50 },
          { id: "o", label: "Orders Table", sub: "FK: user_id", shape: "db", x: 195, y: 165 },
          { id: "jn", label: "ACID JOIN", sub: "Zero Drift", shape: "server", x: 305, y: 112 },
        ],
        edges: [
          { from: "tx", to: "u", label: "Lock Row", tone: "accent" },
          { from: "tx", to: "o", label: "Insert TX", tone: "success" },
          { from: "u", to: "jn", label: "Join FK", dashed: true, tone: "accent" },
          { from: "o", to: "jn", label: "Consistent", tone: "success" },
        ],
        caption: "Default for ledgers, bookings, orders, and relational workflows.",
      },
      rightPanel: {
        label: "NoSQL (Dynamo / Cass)",
        badge: "Horizontal Scale",
        tone: "success",
        nodes: [
          { id: "r", label: "Coordinator", sub: "hash(user_id)", shape: "shield", x: 65, y: 112 },
          { id: "n1", label: "Node 1 (A-M)", sub: "Denorm JSON", shape: "db", x: 245, y: 50 },
          { id: "n2", label: "Node 2 (N-Z)", sub: "Fast Append", shape: "db", x: 245, y: 165 },
        ],
        edges: [
          { from: "r", to: "n1", label: "O(1) Seek", tone: "success" },
          { from: "r", to: "n2", label: "100k WPS", tone: "success" },
        ],
        caption: "Best when access patterns are known upfront and write scale dominates.",
      },
    },
  ],

  "hld-atomic-indexing": [
    {
      kind: "resolution-flow",
      title: "Composite B+ Tree Index Seek vs Covering Index Bypass",
      subtitle: "Leftmost-prefix index jumps in O(log N); a Covering Index skips touching the table heap",
      steps: [
        { step: 1, actorIcon: "🔍", actorLabel: "SQL Query", actorSub: "user_id=42 & date>..", actionTitle: "Check Leftmost Index", edgeToNextLabel: "Prefix matched!" },
        { step: 2, actorIcon: "🌳", actorLabel: "B+ Tree Nodes", actorSub: "3–4 Page Hops", actionTitle: "Traverse Internal Pages", edgeToNextLabel: "Reach leaf pointers" },
        { step: 3, actorIcon: "📄", actorLabel: "Leaf Index Scan", actorSub: "Sorted PK / Cols", actionTitle: "Read Leaf Index Entry", edgeToNextLabel: "Need extra columns -> Heap" },
        { step: 4, actorIcon: "🗄️", actorLabel: "Table Heap Lookup", actorSub: "Random Page Read", actionTitle: "Fetch Full Row Data", edgeToNextLabel: "Assemble result" },
        { step: 5, actorIcon: "✅", actorLabel: "Query Result", actorSub: "<2ms Fast Return", actionTitle: "Return Matching Rows" },
      ],
      bypassPaths: [
        { fromStep: 3, toStep: 5, label: "Covering Index Bypass!", tone: "success" },
      ],
    },
  ],

  "hld-db-4": [
    {
      kind: "dual-topology",
      title: "B+ Tree (In-Place Page Update) vs LSM-Tree (Log + SSTables)",
      subtitle: "Why PostgreSQL excels at point reads while RocksDB/Cassandra ingest massive writes",
      leftPanel: {
        label: "B+ Tree (Postgres / InnoDB)",
        badge: "Read-Optimized",
        tone: "accent",
        nodes: [
          { id: "q", label: "SQL Lookup", sub: "O(log N) Seek", shape: "client", x: 65, y: 112 },
          { id: "idx", label: "B+ Internal", sub: "RAM Cached", shape: "cache", x: 185, y: 112 },
          { id: "leaf", label: "16KB Leaf", sub: "In-Place Write", shape: "db", x: 305, y: 50 },
          { id: "wal", label: "Sync WAL Log", sub: "Crash Safe", shape: "queue", x: 305, y: 165 },
        ],
        edges: [
          { from: "q", to: "idx", label: "3-4 Hops", tone: "accent" },
          { from: "idx", to: "leaf", label: "Random R/W", tone: "warn" },
          { from: "idx", to: "wal", label: "Durability", dashed: true, tone: "accent" },
        ],
        caption: "Predictable low-latency reads and SQL range scans.",
      },
      rightPanel: {
        label: "LSM-Tree (Cass / RocksDB)",
        badge: "Write-Optimized",
        tone: "success",
        nodes: [
          { id: "w", label: "Write + WAL", sub: "Zero Seek!", shape: "queue", x: 65, y: 112 },
          { id: "mem", label: "RAM MemTable", sub: "Sorted SkipList", shape: "cache", x: 185, y: 112 },
          { id: "sst", label: "SSTables L0..", sub: "Bloom + Merge", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "w", to: "mem", label: "Sequential", tone: "success" },
          { from: "mem", to: "sst", label: "Async Flush", tone: "success" },
        ],
        caption: "Built for massive time-series & write-heavy ingestion.",
      },
    },
  ],

  "dist-search-5": [
    {
      kind: "topology",
      title: "LSM-Tree Flush & Multi-Level Compaction",
      subtitle: "Sequential MemTable flushes create immutable SSTables merged in background compaction",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "mem", label: "MemTable", sub: "Sorted RAM", shape: "cache", x: 110, y: 135, tone: "accent" },
        { id: "l0", label: "Level 0 SSTs", sub: "Overlapping", shape: "server", x: 390, y: 135, tone: "warn" },
        { id: "l1", label: "Level 1..N", sub: "Disjoint Keys", shape: "db", x: 670, y: 135, tone: "success" },
      ],
      edges: [
        { from: "mem", to: "l0", label: "Sequential flush", tone: "accent" },
        { from: "l0", to: "l1", label: "Merge-Sort Compaction", tone: "success" },
      ],
    },
  ],

  "hld-atomic-denormalization": [
    {
      kind: "dual-topology",
      title: "Normalized Multi-JOIN vs Selective Denormalization",
      subtitle: "Precomputing summary/embedded fields removes slow distributed JOINs",
      leftPanel: {
        label: "3NF Normalized Schema",
        badge: "Zero Duplication",
        tone: "accent",
        nodes: [
          { id: "q", label: "Feed Query", sub: "GET /home", shape: "server", x: 65, y: 112 },
          { id: "p", label: "Posts", sub: "Shard 1", shape: "db", x: 195, y: 50 },
          { id: "u", label: "Users", sub: "Shard 2", shape: "db", x: 195, y: 165 },
          { id: "l", label: "Likes Count", sub: "Aggregate", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "q", to: "p", label: "1. Fetch", tone: "warn" },
          { from: "q", to: "u", label: "2. JOIN", tone: "warn" },
          { from: "p", to: "l", label: "3. GROUP BY", dashed: true, tone: "danger" },
        ],
        caption: "Clean writes, but multi-table JOINs bottleneck hot reads.",
      },
      rightPanel: {
        label: "Denormalized Read Model",
        badge: "O(1) Read",
        tone: "success",
        nodes: [
          { id: "q", label: "Feed Query", sub: "1 DB Hit", shape: "server", x: 65, y: 112 },
          { id: "card", label: "FeedCard View", sub: "{author,likes}", shape: "db", x: 185, y: 112 },
          { id: "k", label: "Kafka Sync", sub: "Async Update", shape: "queue", x: 305, y: 112 },
        ],
        edges: [
          { from: "q", to: "card", label: "< 2ms Seek", tone: "success" },
          { from: "k", to: "card", label: "Event Sync", dashed: true, tone: "accent" },
        ],
        caption: "Kafka async consumers keep duplicated read fields synced cleanly.",
      },
    },
  ],

  "hld-db-3": [
    {
      kind: "topology",
      title: "Primary-Replica Replication & Read-Your-Own-Writes Fix",
      subtitle: "Press Play to see all 4 components and how Primary-pinning defeats replica lag",
      viewBoxWidth: 790,
      viewBoxHeight: 330,
      nodes: [
        { id: "u", label: "Writer User", sub: "Edited profile", shape: "client", x: 105, y: 195, tone: "accent" },
        { id: "pri", label: "Primary DB", sub: "Writes + Self Read", shape: "db", x: 315, y: 195, tone: "success" },
        { id: "rep", label: "Read Replica", sub: "50-200ms WAL lag", shape: "db", x: 515, y: 82, tone: "warn" },
        { id: "other", label: "Other Readers", sub: "95% Reads", shape: "client", x: 710, y: 82, tone: "accent" },
      ],
      edges: [
        { from: "u", to: "pri", label: "1. Write + Read Own", tone: "success" },
        { from: "pri", to: "rep", label: "2. Async WAL", dashed: true, tone: "warn" },
        { from: "other", to: "rep", label: "3. Public Reads", tone: "accent" },
      ],
      steps: [
        { title: "1. Writer Commits to Primary", desc: "Writer reads are pinned to Primary briefly so user sees own edit right away.", activeNodeIds: ["u", "pri"], activeEdgeIndices: [0] },
        { title: "2. Async WAL Streams to Replica", desc: "Primary ships WAL updates asynchronously (50–200ms lag window).", activeNodeIds: ["pri", "rep"], activeEdgeIndices: [1] },
        { title: "3. Public Readers Scale on Replica", desc: "All other followers read eventually-consistent Replicas safely.", activeNodeIds: ["other", "rep"], activeEdgeIndices: [2] },
      ],
    },
  ],

  "hld-atomic-partitioning-sharding": [
    {
      kind: "dual-topology",
      title: "Single-Server Partitioning vs Multi-Server Sharding",
      subtitle: "Keep partitions on 1 machine until CPU/disk ceiling forces multi-node sharding",
      leftPanel: {
        label: "Table Partitioning (1 Server)",
        badge: "Logical Split",
        tone: "accent",
        nodes: [
          { id: "db", label: "PostgreSQL #1", sub: "Single Machine", shape: "server", x: 65, y: 112 },
          { id: "p1", label: "orders_2026", sub: "Hot Partition", shape: "db", x: 245, y: 50 },
          { id: "p2", label: "orders_2025", sub: "Cold Archive", shape: "db", x: 245, y: 165 },
        ],
        edges: [
          { from: "db", to: "p1", label: "Prune Scan", tone: "success" },
          { from: "db", to: "p2", label: "Local B+", dashed: true, tone: "accent" },
        ],
        caption: "Fast local SQL transactions with zero network hops.",
      },
      rightPanel: {
        label: "Horizontal Sharding (N Servers)",
        badge: "Distributed Split",
        tone: "warn",
        nodes: [
          { id: "rt", label: "Shard Router", sub: "hash(tenant)", shape: "shield", x: 65, y: 112 },
          { id: "s1", label: "DB Server 1", sub: "Shard A-H", shape: "db", x: 245, y: 50 },
          { id: "s2", label: "DB Server 2", sub: "Shard I-Z", shape: "db", x: 245, y: 165 },
        ],
        edges: [
          { from: "rt", to: "s1", label: "Node 1 I/O", tone: "success" },
          { from: "rt", to: "s2", label: "Node 2 I/O", tone: "warn" },
        ],
        caption: "Unlocks horizontal write capacity across multiple servers.",
      },
    },
  ],

  "hld-db-1": [
    {
      kind: "topology",
      title: "Shard Key Routing (Hash Sharding by tenant_id)",
      subtitle: "Good shard keys distribute writes evenly and keep queries on a single DB node",
      viewBoxWidth: 790,
      viewBoxHeight: 350,
      nodes: [
        { id: "r", label: "Shard Router", sub: "hash(tenant_id)%3", shape: "shield", x: 120, y: 175, tone: "accent" },
        { id: "s0", label: "Shard 0", sub: "Tenants A-H", shape: "db", x: 640, y: 55, tone: "success" },
        { id: "s1", label: "Shard 1", sub: "Tenants I-P", shape: "db", x: 640, y: 175, tone: "accent" },
        { id: "s2", label: "Shard 2", sub: "Tenants Q-Z", shape: "db", x: 640, y: 290, tone: "neutral" },
      ],
      edges: [
        { from: "r", to: "s0", label: "Bucket 0", tone: "success" },
        { from: "r", to: "s1", label: "Bucket 1", tone: "accent" },
        { from: "r", to: "s2", label: "Bucket 2", dashed: true, tone: "neutral" },
      ],
    },
  ],

  "hld-db-5": [
    {
      kind: "dual-topology",
      title: "ACID Transactions vs BASE Eventual Consistency",
      subtitle: "All-or-nothing financial locking vs high-scale asynchronous convergence",
      leftPanel: {
        label: "ACID (Strong)",
        badge: "Atomicity + Isolation",
        tone: "accent",
        nodes: [
          { id: "tx", label: "BEGIN TX", sub: "Row Lock", shape: "shield", x: 65, y: 112 },
          { id: "deb", label: "DebitAcct A", sub: "Update Atomic", shape: "db", x: 195, y: 50 },
          { id: "crd", label: "CreditAcct B", sub: "Update Atomic", shape: "db", x: 195, y: 165 },
          { id: "ok", label: "COMMIT Sync", sub: "Zero Drift", shape: "server", x: 305, y: 112 },
        ],
        edges: [
          { from: "tx", to: "deb", label: "1. Lock", tone: "accent" },
          { from: "tx", to: "crd", label: "2. Update", tone: "accent" },
          { from: "deb", to: "ok", label: "Atomic", tone: "success" },
          { from: "crd", to: "ok", label: "Rollback Err", tone: "warn" },
        ],
        caption: "Zero money loss or double-booking; lower horizontal write speed.",
      },
      rightPanel: {
        label: "BASE (Eventually Consistent)",
        badge: "Always Available",
        tone: "success",
        nodes: [
          { id: "app", label: "Edge Writer", sub: "Fast Write", shape: "server", x: 65, y: 112 },
          { id: "r1", label: "Local Replica", sub: "< 5ms ACK", shape: "db", x: 185, y: 50 },
          { id: "r2", label: "Remote Node", sub: "Gossip Sync", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "app", to: "r1", label: "200 OK Fast", tone: "success" },
          { from: "r1", to: "r2", label: "Async Merge", dashed: true, tone: "warn" },
        ],
        caption: "Ideal for view counters, shopping carts, and timelines.",
      },
    },
  ],

  "hld-db-6": [
    {
      kind: "topology",
      title: "Polyglot Persistence (Right Store per Workload)",
      subtitle: "Staggered across 4 specialized stores — press Play to inspect each storage role",
      viewBoxWidth: 800,
      viewBoxHeight: 380,
      nodes: [
        { id: "app", label: "Platform API", shape: "server", x: 110, y: 190, tone: "accent" },
        { id: "pg", label: "PostgreSQL", sub: "ACID Orders", shape: "db", x: 425, y: 48, tone: "accent" },
        { id: "red", label: "Redis", sub: "Locks/Sessions", shape: "cache", x: 425, y: 325, tone: "warn" },
        { id: "es", label: "Elasticsearch", sub: "Text Search", shape: "server", x: 680, y: 145, tone: "success" },
        { id: "s3", label: "Object S3", sub: "Videos & PDFs", shape: "cloud", x: 680, y: 265, tone: "neutral" },
      ],
      edges: [
        { from: "app", to: "pg", label: "ACID TX", tone: "accent" },
        { from: "app", to: "red", label: "<1ms KV", tone: "warn" },
        { from: "app", to: "es", label: "Full-Text", tone: "success" },
        { from: "app", to: "s3", label: "Blob URL", tone: "neutral" },
      ],
    },
  ],

  "hld-db-7": [
    {
      kind: "topology",
      title: "Bounded Connection Pooling (HikariCP)",
      subtitle: "Multiplexing 500 web threads onto ~20 active DB sockets avoids CPU context thrashing",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "t", label: "500 Web Threads", shape: "client", x: 115, y: 135, tone: "accent" },
        { id: "pool", label: "HikariCP", sub: "(Cores×2)+Spindles", shape: "queue", x: 390, y: 135, tone: "success" },
        { id: "db", label: "PostgreSQL", sub: "20 Warm Conns", shape: "db", x: 665, y: 135, tone: "warn" },
      ],
      edges: [
        { from: "t", to: "pool", label: "Queue (250ms timeout)", tone: "accent" },
        { from: "pool", to: "db", label: "Reused persistent TCP", tone: "success" },
      ],
    },
  ],

  "dist-search-7": [
    {
      kind: "topology",
      title: "Serverless DB Connection Multiplexing (PgBouncer / RDS Proxy)",
      subtitle: "Shields PostgreSQL when 2,000 Lambda invocations burst simultaneously",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "l", label: "2,000 Lambdas", shape: "client", x: 115, y: 135, tone: "warn" },
        { id: "px", label: "RDS Proxy", sub: "TX Pool", shape: "shield", x: 390, y: 135, tone: "success" },
        { id: "db", label: "Aurora Postgres", sub: "50 Conns", shape: "db", x: 665, y: 135, tone: "accent" },
      ],
      edges: [
        { from: "l", to: "px", label: "2,000 short sockets", tone: "warn" },
        { from: "px", to: "db", label: "50 multiplexed TX conns", tone: "success" },
      ],
    },
  ],

  "dist-search-3": [
    {
      kind: "sequence",
      title: "Write-Ahead Logging (WAL) & ARIES Crash Recovery",
      subtitle: "Sequential WAL append hits disk BEFORE dirty memory pages flush asynchronously",
      actors: ["Client TX", "WAL Log (Disk)", "RAM Buffer Pool", "Data Pages"],
      messages: [
        { step: 1, from: 0, to: 1, label: "Append Undo/Redo Sequentially", note: "fsync() makes commit durable", tone: "success" },
        { step: 2, from: 0, to: 2, label: "Modify Dirty Page in RAM", note: "Fast ACK returned to caller", tone: "accent" },
        { step: 3, from: 2, to: 3, label: "Async Checkpoint Flush", note: "On crash, Redo committed + Undo uncommitted", tone: "warn" },
      ],
    },
  ],

  // =========================================================================
  // 4. CACHING (10)
  // =========================================================================
  "hld-atomic-cache-aside": [
    {
      kind: "resolution-flow",
      title: "Cache-Aside (Lazy Loading) with Cache Hit Bypass",
      subtitle: "Application checks Redis first; only Cache Miss queries the origin Database",
      steps: [
        { step: 1, actorIcon: "📱", actorLabel: "App Server", actorSub: "getProduct(id)", actionTitle: "Receive Read Request", edgeToNextLabel: "Lookup redis.get(key)" },
        { step: 2, actorIcon: "⚡", actorLabel: "Redis Cache", actorSub: "Distributed RAM", actionTitle: "Check Cache Entry", edgeToNextLabel: "Cache Miss -> Query DB" },
        { step: 3, actorIcon: "🗄️", actorLabel: "Database", actorSub: "PostgreSQL / MySQL", actionTitle: "Fetch Record from DB", edgeToNextLabel: "Populate Redis with TTL" },
        { step: 4, actorIcon: "✅", actorLabel: "Client Response", actorSub: "Fresh Payload", actionTitle: "Return Data" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 4, label: "Cache Hit (<1ms)", tone: "success" },
      ],
      footerNote: "On writes: update DB first, then DEL cache key to prevent stale overwrites.",
    },
  ],

  "hld-atomic-read-through": [
    {
      kind: "topology",
      title: "Read-Through Cache Sits Inline in Front of DB",
      subtitle: "App only talks to Cache; Cache transparently loads DB misses",
      viewBoxWidth: 780,
      viewBoxHeight: 280,
      nodes: [
        { id: "app", label: "App Server", shape: "server", x: 115, y: 135, tone: "accent" },
        { id: "c", label: "Read-Through", sub: "Inline Loader", shape: "cache", x: 390, y: 135, tone: "success" },
        { id: "db", label: "Database", shape: "db", x: 665, y: 135, tone: "neutral" },
      ],
      edges: [
        { from: "app", to: "c", label: "1. Calls Cache Only", tone: "accent" },
        { from: "c", to: "db", label: "2. Cache Loads Miss", dashed: true, tone: "warn" },
      ],
    },
  ],

  "hld-atomic-write-through": [
    {
      kind: "sequence",
      title: "Write-Through Synchronous Commit",
      subtitle: "Cache updates RAM and DB synchronously together -> zero stale reads",
      actors: ["Application", "Write-Through Cache", "Database"],
      messages: [
        { step: 1, from: 0, to: 1, label: "SET key = val", note: "Writes through inline cache tier", tone: "accent" },
        { step: 2, from: 1, to: 2, label: "Synchronous DB Write", note: "Blocks until DB fsync commits", tone: "warn" },
        { step: 3, from: 1, to: 0, label: "Return 200 OK", note: "Both Cache & DB stay 100% synced", tone: "success", dashed: true },
      ],
    },
  ],

  "hld-atomic-write-back": [
    {
      kind: "sequence",
      title: "Write-Back (Write-Behind) Async Batch Flush",
      subtitle: "Blazing <1ms writes via RAM coalescing — un-flushed RAM risks loss on crash",
      actors: ["App Writers", "Cache RAM", "Async Flusher", "Database"],
      messages: [
        { step: 1, from: 0, to: 1, label: "10k Writes/sec -> Cache RAM", note: "Immediate <1ms ACK to caller", tone: "success" },
        { step: 2, from: 2, to: 1, label: "Drain Dirty Keys Every 5s", note: "Coalesces 10k updates -> 1 write", tone: "accent" },
        { step: 3, from: 2, to: 3, label: "Bulk Batch Flush to DB", note: "Crash before flush drops un-saved RAM!", tone: "warn" },
      ],
    },
  ],

  "hld-atomic-write-around": [
    {
      kind: "topology",
      title: "Write-Around + Cache-Aside (Zero Cache Pollution)",
      subtitle: "Cold bulk writes bypass Redis so hot keys stay untouched",
      viewBoxWidth: 780,
      viewBoxHeight: 330,
      nodes: [
        { id: "app", label: "App / Importer", shape: "server", x: 120, y: 165, tone: "accent" },
        { id: "red", label: "Redis Cache", sub: "Protected Hot Keys", shape: "cache", x: 560, y: 70, tone: "success" },
        { id: "db", label: "Database", sub: "Writes Bypass Cache", shape: "db", x: 560, y: 245, tone: "warn" },
      ],
      edges: [
        { from: "app", to: "db", label: "Write directly to DB", tone: "warn" },
        { from: "app", to: "red", label: "Hot Reads", tone: "success" },
        { from: "red", to: "db", label: "Load on miss", dashed: true, tone: "neutral" },
      ],
    },
  ],

  "hld-cache-2": [
    {
      kind: "packet-lanes",
      title: "Cache Eviction: LRU (Recency) vs W-TinyLFU / LFU (Frequency)",
      subtitle: "Press Play to see how bulk scans pollute LRU while W-TinyLFU protects hot items",
      leftEntity: "Evict Tail",
      rightEntity: "Hot Head",
      lanes: [
        {
          name: "LRU (HashMap + DLL)",
          sub: "O(1) Recency Only",
          tone: "warn",
          verdict: "Hot Key Evicted!",
          packets: [
            { label: "Hot Key Out!", state: "lost" },
            { label: "Scan Row #19", state: "ok" },
            { label: "Scan Row #20", state: "ok" },
          ],
          explanation: "Any cold 1-time scan item moves to the Head, pushing frequently needed hot keys off the eviction Tail.",
        },
        {
          name: "W-TinyLFU / LFU",
          sub: "Frequency Sketch",
          tone: "success",
          verdict: "Keeps Viral Keys!",
          packets: [
            { label: "1-Hit Filtered", state: "wait" },
            { label: "Auth Token", state: "ok" },
            { label: "Home Feed", state: "ok" },
          ],
          explanation: "Count-Min frequency sketch shields high-frequency items so cold batch scans never evict viral hot keys.",
        },
      ],
    },
  ],

  "hld-cache-6": [
    {
      kind: "sequence",
      title: "Cache Invalidation & Stale Race Mitigation",
      subtitle: "Write DB first -> DELETE cache key + add TTL Jitter to prevent synchronized storms",
      actors: ["Writer Pod", "Primary DB", "Redis Cluster"],
      messages: [
        { step: 1, from: 0, to: 1, label: "UPDATE record IN DB", note: "Commit durable state first", tone: "success" },
        { step: 2, from: 0, to: 2, label: "DEL cache_key (Not SET)", note: "Avoids concurrent stale writer overwrites", tone: "warn" },
        { step: 3, from: 2, to: 0, label: "Reload Fresh Value + Jitter", note: "TTL = 300s + rand(0..60s)", tone: "accent", dashed: true },
      ],
    },
  ],

  "hld-cache-3": [
    {
      kind: "resolution-flow",
      title: "Defending Penetration, Stampede & Avalanche",
      subtitle: "Bloom Filters stop bogus IDs; Singleflight Mutex coalesces hot-key rebuilds",
      steps: [
        { step: 1, actorIcon: "🌐", actorLabel: "Incoming Key", actorSub: "High QPS / Bots", actionTitle: "Inspect Request at App Tier", edgeToNextLabel: "Check Bloom Filter" },
        { step: 2, actorIcon: "🛡️", actorLabel: "Bloom Filter", actorSub: "Stops Penetration", actionTitle: "Key Might Exist?", edgeToNextLabel: "Bit=1 -> Check Redis" },
        { step: 3, actorIcon: "🔒", actorLabel: "Singleflight Lock", actorSub: "Stops Stampede", actionTitle: "Miss: 1 Thread Rebuilds", edgeToNextLabel: "Query DB once" },
        { step: 4, actorIcon: "🎲", actorLabel: "TTL + Jitter", actorSub: "Stops Avalanche", actionTitle: "Write Redis (Jittered)" },
      ],
      bypassPaths: [
        { fromStep: 2, toStep: 4, label: "Bit=0 -> Reject Bot", tone: "warn" },
        { fromStep: 3, toStep: 4, label: "Share 1 DB Rebuild", tone: "success" },
      ],
    },
  ],

  "hld-atomic-hot-keys": [
    {
      kind: "topology",
      title: "Solving Hot Keys: Local L1 Cache + Salted Shards",
      subtitle: "Consistent hashing won't save 1 shard from 200k RPS on 1 viral celebrity key",
      viewBoxWidth: 790,
      viewBoxHeight: 350,
      nodes: [
        { id: "pod", label: "App Pod + L1", sub: "Caffeine 5s TTL", shape: "server", x: 130, y: 175, tone: "success" },
        { id: "r1", label: "Redis hot#0", sub: "Shard 0", shape: "cache", x: 600, y: 55, tone: "accent" },
        { id: "r2", label: "Redis hot#1", sub: "Shard 1", shape: "cache", x: 600, y: 175, tone: "accent" },
        { id: "r3", label: "Redis hot#2", sub: "Shard 2", shape: "cache", x: 600, y: 290, tone: "accent" },
      ],
      edges: [
        { from: "pod", to: "r1", label: "Salt #0", tone: "accent" },
        { from: "pod", to: "r2", label: "Salt #1", tone: "accent" },
        { from: "pod", to: "r3", label: "Salt #2", tone: "accent" },
      ],
      callout: "L1 absorbs 99% of bursts locally; salted keys spread remaining misses evenly across Redis shards.",
    },
  ],

  "hld-cache-4": [
    {
      kind: "dual-topology",
      title: "Redis vs Memcached Architecture",
      subtitle: "Rich atomic data structures + HA replication vs lightweight multi-threaded KV",
      leftPanel: {
        label: "Redis Cluster",
        badge: "Feature-Rich",
        tone: "danger",
        nodes: [
          { id: "app", label: "App Server", sub: "Lua / ZSET", shape: "server", x: 65, y: 112 },
          { id: "pri", label: "Redis Primary", sub: "16k Hash Slots", shape: "cache", x: 185, y: 112 },
          { id: "rep", label: "Replica + AOF", sub: "Auto Failover", shape: "db", x: 305, y: 112 },
        ],
        edges: [
          { from: "app", to: "pri", label: "Atomic Ops", tone: "accent" },
          { from: "pri", to: "rep", label: "Snapshot/HA", dashed: true, tone: "success" },
        ],
        caption: "Standard for rate limiters, locks, feeds, sessions & leaderboards.",
      },
      rightPanel: {
        label: "Memcached",
        badge: "Simple Multi-Core",
        tone: "accent",
        nodes: [
          { id: "app", label: "Hash Client", sub: "Ketama Ring", shape: "server", x: 65, y: 112 },
          { id: "slab", label: "Slab Allocator", sub: "Multi-Threaded", shape: "cache", x: 185, y: 112 },
          { id: "ram", label: "Volatile KV", sub: "Zero Persist", shape: "cache", x: 305, y: 112 },
        ],
        edges: [
          { from: "app", to: "slab", label: "GET / SET", tone: "accent" },
          { from: "slab", to: "ram", label: "Minimal RAM", tone: "success" },
        ],
        caption: "Lean volatile cache when only simple GET/SET is needed.",
      },
    },
  ],
};
