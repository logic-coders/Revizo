import { Question } from "@/types";

export const msGatewayMesh2027Question: Question = {
  id: "ms-modern-gateway-mesh",
  question:
    "Kubernetes Gateway API (`HTTPRoute` / `GRPCRoute`) vs retired `ingress-nginx` & Istio Ambient Mesh (Sidecarless `ztunnel` + Waypoints)",
  difficulty: "Hard",
  frequency: 5,
  lastVerified: "2027-01-01",
  answer: {
    quickAnswer:
      "Replace legacy Kubernetes `ingress-nginx` (retired EOL March 2026) with the **Kubernetes Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`, `GRPCRoute`) so traffic splitting, headers, and gRPC rules are portable YAML instead of vendor annotations. Inside the cluster, use **Istio Ambient Mesh** (GA since Istio 1.24) to get automatic mTLS via a per-node **`ztunnel`** proxy without paying Envoy sidecar RAM on every pod.",
    mentalModel:
      "Legacy `Ingress` was like taping handwritten sticky notes (controller-specific annotations) onto every shop door. **Gateway API** gives the building owner one standard switchboard (`Gateway`) and lets each team plug in clean, standard route cards (`HTTPRoute` for `Order Service`, `GRPCRoute` for `Inventory Service`). **Istio Ambient Mesh** swaps out putting a personal security guard inside every apartment (sidecar) for one shared armored lobby guard per floor (`ztunnel`), calling a specialist (`waypoint`) only for floors that need L7 inspection.",
    whatItIs:
      "### Why Legacy `ingress-nginx` & Sidecar-Heavy Meshes Changed\n" +
      "1. **`ingress-nginx` Reached EOL (March 2026)**: The community-maintained `kubernetes/ingress-nginx` repo was archived read-only with no new security patches. While the native Kubernetes `Ingress` API is feature-frozen (and F5's separate `nginxinc/kubernetes-ingress` stays maintained), new production platforms standardize on **Gateway API**.\n" +
      "2. **Role-Oriented Gateway API Resources**:\n" +
      "   - **`GatewayClass` & `Gateway`** (owned by Platform / Infra team): Defines the controller implementation (Envoy Gateway, Cilium, Istio, KGATEWAY) and binds TLS certs, ports, and public IPs.\n" +
      "   - **`HTTPRoute` / `GRPCRoute` / `TCPRoute`** (owned by App teams): Declares path matching, header rewrites, and weighted canary splits (`95% v1 / 5% v2`) natively with **zero vendor annotations**.\n" +
      "3. **Istio Ambient Mesh (Sidecarless East-West Traffic)**:\n" +
      "   - **`ztunnel` (Layer 4, per node)**: Lightweight Rust daemon handling zero-trust mTLS (SPIFFE identities), L4 authorization, and TCP telemetry for every pod on that node—no container injection, no pod restarts to upgrade.\n" +
      "   - **`waypoint` Proxy (Layer 7, optional per namespace/service)**: Add an Envoy waypoint only when a specific service like **ShopKart `Order Service`** needs L7 retries, header routing, or fine-grained HTTP/gRPC policies.",
    whyItExists:
      "Teams on older Kubernetes stacks hit three painful limits: (1) unpatched CVEs on retired `ingress-nginx` clusters, (2) vendor lock-in from dozens of fragile `nginx.ingress.kubernetes.io/*` annotations that break on migration, and (3) spending 50–100 MB RAM + extra latency on an Envoy sidecar inside every single pod even for services that only need encrypted mTLS.",
    comparisonTable: {
      title: "Ingress vs Gateway API & Sidecar Mesh vs Ambient Mesh",
      headers: ["Dimension", "Legacy Ingress (`ingress-nginx`)", "Gateway API (`HTTPRoute` / `GRPCRoute`)", "Istio Sidecar vs Ambient Mesh"],
      rows: [
        [
          "Maintenance Status (2026–2027)",
          "Community `ingress-nginx` EOL March 2026; Ingress API feature-frozen",
          "Official Kubernetes standard (Envoy Gateway, Cilium, Istio)",
          "Ambient Mode GA since Istio 1.24 (Nov 2024)"
        ],
        [
          "Traffic Splitting & gRPC",
          "Requires vendor-specific annotations; weak gRPC support",
          "Native `weight`, header match, `GRPCRoute`, `TCPRoute`",
          "Sidecar: Envoy per pod; Ambient: opt-in L7 `waypoint`"
        ],
        [
          "Ownership Model",
          "Single resource mixes infra TLS & app routes",
          "Split: Platform owns `Gateway`; Teams own `HTTPRoute`",
          "Ambient upgrades `ztunnel` without restarting app pods"
        ],
        [
          "Memory & Overhead",
          "Single controller deployment",
          "Portable across providers with zero annotation rewrite",
          "Ambient cuts L4 mTLS RAM sharply (1 `ztunnel` per node)"
        ]
      ]
    },
    flowDiagram: {
      title: "ShopKart Traffic Flow: Gateway API (North-South) + Ambient Mesh (East-West)",
      subtitle: "Portable edge routing + sidecarless per-node mTLS with opt-in L7 waypoints",
      steps: [
        {
          step: 1,
          icon: "",
          title: "Step 1: Public Request Hits Gateway (TLS + Rate Limit)",
          desc: "Platform-owned Gateway terminates HTTPS and matches ShopKart HTTPRoute"
        },
        {
          step: 2,
          icon: "",
          title: "Step 2: HTTPRoute Splits Traffic (95% v1 / 5% Canary v2)",
          desc: "Standard Gateway API weights — works identically on Envoy Gateway, Cilium, or Istio",
          highlight: true
        },
        {
          step: 3,
          icon: "",
          title: "Step 3: Node ztunnel Wraps Order -> Inventory in L4 mTLS",
          desc: "Zero sidecar container inside Order, Cart, or Payment pods"
        }
      ],
      branches: {
        condition: "Does the target service need L7 HTTP/gRPC policies?",
        options: [
          {
            label: "Only mTLS + L4 Auth (Cart / User)",
            color: "green",
            badgeText: "✓ ZTUNNEL ONLY",
            description: "Lowest latency & RAM",
            steps: [
              {
                step: "L4",
                icon: "",
                title: "Direct Encrypted Tunnel Pod -> Pod",
                desc: "Saves Envoy proxy memory across hundreds of pods"
              }
            ]
          },
          {
            label: "Canary / Header Rules (Order / Payment)",
            color: "blue",
            badgeText: "▸ OPT-IN WAYPOINT",
            description: "Shared L7 Envoy per namespace",
            steps: [
              {
                step: "L7",
                icon: "",
                title: "Passes Through Waypoint Envoy",
                desc: "Enforces gRPC load balancing, HTTP path rules & timeouts"
              }
            ]
          }
        ]
      },
      terminalTitle: "ZERO SIDECAR RESTARTS, ZERO ANNOTATION LOCK-IN",
      terminalDesc: "Migrate ShopKart edge routes from ingress-nginx to Gateway API before upgrading L7 policies"
    },
    codeDemo: {
      language: "yaml",
      code: `# ShopKart Order Service: Portable Gateway API HTTPRoute (No NGINX annotations!)
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: order-service-route
  namespace: shopkart-orders
spec:
  parentRefs:
    - name: shopkart-edge-gateway   # Owned by Platform team
      namespace: platform-gateway
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api/v1/orders }
      backendRefs:
        - name: order-service-v1
          port: 8080
          weight: 95                # Stable production traffic
        - name: order-service-v2
          port: 8080
          weight: 5                 # Canary slice (managed by Argo Rollouts)
---
# Native gRPC routing for internal/partner Inventory checks
apiVersion: gateway.networking.k8s.io/v1
kind: GRPCRoute
metadata:
  name: inventory-grpc-route
  namespace: shopkart-inventory
spec:
  parentRefs:
    - name: shopkart-internal-gw
      namespace: platform-gateway
  rules:
    - matches:
        - method:
            service: shopkart.inventory.v1.InventoryService
            method: ReserveStock
      backendRefs:
        - name: inventory-service
          port: 9090`,
      explanation:
        "Switching from Envoy Gateway to Cilium or Istio later only swaps `GatewayClass` — every app team's `HTTPRoute` and `GRPCRoute` stays untouched."
    },
    tradeoffs:
      "• **Advantages**: Eliminates archived `ingress-nginx` security exposure, removes fragile controller annotations, separates platform vs app ownership, and cuts East-West mTLS RAM overhead dramatically via Ambient `ztunnel`.\n• **Failure Cases & Pitfalls**: If you forget to migrate legacy `nginx.ingress.kubernetes.io/rewrite-target` or rate-limit annotations into explicit Gateway API filters/policies, routes silently behave differently. Also remember: never leave retries enabled inside *both* the Gateway/Waypoint proxy **and** Resilience4j in Java.",
    importantTakeaways: [
      "Treat community `ingress-nginx` as end-of-life (March 2026) and standardize new Kubernetes clusters on Gateway API (`HTTPRoute` / `GRPCRoute`).",
      "Use `Gateway` for infrastructure/TLS ownership and `HTTPRoute`/`GRPCRoute` for app-team routing and canary weights.",
      "Choose Istio Ambient Mode (`ztunnel` + optional `waypoint`) over per-pod sidecars when you want lower RAM overhead and zero-restart mesh upgrades."
    ],
    followUpQuestions: [
      {
        question: "If `ingress-nginx` is retired, why does my cluster still accept `kind: Ingress` YAML?",
        answer: "The Kubernetes `Ingress` API resource itself is not deleted — it is feature-frozen. What retired in March 2026 is the community-maintained `kubernetes/ingress-nginx` controller binary, meaning no more CVE patches or bug fixes. (F5's separate `nginxinc/kubernetes-ingress` remains maintained, though Gateway API is the long-term standard.)"
      },
      {
        question: "In Istio Ambient Mesh, what happens if a service hits a network glitch that requires an L7 retry vs an L4 mTLS drop?",
        answer: "`ztunnel` operates strictly at Layer 4 TCP/mTLS — it cannot inspect HTTP status codes like `503`. If you need proxy-level HTTP retries, header routing, or gRPC method authorization, attach a namespace `waypoint` proxy — while disabling duplicate Java retries for that hop."
      }
    ],
    usedInProduction:
      "Envoy Gateway, Cilium Gateway API, Istio 1.24+ Ambient Mode, and Argo Rollouts Gateway API canary plugins on GKE, EKS, and AKS.",
    relatedTopics: [
      "Service Mesh vs API Gateway",
      "Service Discovery: Eureka vs K8s DNS",
      "API Versioning & Deprecation"
    ]
  }
};

export const msVirtualThreadsSpring4Question: Question = {
  id: "ms-modern-virtual-threads",
  question:
    "Java 21/25 LTS Virtual Threads + Spring Boot 4.0 Microservices (`RestClient` vs `WebFlux`, JEP 491 pinning fix & `HikariCP` limits)",
  difficulty: "Medium",
  frequency: 5,
  lastVerified: "2027-01-01",
  answer: {
    quickAnswer:
      "In **Java 25 LTS + Spring Boot 4.0** (released Nov 2025 on Spring Framework 7), enabling `spring.threads.virtual.enabled=true` lets clean synchronous **`RestClient` + `@HttpExchange`** code scale to tens of thousands of waiting I/O calls without reactive `WebFlux` complexity — and **JEP 491** (JDK 24+) solved `synchronized` carrier-thread pinning. Your real bottleneck now shifts from Tomcat threads to **`HikariCP` DB pools and downstream `Semaphore` bulkheads**.",
    mentalModel:
      "Before Virtual Threads, Tomcat gave ShopKart `Order Service` 200 waiters (OS threads). If `Payment Service` took 1.5s to reply, 200 waiting shoppers froze the entire restaurant. With **Virtual Threads**, waiting shoppers sit comfortably in cheap virtual chairs while a tiny team of cooks (carrier threads) serves active work — **except** if all 5,000 shoppers rush the single kitchen stove (`HikariCP` pool of 20 DB connections) at the exact same second.",
    whatItIs:
      "### What Changed in Java 25 LTS & Spring Boot 4.0\n" +
      "1. **JEP 491 Eliminated `synchronized` Pinning (JDK 24 / Java 25 LTS)**: In Java 21, blocking on JDBC or HTTP inside a `synchronized` block pinned the virtual thread to its OS carrier thread and starved concurrency. Java 24+ (and LTS Java 25) unmounts parked virtual threads cleanly inside `synchronized` blocks too — no mass `ReentrantLock` rewrites required.\n" +
      "2. **Spring Boot 4.0 Key Upgrades (Nov 2025, Spring Framework 7 + Jakarta EE 11)**:\n" +
      "   - Modularized auto-configuration JARs (smaller footprints, cleaner dependencies).\n" +
      "   - **First-class Java 25 LTS support** (minimum baseline remains Java 17).\n" +
      "   - **Native API Versioning** built directly into Spring MVC/WebFlux (no custom interceptors needed for `/v1` vs header versioning).\n" +
      "   - **Portfolio-wide JSpecify null-safety** and enhanced declarative HTTP Service Clients (`@HttpExchange`).\n" +
      "3. **The New Failure Mode — Unbounded Downstream Flooding**: Because Tomcat no longer caps concurrency at 200 threads, a slow `Inventory` query lets 10,000 virtual threads pile up instantly against PostgreSQL or `Payment Service` unless you explicitly cap them with **`HikariCP` max pool size** and **Resilience4j `SemaphoreBulkhead`**.",
    whyItExists:
      "Thousands of Java teams adopted reactive `WebFlux` solely to handle high concurrent I/O waits, paying a steep cost in unreadable stack traces, MDC tracing leaks, and blocking-JDBC incompatibility. Java 25 Virtual Threads give comparable I/O scalability with normal imperative code, clean OpenTelemetry spans, and ordinary debugging.",
    comparisonTable: {
      title: "Choosing Your Microservice Concurrency Model (2026–2027)",
      headers: ["Stack", "Best Fit in ShopKart", "Debugging & Tracing", "Main Bottleneck to Cap"],
      rows: [
        [
          "Spring MVC + Virtual Threads (`RestClient`)",
          "Default for `Order`, `Inventory`, `Payment`, `User` microservices",
          "Standard linear stack traces + easy OTel MDC",
          "`HikariCP` pool, HTTP pool & `SemaphoreBulkhead`"
        ],
        [
          "Reactive `WebFlux` (Netty)",
          "Edge API Gateway, high-fanout SSE / LLM token streaming",
          "Harder async operator stacks; strict non-blocking rule",
          "Never block event loop (1 slow JDBC call stalls all!)"
        ],
        [
          "Classic Platform Threads (Tomcat 200)",
          "Legacy Java 17 apps with heavy `ThreadLocal` memory caches",
          "Familiar, predictable memory",
          "Runs out of threads at ~200 slow I/O calls"
        ]
      ]
    },
    flowDiagram: {
      title: "Virtual Threads in ShopKart Checkout — Where Real Backpressure Belongs",
      subtitle: "Tomcat accepts thousands cheaply; Semaphore + HikariCP protect downstream dependencies",
      steps: [
        {
          step: 1,
          icon: "",
          title: "Step 1: 5,000 Concurrent Checkout Calls Enter Tomcat",
          desc: "spring.threads.virtual.enabled=true spawns cheap virtual threads"
        },
        {
          step: 2,
          icon: "",
          title: "Step 2: Resilience4j SemaphoreBulkhead Caps Outbound Payment Calls",
          desc: "e.g., max 40 in-flight charges — fast-fails spikes with HTTP 503",
          highlight: true
        },
        {
          step: 3,
          icon: "",
          title: "Step 3: Bounded HikariCP Pool (20–30 conns) Protects order_db",
          desc: "connectionTimeout=1500ms stops infinite waiting queues under DB stalls"
        }
      ],
      terminalTitle: "VIRTUAL THREADS DO NOT SPEED UP CPU OR DATABASE LOCKS",
      terminalDesc: "Always bound external HTTP pools, JDBC HikariCP pools, and avoid pooling Virtual Threads themselves"
    },
    codeDemo: {
      language: "java",
      code: `// application.yml (Spring Boot 4.0 + Java 25 LTS)
// spring:
// threads:
// virtual:
// enabled: true
// datasource:
// hikari:
// maximum-pool-size: 25        # Protect Postgres from 5,000 virtual threads!
// connection-timeout: 1500     # Fail fast instead of hanging requests

// Order Service: Clean synchronous @HttpExchange + Semaphore bulkhead
@HttpExchange(url = "http://payment-service")
public interface PaymentClient {
    @PostExchange("/api/payments/charge")
    @Bulkhead(name = "paymentApi", type = Bulkhead.Type.SEMAPHORE)
    @CircuitBreaker(name = "paymentApi")
    PaymentResponse charge(
        @RequestHeader("Idempotency-Key") String key,
        @RequestBody PaymentRequest req
    );
}

// Native Spring Boot 4.0 API Versioning — zero custom interceptor boilerplate
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    @GetMapping(value = "/{id}", version = "1.0")
    public OrderV1 getOrderV1(@PathVariable String id) { ... }

    @GetMapping(value = "/{id}", version = "2.0")
    public OrderV2 getOrderV2(@PathVariable String id) { ... }
}`,
      explanation:
        "Never wrap Virtual Threads inside a fixed `ThreadPoolBulkhead`. Use `Semaphore` (`maxConcurrentCalls`) so waiting virtual threads park cheaply while capping exact load hitting `Payment Service`."
    },
    tradeoffs:
      "• **Advantages**: Simple imperative code, linear stack traces, seamless OpenTelemetry tracing, and no more `synchronized` carrier-pinning pain on Java 24/25 LTS.\n• **Failure Cases & Pitfalls**: (1) **Huge `ThreadLocal` allocation** — never cache expensive byte buffers or DB sessions in `ThreadLocal` across 50,000 virtual threads (use Java `ScopedValue` instead where applicable). (2) **Missing HTTP/DB timeouts** — unlimited waiting virtual threads silently exhaust file descriptors or PostgreSQL memory during outages. (3) **CPU-bound loops** — video encoding or heavy JSON parsing still saturates physical CPU cores equally.",
    importantTakeaways: [
      "Default new Spring Boot 4.0 microservices on Java 25 LTS to `spring.threads.virtual.enabled=true` + `RestClient` (`@HttpExchange`).",
      "JEP 491 (JDK 24 / Java 25 LTS) removes `synchronized` pinning — stop rewriting libraries solely to avoid `synchronized`.",
      "Keep `WebFlux` mainly for API Gateways and high-volume SSE / AI token streaming, and always bound `HikariCP` + `SemaphoreBulkhead`."
    ],
    followUpQuestions: [
      {
        question: "Does turning on Virtual Threads let me drop `maxConcurrentCalls` limits or increase `HikariCP` to 1,000?",
        answer: "No — the opposite! PostgreSQL executes fast with roughly `2 * CPU_cores + disk` active connections (typically 20–50 per pod). Raising HikariCP to 1,000 causes massive lock contention and context switching inside Postgres. Keep HikariCP small and use short `connection-timeout` + `SemaphoreBulkhead`."
      },
      {
        question: "When should a team STILL keep `WebFlux` in 2027?",
        answer: "Edge proxies like **Spring Cloud Gateway**, real-time **Server-Sent Events (SSE)** / AI token streaming fan-out, and reactive backpressure pipelines (`limitRate`) where Netty's event loop shines. For normal CRUD/checkout microservices calling REST and Postgres, Virtual Threads are simpler and equally fast."
      }
    ],
    usedInProduction:
      "Modern Spring Boot 3.4+/4.0 Java 21/25 LTS microservices replacing maintenance-mode OpenFeign and unnecessary WebFlux CRUD services.",
    relatedTopics: [
      "RestClient vs WebClient vs OpenFeign",
      "Resilience4j Bulkheads & Sliding Windows",
      "API Versioning & Deprecation"
    ]
  }
};

export const msAiGatewayAgenticQuestion: Question = {
  id: "ms-modern-ai-gateway",
  question:
    "AI / LLM Gateway & Agentic Microservices in Production — token rate limits, fallback routing, semantic cache & durable async workflows",
  difficulty: "Hard",
  frequency: 5,
  lastVerified: "2027-01-01",
  answer: {
    quickAnswer:
      "Never let microservices call OpenAI, Gemini, or Anthropic directly with hardcoded API keys and raw HTTP timeouts. Route every LLM call through a centralized **AI / LLM Gateway** for **token-per-minute rate limiting, multi-provider fallback, semantic caching, per-tenant cost attribution, and prompt-injection guardrails** — and run slow multi-step AI agents asynchronously via **Temporal + SSE** instead of blocking checkout HTTP threads for 12+ seconds.",
    mentalModel:
      "Imagine ShopKart's `Order Service` adding an **AI Support Assistant** ('Why was my order delayed?'). Letting 8 services hold raw LLM API keys and call external models directly is like giving every store clerk the company credit card with no spending limit. An **AI Gateway** acts as the central card desk: checks budgets in tokens, skips duplicate questions via cache, switches smoothly from Provider A to Provider B during an outage, and strips secrets before data leaves your VPC.",
    whatItIs:
      "### 6 Capabilities an AI / LLM Gateway Adds Over a Regular API Gateway\n" +
      "Regular API Gateways limit **requests/sec (`req/s`)** and handle `< 100ms` calls. LLM APIs take **`2–20 seconds`**, bill by **tokens** (not requests), and return nondeterministic text:\n" +
      "1. **Token-Based Rate Limiting & Budgets**: Track `input_tokens + output_tokens` per tenant/service (e.g., 100k tokens/min) instead of naive `req/s` — one 32k-token prompt costs 100x more than a short chat turn.\n" +
      "2. **Model Routing & Provider Fallback**: Route simple classification to fast, cheap models and complex reasoning to flagship models. On `HTTP 429` or provider timeout, fall back automatically (e.g., Primary → Secondary model/region) behind one OpenAI-compatible interface.\n" +
      "3. **Semantic & Prompt Caching**: Store embedding-matched answers (Redis Vector / pgvector) for repeated ShopKart policy questions ('What is the return window?') to return in `< 50ms` at zero token cost.\n" +
      "4. **PII Redaction & Prompt-Injection Guardrails**: Mask emails, card numbers, and phone numbers *before* prompts leave the cluster, and scan untrusted user text and tool outputs for injection patterns.\n" +
      "5. **Per-Tenant Cost & OTel GenAI Telemetry**: Tag every call with `tenantId`, `model`, `prompt_tokens`, `completion_tokens`, `time_to_first_token (TTFT)`, and estimated USD cost using OpenTelemetry spans.\n" +
      "6. **Durable Async Agent Workflows**: Never hold a synchronous Tomcat request thread across a 4-step tool-calling agent (read order → check carrier → calculate refund → draft email). Persist each step inside **Temporal** (or Kafka job queue) with retries, idempotency keys, and **Human-in-the-Loop** approval before calling `Payment Service` refunds!",
    whyItExists:
      "AI features break classic microservice assumptions fast: a single LLM retry storm burns thousands of dollars in minutes, a `15s` synchronous LLM call inside Checkout stalls thread pools, and unguarded agent tool calls can double-issue refunds or leak customer PII to external vendors.",
    comparisonTable: {
      title: "Standard API Gateway vs AI / LLM Gateway",
      headers: ["Concern", "Standard API Gateway", "AI / LLM Gateway (e.g., LiteLLM, Envoy AI GW, Kong AI)"],
      rows: [
        [
          "Rate Limit Unit",
          "Requests per second (`req/s`)",
          "Tokens per minute (`TPM`) + USD spend caps per tenant"
        ],
        [
          "Caching Key",
          "Exact URL + Query string (`GET /products/42`)",
          "Exact + **Semantic similarity** (embedding lookup) + prompt prefix cache"
        ],
        [
          "Latency & Streaming",
          "Short JSON (`10–300ms`)",
          "Streaming **SSE** tokens (`TTFT` metric, `2–20s` total)"
        ],
        [
          "Failure & Fallback",
          "Route to healthy pod replica",
          "Switch model/provider on `429`/outage (e.g., primary → fallback)"
        ],
        [
          "Security Focus",
          "OAuth2/JWT, CORS, WAF",
          "API key vaulting, PII masking, prompt-injection & tool allowlists"
        ]
      ]
    },
    flowDiagram: {
      title: "ShopKart AI Support Agent — Safe Production Architecture",
      subtitle: "Isolating slow, metered LLM calls from the core Checkout hot path",
      steps: [
        {
          step: 1,
          icon: "",
          title: "Step 1: Customer Opens Order Help (Async Job / SSE Stream)",
          desc: "Core Checkout path stays 100% isolated from LLM latency"
        },
        {
          step: 2,
          icon: "",
          title: "Step 2: AI Gateway (Auth + PII Mask + Token Budget + Cache)",
          desc: "Blocks abusive tenants, strips card/email PII, hits semantic cache first",
          highlight: true
        }
      ],
      branches: {
        condition: "Cache Miss -> Route to LLM Provider with Health Fallback",
        options: [
          {
            label: "Provider A Healthy (200 OK)",
            color: "green",
            badgeText: "✓ STREAM SSE + LOG COST",
            description: "Primary model responds",
            steps: [
              {
                step: "A1",
                icon: "",
                title: "Record TTFT, Tokens & Cost in OTel",
                desc: "Streams tokens immediately back to UI via Server-Sent Events"
              }
            ]
          },
          {
            label: "429 / Outage -> Fallback Model",
            color: "amber",
            badgeText: "↻ AUTO FAILOVER",
            description: "Or read-only Temporal step",
            steps: [
              {
                step: "F1",
                icon: "",
                title: "Tool Calls Require Scoped Auth & Idempotency",
                desc: "Refunds > $50 pause in Temporal for Human-in-the-Loop approval"
              }
            ]
          }
        ]
      },
      terminalTitle: "NEVER PUT AN LLM CALL INSIDE THE SYNC CHECKOUT CRITICAL PATH",
      terminalDesc: "Read-only tools run freely; money-moving tools require strict Idempotency-Key + spend caps + approval gates"
    },
    codeDemo: {
      language: "java",
      code: `// ShopKart Support Service: Calls INTERNAL AI Gateway (never raw vendor keys!)
@Service
public class OrderAssistantClient {
    private final RestClient aiGateway; // baseUrl: http://ai-gateway.platform:4000

    public AssistantReply answerDelayQuery(String tenantId, String userId, String question) {
        return aiGateway.post()
            .uri("/v1/chat/completions")
            .header("X-Tenant-Id", tenantId)          // Drives token budget & cost dashboard
            .header("X-Idempotency-Key", requestId()) // Stops duplicate billing on retry
            .body(Map.of(
                "model", "shopkart-support-router",   // Virtual model: primary -> fallback
                "max_tokens", 400,                    // Always cap output token spend!
                "messages", List.of(
                    Map.of("role", "system", "content", "Answer strictly from provided order facts."),
                    Map.of("role", "user", "content", question)
                )
            ))
            .retrieve()
            .body(AssistantReply.class);
    }
}

// Guardrail rule for agent tool execution (e.g., refund_order):
// 1. Validate caller JWT + order ownership (NEVER trust model-generated userId!).
// 2. Enforce idempotencyKey = workflowId + ":refund" in Payment Service.
// 3. Auto-approve only <= $25; pause workflow in Temporal for human review above $25.`,
      explanation:
        "Calling a virtual model alias (`shopkart-support-router`) lets platform engineers swap models, enforce budgets, and roll out fallbacks centrally with zero microservice redeploys."
    },
    tradeoffs:
      "• **Advantages**: Centralizes vendor keys, prevents runaway token bills, gives clean fallback continuity during LLM `429` outages, and keeps core ShopKart Checkout fast and reliable.\n• **Failure Cases & Pitfalls**: (1) **Semantic cache poisoning / stale private data** — never put user-specific order responses into a shared semantic cache (cache only public FAQ/policy answers, or scope strictly by `userId`). (2) **Blind retries on non-idempotent tool calls** — an agent retrying `issue_refund` without an `Idempotency-Key` charges twice. (3) **Gateway SPOF** — run at least 2–3 stateless AI Gateway replicas with strict connect/read timeouts and local circuit breakers.",
    importantTakeaways: [
      "Put an AI Gateway between microservices and LLM providers for token budgets, provider fallback, PII redaction, and cost tracking.",
      "Keep LLM and agent workflows off the synchronous Checkout hot path — use SSE streaming or durable Temporal workflows.",
      "Treat agent tool calls like untrusted external requests: re-verify authorization, pass `Idempotency-Key`, and cap financial actions."
    ],
    followUpQuestions: [
      {
        question: "Why can semantic caching cause a serious data leak if configured carelessly?",
        answer: "If User A asks 'Where is my delayed order?' and the gateway stores the answer by text similarity alone, User B asking a similar sentence could receive User A's private address or order status. Only share semantic caches for **public static docs** (FAQs, shipping policies), never private user-scoped data."
      },
      {
        question: "Why do production AI agents pair naturally with **Temporal** or durable queues?",
        answer: "Multi-step agents fail midway — step 3 hits a `429` rate limit after step 1 fetched order data and step 2 queried the carrier. Durable execution checkpoints completed steps so retries resume from step 3 without repeating paid LLM calls or double-triggering mutations."
      }
    ],
    usedInProduction:
      "LiteLLM Proxy, Envoy AI Gateway, Kong AI Gateway, Cloudflare AI Gateway, and Temporal durable agent workflows.",
    relatedTopics: [
      "API Gateway & BFF Pattern",
      "Distributed Rate Limiting & Backpressure",
      "Saga Orchestration & Temporal"
    ]
  }
};
