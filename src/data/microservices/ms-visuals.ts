import { SDVisualDiagram } from "@/types";

export const microservicesVisualDiagrams: Record<string, SDVisualDiagram[]> = {
  "ms-phase1-soa-vs-ms": [
    {
      kind: "dual-topology",
      title: "Monolith vs Microservices Architecture",
      subtitle: "Single deployable process & shared DB vs independent bounded-context services",
      leftPanel: {
        label: "Monolith / Modular Monolith",
        badge: "In-Process Calls",
        tone: "accent",
        nodes: [
          { id: "c1", label: "Clients", sub: "Web / Mobile", shape: "client", x: 65, y: 115 },
          { id: "app1", label: "Single App JAR", sub: "Orders + Pay + Auth", shape: "server", x: 185, y: 115 },
          { id: "db1", label: "Shared ACID DB", sub: "Local Joins", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "c1", to: "app1", label: "HTTPS", tone: "accent" },
          { from: "app1", to: "db1", label: "Single Tx", tone: "success" },
        ],
        caption: "Best default for small/medium teams: zero network latency and simple ACID transactions.",
      },
      rightPanel: {
        label: "Microservices",
        badge: "Database per Service",
        tone: "success",
        nodes: [
          { id: "gw", label: "API Gateway", sub: "Auth + Routing", shape: "shield", x: 65, y: 115 },
          { id: "ord", label: "Order Service", sub: "Own Orders DB", shape: "server", x: 185, y: 70 },
          { id: "pay", label: "Payment Svc", sub: "Own Payments DB", shape: "server", x: 185, y: 160 },
          { id: "kfk", label: "Kafka Broker", sub: "Async Events", shape: "queue", x: 305, y: 115 },
        ],
        edges: [
          { from: "gw", to: "ord", label: "REST", tone: "accent" },
          { from: "ord", to: "kfk", label: "OrderCreated", tone: "success" },
          { from: "kfk", to: "pay", label: "Consume", tone: "success" },
        ],
        caption: "Enables independent scaling & deploys, at the cost of distributed consistency.",
      },
    },
  ],

  "ms-arch-4": [
    {
      kind: "resolution-flow",
      title: "Strangler Fig Pattern — Zero-Downtime Monolith Migration",
      subtitle: "Incrementally routing traffic from legacy endpoints to new microservices behind a proxy",
      steps: [
        {
          step: 1,
          actorLabel: "Edge Proxy / Gateway",
          actorSub: "Routing Layer",
          actorIcon: "🚪",
          actionTitle: "Intercepts 100% of traffic in front of the legacy Monolith",
          edgeToNextLabel: "Route by Path",
        },
        {
          step: 2,
          actorLabel: "Extract 1 Context",
          actorSub: "e.g. Payments",
          actorIcon: "🧩",
          actionTitle: "Build new Payment Service + shadow/CDC data sync from legacy DB",
          edgeToNextLabel: "Canary 5% -> 100%",
        },
        {
          step: 3,
          actorLabel: "Flip Gateway Route",
          actorSub: "Instant Rollback",
          actorIcon: "🔀",
          actionTitle: "Shift `/api/payments/*` to new microservice; rollback in 1s if errors spike",
          edgeToNextLabel: "Retire Legacy",
        },
        {
          step: 4,
          actorLabel: "Decommission",
          actorSub: "Legacy Shrinks",
          actorIcon: "🏁",
          actionTitle: "Delete dead payment code/tables from Monolith and repeat per domain",
        },
      ],
      footerNote: "Never attempt a Big-Bang rewrite; Strangler Fig delivers production value every sprint.",
    },
  ],

  "ms-com-1": [
    {
      kind: "dual-topology",
      title: "Synchronous (REST / gRPC) vs Asynchronous (Kafka) Communication",
      subtitle: "Choosing between immediate request-response coupling and resilient event-driven decoupling",
      leftPanel: {
        label: "Sync (REST / gRPC)",
        badge: "Tightly Coupled",
        tone: "warn",
        nodes: [
          { id: "a1", label: "Order Service", sub: "Blocks Waiting", shape: "server", x: 65, y: 115 },
          { id: "b1", label: "Inventory Svc", sub: "Must be UP", shape: "server", x: 185, y: 115 },
          { id: "c1", label: "Pricing Svc", sub: "Latency Adds Up", shape: "server", x: 305, y: 115 },
        ],
        edges: [
          { from: "a1", to: "b1", label: "gRPC", tone: "warn" },
          { from: "b1", to: "c1", label: "HTTP", tone: "danger" },
        ],
        caption: "Use when caller needs an immediate answer (e.g., auth check, stock reserve).",
      },
      rightPanel: {
        label: "Async (Kafka Events)",
        badge: "Decoupled + Buffered",
        tone: "success",
        nodes: [
          { id: "a2", label: "Order Service", sub: "Returns 202 Fast", shape: "server", x: 65, y: 115 },
          { id: "k2", label: "Kafka Topic", sub: "Durable Buffer", shape: "queue", x: 185, y: 115 },
          { id: "b2", label: "Email / Analytics", sub: "Independent Consumers", shape: "server", x: 305, y: 115 },
        ],
        edges: [
          { from: "a2", to: "k2", label: "Publish Event", tone: "success" },
          { from: "k2", to: "b2", label: "Consume Async", tone: "success" },
        ],
        caption: "Survives downstream outages and traffic spikes without failing checkout.",
      },
    },
  ],

  "ms-arch-3": [
    {
      kind: "sequence",
      title: "API Gateway & BFF Request Routing Flow",
      subtitle: "Centralizing TLS, JWT validation, rate limiting, and BFF aggregation at the edge",
      actors: ["Mobile Client", "API Gateway", "Auth / Redis", "Downstream Services"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "GET /mobile/checkout (Bearer JWT)",
          note: "Single entry point; hides internal pod IPs",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "Verify JWT + Redis Token Bucket Rate Limit",
          note: "Blocks abusive traffic before it hits microservices",
          tone: "accent",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "Parallel fan-out (Cart + User + Promo) + X-Trace-Id",
          note: "BFF tailors compact JSON payload for Mobile",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "Aggregated 200 OK JSON",
          note: "1 mobile round-trip instead of 4 chatty calls",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "ms-arch-5": [
    {
      kind: "dual-topology",
      title: "Client-Side Discovery (Eureka) vs Server-Side Discovery (Kubernetes DNS)",
      subtitle: "Where load balancing and instance resolution happen in Spring Cloud vs Kubernetes",
      leftPanel: {
        label: "Client-Side (Eureka)",
        badge: "App Picks Pod",
        tone: "accent",
        nodes: [
          { id: "reg", label: "Eureka Registry", sub: "Heartbeats (30s)", shape: "db", x: 185, y: 55 },
          { id: "ord", label: "Order Service", sub: "Spring LoadBalancer", shape: "server", x: 65, y: 155 },
          { id: "pay", label: "Payment Pods", sub: "Direct IP Call", shape: "server", x: 305, y: 155 },
        ],
        edges: [
          { from: "ord", to: "reg", label: "Fetch cache", dashed: true, tone: "accent" },
          { from: "ord", to: "pay", label: "Direct HTTP", tone: "success" },
        ],
        caption: "Zero extra LB hop, but every language SDK needs a discovery client.",
      },
      rightPanel: {
        label: "Server-Side (K8s Service)",
        badge: "Platform Managed",
        tone: "success",
        nodes: [
          { id: "ord2", label: "Order Service", sub: "Calls http://payment-svc", shape: "server", x: 65, y: 115 },
          { id: "k8s", label: "kube-proxy / LB", sub: "CoreDNS + Endpoints", shape: "shield", x: 185, y: 115 },
          { id: "pay2", label: "Payment Pods", sub: "Ready Endpoints", shape: "server", x: 305, y: 115 },
        ],
        edges: [
          { from: "ord2", to: "k8s", label: "DNS VIP", tone: "accent" },
          { from: "k8s", to: "pay2", label: "Routes to Pod", tone: "success" },
        ],
        caption: "Language-agnostic; note HTTP/2 & gRPC still need L7 Envoy/client LB to spread across pods.",
      },
    },
  ],

  "ms-arch-2": [
    {
      kind: "resolution-flow",
      title: "Resilience4j Circuit Breaker State Machine",
      subtitle: "Preventing cascading thread-pool exhaustion when a downstream service degrades",
      steps: [
        {
          step: 1,
          actorLabel: "CLOSED",
          actorSub: "Normal Traffic",
          actorIcon: "🟢",
          actionTitle: "Requests pass through; sliding window tracks failure/slow-call rate",
          edgeToNextLabel: "Failure >= 50%",
        },
        {
          step: 2,
          actorLabel: "OPEN",
          actorSub: "Fail-Fast",
          actorIcon: "🔴",
          actionTitle: "Blocks downstream calls immediately (0ms fallback) for waitDurationInOpenState",
          edgeToNextLabel: "Wait Timer Expires",
        },
        {
          step: 3,
          actorLabel: "HALF_OPEN",
          actorSub: "Probe Calls",
          actorIcon: "🟡",
          actionTitle: "Allows N test calls (e.g., 5) to check if downstream recovered",
          edgeToNextLabel: "Probes Succeed",
        },
        {
          step: 4,
          actorLabel: "CLOSED (Recovered)",
          actorSub: "Or Back to OPEN",
          actorIcon: "✅",
          actionTitle: "Resumes full traffic on success, or trips back to OPEN if probes fail",
        },
      ],
      footerNote: "Pair CircuitBreaker with TimeLimiter + Bulkhead so slow dependencies cannot exhaust caller threads.",
    },
  ],

  "ms-data-2": [
    {
      kind: "sequence",
      title: "Saga Pattern (Choreography + Compensating Rollback)",
      subtitle: "Maintaining eventual consistency across isolated databases without blocking 2PC locks",
      actors: ["Order Service", "Kafka", "Payment Service", "Inventory Service"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "OrderCreated (status=PENDING)",
          note: "Local ACID commit + Outbox publish",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "PaymentCharged",
          note: "Payment Service debits customer",
          tone: "success",
        },
        {
          step: 3,
          from: 1,
          to: 3,
          label: "StockInsufficient (Failure!)",
          note: "Inventory cannot reserve item",
          tone: "danger",
        },
        {
          step: 4,
          from: 3,
          to: 2,
          label: "Compensating Events: RefundPayment + CancelOrder",
          note: "Semantic undo restores consistency without 2PC locks",
          tone: "warn",
          dashed: true,
        },
      ],
    },
  ],

  "ms-data-3": [
    {
      kind: "resolution-flow",
      title: "Transactional Outbox + Debezium CDC Pipeline",
      subtitle: "Eliminating the dual-write bug between PostgreSQL and Apache Kafka",
      steps: [
        {
          step: 1,
          actorLabel: "Local ACID Tx",
          actorSub: "Single DB Commit",
          actorIcon: "🗄️",
          actionTitle: "INSERT INTO orders + INSERT INTO outbox_events in ONE database transaction",
          edgeToNextLabel: "WAL / Binlog",
        },
        {
          step: 2,
          actorLabel: "Debezium CDC",
          actorSub: "Log Miner",
          actorIcon: "📡",
          actionTitle: "Tails PostgreSQL WAL asynchronously with zero polling load",
          edgeToNextLabel: "Publish Event",
        },
        {
          step: 3,
          actorLabel: "Kafka Topic",
          actorSub: "At-Least-Once",
          actorIcon: "⚡",
          actionTitle: "Delivers event reliably to downstream consumers",
          edgeToNextLabel: "Consumer Dedup",
        },
        {
          step: 4,
          actorLabel: "Idempotent Consumer",
          actorSub: "processed_events",
          actorIcon: "🛡️",
          actionTitle: "Deduplicates by event_id so retries never double-process",
        },
      ],
      footerNote: "Never commit to DB and call kafkaTemplate.send() without Outbox—crash between them causes silent data drift.",
    },
  ],

  "ms-res-2": [
    {
      kind: "sequence",
      title: "Idempotent Payment Processing with `Idempotency-Key`",
      subtitle: "Preventing duplicate charges when mobile clients or gateways retry on timeout",
      actors: ["Client", "Payment API", "Redis / Idempotency Table", "Stripe / Bank"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "POST /payments (Idempotency-Key: uuid-99)",
          note: "Attempt #1",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "SETNX idemp:uuid-99 = IN_PROGRESS",
          note: "Acquired! Charges bank and stores 200 OK response",
          tone: "success",
        },
        {
          step: 3,
          from: 0,
          to: 1,
          label: "Retry POST /payments (Idempotency-Key: uuid-99)",
          note: "Network dropped response; client retries safely",
          tone: "warn",
        },
        {
          step: 4,
          from: 1,
          to: 0,
          label: "Returns cached 200 OK (skips Stripe/Bank!)",
          note: "Zero double-charge!",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "ms-ops-2": [
    {
      kind: "sequence",
      title: "Kubernetes Graceful Shutdown (`preStop` + `SIGTERM`) & Parallel Endpoint Removal",
      subtitle: "Why `preStop sleep 5s` prevents `HTTP 502` during the race between `kube-proxy` and `SIGTERM`",
      actors: ["Kube-APIServer", "EndpointSlice / LB", "Kubelet (Node)", "Spring Boot (PID 1)"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "Mark Pod Terminating -> Remove IP from Endpoints",
          note: "Parallel Timeline A: kube-proxy / ALB updates iptables (takes 1-5s)",
          tone: "warn",
        },
        {
          step: 2,
          from: 0,
          to: 2,
          label: "Parallel Timeline B: Execute preStop (sleep 5s)",
          note: "Keeps app alive while LB finishes draining old routing tables",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "Send SIGTERM -> server.shutdown: graceful",
          note: "Rejects new sockets; finishes active HTTP/Kafka work (<= 30s) & closes HikariCP",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "Exit 0 cleanly (or SIGKILL if > terminationGracePeriodSeconds)",
          note: "Always set terminationGracePeriodSeconds (45s) > preStop (5s) + drain (30s)",
          tone: "success",
          dashed: true,
        },
      ],
    },
    {
      kind: "dual-topology",
      title: "Blue-Green vs Canary Deployment Strategy",
      subtitle: "Instant full-fleet cutover vs progressive percentage-based traffic shifting",
      leftPanel: {
        label: "Blue-Green",
        badge: "2x Infra During Switch",
        tone: "accent",
        nodes: [
          { id: "lb1", label: "Router / LB", sub: "100% -> Green", shape: "shield", x: 65, y: 115 },
          { id: "blue", label: "Blue (v1)", sub: "Standby Rollback", shape: "server", x: 245, y: 70 },
          { id: "green", label: "Green (v2)", sub: "Live Production", shape: "server", x: 245, y: 160 },
        ],
        edges: [
          { from: "lb1", to: "blue", label: "0% (standby)", dashed: true, tone: "warn" },
          { from: "lb1", to: "green", label: "100% live", tone: "success" },
        ],
        caption: "Instant 1-second rollback; requires Expand-and-Contract DB migrations.",
      },
      rightPanel: {
        label: "Canary Rollout",
        badge: "5% -> 25% -> 100%",
        tone: "success",
        nodes: [
          { id: "lb2", label: "Ingress / Argo", sub: "Weighted Split", shape: "shield", x: 65, y: 115 },
          { id: "v1c", label: "Stable (v1)", sub: "95% Traffic", shape: "server", x: 245, y: 70 },
          { id: "v2c", label: "Canary (v2)", sub: "5% + Error Gate", shape: "server", x: 245, y: 160 },
        ],
        edges: [
          { from: "lb2", to: "v1c", label: "95%", tone: "accent" },
          { from: "lb2", to: "v2c", label: "5% probe", tone: "success" },
        ],
        caption: "Limits blast radius to 5% and auto-aborts if P99 latency or 5xx rises.",
      },
    },
  ],

  "ms-ops-3": [
    {
      kind: "dual-topology",
      title: "Kubernetes Startup vs Readiness vs Liveness Probes",
      subtitle: "Separating slow JVM boot, traffic gating, and deadlock recovery",
      leftPanel: {
        label: "Startup & Liveness",
        badge: "Pod Lifecycle",
        tone: "warn",
        nodes: [
          { id: "kub1", label: "Kubelet", sub: "startupProbe -> liveness", shape: "client", x: 65, y: 115 },
          { id: "pod1", label: "Spring JVM", sub: "Internal Process Health", shape: "server", x: 245, y: 115 },
        ],
        edges: [
          { from: "kub1", to: "pod1", label: "Restart ONLY if deadlocked", tone: "warn" },
        ],
        caption: "NEVER check external DB/Redis in Liveness—a DB blip causes a cascading CrashLoopBackOff.",
      },
      rightPanel: {
        label: "Readiness Probe",
        badge: "Traffic Routing",
        tone: "success",
        nodes: [
          { id: "svc2", label: "K8s Service", sub: "Endpoints List", shape: "shield", x: 65, y: 115 },
          { id: "pod2", label: "App Pod", sub: "/actuator/health/readiness", shape: "server", x: 195, y: 115 },
          { id: "dep2", label: "DB / Kafka", sub: "External Deps", shape: "db", x: 315, y: 115 },
        ],
        edges: [
          { from: "svc2", to: "pod2", label: "200 OK = Route", tone: "success" },
          { from: "pod2", to: "dep2", label: "Checks deps", tone: "accent" },
        ],
        caption: "503 removes pod from Service LB cleanly without restarting the container.",
      },
    },
  ],

  "ms-com-2": [
    {
      kind: "sequence",
      title: "OpenTelemetry Distributed Tracing (`traceparent` Propagation)",
      subtitle: "Linking Gateway, HTTP/gRPC calls, and async Kafka spans under one `traceId`",
      actors: ["API Gateway", "Order Service", "Kafka Broker", "Payment Consumer"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "HTTP + traceparent: 00-4bf92f...-01",
          note: "Span A (Gateway) -> Span B (Order)",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "Produce OrderCreated + traceparent header",
          note: "Injects W3C TraceContext into Kafka RecordHeaders",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "Consume -> extract traceparent -> Span C (Payment)",
          note: "Preserves parent-child span link across async boundary",
          tone: "success",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "Export spans via OTLP -> Tempo / Jaeger",
          note: "Unified waterfall pinpoints exact slow service",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "ms-com-5": [
    {
      kind: "sequence",
      title: "Zero-Trust Microservices Security (OAuth2 JWT + mTLS Mesh)",
      subtitle: "Authenticating end-users at the edge and services via cryptographic SPIFFE mTLS",
      actors: ["Client", "API Gateway", "Order Service (Envoy)", "Payment Service (Envoy)"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "HTTPS + OAuth2 Bearer JWT",
          note: "Gateway verifies user JWT via IdP JWKS",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "Forward Token + mTLS Handshake",
          note: "Both sidecars verify short-lived X.509 SPIFFE certs",
          tone: "success",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "Token Relay + Scope Check (orders:write)",
          note: "Downstream enforces least-privilege claims",
          tone: "accent",
        },
        {
          step: 4,
          from: 3,
          to: 0,
          label: "200 OK (Encrypted end-to-end)",
          note: "Zero plaintext internal traffic or shared static API keys",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "ms-com-6": [
    {
      kind: "resolution-flow",
      title: "Kafka Non-Blocking Retries & Dead Letter Queue (DLQ)",
      subtitle: "Handling transient downstream failures and poison-pill messages without stalling partitions",
      steps: [
        {
          step: 1,
          actorLabel: "Main Topic",
          actorSub: "orders.created",
          actorIcon: "⚡",
          actionTitle: "Consumer fails due to transient 503 or malformed payload",
          edgeToNextLabel: "Retryable?",
        },
        {
          step: 2,
          actorLabel: "Retry Topics",
          actorSub: "5s -> 30s -> 5m",
          actorIcon: "🔁",
          actionTitle: "Spring @RetryableTopic forwards event to delayed retry partition",
          edgeToNextLabel: "Max Retries Hit",
        },
        {
          step: 3,
          actorLabel: "Dead Letter Topic",
          actorSub: "orders.created.dlq",
          actorIcon: "🪦",
          actionTitle: "Moves poison pill to DLQ + attaches exception stack & original offset",
          edgeToNextLabel: "Alert + Replay",
        },
        {
          step: 4,
          actorLabel: "Main Partition Unblocked",
          actorSub: "Zero Lag",
          actorIcon: "✅",
          actionTitle: "Healthy events continue at full throughput; ops replays DLQ after fix",
        },
      ],
      footerNote: "Never block a Kafka consumer thread with Thread.sleep()—it triggers consumer group rebalancing.",
    },
  ],

  "ms-res-4": [
    {
      kind: "resolution-flow",
      title: "Timeouts + Exponential Backoff + Full Jitter",
      subtitle: "Breaking synchronized retry storms against a recovering downstream service",
      steps: [
        {
          step: 1,
          actorLabel: "Bounded Timeout",
          actorSub: "Connect + Read",
          actorIcon: "⏱️",
          actionTitle: "Fail fast (e.g., 500ms connect, 2s read) instead of hanging forever",
          edgeToNextLabel: "Transient 503",
        },
        {
          step: 2,
          actorLabel: "Exponential Backoff",
          actorSub: "100ms -> 200ms -> 400ms",
          actorIcon: "📈",
          actionTitle: "Doubles wait interval per attempt to let downstream breathe",
          edgeToNextLabel: "+ Random Jitter",
        },
        {
          step: 3,
          actorLabel: "Random Jitter",
          actorSub: "random(0, delay)",
          actorIcon: "🎲",
          actionTitle: "Spreads 10,000 clients across time instead of synchronized bursts",
          edgeToNextLabel: "Retry Budget",
        },
        {
          step: 4,
          actorLabel: "Idempotent + Budgeted",
          actorSub: "Only Safe Ops",
          actorIcon: "🛡️",
          actionTitle: "Retry only idempotent calls (GET / Idempotency-Key) and stop when circuit opens",
        },
      ],
    },
  ],

  "ms-res-5": [
    {
      kind: "sequence",
      title: "Distributed Rate Limiting (Redis Atomic Lua / Token Bucket)",
      subtitle: "Enforcing shared per-tenant quotas across stateless API Gateway pods",
      actors: ["Client", "API Gateway Pod", "Redis (Atomic Lua)", "Backend Service"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "GET /api/search (X-Api-Key: tenant-7)",
          note: "Hits any stateless Gateway pod",
          tone: "accent",
        },
        {
          step: 2,
          from: 1,
          to: 2,
          label: "EVALSHA token_bucket_lua(tenant-7, rate=100/s)",
          note: "Atomic refill + decrement in 1 Redis round-trip",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 1,
          label: "Tokens >= 1 -> Allow (remaining: 42)",
          note: "If 0 tokens -> return 429 Too Many Requests + Retry-After",
          tone: "success",
        },
        {
          step: 4,
          from: 1,
          to: 3,
          label: "Forward request to Backend",
          note: "Protects downstream DB from noisy-neighbor spikes",
          tone: "success",
          dashed: true,
        },
      ],
    },
  ],

  "ms-data-4": [
    {
      kind: "dual-topology",
      title: "CQRS (Command Query Responsibility Segregation) + Event Sourcing",
      subtitle: "Separating normalized write models from denormalized read projections",
      leftPanel: {
        label: "Command Side (Writes)",
        badge: "Strong Invariants",
        tone: "accent",
        nodes: [
          { id: "cmd", label: "POST /orders", sub: "Validate + Mutate", shape: "client", x: 65, y: 115 },
          { id: "agg", label: "Order Aggregate", sub: "Append Events", shape: "server", x: 185, y: 115 },
          { id: "es", label: "Event Store / DB", sub: "OrderCreated, Paid", shape: "db", x: 305, y: 115 },
        ],
        edges: [
          { from: "cmd", to: "agg", label: "command", tone: "accent" },
          { from: "agg", to: "es", label: "append-only", tone: "success" },
        ],
        caption: "Full audit log; zero complex read-join locks on writes.",
      },
      rightPanel: {
        label: "Query Side (Reads)",
        badge: "Eventually Consistent",
        tone: "success",
        nodes: [
          { id: "kfkq", label: "Kafka Projections", sub: "Async Stream", shape: "queue", x: 65, y: 115 },
          { id: "esdb", label: "Elasticsearch / Redis", sub: "Denormalized View", shape: "db", x: 185, y: 115 },
          { id: "qry", label: "GET /orders/search", sub: "Sub-10ms Reads", shape: "client", x: 305, y: 115 },
        ],
        edges: [
          { from: "kfkq", to: "esdb", label: "upsert view", tone: "success" },
          { from: "qry", to: "esdb", label: "fast query", tone: "accent" },
        ],
        caption: "UI must tolerate brief projection lag (ms to seconds).",
      },
    },
  ],

  "ms-data-7": [
    {
      kind: "sequence",
      title: "Distributed Lock with Fencing Tokens (Preventing Stale GC Pauses)",
      subtitle: "Why Redis `SET NX` alone is unsafe without monotonic fencing tokens checked by storage",
      actors: ["Worker A (GC Pause)", "Redis Lock", "Worker B", "Storage / DB"],
      messages: [
        {
          step: 1,
          from: 0,
          to: 1,
          label: "SET lock:item1 NX PX 10000 -> Token #33",
          note: "Worker A acquires lock, then freezes in 15s STW GC!",
          tone: "warn",
        },
        {
          step: 2,
          from: 2,
          to: 1,
          label: "TTL expires -> Worker B acquires Token #34",
          note: "Monotonic counter increments to 34",
          tone: "accent",
        },
        {
          step: 3,
          from: 2,
          to: 3,
          label: "WRITE(data, fencing_token=34)",
          note: "Storage saves last_token=34 -> Succeeds!",
          tone: "success",
        },
        {
          step: 4,
          from: 0,
          to: 3,
          label: "Worker A wakes up -> WRITE(stale, token=33)",
          note: "Storage rejects 33 < 34! Prevents silent corruption",
          tone: "danger",
          dashed: true,
        },
      ],
    },
  ],

  "ms-gw-5": [
    {
      kind: "dual-topology",
      title: "Kubernetes Multi-Container Pod Patterns (Sidecar vs Ambassador)",
      subtitle: "Extending a microservice container without modifying its Java/Spring codebase",
      leftPanel: {
        label: "Sidecar Pattern",
        badge: "Cross-Cutting Proxy",
        tone: "accent",
        nodes: [
          { id: "app1", label: "Order JAR", sub: "Business Logic", shape: "server", x: 110, y: 115 },
          { id: "side", label: "Envoy / FluentBit", sub: "mTLS + Telemetry", shape: "shield", x: 255, y: 115 },
        ],
        edges: [
          { from: "app1", to: "side", label: "localhost", tone: "accent" },
        ],
        caption: "Handles mTLS, retries, and log shipping alongside the main app.",
      },
      rightPanel: {
        label: "Ambassador Pattern",
        badge: "Outbound Proxy",
        tone: "success",
        nodes: [
          { id: "app2", label: "Order JAR", sub: "jdbc:127.0.0.1:5432", shape: "server", x: 85, y: 115 },
          { id: "amb", label: "Cloud SQL Proxy", sub: "IAM Auth + TLS", shape: "shield", x: 205, y: 115 },
          { id: "db2", label: "Managed DB", sub: "Remote Cluster", shape: "db", x: 315, y: 115 },
        ],
        edges: [
          { from: "app2", to: "amb", label: "localhost", tone: "accent" },
          { from: "amb", to: "db2", label: "IAM mTLS", tone: "success" },
        ],
        caption: "Simplifies outbound DB/cache sharding & IAM auth via localhost.",
      },
    },
  ],

  "ms-ops-8": [
    {
      kind: "dual-topology",
      title: "Multi-Region: Active-Active vs Active-Passive Disaster Recovery",
      subtitle: "Balancing RTO/RPO targets against cross-region database replication latency",
      leftPanel: {
        label: "Active-Passive",
        badge: "Simple Consistency",
        tone: "accent",
        nodes: [
          { id: "dns1", label: "Route53 DNS", sub: "Health Failover", shape: "shield", x: 65, y: 115 },
          { id: "r1", label: "us-east-1 (Active)", sub: "100% R/W Traffic", shape: "server", x: 195, y: 70 },
          { id: "r2", label: "us-west-2 (Standby)", sub: "Async Replica", shape: "db", x: 195, y: 160 },
        ],
        edges: [
          { from: "dns1", to: "r1", label: "100%", tone: "success" },
          { from: "r1", to: "r2", label: "Async WAL", dashed: true, tone: "warn" },
        ],
        caption: "RTO ~minutes on failover; avoids multi-region write conflicts.",
      },
      rightPanel: {
        label: "Active-Active",
        badge: "Near-Zero RTO",
        tone: "success",
        nodes: [
          { id: "dns2", label: "Geo-DNS / Anycast", sub: "Latency Routing", shape: "shield", x: 65, y: 115 },
          { id: "us", label: "US Region", sub: "Writes US Users", shape: "server", x: 215, y: 70 },
          { id: "eu", label: "EU Region", sub: "Writes EU Users", shape: "server", x: 215, y: 160 },
        ],
        edges: [
          { from: "dns2", to: "us", label: "US traffic", tone: "success" },
          { from: "dns2", to: "eu", label: "EU traffic", tone: "success" },
          { from: "us", to: "eu", label: "Conflict-free sync", dashed: true, tone: "accent" },
        ],
        caption: "Requires geo-partitioned data or CRDTs/Spanner to prevent split-brain writes.",
      },
    },
  ],

  "ms-phase1-docker-k8s-hpa": [
    {
      kind: "resolution-flow",
      title: "Spring Boot Layered Docker Image + K8s HPA / KEDA Scaling",
      subtitle: "Fast CI pushes with Distroless non-root containers and lag-driven autoscaling",
      steps: [
        {
          step: 1,
          actorLabel: "Layered JAR Build",
          actorSub: "Multi-Stage Docker",
          actorIcon: "🐳",
          actionTitle: "Separates immutable dependencies (85MB) from tiny app layer (200KB)",
          edgeToNextLabel: "Distroless JRE",
        },
        {
          step: 2,
          actorLabel: "Container JVM",
          actorSub: "MaxRAMPercentage=75",
          actorIcon: "☕",
          actionTitle: "Runs non-root; leaves headroom for metaspace & off-heap threads",
          edgeToNextLabel: "Traffic Spike",
        },
        {
          step: 3,
          actorLabel: "HPA + KEDA",
          actorSub: "CPU / Kafka Lag",
          actorIcon: "📈",
          actionTitle: "Scales API pods on CPU/RPS and Kafka consumers on partition lag",
          edgeToNextLabel: "Scale Down",
        },
        {
          step: 4,
          actorLabel: "Graceful Drain",
          actorSub: "PodDisruptionBudget",
          actorIcon: "☸️",
          actionTitle: "Maintains minAvailable pods during node upgrades & scale-in",
        },
      ],
    },
  ],
};
